// Simple shared in-memory store used when USE_MEMORY_DB=true
export const memory = {
  users: [], // { id, name, email, passwordHash }
  listings: [] // { id, title, description, price, sellerId, status: 'available'|'reserved'|'sold', buyerId, createdAt }
};
