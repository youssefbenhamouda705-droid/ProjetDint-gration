const errorMiddleware = (err, req, res, next) => {
  console.error('❌ Erreur:', err.message);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Erreur interne du serveur';

  res.status(statusCode).json({
    success: false,
    message,
    data: process.env.NODE_ENV === 'development' ? { stack: err.stack } : null
  });
};

module.exports = errorMiddleware;
