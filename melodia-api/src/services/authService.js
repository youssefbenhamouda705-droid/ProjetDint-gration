const UserModel = require('../models/userModel');
const generateToken = require('../utils/generateToken');

const AuthService = {
  // Inscription
  async register({ nom, prenom, email, motDePasse, telephone }) {
    // Vérifier si l'email existe déjà
    const emailExists = await UserModel.emailExists(email);
    if (emailExists) {
      const error = new Error('Cet email est déjà utilisé');
      error.statusCode = 409;
      throw error;
    }

    // Créer l'utilisateur (mot de passe en clair)
    const userId = await UserModel.create({
      nom,
      prenom,
      email,
      motDePasse, // Stocké en clair - projet académique
      telephone
    });

    return {
      id: userId,
      nom,
      prenom,
      email,
      telephone
    };
  },

  // Connexion
  async login(email, motDePasse) {
    // 1. Chercher l'utilisateur par email
    const user = await UserModel.findByEmail(email);
    if (!user) {
      const error = new Error('Email ou mot de passe incorrect');
      error.statusCode = 401;
      throw error;
    }

    // 2. Comparer le mot de passe en clair (pas de bcrypt)
    if (user.motDePasse !== motDePasse) {
      const error = new Error('Email ou mot de passe incorrect');
      error.statusCode = 401;
      throw error;
    }

    // 3. Vérifier le statut
    if (user.statut === 'en_attente') {
      const error = new Error('Votre compte est en attente d\'approbation par un administrateur');
      error.statusCode = 403;
      throw error;
    }

    if (user.statut === 'refuse') {
      const error = new Error('Votre compte a été refusé. Contactez l\'administrateur');
      error.statusCode = 403;
      throw error;
    }

    // 4. Générer le JWT
    const token = generateToken(user);

    // Retourner les données sans le mot de passe
    return {
      token,
      user: {
        id: user.idUtilisateur,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        telephone: user.telephone,
        role: user.role,
        statut: user.statut,
        photo: user.photo,
        dateInscription: user.dateInscription
      }
    };
  },

  // Profil utilisateur
  async getProfile(userId) {
    const user = await UserModel.findById(userId);
    if (!user) {
      const error = new Error('Utilisateur non trouvé');
      error.statusCode = 404;
      throw error;
    }
    return user;
  }
};

module.exports = AuthService;
