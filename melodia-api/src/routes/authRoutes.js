const express = require('express');
const { body } = require('express-validator');
const AuthController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const authLimiter = require('../middleware/rateLimiter');

const router = express.Router();

// Rate limiting sur toutes les routes auth
router.use(authLimiter);

// POST /api/auth/register
router.post(
  '/register',
  [
    body('nom')
      .trim()
      .notEmpty().withMessage('Le nom est requis')
      .isLength({ max: 100 }).withMessage('Le nom ne doit pas dépasser 100 caractères'),
    body('prenom')
      .trim()
      .notEmpty().withMessage('Le prénom est requis')
      .isLength({ max: 100 }).withMessage('Le prénom ne doit pas dépasser 100 caractères'),
    body('email')
      .trim()
      .notEmpty().withMessage('L\'email est requis')
      .isEmail().withMessage('Email invalide')
      .normalizeEmail(),
    body('motDePasse')
      .notEmpty().withMessage('Le mot de passe est requis')
      .isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères'),
    body('telephone')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ max: 20 }).withMessage('Le téléphone ne doit pas dépasser 20 caractères')
  ],
  AuthController.register
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email')
      .trim()
      .notEmpty().withMessage('L\'email est requis')
      .isEmail().withMessage('Email invalide')
      .normalizeEmail(),
    body('motDePasse')
      .notEmpty().withMessage('Le mot de passe est requis')
  ],
  AuthController.login
);

// GET /api/auth/me (protégé)
router.get('/me', authMiddleware, AuthController.getMe);

// POST /api/auth/logout
router.post('/logout', AuthController.logout);

module.exports = router;
