import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import authAPI from '../api/authAPI';

const LoginPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', motDePasse: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isAuthenticated) navigate('/home');
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!formData.email.trim()) errs.email = "L'email est requis";
    if (!formData.motDePasse) errs.motDePasse = 'Le mot de passe est requis';
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const response = await authAPI.login(formData);
      if (response.data.success) {
        const { token, user } = response.data.data;
        login(token, user);
        toast.success(`Bienvenue ${user.prenom} ! 🎵`);
        navigate('/home');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Background */}
      <div className="auth-bg">
        <div className="auth-bg-orb auth-bg-orb-1"></div>
        <div className="auth-bg-orb auth-bg-orb-2"></div>
        <div className="auth-bg-orb auth-bg-orb-3"></div>
        <div className="auth-bg-grid"></div>
      </div>

      {/* Floating Particles */}
      <div className="auth-particles">
        {[...Array(6)].map((_, i) => (
          <div key={i} className={`auth-particle auth-particle-${i + 1}`}>
            <i className={`fas fa-${['music', 'headphones', 'compact-disc', 'guitar', 'drum', 'microphone-alt'][i]}`}></i>
          </div>
        ))}
      </div>

      <div className="auth-container">
        {/* Left Panel — Branding */}
        <div className="auth-branding">
          <div className="auth-branding-content">
            <div className="auth-brand-logo">
              <div className="auth-brand-icon">
                <i className="fas fa-headphones"></i>
              </div>
              <span className="auth-brand-name">Melodia</span>
            </div>
            <h1 className="auth-brand-title">Ravi de vous revoir</h1>
            <p className="auth-brand-desc">
              Connectez-vous pour retrouver vos playlists, vos artistes favoris 
              et continuer votre voyage musical.
            </p>

            <div className="auth-features">
              <div className="auth-feature">
                <div className="auth-feature-icon"><i className="fas fa-play-circle"></i></div>
                <div>
                  <h4>Reprenez où vous en étiez</h4>
                  <p>Retrouvez votre dernière écoute instantanément</p>
                </div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon"><i className="fas fa-chart-line"></i></div>
                <div>
                  <h4>Découvertes quotidiennes</h4>
                  <p>De nouveaux morceaux ajoutés chaque jour</p>
                </div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon"><i className="fas fa-shield-alt"></i></div>
                <div>
                  <h4>Connexion sécurisée</h4>
                  <p>Vos données sont protégées et chiffrées</p>
                </div>
              </div>
            </div>

            <div className="auth-brand-visual">
              <div className="auth-equalizer">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className="auth-eq-bar" style={{ animationDelay: `${i * 0.12}s` }}></div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel — Form */}
        <div className="auth-form-panel">
          <div className="auth-form-wrapper">
            {/* Mobile Logo */}
            <div className="auth-mobile-logo">
              <div className="auth-brand-icon small">
                <i className="fas fa-headphones"></i>
              </div>
              <span className="auth-brand-name small">Melodia</span>
            </div>

            <h2 className="auth-form-title">Connexion</h2>
            <p className="auth-form-subtitle">Entrez vos identifiants pour accéder à votre espace</p>

            <form className="auth-form-content" onSubmit={handleSubmit}>
              <div className="auth-input-group">
                <label htmlFor="email">
                  <i className="fas fa-envelope"></i> Adresse Email
                </label>
                <div className={`auth-input-wrapper ${errors.email ? 'error' : ''}`}>
                  <input
                    type="email" id="email" name="email"
                    value={formData.email} onChange={handleChange}
                    placeholder="vous@exemple.com"
                    autoComplete="email"
                  />
                </div>
                {errors.email && <span className="auth-input-error"><i className="fas fa-exclamation-circle"></i> {errors.email}</span>}
              </div>

              <div className="auth-input-group">
                <label htmlFor="motDePasse">
                  <i className="fas fa-lock"></i> Mot de passe
                </label>
                <div className={`auth-input-wrapper ${errors.motDePasse ? 'error' : ''}`}>
                  <input
                    type={showPassword ? 'text' : 'password'} id="motDePasse" name="motDePasse"
                    value={formData.motDePasse} onChange={handleChange}
                    placeholder="Votre mot de passe"
                    autoComplete="current-password"
                  />
                  <button type="button" className="auth-input-toggle" onClick={() => setShowPassword(!showPassword)}>
                    <i className={`fas fa-eye${showPassword ? '-slash' : ''}`}></i>
                  </button>
                </div>
                {errors.motDePasse && <span className="auth-input-error"><i className="fas fa-exclamation-circle"></i> {errors.motDePasse}</span>}
              </div>

              <button type="submit" className="auth-btn auth-btn-primary" disabled={loading}>
                {loading ? (
                  <><span className="auth-spinner"></span> Connexion...</>
                ) : (
                  <>Se connecter <i className="fas fa-arrow-right"></i></>
                )}
              </button>
            </form>

            <div className="auth-form-footer">
              <p>
                Pas encore de compte ?{' '}
                <Link to="/register" className="auth-link">Créer un compte</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
