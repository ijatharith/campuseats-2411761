// Personal feature (digit 1): filter by category, Week 8.
// Pure functions: same input, same output, no React and no Firebase,
// so they can be tested like validateCheckout.

export const ALL = 'All'

// Which category should the menu show?
// Only one this vendor really has; anything else (an old saved choice,
// a typo in ?cat=, a vendor with no categories yet) falls back to 'All'.
export function pickCategory(categories, wanted) {
  return Array.isArray(categories) && categories.includes(wanted) ? wanted : ALL
}

// The menu items in one category. 'All' (or no category) keeps every item.
// Never changes the array it is given: filter() always returns a new one.
export function filterByCategory(items, category) {
  if (!category || category === ALL) return items
  return items.filter((item) => item.category === category)
}
