import { describe, expect, it } from 'vitest'
import { ICON_SIZES, drawIcon, encodePng } from '../scripts/generate-icons.js'

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

describe('generate-icons', () => {
    it('covers every size the extension stores require', () => {
        expect(ICON_SIZES).toEqual([16, 32, 48, 128])
    })

    it.each(ICON_SIZES)('produces a real %dpx PNG with matching dimensions', size => {
        const png = encodePng(size, drawIcon(size))

        expect([...png.subarray(0, 8)]).toEqual(PNG_SIGNATURE)
        // IHDR starts at byte 16: width and height as big endian uint32
        expect(png.readUInt32BE(16)).toBe(size)
        expect(png.readUInt32BE(20)).toBe(size)
        expect(png.subarray(-8).includes(Buffer.from('IEND'))).toBe(true)
    })

    it('draws the accent disc on the background color', () => {
        const size = 32
        const pixels = drawIcon(size)
        const at = (x, y) => [...pixels.subarray((y * size + x) * 4, (y * size + x) * 4 + 3)]

        expect(at(16, 16)).toEqual([99, 102, 241]) // center: accent
        expect(at(0, 0)).toEqual([24, 24, 27])     // corner: background
    })
})
