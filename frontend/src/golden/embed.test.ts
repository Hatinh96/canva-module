import { describe, expect, it } from 'vitest'
import { cmsAddress, isEmbedded, unsavedState } from './embed'

const ID = '01a237cd-c6b8-7387-90fe-85c8d276b42c'

describe('the Designer inside the CMS page', () => {
  it('sends a page opened on its own to the CMS tab that holds it', () => {
    expect(cmsAddress('')).toBe('/#designer')
    expect(cmsAddress(`?channel=c1&id=${ID}`)).toBe(`/#designer/${ID}`)
    expect(cmsAddress('?w=2560&h=1440')).toBe('/#designer?w=2560&h=1440')
    expect(cmsAddress(`?advertiser=a1&id=${ID}`)).toBe(`/#portal-designs/${ID}`)
    // Nothing from the address reaches the CMS page unchecked.
    expect(cmsAddress('?id=../x&w=1e9&h=2')).toBe('/#designer')
  })

  it('is embedded only when asked and inside a frame', () => {
    expect(isEmbedded('?embed=1')).toBe(false) // the test window is not inside a frame
    expect(isEmbedded('')).toBe(false)
  })

  it('counts a change as unsaved until the CMS holds it', () => {
    expect(['dirty', 'saving', 'conflict', 'error'].every(unsavedState)).toBe(true)
    expect(['idle', 'saved', 'local'].some(unsavedState)).toBe(false)
  })
})
