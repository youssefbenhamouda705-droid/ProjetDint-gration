import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import musicAPI from '../api/musicAPI';
import toast from 'react-hot-toast';
import { usePlayer } from '../context/PlayerContext';

const formatDuration = (s) => { if (!s) return '0:00'; return `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`; };

const ArtistPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { play, currentTrack, isPlaying } = usePlayer();
  const [artist, setArtist] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArtist = async () => {
      setLoading(true);
      try {
        const res = await musicAPI.getArtist(id);
        if (res.data.success) setArtist(res.data.data);
      } catch { toast.error('Artiste non trouvé'); navigate('/catalogue'); }
      finally { setLoading(false); }
    };
    fetchArtist();
  }, [id, navigate]);

  if (loading) return <div className="page-loading"><div className="spinner-lg"></div><p>Chargement...</p></div>;
  if (!artist) return null;

  const handlePlayTrack = (track) => play(track, artist.morceaux);
  const handlePlayAll = () => { if (artist.morceaux.length > 0) play(artist.morceaux[0], artist.morceaux); };

  return (
    <div className="detail-page">
      {/* Hero Banner */}
      <div className="detail-hero">
        <div className="detail-hero-bg"></div>
        <div className="detail-hero-content">
          <div className="detail-hero-img artist-detail-img">
            {artist.photo ? <img src={artist.photo} alt={artist.nom} /> : <div className="detail-placeholder"><i className="fas fa-microphone-alt"></i></div>}
          </div>
          <div className="detail-hero-info">
            <span className="detail-type">Artiste</span>
            <h1 className="detail-name">{artist.nom}</h1>
            <p className="detail-meta">
              {artist.pays && <span><i className="fas fa-globe"></i> {artist.pays}</span>}
              <span><i className="fas fa-compact-disc"></i> {artist.albums?.length || 0} albums</span>
              <span><i className="fas fa-music"></i> {artist.morceaux?.length || 0} morceaux</span>
            </p>
            {artist.bio && <p className="detail-bio">{artist.bio}</p>}
            <div className="detail-actions">
              <button className="btn btn-primary" onClick={handlePlayAll}><i className="fas fa-play"></i> Tout lire</button>
              {artist.site_web && <a href={artist.site_web} target="_blank" rel="noopener noreferrer" className="btn btn-ghost"><i className="fas fa-external-link-alt"></i> Site web</a>}
            </div>
          </div>
        </div>
      </div>

      <div className="detail-content">
        {/* Morceaux populaires */}
        {artist.morceaux && artist.morceaux.length > 0 && (
          <section className="detail-section">
            <h2 className="detail-section-title"><i className="fas fa-fire"></i> Morceaux populaires</h2>
            <div className="detail-track-list">
              {artist.morceaux.slice(0, 10).map((track, idx) => (
                <div className={`track-row ${currentTrack?.idMorceau === track.idMorceau ? 'active' : ''}`} key={track.idMorceau} onClick={() => handlePlayTrack(track)}>
                  <div className="track-row-left">
                    <span className="track-row-num">{idx + 1}</span>
                    <div className="track-row-artwork">
                      {track.albumPochette ? <img src={track.albumPochette} alt="" /> : <div className="track-artwork-placeholder"><i className="fas fa-music"></i></div>}
                      <div className="track-play-overlay">
                        <i className={`fas fa-${currentTrack?.idMorceau === track.idMorceau && isPlaying ? 'pause' : 'play'}`}></i>
                      </div>
                    </div>
                    <div className="track-row-info">
                      <span className="track-row-title">{track.titre}</span>
                      <span className="track-row-artist">{track.albumTitre || ''}</span>
                    </div>
                  </div>
                  <div className="track-row-right">
                    <span className="track-row-plays"><i className="fas fa-headphones"></i> {track.nombreEcoutes}</span>
                    <span className="track-row-duration">{formatDuration(track.duree)}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Discographie */}
        {artist.albums && artist.albums.length > 0 && (
          <section className="detail-section">
            <h2 className="detail-section-title"><i className="fas fa-compact-disc"></i> Discographie</h2>
            <div className="catalogue-grid">
              {artist.albums.map(album => (
                <div className="catalogue-card" key={album.idAlbum} onClick={() => navigate(`/catalogue/albums/${album.idAlbum}`)}>
                  <div className="catalogue-card-img">
                    {album.pochette ? <img src={album.pochette} alt={album.titre} /> : <div className="catalogue-card-placeholder"><i className="fas fa-compact-disc"></i></div>}
                    <div className="catalogue-card-overlay"><i className="fas fa-play-circle"></i></div>
                  </div>
                  <div className="catalogue-card-body">
                    <h4 className="catalogue-card-title">{album.titre}</h4>
                    <div className="catalogue-card-meta">
                      {album.genreNom && <span className="genre-tag-sm" style={{ color: album.genreCouleur }}>{album.genreNom}</span>}
                      <span>{album.nbMorceaux} morceaux</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ArtistPage;
