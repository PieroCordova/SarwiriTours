import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { formatearFechaLegible, formatoPrecio } from '../utils/formato';

export default function ConfirmacionPage() {
  const reserva = useMemo(() => {
    try {
      const raw = sessionStorage.getItem('sarwiri_confirmacion');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  return (
    <div className="container my-5 text-center" style={{ maxWidth: '620px' }}>
      <div className="icono-exito shadow-sm">
        <i className="bi bi-check-lg"></i>
      </div>
      <h1 className="fw-bold mb-2">¡Reserva enviada con éxito!</h1>
      <p className="text-muted mb-4">
        La agencia se pondrá en contacto contigo por correo o WhatsApp para confirmar los últimos detalles de tu experiencia.
      </p>

      {reserva && (
        <div className="card text-start shadow-sm mb-4 border-success">
          <div className="card-header bg-success text-white fw-semibold">
            <i className="bi bi-check-circle-fill me-2"></i>
            Comprobante de Reserva #{reserva.id}
          </div>
          <div className="card-body">
            <h2 className="h5 fw-bold text-marca mb-3">{reserva.tour}</h2>
            <div className="row g-2 small">
              <div className="col-6">
                <strong>Estado:</strong>{' '}
                <span className="badge bg-warning text-dark text-capitalize">{reserva.estado}</span>
              </div>
              <div className="col-6">
                <strong>Fecha:</strong> {formatearFechaLegible(reserva.fecha)}
              </div>
              <div className="col-6">
                <strong>Horario:</strong> {reserva.horario || 'Por coordinar'}
              </div>
              <div className="col-6">
                <strong>Personas:</strong> {reserva.personas}
              </div>
              <div className="col-6">
                <strong>Contacto:</strong> {reserva.nombre}
              </div>
              <div className="col-6">
                <strong>Total:</strong>{' '}
                <span className="text-success fw-bold">{formatoPrecio(reserva.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="d-flex justify-content-center flex-wrap gap-2">
        <Link to="/mi-cuenta" className="btn btn-marca">
          Ver en mi Panel de Usuario
        </Link>
        <Link to="/" className="btn btn-outline-secondary">
          Volver al catálogo
        </Link>
      </div>
    </div>
  );
}
