const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const equipmentsRoutes = require('./routes/equipments');
const eventsRoutes = require('./routes/events');
const reservationsRoutes = require('./routes/reservations');
const { routeInconnue, errorHandler } = require('./middlewares/errorHandler');

const app = express();

// Middlewares globaux
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// Body vide par défaut
app.use((req, res, next) => {
  req.body = req.body || {};
  next();
});

// Route de test de l'API
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Routes de l'API
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/equipments', equipmentsRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/reservations', reservationsRoutes);

// Route inconnue puis gestion des erreurs
app.use(routeInconnue);
app.use(errorHandler);

module.exports = app;
