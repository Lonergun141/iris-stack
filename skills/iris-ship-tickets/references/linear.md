# Linear

Connector tool names carry a prefix that differs per session: search for the part below.

- **Access:** `whoami`. **Read:** `get_issue`, then `list_comments` (not part of the
  issue), then `extract_images` on screenshots. Upload links expire in minutes: fetch
  again instead of reusing.
- **Post:** `save_comment`. **Images:** `prepare_file_upload`, PUT the file with the
  headers it returns, then put its Markdown in the comment.
- **Status:** statuses belong to a team and differ between teams. `list_issue_statuses`
  first, then `save_issue`. **PR link:** `save_issue` links or an attachment.
- `labels` on `save_issue` replaces all labels; use add and remove. Do not send
  `assignee`.
- Before creating an issue, search for a match. `team` is required.

Other trackers: the same seven operations (access, read, comments, images, post, status,
link). GitHub: `gh issue view N --comments`, `gh issue comment`, "Fixes #N" in the PR.
Jira and others: the connected tool, or pasted text and printed updates.
