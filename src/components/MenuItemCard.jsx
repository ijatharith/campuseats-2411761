import { memo } from 'react'

function MenuItemCard({ item, onAdd }) {
 return (
 <article className="card menu-card">
 {/* Week 7 (B4): a photo link if the vendor gave one, otherwise the letter thumbnail */}
 {item.photoUrl
 ? <img className="photo" src={item.photoUrl} alt={item.name} />
 : <div className="thumb" aria-hidden="true">{item.name.charAt(0)}</div>}
 <p className="tag">{item.category}</p>
 <h3>{item.name}</h3>
 <p className="muted">{item.description}</p>
 <p className="price">RM {item.price.toFixed(2)}</p>
 <button className="btn" disabled={!item.available} onClick={() => onAdd?.(item)}>
 {item.available ? 'Add to cart' : 'Sold out'}
 </button>
 </article>
 )
}
// Week 8: re-render only when item or onAdd change (as in the lab sheet).
export default memo(MenuItemCard)