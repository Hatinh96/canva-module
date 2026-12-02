import { describe, expect, it } from 'vitest'
import { detectLocale, resolveLocale, savedLocale, setLocale, getLocale, LOCALE_KEY } from './locale'
import { activateLocale, loadLocale, localized, msg } from './catalog'
import zhCN from './zh-CN.json'
import zhTW from './zh-TW.json'
import vi from './vi.json'
import english from './en.json'
import functionInventory from './functions.json'
import { functions as zhCNFunctions } from './functions-zh-CN'
import { functions as zhTWFunctions } from './functions-zh-TW'
import { functions as viFunctions } from './functions-vi'

const englishKeys = Object.keys(english).sort()
const catalogs = { 'zh-CN': zhCN, 'zh-TW': zhTW, vi } as const
const localeFunctions = { 'zh-CN': zhCNFunctions, 'zh-TW': zhTWFunctions, vi: viFunctions } as const

describe('locale choice', () => {
  it.each([
    [['zh-Hans-CN', 'en-US'], 'zh-CN'],
    [['zh-SG'], 'zh-CN'],
    [['zh-Hant-HK'], 'zh-TW'],
    [['zh-TW'], 'zh-TW'],
    [['vi'], 'vi'],
    [['vi-VN', 'en-US'], 'vi'],
    [['vi_VN'], 'vi'],
    [['fr-FR', 'vi-VN', 'en-US'], 'vi'],
    [['fr-FR', 'en-US', 'zh-CN'], 'en'],
    [['fr-FR'], 'en'],
  ] as const)('detects %j', (languages, expected) => {
    expect(detectLocale(languages)).toBe(expected)
  })
  it('persists an explicit choice and ignores an invalid saved value', () => {
    expect(resolveLocale('zh-TW', ['en-US'])).toBe('zh-TW')
    expect(resolveLocale('vi', ['en-US'])).toBe('vi')
    expect(resolveLocale(null, ['vi-VN'])).toBe('vi')
    expect(resolveLocale('invalid', ['zh-CN'])).toBe('zh-CN')
    setLocale('zh-CN')
    expect(getLocale()).toBe('zh-CN')
    expect(document.documentElement.lang).toBe('zh-CN')
    expect(localStorage.getItem(LOCALE_KEY)).toBe('zh-CN')
    setLocale('en')
  })
  it('shows a default language without saving it, and keeps a saved choice', async () => {
    localStorage.removeItem(LOCALE_KEY)
    expect(savedLocale()).toBeNull()
    await activateLocale('vi', { persist: false })
    expect(getLocale()).toBe('vi')
    expect(document.documentElement.lang).toBe('vi')
    expect(localStorage.getItem(LOCALE_KEY)).toBeNull()
    expect(msg('Sign in')).toBe(vi['app.Sign in'])
    localStorage.setItem(LOCALE_KEY, 'zh-TW')
    expect(savedLocale()).toBe('zh-TW')
    localStorage.setItem(LOCALE_KEY, 'invalid')
    expect(savedLocale()).toBeNull()
    setLocale('en', { persist: false })
    expect(localStorage.getItem(LOCALE_KEY)).toBe('invalid')
    await activateLocale('vi')
    expect(localStorage.getItem(LOCALE_KEY)).toBe('vi')
    setLocale('en')
  })
  it('keeps English as fallback and reads the locale on access', async () => {
    await loadLocale('zh-CN')
    const strings = localized({ topbar: { file: 'File', untouched: 'Fallback' } })
    expect(strings.topbar.file).toBe('File')
    setLocale('zh-CN')
    expect(strings.topbar.file).toBe(zhCN['topbar.file'])
    expect(strings.topbar.untouched).toBe('Fallback')
    setLocale('en')
  })
})

describe('translation completeness', () => {
  it.each(['zh-CN', 'zh-TW', 'vi'] as const)('%s has exactly the English editor key set', locale => {
    expect(Object.keys(catalogs[locale]).sort()).toEqual(englishKeys)
    expect(englishKeys.length).toBeGreaterThan(1000)
    expect(Object.keys(localeFunctions[locale]).sort()).toEqual(Object.keys(functionInventory).sort())
  })
  it('leaves no Vietnamese message empty and keeps the catalogue placeholders', () => {
    expect(Object.entries(vi).filter(([, text]) => !text.trim()).map(([key]) => key)).toEqual([])
    const placeholders = (text: string) => (text.match(/{[a-z]+}/g) ?? []).sort()
    for (const [key, text] of Object.entries(english)) expect(placeholders(vi[key as keyof typeof vi]), key).toEqual(placeholders(text))
  })
  it('builds Vietnamese messages with their arguments and no English plural endings', async () => {
    await loadLocale('vi')
    setLocale('vi', { persist: false })
    const messages = localized({
      announce: { deleted: (n: number) => `Deleted ${n} layers` },
      workspace: { pageOf: (n: number, total: number) => `Page ${n} of ${total}` },
      audio: { freesound: { count: (n: number) => `${n} sounds` } },
    })
    expect(messages.announce.deleted(2)).toBe('Đã xóa 2 lớp')
    expect(messages.workspace.pageOf(1, 3)).toBe('Trang 1/3')
    expect(messages.audio.freesound.count(12345)).toBe(`${(12345).toLocaleString('vi-VN')} âm thanh`)
    setLocale('en', { persist: false })
  })
  it('keeps dynamic arguments and Chinese count without English plural endings', async () => {
    await loadLocale('zh-CN')
    setLocale('zh-CN')
    const messages = localized({ announce: { deleted: (n: number) => `Deleted ${n} layers` } })
    expect(messages.announce.deleted(1)).toContain('1')
    expect(messages.announce.deleted(2)).toContain('2')
    expect(messages.announce.deleted(2)).not.toMatch(/layers/)
    setLocale('en')
  })
})
