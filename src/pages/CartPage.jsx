import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import { placeOrders } from '../services/orders.js'

function CartPage() {
  const navigate = useNavigate()
  const { cart, total, clearCart } = useCart()
  const { user } = useAuth()
  const [error, setError] = useState('')

  // Called by CheckoutForm only after validation passes
  async function handlePlaceOrder(details) {
    setError('')
    try {
      // TODO 4: save to Firestore, empty the cart, go to the live Orders page
      await placeOrders(user, cart, details)
      clearCart()
      navigate('/orders')
    } catch (err) {
      setError(`Could not place the order: ${err.message}`)
    }
  }

  if (cart.length === 0) {
    return (
      <p className="muted">
        Your cart is empty. <Link to="/">Pick something from a menu first.</Link>
      </p>
    )
  }

  return (
    <div className="cart-layout">
      <div className="card">
        <h2>Your cart</h2>
        <ul className="cart-list">
          {cart.map((line) => (
            <CartItem key={line.item.id} line={line} />
          ))}
        </ul>
        <p className="cart-total">Total: RM {total.toFixed(2)}</p>
      </div>
      <div>
        {error && <p className="field-error" role="alert">{error}</p>}
        <CheckoutForm defaultName={user?.displayName ?? ''} onPlaceOrder={handlePlaceOrder} />
      </div>
    </div>
  )
}

export default CartPage
