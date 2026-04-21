import { useState, useEffect } from 'react';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth';

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    toast.success('Déconnexion réussie 👋');
    navigate('/login');
  };

  const menuItems = [
    { path: '/admin', icon: 'fas fa-chart-line', label: 'Dashboard', exact: true },
    { path: '/admin/users', icon: 'fas fa-users', label: 'Utilisateurs' },
    { path: '/admin/artists', icon: 'fas fa-microphone-alt', label: 'Artistes' },
    { path: '/admin/albums', icon: 'fas fa-compact-disc', label: 'Albums' },
    { path: '/admin/tracks', icon: 'fas fa-music', label: 'Morceaux' },
  ];

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path;
    return location.pathname.startsWith(item.path);
  };

  return (
    <div className="admin-container">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="admin-sidebar-header">
          <div className="admin-logo" onClick={() => navigate('/home')}>
            <i className="fas fa-headphones"></i>
            {sidebarOpen && <span>Melodia</span>}
          </div>
          <button className="admin-sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <i className={`fas fa-${sidebarOpen ? 'angle-left' : 'angle-right'}`}></i>
          </button>
        </div>

        <nav className="admin-nav">
          {menuItems.map((item) => (
            <button
              key={item.path}
              className={`admin-nav-item ${isActive(item) ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <i className={item.icon}></i>
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <button className="admin-nav-item" onClick={() => navigate('/home')}>
            <i className="fas fa-home"></i>
            {sidebarOpen && <span>Retour au site</span>}
          </button>
          <button className="admin-nav-item admin-nav-logout" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i>
            {sidebarOpen && <span>Déconnexion</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`admin-main ${sidebarOpen ? '' : 'expanded'}`}>
        <header className="admin-header">
          <div className="admin-header-left">
            <h2 className="admin-page-title">
              {menuItems.find(item => isActive(item))?.label || 'Administration'}
            </h2>
          </div>
          <div className="admin-header-right">
            <div className="admin-user-info">
              <div className="admin-avatar">
                {user?.prenom?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="admin-user-text">
                <span className="admin-user-name">{user?.prenom} {user?.nom}</span>
                <span className="admin-user-role">Administrateur</span>
              </div>
            </div>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
