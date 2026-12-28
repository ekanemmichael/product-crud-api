# Product CRUD API

A REST API for managing products, built with Express.js. Products are stored in memory, so data resets whenever the server restarts.

## Getting started

Requires Node.js 18 or later.

```bash
npm install
npm start
```

The server runs at `http://localhost:3000`. Set the `PORT` environment variable to use another port.

Run the tests with `npm test`.

## Endpoints

| Method | Path | Description | Success |
| --- | --- | --- | --- |
| POST | `/products` | Create a product | 201 |
| GET | `/products` | Get all products | 200 |
| GET | `/products/:id` | Get a product by ID | 200 |
| PUT | `/products/:id` | Update a product | 200 |
| DELETE | `/products/:id` | Delete a product | 204 |

`PUT` changes only the fields you send. Invalid input returns 400, and an unknown product ID returns 404.

## Product fields

| Field | Type | Required on create |
| --- | --- | --- |
| `name` | non-empty string | Yes |
| `price` | number, 0 or more | Yes |
| `description` | string | No (default `""`) |
| `quantity` | integer, 0 or more | No (default `0`) |

The server sets `id`, `createdAt` and `updatedAt`.

## Examples

```bash
# Create
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"name": "Laptop", "price": 999.99, "quantity": 10}'

# Get all
curl http://localhost:3000/products

# Get by ID
curl http://localhost:3000/products/1

# Update
curl -X PUT http://localhost:3000/products/1 \
  -H "Content-Type: application/json" \
  -d '{"price": 899.99}'

# Delete
curl -X DELETE http://localhost:3000/products/1
```
