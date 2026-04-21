import { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import adminAPI from '../../api/adminAPI';
import toast from 'react-hot-toast';

const COLORS = ['#ffc107', '#28a745', '#dc3545', '#6c63ff'];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const response = await adminAPI.getStats();
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    // Polling toutes les 30 secondes pour les nouvelles inscriptions
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner-lg"></div>
        <p>Chargement du dashboard...</p>
      </div>
    );
  }

  if (!stats) return null;

  const { counts, inscriptions30j, recentPending } = stats;

  const pieData = [
    { name: 'En attente', value: parseInt(counts.enAttente) || 0 },
    { name: 'Approuvés', value: parseInt(counts.approuves) || 0 },
    { name: 'Refusés', value: parseInt(counts.refuses) || 0 },
    { name: 'Admins', value: parseInt(counts.admins) || 0 },
  ].filter(d => d.value > 0);

  const lineData = inscriptions30j.map(row => ({
    date: new Date(row.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
    inscriptions: parseInt(row.count)
  }));

  const statCards = [
    { label: 'Total Utilisateurs', value: counts.total - (parseInt(counts.supprimes) || 0), icon: 'fas fa-users', color: '#6c63ff' },
    { label: 'En Attente', value: counts.enAttente, icon: 'fas fa-clock', color: '#ffc107' },
    { label: 'Approuvés', value: counts.approuves, icon: 'fas fa-check-circle', color: '#28a745' },
    { label: 'Refusés', value: counts.refuses, icon: 'fas fa-times-circle', color: '#dc3545' },
  ];

  return (
    <div className="admin-dashboard" id="admin-dashboard">
      {/* Stat Cards */}
      <div className="admin-stats-grid">
        {statCards.map((card, index) => (
          <div className="admin-stat-card" key={index}>
            <div className="admin-stat-icon" style={{ background: `${card.color}20`, color: card.color }}>
              <i className={card.icon}></i>
            </div>
            <div className="admin-stat-info">
              <span className="admin-stat-value">{card.value}</span>
              <span className="admin-stat-label">{card.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="admin-charts-grid">
        {/* Line Chart - Inscriptions 30j */}
        <div className="admin-chart-card">
          <h3 className="admin-chart-title">
            <i className="fas fa-chart-line"></i>
            Inscriptions — 30 derniers jours
          </h3>
          <div className="admin-chart-container">
            {lineData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="date" stroke="#9aa0c3" fontSize={11} />
                  <YAxis stroke="#9aa0c3" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      background: 'linear-gradient(135deg, #111129, #0a0a1a)',
                      border: '1px solid rgba(108, 99, 255, 0.2)',
                      borderRadius: '12px',
                      color: '#e6e7ff',
                      fontSize: '13px'
                    }}
                  />
                  <Line type="monotone" dataKey="inscriptions" stroke="#6c63ff" strokeWidth={3} dot={{ fill: '#ff6b9d', r: 4 }} activeDot={{ r: 6, fill: '#ff6b9d' }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="admin-chart-empty">
                <i className="fas fa-chart-bar"></i>
                <p>Aucune donnée disponible</p>
              </div>
            )}
          </div>
        </div>

        {/* Pie Chart - Répartition des statuts */}
        <div className="admin-chart-card">
          <h3 className="admin-chart-title">
            <i className="fas fa-chart-pie"></i>
            Répartition des statuts
          </h3>
          <div className="admin-chart-container">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {pieData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'linear-gradient(135deg, #111129, #0a0a1a)',
                      border: '1px solid rgba(108, 99, 255, 0.2)',
                      borderRadius: '12px',
                      color: '#e6e7ff'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="admin-chart-empty">
                <i className="fas fa-chart-pie"></i>
                <p>Aucune donnée disponible</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Pending Users */}
      {recentPending && recentPending.length > 0 && (
        <div className="admin-chart-card">
          <h3 className="admin-chart-title">
            <i className="fas fa-bell" style={{ color: '#ffc107' }}></i>
            Inscriptions en attente
          </h3>
          <div className="admin-pending-list">
            {recentPending.map((user) => (
              <div className="admin-pending-item" key={user.idUtilisateur}>
                <div className="admin-pending-avatar">
                  {user.prenom?.charAt(0).toUpperCase()}
                </div>
                <div className="admin-pending-info">
                  <span className="admin-pending-name">{user.prenom} {user.nom}</span>
                  <span className="admin-pending-email">{user.email}</span>
                </div>
                <span className="admin-pending-date">
                  {new Date(user.dateInscription).toLocaleDateString('fr-FR')}
                </span>
                <span className="badge badge-warning">
                  <i className="fas fa-clock"></i> En attente
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
