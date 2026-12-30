# Foureyes

A writing tool where AI critiques and questions but never writes.

Foureyes is a desktop Markdown editor with an editor built in. It reads your draft against what you said the piece is for, tells you what a reader would run into, and asks you to fix it. Every word in the draft gets there through your keyboard: there is no button, menu, or setting that puts the model's words in your document.

## Why not ask a chatbot?

You can paste a draft into a chat and ask for feedback. Two things go wrong. Tell a chat not to rewrite, and a long session forgets; the worst rewrite is the one you don't notice, because it reads almost like you. Foureyes can't rewrite: there is no code path from the model to your draft, so the rule doesn't depend on a prompt holding. And a chat answers every question in the same shape, a long reply. Foureyes shapes feedback by the work at hand. The big picture (why the piece exists, who it's for, whether the order carries them) comes as a letter you work through point by point, with a score that goes up as you do. Sentence-level problems come as comments pinned to the lines they're about, and they stay on those lines as you edit.

## How it reads

1. **Shape.** Foureyes reads the whole piece and writes a short letter: who it read the piece as being for, a score out of five, what works, and up to four points in the order to work them. Where the draft leaves its purpose or reader unclear and the feedback depends on it, the letter asks you first; your answer becomes the brief it reads against. Open a point and Foureyes marks the passage. Change it, and Foureyes says what the change did and what's left, then marks the point done and scores the piece again. When every point is done, it says what still keeps the score where it is.
2. **Line.** Notes on clarity and copy appear as pins beside the lines they're about. Edit a line and Foureyes follows up on its note.

You can also paste someone else's review. Foureyes splits it into their points, in their order, and you work them the same way. It doesn't judge their feedback or add its own.

When feedback asks for a different piece rather than fixes, start a new draft. The last one stays beside you, read only, while you rewrite; then Foureyes reads the new draft against the old one and the feedback: what it answered, what it lost, and what's new.

Foureyes reads only when you ask. It uses the `claude` or `codex` CLI you're already logged into, so it runs on your Claude or ChatGPT plan without storing your model credentials.

## Where your draft goes

Your draft goes to Anthropic or OpenAI through the CLI you picked, under that CLI's own terms. Foureyes has no telemetry and requires no Foureyes account. It checks GitHub for updates and uses your `gh` login for GitHub files and research repositories.

If you enable Foureyes Sync, Foureyes encrypts files opened from GitHub, including uncommitted edits, notes, briefs, conversations and session recordings, before sending them to your own server. Files opened from disk don't sync.

Use **File → Open from GitHub…** to paste a repository, branch, folder, Markdown file or open pull request link. Save keeps your changes locally. Commit sends just that file to the selected branch, even if it’s the default branch.

## Install

Download the latest installer for macOS, Windows, or Linux from [Releases](https://github.com/joelhans/stet/releases). The macOS app is signed and notarized. The Windows installer isn't signed yet, so the first time, SmartScreen may say it protected your PC: click **More info**, then **Run anyway**.

Then install and log into [Claude Code](https://code.claude.com/docs/en/overview) or [Codex](https://developers.openai.com/codex/cli) from a terminal.

## Develop

Needs Node 26, pnpm, and [Rust](https://rustup.rs).

    pnpm install
    pnpm --filter @stet/app desktop   # the app
    pnpm dev                          # browser build for UI work; no CLI providers
    pnpm --filter @stet/site dev      # the website (apps/site)
    pnpm test
    pnpm check

`AGENTS.md` describes how the app is put together.

## Feedback

Foureyes got a note wrong? [Tell us which one](https://github.com/joelhans/stet/issues/new?template=wrong-note.yml); those reports tune the reader. Bugs, ideas, and pull requests are in [CONTRIBUTING](CONTRIBUTING.md).

## License

Foureyes is under the [MIT License](LICENSE).

Foureyes bundles [Manrope](https://github.com/sharanda/manrope) and [iA Writer Duo](https://github.com/iaolo/iA-Fonts), both under the [SIL Open Font License](https://openfontlicense.org); their licenses are in `apps/app/public/fonts/`. Icons are [Lucide](https://lucide.dev) (ISC).
