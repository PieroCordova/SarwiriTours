import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { FavoritosProvider } from './context/FavoritosContext';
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
