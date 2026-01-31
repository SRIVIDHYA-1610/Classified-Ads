import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    imageUrl: { type: String, default: 'https://via.placeholder.com/300x200?text=No+Image' },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // reservation / sale state
    status: { type: String, enum: ['available', 'reserved', 'sold'], default: 'available' },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
  },
  { timestamps: true }
);

export default mongoose.models.Listing || mongoose.model('Listing', listingSchema);
