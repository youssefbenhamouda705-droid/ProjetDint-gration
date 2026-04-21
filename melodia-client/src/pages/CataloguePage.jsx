import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import musicAPI from '../api/musicAPI';
import toast from 'react-hot-toast';
import { usePlayer } from '../context/PlayerContext';

const formatDuration = (s) => { if (!s) return '0:00'; return `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`; };

const CataloguePage = () => {
  const navigate = useNavigate();
  const { play } = usePlayer();
  const [activeTab, setActiveTab] = useState('tracks');
  const [tracks, setTracks] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [artists, setArtists] = useState([]);
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = { search: search || undefined, genreId: selectedGenre || undefined };
      const [trackRes, albumRes, artistRes, genreRes] = await Promise.all([
        musicAPI.getTracks({ ...params, limit: 50 }),
        musicAPI.getAlbums({ ...params, limit: 50 }),
        musicAPI.getArtists({ search: search || undefined, limit: 50 }),
        musicAPI.getGenres()
      ]);
      if (trackRes.data.success) setTracks(trackRes.data.data.tracks);
      if (albumRes.data.success) setAlbums(albumRes.data.data.albums);
      if (artistRes.data.success) setArtists(artistRes.data.data.artists);
      if (genreRes.data.success) setGenres(genreRes.data.data);
    } catch { toast.error('Erreur de chargement'); }
    finally { setLoading(false); }
  }, [search, selectedGenre]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handlePlayTrack = (track, index) => {
    play(track, tracks);
  };

  return (
    <div className="catalogue-page">
      {/* Hero */}
      <div className="catalogue-hero">
        <div className="catalogue-hero-content">
          <h1 className="catalogue-title">Catalogue Musical Arabe</h1>
          <p className="catalogue-subtitle">Explorez les plus belles voix arabes — Tunisie, Liban, Egypte, Irak et plus encore</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="catalogue-controls">
        <div className="catalogue-search">
          <i className="fas fa-search"></i>
          <input type="text" placeholder="Rechercher musique, artiste, album..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="catalogue-filters">
          <select className="catalogue-genre-select" value={selectedGenre} onChange={(e) => setSelectedGenre(e.target.value)}>
            <option value="">Tous les genres</option>
            {genres.map(g => <option key={g.idGenre} value={g.idGenre}>{g.nom}</option>)}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="catalogue-tabs">
        {[
          { key: 'tracks', icon: 'fas fa-music', label: 'Morceaux', count: tracks.length },
          { key: 'albums', icon: 'fas fa-compact-disc', label: 'Albums', count: albums.length },
          { key: 'artists', icon: 'fas fa-microphone-alt', label: 'Artistes', count: artists.length },
        ].map(tab => (
          <button key={tab.key} className={`catalogue-tab ${activeTab === tab.key ? 'active' : ''}`} onClick={() => setActiveTab(tab.key)}>
            <i className={tab.icon}></i> {tab.label} <span className="catalogue-tab-count">{tab.count}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="catalogue-loading"><div className="spinner-lg"></div><p>Chargement du catalogue...</p></div>
      ) : (
        <div className="catalogue-content">
          {/* TRACKS */}
          {activeTab === 'tracks' && (
            <div className="catalogue-tracks">
              {tracks.length === 0 ? (
                <div className="catalogue-empty"><i className="fas fa-music"></i><p>Aucun morceau trouvé</p></div>
              ) : tracks.map((track, index) => (
                <div className="track-row" key={track.idMorceau} onClick={() => handlePlayTrack(track, index)}>
                  <div className="track-row-left">
                    <div className="track-row-artwork">
                      {track.albumPochette ? <img src={track.albumPochette} alt="" /> : <div className="track-artwork-placeholder"><i className="fas fa-music"></i></div>}
                      <div className="track-play-overlay"><i className="fas fa-play"></i></div>
                    </div>
                    <div className="track-row-info">
                      <span className="track-row-title">{track.titre}</span>
                      <span className="track-row-artist">{track.artisteNom}</span>
                    </div>
                  </div>
                  <div className="track-row-center">
                    <span className="track-row-album">{track.albumTitre || '—'}</span>
                  </div>
                  <div className="track-row-right">
                    {track.genreNom && <span className="genre-tag-sm" style={{ color: track.genreCouleur }}>{track.genreNom}</span>}
                    <span className="track-row-duration">{formatDuration(track.duree)}</span>
                    <span className="track-row-price">{track.prix ? `${Number(track.prix).toFixed(2)} TND` : 'Gratuit'}</span>
                    <span className="track-row-plays"><i className="fas fa-headphones"></i> {track.nombreEcoutes?.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ALBUMS */}
          {activeTab === 'albums' && (
            <div className="catalogue-grid">
              {albums.length === 0 ? (
                <div className="catalogue-empty"><i className="fas fa-compact-disc"></i><p>Aucun album trouvé</p></div>
              ) : albums.map(album => (
                <div className="catalogue-card" key={album.idAlbum} onClick={() => navigate(`/catalogue/albums/${album.idAlbum}`)}>
                  <div className="catalogue-card-img">
                    {album.pochette ? <img src={album.pochette} alt={album.titre} /> : <div className="catalogue-card-placeholder"><i className="fas fa-compact-disc"></i></div>}
                    <div className="catalogue-card-overlay"><i className="fas fa-play-circle"></i></div>
                  </div>
                  <div className="catalogue-card-body">
                    <h4 className="catalogue-card-title">{album.titre}</h4>
                    <p className="catalogue-card-sub">{album.artisteNom}</p>
                    <div className="catalogue-card-meta">
                      {album.genreNom && <span className="genre-tag-sm" style={{ color: album.genreCouleur }}>{album.genreNom}</span>}
                      <span>{album.nbMorceaux} morceaux</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ARTISTS */}
          {activeTab === 'artists' && (
            <div className="catalogue-grid">
              {artists.length === 0 ? (
                <div className="catalogue-empty"><i className="fas fa-microphone-alt"></i><p>Aucun artiste trouvé</p></div>
              ) : artists.map(artist => (
                <div className="catalogue-card artist-card" key={artist.idArtiste} onClick={() => navigate(`/catalogue/artists/${artist.idArtiste}`)}>
                  <div className="catalogue-card-img artist-img">
                    {artist.photo ? <img src={artist.photo} alt={artist.nom} /> : <div className="catalogue-card-placeholder artist-placeholder"><i className="fas fa-microphone-alt"></i></div>}
                  </div>
                  <div className="catalogue-card-body">
                    <h4 className="catalogue-card-title">{artist.nom}</h4>
                    <p className="catalogue-card-sub">{artist.pays || ''}</p>
                    <div className="catalogue-card-meta">
                      <span>{artist.nbAlbums} albums</span>
                      <span>{artist.nbMorceaux} morceaux</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CataloguePage;
