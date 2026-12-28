const express = require('express');
const productRoutes = require('./routes');

const app = express();

app.use(express.json());
app.use('/products', productRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Express recognises error handlers by their four arguments.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body contains invalid JSON' });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
