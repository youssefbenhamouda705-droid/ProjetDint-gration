import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import musicAPI from '../api/musicAPI';

const HomePage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [recentTracks, setRecentTracks] = useState([]);
  const [topArtists, setTopArtists] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  const fetchData = useCallback(async () => {
    try {
      const [trackRes, artistRes, genreRes] = await Promise.all([
        musicAPI.getTracks({ limit: 6 }),
        musicAPI.getArtists({ limit: 6 }),
        musicAPI.getGenres()
      ]);
      if (trackRes.data.success) setRecentTracks(trackRes.data.data.tracks);
      if (artistRes.data.success) setTopArtists(artistRes.data.data.artists);
      if (genreRes.data.success) setGenres(genreRes.data.data.slice(0, 6));
    } catch (e) { /* silent */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleLogout = () => {
    logout();
    toast.success('Déconnexion réussie. À bientôt ! 👋');
    navigate('/login');
  };

  const formatDuration = (s) => {
    if (!s) return '0:00';
    return `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`;
  };

  return (
    <div className="home-page">
      {/* Animated Background */}
      <div className="home-bg">
        <div className="home-bg-blob home-bg-blob-1"></div>
        <div className="home-bg-blob home-bg-blob-2"></div>
        <div className="home-bg-blob home-bg-blob-3"></div>
      </div>

      {/* Navigation */}
      <nav className="home-nav">
        <div className="home-nav-inner">
          <div className="home-nav-brand" onClick={() => navigate('/home')}>
            <div className="home-nav-icon">
              <i className="fas fa-headphones"></i>
            </div>
            <span>Melodia</span>
          </div>

          <div className="home-nav-links">
            <button className="home-nav-link active" onClick={() => navigate('/home')}>
              <i className="fas fa-home"></i> <span>Accueil</span>
            </button>
            <button className="home-nav-link" onClick={() => navigate('/catalogue')}>
              <i className="fas fa-compass"></i> <span>Explorer</span>
            </button>
            {user?.role === 'admin' && (
              <button className="home-nav-link admin" onClick={() => navigate('/admin')}>
                <i className="fas fa-solar-panel"></i> <span>Admin</span>
              </button>
            )}
          </div>

          <div className="home-nav-user">
            <div className="home-nav-avatar" onClick={() => {}}>
              <span>{user?.prenom?.charAt(0).toUpperCase()}{user?.nom?.charAt(0).toUpperCase()}</span>
            </div>
            <div className="home-nav-user-info">
              <span className="home-nav-user-name">{user?.prenom}</span>
              <span className="home-nav-user-role">
                {user?.role === 'admin' ? 'Admin' : 'Membre'}
              </span>
            </div>
            <button className="home-nav-logout" onClick={handleLogout} title="Déconnexion">
              <i className="fas fa-sign-out-alt"></i>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="home-main">
        {/* Hero Section */}
        <section className="home-hero">
          <div className="home-hero-content">
            <p className="home-hero-time">
              <i className="fas fa-clock"></i> {currentTime}
            </p>
            <h1 className="home-hero-greeting">
              {getGreeting()}, <span className="home-hero-name">{user?.prenom}</span>
            </h1>
            <p className="home-hero-subtitle">
              Votre univers musical vous attend. Explorez, écoutez, vibrez.
            </p>
            <div className="home-hero-actions">
              <button className="home-hero-btn primary" onClick={() => navigate('/catalogue')}>
                <i className="fas fa-play"></i> Explorer le catalogue
              </button>
              {user?.role === 'admin' && (
                <button className="home-hero-btn secondary" onClick={() => navigate('/admin')}>
                  <i className="fas fa-chart-line"></i> Dashboard Admin
                </button>
              )}
            </div>
          </div>
          <div className="home-hero-visual">
            <div className="home-vinyl">
              <div className="home-vinyl-disc">
                <div className="home-vinyl-label">
                  <i className="fas fa-music"></i>
                </div>
                <div className="home-vinyl-groove"></div>
                <div className="home-vinyl-groove groove-2"></div>
                <div className="home-vinyl-groove groove-3"></div>
              </div>
              <div className="home-vinyl-shine"></div>
            </div>
          </div>
        </section>

        {/* Quick Stats */}
        <section className="home-quick-stats">
          <div className="home-stat-pill">
            <i className="fas fa-music"></i>
            <span>{recentTracks.length > 0 ? '18+' : '...'} Morceaux</span>
          </div>
          <div className="home-stat-pill">
            <i className="fas fa-microphone-alt"></i>
            <span>{topArtists.length > 0 ? '5' : '...'} Artistes</span>
          </div>
          <div className="home-stat-pill">
            <i className="fas fa-compact-disc"></i>
            <span>5 Albums</span>
          </div>
          <div className="home-stat-pill">
            <i className="fas fa-tags"></i>
            <span>{genres.length} Genres</span>
          </div>
        </section>

        {/* Recent Tracks */}
        {!loading && recentTracks.length > 0 && (
          <section className="home-section">
            <div className="home-section-header">
              <h2><i className="fas fa-fire"></i> Morceaux récents</h2>
              <button className="home-see-all" onClick={() => navigate('/catalogue')}>
                Voir tout <i className="fas fa-arrow-right"></i>
              </button>
            </div>
            <div className="home-tracks-grid">
              {recentTracks.map(track => (
                <div className="home-track-card" key={track.idMorceau} onClick={() => navigate('/catalogue')}>
                  <div className="home-track-artwork">
                    {track.albumPochette ? (
                      <img src={track.albumPochette} alt={track.titre} />
                    ) : (
                      <div className="home-track-artwork-placeholder">
                        <i className="fas fa-music"></i>
                      </div>
                    )}
                    <div className="home-track-play">
                      <i className="fas fa-play"></i>
                    </div>
                  </div>
                  <div className="home-track-info">
                    <h4>{track.titre}</h4>
                    <p>{track.artisteNom}</p>
                  </div>
                  <span className="home-track-duration">{formatDuration(track.duree)}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Top Artists */}
        {!loading && topArtists.length > 0 && (
          <section className="home-section">
            <div className="home-section-header">
              <h2><i className="fas fa-star"></i> Artistes à découvrir</h2>
              <button className="home-see-all" onClick={() => navigate('/catalogue')}>
                Voir tout <i className="fas fa-arrow-right"></i>
              </button>
            </div>
            <div className="home-artists-grid">
              {topArtists.map(artist => (
                <div className="home-artist-card" key={artist.idArtiste} onClick={() => navigate(`/catalogue/artists/${artist.idArtiste}`)}>
                  <div className="home-artist-avatar">
                    {artist.photo ? (
                      <img src={artist.photo} alt={artist.nom} />
                    ) : (
                      <div className="home-artist-placeholder">
                        <i className="fas fa-microphone-alt"></i>
                      </div>
                    )}
                  </div>
                  <h4>{artist.nom}</h4>
                  <p>{artist.nbAlbums} albums · {artist.nbMorceaux} morceaux</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Genre Exploration */}
        {!loading && genres.length > 0 && (
          <section className="home-section">
            <div className="home-section-header">
              <h2><i className="fas fa-palette"></i> Explorer par genre</h2>
            </div>
            <div className="home-genres-grid">
              {genres.map(genre => (
                <div className="home-genre-card" key={genre.idGenre} style={{ '--genre-color': genre.couleur }} onClick={() => navigate('/catalogue')}>
                  <i className="fas fa-music"></i>
                  <span>{genre.nom}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="home-footer">
          <p>© 2026 Melodia. Développé avec ❤️ pour la musique.</p>
        </footer>
      </main>
    </div>
  );
};

export default HomePage;
