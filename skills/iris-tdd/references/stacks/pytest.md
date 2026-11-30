# pytest (and pytest-django)

- One test: `pytest path/test_x.py::test_name`. While iterating: `-k`, `--lf`, `-x`.
- Read the header: root, plugins, and for Django the settings module. It must be the
  test one.
- Django: `--reuse-db` to iterate; `--create-db` once after a migration or a branch
  switch across migrations. Two runs need two databases.

```python
# Strong: through the endpoint, read back through the interface
@pytest.mark.django_db
def test_closed_booking_cannot_be_approved(client_for, booking):
    client = client_for(permission="approve_bookings", owner=booking.owner_id)
    client.post(f"/bookings/{booking.id}/close")

    response = client.post(f"/bookings/{booking.id}/approve")

    assert response.status_code == 409
    assert client.get(f"/bookings/{booking.id}").json()["status"] == "closed"


# Weak: checks the wiring
def test_approve_calls_service(mocker):
    approve = mocker.patch("bookings.service.approve")
    views.approve(request, 1)
    approve.assert_called_once()
```

- After-commit hooks do not run in a rolled-back test: use
  `django_capture_on_commit_callbacks(execute=True)` or a transactional test.
- Query counts: `django_assert_num_queries`.
- Patch a name where it is used, not where it is defined, and only at an edge.
- Time: inject a clock, or the project's freezing tool. Decimals: compare `Decimal`
  built from strings.
