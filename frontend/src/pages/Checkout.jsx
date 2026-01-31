import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../services/api.js';

export default function Checkout({ token }) {
  const loc = useLocation();
  const preset = loc.state || {}; // { listingId, amount }
  const [amount, setAmount] = useState(preset.amount ?? 1000);
  const [secret, setSecret] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const createIntent = async () => {
    setError('');
    setBusy(true);
    try {
      const res = await api('/payments/create-intent', { method: 'POST', body: { amount: Number(amount) }, token });
      if (res?.clientSecret) setSecret(res.clientSecret);
      // Since this is a mock, immediately mark complete if we came from a Buy action
      if (preset.listingId) {
        await api(`/listings/${preset.listingId}/complete`, { method: 'POST', token });
        alert('Payment successful. Purchase completed.');
      } else {
        alert('Payment intent created (mock).');
      }
    } catch (e) {
      setError('Failed to create payment intent');
    } finally { setBusy(false); }
  };

  const cancelReservation = async () => {
    if (!preset.listingId) return;
    setBusy(true);
    try {
      await api(`/listings/${preset.listingId}/cancel`, { method: 'POST', token });
      setSecret('');
    } catch (e) {
      setError(e.message || 'Cancel failed');
    } finally { setBusy(false); }
  };

  return (
    <div>
      <h2>Payment</h2>
      <div className="card">
        <label>Amount (paise/cents)</label>
        <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} />
        <div className="row">
          <button className="btn" onClick={createIntent} disabled={!token || busy}>{busy ? 'Please wait…' : 'Create Payment Intent'}</button>
          {preset.listingId && (
            <button className="btn btn-secondary" onClick={cancelReservation} disabled={busy}>Cancel Reservation</button>
          )}
        </div>
        {!token && <small>Login to proceed</small>}
        {error && <div className="error">{error}</div>}
        {secret && (
          <div className="success">
            Mock client secret: <code>{secret}</code>
          </div>
        )}
      </div>
    </div>
  );
}
