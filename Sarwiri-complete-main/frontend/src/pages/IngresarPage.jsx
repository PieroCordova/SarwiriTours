import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function IngresarPage() {
  const { iniciarSesion, registrarUsuario, estaAutenticado, usuario } = useAuth();
  const navigate = useNavigate();

  const [modo, setModo] = useState('login');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  if (estaAutenticado) {
    return (
      <div className="container my-5" style={{ maxWidth: '540px' }}>
        <div className="card border-0 shadow-sm p-4 text-center bg-white">
          <i className="bi bi-check-circle-fill fs-1 text-success mb-2"></i>
          <h1 className="h4 fw-bold">Ya iniciaste sesión como {usuario?.nombre}</h1>
          <p className="text-muted small mb-3">{usuario?.correo}</p>
          <button type="button" onClick={() => navigate('/mi-cuenta')} className="btn btn-marca">
            Ir a mi Panel de Usuario
          </button>
        </div>
      </div>
    );
  }

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      if (modo === 'login') {
        await iniciarSesion(correo, contrasena);
      } else {
        await registrarUsuario(nombre, correo, contrasena);
      }
      navigate('/mi-cuenta');
    } catch (err) {
      setError(err.message || 'No se pudo completar la operación.');
    } finally {
      setCargando(false);
    }
  };

  const usarDemoVisitante = () => {
    setModo('login');
    setCorreo('visitante@correo.cl');
    setContrasena('clave123');
  };

  return (
    <div className="container my-5" style={{ maxWidth: '500px' }}>
      <div className="card border-0 shadow-sm p-4 bg-white">
        <div className="btn-group w-100 mb-4" role="group">
          <button
            type="button"
            className={`btn ${modo === 'login' ? 'btn-marca' : 'btn-outline-secondary'}`}
            onClick={() => {
              setModo('login');
              setError('');
            }}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            className={`btn ${modo === 'registro' ? 'btn-marca' : 'btn-outline-secondary'}`}
            onClick={() => {
              setModo('registro');
              setError('');
            }}
          >
            Crear Cuenta
          </button>
        </div>

        <h1 className="h4 fw-bold mb-1">
          {modo === 'login' ? 'Bienvenido a Sarwiri Tours' : 'Regístrate como viajero'}
        </h1>
        <p className="small text-muted mb-4">
          {modo === 'login'
            ? 'Accede a tu historial de reservas, favoritos y reseñas.'
            : 'Crea tu cuenta gratuita para reservar tours, guardar favoritos y opinar.'}
        </p>

        <form onSubmit={manejarSubmit}>
          {modo === 'registro' && (
            <div className="mb-3">
              <label htmlFor="auth-nombre" className="form-label">
                Nombre completo
              </label>
              <input
                type="text"
                id="auth-nombre"
                className="form-control"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
            </div>
          )}

          <div className="mb-3">
            <label htmlFor="auth-correo" className="form-label">
              Correo electrónico
            </label>
            <input
              type="email"
              id="auth-correo"
              className="form-control"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="auth-pass" className="form-label">
              Contraseña
            </label>
            <input
              type="password"
              id="auth-pass"
              className="form-control"
              minLength={4}
              required
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
            />
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <button type="submit" className="btn btn-marca w-100 mb-3" disabled={cargando}>
            {cargando
              ? 'Procesando...'
              : modo === 'login'
              ? 'Ingresar a mi cuenta'
              : 'Registrarme y entrar'}
          </button>
        </form>

        {modo === 'login' && (
          <div className="border-top pt-3 text-center">
            <p className="small text-muted mb-2">¿Quieres probar rápidamente con una cuenta demo?</p>
            <button type="button" onClick={usarDemoVisitante} className="btn btn-sm btn-outline-marca">
              Rellenar cuenta visitante (visitante@correo.cl)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
