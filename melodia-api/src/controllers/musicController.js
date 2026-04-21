const MusicService = require('../services/musicService');

const MusicController = {
  // ==================== GENRES ====================

  async getGenres(req, res, next) {
    try {
      const genres = await MusicService.getAllGenres();
      res.status(200).json({ success: true, message: 'Genres récupérés', data: genres });
    } catch (error) { next(error); }
  },


  async getArtists(req, res, next) {
    try {
      const { page, limit, search } = req.query;
      const result = await MusicService.getAllArtists({ page: parseInt(page) || 1, limit: parseInt(limit) || 12, search });
      res.status(200).json({ success: true, message: 'Artistes récupérés', data: result });
    } catch (error) { next(error); }
  },

  async getArtistById(req, res, next) {
    try {
      const artist = await MusicService.getArtistById(parseInt(req.params.id));
      res.status(200).json({ success: true, message: 'Artiste récupéré', data: artist });
    } catch (error) { next(error); }
  },

  async createArtist(req, res, next) {
    try {
      const artist = await MusicService.createArtist(req.body);
      res.status(201).json({ success: true, message: 'Artiste créé', data: artist });
    } catch (error) { next(error); }
  },

  async updateArtist(req, res, next) {
    try {
      const artist = await MusicService.updateArtist(parseInt(req.params.id), req.body);
      res.status(200).json({ success: true, message: 'Artiste mis à jour', data: artist });
    } catch (error) { next(error); }
  },

  async deleteArtist(req, res, next) {
    try {
      const result = await MusicService.deleteArtist(parseInt(req.params.id));
      res.status(200).json({ success: true, message: 'Artiste supprimé', data: result });
    } catch (error) { next(error); }
  },

  // ==================== ALBUMS ====================

  async getAlbums(req, res, next) {
    try {
      const { page, limit, search, genreId, artisteId } = req.query;
      const result = await MusicService.getAllAlbums({
        page: parseInt(page) || 1, limit: parseInt(limit) || 12,
        search, genreId: genreId ? parseInt(genreId) : null, artisteId: artisteId ? parseInt(artisteId) : null
      });
      res.status(200).json({ success: true, message: 'Albums récupérés', data: result });
    } catch (error) { next(error); }
  },

  async getAlbumById(req, res, next) {
    try {
      const album = await MusicService.getAlbumById(parseInt(req.params.id));
      res.status(200).json({ success: true, message: 'Album récupéré', data: album });
    } catch (error) { next(error); }
  },

  async createAlbum(req, res, next) {
    try {
      const album = await MusicService.createAlbum(req.body);
      res.status(201).json({ success: true, message: 'Album créé', data: album });
    } catch (error) { next(error); }
  },

  async updateAlbum(req, res, next) {
    try {
      const album = await MusicService.updateAlbum(parseInt(req.params.id), req.body);
      res.status(200).json({ success: true, message: 'Album mis à jour', data: album });
    } catch (error) { next(error); }
  },

  async deleteAlbum(req, res, next) {
    try {
      const result = await MusicService.deleteAlbum(parseInt(req.params.id));
      res.status(200).json({ success: true, message: 'Album supprimé', data: result });
    } catch (error) { next(error); }
  },

  // ==================== MORCEAUX ====================

  async getTracks(req, res, next) {
    try {
      const { page, limit, search, genreId, albumId, artisteId } = req.query;
      const result = await MusicService.getAllTracks({
        page: parseInt(page) || 1, limit: parseInt(limit) || 20,
        search, genreId: genreId ? parseInt(genreId) : null,
        albumId: albumId ? parseInt(albumId) : null, artisteId: artisteId ? parseInt(artisteId) : null
      });
      res.status(200).json({ success: true, message: 'Morceaux récupérés', data: result });
    } catch (error) { next(error); }
  },

  async getTrackById(req, res, next) {
    try {
      const track = await MusicService.getTrackById(parseInt(req.params.id));
      res.status(200).json({ success: true, message: 'Morceau récupéré', data: track });
    } catch (error) { next(error); }
  },

  async createTrack(req, res, next) {
    try {
      const track = await MusicService.createTrack(req.body);
      res.status(201).json({ success: true, message: 'Morceau créé', data: track });
    } catch (error) { next(error); }
  },

  async updateTrack(req, res, next) {
    try {
      const track = await MusicService.updateTrack(parseInt(req.params.id), req.body);
      res.status(200).json({ success: true, message: 'Morceau mis à jour', data: track });
    } catch (error) { next(error); }
  },

  async deleteTrack(req, res, next) {
    try {
      const result = await MusicService.deleteTrack(parseInt(req.params.id));
      res.status(200).json({ success: true, message: 'Morceau supprimé', data: result });
    } catch (error) { next(error); }
  },

  async playTrack(req, res, next) {
    try {
      await MusicService.incrementPlayCount(parseInt(req.params.id));
      res.status(200).json({ success: true, message: 'Lecture comptabilisée', data: null });
    } catch (error) { next(error); }
  }
};

module.exports = MusicController;
