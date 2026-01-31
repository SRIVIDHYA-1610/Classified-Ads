import mongoose from 'mongoose';

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn('[DB] MONGO_URI not set. Skipping DB connection.');
    return;
  }
  try {
    await mongoose.connect(uri, { dbName: 'classified_ads' });
    console.log('[DB] Connected to MongoDB');
  } catch (err) {
    console.error('[DB] Connection error:', err.message);
  }
};

export default connectDB;
