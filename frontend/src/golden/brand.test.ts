import { afterEach, describe, expect, it, vi } from 'vitest'
import type { BrandKit } from '@/types/api'
import { CmsError } from './api'
import { type CmsKit, createCmsBrand, createMemoryBrand, kitFromCms, kitToCms } from './brand'

const MEDIA = 'cms-media:0193a7a0-0000-7000-8000-000000000001'
const stored: CmsKit = {
  id: 'k1',
  name: 'Golden',
  isDefault: true,
  colors: [{ id: 'c1', name: '#032960', hex: '#032960' }],
  fonts: [{ role: 'heading', family: 'Be Vietnam Pro' }],
  logos: [
    { id: 'l1', name: 'Logo', url: MEDIA, width: 800, height: 200, kind: 'image' },
    { id: 'l2', name: 'Dấu', url: 'data:image/svg+xml;base64,PHN2Zy8+', width: 0, height: 0, kind: 'svg' },
  ],
  advertiserId: null,
  createdAt: '2026-12-03T01:00:00+00:00',
  updatedAt: '2026-12-03T02:00:00+00:00',
}
const fresh = (name: string, isDefault = false): BrandKit => ({ id: '', name, is_default: isDefault, colors: [], fonts: [], logos: [], created_at: '', updated_at: '' })

interface Sent {
  method: string
  path: string
  headers: Record<string, string>
  body: Record<string, unknown> | null
}
/** Stands in for the CMS: records what was sent and answers with `answer`. */
function cms(answer: (sent: Sent) => { status?: number; body: unknown }): Sent[] {
  const sent: Sent[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request: Sent = { method: init?.method ?? 'GET', path: String(input), headers: (init?.headers ?? {}) as Record<string, string>, body: init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null }
      sent.push(request)
      const { status = 200, body } = answer(request)
      return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
    }),
  )
  return sent
}

afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('brand kits: the CMS shape', () => {
  it('reads a kit of the CMS as the Brand panel expects it', () => {
    const kit = kitFromCms(stored)
    expect(kit).toMatchObject({ id: 'k1', name: 'Golden', is_default: true, created_at: stored.createdAt, updated_at: stored.updatedAt })
    expect(kit.colors).toEqual(stored.colors)
    expect(kit.fonts).toEqual(stored.fonts)
    expect(kit.logos.map((l) => [l.id, l.kind, l.url, l.thumb_url, l.width])).toEqual([
      ['l1', 'image', MEDIA, MEDIA, 800],
      ['l2', 'svg', stored.logos[1].url, stored.logos[1].url, 0],
    ])
  })

  it('writes a kit back without losing anything, sizes as whole numbers', () => {
    expect(kitToCms(kitFromCms(stored))).toEqual({ name: 'Golden', isDefault: true, colors: stored.colors, fonts: stored.fonts, logos: stored.logos })
    const odd = kitFromCms(stored)
    odd.name = '  Quán  '
    odd.logos[0] = { ...odd.logos[0], width: 120.6, height: Number.NaN }
    expect(kitToCms(odd)).toMatchObject({ name: 'Quán', logos: [{ width: 121, height: 0 }, {}] })
  })

  it('drops a font role the panel does not know', () => {
    expect(kitFromCms({ ...stored, fonts: [...stored.fonts, { role: 'caption' as never, family: 'Inter' }] }).fonts).toEqual(stored.fonts)
  })
})

