const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const app = express();

// Middlewares globaux
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// Route de test de l'API
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

module.exports = app;
