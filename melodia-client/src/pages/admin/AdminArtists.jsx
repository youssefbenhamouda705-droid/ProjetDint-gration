import { useState, useEffect, useCallback } from 'react';
import musicAPI from '../../api/musicAPI';
import toast from 'react-hot-toast';
import Button from '../../components/ui/Button';

const AdminArtists = () => {
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // 'create' | 'edit' | null
  const [deleteModal, setDeleteModal] = useState(null);
  const [formData, setFormData] = useState({ nom: '', bio: '', pays: '', site_web: '', photo: '' });
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchArtists = useCallback(async () => {
    setLoading(true);
    try {
      const res = await musicAPI.getArtists({ page, limit: 12, search: search || undefined });
      if (res.data.success) {
        setArtists(res.data.data.artists);
        setTotalPages(res.data.data.totalPages);
      }
    } catch { toast.error('Erreur chargement artistes'); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchArtists(); }, [fetchArtists]);

  const openCreate = () => {
    setFormData({ nom: '', bio: '', pays: '', site_web: '', photo: '' });
    setEditId(null);
    setModal('create');
  };

  const openEdit = (artist) => {
    setFormData({ nom: artist.nom, bio: artist.bio || '', pays: artist.pays || '', site_web: artist.site_web || '', photo: artist.photo || '' });
    setEditId(artist.idArtiste);
    setModal('edit');
  };

  const handleSave = async () => {
    if (!formData.nom.trim()) { toast.error('Le nom est requis'); return; }
    setSaving(true);
    try {
      if (modal === 'create') {
        await musicAPI.createArtist(formData);
        toast.success('Artiste créé ✅');
      } else {
        await musicAPI.updateArtist(editId, formData);
        toast.success('Artiste mis à jour ✅');
      }
      setModal(null);
      fetchArtists();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await musicAPI.deleteArtist(id);
      toast.success('Artiste supprimé 🗑️');
      setDeleteModal(null);
      fetchArtists();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  return (
    <div className="admin-music-page">
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          <div className="admin-search-box">
            <i className="fas fa-search"></i>
            <input type="text" placeholder="Rechercher un artiste..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
        </div>
        <div className="admin-toolbar-right">
          <Button variant="primary" onClick={openCreate}><i className="fas fa-plus"></i> Nouvel Artiste</Button>
        </div>
      </div>

      {loading ? (
        <div className="admin-loading"><div className="spinner-lg"></div><p>Chargement...</p></div>
      ) : (
        <div className="admin-cards-grid">
          {artists.length === 0 ? (
            <div className="admin-empty"><i className="fas fa-microphone-alt-slash"></i><p>Aucun artiste trouvé</p></div>
          ) : artists.map(artist => (
            <div className="admin-music-card" key={artist.idArtiste}>
              <div className="admin-music-card-img">
                {artist.photo ? <img src={artist.photo} alt={artist.nom} /> : <div className="admin-music-card-placeholder"><i className="fas fa-microphone-alt"></i></div>}
              </div>
              <div className="admin-music-card-body">
                <h4 className="admin-music-card-title">{artist.nom}</h4>
                <p className="admin-music-card-sub">{artist.pays || 'Non spécifié'}</p>
                <div className="admin-music-card-stats">
                  <span><i className="fas fa-compact-disc"></i> {artist.nbAlbums} albums</span>
                  <span><i className="fas fa-music"></i> {artist.nbMorceaux} morceaux</span>
                </div>
              </div>
              <div className="admin-music-card-actions">
                <button className="admin-action-btn admin-action-edit" onClick={() => openEdit(artist)} title="Modifier"><i className="fas fa-pen"></i></button>
                <button className="admin-action-btn admin-action-delete" onClick={() => setDeleteModal(artist)} title="Supprimer"><i className="fas fa-trash-alt"></i></button>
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

      {/* Create/Edit Modal */}
      {modal && (
        <div className="admin-modal-overlay" onClick={() => setModal(null)}>
          <div className="admin-modal admin-modal-form" onClick={(e) => e.stopPropagation()}>
            <h3 className="admin-modal-title">{modal === 'create' ? 'Nouvel Artiste' : 'Modifier l\'Artiste'}</h3>
            <div className="admin-form-grid">
              <div className="form-group"><label>Nom *</label><input type="text" value={formData.nom} onChange={(e) => setFormData({...formData, nom: e.target.value})} /></div>
              <div className="form-group"><label>Pays</label><input type="text" value={formData.pays} onChange={(e) => setFormData({...formData, pays: e.target.value})} /></div>
              <div className="form-group" style={{gridColumn: '1/-1'}}><label>Biographie</label><textarea rows={3} value={formData.bio} onChange={(e) => setFormData({...formData, bio: e.target.value})} className="admin-textarea"></textarea></div>
              <div className="form-group"><label>URL Photo</label><input type="text" value={formData.photo} onChange={(e) => setFormData({...formData, photo: e.target.value})} placeholder="https://..." /></div>
              <div className="form-group"><label>Site Web</label><input type="text" value={formData.site_web} onChange={(e) => setFormData({...formData, site_web: e.target.value})} placeholder="https://..." /></div>
            </div>
            <div className="admin-modal-actions">
              <Button variant="ghost" onClick={() => setModal(null)}>Annuler</Button>
              <Button variant="primary" loading={saving} onClick={handleSave}>{modal === 'create' ? 'Créer' : 'Enregistrer'}</Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal && (
        <div className="admin-modal-overlay" onClick={() => setDeleteModal(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-icon"><i className="fas fa-exclamation-triangle"></i></div>
            <h3 className="admin-modal-title">Supprimer {deleteModal.nom} ?</h3>
            <p className="admin-modal-text">Tous les albums et morceaux associés seront également supprimés.</p>
            <div className="admin-modal-actions">
              <Button variant="ghost" onClick={() => setDeleteModal(null)}>Annuler</Button>
              <Button variant="danger" onClick={() => handleDelete(deleteModal.idArtiste)}><i className="fas fa-trash-alt"></i> Supprimer</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminArtists;
