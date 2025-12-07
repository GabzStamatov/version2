'use client';

import * as React from 'react';
import { useState } from 'react';

import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    try {
      const res = await fetch(
        `/api/login?email=${encodeURIComponent(email)}&pass=${encodeURIComponent(pass)}`
      );
      const data = await res.json();
      console.log('Login response:', data);

      if (data.data === 'valid') {
        if (data.account_type === 'manager') {
          window.location.href = '/manager';
        } else {
          window.location.href = '/customer';
        }
      } else {
        setMessage('Invalid email or password');
      }
    } catch (err) {
      console.error(err);
      setMessage('Error contacting server');
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ height: '100vh', display: 'flex', alignItems: 'center' }}>
        <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
          <h1>Login</h1>

          <TextField
            margin="normal"
            fullWidth
            required
            label="Email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <TextField
            margin="normal"
            fullWidth
            required
            label="Password"
            name="pass"
            type="password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            Sign In
          </Button>

          {message && <p style={{ color: 'red' }}>{message}</p>}

          <p style={{ marginTop: '10px' }}>
            Don&apos;t have an account? <Link href="/register">Register</Link>
          </p>
        </Box>
      </Box>
    </Container>
  );
}