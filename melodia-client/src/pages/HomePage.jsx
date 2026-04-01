import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import Button from '../components/ui/Button';

const HomePage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.success('Déconnexion réussie. À bientôt ! 👋');
    navigate('/login');
  };

  const getRoleBadge = (role) => {
    if (role === 'admin') {
      return (
        <span className="badge badge-admin">
          <i className="fas fa-crown"></i> Administrateur
        </span>
      );
    }
    return (
      <span className="badge badge-user">
        <i className="fas fa-user"></i> Utilisateur
      </span>
    );
  };

  return (
    <div className="min-h-screen relative">
      <div className="cosmic-bg"></div>
      
      <div className="music-notes">
        <i className="fas fa-music note note-1"></i>
        <i className="fas fa-music note note-2"></i>
        <i className="fas fa-music note note-3"></i>
        <i className="fas fa-music note note-4"></i>
      </div>

      {/* Styled like User's Admin/Main Header */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-6 py-4" style={{ background: 'rgba(10, 10, 40, 0.6)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(108, 99, 255, 0.08)' }}>
        <div className="logo flex items-center gap-2 font-extrabold text-xl" style={{ background: 'linear-gradient(45deg, var(--accent), var(--music-pink))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          <i className="fas fa-headphones text-2xl" style={{ color: 'var(--accent)', WebkitTextFillColor: 'initial' }}></i>
          <span>Melodia</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: 'linear-gradient(45deg, var(--accent), var(--music-pink))' }}>
              {user?.prenom?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span className="text-[var(--text)] font-semibold">{user?.prenom} {user?.nom}</span>
          </div>
          <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
            <i className="fas fa-sign-out-alt"></i>
            <span className="hidden sm:inline ml-2">Déconnexion</span>
          </button>
        </div>
      </header>

      {/* Main Content mimicking Admin stats + Public card UI */}
      <main className="relative z-10 pt-28 px-4 sm:px-6 pb-12 max-w-5xl mx-auto">
        
        <div className="content-card mb-8 text-center" style={{ border: 'none', background: 'transparent' }}>
          <h1 className="text-3xl sm:text-5xl font-extrabold mb-4" style={{ background: 'linear-gradient(90deg, var(--accent), var(--music-cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Bienvenue {user?.prenom} sur Melodia 🎵
          </h1>
          <p className="text-[var(--text-secondary)] text-lg mb-6 max-w-2xl mx-auto">
            Votre plateforme musicale en ligne.
          </p>
          <div className="flex justify-center">
            {getRoleBadge(user?.role)}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {/* Card Profil */}
          <div className="stat-card">
            <h3 className="text-[var(--text)] font-bold text-lg mb-4 pb-2 border-b" style={{ borderColor: 'rgba(108, 99, 255, 0.1)' }}>Profil</h3>
            <div className="space-y-3 text-sm">
              <p className="flex justify-between text-[var(--text-secondary)]">
                <span className="font-semibold">Nom</span> <span className="text-[var(--text)]">{user?.nom}</span>
              </p>
              <p className="flex justify-between text-[var(--text-secondary)]">
                <span className="font-semibold">Prénom</span> <span className="text-[var(--text)]">{user?.prenom}</span>
              </p>
              <p className="flex justify-between text-[var(--text-secondary)]">
                <span className="font-semibold">Email</span> <span className="text-[var(--text)]">{user?.email}</span>
              </p>
            </div>
          </div>

          {/* Card Statut */}
          <div className="content-card mb-0">
            <h3 className="text-[var(--text)] font-bold text-lg mb-4 pb-2 border-b" style={{ borderColor: 'rgba(108, 99, 255, 0.1)' }}>Statut</h3>
            <div className="space-y-4">
              <span className="badge badge-success">
                <i className="fas fa-check-circle"></i> Actif & Approuvé
              </span>
              <p className="text-[var(--text-secondary)] text-sm">
                Toutes les fonctionnalités de la plateforme sont débloquées.
              </p>
            </div>
          </div>

          {/* Card Actions */}
          <div className="stat-card sm:col-span-2 lg:col-span-1">
            <h3 className="text-[var(--text)] font-bold text-lg mb-4 pb-2 border-b" style={{ borderColor: 'rgba(108, 99, 255, 0.1)' }}>Raccourcis</h3>
            <div className="flex flex-col gap-2 mt-4">
              <Button variant="primary" className="!w-full mb-2"><i className="fas fa-graduation-cap"></i> Aller aux Cours</Button>
              <Button variant="ghost" className="!w-full"><i className="fas fa-guitar"></i> Voir les Instruments</Button>
            </div>
          </div>
        </div>

        <div className="text-center text-[var(--text-secondary)] text-sm font-medium pt-8">
          &copy; 2025 Melodia. Développé avec ❤️ pour la musique.
        </div>
      </main>
    </div>
  );
};

export default HomePage;
