// In-memory product storage. Data is lost when the server restarts.
const products = new Map();
let nextId = 1;

function create({ name, price, description = '', quantity = 0 }) {
  const now = new Date().toISOString();
  const product = {
    id: nextId++,
    name,
    price,
    description,
    quantity,
    createdAt: now,
    updatedAt: now,
  };
  products.set(product.id, product);
  return product;
}

function findAll() {
  return [...products.values()];
}

function findById(id) {
  return products.get(id);
}

function update(id, changes) {
  const existing = products.get(id);
  if (!existing) return undefined;

  const updated = { ...existing, ...changes, updatedAt: new Date().toISOString() };
  products.set(id, updated);
  return updated;
}

function remove(id) {
  return products.delete(id);
}

module.exports = { create, findAll, findById, update, remove };
