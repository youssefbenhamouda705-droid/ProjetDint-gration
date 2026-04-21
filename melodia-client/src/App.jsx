import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { PlayerProvider } from './context/PlayerContext';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import PlayerBar from './components/PlayerBar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import CataloguePage from './pages/CataloguePage';
import ArtistPage from './pages/ArtistPage';
import AlbumPage from './pages/AlbumPage';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminArtists from './pages/admin/AdminArtists';
import AdminAlbums from './pages/admin/AdminAlbums';
import AdminTracks from './pages/admin/AdminTracks';

function App() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <Router>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'linear-gradient(135deg, #111129, #0a0a1a)',
                color: '#e6e7ff',
                border: '1px solid rgba(108, 99, 255, 0.2)',
                borderRadius: '12px',
                padding: '12px 16px',
                fontSize: '14px',
                fontWeight: '600',
                boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
              },
              success: {
                iconTheme: {
                  primary: '#28a745',
                  secondary: '#e6e7ff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#dc3545',
                  secondary: '#e6e7ff',
                },
              },
            }}
          />
          <Routes>
            {/* Auth routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected routes */}
            <Route path="/home" element={<PrivateRoute><HomePage /></PrivateRoute>} />
            <Route path="/catalogue" element={<PrivateRoute><CataloguePage /></PrivateRoute>} />
            <Route path="/catalogue/artists/:id" element={<PrivateRoute><ArtistPage /></PrivateRoute>} />
            <Route path="/catalogue/albums/:id" element={<PrivateRoute><AlbumPage /></PrivateRoute>} />

            {/* Admin routes */}
            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="artists" element={<AdminArtists />} />
              <Route path="albums" element={<AdminAlbums />} />
              <Route path="tracks" element={<AdminTracks />} />
            </Route>

            {/* Redirections */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>

          {/* Lecteur audio persistant */}
          <PlayerBar />
        </Router>
      </PlayerProvider>
    </AuthProvider>
  );
}

export default App;
