import { Link, useParams } from 'react-router'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import { useVendor } from '../hooks/useVendor.js'

function VendorPage() {
 const { id } = useParams()
 const { vendor, menu, loading, error } = useVendor(id)
 if (loading) return <Loading />
 if (error) return <ErrorMessage message={error} onRetry={() =>
window.location.reload()} />
 if (!vendor) return <p>Vendor not found. <Link to="/">Back to vendors</Link></p>
 // Each cart line must know its vendor, so orders can be split per vendor.
 const items = menu.map((item) => ({ ...item, vendorName: vendor.name }))
 return (
 <section>
 <p><Link to="/">← All vendors</Link></p>
 <h2 className="section-title">{vendor.name}</h2>
 <p className="muted">{vendor.location} · {vendor.openHours}</p>
 <MenuList vendor={{ ...vendor, menu: items }} />
 </section>
 )
}
export default VendorPage
