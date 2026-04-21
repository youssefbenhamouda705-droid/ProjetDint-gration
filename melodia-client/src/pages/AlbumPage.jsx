import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import musicAPI from '../api/musicAPI';
import toast from 'react-hot-toast';
import { usePlayer } from '../context/PlayerContext';

const formatDuration = (s) => { if (!s) return '0:00'; return `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`; };

const AlbumPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { play, currentTrack, isPlaying } = usePlayer();
  const [album, setAlbum] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlbum = async () => {
      setLoading(true);
      try {
        const res = await musicAPI.getAlbum(id);
        if (res.data.success) setAlbum(res.data.data);
      } catch { toast.error('Album non trouvé'); navigate('/catalogue'); }
      finally { setLoading(false); }
    };
    fetchAlbum();
  }, [id, navigate]);

  if (loading) return <div className="page-loading"><div className="spinner-lg"></div><p>Chargement...</p></div>;
  if (!album) return null;

  const totalDuration = album.morceaux?.reduce((acc, m) => acc + (m.duree || 0), 0) || 0;
  const handlePlayTrack = (track) => play(track, album.morceaux);
  const handlePlayAll = () => { if (album.morceaux?.length > 0) play(album.morceaux[0], album.morceaux); };

  return (
    <div className="detail-page">
      {/* Hero Banner */}
      <div className="detail-hero album-hero">
        <div className="detail-hero-bg"></div>
        <div className="detail-hero-content">
          <div className="detail-hero-img album-detail-img">
            {album.pochette ? <img src={album.pochette} alt={album.titre} /> : <div className="detail-placeholder"><i className="fas fa-compact-disc"></i></div>}
          </div>
          <div className="detail-hero-info">
            <span className="detail-type">Album</span>
            <h1 className="detail-name">{album.titre}</h1>
            <p className="detail-meta">
              <span className="detail-artist-link" onClick={() => navigate(`/catalogue/artists/${album.idArtiste}`)}><i className="fas fa-microphone-alt"></i> {album.artisteNom}</span>
              {album.dateSortie && <span><i className="fas fa-calendar-alt"></i> {new Date(album.dateSortie).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' })}</span>}
              <span><i className="fas fa-music"></i> {album.morceaux?.length || 0} morceaux</span>
              <span><i className="fas fa-clock"></i> {formatDuration(totalDuration)}</span>
            </p>
            {album.genreNom && <span className="genre-tag" style={{ borderColor: album.genreCouleur, color: album.genreCouleur }}><i className="fas fa-tag"></i> {album.genreNom}</span>}
            {album.description && <p className="detail-bio">{album.description}</p>}
            <div className="detail-actions">
              <button className="btn btn-primary" onClick={handlePlayAll}><i className="fas fa-play"></i> Lire l'album</button>
            </div>
          </div>
        </div>
      </div>

      <div className="detail-content">
        {/* Tracklist */}
        <section className="detail-section">
          <h2 className="detail-section-title"><i className="fas fa-list-ol"></i> Tracklist</h2>
          <div className="detail-track-list">
            {album.morceaux?.length === 0 ? (
              <div className="catalogue-empty"><i className="fas fa-music"></i><p>Aucun morceau dans cet album</p></div>
            ) : album.morceaux?.map((track, idx) => (
              <div className={`track-row ${currentTrack?.idMorceau === track.idMorceau ? 'active' : ''}`} key={track.idMorceau} onClick={() => handlePlayTrack(track)}>
                <div className="track-row-left">
                  <span className="track-row-num">{idx + 1}</span>
                  <div className="track-row-info">
                    <span className="track-row-title">{track.titre}</span>
                    {track.genreNom && <span className="track-row-artist" style={{ color: track.genreCouleur }}>{track.genreNom}</span>}
                  </div>
                </div>
                <div className="track-row-right">
                  {track.prix > 0 ? <span className="track-price">{track.prix}€</span> : <span className="track-free">Gratuit</span>}
                  <span className="track-row-duration">{formatDuration(track.duree)}</span>
                  <div className="track-play-btn">
                    <i className={`fas fa-${currentTrack?.idMorceau === track.idMorceau && isPlaying ? 'pause' : 'play'}`}></i>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AlbumPage;
