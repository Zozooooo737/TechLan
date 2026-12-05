const express = require('express');
const { param, query } = require('express-validator');
const validate = require('../middlewares/validate');
const equipmentsController = require('../controllers/equipments');

const router = express.Router();

const CATEGORIES = ['pc', 'souris', 'clavier', 'casque', 'ecran', 'console', 'reseau'];

// GET /api/equipments
router.get(
  '/',
  query('categorie').optional().isIn(CATEGORIES).withMessage('Catégorie invalide'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page invalide'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limite invalide'),
  query('dateDebut').optional().isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('Date de début invalide'),
  query('dateFin').optional().isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('Date de fin invalide'),
  validate,
  equipmentsController.getAll
);

// GET /api/equipments/:id
router.get(
  '/:id',
  param('id').isInt().withMessage('Identifiant invalide'),
  query('dateDebut').optional().isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('Date de début invalide'),
  query('dateFin').optional().isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('Date de fin invalide'),
  validate,
  equipmentsController.getById
);

module.exports = router;
