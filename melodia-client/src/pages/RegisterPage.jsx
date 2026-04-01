import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import authAPI from '../api/authAPI';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nom: '', prenom: '', email: '', telephone: '', motDePasse: '', confirmMotDePasse: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isAuthenticated) navigate('/home');
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (!formData.prenom.trim()) newErrors.prenom = 'Le prénom est requis';
    if (!formData.email.trim()) newErrors.email = "L'email est requis";
    if (!formData.motDePasse) newErrors.motDePasse = 'Le mot de passe est requis';
    if (formData.motDePasse.length < 6) newErrors.motDePasse = 'Le mot de passe doit contenir au moins 6 caractères';
    if (formData.motDePasse !== formData.confirmMotDePasse) newErrors.confirmMotDePasse = 'Les mots de passe ne correspondent pas';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    try {
      const { confirmMotDePasse, ...dataToSend } = formData;
      const response = await authAPI.register(dataToSend);
      if (response.data.success) {
        toast.success('Inscription réussie ! Redirection...');
        setTimeout(() => { navigate('/login'); }, 3000);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      
      {/* Exact User Background */}
      <div className="cosmic-bg"></div>
      
      {/* Exact User Music Notes */}
      <div className="music-notes">
        <i className="fas fa-music note note-1"></i>
        <i className="fas fa-music note note-2"></i>
        <i className="fas fa-music note note-3"></i>
        <i className="fas fa-music note note-4"></i>
      </div>

      <div className="w-full max-w-lg z-10 relative">
        <div className="text-center mb-10 mt-4">
          <div className="flex items-center justify-center gap-2 font-extrabold text-2xl"
               style={{ background: 'linear-gradient(45deg, var(--accent), var(--music-pink))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            <i className="fas fa-headphones" style={{ color: 'var(--accent)', WebkitTextFillColor: 'initial' }}></i>
            <span>Melodia</span>
          </div>
          <p className="text-[var(--text-secondary)] font-medium tracking-wide mt-2">Plateforme Musicale Premium</p>
        </div>

        {/* User Modal Card Class */}
        <div className="modal-card mx-auto">
          <h3 className="modal-title">Inscription</h3>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
              <Input label="Nom" type="text" name="nom" value={formData.nom} onChange={handleChange} required error={errors.nom} />
              <Input label="Prénom" type="text" name="prenom" value={formData.prenom} onChange={handleChange} required error={errors.prenom} />
            </div>

            <Input label="Email" type="email" name="email" value={formData.email} onChange={handleChange} required error={errors.email} />
            <Input label="Téléphone (optionnel)" type="tel" name="telephone" value={formData.telephone} onChange={handleChange} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
              <Input label="Mot d'accès" type="password" name="motDePasse" value={formData.motDePasse} onChange={handleChange} required error={errors.motDePasse} />
              <Input label="Confirmer" type="password" name="confirmMotDePasse" value={formData.confirmMotDePasse} onChange={handleChange} required error={errors.confirmMotDePasse} />
            </div>

            <div className="pt-4">
              <Button type="submit" fullWidth loading={loading}>
                S'inscrire
              </Button>
            </div>
          </form>

          <div className="mt-6 text-center pt-4">
            <p className="text-[var(--text-secondary)] text-sm">
              Déjà un compte ?{' '}
              <Link to="/login" className="text-[var(--music-cyan)] font-semibold hover:text-[var(--music-pink)] transition-colors">
                Se connecter
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center mt-6 text-[var(--text-secondary)] text-sm font-medium">
          © 2025 Melodia. Développé avec ❤️ pour la musique.
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
