import { useState, useEffect, useCallback } from 'react';
import musicAPI from '../../api/musicAPI';
import toast from 'react-hot-toast';
import Button from '../../components/ui/Button';

const AdminAlbums = () => {
  const [albums, setAlbums] = useState([]);
  const [artists, setArtists] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [formData, setFormData] = useState({ titre: '', dateSortie: '', pochette: '', idArtiste: '', idGenre: '', description: '' });
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [albumRes, artistRes, genreRes] = await Promise.all([
        musicAPI.getAlbums({ page, limit: 12, search: search || undefined }),
        musicAPI.getArtists({ limit: 100 }),
        musicAPI.getGenres()
      ]);
      if (albumRes.data.success) { setAlbums(albumRes.data.data.albums); setTotalPages(albumRes.data.data.totalPages); }
      if (artistRes.data.success) setArtists(artistRes.data.data.artists);
      if (genreRes.data.success) setGenres(genreRes.data.data);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => {
    setFormData({ titre: '', dateSortie: '', pochette: '', idArtiste: '', idGenre: '', description: '' });
    setEditId(null); setModal('create');
  };

  const openEdit = (album) => {
    setFormData({ titre: album.titre, dateSortie: album.dateSortie?.split('T')[0] || '', pochette: album.pochette || '', idArtiste: album.idArtiste, idGenre: album.idGenre || '', description: album.description || '' });
    setEditId(album.idAlbum); setModal('edit');
  };

  const handleSave = async () => {
    if (!formData.titre.trim() || !formData.idArtiste) { toast.error('Titre et artiste requis'); return; }
    setSaving(true);
    try {
      const data = { ...formData, idArtiste: parseInt(formData.idArtiste), idGenre: formData.idGenre ? parseInt(formData.idGenre) : null };
      if (modal === 'create') { await musicAPI.createAlbum(data); toast.success('Album créé ✅'); }
      else { await musicAPI.updateAlbum(editId, data); toast.success('Album mis à jour ✅'); }
      setModal(null); fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await musicAPI.deleteAlbum(id); toast.success('Album supprimé 🗑️'); setDeleteModal(null); fetchData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  return (
    <div className="admin-music-page">
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          <div className="admin-search-box"><i className="fas fa-search"></i>
            <input type="text" placeholder="Rechercher un album..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
        </div>
        <div className="admin-toolbar-right">
          <Button variant="primary" onClick={openCreate}><i className="fas fa-plus"></i> Nouvel Album</Button>
        </div>
      </div>

      {loading ? (
        <div className="admin-loading"><div className="spinner-lg"></div><p>Chargement...</p></div>
      ) : (
        <div className="admin-cards-grid">
          {albums.length === 0 ? (
            <div className="admin-empty"><i className="fas fa-compact-disc"></i><p>Aucun album trouvé</p></div>
          ) : albums.map(album => (
            <div className="admin-music-card" key={album.idAlbum}>
              <div className="admin-music-card-img album-cover">
                {album.pochette ? <img src={album.pochette} alt={album.titre} /> : <div className="admin-music-card-placeholder"><i className="fas fa-compact-disc"></i></div>}
              </div>
              <div className="admin-music-card-body">
                <h4 className="admin-music-card-title">{album.titre}</h4>
                <p className="admin-music-card-sub">{album.artisteNom}</p>
                <div className="admin-music-card-stats">
                  {album.genreNom && <span className="genre-tag" style={{ borderColor: album.genreCouleur, color: album.genreCouleur }}>{album.genreNom}</span>}
                  <span><i className="fas fa-music"></i> {album.nbMorceaux} morceaux</span>
                </div>
              </div>
              <div className="admin-music-card-actions">
                <button className="admin-action-btn admin-action-edit" onClick={() => openEdit(album)}><i className="fas fa-pen"></i></button>
                <button className="admin-action-btn admin-action-delete" onClick={() => setDeleteModal(album)}><i className="fas fa-trash-alt"></i></button>
              </div>
            </div>
          ))}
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
            <h3 className="admin-modal-title">{modal === 'create' ? 'Nouvel Album' : 'Modifier l\'Album'}</h3>
            <div className="admin-form-grid">
              <div className="form-group"><label>Titre *</label><input type="text" value={formData.titre} onChange={(e) => setFormData({...formData, titre: e.target.value})} /></div>
              <div className="form-group"><label>Date de sortie</label><input type="date" value={formData.dateSortie} onChange={(e) => setFormData({...formData, dateSortie: e.target.value})} /></div>
              <div className="form-group"><label>Artiste *</label>
                <select className="admin-filter-select full" value={formData.idArtiste} onChange={(e) => setFormData({...formData, idArtiste: e.target.value})}>
                  <option value="">Sélectionner un artiste</option>
                  {artists.map(a => <option key={a.idArtiste} value={a.idArtiste}>{a.nom}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Genre</label>
                <select className="admin-filter-select full" value={formData.idGenre} onChange={(e) => setFormData({...formData, idGenre: e.target.value})}>
                  <option value="">Sélectionner un genre</option>
                  {genres.map(g => <option key={g.idGenre} value={g.idGenre}>{g.nom}</option>)}
                </select>
              </div>
              <div className="form-group" style={{gridColumn: '1/-1'}}><label>Description</label><textarea rows={3} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="admin-textarea"></textarea></div>
              <div className="form-group" style={{gridColumn: '1/-1'}}><label>URL Pochette</label><input type="text" value={formData.pochette} onChange={(e) => setFormData({...formData, pochette: e.target.value})} placeholder="https://..." /></div>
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
              <Button variant="danger" onClick={() => handleDelete(deleteModal.idAlbum)}><i className="fas fa-trash-alt"></i> Supprimer</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAlbums;
