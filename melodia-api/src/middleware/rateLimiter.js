const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requêtes par fenêtre de 15 minutes
  message: {
    success: false,
    message: 'Trop de requêtes. Veuillez réessayer dans 15 minutes.',
    data: null
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = authLimiter;
