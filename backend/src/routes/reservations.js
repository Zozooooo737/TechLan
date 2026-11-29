const express = require('express');
const { body } = require('express-validator');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const reservationsController = require('../controllers/reservations');

const router = express.Router();

// POST /api/reservations
router.post(
  '/',
  authenticate,
  body('lignes').isArray({ min: 1 }).withMessage('Le panier doit contenir au moins une ligne'),
  body('lignes.*.equipmentId').isInt({ min: 1 }).withMessage('Matériel invalide').toInt(),
  body('lignes.*.quantite').isInt({ min: 1 }).withMessage('La quantité doit être un entier supérieur à 0').toInt(),
  body('lignes.*.eventId').optional({ values: 'null' }).isInt({ min: 1 }).withMessage('Event invalide').toInt(),
  body('lignes.*.dateDebut').optional({ values: 'null' }).isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('Date de début invalide'),
  body('lignes.*.dateFin').optional({ values: 'null' }).isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('Date de fin invalide'),
  validate,
  reservationsController.create
);

module.exports = router;
