const jwt = require('jsonwebtoken');

const generateToken = (user) => {
  const payload = {
    id: user.idUtilisateur,
    email: user.email,
    role: user.role,
    prenom: user.prenom
  };

  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  });
};

module.exports = generateToken;
