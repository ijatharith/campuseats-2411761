import { useEffect, useState } from 'react'
import { subscribeToVendors } from '../services/vendors.js'

export function useVendors() {
  const [vendors, setVendors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  // Loading/error are reset in reload (an event), not in the effect body,
  // so the effect only subscribes (react-hooks/set-state-in-effect).
  useEffect(() => {
    const unsubscribe = subscribeToVendors(
      (data) => { setVendors(data); setLoading(false) },
      (err) => { setError(err.message); setLoading(false) },
    )
    return unsubscribe // stop listening when the component unmounts
  }, [reloadKey])

  function reload() {
    setLoading(true)
    setError(null)
    setReloadKey((k) => k + 1)
  }

  return { vendors, loading, error, reload }
}
