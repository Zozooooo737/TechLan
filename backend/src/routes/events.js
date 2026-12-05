const express = require('express');
const { body, param, query } = require('express-validator');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const eventsController = require('../controllers/events');

const router = express.Router();

const validationId = param('id').isInt({ min: 1 }).withMessage('Identifiant invalide');

router.get(
  '/',
  authenticate,
  query('all').optional().isIn(['true', 'false']).withMessage('Paramètre all invalide'),
  validate,
  eventsController.listerEvents
);

router.get('/:id', authenticate, validationId, validate, eventsController.getEvent);

router.get('/:id/reservations', authenticate, validationId, validate, eventsController.listerReservationsEvent);

router.post(
  '/',
  authenticate,
  body('nom').isString().trim().notEmpty().withMessage('Le nom est obligatoire'),
  body('description').optional({ nullable: true }).isString().trim(),
  body('dateDebut').isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('Date de début invalide'),
  body('dateFin').isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('Date de fin invalide'),
  body('lieu').optional({ nullable: true }).isString().trim(),
  body('nbParticipants').optional({ nullable: true }).isInt({ min: 1 }).withMessage('Nombre de participants invalide'),
  validate,
  eventsController.creerEvent
);

router.put(
  '/:id',
  authenticate,
  validationId,
  body('nom').optional().isString().trim().notEmpty().withMessage('Le nom ne peut pas être vide'),
  body('description').optional({ nullable: true }).isString().trim(),
  body('dateDebut').optional().isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('Date de début invalide'),
  body('dateFin').optional().isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('Date de fin invalide'),
  body('lieu').optional({ nullable: true }).isString().trim(),
  body('nbParticipants').optional({ nullable: true }).isInt({ min: 1 }).withMessage('Nombre de participants invalide'),
  validate,
  eventsController.modifierEvent
);

router.patch('/:id/cancel', authenticate, validationId, validate, eventsController.annulerEvent);

router.delete('/:id', authenticate, validationId, validate, eventsController.supprimerEvent);

module.exports = router;