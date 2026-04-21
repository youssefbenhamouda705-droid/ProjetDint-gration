import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import authAPI from '../api/authAPI';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [formData, setFormData] = useState({
    nom: '', prenom: '', email: '', telephone: '', motDePasse: '', confirmMotDePasse: ''
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (isAuthenticated) navigate('/home');
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleBlur = (e) => {
    setTouched(prev => ({ ...prev, [e.target.name]: true }));
  };

  // Indicateur de force du mot de passe
  const passwordStrength = useMemo(() => {
    const pw = formData.motDePasse;
    if (!pw) return { score: 0, label: '', color: '' };
    let score = 0;
    if (pw.length >= 6) score++;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    if (score <= 1) return { score: 1, label: 'Faible', color: '#dc3545' };
    if (score <= 2) return { score: 2, label: 'Moyen', color: '#ffc107' };
    if (score <= 3) return { score: 3, label: 'Bon', color: '#ff9800' };
    if (score <= 4) return { score: 4, label: 'Fort', color: '#4ecdc4' };
    return { score: 5, label: 'Excellent', color: '#28a745' };
  }, [formData.motDePasse]);

  const validateStep1 = () => {
    const errs = {};
    if (!formData.nom.trim()) errs.nom = 'Le nom est requis';
    if (!formData.prenom.trim()) errs.prenom = 'Le prénom est requis';
    if (!formData.email.trim()) errs.email = "L'email est requis";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = "Format d'email invalide";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs = {};
    if (!formData.motDePasse) errs.motDePasse = 'Le mot de passe est requis';
    else if (formData.motDePasse.length < 6) errs.motDePasse = 'Minimum 6 caractères';
    if (formData.motDePasse !== formData.confirmMotDePasse) errs.confirmMotDePasse = 'Les mots de passe ne correspondent pas';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const goToStep2 = () => {
    if (validateStep1()) setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep2()) return;
    setLoading(true);

    try {
      const { confirmMotDePasse, ...dataToSend } = formData;
      const response = await authAPI.register(dataToSend);
      if (response.data.success) {
        setStep(3);
        toast.success('Inscription réussie ! 🎉');
        setTimeout(() => navigate('/login'), 4000);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Erreur lors de l'inscription");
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

      {/* Floating Music Particles */}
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
            <h1 className="auth-brand-title">Rejoignez la communauté</h1>
            <p className="auth-brand-desc">
              Créez votre compte et plongez dans l'univers musical de Melodia. 
              Des milliers de morceaux vous attendent.
            </p>

            <div className="auth-features">
              <div className="auth-feature">
                <div className="auth-feature-icon"><i className="fas fa-infinity"></i></div>
                <div>
                  <h4>Écoute Illimitée</h4>
                  <p>Accédez à tout le catalogue sans restriction</p>
                </div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon"><i className="fas fa-bolt"></i></div>
                <div>
                  <h4>Haute Qualité</h4>
                  <p>Audio premium pour une expérience immersive</p>
                </div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon"><i className="fas fa-heart"></i></div>
                <div>
                  <h4>Playlists Personnalisées</h4>
                  <p>Créez et partagez vos collections</p>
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

            {/* Steps Indicator */}
            <div className="auth-steps">
              <div className={`auth-step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
                <div className="auth-step-circle">
                  {step > 1 ? <i className="fas fa-check"></i> : '1'}
                </div>
                <span>Identité</span>
              </div>
              <div className="auth-step-divider">
                <div className={`auth-step-line ${step >= 2 ? 'filled' : ''}`}></div>
              </div>
              <div className={`auth-step ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
                <div className="auth-step-circle">
                  {step > 2 ? <i className="fas fa-check"></i> : '2'}
                </div>
                <span>Sécurité</span>
              </div>
              <div className="auth-step-divider">
                <div className={`auth-step-line ${step >= 3 ? 'filled' : ''}`}></div>
              </div>
              <div className={`auth-step ${step >= 3 ? 'active' : ''}`}>
                <div className="auth-step-circle">
                  {step >= 3 ? <i className="fas fa-check"></i> : '3'}
                </div>
                <span>Terminé</span>
              </div>
            </div>

            <h2 className="auth-form-title">
              {step === 1 && 'Créer votre compte'}
              {step === 2 && 'Sécurisez votre compte'}
              {step === 3 && 'Bienvenue ! 🎉'}
            </h2>
            <p className="auth-form-subtitle">
              {step === 1 && 'Entrez vos informations personnelles'}
              {step === 2 && 'Choisissez un mot de passe sécurisé'}
              {step === 3 && 'Votre compte a été créé avec succès'}
            </p>

            {/* Step 1 — Identity */}
            {step === 1 && (
              <div className="auth-form-content" key="step1">
                <div className="auth-form-row">
                  <div className="auth-input-group">
                    <label htmlFor="nom">
                      <i className="fas fa-user"></i> Nom
                    </label>
                    <div className={`auth-input-wrapper ${errors.nom ? 'error' : ''} ${touched.nom && formData.nom && !errors.nom ? 'valid' : ''}`}>
                      <input
                        type="text" id="nom" name="nom"
                        value={formData.nom} onChange={handleChange} onBlur={handleBlur}
                        placeholder="Votre nom de famille"
                      />
                      {touched.nom && formData.nom && !errors.nom && (
                        <span className="auth-input-check"><i className="fas fa-check-circle"></i></span>
                      )}
                    </div>
                    {errors.nom && <span className="auth-input-error"><i className="fas fa-exclamation-circle"></i> {errors.nom}</span>}
                  </div>

                  <div className="auth-input-group">
                    <label htmlFor="prenom">
                      <i className="fas fa-user"></i> Prénom
                    </label>
                    <div className={`auth-input-wrapper ${errors.prenom ? 'error' : ''} ${touched.prenom && formData.prenom && !errors.prenom ? 'valid' : ''}`}>
                      <input
                        type="text" id="prenom" name="prenom"
                        value={formData.prenom} onChange={handleChange} onBlur={handleBlur}
                        placeholder="Votre prénom"
                      />
                      {touched.prenom && formData.prenom && !errors.prenom && (
                        <span className="auth-input-check"><i className="fas fa-check-circle"></i></span>
                      )}
                    </div>
                    {errors.prenom && <span className="auth-input-error"><i className="fas fa-exclamation-circle"></i> {errors.prenom}</span>}
                  </div>
                </div>

                <div className="auth-input-group">
                  <label htmlFor="email">
                    <i className="fas fa-envelope"></i> Adresse Email
                  </label>
                  <div className={`auth-input-wrapper ${errors.email ? 'error' : ''} ${touched.email && formData.email && !errors.email ? 'valid' : ''}`}>
                    <input
                      type="email" id="email" name="email"
                      value={formData.email} onChange={handleChange} onBlur={handleBlur}
                      placeholder="vous@exemple.com"
                    />
                    {touched.email && formData.email && !errors.email && (
                      <span className="auth-input-check"><i className="fas fa-check-circle"></i></span>
                    )}
                  </div>
                  {errors.email && <span className="auth-input-error"><i className="fas fa-exclamation-circle"></i> {errors.email}</span>}
                </div>

                <div className="auth-input-group">
                  <label htmlFor="telephone">
                    <i className="fas fa-phone"></i> Téléphone <span className="auth-optional">(optionnel)</span>
                  </label>
                  <div className="auth-input-wrapper">
                    <input
                      type="tel" id="telephone" name="telephone"
                      value={formData.telephone} onChange={handleChange}
                      placeholder="+33 6 12 34 56 78"
                    />
                  </div>
                </div>

                <button type="button" className="auth-btn auth-btn-primary" onClick={goToStep2}>
                  Continuer
                  <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            )}

            {/* Step 2 — Security */}
            {step === 2 && (
              <form className="auth-form-content" key="step2" onSubmit={handleSubmit}>
                <div className="auth-input-group">
                  <label htmlFor="motDePasse">
                    <i className="fas fa-lock"></i> Mot de passe
                  </label>
                  <div className={`auth-input-wrapper ${errors.motDePasse ? 'error' : ''}`}>
                    <input
                      type={showPassword ? 'text' : 'password'} id="motDePasse" name="motDePasse"
                      value={formData.motDePasse} onChange={handleChange} onBlur={handleBlur}
                      placeholder="Minimum 6 caractères"
                    />
                    <button type="button" className="auth-input-toggle" onClick={() => setShowPassword(!showPassword)}>
                      <i className={`fas fa-eye${showPassword ? '-slash' : ''}`}></i>
                    </button>
                  </div>
                  {errors.motDePasse && <span className="auth-input-error"><i className="fas fa-exclamation-circle"></i> {errors.motDePasse}</span>}
                  
                  {/* Password Strength Meter */}
                  {formData.motDePasse && (
                    <div className="auth-password-strength">
                      <div className="auth-strength-bars">
                        {[1, 2, 3, 4, 5].map(level => (
                          <div
                            key={level}
                            className={`auth-strength-bar ${passwordStrength.score >= level ? 'filled' : ''}`}
                            style={{ backgroundColor: passwordStrength.score >= level ? passwordStrength.color : '' }}
                          />
                        ))}
                      </div>
                      <span className="auth-strength-label" style={{ color: passwordStrength.color }}>
                        {passwordStrength.label}
                      </span>
                    </div>
                  )}
                </div>

                <div className="auth-input-group">
                  <label htmlFor="confirmMotDePasse">
                    <i className="fas fa-shield-alt"></i> Confirmer le mot de passe
                  </label>
                  <div className={`auth-input-wrapper ${errors.confirmMotDePasse ? 'error' : ''} ${formData.confirmMotDePasse && formData.motDePasse === formData.confirmMotDePasse ? 'valid' : ''}`}>
                    <input
                      type={showConfirm ? 'text' : 'password'} id="confirmMotDePasse" name="confirmMotDePasse"
                      value={formData.confirmMotDePasse} onChange={handleChange} onBlur={handleBlur}
                      placeholder="Retapez votre mot de passe"
                    />
                    <button type="button" className="auth-input-toggle" onClick={() => setShowConfirm(!showConfirm)}>
                      <i className={`fas fa-eye${showConfirm ? '-slash' : ''}`}></i>
                    </button>
                    {formData.confirmMotDePasse && formData.motDePasse === formData.confirmMotDePasse && (
                      <span className="auth-input-check"><i className="fas fa-check-circle"></i></span>
                    )}
                  </div>
                  {errors.confirmMotDePasse && <span className="auth-input-error"><i className="fas fa-exclamation-circle"></i> {errors.confirmMotDePasse}</span>}
                </div>

                <div className="auth-form-buttons">
                  <button type="button" className="auth-btn auth-btn-ghost" onClick={() => setStep(1)}>
                    <i className="fas fa-arrow-left"></i> Retour
                  </button>
                  <button type="submit" className="auth-btn auth-btn-primary" disabled={loading}>
                    {loading ? (
                      <><span className="auth-spinner"></span> Inscription...</>
                    ) : (
                      <>Créer le compte <i className="fas fa-rocket"></i></>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Step 3 — Success */}
            {step === 3 && (
              <div className="auth-form-content auth-success" key="step3">
                <div className="auth-success-icon">
                  <div className="auth-success-circle">
                    <i className="fas fa-check"></i>
                  </div>
                  <div className="auth-success-ring"></div>
                </div>
                <h3 className="auth-success-title">Compte créé avec succès !</h3>
                <p className="auth-success-text">
                  Votre inscription est en attente de validation par un administrateur.
                  Vous recevrez un email de confirmation une fois votre compte approuvé.
                </p>
                <div className="auth-success-redirect">
                  <div className="auth-redirect-bar"></div>
                  <span>Redirection vers la connexion...</span>
                </div>
                <Link to="/login" className="auth-btn auth-btn-primary">
                  <i className="fas fa-sign-in-alt"></i> Se connecter maintenant
                </Link>
              </div>
            )}

            {/* Footer */}
            <div className="auth-form-footer">
              <p>
                Déjà un compte ?{' '}
                <Link to="/login" className="auth-link">Se connecter</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
