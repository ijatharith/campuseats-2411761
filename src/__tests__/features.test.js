import { describe, it, expect } from 'vitest'
import { filterByCategory, pickCategory } from '../features.js'

// A small menu like Palas Western's, with two categories.
const menu = [
  { id: 'a', name: 'Chicken Chop', category: 'Western Food' },
  { id: 'b', name: 'Spaghetti Bolognese', category: 'Western Food' },
  { id: 'c', name: 'Iced Lemon Tea', category: 'Drinks' },
]

describe('filterByCategory', () => {
  it('keeps only the items in one category', () => {
    const result = filterByCategory(menu, 'Drinks')
    expect(result.map((item) => item.name)).toEqual(['Iced Lemon Tea'])
  })

  it('keeps every item for "All"', () => {
    expect(filterByCategory(menu, 'All')).toEqual(menu)
  })

  it('returns an empty list for an unknown category', () => {
    expect(filterByCategory(menu, 'Pizza')).toEqual([])
  })

  it('does not change the menu it is given', () => {
    const before = structuredClone(menu)
    filterByCategory(menu, 'Western Food')
    expect(menu).toEqual(before)
  })
})

describe('pickCategory', () => {
  const categories = ['Western Food', 'Drinks']

  it('keeps a category the vendor has', () => {
    expect(pickCategory(categories, 'Drinks')).toBe('Drinks')
  })

  it('falls back to "All" for an unknown category', () => {
    // e.g. ?cat=Pizza in the URL, or a category saved from another vendor
    expect(pickCategory(categories, 'Pizza')).toBe('All')
  })

  it('falls back to "All" when the vendor has no categories yet', () => {
    expect(pickCategory(undefined, 'Drinks')).toBe('All')
    expect(pickCategory([], 'Drinks')).toBe('All')
  })
})
