'use client';

import { useEffect, useState } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

export default function ManagerPage() {
  const [orders, setOrders] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadOrders() {
      try {
        const res = await fetch('/api/getOrders');

        let data;
        try {
          data = await res.json();
        } catch (e) {
          console.error('JSON parse error:', e);
          setMessage('Error reading server response');
          setOrders([]);
          return;
        }

        if (res.status === 403) {
          setMessage('You must be a manager to view this page.');
          setOrders([]);
          return;
        }

        if (!res.ok) {
          setMessage('Error loading orders');
          setOrders([]);
          return;
        }

        setOrders(data);
      } catch (err) {
        console.error(err);
        setMessage('Error loading orders');
        setOrders([]);
      }
    }

    loadOrders();
  }, []);

  if (!orders) {
    return <p>Loading orders...</p>;
  }

  return (
    <Container maxWidth="md">
      <Box>
        <h1>Manager Dashboard</h1>

        {/* Logout button */}
        <Button
          variant="contained"
          onClick={async () => {
            await fetch('/api/logout');
            window.location.href = '/login';
          }}
          style={{ marginBottom: '20px' }}
        >
          Logout
        </Button>

        {message && <p style={{ color: 'red' }}>{message}</p>}

        {orders.length === 0 && !message && <p>No orders yet.</p>}

        {orders.map((order) => (
          <div
            key={order._id}
            style={{
              border: '1px solid #ccc',
              padding: '10px',
              marginBottom: '10px',
            }}
          >
            <p><strong>Order ID:</strong> {order._id}</p>
            <p><strong>Customer:</strong> {order.username || order.email}</p>
            <p><strong>Time:</strong> {order.createdAt || order.time || 'N/A'}</p>

            {order.items && Array.isArray(order.items) && (
              <div>
                <p><strong>Items:</strong></p>
                <ul>
                  {order.items.map((item, idx) => (
                    <li key={idx}>
                      {item.name} - {item.price}
                      {item.quantity ? ` x${item.quantity}` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {order.total && (
              <p><strong>Total:</strong> {order.total}</p>
            )}
          </div>
        ))}
      </Box>
    </Container>
  );
}
