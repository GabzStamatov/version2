'use client';

import { useEffect, useState } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

export default function ViewCartPage() {
  const [items, setItems] = useState(null);
  const [message, setMessage] = useState('');

  // load cart items
  useEffect(() => {
    async function loadCart() {
      try {
        const res = await fetch('/api/view_cart');
        const data = await res.json();
        if (Array.isArray(data)) {
          setItems(data);
        } else {
          setItems([]);
        }
      } catch (err) {
        console.error(err);
        setMessage('Error loading cart');
      }
    }

    loadCart();
  }, []);

  const getTotal = () => {
    if (!items) return 0;
    return items.reduce((sum, item) => {
      const priceNum = Number(item.price); // price is stored as string
      const qty = item.quantity ?? 1;
      if (isNaN(priceNum)) return sum;
      return sum + priceNum * qty;
    }, 0);
  };

  // call our updateCartQuantity API
  const updateQuantity = async (name, newQty) => {
    try {
      const res = await fetch('/api/updateCartQuantity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, quantity: newQty }),
      });
      const data = await res.json();

      if (data.data === 'updated' || data.data === 'removed') {
        setItems((prev) =>
          prev
            .map((item) =>
              item.name === name ? { ...item, quantity: newQty } : item
            )
            .filter((item) => (item.quantity ?? 1) > 0)
        );
      } else {
        setMessage('Could not update quantity');
      }
    } catch (err) {
      console.error(err);
      setMessage('Error updating quantity');
    }
  };

  // handlers for buttons
  const handleIncrease = (item) => {
    const current = item.quantity ?? 1;
    updateQuantity(item.name, current + 1);
  };

  const handleDecrease = (item) => {
    const current = item.quantity ?? 1;
    const next = current - 1;
    updateQuantity(item.name, next);
  };

  const handleRemove = (item) => {
    updateQuantity(item.name, 0);
  };

  if (!items) return <p>Loading cart...</p>;

  const total = getTotal().toFixed(2);

  return (
    <Container maxWidth="md">
      <Box>
        <h1>Your Cart</h1>

        <Button
          variant="outlined"
          onClick={() => (window.location.href = '/customer')}
          style={{ marginBottom: '20px', marginRight: '10px' }}
        >
          Back to products
        </Button>

        <Button
          variant="contained"
          onClick={() => (window.location.href = '/checkout')}
          style={{ marginBottom: '20px' }}
        >
          Go to checkout
        </Button>

        {message && <p style={{ color: 'red' }}>{message}</p>}

        {items.length === 0 && <p>Your cart is empty.</p>}

        {items.map((item) => (
          <Box
            key={item._id}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px',
              border: '1px solid #ccc',
              borderRadius: '8px',
              marginBottom: '10px',
            }}
          >
            {/* image + text */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {/* Image */}
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px' }}
                />
              ) : (
                <div
                  style={{
                    width: '60px',
                    height: '60px',
                    backgroundColor: '#eee',
                    borderRadius: '8px',
                  }}
                />
              )}

              {/* Name + price */}
              <div>
                <div><strong>{item.name}</strong></div>
                <div>€{Number(item.price).toFixed(2)}</div>
              </div>
            </Box>

            {/* Quantity controls */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <IconButton onClick={() => handleDecrease(item)}>
                <RemoveIcon />
              </IconButton>

              <span>{item.quantity ?? 1}</span>

              <IconButton onClick={() => handleIncrease(item)}>
                <AddIcon />
              </IconButton>

              <IconButton onClick={() => handleRemove(item)}>
                <DeleteIcon />
              </IconButton>
            </Box>
          </Box>
        ))}

        {/* Total (no tax/subtotal) */}
        {items.length > 0 && (
          <Box sx={{ marginTop: '20px' }}>
            <h2>Total: €{total}</h2>
          </Box>
        )}
      </Box>
    </Container>
  );
}
