const express = require('express');
const store = require('./store');
const { validateProduct } = require('./validation');

const router = express.Router();

router.param('id', (req, res, next, value) => {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Product ID must be a positive integer' });
  }
  req.product = store.findById(id);
  if (!req.product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  next();
});

// Create a product
router.post('/', (req, res) => {
  const { data, errors } = validateProduct(req.body, { required: ['name', 'price'] });
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }
  const product = store.create(data);
  res.status(201).location(`${req.baseUrl}/${product.id}`).json(product);
});

// Get all products
router.get('/', (req, res) => {
  res.json(store.findAll());
});

// Get a product by ID
router.get('/:id', (req, res) => {
  res.json(req.product);
});

// Update a product (only the fields provided are changed)
router.put('/:id', (req, res) => {
  const { data, errors } = validateProduct(req.body);
  if (errors.length === 0 && Object.keys(data).length === 0) {
    errors.push('provide at least one of: name, price, description, quantity');
  }
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }
  res.json(store.update(req.product.id, data));
});

// Delete a product
router.delete('/:id', (req, res) => {
  store.remove(req.product.id);
  res.status(204).end();
});

module.exports = router;
