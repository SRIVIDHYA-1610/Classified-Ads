import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';

export default function ListingCard({ item, token, currentUserId, onChanged }) {
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const isOwner = currentUserId && (String(item.sellerId) === String(currentUserId));
  const isBuyer = currentUserId && (String(item.buyerId) === String(currentUserId));

  const doBuy = async () => {
    if (!token) return alert('Login required');
    setBusy(true);
    try {
      await api(`/listings/${item.id || item._id}/buy`, { method: 'POST', token });
      // Go to checkout with listing details
      navigate('/checkout', { state: { listingId: item.id || item._id, amount: item.price } });
    } catch(e){
      alert(e.message);
    } finally { setBusy(false); }
  };
  const doCancel = async () => {
    setBusy(true);
    try { await api(`/listings/${item.id || item._id}/cancel`, { method: 'POST', token }); onChanged?.(); } catch(e){ alert(e.message); } finally { setBusy(false); }
  };
  const doSold = async () => {
    setBusy(true);
    try { await api(`/listings/${item.id || item._id}/mark-sold`, { method: 'POST', token }); onChanged?.(); } catch(e){ alert(e.message); } finally { setBusy(false); }
  };
  const doEdit = async () => {
    const title = prompt('New title', item.title);
    if (title == null) return;
    const priceStr = prompt('New price', String(item.price));
    if (priceStr == null) return;
    const description = prompt('New description', item.description);
    if (description == null) return;
    setBusy(true);
    try { await api(`/listings/${item.id || item._id}`, { method: 'PUT', token, body: { title, price: Number(priceStr), description } }); onChanged?.(); } catch(e){ alert(e.message); } finally { setBusy(false); }
  };
  const doDelete = async () => {
    if (!confirm('Delete this listing?')) return;
    setBusy(true);
    try { await api(`/listings/${item.id || item._id}`, { method: 'DELETE', token }); onChanged?.(); } catch(e){ alert(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="card">
      <div className="product-image-container">
        <img 
          src={item.imageUrl || 'https://via.placeholder.com/300x200?text=No+Image'} 
          alt={item.title}
          className={`product-image ${item.status === 'sold' ? 'sold-overlay' : ''}`}
        />
        {item.status === 'sold' && <div className="sold-banner">SOLD</div>}
      </div>
      <div className="card-content">
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <div className="row">
          <span className="price">₹{item.price}</span>
          <small>{new Date(item.createdAt || Date.now()).toLocaleString()}</small>
        </div>
        <div className="row">
          {item.status === 'available' && <span className="badge">Available</span>}
          {item.status === 'reserved' && <span className="badge badge-warn">Reserved</span>}
          {item.status === 'sold' && <span className="badge badge-off">Sold</span>}
        </div>
      {isOwner && item.status === 'sold' && (
        <div className="success">One person bought this product.</div>
      )}
      <div className="row">
        {/* Buyer actions */}
        {!isOwner && item.status === 'available' && <button className="btn" onClick={doBuy} disabled={busy || !token}>Buy</button>}
        {isBuyer && item.status === 'reserved' && <button className="btn btn-secondary" onClick={doCancel} disabled={busy}>Cancel</button>}

        {/* Owner actions */}
        {isOwner && (
          <>
            <button className="btn" onClick={doEdit} disabled={busy}>Edit</button>
            <button className="btn btn-danger" onClick={doDelete} disabled={busy}>Delete</button>
            {item.status === 'reserved' && <button className="btn" onClick={doSold} disabled={busy}>Mark Sold</button>}
          </>
        )}
      </div>
      </div>
    </div>
  );
}
