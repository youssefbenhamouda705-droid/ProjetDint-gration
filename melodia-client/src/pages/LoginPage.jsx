import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import authAPI from '../api/authAPI';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const LoginPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    motDePasse: ''
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/home');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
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
      const message = error.response?.data?.message || 'Erreur de connexion';
      toast.error(message);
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

      <div className="w-full max-w-md z-10 relative">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 font-extrabold text-2xl"
               style={{ background: 'linear-gradient(45deg, var(--accent), var(--music-pink))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            <i className="fas fa-headphones" style={{ color: 'var(--accent)', WebkitTextFillColor: 'initial' }}></i>
            <span>Melodia</span>
          </div>
          <p className="text-[var(--text-secondary)] font-medium tracking-wide mt-2">Plateforme Musicale Premium</p>
        </div>

        {/* User Modal Card Class */}
        <div className="modal-card mx-auto">
          
          <h3 className="modal-title">Connexion</h3>

          <form onSubmit={handleSubmit}>
            <Input
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="votre@email.com"
              icon="envelope"
              required
            />

            <Input
              label="Mot de passe"
              type="password"
              name="motDePasse"
              value={formData.motDePasse}
              onChange={handleChange}
              placeholder="Votre mot de passe"
              icon="lock"
              required
            />

            <div className="pt-4">
              <Button type="submit" fullWidth loading={loading}>
                Se connecter
              </Button>
            </div>
          </form>

          <div className="mt-8 text-center pt-6">
            <p className="text-[var(--text-secondary)] text-sm">
              Pas encore de compte ?{' '}
              <Link to="/register" className="text-[var(--music-cyan)] font-semibold hover:text-[var(--music-pink)] transition-colors">
                S'inscrire
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center mt-8 text-[var(--text-secondary)] text-sm font-medium">
          © 2025 Melodia. Développé avec ❤️ pour la musique.
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
