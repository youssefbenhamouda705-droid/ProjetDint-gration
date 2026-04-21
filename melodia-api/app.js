require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

// Import des routes
const authRoutes = require('./src/routes/authRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const musicRoutes = require('./src/routes/musicRoutes');

// Import des middlewares
const errorMiddleware = require('./src/middleware/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 8000;

// ============ MIDDLEWARES ============

// CORS - autoriser uniquement le frontend (et les ports alternatifs Vite)
app.use(cors({
  origin: [
    process.env.CLIENT_URL || 'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Logger des requêtes HTTP
app.use(morgan('dev'));

// Parser le JSON
app.use(express.json());

// Parser les données de formulaires
app.use(express.urlencoded({ extended: true }));

// Servir les fichiers statiques (uploads)
app.use('/uploads', express.static('uploads'));

// ============ ROUTES ============

// Route de test / Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API Melodia est en ligne 🎵',
    data: {
      version: '2.0.0',
      environment: process.env.NODE_ENV
    }
  });
});

// Routes d'authentification
app.use('/api/auth', authRoutes);

// Routes d'administration (Sprint 2)
app.use('/api/admin', adminRoutes);

// Routes musique / catalogue (Sprint 3)
app.use('/api/music', musicRoutes);

// Route 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} non trouvée`,
    data: null
  });
});

// Middleware de gestion des erreurs (doit être en dernier)
app.use(errorMiddleware);

// ============ DÉMARRAGE DU SERVEUR ============

app.listen(PORT, () => {
  console.log(`\n🎵 ═══════════════════════════════════════`);
  console.log(`   MELODIA API v2.0 - Serveur démarré`);
  console.log(`   Port    : ${PORT}`);
  console.log(`   Env     : ${process.env.NODE_ENV}`);
  console.log(`   Client  : ${process.env.CLIENT_URL}`);
  console.log(`🎵 ═══════════════════════════════════════\n`);
});

module.exports = app;
