import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { memory } from '../store/memory.js';

const router = Router();

// In-memory fallback
const useMemory = (process.env.USE_MEMORY_DB || 'true').toLowerCase() === 'true';

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    if (useMemory) {
      if (memory.users.some(u => u.email === email)) return res.status(409).json({ error: 'Email exists' });
      const user = { id: String(Date.now()), name, email, passwordHash };
      memory.users.push(user);
      const token = jwt.sign({ id: user.id, email }, process.env.JWT_SECRET || 'dev', { expiresIn: '7d' });
      return res.json({ token, user: { id: user.id, name, email } });
    } else {
      const exists = await User.findOne({ email });
      if (exists) return res.status(409).json({ error: 'Email exists' });
      const created = await User.create({ name, email, passwordHash });
      const token = jwt.sign({ id: created._id, email }, process.env.JWT_SECRET || 'dev', { expiresIn: '7d' });
      return res.json({ token, user: { id: created._id, name: created.name, email: created.email } });
    }
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
  try {
    if (useMemory) {
      const user = memory.users.find(u => u.email === email);
      if (!user) return res.status(401).json({ error: 'Invalid credentials' });
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
      const token = jwt.sign({ id: user.id, email }, process.env.JWT_SECRET || 'dev', { expiresIn: '7d' });
      return res.json({ token, user: { id: user.id, name: user.name, email } });
    } else {
      const user = await User.findOne({ email });
      if (!user) return res.status(401).json({ error: 'Invalid credentials' });
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
      const token = jwt.sign({ id: user._id, email }, process.env.JWT_SECRET || 'dev', { expiresIn: '7d' });
      return res.json({ token, user: { id: user._id, name: user.name, email } });
    }
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
