import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatearFechaLegible } from '../utils/formato';
import Estrellas from './Estrellas';

export default function SeccionResenas({
  titulo = 'Calificaciones y Reseñas',
  resenas = [],
  promedio = 0,
  total = 0,
  onEnviarResena
}) {
  const { estaAutenticado } = useAuth();
  const [calificacion, setCalificacion] = useState(5);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError('');
    setExito('');

    if (comentario.trim().length < 5) {
      setError('Por favor escribe un comentario de al menos 5 caracteres.');
      return;
    }

    setEnviando(true);
    try {
      await onEnviarResena({ calificacion, comentario: comentario.trim() });
      setComentario('');
      setCalificacion(5);
      setExito('¡Gracias! Tu opinión fue publicada correctamente.');
    } catch (err) {
      setError(err.message || 'No se pudo enviar la reseña.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="card border-0 shadow-sm p-4 mt-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4 pb-3 border-bottom">
        <div>
          <h3 className="h5 fw-bold mb-1">{titulo}</h3>
          <p className="text-muted small mb-0">Opiniones reales de turistas que vivieron la experiencia</p>
        </div>
        <div className="bg-light px-3 py-2 rounded-3 d-flex align-items-center gap-2">
          <Estrellas valor={promedio} totalResenas={total} tamano="fs-5" />
          <span className="small text-muted">reseñas</span>
        </div>
      </div>

      {/* Formulario para agregar reseña */}
      <div className="bg-light rounded-3 p-3 mb-4">
        {estaAutenticado ? (
          <form onSubmit={manejarEnvio}>
            <h4 className="h6 fw-semibold mb-2">Comparte tu experiencia</h4>
            <div className="mb-2 d-flex align-items-center gap-2">
              <span className="small text-muted">Tu calificación:</span>
              <div>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className="estrella-btn text-warning"
                    aria-label={`${n} estrellas`}
                    onClick={() => setCalificacion(n)}
                  >
                    <i className={`bi ${n <= calificacion ? 'bi-star-fill' : 'bi-star'}`}></i>
                  </button>
                ))}
              </div>
              <span className="small fw-semibold">({calificacion}/5)</span>
            </div>

            <div className="mb-2">
              <textarea
                className="form-control"
                rows="3"
                placeholder="Cuéntales a otros viajeros cómo fue el recorrido, el guía y tus recomendaciones..."
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                required
              />
            </div>

            {error && <div className="alert alert-danger py-2 small mb-2">{error}</div>}
            {exito && <div className="alert alert-success py-2 small mb-2">{exito}</div>}

            <button type="submit" className="btn btn-marca btn-sm" disabled={enviando}>
              {enviando ? 'Publicando...' : 'Publicar reseña'}
            </button>
          </form>
        ) : (
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
            <span className="small text-muted">
              <i className="bi bi-chat-square-quote me-2 text-marca"></i>
              ¿Ya realizaste esta experiencia? Inicia sesión para dejar tu calificación y comentario.
            </span>
            <Link to="/ingresar" className="btn btn-sm btn-outline-marca">
              Iniciar sesión
            </Link>
          </div>
        )}
      </div>

      {/* Lista de reseñas */}
      {resenas.length === 0 ? (
        <p className="text-muted mb-0">Aún no hay reseñas registradas. ¡Sé el primero en opinar!</p>
      ) : (
        <div className="d-flex flex-column gap-3">
          {resenas.map((r) => (
            <div key={r.id} className="border rounded-3 p-3 bg-white">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <div className="fw-semibold">
                  <i className="bi bi-person-circle me-2 text-secondary"></i>
                  {r.autor_nombre}
                  {r.tour_nombre && (
                    <span className="badge text-bg-light border ms-2 fw-normal">{r.tour_nombre}</span>
                  )}
                </div>
                <span className="small text-muted">{formatearFechaLegible(r.creado_en)}</span>
              </div>
              <div className="mb-2">
                <Estrellas valor={r.calificacion} mostrarNumero={false} />
              </div>
              <p className="mb-0 small text-dark">{r.comentario}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
