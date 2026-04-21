import { useEffect, useRef, useState } from 'react';
import { usePlayer } from '../context/PlayerContext';

/**
 * @description Barre de lecture audio persistante en bas de toutes les pages.
 * Contrôles: play/pause, précédent/suivant, barre de progression, volume, repeat, shuffle.
 */
const PlayerBar = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    repeatMode,
    shuffle,
    togglePlay,
    next,
    previous,
    seekTo,
    setVolumeLevel,
    toggleMute,
    toggleRepeat,
    toggleShuffle,
    setCurrentTime,
    setDuration,
    setIsPlaying,
    audioRef
  } = usePlayer();

  const progressRef = useRef(null);
  const volumeRef = useRef(null);
  const [showVolume, setShowVolume] = useState(false);

  // Gestion de l'Audio HTML5
  useEffect(() => {
    const audio = audioRef.current;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play();
      } else {
        next();
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [repeatMode, next, setCurrentTime, setDuration, audioRef]);

  // Charger et lire le morceau
  useEffect(() => {
    const audio = audioRef.current;
    if (currentTrack) {
      // Utiliser un fichier audio de démo ou silence si pas de fichier
      const src = currentTrack.fichierAudio 
        ? `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/uploads/${currentTrack.fichierAudio}`
        : '';
      
      if (src && audio.src !== src) {
        audio.src = src;
      }

      if (isPlaying && src) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    } else {
      audio.pause();
    }
  }, [currentTrack, isPlaying, audioRef]);

  // Volume
  useEffect(() => {
    audioRef.current.volume = isMuted ? 0 : volume;
  }, [volume, isMuted, audioRef]);

  // Seek
  useEffect(() => {
    const audio = audioRef.current;
    if (Math.abs(audio.currentTime - currentTime) > 1.5) {
      audio.currentTime = currentTime;
    }
  }, [currentTime, audioRef]);

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = (e) => {
    const rect = progressRef.current.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    seekTo(percent * duration);
  };

  const handleVolumeClick = (e) => {
    const rect = volumeRef.current.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    setVolumeLevel(Math.max(0, Math.min(1, percent)));
  };

  if (!currentTrack) return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="player-bar" id="player-bar">
      {/* Barre de progression en haut */}
      <div
        ref={progressRef}
        className="player-progress-container"
        onClick={handleProgressClick}
      >
        <div className="player-progress-bar" style={{ width: `${progress}%` }} />
      </div>

      <div className="player-content">
        {/* Info morceau */}
        <div className="player-track-info">
          <div className="player-artwork">
            {currentTrack.albumPochette ? (
              <img src={currentTrack.albumPochette} alt={currentTrack.titre} />
            ) : (
              <div className="player-artwork-placeholder">
                <i className="fas fa-music"></i>
              </div>
            )}
            <div className={`player-artwork-pulse ${isPlaying ? 'active' : ''}`}></div>
          </div>
          <div className="player-text">
            <span className="player-title">{currentTrack.titre}</span>
            <span className="player-artist">{currentTrack.artisteNom}</span>
          </div>
        </div>

        {/* Contrôles centraux */}
        <div className="player-controls">
          <button
            className={`player-ctrl-btn player-ctrl-sm ${shuffle ? 'active' : ''}`}
            onClick={toggleShuffle}
            title="Aléatoire"
          >
            <i className="fas fa-random"></i>
          </button>

          <button className="player-ctrl-btn player-ctrl-sm" onClick={previous} title="Précédent">
            <i className="fas fa-step-backward"></i>
          </button>

          <button className="player-ctrl-btn player-ctrl-play" onClick={togglePlay} title={isPlaying ? 'Pause' : 'Lecture'}>
            <i className={`fas fa-${isPlaying ? 'pause' : 'play'}`}></i>
          </button>

          <button className="player-ctrl-btn player-ctrl-sm" onClick={next} title="Suivant">
            <i className="fas fa-step-forward"></i>
          </button>

          <button
            className={`player-ctrl-btn player-ctrl-sm ${repeatMode !== 'none' ? 'active' : ''}`}
            onClick={toggleRepeat}
            title={`Répéter: ${repeatMode}`}
          >
            <i className={`fas fa-${repeatMode === 'one' ? 'redo-alt' : 'redo'}`}></i>
            {repeatMode === 'one' && <span className="repeat-one-badge">1</span>}
          </button>
        </div>

        {/* Durée + Volume */}
        <div className="player-right">
          <span className="player-time">{formatTime(currentTime)} / {formatTime(duration || currentTrack.duree)}</span>

          <div className="player-volume-wrapper" onMouseEnter={() => setShowVolume(true)} onMouseLeave={() => setShowVolume(false)}>
            <button className="player-ctrl-btn player-ctrl-sm" onClick={toggleMute} title={isMuted ? 'Activer le son' : 'Couper le son'}>
              <i className={`fas fa-volume-${isMuted || volume === 0 ? 'mute' : volume < 0.5 ? 'down' : 'up'}`}></i>
            </button>
            {showVolume && (
              <div
                ref={volumeRef}
                className="player-volume-bar"
                onClick={handleVolumeClick}
              >
                <div className="player-volume-fill" style={{ width: `${(isMuted ? 0 : volume) * 100}%` }} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerBar;
