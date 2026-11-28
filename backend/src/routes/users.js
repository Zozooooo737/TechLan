const express = require('express');
const { body } = require('express-validator');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const usersController = require('../controllers/users');

const router = express.Router();

// GET /api/users/me
router.get('/me', authenticate, usersController.getMe);

// PATCH /api/users/me
router.patch(
  '/me',
  authenticate,
  body('nom').optional().isString().trim().notEmpty().withMessage('Le nom ne peut pas être vide'),
  body('prenom').optional().isString().trim().notEmpty().withMessage('Le prénom ne peut pas être vide'),
  body('email').optional().isString().trim().toLowerCase().isEmail().withMessage('Email invalide'),
  body('password').optional().isString().isLength({ min: 8 }).withMessage('Le mot de passe doit contenir au moins 8 caractères'),
  body('ancienPassword').optional().isString().withMessage('Mot de passe actuel invalide'),
  validate,
  usersController.updateMe
);

module.exports = router;
