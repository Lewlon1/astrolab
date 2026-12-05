# CLAUDE.md — astrolab

Operational rules for Claude Code in this repo.

## Working agreement

**Supabase — hard rule.** NEVER write or apply migrations against Supabase **production**. Use a local stack or a dev/branch project.

**Session prompts must name files.** Any session prompt or plan must list the specific files it expects to touch, before work starts.

## Pull requests — feature walkthrough required

Every PR you open, and every PR description you write or update, must follow `.github/pull_request_template.md` with **every section filled in**. A reviewer has to be able to test the change from the description alone, without reading the diff.

1. **Summary**: what and why, 2–3 sentences.
2. **What changed**: exact file paths grouped by area, one line each on what changed. List migrations, env vars and feature flags explicitly, or write "none".
3. **Walkthrough of the new feature**: numbered steps as the user experiences it (where to go, what to click, what appears). For non-UI work, walk the code path instead: entry point → what happens → where the result shows up.
4. **How to test it manually**: setup (env, branch, test data, URL), then numbered steps, each ending in **Expected:** with the visible result. Include at least one edge/failure case and one regression check on nearby existing behaviour.
5. **Automated checks**: the commands you actually ran and their result. Default for this repo: `npm run lint` · `npm test` · `npm run build`.
6. **Risks & rollback**: what could break and how to revert.

Rules:
- Don't write "N/A" for the walkthrough or the manual test. For a refactor or docs-only PR, say there is no user-visible change and give the steps that prove behaviour is unchanged.
- Write the manual test steps from the running app, not from memory of the diff. If you couldn't run it, say so in the PR and mark those steps `[unverified]`.
- Any manual test touching the database runs against local/staging Supabase, never production.
- If a session ends without opening a PR, put the same walkthrough + manual test steps in the end-of-session summary.
