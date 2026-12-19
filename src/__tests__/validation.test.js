import { describe, it, expect } from 'vitest'
import { validateCheckout } from '../validation.js'
describe('validateCheckout', () => {
    it('accepts a complete, valid order', () => {
        expect(validateCheckout({
            name: 'Aisyah', mahallah: 'Aminah', pickupTime: '12:30'
        })).toEqual({})
    })
    it('reports every missing field', () => {
        const errors = validateCheckout({ name: '', mahallah: '', pickupTime: '' })
        expect(Object.keys(errors)).toEqual(['name', 'mahallah', 'pickupTime'])
    })
    it('rejects a pickup time outside opening hours', () => {
        // TODO 2: name and mahallah are valid, so only the late pickup time can fail.
        const errors = validateCheckout({ name: 'Aisyah', mahallah: 'Aminah', pickupTime: '23:15' })
        expect(errors.pickupTime).toMatch(/between/)
    })

    // Edge cases: the exact opening and closing times must still be allowed.
    // Catches a shop opening later by mistake (07:00 → 09:00) or < turned into <=.
    it('accepts the first and last pickup times of the day', () => {
        const order = { name: 'Aisyah', mahallah: 'Aminah' }
        expect(validateCheckout({ ...order, pickupTime: '07:00' })).toEqual({})
        expect(validateCheckout({ ...order, pickupTime: '22:00' })).toEqual({})
    })

    it('rejects a pickup time before opening', () => {
        const errors = validateCheckout({ name: 'Aisyah', mahallah: 'Aminah', pickupTime: '06:30' })
        expect(errors.pickupTime).toMatch(/between/)
    })
})
