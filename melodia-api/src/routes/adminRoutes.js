const express = require('express');
const AdminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// Toutes les routes admin nécessitent auth + admin
router.use(authMiddleware);
router.use(adminMiddleware);

// GET /api/admin/stats — Dashboard statistiques
router.get('/stats', AdminController.getStats);

// GET /api/admin/users/export — Export CSV (doit être AVANT /users/:id)
router.get('/users/export', AdminController.exportUsers);

// GET /api/admin/users — Liste paginée des utilisateurs
router.get('/users', AdminController.getUsers);

// PATCH /api/admin/users/:id/status — Modifier le statut
router.patch('/users/:id/status', AdminController.updateUserStatus);

// DELETE /api/admin/users/:id — Soft delete
router.delete('/users/:id', AdminController.deleteUser);

module.exports = router;
