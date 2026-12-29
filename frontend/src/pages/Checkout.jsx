import React, { useState, useContext } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { clearCart } from '../redux/cartSlice';

const Checkout = () => {
  const { user } = useContext(AuthContext);
  const cartItems = useSelector((state) => state.cart.cartItems);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [address, setAddress] = useState({ fullName: '', street: '', city: '', state: '', zipCode: '', country: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const totalPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (!cartItems.length || busy) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({
          items: cartItems.map(item => ({ productId: item.productId, quantity: item.qty })),
          address,
          demo: true
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to place demo order');
      dispatch(clearCart());
      navigate('/ordersuccess');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="checkout-container">
      <h2>Demo Checkout</h2>
      <p>Portfolio demo — use fictional shipping details. No payment is collected or goods shipped.</p>
      <div className="checkout-content">
        <form onSubmit={handleSubmit} className="shipping-form">
          <h3>Shipping Address</h3>
          {Object.entries({fullName:'Full Name',street:'Street',city:'City',state:'State',zipCode:'Postal Code',country:'Country'}).map(([key,label]) => (
            <input key={key} type="text" placeholder={label} required maxLength={200} value={address[key]} onChange={e => setAddress({...address,[key]:e.target.value})} />
          ))}
          <div className="checkout-summary">
            <h4>Demo Total: ₹{totalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h4>
            {error && <p role="alert">{error}</p>}
            <button type="submit" className="btn" disabled={busy || !cartItems.length}>{busy ? 'Placing order...' : 'Place Demo Order'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default Checkout;
