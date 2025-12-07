'use client';

import * as React from 'react';
import { useState } from 'react';

import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Link from 'next/link';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [email2, setEmail2] = useState('');
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [tel, setTel] = useState('');
  const [addr, setAddr] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    if (email !== email2) {
      setMessage('Emails do not match');
      return;
    }
    if (pass !== pass2) {
      setMessage('Passwords do not match');
      return;
    }

    try {
      const res = await fetch(
        `/api/register?email=${encodeURIComponent(email)}&pass=${encodeURIComponent(
          pass
        )}&tel=${encodeURIComponent(tel)}&addr=${encodeURIComponent(addr)}`
      );

      const data = await res.json();

      if (data.data === 'registered') {
        alert('Registered! You can now log in.');
        window.location.href = '/login';
      } else if (data.data === 'exists') {
        setMessage('An account already exists for this email');
      } else {
        setMessage('Error registering account');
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
          <h1>Register</h1>

          <TextField
            margin="normal"
            fullWidth
            required
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <TextField
            margin="normal"
            fullWidth
            required
            label="Confirm Email"
            value={email2}
            onChange={(e) => setEmail2(e.target.value)}
          />

          <TextField
            margin="normal"
            fullWidth
            required
            label="Password"
            type="password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
          />

          <TextField
            margin="normal"
            fullWidth
            required
            label="Confirm Password"
            type="password"
            value={pass2}
            onChange={(e) => setPass2(e.target.value)}
          />

          <TextField
            margin="normal"
            fullWidth
            label="Telephone"
            value={tel}
            onChange={(e) => setTel(e.target.value)}
          />

          <TextField
            margin="normal"
            fullWidth
            label="Address"
            value={addr}
            onChange={(e) => setAddr(e.target.value)}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            Sign Up
          </Button>

          {message && <p style={{ color: 'red' }}>{message}</p>}

          <p style={{ marginTop: '10px' }}>
            Already have an account? <Link href="/login">Back to login</Link>
          </p>
        </Box>
      </Box>
    </Container>
  );
}