# Witness, Sync and Replay in 0.10.0

Decision, Dec 30: merge the three together on main and prepare a draft
release. Keep publication, the possible rename and the next UX pass
separate. Reserve 1.0 for editorial improvements informed by public use.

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

1. Fetch main, sync and Witness. Keep the shared history by integrating
   sync and the remaining Witness docs, then check the combined tree.
2. Run `pnpm check`, `pnpm test` and both `@stet/app` and `@stet/site`
   builds. These passed on the Dec 30 candidate. Run the locked Rust
   clippy and test commands in `.github/workflows/checks.yml` on a machine
   with the native dependencies. A push to Witness does not run them.

## Before publishing

1. On macOS, try a clean launch and a copy of a 0.9.1 profile. Check the
   Dock icon, menu shortcuts, local save/reopen, remembered position in
   Write/Shape/Line, earlier drafts, notes, brief and recording. Open an
   old PR file by branch link and verify uncommitted edits and history
   survive. Check conflict resolution and undo on a throwaway branch.
2. Prioritize the [scroll jump](ux-hiccups.md). If ordinary editing on
   Witness reproducibly loses the writer’s place, fix that before publishing.
   Check cross-machine edits and recording continuity on disposable drafts.
   Block on lost work or a broken
   upgrade, save, or commit path.

## Landing and follow-through

Branch new fixes from main. Keep the release in draft while Joel writes
the notes and decides on the name.

Use the forthcoming recording for a separate pass against the
[UX log](ux-hiccups.md), [Line example](wrong-notes.md) and
[feature requests](feature-requests.md). Before the next minor release,
bring the site and contributor guidance into line with the shipped UI
and check the packaged app and updater. Joel owns launch copy and notes.
