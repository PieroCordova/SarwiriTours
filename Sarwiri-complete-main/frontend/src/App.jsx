import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FavoritosProvider } from './context/FavoritosContext';
import AdminPage from './pages/AdminPage';
import ConfirmacionPage from './pages/ConfirmacionPage';
import ContactoPage from './pages/ContactoPage';
import DestinosPage from './pages/DestinosPage';
import FavoritosPage from './pages/FavoritosPage';
import GuiaDetallePage from './pages/GuiaDetallePage';
import GuiasPage from './pages/GuiasPage';
import IngresarPage from './pages/IngresarPage';
import InicioPage from './pages/InicioPage';
import PanelUsuarioPage from './pages/PanelUsuarioPage';
import PreguntasFrecuentesPage from './pages/PreguntasFrecuentesPage';
import ReservaPage from './pages/ReservaPage';
import TourDetallePage from './pages/TourDetallePage';

function RutaAdmin({ children }) {
  const { usuario, estaAutenticado, cargandoSesion } = useAuth();

  if (cargandoSesion) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-marca" role="status"></div>
      </div>
    );
  }

  if (!estaAutenticado) {
    return <Navigate to="/ingresar" replace />;
  }

  if (usuario?.rol !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <FavoritosProvider>
        <BrowserRouter>
          <div className="app-layout">
            <Navbar />
            <main className="app-main">
              <Routes>
                <Route path="/" element={<InicioPage />} />
                <Route path="/tours/:id" element={<TourDetallePage />} />
                <Route path="/reservar" element={<ReservaPage />} />
                <Route path="/confirmacion" element={<ConfirmacionPage />} />
                <Route path="/destinos" element={<DestinosPage />} />
                <Route path="/guias" element={<GuiasPage />} />
                <Route path="/guias/:id" element={<GuiaDetallePage />} />
                <Route path="/favoritos" element={<FavoritosPage />} />
                <Route path="/mi-cuenta" element={<PanelUsuarioPage />} />
                <Route path="/preguntas-frecuentes" element={<PreguntasFrecuentesPage />} />
                <Route path="/contacto" element={<ContactoPage />} />
                <Route path="/ingresar" element={<IngresarPage />} />
                <Route
                  path="/admin"
                  element={
                    <RutaAdmin>
                      <AdminPage />
                    </RutaAdmin>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </FavoritosProvider>
    </AuthProvider>
  );
}
