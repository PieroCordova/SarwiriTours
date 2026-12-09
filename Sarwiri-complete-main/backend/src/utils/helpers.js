// src/utils/helpers.js - Utilidades compartidas del backend

/**
 * Normaliza un texto eliminando tildes/diacríticos y convirtiéndolo a minúsculas.
 */
function normalizarTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Parsea un campo JSON almacenado en TEXT de MySQL de forma segura.
 */
function parsearJsonSeguro(valor, respaldo = []) {
  if (Array.isArray(valor)) return valor;
  if (!valor || typeof valor !== 'string') return respaldo;
  try {
    const parsed = JSON.parse(valor);
    return Array.isArray(parsed) ? parsed : respaldo;
  } catch {
    return respaldo;
  }
}

/**
 * Convierte un valor (array o string) a JSON string para almacenar en MySQL.
 */
function serializarLista(valor, respaldo = []) {
  if (Array.isArray(valor)) return JSON.stringify(valor);
  if (typeof valor === 'string' && valor.trim().startsWith('[')) return valor;
  return JSON.stringify(respaldo);
}

/**
 * Formatea una fila de tour desde MySQL enriqueciendo campos JSON y calificación.
 */
function formatearTour(row) {
  return {
    ...row,
    galeria: parsearJsonSeguro(row.galeria, row.imagen ? [row.imagen] : []),
    horarios: parsearJsonSeguro(row.horarios, ['09:30 - 12:30']),
    incluye: parsearJsonSeguro(row.incluye, []),
    no_incluye: parsearJsonSeguro(row.no_incluye, []),
    recomendaciones: parsearJsonSeguro(row.recomendaciones, []),
    que_llevar: parsearJsonSeguro(row.que_llevar, []),
    calificacion_promedio: row.calificacion_promedio !== null && row.calificacion_promedio !== undefined
      ? Number(Number(row.calificacion_promedio).toFixed(1))
      : 0,
    total_resenas: Number(row.total_resenas || 0)
  };
}

module.exports = {
  normalizarTexto,
  parsearJsonSeguro,
  serializarLista,
  formatearTour
};
