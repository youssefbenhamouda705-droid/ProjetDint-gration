const { validationResult } = require('express-validator');
const AuthService = require('../services/authService');

const AuthController = {
  // POST /api/auth/register
  async register(req, res, next) {
    try {
      // Vérifier les erreurs de validation
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Erreurs de validation',
          data: errors.array()
        });
      }

      const { nom, prenom, email, motDePasse, telephone } = req.body;

      const newUser = await AuthService.register({
        nom,
        prenom,
        email,
        motDePasse,
        telephone
      });

      res.status(201).json({
        success: true,
        message: 'Inscription réussie ! Votre compte est en attente d\'approbation.',
        data: newUser
      });
    } catch (error) {
      next(error);
    }
  },

  // POST /api/auth/login
  async login(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Erreurs de validation',
          data: errors.array()
        });
      }

      const { email, motDePasse } = req.body;
      const result = await AuthService.login(email, motDePasse);

      res.status(200).json({
        success: true,
        message: 'Connexion réussie',
        data: result
      });
    } catch (error) {
      next(error);
    }
  },

  // GET /api/auth/me
  async getMe(req, res, next) {
    try {
      const user = await AuthService.getProfile(req.user.id);

      res.status(200).json({
        success: true,
        message: 'Profil récupéré avec succès',
        data: user
      });
    } catch (error) {
      next(error);
    }
  },

  // POST /api/auth/logout
  async logout(req, res) {
    // La déconnexion se fait côté client (suppression du token)
    res.status(200).json({
      success: true,
      message: 'Déconnexion réussie',
      data: null
    });
  }
};

module.exports = AuthController;
