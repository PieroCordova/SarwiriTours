import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFavoritos } from '../context/FavoritosContext';

export default function Navbar() {
  const { usuario, estaAutenticado, cerrarSesion } = useAuth();
  const { favoritoIds } = useFavoritos();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const navigate = useNavigate();

  const cerrarMenu = () => setMenuAbierto(false);

  const manejarSalir = () => {
    cerrarSesion();
    cerrarMenu();
    navigate('/');
  };

  return (
    <header className="sticky-top bg-white border-bottom shadow-sm">
      <nav className="navbar navbar-expand-lg navbar-light py-2">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center gap-2" to="/" onClick={cerrarMenu}>
            <i className="bi bi-compass-fill fs-4 text-marca"></i>
            <span>Sarwiri Tours</span>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            aria-controls="menuPrincipal"
            aria-expanded={menuAbierto}
            aria-label="Abrir menú"
            onClick={() => setMenuAbierto((prev) => !prev)}
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className={`collapse navbar-collapse ${menuAbierto ? 'show' : ''}`} id="menuPrincipal">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <NavLink className="nav-link" to="/" end onClick={cerrarMenu}>
                  Inicio
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/destinos" onClick={cerrarMenu}>
                  Destinos
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/guias" onClick={cerrarMenu}>
                  Guías
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/preguntas-frecuentes" onClick={cerrarMenu}>
                  Preguntas Frecuentes
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/contacto" onClick={cerrarMenu}>
                  Contacto
                </NavLink>
              </li>
            </ul>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <Link
                to="/favoritos"
                onClick={cerrarMenu}
                className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                title="Mis tours favoritos"
              >
                <i className="bi bi-heart-fill text-danger"></i>
                <span>Favoritos</span>
                <span className="badge text-bg-light border">{favoritoIds.length}</span>
              </Link>

              {estaAutenticado ? (
                <>
                  {usuario?.rol === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={cerrarMenu}
                      className="btn btn-sm btn-marca d-inline-flex align-items-center gap-1"
                    >
                      <i className="bi bi-shield-lock-fill"></i>
                      <span>Panel Admin</span>
                    </Link>
                  )}
                  <Link
                    to="/mi-cuenta"
                    onClick={cerrarMenu}
                    className="btn btn-sm btn-outline-marca d-inline-flex align-items-center gap-1"
                  >
                    <i className="bi bi-person-circle"></i>
                    <span>{usuario?.nombre?.split(' ')[0] || 'Mi Panel'}</span>
                  </Link>
                  <button type="button" onClick={manejarSalir} className="btn btn-sm btn-light border">
                    Salir
                  </button>
                </>
              ) : (
                <Link to="/ingresar" onClick={cerrarMenu} className="btn btn-sm btn-marca">
                  <i className="bi bi-box-arrow-in-right me-1"></i>
                  Ingresar / Registro
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
