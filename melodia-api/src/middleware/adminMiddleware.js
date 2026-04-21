/**
 * @module adminMiddleware
 * @description Middleware de vérification du rôle administrateur.
 * Doit être utilisé APRÈS authMiddleware pour garantir que req.user est défini.
 */
const adminMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentification requise.',
      data: null
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Accès refusé. Privilèges administrateur requis.',
      data: null
    });
  }

  next();
};

module.exports = adminMiddleware;
