'use client';

import { useEffect, useState } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

export default function CustomerPage() {
  const [products, setProducts] = useState(null);
  const [message, setMessage] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('All');

  // weather state
  const [weather, setWeather] = useState(null);
  const [weatherError, setWeatherError] = useState('');
  const [loadingWeather, setLoadingWeather] = useState(false);

  // load products
  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch('/api/getProducts');
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error(err);
        setMessage('Error loading products');
      }
    }
    loadProducts();
  }, []);

  // load initial cart count
  useEffect(() => {
    async function loadCartCount() {
      try {
        const res = await fetch('/api/view_cart');
        if (!res.ok) return;

        const data = await res.json();

        if (!Array.isArray(data)) return;

        const totalQty = data.reduce((sum, item) => {
          return sum + (item.quantity ?? 1);
        }, 0);

        setCartCount(totalQty);
      } catch (err) {
        console.error('Error loading cart count:', err);
      }
    }

    loadCartCount();
  }, []);

  const handleAddToCart = async (name, price) => {
    setMessage('');
    try {
      const res = await fetch(
        `/api/putInCart?name=${encodeURIComponent(name)}&price=${encodeURIComponent(price)}`
      );
      const data = await res.json();

      if (data.data === 'inserted') {
        setMessage(`Added "${name}" to cart`);
        setCartCount((prev) => prev + 1); // bump count
      } else {
        setMessage('Could not add to cart');
      }
    } catch (err) {
      console.error(err);
      setMessage('Error adding to cart');
    }
  };

  // load weather from /api/weather
  const handleLoadWeather = async () => {
    setWeatherError('');
    setLoadingWeather(true);
    try {
      const res = await fetch('/api/weather'); // uses Dublin by default
      const data = await res.json();

      if (!res.ok || data.error) {
        setWeatherError('Could not load weather');
        setWeather(null);
      } else {
        setWeather(data);
      }
    } catch (err) {
      console.error('Weather fetch error:', err);
      setWeatherError('Could not load weather');
      setWeather(null);
    } finally {
      setLoadingWeather(false);
    }
  };

  // category list for buttons
  const categories = ['All', 'Burgers', 'Chicken', 'Sides', 'Drinks', 'Desserts'];

  // helper: map UI label -> actual category value in DB (lowercase)
  const mapCategoryToValue = (label) => {
    switch (label) {
      case 'Burgers':
        return 'burgers';
      case 'Chicken':
        return 'chicken';
      case 'Sides':
        return 'sides';
      case 'Drinks':
        return 'drinks';
      case 'Desserts':
        return 'desserts';
      default:
        return null; // All
    }
  };

  // filter products based on selectedCategory
  const filteredProducts =
    products && Array.isArray(products)
      ? products.filter((p) => {
          if (selectedCategory === 'All') return true;

          const targetCat = mapCategoryToValue(selectedCategory);
          const productCat = (p.category || '').toLowerCase();

          return productCat === targetCat;
        })
      : [];

  if (!products) return <p>Loading products...</p>;

  return (
    <Container maxWidth="md">
      <Box>
        <h1>Customer Dashboard</h1>

        {/* Top buttons row */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '16px',
          }}
        >
          {/* Logout */}
          <Button
            variant="contained"
            onClick={async () => {
              await fetch('/api/logout');
              window.location.href = '/login';
            }}
          >
            Logout
          </Button>

          {/* View Cart with count */}
          <Button
            variant="outlined"
            onClick={() => (window.location.href = '/view_cart')}
          >
            View Cart ({cartCount})
          </Button>

          {/* 🔹 Weather button/pill */}
          <Button
            variant="outlined"
            size="small"
            onClick={handleLoadWeather}
            disabled={loadingWeather}
          >
            {loadingWeather && 'Loading weather...'}
            {!loadingWeather && !weather && 'Show Weather'}
            {!loadingWeather && weather && (
              <>
                {weather.location}: {weather.temp_c}°C · {weather.condition}
              </>
            )}
          </Button>
        </Box>

        {weatherError && (
          <p style={{ color: 'red' }}>{weatherError}</p>
        )}

        {message && <p style={{ color: 'green' }}>{message}</p>}

        {/* Category buttons */}
        <Box
          sx={{
            marginBottom: '20px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? 'contained' : 'outlined'}
              size="small"
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </Box>

        {/* Product list (filtered) */}
        {filteredProducts.length === 0 && (
          <p>No products in this category.</p>
        )}

        {filteredProducts.map((item) => (
          <div key={item._id} style={{ marginBottom: '10px' }}>
            <strong>{item.name}</strong> - {item.price}
            {item.category && (
              <span
                style={{
                  marginLeft: '8px',
                  fontSize: '0.9rem',
                  color: '#555',
                }}
              >
                ({item.category})
              </span>
            )}
            <br />
            <Button
              variant="contained"
              onClick={() => handleAddToCart(item.name, item.price)}
            >
              Add to cart
            </Button>
          </div>
        ))}
      </Box>
    </Container>
  );
}
