import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';

export default function Auth({ onAuth }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (loading) return;
    setLoading(true);
    try {
      const path = isLogin ? '/auth/login' : '/auth/register';
      const body = isLogin ? { email: form.email, password: form.password } : form;
      const res = await api(path, { method: 'POST', body });
      if (res?.token) {
        onAuth(res.token);
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Request failed');
    }
    setLoading(false);
  };

  return (
    <div>
      <h2>{isLogin ? 'Login' : 'Register'}</h2>
      <form onSubmit={submit} className="card">
        {!isLogin && (
          <input placeholder="Name" value={form.name} onChange={e=>setForm({ ...form, name: e.target.value })} />
        )}
        <input placeholder="Email" value={form.email} onChange={e=>setForm({ ...form, email: e.target.value })} />
        <input placeholder="Password" type="password" value={form.password} onChange={e=>setForm({ ...form, password: e.target.value })} />
        <button type="submit" disabled={loading}>{loading ? 'Please wait…' : 'Submit'}</button>
        {error && (
          <div className="error">
            {error}
            {error.toLowerCase().includes('email exists') && (
              <>
                {' '}– try logging in instead.
              </>
            )}
          </div>
        )}
      </form>
      <button onClick={()=>{ setIsLogin(!isLogin); setError(''); }}>
        Switch to {isLogin ? 'Register' : 'Login'}
      </button>
    </div>
  );
}
