import React, { useState } from 'react';
import { api } from '../services/api.js';

export default function PostAd({ token }) {
  const [form, setForm] = useState({ 
    title: '', 
    description: '', 
    price: '',
    imageUrl: ''
  });

  const submit = async (e) => {
    e.preventDefault();
    const res = await api('/listings', { 
      method: 'POST', 
      body: { 
        ...form, 
        price: Number(form.price),
        imageUrl: form.imageUrl || 'https://via.placeholder.com/300x200?text=No+Image'
      }, 
      token 
    });
    if (res?.id || res?._id) {
      alert('Posted!');
      // Reset form
      setForm({ title: '', description: '', price: '', imageUrl: '' });
    }
  };

  return (
    <div>
      <h2>Post an Ad</h2>
      <form onSubmit={submit} className="card">
        <input 
          placeholder="Title" 
          value={form.title} 
          onChange={e => setForm({ ...form, title: e.target.value })} 
          required
        />
        <textarea 
          placeholder="Description" 
          value={form.description} 
          onChange={e => setForm({ ...form, description: e.target.value })} 
          required
        />
        <input 
          placeholder="Price" 
          type="number" 
          value={form.price} 
          onChange={e => setForm({ ...form, price: e.target.value })} 
          required
          min="0"
          step="0.01"
        />
        <input 
          placeholder="Image URL (optional)" 
          type="url" 
          value={form.imageUrl} 
          onChange={e => setForm({ ...form, imageUrl: e.target.value })} 
        />
        {form.imageUrl && (
          <div className="image-preview">
            <img 
              src={form.imageUrl} 
              alt="Preview" 
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/300x200?text=Invalid+Image+URL';
              }} 
            />
          </div>
        )}
        <button type="submit" disabled={!token}>Submit</button>
        {!token && <small>Login to post</small>}
      </form>
    </div>
  );
}
