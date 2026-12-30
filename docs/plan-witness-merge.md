# Land Witness, then work on main

Land the writing environment on its own. Keep the next UX pass, sync,
replay, the rename and the release separate. A merge does not publish an
update. Keep main ready for a patch release while the follow-ups land.

## What would land

On Dec 30, 2026, `origin/main` was an ancestor of `origin/witness`. The
18 commits ahead of main included One Box, Write, the room of readers,
live Markdown and opening GitHub branches without a PR. A dry-run merge
gave exactly the Witness tree. The site still depicts the earlier app.

The screenshots include Synced and Replay Session. Those are on `sync`,
which already contains Witness and `provenance`, not on Witness alone.
The screenshot also says Open PR, which both branch tips have since
replaced. Record the build when reproducing. Keep using the sync build for
live synced drafts until that work lands; test Witness on a disposable
copy, never by opening newer app data with an older build.

## Before moving main

1. Fetch both tips again. If main moved, integrate it into Witness and
   rerun the checks on the resulting tree. Preserve the shared history so
   `sync` can take the changes without replaying the redesign.
2. Run `pnpm check`, `pnpm test` and both `@stet/app` and `@stet/site`
   builds. These passed on the Dec 30 candidate. Run the locked Rust
   clippy and test commands in `.github/workflows/checks.yml` on a machine
   with the native dependencies. A push to Witness does not run them.
3. On macOS, try a clean launch and a copy of a 0.9.1 profile. Check the
   Dock icon, menu shortcuts, local save/reopen, remembered position in
   Write/Shape/Line, earlier drafts, notes, brief and recording. Open an
   old PR file by branch link and verify uncommitted edits and history
   survive. Check conflict resolution and undo on a throwaway branch.
4. Prioritize the [scroll jump](ux-hiccups.md). If ordinary editing on
   Witness reproducibly loses the writer’s place, fix that before landing.
   If it only reproduces with sync, fix it there. Don’t hold the whole
   branch for the later recording review. Block on lost work or a broken
   upgrade, save, or commit path.

## Landing and follow-through

With Joel’s approval, fast-forward main to the verified tip if ancestry
still permits, push and watch the main checks, including Rust. No tag or
release. Branch new fixes from main. Bring main into sync before evaluating
it separately, including cross-machine edits and recording continuity.

Use the forthcoming recording for a separate pass against the
[UX log](ux-hiccups.md), [Line example](wrong-notes.md) and
[feature requests](feature-requests.md). Before the next minor release,
bring the site and contributor guidance into line with the shipped UI
and check the packaged app and updater. Joel owns launch copy and notes.
