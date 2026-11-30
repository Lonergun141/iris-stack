# GitLab

Needs `glab`, signed in (`glab auth status`). `:id` in an API path means the current
repository's project. Check `glab api --help` for the installed version.

## Find and collect

```bash
glab mr view                                                             # current branch
glab api --paginate "projects/:id/merge_requests/IID/discussions?per_page=100"
glab api "projects/:id/merge_requests/IID"          # detailed_merge_status, head_pipeline
glab api "projects/:id/merge_requests/IID/approvals"
```

A discussion's notes carry `resolvable` and `resolved`. Work on discussions with a note
that is resolvable and not resolved. Notes that are not resolvable are the top-level
comments. Skip notes with `system: true`.

## Reply and resolve

```bash
glab api --method POST "projects/:id/merge_requests/IID/discussions/DISCUSSION_ID/notes" -F body=@reply.md
glab api --method PUT  "projects/:id/merge_requests/IID/discussions/DISCUSSION_ID?resolved=true"
glab api --method POST "projects/:id/merge_requests/IID/notes" -F body=@summary.md
```

## Facts

- A project can block merging until all discussions are resolved. That does not change
  the rule: leave deferred and disagreed ones open and say it blocks.
- `head_pipeline` can be null: then nothing ran.
