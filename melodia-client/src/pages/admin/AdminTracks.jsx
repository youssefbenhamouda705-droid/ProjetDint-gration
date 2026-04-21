import { useState, useEffect, useCallback } from 'react';
import musicAPI from '../../api/musicAPI';
import toast from 'react-hot-toast';
import Button from '../../components/ui/Button';

const formatDuration = (seconds) => {
  if (!seconds) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const AdminTracks = () => {
  const [tracks, setTracks] = useState([]);
  const [artists, setArtists] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [formData, setFormData] = useState({ titre: '', duree: '', fichierAudio: '', prix: '0', idAlbum: '', idArtiste: '', idGenre: '' });
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [trackRes, artistRes, albumRes, genreRes] = await Promise.all([
        musicAPI.getTracks({ page, limit: 20, search: search || undefined }),
        musicAPI.getArtists({ limit: 100 }),
        musicAPI.getAlbums({ limit: 100 }),
        musicAPI.getGenres()
      ]);
      if (trackRes.data.success) { setTracks(trackRes.data.data.tracks); setTotalPages(trackRes.data.data.totalPages); }
      if (artistRes.data.success) setArtists(artistRes.data.data.artists);
      if (albumRes.data.success) setAlbums(albumRes.data.data.albums);
      if (genreRes.data.success) setGenres(genreRes.data.data);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => {
    setFormData({ titre: '', duree: '', fichierAudio: '', prix: '0', idAlbum: '', idArtiste: '', idGenre: '' });
    setEditId(null); setModal('create');
  };

  const openEdit = (track) => {
    setFormData({ titre: track.titre, duree: track.duree || '', fichierAudio: track.fichierAudio || '', prix: track.prix || '0', idAlbum: track.idAlbum || '', idArtiste: track.idArtiste, idGenre: track.idGenre || '' });
    setEditId(track.idMorceau); setModal('edit');
  };

  const handleSave = async () => {
    if (!formData.titre.trim() || !formData.idArtiste) { toast.error('Titre et artiste requis'); return; }
    setSaving(true);
    try {
      const data = { ...formData, duree: parseInt(formData.duree) || 0, prix: parseFloat(formData.prix) || 0, idArtiste: parseInt(formData.idArtiste), idAlbum: formData.idAlbum ? parseInt(formData.idAlbum) : null, idGenre: formData.idGenre ? parseInt(formData.idGenre) : null };
      if (modal === 'create') { await musicAPI.createTrack(data); toast.success('Morceau créé ✅'); }
      else { await musicAPI.updateTrack(editId, data); toast.success('Morceau mis à jour ✅'); }
      setModal(null); fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await musicAPI.deleteTrack(id); toast.success('Morceau supprimé 🗑️'); setDeleteModal(null); fetchData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  return (
    <div className="admin-music-page">
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          <div className="admin-search-box"><i className="fas fa-search"></i>
            <input type="text" placeholder="Rechercher un morceau..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
        </div>
        <div className="admin-toolbar-right">
          <Button variant="primary" onClick={openCreate}><i className="fas fa-plus"></i> Nouveau Morceau</Button>
        </div>
      </div>

      {loading ? (
        <div className="admin-loading"><div className="spinner-lg"></div><p>Chargement...</p></div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Titre</th>
                <th>Artiste</th>
                <th>Album</th>
                <th>Genre</th>
                <th>Durée</th>
                <th>Prix</th>
                <th>Écoutes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tracks.length === 0 ? (
                <tr><td colSpan="9" className="admin-table-empty"><i className="fas fa-music"></i><p>Aucun morceau</p></td></tr>
              ) : tracks.map((track, idx) => (
                <tr key={track.idMorceau}>
                  <td className="admin-td-id">{(page - 1) * 20 + idx + 1}</td>
                  <td>
                    <div className="admin-track-cell">
                      <div className="admin-track-artwork">
                        {track.albumPochette ? <img src={track.albumPochette} alt="" /> : <i className="fas fa-music"></i>}
                      </div>
                      <span className="admin-track-name">{track.titre}</span>
                    </div>
                  </td>
                  <td>{track.artisteNom}</td>
                  <td>{track.albumTitre || '—'}</td>
                  <td>{track.genreNom ? <span className="genre-tag" style={{ borderColor: track.genreCouleur, color: track.genreCouleur }}>{track.genreNom}</span> : '—'}</td>
                  <td>{formatDuration(track.duree)}</td>
                  <td>{track.prix > 0 ? `${track.prix}€` : <span style={{color: 'var(--success)'}}>Gratuit</span>}</td>
                  <td><span className="admin-play-count"><i className="fas fa-headphones"></i> {track.nombreEcoutes}</span></td>
                  <td>
                    <div className="admin-actions">
                      <button className="admin-action-btn admin-action-edit" onClick={() => openEdit(track)}><i className="fas fa-pen"></i></button>
                      <button className="admin-action-btn admin-action-delete" onClick={() => setDeleteModal(track)}><i className="fas fa-trash-alt"></i></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="admin-pagination">
          <button className="admin-page-btn" disabled={page <= 1} onClick={() => setPage(p => p - 1)}><i className="fas fa-chevron-left"></i></button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i + 1} className={`admin-page-btn ${page === i + 1 ? 'active' : ''}`} onClick={() => setPage(i + 1)}>{i + 1}</button>
          ))}
          <button className="admin-page-btn" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}><i className="fas fa-chevron-right"></i></button>
        </div>
      )}

      {modal && (
        <div className="admin-modal-overlay" onClick={() => setModal(null)}>
          <div className="admin-modal admin-modal-form" onClick={(e) => e.stopPropagation()}>
            <h3 className="admin-modal-title">{modal === 'create' ? 'Nouveau Morceau' : 'Modifier le Morceau'}</h3>
            <div className="admin-form-grid">
              <div className="form-group"><label>Titre *</label><input type="text" value={formData.titre} onChange={(e) => setFormData({...formData, titre: e.target.value})} /></div>
              <div className="form-group"><label>Durée (secondes)</label><input type="number" value={formData.duree} onChange={(e) => setFormData({...formData, duree: e.target.value})} /></div>
              <div className="form-group"><label>Artiste *</label>
                <select className="admin-filter-select full" value={formData.idArtiste} onChange={(e) => setFormData({...formData, idArtiste: e.target.value})}>
                  <option value="">Sélectionner</option>
                  {artists.map(a => <option key={a.idArtiste} value={a.idArtiste}>{a.nom}</option>)}
                </select></div>
              <div className="form-group"><label>Album</label>
                <select className="admin-filter-select full" value={formData.idAlbum} onChange={(e) => setFormData({...formData, idAlbum: e.target.value})}>
                  <option value="">Aucun album</option>
                  {albums.map(a => <option key={a.idAlbum} value={a.idAlbum}>{a.titre} — {a.artisteNom}</option>)}
                </select></div>
              <div className="form-group"><label>Genre</label>
                <select className="admin-filter-select full" value={formData.idGenre} onChange={(e) => setFormData({...formData, idGenre: e.target.value})}>
                  <option value="">Sélectionner</option>
                  {genres.map(g => <option key={g.idGenre} value={g.idGenre}>{g.nom}</option>)}
                </select></div>
              <div className="form-group"><label>Prix (€)</label><input type="number" step="0.01" value={formData.prix} onChange={(e) => setFormData({...formData, prix: e.target.value})} /></div>
              <div className="form-group" style={{gridColumn: '1/-1'}}><label>Fichier Audio (nom du fichier)</label><input type="text" value={formData.fichierAudio} onChange={(e) => setFormData({...formData, fichierAudio: e.target.value})} placeholder="morceau.mp3" /></div>
            </div>
            <div className="admin-modal-actions">
              <Button variant="ghost" onClick={() => setModal(null)}>Annuler</Button>
              <Button variant="primary" loading={saving} onClick={handleSave}>{modal === 'create' ? 'Créer' : 'Enregistrer'}</Button>
            </div>
          </div>
        </div>
      )}

      {deleteModal && (
        <div className="admin-modal-overlay" onClick={() => setDeleteModal(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-icon"><i className="fas fa-exclamation-triangle"></i></div>
            <h3 className="admin-modal-title">Supprimer "{deleteModal.titre}" ?</h3>
            <div className="admin-modal-actions">
              <Button variant="ghost" onClick={() => setDeleteModal(null)}>Annuler</Button>
              <Button variant="danger" onClick={() => handleDelete(deleteModal.idMorceau)}><i className="fas fa-trash-alt"></i> Supprimer</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTracks;
