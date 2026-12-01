# Main Branch Elevation

This runbook documents the production gate for `main`.

## Target policy

- `main` is the only production branch.
- No direct pushes to `main`.
- All production changes merge through pull requests.
- Passing automation is required before merge.

## Branching model

This repo uses trunk-based development. `main` is the only long-lived branch. There is no `dev` or staging branch.

- Every change starts as a short-lived branch (or git worktree) off the latest `main`, named `<username>/<descriptive-slug>`.
- Each branch becomes one pull request into `main`, squash-merged. The PR title becomes the commit subject, so it uses the conventional commit format.
- Independent changes get independent PRs off `main`. Do not stack PRs unless one depends on the other.
- Merged branches are deleted automatically (the repository setting "Automatically delete head branches" is on). Remove the matching local branch and worktree after merging.
- Dependabot PRs also target `main`, and each merges only after its checks pass.
- Safety comes from required checks and Vercel preview deployments before merge, not from a staging branch.
- A long-lived branch is created only for a change too large to land in one PR, such as a data-model migration. Keep it rebased or merged from `main` often, and delete it once it lands. Use a merge commit, not a squash, to bring such a branch into `main` so the histories do not diverge.

Reasons a `dev` branch was rejected (2026-12-01): checks and previews already gate every PR; squash merges make a `dev` to `main` flow diverge; and the daily pipeline and production deploys run from `main`, so changes parked on `dev` would be easy to forget.

## GitHub ruleset to apply manually

Create a branch ruleset for `main` with these settings:

- Require a pull request before merging.
- Require branches to be up to date before merging.
- Require conversation resolution before merging.
- Require status checks before merging.
- Required checks:
  - `Repo Quality / Verify Repository`
  - `Website Quality / Verify Website`
- Block force pushes.
- Block branch deletion.

This repository cannot enforce those remote GitHub settings from code alone, so the ruleset must be applied in the GitHub UI.

## Release flow

1. Open a pull request into `main`.
2. Confirm Vercel preview deployment is healthy.
3. Wait for `Repo Quality` and `Verify Website` to pass.
4. Resolve review conversations.
5. Merge to `main`.
6. Confirm the Vercel production deploy succeeds.
7. Run hosted smoke verification against production.

## Post-deploy verification

- `/`
- `/goose/predictions`
- `/goose/performance`
- `/goose/replay`
- `/about`
- `/contact`
- `/data-use`

Run:

```bash
SMOKE_BASE_URL=https://jambandnerd.com npm run test:web:smoke:hosted
```

## Rollback

1. Revert the offending pull request on GitHub.
2. Merge the revert into `main`.
3. Confirm the new production deployment completes.
4. Re-run hosted smoke verification.
