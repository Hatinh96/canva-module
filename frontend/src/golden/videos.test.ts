import { afterEach, describe, expect, it, vi } from 'vitest'
import { clipRef, libraryVideos, posterIdOf, resolveLibraryVideoSrc, videoAddress, videoIdOf } from './videos'

const ID = '01a237cd-c6b8-7387-90fe-85c8d276b42c'
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

describe('library videos', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('keeps library ids in the design, never an address that expires', () => {
    const ref = clipRef({ id: ID, name: 'Khai trương.mp4', width: 1080, height: 1920, durationMs: 15046, bytes: 9_000_000 })
    expect(ref.url).toBe(`cms-video:${ID}`)
    expect(ref.video).toMatchObject({ status: 'ready', posterUrl: `cms-poster:${ID}`, audioUrl: `cms-video:${ID}`, durationMs: 15046 })
    expect([videoIdOf(ref.url), posterIdOf(ref.thumbUrl)]).toEqual([ID, ID])
    // A file too large for the editor to decode its sound is placed silent rather than failing the export.
    expect(clipRef({ id: ID, name: 'Dài.mp4', width: null, height: null, durationMs: null, bytes: 60_000_000 }).video?.audioUrl).toBe('')
    expect(videoIdOf('cms-video:../x')).toBeNull()
    expect(resolveLibraryVideoSrc(null, 'https://elsewhere.example/a.mp4')).toBeNull()
  })

  it('lists the clips of the library with kind=video and pages of 60', async () => {
    const fetch = vi.fn(async (_input: RequestInfo | URL) => json({ files: [{ id: ID, name: 'Khai trương.mp4', contentType: 'video/mp4', width: 1920, height: 1080, bytes: 1, durationMs: 15046, createdAt: '2026-12-03T00:00:00Z' }], more: true }))
    vi.stubGlobal('fetch', fetch)
    const page = await libraryVideos(null).list(2)
    expect(String(fetch.mock.calls[0][0])).toContain('/v1/designs/media?kind=video&offset=60')
    expect(page.next).toBe('3')
    expect(page.results[0].video?.durationMs).toBe(15046)
  })

  it('takes only a path of this origin under the library content as the address', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ url: '//evil.example/content/providers/a.mp4' })))
    await expect(videoAddress(null, '01a237cd-c6b8-7387-90fe-85c8d276b42d', 1)).rejects.toThrow()
    vi.stubGlobal('fetch', vi.fn(async () => json({ url: '/content/providers/p/media/a.mp4?expires=1&signature=ab' })))
    await expect(videoAddress('adv', '01a237cd-c6b8-7387-90fe-85c8d276b42e', 1)).resolves.toBe('/content/providers/p/media/a.mp4?expires=1&signature=ab')
  })
})
