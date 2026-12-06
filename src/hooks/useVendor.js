import { useEffect, useState } from 'react'
import { subscribeToVendor, subscribeToMenu } from '../services/vendors.js'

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
  const category = vendor?.categories?.includes(wanted) ? wanted : 'All'
  const vendorReady = vendor !== undefined

  // Listener 2: the menu, filtered IN the Firestore query.
  // A new category stops the old listener and starts a new query.
  useEffect(() => {
    if (!vendorReady) return // wait until we know which categories exist
    const stopMenu = subscribeToMenu(vendorId, category, setMenu, (err) => setError(err.message))
    return stopMenu
  }, [vendorId, category, vendorReady])

  return { vendor, menu, category, loading: vendor === undefined && !error, error }
}
