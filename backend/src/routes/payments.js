import { Router } from 'express';
import { auth } from '../middleware/auth.js';

const router = Router();

// Mock payment intent creation
router.post('/create-intent', auth, async (req, res) => {
  const { amount } = req.body; // in smallest currency unit
  if (!amount) return res.status(400).json({ error: 'Amount required' });
  // In real implementation, call Stripe/Razorpay etc.
  return res.json({ clientSecret: `mock_secret_${Date.now()}`, amount });
});

export default router;
