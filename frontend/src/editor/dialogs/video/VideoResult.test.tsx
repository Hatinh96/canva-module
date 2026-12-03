import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { VideoResult as Result } from '../../engine/export/video/types'
import { VideoResult } from './VideoResult'

const result = { blob: new Blob(['x']), filename: 'a.mp4', mime: 'video/mp4', format: 'mp4', durationMs: 5000, width: 1920, height: 1080, fps: 30, frames: 150, video: 'H.264', audio: null, warnings: [] } as unknown as Result

describe('the finished video', () => {
  const original = Element.prototype.scrollIntoView
  afterEach(() => {
    Element.prototype.scrollIntoView = original
  })

  it('closes without error where scrolling returns a promise (Chrome 156)', () => {
    const scroll = vi.fn(() => Promise.resolve())
    Element.prototype.scrollIntoView = scroll as unknown as typeof original
    const view = render(<VideoResult result={result} url="blob:x" />)
    expect(scroll).toHaveBeenCalledOnce()
    expect(() => view.unmount()).not.toThrow()
  })
})
