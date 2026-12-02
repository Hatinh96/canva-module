import { afterEach, describe, expect, it, vi } from 'vitest'
import { MEDIA_PAGE, listLibraryPictures, mediaIdOf, mediaSrc, resolveLibrarySrc } from './media'

const ID = '01a237cd-c6b8-7387-90fe-85c8d276b42c'

afterEach(() => vi.unstubAllGlobals())

describe('library pictures', () => {
  it('keeps only a well-formed cms-media address', () => {
    expect(mediaIdOf(mediaSrc(ID))).toBe(ID)
    expect(mediaIdOf('cms-media:../../v1/x')).toBeNull()
    expect(mediaIdOf('https://example.test/a.png')).toBeNull()
  })

  it('lists a page of the staff library as editor assets', async () => {
    const fetch = vi.fn(async (_input: RequestInfo | URL) => new Response(JSON.stringify({ files: [{ id: ID, name: 'Logo.png', contentType: 'image/png', width: 640, height: 360, bytes: 10, createdAt: '2026-12-03T00:00:00Z' }], more: true })))
    vi.stubGlobal('fetch', fetch)
    const page = await listLibraryPictures(null, 2, ' logo ')
    expect(String(fetch.mock.calls[0][0])).toBe(`/v1/designs/media?offset=${MEDIA_PAGE}&q=logo`)
    expect(page.next).toBe('3')
    expect(page.results[0]).toMatchObject({ id: ID, url: `cms-media:${ID}`, width: 640, kind: 'image' })
  })

  it('reads a picture once per tab through the advertiser portal', async () => {
    const fetch = vi.fn(async (_input: RequestInfo | URL) => new Response(new Blob(['x'], { type: 'image/png' })))
    vi.stubGlobal('fetch', fetch)
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:picture' }))
    const advertiser = '00000000-0000-4000-8000-000000000001'
    expect(await resolveLibrarySrc(advertiser, mediaSrc(ID))).toBe('blob:picture')
    expect(await resolveLibrarySrc(advertiser, mediaSrc(ID))).toBe('blob:picture')
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(String(fetch.mock.calls[0][0])).toBe(`/v1/ad-portal/designs/media/${ID}`)
    expect(resolveLibrarySrc(advertiser, '/media/templates/photos/a.webp')).toBeNull()
  })
})
