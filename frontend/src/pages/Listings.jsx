import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import ListingCard from '../components/ListingCard.jsx';

export default function Listings({ token, userId }) {
  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);

  const load = async () => {
    const data = await api(`/listings?q=${encodeURIComponent(q)}`);
    setItems(Array.isArray(data) ? data : []);
  };

  useEffect(() => { load(); }, []);

  return (
    <div>
      <h2>Listings</h2>
      <div className="row">
        <input placeholder="Search..." value={q} onChange={e=>setQ(e.target.value)} />
        <button onClick={load}>Search</button>
        <button onClick={load}>Refresh</button>
        <small>{items.length} results</small>
      </div>
      <div className="grid">
        {items.map(x => (
          <ListingCard key={x.id || x._id} item={x} token={token} currentUserId={userId} onChanged={load} />
        ))}
      </div>
    </div>
  );
}
