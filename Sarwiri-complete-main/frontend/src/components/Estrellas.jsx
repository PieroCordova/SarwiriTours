export default function Estrellas({ valor = 5, totalResenas = null, tamano = 'fs-6', mostrarNumero = true }) {
  const nota = Number(valor || 0);
  const estrellas = [1, 2, 3, 4, 5];

  return (
    <span className={`d-inline-flex align-items-center gap-1 ${tamano}`}>
      <span className="text-warning" aria-label={`Calificación ${nota} de 5`}>
        {estrellas.map((n) => {
          if (nota >= n) return <i key={n} className="bi bi-star-fill"></i>;
          if (nota >= n - 0.5) return <i key={n} className="bi bi-star-half"></i>;
          return <i key={n} className="bi bi-star"></i>;
        })}
      </span>
      {mostrarNumero && (
        <span className="fw-semibold text-dark small ms-1">
          {nota > 0 ? nota.toFixed(1) : 'Nuevo'}
        </span>
      )}
      {totalResenas !== null && (
        <span className="text-muted small">({totalResenas})</span>
      )}
    </span>
  );
}
