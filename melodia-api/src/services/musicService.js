const pool = require('../config/db');

const MusicService = {
  // ==================== GENRES ====================
  
  async getAllGenres() {
    const [rows] = await pool.execute('SELECT * FROM genre ORDER BY nom ASC');
    return rows;
  },

  // ==================== ARTISTES ====================

  async getAllArtists({ page = 1, limit = 12, search }) {
    const offset = (page - 1) * limit;
    let whereConditions = ['a.deletedAt IS NULL'];
    let params = [];

    if (search && search.trim()) {
      whereConditions.push('(a.nom LIKE ? OR a.pays LIKE ?)');
      const searchPattern = `%${search.trim()}%`;
      params.push(searchPattern, searchPattern);
    }

    const whereClause = 'WHERE ' + whereConditions.join(' AND ');

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) as total FROM artiste a ${whereClause}`, params
    );

    const [rows] = await pool.execute(
      `SELECT a.*, 
        (SELECT COUNT(*) FROM album WHERE idArtiste = a.idArtiste AND deletedAt IS NULL) as nbAlbums,
        (SELECT COUNT(*) FROM morceau WHERE idArtiste = a.idArtiste AND deletedAt IS NULL) as nbMorceaux
       FROM artiste a ${whereClause}
       ORDER BY a.nom ASC
       LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}`,
      params
    );

    return {
      artists: rows,
      total: countRows[0].total,
      page: parseInt(page),
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  },

  async getArtistById(id) {
    const [rows] = await pool.execute(
      `SELECT a.* FROM artiste a WHERE a.idArtiste = ? AND a.deletedAt IS NULL`, [id]
    );
    if (rows.length === 0) {
      const error = new Error('Artiste non trouvé');
      error.statusCode = 404;
      throw error;
    }

    // Récupérer les albums
    const [albums] = await pool.execute(
      `SELECT al.*, g.nom as genreNom, g.couleur as genreCouleur,
        (SELECT COUNT(*) FROM morceau WHERE idAlbum = al.idAlbum AND deletedAt IS NULL) as nbMorceaux
       FROM album al
       LEFT JOIN genre g ON al.idGenre = g.idGenre
       WHERE al.idArtiste = ? AND al.deletedAt IS NULL
       ORDER BY al.dateSortie DESC`,
      [id]
    );

    // Récupérer tous les morceaux
    const [morceaux] = await pool.execute(
      `SELECT m.*, al.titre as albumTitre, al.pochette as albumPochette, g.nom as genreNom
       FROM morceau m
       LEFT JOIN album al ON m.idAlbum = al.idAlbum
       LEFT JOIN genre g ON m.idGenre = g.idGenre
       WHERE m.idArtiste = ? AND m.deletedAt IS NULL
       ORDER BY m.nombreEcoutes DESC`,
      [id]
    );

    return { ...rows[0], albums, morceaux };
  },

  async createArtist({ nom, bio, photo, pays, site_web }) {
    const [result] = await pool.execute(
      'INSERT INTO artiste (nom, bio, photo, pays, site_web) VALUES (?, ?, ?, ?, ?)',
      [nom, bio || null, photo || null, pays || null, site_web || null]
    );
    return { id: result.insertId, nom, bio, photo, pays, site_web };
  },

  async updateArtist(id, { nom, bio, photo, pays, site_web }) {
    const [result] = await pool.execute(
      'UPDATE artiste SET nom = ?, bio = ?, photo = ?, pays = ?, site_web = ? WHERE idArtiste = ? AND deletedAt IS NULL',
      [nom, bio || null, photo || null, pays || null, site_web || null, id]
    );
    if (result.affectedRows === 0) {
      const error = new Error('Artiste non trouvé');
      error.statusCode = 404;
      throw error;
    }
    return { id, nom, bio, photo, pays, site_web };
  },

  async deleteArtist(id) {
    const [result] = await pool.execute(
      'UPDATE artiste SET deletedAt = NOW() WHERE idArtiste = ? AND deletedAt IS NULL', [id]
    );
    if (result.affectedRows === 0) {
      const error = new Error('Artiste non trouvé');
      error.statusCode = 404;
      throw error;
    }
    return { id, message: 'Artiste supprimé' };
  },

  // ==================== ALBUMS ====================

  async getAllAlbums({ page = 1, limit = 12, search, genreId, artisteId }) {
    const offset = (page - 1) * limit;
    let whereConditions = ['al.deletedAt IS NULL'];
    let params = [];

    if (search && search.trim()) {
      whereConditions.push('(al.titre LIKE ? OR a.nom LIKE ?)');
      const searchPattern = `%${search.trim()}%`;
      params.push(searchPattern, searchPattern);
    }
    if (genreId) {
      whereConditions.push('al.idGenre = ?');
      params.push(genreId);
    }
    if (artisteId) {
      whereConditions.push('al.idArtiste = ?');
      params.push(artisteId);
    }

    const whereClause = 'WHERE ' + whereConditions.join(' AND ');

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) as total FROM album al JOIN artiste a ON al.idArtiste = a.idArtiste ${whereClause}`, params
    );

    const [rows] = await pool.execute(
      `SELECT al.*, a.nom as artisteNom, g.nom as genreNom, g.couleur as genreCouleur,
        (SELECT COUNT(*) FROM morceau WHERE idAlbum = al.idAlbum AND deletedAt IS NULL) as nbMorceaux
       FROM album al
       JOIN artiste a ON al.idArtiste = a.idArtiste
       LEFT JOIN genre g ON al.idGenre = g.idGenre
       ${whereClause}
       ORDER BY al.dateSortie DESC
       LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}`,
      params
    );

    return {
      albums: rows,
      total: countRows[0].total,
      page: parseInt(page),
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  },

  async getAlbumById(id) {
    const [rows] = await pool.execute(
      `SELECT al.*, a.nom as artisteNom, a.idArtiste, a.photo as artistePhoto, 
              g.nom as genreNom, g.couleur as genreCouleur
       FROM album al
       JOIN artiste a ON al.idArtiste = a.idArtiste
       LEFT JOIN genre g ON al.idGenre = g.idGenre
       WHERE al.idAlbum = ? AND al.deletedAt IS NULL`,
      [id]
    );

    if (rows.length === 0) {
      const error = new Error('Album non trouvé');
      error.statusCode = 404;
      throw error;
    }

    // Morceaux de l'album
    const [morceaux] = await pool.execute(
      `SELECT m.*, g.nom as genreNom FROM morceau m
       LEFT JOIN genre g ON m.idGenre = g.idGenre
       WHERE m.idAlbum = ? AND m.deletedAt IS NULL
       ORDER BY m.idMorceau ASC`,
      [id]
    );

    return { ...rows[0], morceaux };
  },

  async createAlbum({ titre, dateSortie, pochette, idArtiste, idGenre, description }) {
    const [result] = await pool.execute(
      'INSERT INTO album (titre, dateSortie, pochette, idArtiste, idGenre, description) VALUES (?, ?, ?, ?, ?, ?)',
      [titre, dateSortie || null, pochette || null, idArtiste, idGenre || null, description || null]
    );
    return { id: result.insertId, titre, dateSortie, pochette, idArtiste, idGenre, description };
  },

  async updateAlbum(id, { titre, dateSortie, pochette, idArtiste, idGenre, description }) {
    const [result] = await pool.execute(
      'UPDATE album SET titre = ?, dateSortie = ?, pochette = ?, idArtiste = ?, idGenre = ?, description = ? WHERE idAlbum = ? AND deletedAt IS NULL',
      [titre, dateSortie || null, pochette || null, idArtiste, idGenre || null, description || null, id]
    );
    if (result.affectedRows === 0) {
      const error = new Error('Album non trouvé');
      error.statusCode = 404;
      throw error;
    }
    return { id, titre, dateSortie, pochette, idArtiste, idGenre, description };
  },

  async deleteAlbum(id) {
    const [result] = await pool.execute(
      'UPDATE album SET deletedAt = NOW() WHERE idAlbum = ? AND deletedAt IS NULL', [id]
    );
    if (result.affectedRows === 0) {
      const error = new Error('Album non trouvé');
      error.statusCode = 404;
      throw error;
    }
    return { id, message: 'Album supprimé' };
  },

  // ==================== MORCEAUX ====================

  async getAllTracks({ page = 1, limit = 20, search, genreId, albumId, artisteId }) {
    const offset = (page - 1) * limit;
    let whereConditions = ['m.deletedAt IS NULL'];
    let params = [];

    if (search && search.trim()) {
      whereConditions.push('(m.titre LIKE ? OR a.nom LIKE ?)');
      const searchPattern = `%${search.trim()}%`;
      params.push(searchPattern, searchPattern);
    }
    if (genreId) { whereConditions.push('m.idGenre = ?'); params.push(genreId); }
    if (albumId) { whereConditions.push('m.idAlbum = ?'); params.push(albumId); }
    if (artisteId) { whereConditions.push('m.idArtiste = ?'); params.push(artisteId); }

    const whereClause = 'WHERE ' + whereConditions.join(' AND ');

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) as total FROM morceau m JOIN artiste a ON m.idArtiste = a.idArtiste ${whereClause}`, params
    );

    const [rows] = await pool.execute(
      `SELECT m.*, a.nom as artisteNom, al.titre as albumTitre, al.pochette as albumPochette,
              g.nom as genreNom, g.couleur as genreCouleur
       FROM morceau m
       JOIN artiste a ON m.idArtiste = a.idArtiste
       LEFT JOIN album al ON m.idAlbum = al.idAlbum
       LEFT JOIN genre g ON m.idGenre = g.idGenre
       ${whereClause}
       ORDER BY m.nombreEcoutes DESC
       LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}`,
      params
    );

    return {
      tracks: rows,
      total: countRows[0].total,
      page: parseInt(page),
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  },

  async getTrackById(id) {
    const [rows] = await pool.execute(
      `SELECT m.*, a.nom as artisteNom, a.idArtiste, al.titre as albumTitre, al.pochette as albumPochette,
              g.nom as genreNom, g.couleur as genreCouleur
       FROM morceau m
       JOIN artiste a ON m.idArtiste = a.idArtiste
       LEFT JOIN album al ON m.idAlbum = al.idAlbum
       LEFT JOIN genre g ON m.idGenre = g.idGenre
       WHERE m.idMorceau = ? AND m.deletedAt IS NULL`,
      [id]
    );
    if (rows.length === 0) {
      const error = new Error('Morceau non trouvé');
      error.statusCode = 404;
      throw error;
    }
    return rows[0];
  },

  async createTrack({ titre, duree, fichierAudio, prix, idAlbum, idArtiste, idGenre }) {
    const [result] = await pool.execute(
      'INSERT INTO morceau (titre, duree, fichierAudio, prix, idAlbum, idArtiste, idGenre) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [titre, duree || 0, fichierAudio || null, prix || 0, idAlbum || null, idArtiste, idGenre || null]
    );
    return { id: result.insertId, titre, duree, fichierAudio, prix, idAlbum, idArtiste, idGenre };
  },

  async updateTrack(id, { titre, duree, fichierAudio, prix, idAlbum, idArtiste, idGenre }) {
    const [result] = await pool.execute(
      'UPDATE morceau SET titre = ?, duree = ?, fichierAudio = ?, prix = ?, idAlbum = ?, idArtiste = ?, idGenre = ? WHERE idMorceau = ? AND deletedAt IS NULL',
      [titre, duree || 0, fichierAudio || null, prix || 0, idAlbum || null, idArtiste, idGenre || null, id]
    );
    if (result.affectedRows === 0) {
      const error = new Error('Morceau non trouvé');
      error.statusCode = 404;
      throw error;
    }
    return { id, titre, duree, fichierAudio, prix, idAlbum, idArtiste, idGenre };
  },

  async deleteTrack(id) {
    const [result] = await pool.execute(
      'UPDATE morceau SET deletedAt = NOW() WHERE idMorceau = ? AND deletedAt IS NULL', [id]
    );
    if (result.affectedRows === 0) {
      const error = new Error('Morceau non trouvé');
      error.statusCode = 404;
      throw error;
    }
    return { id, message: 'Morceau supprimé' };
  },

  async incrementPlayCount(id) {
    await pool.execute(
      'UPDATE morceau SET nombreEcoutes = nombreEcoutes + 1 WHERE idMorceau = ? AND deletedAt IS NULL',
      [id]
    );
  }
};

module.exports = MusicService;
