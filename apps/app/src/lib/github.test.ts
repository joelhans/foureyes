import { describe, expect, it } from 'vitest'
import type { CommandRunner } from '@stet/core'
import { findGitHub, renamedIn } from './github.js'

describe('opening GitHub links', () => {
  const repo = 'https://github.com/field/notes'
  const gh: CommandRunner = {
    detect: async () => 'gh',
    async run({ args }) {
      const stdout = args[1]?.includes('/branches?') ? 'main\nwork/essay\n' : JSON.stringify({
        files: ['posts/first.mdx', 'posts/cover.png', 'posts/sub/second.markdown', 'posts-old/third.md'],
      })
      return { code: 0, stdout, stderr: '', files: {} }
    },
  }

  it('keeps a slash in the branch and decodes the file name without line links or query parameters', async () => {
    expect(await findGitHub(gh, `${repo}/blob/work/essay/posts/a%20%23story.md?plain=1#L3`)).toMatchObject({
      branch: 'work/essay', files: ['posts/a #story.md'], direct: true,
    })
  })

  it('offers the branches of a repo and limits a folder link to Markdown beneath it', async () => {
    expect(await findGitHub(gh, `${repo}/`)).toMatchObject({ branches: ['main', 'work/essay'] })
    expect(await findGitHub(gh, `${repo}/tree/work/essay/posts/`)).toMatchObject({
      branch: 'work/essay', files: ['posts/first.mdx', 'posts/sub/second.markdown'],
    })
  })

  it('never guesses a branch for a tag or accepts a link from another host', async () => {
    await expect(findGitHub(gh, `${repo}/blob/main-old/page.md`)).rejects.toThrow('No matching branch')
    await expect(findGitHub(gh, `https://example.com/${repo}/pull/3`)).rejects.toThrow('GitHub')
    await expect(findGitHub(gh, `${repo}/blob/main/cover.png`)).rejects.toThrow('Markdown')
  })
})

describe('renamedIn', () => {
  const old = 'blog/anonymous-tunnels.mdx'

  it('follows a rename GitHub saw', () => {
    const files = [
      { filename: 'blog/other.mdx', status: 'modified' },
      { filename: 'blog/anon-tunnels/index.mdx', status: 'renamed', previous_filename: old },
    ]
    expect(renamedIn(files, old)).toBe('blog/anon-tunnels/index.mdx')
  })

  it('takes the one Markdown file added where the old one was removed', () => {
    const files = [
      { filename: old, status: 'removed' },
      { filename: 'blog/anon-tunnels/index.mdx', status: 'added' },
      { filename: 'blog/anon-tunnels/chart.png', status: 'added' },
    ]
    expect(renamedIn(files, old)).toBe('blog/anon-tunnels/index.mdx')
  })

  it('does not guess when the commit leaves it open', () => {
    expect(renamedIn([{ filename: 'blog/a.mdx', status: 'renamed', previous_filename: 'blog/b.mdx' }], old)).toBeNull()
    expect(renamedIn([{ filename: old, status: 'removed' }, { filename: 'a.md', status: 'added' }, { filename: 'b.md', status: 'added' }], old)).toBeNull()
    expect(renamedIn([{ filename: old, status: 'modified' }, { filename: 'a.md', status: 'added' }], old)).toBeNull()
  })
})
