import { useCallback, useMemo } from 'react'
import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

// Owns the cart (kept in localStorage). Every page reads it with useCart().
// Placed orders live in Firestore, not here.
function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage('campuseats-cart', []) // [{ item, qty }]

  // Week 8: useCallback keeps the SAME function every render,
  // so memo(MenuItem) sees an unchanged onAdd and can skip work.
  const addToCart = useCallback((item) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.item.id === item.id)
      if (existing) {
        return prev.map((line) =>
          line.item.id === item.id ? { ...line, qty: line.qty + 1 } : line
        )
      }
      return [...prev, { item, qty: 1 }]
    })
  }, [setCart])

  const changeQty = useCallback((itemId, delta) => {
    setCart((prev) =>
      prev
        .map((line) => (line.item.id === itemId ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0) // qty 0 → line disappears
    )
  }, [setCart])

  const removeFromCart = useCallback((itemId) => {
    setCart((prev) => prev.filter((line) => line.item.id !== itemId))
  }, [setCart])

  // Orders now live in Firestore (services/orders.js); the cart only needs clearing.
  const clearCart = useCallback(() => {
    setCart([])
  }, [setCart])

  // Week 8: useMemo builds a new value object only when the cart changes.
  // count and total are still derived, never stored.
  const value = useMemo(() => {
    const count = cart.reduce((sum, line) => sum + line.qty, 0)
    const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0)
    return { cart, count, total, addToCart, changeQty, removeFromCart, clearCart }
  }, [cart, addToCart, changeQty, removeFromCart, clearCart])

  return <CartContext value={value}>{children}</CartContext>
}

export default CartProvider
