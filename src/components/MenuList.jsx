import MenuItem from './MenuItem.jsx'
import { useCart } from '../hooks/useCart.js'

// Shows the category chips and the (already filtered) menu.
// Picking a chip calls onCategoryChange; VendorPage then runs a new Firestore query.
function MenuList({ vendor, items, categories, category, onCategoryChange }) {
  const { addToCart } = useCart()

  return (
    <section>
      <h2>{vendor.name} menu</h2>
      <div className="filters">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            className={`chip ${c === category ? 'active' : ''}`}
            onClick={() => onCategoryChange(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <ul className="menu-list">
        {items.map((item) => (
          <MenuItem key={item.id} item={item} canOrder={vendor.isOpen} onAdd={addToCart} />
        ))}
      </ul>
    </section>
  )
}

export default MenuList
