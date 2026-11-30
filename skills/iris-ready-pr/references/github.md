# GitHub

Needs `gh`, signed in (`gh auth status`). Run from the PR's repository.

## Find

```bash
gh pr view --json number,url,headRefName,baseRefName,title      # current branch
```

## Collect

```bash
gh api graphql --paginate -f query='
query($o:String!,$r:String!,$n:Int!,$endCursor:String){repository(owner:$o,name:$r){pullRequest(number:$n){
  reviewThreads(first:100,after:$endCursor){pageInfo{hasNextPage endCursor}
    nodes{id isResolved isOutdated path line
      comments(first:100){pageInfo{hasNextPage endCursor} nodes{author{login} body url}}}}}}}' \
  -f o=OWNER -f r=REPO -F n=NUMBER

gh pr view NUMBER --json reviews,comments
gh pr view NUMBER --json statusCheckRollup,mergeable,mergeStateStatus,reviewDecision
```

`--paginate` follows threads only. When a thread's `comments.pageInfo.hasNextPage` is
true, read the rest:

```bash
gh api graphql --paginate -f query='
query($t:ID!,$endCursor:String){node(id:$t){... on PullRequestReviewThread{
  comments(first:100,after:$endCursor){pageInfo{hasNextPage endCursor} nodes{author{login} body url}}}}}' \
  -f t=THREAD_ID
```

## Reply and resolve

Put a long reply in a file, so quotes and backticks survive the shell.

```bash
gh api graphql -f query='
mutation($t:ID!,$b:String!){addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:$t,body:$b}){comment{url}}}' \
  -f t=THREAD_ID -F b=@reply.md

gh api graphql -f query='
mutation($t:ID!){resolveReviewThread(input:{threadId:$t}){thread{isResolved}}}' -f t=THREAD_ID

gh pr comment NUMBER --body-file summary.md       # summaries and top-level comments
gh pr diff NUMBER --name-only                     # unrelated files?
```

Write a bare `@name` only for a person you mean to notify.

## Facts

- `mergeable: UNKNOWN` means GitHub is still working it out: read again once.
- `reviewDecision: CHANGES_REQUESTED` needs that reviewer to approve again.
- Deleting a merged branch can close a PR stacked on it. Retarget the next PR first.
