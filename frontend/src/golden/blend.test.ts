import { describe, expect, it } from 'vitest'
import { followed } from './blend'

describe('followed', () => {
  it('maps the CMS tokens onto the Designer tokens', () => {
    const cms: Record<string, string> = { '--ds-text': ' #dfe9fb ', '--ds-text-muted': '#a4b6d0', '--ds-border': '#3a5070', '--ds-surface': '#10203c', '--ds-surface-sunken': '#0b1730' }
    expect(followed((name) => cms[name] ?? '')).toEqual({
      '--color-text': '#dfe9fb',
      '--color-text-muted': '#a4b6d0',
      '--color-border': '#3a5070',
      '--color-bg': '#10203c',
      '--color-bg-muted': '#0b1730',
    })
  })
  it('leaves out a token the CMS page does not define', () => {
    expect(followed((name) => (name === '--ds-text' ? '#161616' : ''))).toEqual({ '--color-text': '#161616' })
  })
})
