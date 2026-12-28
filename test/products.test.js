const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');

let server;
let base;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

async function request(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined || typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

const newProduct = () => request('POST', '/products', { name: 'Laptop', price: 999.99 });

test('creates a product with defaults', async () => {
  const { status, body } = await newProduct();
  assert.equal(status, 201);
  assert.ok(Number.isInteger(body.id));
  assert.equal(body.name, 'Laptop');
  assert.equal(body.price, 999.99);
  assert.equal(body.quantity, 0);
});

test('rejects invalid products', async () => {
  const missing = await request('POST', '/products', {});
  assert.equal(missing.status, 400);
  assert.deepEqual(missing.body.details, ['name is required', 'price is required']);
  assert.equal((await request('POST', '/products', { name: 'A', price: -1 })).status, 400);
  assert.equal((await request('POST', '/products')).status, 400);
  assert.equal((await request('POST', '/products', '{bad')).status, 400);
});

test('gets a product by ID', async () => {
  const { body: created } = await newProduct();
  const { status, body } = await request('GET', `/products/${created.id}`);
  assert.equal(status, 200);
  assert.deepEqual(body, created);
});

test('gets all products', async () => {
  const { body: created } = await newProduct();
  const { status, body } = await request('GET', '/products');
  assert.equal(status, 200);
  assert.ok(body.some((p) => p.id === created.id));
});

test('updates only the provided fields and never the ID', async () => {
  const { body: created } = await newProduct();
  const { status, body } = await request('PUT', `/products/${created.id}`, { price: 5, id: 12345 });
  assert.equal(status, 200);
  assert.equal(body.price, 5);
  assert.equal(body.name, 'Laptop');
  assert.equal(body.id, created.id);
  assert.equal((await request('PUT', `/products/${created.id}`, {})).status, 400);
});

test('deletes a product', async () => {
  const { body: created } = await newProduct();
  assert.equal((await request('DELETE', `/products/${created.id}`)).status, 204);
  assert.equal((await request('GET', `/products/${created.id}`)).status, 404);
});

test('handles unknown and malformed IDs', async () => {
  for (const method of ['GET', 'PUT', 'DELETE']) {
    const body = method === 'PUT' ? { price: 1 } : undefined;
    assert.equal((await request(method, '/products/99999', body)).status, 404);
    assert.equal((await request(method, '/products/abc', body)).status, 400);
  }
});
