"""Checks for skills/iris-build-backend/scripts/check_diff.py.

    python tests/test_check_diff.py
"""

import subprocess
import sys
import tempfile
import textwrap
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "skills" / "iris-build-backend" / "scripts" / "check_diff.py"


class Repo(unittest.TestCase):
    base_files: dict[str, str] = {"README.md": "x\n"}

    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.repo = Path(self.tmp.name)
        self.git("init", "-q", "-b", "main")
        self.git("config", "user.email", "t@example.com")
        self.git("config", "user.name", "t")
        for rel, text in self.base_files.items():
            self.write(rel, text)
        self.git("add", "-A")
        self.git("commit", "-q", "-m", "base")

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def git(self, *args: str) -> None:
        subprocess.run(["git", "-C", str(self.repo), *args], check=True, capture_output=True)

    def write(self, rel: str, text: str) -> None:
        path = self.repo / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(textwrap.dedent(text), encoding="utf-8")

    def check(self, *extra: str, base: str = "main") -> tuple[int, str]:
        proc = subprocess.run([sys.executable, str(SCRIPT), "--repo", str(self.repo), "--base", base, *extra],
                              capture_output=True, text=True, encoding="utf-8")
        return proc.returncode, proc.stdout + proc.stderr


class DjangoTest(Repo):
    base_files = {
        "backend/manage.py": "x = 1\n",
        "backend/app/big.py": "x = 1\n" * 950,
        "backend/app/api.py": "def ok(request):\n    return 1\n",
        "backend/app/old.py": "def ok(request):\n    import json\n    return 1\n",
        "backend/common/log.py": "x = 1\n",
    }

    def test_clean_change_passes(self) -> None:
        self.write("backend/app/orders/service.py",
                   "from decimal import Decimal\n\ndef total() -> Decimal:\n    return Decimal('1')\n")
        self.write("backend/app/orders/tests/test_service.py", "def test_total():\n    assert True\n")
        code, out = self.check()
        self.assertEqual(code, 0, out)
        self.assertIn("stack django", out)
        self.assertIn("under backend/", out)

    def test_every_rule_fails(self) -> None:
        self.write("backend/app/big.py", "x = 1\n" * 960)
        self.write("backend/app/utils.py", "y = 1\n")
        self.write("backend/app/models.py", "class A:\n    ratio = models.FloatField()\n")
        self.write("backend/app/api.py", """\
            def ok(request):
                from app.models import Order
                Order.objects.create(total=1)
                Order.objects.filter(id=1).update(total=2)
                order = Order()
                order.save()
                try:
                    pay = float(order.net_pay)
                except Exception:
                    pass
                return 1
            """)
        code, out = self.check()
        self.assertEqual(code, 1, out)
        for rule in ("oversized-grew", "vague-bucket", "api-orm-write", "call-time-import", "float-money",
                     "float-field", "blind-except", "no-tests", "models-changed"):
            self.assertIn(rule, out)

    def test_markers_and_shrinking_are_allowed(self) -> None:
        self.write("backend/app/big.py", "x = 1\n" * 901)
        self.write("backend/app/orders/service.py", """\
            import logging
            logger = logging.getLogger(__name__)

            def f(value):
                from other.models import Run  # lazy-import: sibling domain rule
                ratio = float(value.rate)  # float-ok: chart scaling only
                try:
                    return Run, ratio
                except Exception:
                    logger.exception("failed")
                    raise
            """)
        self.write("backend/app/orders/tests/test_service.py", "def test_f():\n    assert True\n")
        code, out = self.check()
        self.assertEqual(code, 0, out)

    def test_untouched_violations_are_not_reported(self) -> None:
        self.write("backend/app/old.py", "def ok(request):\n    import json\n    return 2\n")
        code, out = self.check()
        self.assertEqual(code, 0, out)
        self.assertIn("1 changed", out)

    def test_a_new_file_in_an_existing_bucket_folder_is_allowed(self) -> None:
        self.write("backend/common/mail.py", "x = 1\n")
        self.assertNotIn("vague-bucket", self.check()[1])

    def test_a_new_bucket_folder_fails_unless_allowed(self) -> None:
        self.write("backend/app/shared/rules.py", "x = 1\n")
        self.assertIn("vague-bucket", self.check()[1])
        self.assertNotIn("vague-bucket", self.check("--allow-bucket", "shared")[1])

    def test_files_outside_the_backend_are_ignored(self) -> None:
        self.write("frontend/utils.ts", "export const x = 1\n" * 700)
        code, out = self.check()
        self.assertEqual(code, 0, out)
        self.assertIn("0 changed", out)


