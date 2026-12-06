import { describe, expect, it } from 'vitest'
import type { DoryDocument } from '@/types/document'
import { createBlankDocument } from '@/lib/document'
import { renderableObjects } from '@/editor/engine/render'
import { WIDGET_KINDS, docRect, linkWidgets, linkedOverlays, newWidget, readWidget, startFrame, widgetBox, widgetDoc, widgetWords, widgetsNews } from './widgets'

const PAGE = { width: 1920, height: 1080 }
const design = { id: 'd1', title: 'Sảnh' }

function docWith(...kinds: (typeof WIDGET_KINDS)[number][]): DoryDocument {
  const doc = createBlankDocument(PAGE.width, PAGE.height)
  doc.pages[0].objects = kinds.map((kind, i) => widgetDoc(kind, PAGE, `w${i}`))
  return doc
}

describe('khối tiện ích', () => {
  it('đọc lại khối đã lưu và bỏ thứ không phải khối', () => {
    for (const kind of WIDGET_KINDS) expect(readWidget(newWidget(kind))).toEqual(newWidget(kind))
    expect(readWidget(null)).toBeNull()
    expect(readWidget({ kind: 'live' })).toBeNull()
    expect(readWidget({ kind: 'clock', params: { format: 'x', showDate: 1 }, style: { opacity: 5, plate: 'glass', color: 'red' } })).toEqual({ kind: 'clock', params: { format: '24h', showDate: false }, style: { opacity: 20, plate: 'none', plateColor: '#000000', color: '#ffffff', plateOpacity: 100, radius: 0, font: 'sans', textScale: 100 } })
    // Phông, cỡ chữ, bo góc, độ đậm nền: ngoài khoảng thì ép về khoảng, phông lạ thành không chân.
    expect(readWidget({ kind: 'text', style: { plateOpacity: 5, radius: 80, font: 'comic', textScale: 12.4 } })?.style).toMatchObject({ plateOpacity: 10, radius: 50, font: 'sans', textScale: 40 })
    expect(readWidget({ kind: 'text', style: { plateOpacity: 40, radius: 25, font: 'serif', textScale: 60 } })?.style).toMatchObject({ plateOpacity: 40, radius: 25, font: 'serif', textScale: 60 })
    expect(readWidget({ kind: 'ticker', params: { lines: Array(30).fill('a'.repeat(300)), speed: 9 } })?.params).toMatchObject({ speed: 5 })
    expect(readWidget({ kind: 'ticker', params: { lines: Array(30).fill('a'.repeat(300)) } })?.params.lines).toHaveLength(20)
    expect(readWidget({ kind: 'text', params: { text: 'x'.repeat(200) } })?.params.text).toHaveLength(120)
    expect(readWidget({ kind: 'qr', overlayId: 'bad id' })?.overlayId).toBeUndefined()
    expect(readWidget({ kind: 'qr', overlayId: 'ov-1' })?.overlayId).toBe('ov-1')
  })

  it('chữ xem trước theo nội dung của khối', () => {
    expect(widgetWords({ ...newWidget('clock'), params: { format: '12h', showDate: true } })).toBe('10:05 SA · 06/12')
    expect(widgetWords({ ...newWidget('ticker'), params: { lines: [' A ', '', 'B'] } })).toBe('A   •   B')
    expect(widgetWords(newWidget('text'))).toBe('Nhãn chữ')
  })

  it('khối mới nằm trọn trong trang, cả màn dọc', () => {
    for (const page of [PAGE, { width: 1080, height: 1920 }]) {
      for (const kind of WIDGET_KINDS) {
        const f = startFrame(kind, page)
        expect(f.cx - f.width / 2).toBeGreaterThanOrEqual(0)
        expect(f.cy - f.height / 2).toBeGreaterThanOrEqual(0)
        expect(f.cx + f.width / 2).toBeLessThanOrEqual(page.width)
        expect(f.cy + f.height / 2).toBeLessThanOrEqual(page.height)
      }
    }
    const qr = startFrame('qr', PAGE)
    expect(qr.width).toBe(qr.height)
    // Khối ở góc giữ lề an toàn 3% của Lớp phủ ở cả hai chiều: không có cảnh báo "Sát mép".
    for (const kind of ['weather', 'clock', 'qr'] as const) {
      const box = widgetBox(kind, { left: startFrame(kind, PAGE).cx - startFrame(kind, PAGE).width / 2, top: startFrame(kind, PAGE).cy - startFrame(kind, PAGE).height / 2, width: startFrame(kind, PAGE).width, height: startFrame(kind, PAGE).height }, PAGE)!
      expect(Math.min(box.xBp, box.yBp, 10000 - box.xBp - box.wBp, 10000 - box.yBp - box.hBp)).toBeGreaterThanOrEqual(300)
    }
  })

  it('đổi khung trên trang sang phần vạn: cắt phần ngoài trang, QR giữ vuông', () => {
    expect(widgetBox('clock', { left: 960, top: 540, width: 960, height: 270 }, PAGE)).toEqual({ xBp: 5000, yBp: 5000, wBp: 5000, hBp: 2500 })
    expect(widgetBox('clock', { left: -100, top: -100, width: 292, height: 208 }, PAGE)).toEqual({ xBp: 0, yBp: 0, wBp: 1000, hBp: 1000 })
    expect(widgetBox('clock', { left: 2000, top: 0, width: 100, height: 100 }, PAGE)).toBeNull()
    const qr = widgetBox('qr', { left: 0, top: 0, width: 400, height: 200 }, PAGE)!
    expect((qr.wBp / 10000) * PAGE.width).toBeCloseTo((qr.hBp / 10000) * PAGE.height, 0)
    expect(widgetBox('text', { left: 0, top: 0, width: 10, height: 10 }, { width: 0, height: 0 })).toBeNull()
  })

  it('khung bao tính theo tâm và tỉ lệ phóng', () => {
    expect(docRect({ id: 'a', type: 'goldenwidget', left: 500, top: 300, width: 200, height: 100, scaleX: 2, scaleY: 0.5 })).toEqual({ left: 300, top: 275, width: 400, height: 50 })
    expect(docRect({ id: 'a', type: 'goldenwidget', left: 10, top: 20, width: 200, height: 100, originX: 'left', originY: 'top' })).toEqual({ left: 10, top: 20, width: 200, height: 100 })
  })

  it('gói gửi CMS: các khối của trang đang mở, bỏ khối ẩn', () => {
    const doc = docWith('weather', 'clock', 'qr')
    doc.pages[0].objects[1].visible = false
    const news = widgetsNews(doc, doc.pages[0].id, design)!
    expect(news.open).toBe('widgets')
    expect(news.page).toEqual(PAGE)
    expect(news.widgets.map((w) => w.kind)).toEqual(['weather', 'qr'])
    expect(news.widgets[0]).toMatchObject({ id: 'w0', name: 'Thời tiết' })
    expect(news.retired).toEqual([])
    expect(widgetsNews(doc, 'khong-co', design)).toBeNull()
  })

  it('ghi lớp phủ vào khối; khối xóa đi thì lớp phủ của nó được báo để lưu trữ', () => {
    const doc = docWith('weather', 'clock')
    const linked = linkWidgets(doc, [{ id: 'w0', overlayId: 'ov-a' }, { id: 'w1', overlayId: 'ov-b' }, { id: 'la', overlayId: 'ov-c' }], [])
    expect(linked).not.toBe(doc)
    expect(readWidget(linked.pages[0].objects[0].widget)?.overlayId).toBe('ov-a')
    expect(linkedOverlays(linked)).toEqual(['ov-a', 'ov-b', 'ov-c'])
    expect(linkWidgets(linked, [{ id: 'w0', overlayId: 'ov-a' }], [])).toBe(linked)
    const news = widgetsNews(linked, linked.pages[0].id, design)!
    expect(news.widgets.map((w) => w.overlayId)).toEqual(['ov-a', 'ov-b'])
    expect(news.retired).toEqual(['ov-c'])
    const cut = { ...linked, pages: [{ ...linked.pages[0], objects: [linked.pages[0].objects[0]] }] }
    expect(widgetsNews(cut, cut.pages[0].id, design)!.retired).toEqual(['ov-b', 'ov-c'])
    expect(linkedOverlays(linkWidgets(cut, [], ['ov-b', 'ov-c']))).toEqual(['ov-a'])
  })

  it('khối tiện ích không vào hình xuất', () => {
    const doc = docWith('weather')
    doc.pages[0].objects.push({ id: 'r', type: 'rect' })
    expect(renderableObjects(doc.pages[0].objects).map((o) => o.id)).toEqual(['r'])
    // Ảnh thu nhỏ của trang trong trình thiết kế thì có khối.
    expect(renderableObjects(doc.pages[0].objects, true).map((o) => o.id)).toEqual(['w0', 'r'])
  })
})
