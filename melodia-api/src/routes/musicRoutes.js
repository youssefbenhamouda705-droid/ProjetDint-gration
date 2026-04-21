const express = require('express');
const MusicController = require('../controllers/musicController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// ==================== ROUTES PUBLIQUES (auth requise) ====================

// Genres
router.get('/genres', MusicController.getGenres);

// Artistes
router.get('/artists', MusicController.getArtists);
router.get('/artists/:id', MusicController.getArtistById);

// Albums
router.get('/albums', MusicController.getAlbums);
router.get('/albums/:id', MusicController.getAlbumById);

// Morceaux
router.get('/tracks', MusicController.getTracks);
router.get('/tracks/:id', MusicController.getTrackById);

// Compteur de lecture (utilisateur connecté)
router.post('/tracks/:id/play', authMiddleware, MusicController.playTrack);

// ==================== ROUTES ADMIN (CRUD) ====================

// Artistes admin
router.post('/artists', authMiddleware, adminMiddleware, MusicController.createArtist);
router.put('/artists/:id', authMiddleware, adminMiddleware, MusicController.updateArtist);
router.delete('/artists/:id', authMiddleware, adminMiddleware, MusicController.deleteArtist);

// Albums admin
router.post('/albums', authMiddleware, adminMiddleware, MusicController.createAlbum);
router.put('/albums/:id', authMiddleware, adminMiddleware, MusicController.updateAlbum);
router.delete('/albums/:id', authMiddleware, adminMiddleware, MusicController.deleteAlbum);

// Morceaux admin
router.post('/tracks', authMiddleware, adminMiddleware, MusicController.createTrack);
router.put('/tracks/:id', authMiddleware, adminMiddleware, MusicController.updateTrack);
router.delete('/tracks/:id', authMiddleware, adminMiddleware, MusicController.deleteTrack);

module.exports = router;
