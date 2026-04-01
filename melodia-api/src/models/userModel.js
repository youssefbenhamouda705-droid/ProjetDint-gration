const pool = require('../config/db');

const UserModel = {
  // Trouver un utilisateur par email
  async findByEmail(email) {
    const [rows] = await pool.execute(
      'SELECT * FROM utilisateur WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  },

  // Trouver un utilisateur par ID (sans le mot de passe)
  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT idUtilisateur, nom, prenom, email, telephone, role, statut, photo, dateInscription FROM utilisateur WHERE idUtilisateur = ?',
      [id]
    );
    return rows[0] || null;
  },

  // Créer un nouvel utilisateur
  async create({ nom, prenom, email, motDePasse, telephone }) {
    const [result] = await pool.execute(
      'INSERT INTO utilisateur (nom, prenom, email, motDePasse, telephone) VALUES (?, ?, ?, ?, ?)',
      [nom, prenom, email, motDePasse, telephone || null]
    );
    return result.insertId;
  },

  // Vérifier si un email existe déjà
  async emailExists(email) {
    const [rows] = await pool.execute(
      'SELECT idUtilisateur FROM utilisateur WHERE email = ?',
      [email]
    );
    return rows.length > 0;
  }
};

module.exports = UserModel;
