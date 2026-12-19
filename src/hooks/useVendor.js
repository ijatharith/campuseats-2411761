import { useEffect, useMemo, useState } from 'react'
import { subscribeToVendor, subscribeToMenu } from '../services/vendors.js'
import { filterByCategory, pickCategory } from '../features.js'

// One vendor plus its menu, both live. Two listeners, so two cleanups.
// wanted: the category the user asked for ('All' = whole menu).
export function useVendor(vendorId, wanted = 'All') {
  const [vendor, setVendor] = useState(undefined) // undefined = loading, null = not found
  const [menu, setMenu] = useState([])
  const [error, setError] = useState(null)

  // Listener 1: the vendor document (name, hours, categories…)
  useEffect(() => {
    const stopVendor = subscribeToVendor(vendorId, setVendor, (err) => setError(err.message))
    return stopVendor
  }, [vendorId])

  // Personal feature (digit 1): only filter by a category this vendor really has,
  // otherwise fall back to 'All' (the query then has no where()).
  // Week 8: the rule now lives in a pure, tested function (features.js).
  const category = pickCategory(vendor?.categories, wanted)
  const vendorReady = vendor !== undefined

  // Listener 2: the menu, filtered IN the Firestore query.
  // A new category stops the old listener and starts a new query.
  useEffect(() => {
    if (!vendorReady) return // wait until we know which categories exist
    const stopMenu = subscribeToMenu(vendorId, category, setMenu, (err) => setError(err.message))
    return stopMenu
  }, [vendorId, category, vendorReady])

  // Week 8: the same filter on the client too. Right after a chip click, menu still
  // holds the OLD category's items until the new query answers; this hides them.
  // useMemo: filter only when the menu or the category changes, and keep the same
  // array otherwise, so memo(MenuItem) further down can still skip work.
  const filteredMenu = useMemo(() => filterByCategory(menu, category), [menu, category])

  return { vendor, menu: filteredMenu, category, loading: vendor === undefined && !error, error }
}