describe('brand kits: over HTTP', () => {
  it("lists the staff's kits with the selected organization and channel", async () => {
    localStorage.setItem('golden-cms-organization-id', 'org-1')
    sessionStorage.setItem('golden-cms-channel:org-1', '0193a7a0-0000-7000-8000-00000000000c')
    const sent = cms(() => ({ body: { kits: [stored], limits: { maxKits: 20 } } }))
    const kits = await createCmsBrand(null).list()
    expect(kits.map((k) => k.name)).toEqual(['Golden'])
    expect(sent).toHaveLength(1)
    expect(sent[0]).toMatchObject({ method: 'GET', path: '/v1/designs/brand-kits', body: null })
    expect(sent[0].headers).toMatchObject({ 'X-Golden-Organization-Id': 'org-1', 'X-Golden-Channel-Id': '0193a7a0-0000-7000-8000-00000000000c' })
    sessionStorage.clear()
  })

  it('creates a new kit once and saves a known one in place', async () => {
    const sent = cms((request) => ({ body: { kit: { ...stored, name: String(request.body?.name) } } }))
    const brand = createCmsBrand(null)
    const made = await brand.save(fresh('Quán mới', true))
    expect(made).toMatchObject({ id: 'k1', name: 'Quán mới' })
    expect(sent[0]).toMatchObject({ method: 'POST', path: '/v1/designs/brand-kits' })
    expect(sent[0].body).toMatchObject({ name: 'Quán mới', isDefault: true, colors: [], fonts: [], logos: [] })
    expect(String(sent[0].body?.idempotencyKey)).toMatch(/^[0-9a-f-]{36}$/)
    expect(sent[0].body).not.toHaveProperty('advertiserId')

    await brand.save({ ...made, name: 'Đổi tên' })
    expect(sent[1]).toMatchObject({ method: 'PUT', path: '/v1/designs/brand-kits/k1' })
    expect(sent[1].body).not.toHaveProperty('idempotencyKey')
    expect(sent[1].body).not.toHaveProperty('id')

    await brand.remove('k1')
    expect(sent[2]).toMatchObject({ method: 'DELETE', path: '/v1/designs/brand-kits/k1', body: null })
  })

  it("uses the portal's routes for an advertiser and names the advertiser on a create", async () => {
    localStorage.setItem('golden-cms-organization-id', 'org-1')
    sessionStorage.setItem('golden-cms-channel:org-1', '0193a7a0-0000-7000-8000-00000000000c')
    const sent = cms(() => ({ body: { kit: stored, kits: [] } }))
    const brand = createCmsBrand('adv-1')
    await brand.list()
    await brand.save(fresh('Trà'))
    await brand.save(kitFromCms(stored))
    expect(sent.map((s) => `${s.method} ${s.path}`)).toEqual(['GET /v1/ad-portal/designs/brand-kits', 'POST /v1/ad-portal/designs/brand-kits', 'PUT /v1/ad-portal/designs/brand-kits/k1'])
    expect(sent[1].body).toMatchObject({ advertiserId: 'adv-1' })
    expect(sent[2].body).not.toHaveProperty('advertiserId')
    // An advertiser's login has no channel of its own to name.
    expect(sent[0].headers).not.toHaveProperty('X-Golden-Channel-Id')
    sessionStorage.clear()
  })

  it("answers a refusal with the CMS's own code and wording", async () => {
    cms(() => ({ status: 409, body: { error: 'conflict', message: 'Đã đủ số bộ thương hiệu. Xóa bớt để tạo thêm.' } }))
    await expect(createCmsBrand(null).save(fresh('Thêm'))).rejects.toMatchObject({ status: 409, code: 'conflict', message: 'Đã đủ số bộ thương hiệu. Xóa bớt để tạo thêm.' })
    cms(() => ({ status: 401, body: {} }))
    await expect(createCmsBrand(null).list()).rejects.toMatchObject({ status: 401, message: expect.stringContaining('đăng nhập lại') })
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')))
    await expect(createCmsBrand(null).list()).rejects.toBeInstanceOf(CmsError)
  })
})

describe('brand kits: in memory (the dev server)', () => {
  it('makes the first kit the default and keeps one default', async () => {
    const brand = createMemoryBrand()
    expect(await brand.list()).toEqual([])
    const first = await brand.save(fresh('Một'))
    expect(first.is_default).toBe(true)
    const second = await brand.save(fresh('Hai'))
    expect(second.is_default).toBe(false)
    await brand.save({ ...second, is_default: true, colors: [{ id: 'c', name: '#000000', hex: '#000000' }] })
    const kits = await brand.list()
    expect(kits.map((k) => [k.name, k.is_default, k.colors.length])).toEqual([
      ['Một', false, 0],
      ['Hai', true, 1],
    ])
    // What was answered is a copy: changing it changes nothing stored.
    kits[1].colors.length = 0
    expect((await brand.list())[1].colors).toHaveLength(1)
    await brand.remove(first.id)
    expect(await brand.list()).toHaveLength(1)
    await expect(brand.remove(first.id)).rejects.toMatchObject({ status: 404 })
    await expect(brand.save({ ...first, name: 'Mất' })).rejects.toMatchObject({ status: 404 })
  })
})
