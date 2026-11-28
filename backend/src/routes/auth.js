const express = require('express');
const { body } = require('express-validator');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const authController = require('../controllers/auth');

const router = express.Router();

// POST /api/auth/register
router.post(
  '/register',
  body('nom').isString().trim().notEmpty().withMessage('Le nom est obligatoire'),
  body('prenom').isString().trim().notEmpty().withMessage('Le prénom est obligatoire'),
  body('email').isString().trim().toLowerCase().isEmail().withMessage('Email invalide'),
  body('password').isString().isLength({ min: 8 }).withMessage('Le mot de passe doit contenir au moins 8 caractères'),
  validate,
  authController.register
);

// POST /api/auth/login
router.post(
  '/login',
  body('email').isString().trim().toLowerCase().notEmpty().withMessage("L'email est obligatoire"),
  body('password').isString().notEmpty().withMessage('Le mot de passe est obligatoire'),
  validate,
  authController.login
);

// GET /api/auth/me
router.get('/me', authenticate, authController.me);

module.exports = router;
