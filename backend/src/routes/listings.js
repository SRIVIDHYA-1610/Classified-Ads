import { Router } from 'express';
import Listing from '../models/Listing.js';
import { auth } from '../middleware/auth.js';
import { memory } from '../store/memory.js';

const router = Router();
const useMemory = (process.env.USE_MEMORY_DB || 'true').toLowerCase() === 'true';

router.get('/', async (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  try {
    if (useMemory) {
      const all = memory.listings
        .filter(l => !q || l.title.toLowerCase().includes(q) || l.description.toLowerCase().includes(q))
        .sort((a,b)=> new Date(b.createdAt) - new Date(a.createdAt));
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

router.post('/', auth, async (req, res) => {
  const { title, description, price, imageUrl } = req.body;
  if (!title || !description || price == null) return res.status(400).json({ error: 'Missing fields' });
  try {
    if (useMemory) {
      const safeImage = imageUrl && typeof imageUrl === 'string' && imageUrl.trim() ? imageUrl.trim() : 'https://via.placeholder.com/300x200?text=No+Image';
      const item = { id: String(Date.now()), title, description, price: Number(price), imageUrl: safeImage, sellerId: req.user.id, status: 'available', buyerId: null, createdAt: new Date() };
      memory.listings.unshift(item);
      return res.status(201).json(item);
    } else {
      const item = await Listing.create({ title, description, price, imageUrl, sellerId: req.user.id });
      return res.status(201).json(item);
    }
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

// Edit listing (owner only)
router.put('/:id', auth, async (req, res) => {
  const { id } = req.params;
  const { title, description, price, imageUrl } = req.body;
  try {
    if (useMemory) {
      const idx = memory.listings.findIndex(l => l.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Not found' });
      const item = memory.listings[idx];
      if (item.sellerId !== req.user.id) return res.status(403).json({ error: 'Not owner' });
      if (title) item.title = title;
      if (description) item.description = description;
      if (price != null) item.price = Number(price);
      if (imageUrl !== undefined) item.imageUrl = imageUrl || 'https://via.placeholder.com/300x200?text=No+Image';
      return res.json(item);
    } else {
      const item = await Listing.findById(id);
      if (!item) return res.status(404).json({ error: 'Not found' });
      if (String(item.sellerId) !== String(req.user.id)) return res.status(403).json({ error: 'Not owner' });
      if (title) item.title = title;
      if (description) item.description = description;
      if (price != null) item.price = Number(price);
      if (imageUrl !== undefined) item.imageUrl = imageUrl || 'https://via.placeholder.com/300x200?text=No+Image';
      await item.save();
      return res.json(item);
    }
  } catch (e) { return res.status(500).json({ error: e.message }); }
});

// Delete listing (owner only)
router.delete('/:id', auth, async (req, res) => {
  const { id } = req.params;
  try {
    if (useMemory) {
      const idx = memory.listings.findIndex(l => l.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Not found' });
      if (memory.listings[idx].sellerId !== req.user.id) return res.status(403).json({ error: 'Not owner' });
      const [removed] = memory.listings.splice(idx, 1);
      return res.json(removed);
    } else {
      const item = await Listing.findById(id);
      if (!item) return res.status(404).json({ error: 'Not found' });
      if (String(item.sellerId) !== String(req.user.id)) return res.status(403).json({ error: 'Not owner' });
      await item.deleteOne();
      return res.json({ ok: true });
    }
  } catch (e) { return res.status(500).json({ error: e.message }); }
});

// Buy (reserve) listing (non-owner)
router.post('/:id/buy', auth, async (req, res) => {
  const { id } = req.params;
  try {
    if (useMemory) {
      const item = memory.listings.find(l => l.id === id);
      if (!item) return res.status(404).json({ error: 'Not found' });
      if (item.sellerId === req.user.id) return res.status(400).json({ error: 'Owner cannot buy own item' });
      if (item.status !== 'available') return res.status(400).json({ error: 'Not available' });
      item.status = 'reserved';
      item.buyerId = req.user.id;
      return res.json(item);
    } else {
      const item = await Listing.findById(id);
      if (!item) return res.status(404).json({ error: 'Not found' });
      if (String(item.sellerId) === String(req.user.id)) return res.status(400).json({ error: 'Owner cannot buy own item' });
      if (item.status !== 'available') return res.status(400).json({ error: 'Not available' });
      item.status = 'reserved';
      item.buyerId = req.user.id;
      await item.save();
      return res.json(item);
    }
  } catch (e) { return res.status(500).json({ error: e.message }); }
});

// Cancel reservation (buyer only)
router.post('/:id/cancel', auth, async (req, res) => {
  const { id } = req.params;
  try {
    if (useMemory) {
      const item = memory.listings.find(l => l.id === id);
      if (!item) return res.status(404).json({ error: 'Not found' });
      if (item.status !== 'reserved' || item.buyerId !== req.user.id) return res.status(400).json({ error: 'Not reserved by you' });
      item.status = 'available';
      item.buyerId = null;
      return res.json(item);
    } else {
      const item = await Listing.findById(id);
      if (!item) return res.status(404).json({ error: 'Not found' });
      if (item.status !== 'reserved' || String(item.buyerId) !== String(req.user.id)) return res.status(400).json({ error: 'Not reserved by you' });
      item.status = 'available';
      item.buyerId = null;
      await item.save();
      return res.json(item);
    }
  } catch (e) { return res.status(500).json({ error: e.message }); }
});

// Mark sold (owner only, when reserved)
router.post('/:id/mark-sold', auth, async (req, res) => {
  const { id } = req.params;
  try {
    if (useMemory) {
      const item = memory.listings.find(l => l.id === id);
      if (!item) return res.status(404).json({ error: 'Not found' });
      if (item.sellerId !== req.user.id) return res.status(403).json({ error: 'Not owner' });
      if (item.status !== 'reserved') return res.status(400).json({ error: 'Must be reserved first' });
      item.status = 'sold';
      return res.json(item);
    } else {
      const item = await Listing.findById(id);
      if (!item) return res.status(404).json({ error: 'Not found' });
      if (String(item.sellerId) !== String(req.user.id)) return res.status(403).json({ error: 'Not owner' });
      if (item.status !== 'reserved') return res.status(400).json({ error: 'Must be reserved first' });
      item.status = 'sold';
      await item.save();
      return res.json(item);
    }
  } catch (e) { return res.status(500).json({ error: e.message }); }
});

// Buyer completes purchase after payment (buyer only, when reserved by them)
router.post('/:id/complete', auth, async (req, res) => {
  const { id } = req.params;
  try {
    if (useMemory) {
      const item = memory.listings.find(l => l.id === id);
      if (!item) return res.status(404).json({ error: 'Not found' });
      if (item.status !== 'reserved' || item.buyerId !== req.user.id) return res.status(400).json({ error: 'Not reserved by you' });
      item.status = 'sold';
      return res.json(item);
    } else {
      const item = await Listing.findById(id);
      if (!item) return res.status(404).json({ error: 'Not found' });
      if (item.status !== 'reserved' || String(item.buyerId) !== String(req.user.id)) return res.status(400).json({ error: 'Not reserved by you' });
      item.status = 'sold';
      await item.save();
      return res.json(item);
    }
  } catch (e) { return res.status(500).json({ error: e.message }); }
});

export default router;
