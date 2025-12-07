'use client';

import { useEffect, useState } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

export default function CheckoutPage() {
  const [cart, setCart] = useState(null);
  const [message, setMessage] = useState('');
  const [order, setOrder] = useState(null); // <-- when filled, show confirmation screen

  // load cart items
  useEffect(() => {
    async function loadCart() {
      try {
        const res = await fetch('/api/view_cart');
        const data = await res.json();
        setCart(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setMessage('Error loading cart');
      }
    }

    loadCart();
  }, []);

  const getTotal = () => {
    if (!cart) return 0;
    return cart.reduce((sum, item) => {
      const priceNum = Number(item.price);
      const qty = item.quantity ?? 1;
      if (isNaN(priceNum)) return sum;
      return sum + priceNum * qty;
    }, 0);
  };

  // call checkout API
  const handleCheckout = async () => {
    try {
      const res = await fetch('/api/checkout', { method: 'POST' });
      const data = await res.json();

      if (data.data === 'success') {
        setOrder(data); // show confirmation
      } else {
        setMessage('Error placing order');
      }
    } catch (err) {
      console.error(err);
      setMessage('Error placing order');
    }
  };

  if (!cart) return <p>Loading...</p>;

  // if order was placed → show confirmation screen
  if (order) {
    return (
      <Container maxWidth="md">
        <Box sx={{ padding: '20px' }}>
          <h1 style={{ color: 'green' }}>Order Confirmed!</h1>
          <h2>Order ID: {order.orderId}</h2>
          <p>Placed for: <strong>{order.email}</strong></p>
          <p>Time: {new Date(order.createdAt).toLocaleString()}</p>

          <h3>Items:</h3>
          {order.items.map((item) => (
            <div key={item._id} style={{ marginBottom: '10px' }}>
              {item.name} x {item.quantity ?? 1} — €
              {(Number(item.price) * (item.quantity ?? 1)).toFixed(2)}
            </div>
          ))}

          <h2>Total: €{order.total.toFixed(2)}</h2>

          <Button
            variant="contained"
            onClick={() => (window.location.href = '/customer')}
            sx={{ marginTop: '20px' }}
          >
            Back to Home
          </Button>
        </Box>
      </Container>
    );
  }

  // normal checkout screen
  return (
    <Container maxWidth="md">
      <Box sx={{ padding: '20px' }}>
        <h1>Checkout</h1>

        {cart.length === 0 && <p>Your cart is empty.</p>}

        {cart.map((item) => (
          <div key={item._id}>
            {item.name} x {item.quantity ?? 1} — €
            {(Number(item.price) * (item.quantity ?? 1)).toFixed(2)}
          </div>
        ))}

        <h2>Total: €{getTotal().toFixed(2)}</h2>

        <Button
          variant="contained"
          onClick={handleCheckout}
          sx={{ marginTop: '20px' }}
        >
          Place Order
        </Button>

        {message && <p style={{ color: 'red' }}>{message}</p>}
      </Box>
    </Container>
  );
}