class OtherStackTest(Repo):
    base_files = {
        "go.mod": "module x\n",
        "internal/orders/big.go": "// x\n" * 950,
        "internal/orders/near.go": "// x\n" * 890,
        "internal/orders/big_test.go": "// x\n" * 950,
    }

    def test_size_and_bucket_rules_work_without_a_plugin(self) -> None:
        self.write("internal/orders/big.go", "// x\n" * 951)
        self.write("internal/orders/near.go", "// x\n" * 905)
        self.write("internal/orders/big_test.go", "// x\n" * 960)
        self.write("internal/orders/huge.go", "// x\n" * 601)
        self.write("internal/helpers/money.go", "package helpers\n")
        code, out = self.check()
        self.assertEqual(code, 1, out)
        self.assertIn("stack none", out)
        for rule in ("oversized-grew", "crossed-oversized", "oversized-test-grew", "new-file-size", "vague-bucket"):
            self.assertIn(rule, out)

    def test_generated_and_migration_files_are_skipped(self) -> None:
        self.write("internal/orders/orders.pb.go", "// x\n" * 2000)
        self.write("migrations/utils.py", "x = 1\n")
        code, out = self.check()
        self.assertEqual(code, 0, out)

    def test_project_limits_replace_the_defaults(self) -> None:
        self.write("internal/orders/small.go", "// x\n" * 50)
        self.assertIn("new-file-size", self.check("--new-file", "40")[1])

    def test_unknown_stack_is_refused(self) -> None:
        self.assertEqual(self.check("--stack", "cobol")[0], 2)

    def test_core_runs_with_every_stack_plugin_deleted(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            core = Path(tmp) / "check_diff.py"
            core.write_text(SCRIPT.read_text(encoding="utf-8"), encoding="utf-8")
            self.write("manage.py", "x = 1\n")
            self.write("internal/helpers/money.go", "package helpers\n")
            proc = subprocess.run([sys.executable, str(core), "--repo", str(self.repo), "--base", "main"],
                                  capture_output=True, text=True, encoding="utf-8")
            self.assertEqual(proc.returncode, 1, proc.stdout + proc.stderr)
            self.assertIn("stack none", proc.stdout)
            self.assertIn("vague-bucket", proc.stdout)

    def test_paths_with_spaces_and_accents(self) -> None:
        self.write("internal/pedidos é/utils.go", "package x\n")
        self.assertIn("vague-bucket", self.check()[1])

    def test_committed_change_with_a_space_in_its_path(self) -> None:
        self.git("checkout", "-q", "-b", "work")
        self.write("internal/new area/utils.go", "package x\n")
        self.git("add", "-A")
        self.git("commit", "-q", "-m", "work")
        self.assertIn("vague-bucket", self.check()[1])


class CannotRunTest(Repo):
    base_files = {"a/manage.py": "x = 1\n", "b/manage.py": "x = 1\n"}

    def test_several_backend_roots_ask(self) -> None:
        code, out = self.check()
        self.assertEqual(code, 2, out)
        self.assertIn("--dir", out)
        self.assertEqual(self.check("--dir", "a")[0], 0)

    def test_missing_base_and_missing_folder(self) -> None:
        code, out = self.check(base="nope")
        self.assertEqual(code, 2)
        self.assertIn("no base ref found", out)
        self.assertEqual(self.check("--dir", "missing")[0], 2)


if __name__ == "__main__":
    unittest.main()
