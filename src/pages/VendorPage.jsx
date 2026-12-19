import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import { useVendor } from '../hooks/useVendor.js'
import { useAuth } from '../hooks/useAuth.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

function VendorPage() {
  const { id } = useParams()

  // Week 4 feature: the category lives in the URL (/vendor/:id?cat=Rice),
  // so each filtered view has its own shareable link and survives Back/refresh.
  const [searchParams, setSearchParams] = useSearchParams()

  // Week 5 feature: each signed-in user's preferred category is remembered
  // under their own key. Guests get a null key: they start on "All", unsaved.
  const { user } = useAuth()
  const [savedCategory, setSavedCategory] = useLocalStorage(
    user ? 'ce-category-' + user.uid : null,
    'All',
  )

  // A category in the URL wins (shared link); otherwise use the saved one.
  const wanted = searchParams.get('cat') ?? savedCategory

  // Week 6 feature: the category goes INTO the Firestore query (see useVendor).
  // useVendor falls back to 'All' if this vendor does not have that category.
  const { vendor, menu, category, loading, error } = useVendor(id, wanted)

  function setCategory(c) {
    setSavedCategory(c)
    setSearchParams(c === 'All' ? {} : { cat: c })
  }

  // Each cart line must know its vendor, so orders can be split per vendor.
  // Week 7: also carry the shop owner's uid, so the order gets vendorOwnerUid.
  // Week 8: useMemo keeps the SAME item objects until the menu or vendor changes,
  // so memo(MenuItem) can skip re-rendering when only the cart changes.
  // (It must sit above the early returns: hooks run in the same order every render.)
  const items = useMemo(
    () => menu.map((item) => ({ ...item, vendorName: vendor?.name, vendorOwnerUid: vendor?.ownerUid ?? null })),
    [menu, vendor],
  )

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />
  if (!vendor) return <p>Vendor not found. <Link to="/">Back to vendors</Link></p>

  // Chips come from the vendor document, not the menu: the menu is already filtered.
  const categories = ['All', ...(vendor.categories ?? [])]

  return (
    <section>
      <p><Link to="/">← All vendors</Link></p>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">{vendor.location} · {vendor.openHours}</p>
      <MenuList
        vendor={vendor}
        items={items}
        categories={categories}
        category={category}
        onCategoryChange={setCategory}
      />
    </section>
  )
}

export default VendorPage
