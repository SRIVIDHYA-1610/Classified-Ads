import { Router } from 'express';
import Listing from '../models/Listing.js';
import { memory } from '../store/memory.js';

const router = Router();
const useMemory = (process.env.USE_MEMORY_DB || 'true').toLowerCase() === 'true';

router.get('/', async (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  try {
    if (useMemory) {
      const all = memory.listings.filter(l => !q || l.title.toLowerCase().includes(q) || l.description.toLowerCase().includes(q));
      return res.json(all);
    } else {
      const query = q ? { $or: [{ title: { $regex: q, $options: 'i' } }, { description: { $regex: q, $options: 'i' } }] } : {};
      const list = await Listing.find(query).sort({ createdAt: -1 });
      return res.json(list);
    }
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
