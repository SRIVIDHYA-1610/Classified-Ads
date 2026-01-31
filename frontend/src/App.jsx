import React, { useEffect, useState } from 'react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Auth from './pages/Auth.jsx';
import Listings from './pages/Listings.jsx';
import PostAd from './pages/PostAd.jsx';
import Chat from './pages/Chat.jsx';
import Checkout from './pages/Checkout.jsx';
import { parseJwt } from './services/jwt.js';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const navigate = useNavigate();
  const userId = (() => { const p = parseJwt(token || ''); return p?.id; })();

  useEffect(() => {
    if (token) localStorage.setItem('token', token); else localStorage.removeItem('token');
  }, [token]);

  const logout = () => { setToken(null); navigate('/'); };

  return (
    <div className="container">
      <nav className="nav">
        <Link to="/">Home</Link>
        <Link to="/listings">Listings</Link>
        <Link to="/post">Post Ad</Link>
        <Link to="/chat">Chat</Link>
        <Link to="/checkout">Payment</Link>
        {!token ? <Link to="/auth">Login/Register</Link> : <button onClick={logout}>Logout</button>}
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={<Auth onAuth={setToken} />} />
        <Route path="/listings" element={<Listings token={token} userId={userId} />} />
        <Route path="/post" element={<PostAd token={token} />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/checkout" element={<Checkout token={token} />} />
      </Routes>
    </div>
  );
}
