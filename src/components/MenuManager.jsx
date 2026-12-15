import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'
import { subscribeToMenu, addMenuItem, setItemAvailable, deleteMenuItem, setItemCategory } from
    '../services/vendors.js'

const EMPTY = { name: '', description: '', price: '', category: '', photoUrl: '' }
const NEW = '__new__' // the "New category…" option in the dropdown

// Personal feature (digit 1), Week 7: the vendor chooses each item's category here.
// categories = vendors/{id}.categories, the same list the student filter chips use.
function MenuManager({ vendorId, categories = [] }) {
    // 'All': my subscribeToMenu also takes a category (Week 6 feature), the dashboard wants every item
    const { data: menu } = useSubscription(subscribeToMenu, [vendorId, 'All'], [])
    const [values, setValues] = useState(EMPTY)
    const [newCategory, setNewCategory] = useState('')
    const [error, setError] = useState('')
    const handleChange = (e) => setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    // The shop's list plus any category already used on the menu (shops made through
    // "Sell food" start with no categories list), no duplicates.
    const options = [...new Set([...categories, ...menu.map((i) => i.category)].filter(Boolean))]

    async function handleAdd(e) {
        e.preventDefault()
        const price = Number(values.price)
        const category = (values.category === NEW ? newCategory : values.category).trim()
        if (!values.name.trim() || !(price > 0)) return setError('Name and a price above 0 are required.')
        if (!category) return setError('Choose a category, or type a new one.')
        setError('')
        try {
            await addMenuItem(vendorId, { ...values, name: values.name.trim(), price, category })
            setValues(EMPTY)
            setNewCategory('')
        } catch (err) {
            setError(err.message)
        }
    }

    async function handleCategoryChange(itemId, category) {
        setError('')
        try { await setItemCategory(vendorId, itemId, category) }
        catch (err) { setError(`Could not change the category: ${err.message}`) }
    }

    return (
        <div className="dash-grid">
            <ul className="card cart-list">
                {menu.map((item) => (
                    <li key={item.id} className="cart-line">
                        <p className="cart-name">{item.name} · RM {Number(item.price).toFixed(2)}</p>
                        <select aria-label={`Category of ${item.name}`} value={item.category ?? ''}
                            onChange={(e) => handleCategoryChange(item.id, e.target.value)}>
                            {/* keep the item's own category in the list even if the shop list lacks it */}
                            {[...new Set([...options, item.category].filter(Boolean))].map((c) => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                        <label><input type="checkbox" checked={item.available}
                            onChange={(e) => setItemAvailable(vendorId, item.id, e.target.checked)}
                        /> Available</label>
                        <button type="button" className="link danger" onClick={() =>
                            deleteMenuItem(vendorId, item.id)}>Delete</button>
                    </li>
                ))}
            </ul>
            <form className="card form" onSubmit={handleAdd}>
                <h3>Add an item</h3>
                {['name', 'description', 'price'].map((f) => (
                    <input key={f} name={f} placeholder={f} type={f === 'price' ? 'number' : 'text'}
                        value={values[f]} onChange={handleChange} />
                ))}
                <select name="category" aria-label="Category" value={values.category} onChange={handleChange}>
                    <option value="" disabled>Choose a category</option>
                    {options.map((c) => <option key={c} value={c}>{c}</option>)}
                    <option value={NEW}>New category…</option>
                </select>
                {values.category === NEW && (
                    <input aria-label="New category name" placeholder="New category name"
                        value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
                )}
                <input name="photoUrl" placeholder="Photo link (optional)" value={values.photoUrl}
                    onChange={handleChange} />
                {error && <p className="field-error" role="alert">{error}</p>}
                <button type="submit" className="btn">Add item</button>
            </form>
        </div>
    )
}

export default MenuManager
