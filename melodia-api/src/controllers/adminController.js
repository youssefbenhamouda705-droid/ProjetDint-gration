const AdminService = require('../services/adminService');

const AdminController = {
  /**
   * GET /api/admin/stats
   * @description Récupère les statistiques du dashboard administrateur
   */
  async getStats(req, res, next) {
    try {
      const stats = await AdminService.getStats();
      res.status(200).json({
        success: true,
        message: 'Statistiques récupérées avec succès',
        data: stats
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/admin/users
   * @description Liste les utilisateurs avec pagination et filtres
   * @query {number} page - Numéro de page (défaut: 1)
   * @query {number} limit - Nombre par page (défaut: 20)
   * @query {string} statut - Filtre par statut
   * @query {string} search - Recherche par nom/email
   * @query {string} sortBy - Colonne de tri
   * @query {string} sortOrder - Ordre de tri (ASC/DESC)
   */
  async getUsers(req, res, next) {
    try {
      const { page, limit, statut, search, sortBy, sortOrder, showDeleted } = req.query;
      const result = await AdminService.getUsers({
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
        statut,
        search,
        sortBy,
        sortOrder,
        showDeleted: showDeleted === 'true'
      });

      res.status(200).json({
        success: true,
        message: 'Utilisateurs récupérés avec succès',
        data: result
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PATCH /api/admin/users/:id/status
   * @description Modifier le statut d'un utilisateur
   * @body {string} statut - Nouveau statut (en_attente/approuve/refuse)
   */
  async updateUserStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { statut } = req.body;

      if (!statut) {
        return res.status(400).json({
          success: false,
          message: 'Le statut est requis',
          data: null
        });
      }

      const updatedUser = await AdminService.updateUserStatus(parseInt(id), statut);

      res.status(200).json({
        success: true,
        message: `Statut mis à jour : ${statut}`,
        data: updatedUser
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * DELETE /api/admin/users/:id
   * @description Soft delete d'un utilisateur
   */
  async deleteUser(req, res, next) {
    try {
      const { id } = req.params;
      const result = await AdminService.softDeleteUser(parseInt(id));

      res.status(200).json({
        success: true,
        message: result.message,
        data: result
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/admin/users/export
   * @description Exporte la liste des utilisateurs pour CSV
   */
  async exportUsers(req, res, next) {
    try {
      const { statut } = req.query;
      const users = await AdminService.exportUsers({ statut });

      res.status(200).json({
        success: true,
        message: 'Export récupéré avec succès',
        data: users
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = AdminController;
