const pool = require('../config/db');

const AdminService = {
  /**
   * @description Récupère les statistiques globales du dashboard admin
   * @returns {Object} Statistiques utilisateurs + inscriptions 30 jours
   */
  async getStats() {
    // Stats par statut
    const [statusRows] = await pool.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN statut = 'en_attente' AND deletedAt IS NULL THEN 1 ELSE 0 END) as enAttente,
        SUM(CASE WHEN statut = 'approuve' AND deletedAt IS NULL THEN 1 ELSE 0 END) as approuves,
        SUM(CASE WHEN statut = 'refuse' AND deletedAt IS NULL THEN 1 ELSE 0 END) as refuses,
        SUM(CASE WHEN deletedAt IS NOT NULL THEN 1 ELSE 0 END) as supprimes,
        SUM(CASE WHEN role = 'admin' AND deletedAt IS NULL THEN 1 ELSE 0 END) as admins
      FROM utilisateur
    `);

    // Inscriptions des 30 derniers jours (par jour)
    const [inscriptionRows] = await pool.execute(`
      SELECT 
        DATE(dateInscription) as date,
        COUNT(*) as count
      FROM utilisateur
      WHERE dateInscription >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        AND deletedAt IS NULL
      GROUP BY DATE(dateInscription)
      ORDER BY date ASC
    `);

    // Inscriptions récentes en attente (pour notifications)
    const [pendingRows] = await pool.execute(`
      SELECT idUtilisateur, nom, prenom, email, dateInscription
      FROM utilisateur
      WHERE statut = 'en_attente' AND deletedAt IS NULL
      ORDER BY dateInscription DESC
      LIMIT 5
    `);

    return {
      counts: statusRows[0],
      inscriptions30j: inscriptionRows,
      recentPending: pendingRows
    };
  },

  /**
   * @description Liste les utilisateurs avec pagination, filtres et tri
   * @param {Object} params - Paramètres de filtrage/pagination
   * @returns {Object} { users, total, page, totalPages }
   */
  async getUsers({ page = 1, limit = 20, statut, search, sortBy = 'dateInscription', sortOrder = 'DESC', showDeleted = false }) {
    const offset = (page - 1) * limit;
    let whereConditions = [];
    let params = [];

    // Filtre soft delete
    if (!showDeleted) {
      whereConditions.push('deletedAt IS NULL');
    }

    // Filtre par statut
    if (statut && ['en_attente', 'approuve', 'refuse'].includes(statut)) {
      whereConditions.push('statut = ?');
      params.push(statut);
    }

    // Recherche par nom, prénom ou email
    if (search && search.trim()) {
      whereConditions.push('(nom LIKE ? OR prenom LIKE ? OR email LIKE ?)');
      const searchPattern = `%${search.trim()}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    const whereClause = whereConditions.length > 0 
      ? 'WHERE ' + whereConditions.join(' AND ')
      : '';

    // Validation du tri
    const allowedSortColumns = ['idUtilisateur', 'nom', 'prenom', 'email', 'statut', 'role', 'dateInscription'];
    const safeSortBy = allowedSortColumns.includes(sortBy) ? sortBy : 'dateInscription';
    const safeSortOrder = sortOrder === 'ASC' ? 'ASC' : 'DESC';

    // Compter le total
    const [countRows] = await pool.execute(
      `SELECT COUNT(*) as total FROM utilisateur ${whereClause}`,
      params
    );
    const total = countRows[0].total;

    // Récupérer les utilisateurs
    const [users] = await pool.execute(
      `SELECT idUtilisateur, nom, prenom, email, telephone, role, statut, photo, dateInscription, deletedAt
       FROM utilisateur ${whereClause}
       ORDER BY ${safeSortBy} ${safeSortOrder}
       LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}`,
      params
    );

    return {
      users,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    };
  },

  /**
   * @description Modifie le statut d'un utilisateur (approuver/refuser)
   * @param {number} userId - ID de l'utilisateur
   * @param {string} newStatut - Nouveau statut
   * @returns {Object} Utilisateur mis à jour
   */
  async updateUserStatus(userId, newStatut) {
    if (!['en_attente', 'approuve', 'refuse'].includes(newStatut)) {
      const error = new Error('Statut invalide. Valeurs acceptées: en_attente, approuve, refuse');
      error.statusCode = 400;
      throw error;
    }

    const [result] = await pool.execute(
      'UPDATE utilisateur SET statut = ? WHERE idUtilisateur = ? AND deletedAt IS NULL',
      [newStatut, userId]
    );

    if (result.affectedRows === 0) {
      const error = new Error('Utilisateur non trouvé');
      error.statusCode = 404;
      throw error;
    }

    const [rows] = await pool.execute(
      'SELECT idUtilisateur, nom, prenom, email, telephone, role, statut, dateInscription FROM utilisateur WHERE idUtilisateur = ?',
      [userId]
    );

    return rows[0];
  },

  /**
   * @description Soft delete d'un utilisateur (marque deletedAt)
   * @param {number} userId - ID de l'utilisateur
   */
  async softDeleteUser(userId) {
    // Empêcher la suppression d'un admin
    const [adminCheck] = await pool.execute(
      'SELECT role FROM utilisateur WHERE idUtilisateur = ? AND deletedAt IS NULL',
      [userId]
    );

    if (adminCheck.length === 0) {
      const error = new Error('Utilisateur non trouvé');
      error.statusCode = 404;
      throw error;
    }

    if (adminCheck[0].role === 'admin') {
      const error = new Error('Impossible de supprimer un compte administrateur');
      error.statusCode = 403;
      throw error;
    }

    await pool.execute(
      'UPDATE utilisateur SET deletedAt = NOW() WHERE idUtilisateur = ?',
      [userId]
    );

    return { id: userId, message: 'Utilisateur supprimé (soft delete)' };
  },

  /**
   * @description Exporte les utilisateurs en format JSON (pour conversion CSV côté client)
   * @param {Object} filters - Filtres optionnels
   * @returns {Array} Liste des utilisateurs
   */
  async exportUsers({ statut }) {
    let query = `SELECT idUtilisateur, nom, prenom, email, telephone, role, statut, dateInscription, deletedAt
                 FROM utilisateur WHERE deletedAt IS NULL`;
    const params = [];

    if (statut && ['en_attente', 'approuve', 'refuse'].includes(statut)) {
      query += ' AND statut = ?';
      params.push(statut);
    }

    query += ' ORDER BY dateInscription DESC';

    const [rows] = await pool.execute(query, params);
    return rows;
  }
};

module.exports = AdminService;
