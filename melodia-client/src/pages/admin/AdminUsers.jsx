import { useState, useEffect, useCallback } from 'react';
import adminAPI from '../../api/adminAPI';
import toast from 'react-hot-toast';
import Button from '../../components/ui/Button';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [statutFilter, setStatutFilter] = useState('');
  const [sortBy, setSortBy] = useState('dateInscription');
  const [sortOrder, setSortOrder] = useState('DESC');
  const [deleteModal, setDeleteModal] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminAPI.getUsers({
        page,
        limit: 20,
        statut: statutFilter || undefined,
        search: search || undefined,
        sortBy,
        sortOrder
      });
      if (response.data.success) {
        setUsers(response.data.data.users);
        setTotal(response.data.data.total);
        setTotalPages(response.data.data.totalPages);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des utilisateurs');
    } finally {
      setLoading(false);
    }
  }, [page, search, statutFilter, sortBy, sortOrder]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchUsers();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleStatusChange = async (userId, newStatut) => {
    setActionLoading(userId);
    try {
      await adminAPI.updateUserStatus(userId, newStatut);
      toast.success(`Statut mis à jour : ${newStatut === 'approuve' ? 'Approuvé ✅' : 'Refusé ❌'}`);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (userId) => {
    setActionLoading(userId);
    try {
      await adminAPI.deleteUser(userId);
      toast.success('Utilisateur supprimé 🗑️');
      setDeleteModal(null);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    } finally {
      setActionLoading(null);
    }
  };

  const handleExport = async () => {
    try {
      const response = await adminAPI.exportUsers({ statut: statutFilter || undefined });
      const data = response.data.data;

      // Conversion en CSV
      const headers = ['ID', 'Nom', 'Prénom', 'Email', 'Téléphone', 'Rôle', 'Statut', 'Date inscription'];
      const csvContent = [
        headers.join(','),
        ...data.map(u => [
          u.idUtilisateur,
          `"${u.nom}"`,
          `"${u.prenom}"`,
          `"${u.email}"`,
          `"${u.telephone || ''}"`,
          u.role,
          u.statut,
          new Date(u.dateInscription).toLocaleDateString('fr-FR')
        ].join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `melodia_utilisateurs_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      toast.success('Export CSV téléchargé 📥');
    } catch (error) {
      toast.error('Erreur lors de l\'export');
    }
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(prev => prev === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(column);
      setSortOrder('ASC');
    }
    setPage(1);
  };

  const getStatusBadge = (statut) => {
    switch (statut) {
      case 'approuve': return <span className="badge badge-success"><i className="fas fa-check-circle"></i> Approuvé</span>;
      case 'en_attente': return <span className="badge badge-warning"><i className="fas fa-clock"></i> En attente</span>;
      case 'refuse': return <span className="badge badge-danger"><i className="fas fa-times-circle"></i> Refusé</span>;
      default: return <span className="badge">{statut}</span>;
    }
  };

  const getRoleBadge = (role) => {
    return role === 'admin'
      ? <span className="badge badge-admin"><i className="fas fa-crown"></i> Admin</span>
      : <span className="badge badge-user"><i className="fas fa-user"></i> User</span>;
  };

  const SortIcon = ({ column }) => {
    if (sortBy !== column) return <i className="fas fa-sort" style={{ opacity: 0.3 }}></i>;
    return <i className={`fas fa-sort-${sortOrder === 'ASC' ? 'up' : 'down'}`} style={{ color: 'var(--accent)' }}></i>;
  };

  return (
    <div className="admin-users" id="admin-users">
      {/* Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          <div className="admin-search-box">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Rechercher par nom ou email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="admin-filter-select"
            value={statutFilter}
            onChange={(e) => { setStatutFilter(e.target.value); setPage(1); }}
          >
            <option value="">Tous les statuts</option>
            <option value="en_attente">En attente</option>
            <option value="approuve">Approuvés</option>
            <option value="refuse">Refusés</option>
          </select>
        </div>
        <div className="admin-toolbar-right">
          <span className="admin-total-badge">{total} utilisateur{total > 1 ? 's' : ''}</span>
          <Button variant="ghost" onClick={handleExport}>
            <i className="fas fa-download"></i> Export CSV
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="admin-table-container">
        {loading ? (
          <div className="admin-loading">
            <div className="spinner-lg"></div>
            <p>Chargement...</p>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('idUtilisateur')} className="sortable">
                  ID <SortIcon column="idUtilisateur" />
                </th>
                <th onClick={() => handleSort('nom')} className="sortable">
                  Nom <SortIcon column="nom" />
                </th>
                <th onClick={() => handleSort('email')} className="sortable">
                  Email <SortIcon column="email" />
                </th>
                <th>Téléphone</th>
                <th>Rôle</th>
                <th onClick={() => handleSort('statut')} className="sortable">
                  Statut <SortIcon column="statut" />
                </th>
                <th onClick={() => handleSort('dateInscription')} className="sortable">
                  Inscription <SortIcon column="dateInscription" />
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="8" className="admin-table-empty">
                    <i className="fas fa-users-slash"></i>
                    <p>Aucun utilisateur trouvé</p>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.idUtilisateur}>
                    <td className="admin-td-id">#{user.idUtilisateur}</td>
                    <td>
                      <div className="admin-user-cell">
                        <div className="admin-user-cell-avatar">
                          {user.prenom?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="admin-user-cell-name">{user.prenom} {user.nom}</div>
                        </div>
                      </div>
                    </td>
                    <td className="admin-td-email">{user.email}</td>
                    <td className="admin-td-phone">{user.telephone || '—'}</td>
                    <td>{getRoleBadge(user.role)}</td>
                    <td>{getStatusBadge(user.statut)}</td>
                    <td className="admin-td-date">
                      {new Date(user.dateInscription).toLocaleDateString('fr-FR', {
                        day: '2-digit', month: '2-digit', year: 'numeric'
                      })}
                    </td>
                    <td>
                      <div className="admin-actions">
                        {user.statut !== 'approuve' && (
                          <button
                            className="admin-action-btn admin-action-approve"
                            onClick={() => handleStatusChange(user.idUtilisateur, 'approuve')}
                            disabled={actionLoading === user.idUtilisateur}
                            title="Approuver"
                          >
                            <i className="fas fa-check"></i>
                          </button>
                        )}
                        {user.statut !== 'refuse' && (
                          <button
                            className="admin-action-btn admin-action-refuse"
                            onClick={() => handleStatusChange(user.idUtilisateur, 'refuse')}
                            disabled={actionLoading === user.idUtilisateur}
                            title="Refuser"
                          >
                            <i className="fas fa-times"></i>
                          </button>
                        )}
                        {user.role !== 'admin' && (
                          <button
                            className="admin-action-btn admin-action-delete"
                            onClick={() => setDeleteModal(user)}
                            disabled={actionLoading === user.idUtilisateur}
                            title="Supprimer"
                          >
                            <i className="fas fa-trash-alt"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="admin-pagination">
          <button
            className="admin-page-btn"
            disabled={page <= 1}
            onClick={() => setPage(p => p - 1)}
          >
            <i className="fas fa-chevron-left"></i>
          </button>
          {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
            let pageNum;
            if (totalPages <= 7) {
              pageNum = i + 1;
            } else if (page <= 4) {
              pageNum = i + 1;
            } else if (page >= totalPages - 3) {
              pageNum = totalPages - 6 + i;
            } else {
              pageNum = page - 3 + i;
            }
            return (
              <button
                key={pageNum}
                className={`admin-page-btn ${page === pageNum ? 'active' : ''}`}
                onClick={() => setPage(pageNum)}
              >
                {pageNum}
              </button>
            );
          })}
          <button
            className="admin-page-btn"
            disabled={page >= totalPages}
            onClick={() => setPage(p => p + 1)}
          >
            <i className="fas fa-chevron-right"></i>
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal && (
        <div className="admin-modal-overlay" onClick={() => setDeleteModal(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-icon">
              <i className="fas fa-exclamation-triangle"></i>
            </div>
            <h3 className="admin-modal-title">Confirmer la suppression</h3>
            <p className="admin-modal-text">
              Êtes-vous sûr de vouloir supprimer <strong>{deleteModal.prenom} {deleteModal.nom}</strong> ?
              <br /><small>Cette action est un soft delete — l'utilisateur pourra être restauré.</small>
            </p>
            <div className="admin-modal-actions">
              <Button variant="ghost" onClick={() => setDeleteModal(null)}>Annuler</Button>
              <Button
                variant="danger"
                loading={actionLoading === deleteModal.idUtilisateur}
                onClick={() => handleDelete(deleteModal.idUtilisateur)}
              >
                <i className="fas fa-trash-alt"></i> Supprimer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
