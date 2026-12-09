import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Estrellas from '../components/Estrellas';
import SeccionResenas from '../components/SeccionResenas';
import TourCard from '../components/TourCard';
import { useAuth } from '../context/AuthContext';
import { crearResenaGuiaApi, obtenerGuiaApi } from '../services/api';
import { assetUrl } from '../utils/formato';

export default function GuiaDetallePage() {
  const { id } = useParams();
  const { token, usuario } = useAuth();
  const [guia, setGuia] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    setCargando(true);
    obtenerGuiaApi(id)
      .then(({ guia: data }) => setGuia(data))
      .finally(() => setCargando(false));
  }, [id]);

  const manejarEnviarResena = async ({ calificacion, comentario }) => {
    const res = await crearResenaGuiaApi(
      guia.id,
      { calificacion, comentario },
      token,
      usuario?.nombre
    );
    const nueva = res.resena;
    setGuia((prev) => {
      const lista = [nueva, ...(prev.resenas || [])];
      const promedio = Number(
        (lista.reduce((acc, r) => acc + Number(r.calificacion), 0) / lista.length).toFixed(1)
      );
      return {
        ...prev,
        resenas: lista,
        total_resenas: lista.length,
        calificacion_promedio: promedio
      };
    });
  };

  if (cargando) {
    return (
      <div className="container my-5 text-center py-5">
        <div className="spinner-border text-marca" role="status"></div>
      </div>
    );
  }

  if (!guia) {
    return (
      <div className="container my-5">
        <div className="alert alert-warning">
          Guía turístico no encontrado. <Link to="/guias">Volver al equipo de guías</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container my-4 my-md-5">
      <Link to="/guias" className="text-decoration-none text-marca fw-medium d-inline-block mb-3">
        <i className="bi bi-arrow-left me-1"></i>Todos los guías turísticos
      </Link>

      {/* Perfil del guía */}
      <div className="card border-0 shadow-sm p-4 mb-4 bg-white">
        <div className="row g-4 align-items-center">
          <div className="col-12 col-md-auto text-center">
            <img src={assetUrl(guia.foto)} alt={guia.nombre} className="guia-avatar-lg shadow-sm" />
          </div>
          <div className="col-12 col-md">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
              <h1 className="h2 fw-bold mb-0">{guia.nombre}</h1>
              <Estrellas
                valor={guia.calificacion_promedio}
                totalResenas={guia.total_resenas}
                tamano="fs-5"
              />
            </div>
            <p className="text-marca fw-semibold mb-2">{guia.titulo}</p>
            <p className="text-dark mb-3">{guia.descripcion}</p>

            <div className="row g-3">
              <div className="col-12 col-sm-4">
                <div className="small text-muted">Experiencia</div>
                <div className="fw-semibold">
                  <i className="bi bi-award-fill text-marca me-1"></i>
                  {guia.experiencia_anos} años guiando
                </div>
              </div>
              <div className="col-12 col-sm-4">
                <div className="small text-muted">Idiomas</div>
                <div className="d-flex flex-wrap gap-1 mt-1">
                  {(guia.idiomas || []).map((idi) => (
                    <span key={idi} className="badge text-bg-light border">
                      {idi}
                    </span>
                  ))}
                </div>
              </div>
              <div className="col-12 col-sm-4">
                <div className="small text-muted">Especialidades</div>
                <div className="d-flex flex-wrap gap-1 mt-1">
                  {(guia.especialidades || []).map((esp) => (
                    <span key={esp} className="badge bg-marca-suave text-marca border">
                      {esp}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tours asociados */}
      <section className="mb-4">
        <h2 className="h4 fw-bold mb-3">Tours guiados por {guia.nombre}</h2>
        {(guia.tours || []).length === 0 ? (
          <p className="text-muted">Actualmente no hay tours asignados a este guía.</p>
        ) : (
          <div className="row g-4">
            {guia.tours.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
        )}
      </section>

      {/* Reseñas y calificaciones del guía */}
      <SeccionResenas
        titulo={`Calificaciones y Opiniones sobre ${guia.nombre}`}
        resenas={guia.resenas || []}
        promedio={guia.calificacion_promedio}
        total={guia.total_resenas}
        onEnviarResena={manejarEnviarResena}
      />
    </div>
  );
}
