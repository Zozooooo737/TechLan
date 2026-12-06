const express = require('express');
const { body, param, query } = require('express-validator');
const validate = require('../middlewares/validate');
const { authenticate, requireRole } = require('../middlewares/auth');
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

// Champs communs à l'ajout et à la modification
const champsMateriel = [
  body('nom').trim().notEmpty().withMessage('Le nom est obligatoire'),
  body('categorie').isIn(CATEGORIES).withMessage('Catégorie invalide'),
  body('description').trim().notEmpty().withMessage('La description est obligatoire'),
  body('photo').optional({ values: 'falsy' }).isURL().withMessage('La photo doit être une URL'),
];

// POST /api/equipments
router.post(
  '/',
  authenticate,
  requireRole('admin'),
  champsMateriel,
  body('stock').isInt({ min: 0 }).withMessage('Le stock doit être un entier positif').toInt(),
  body('enMaintenance').optional().isInt({ min: 0 }).withMessage('La maintenance doit être un entier positif').toInt(),
  validate,
  equipmentsController.create
);

// PUT /api/equipments/:id
router.put(
  '/:id',
  authenticate,
  requireRole('admin'),
  param('id').isInt().withMessage('Identifiant invalide'),
  champsMateriel,
  validate,
  equipmentsController.update
);

// DELETE /api/equipments/:id
router.delete(
  '/:id',
  authenticate,
  requireRole('admin'),
  param('id').isInt().withMessage('Identifiant invalide'),
  validate,
  equipmentsController.remove
);

// GET /api/equipments/:id/occupation
router.get(
  '/:id/occupation',
  authenticate,
  requireRole('admin'),
  param('id').isInt().withMessage('Identifiant invalide'),
  validate,
  equipmentsController.getOccupation
);

// PATCH /api/equipments/:id/stock
router.patch(
  '/:id/stock',
  authenticate,
  requireRole('admin'),
  param('id').isInt().withMessage('Identifiant invalide'),
  body('stock').isInt({ min: 0 }).withMessage('Le stock doit être un entier positif').toInt(),
  body('enMaintenance').isInt({ min: 0 }).withMessage('La maintenance doit être un entier positif').toInt(),
  validate,
  equipmentsController.updateStock
);

module.exports = router;
