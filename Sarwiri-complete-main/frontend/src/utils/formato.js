// Utilidades compartidas de formato, normalización de texto y WhatsApp

export const NUMERO_WHATSAPP = '56900000000';

export function formatoPrecio(numero) {
  return '$' + Number(numero || 0).toLocaleString('es-CL');
}

export function normalizarTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function fechaHoy() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

export function formatearFechaLegible(fechaStr) {
  if (!fechaStr) return '-';
  const soloFecha = String(fechaStr).slice(0, 10);
  const [anio, mes, dia] = soloFecha.split('-');
  if (!anio || !mes || !dia) return soloFecha;
  return `${dia}/${mes}/${anio}`;
}

export function claseBadge(categoria) {
  const norm = normalizarTexto(categoria);
  if (norm === 'aventura') return 'badge-aventura';
  if (norm === 'naturaleza') return 'badge-naturaleza';
  return 'badge-cultura';
}

export function enlaceWhatsApp(mensaje = '¡Hola! Quiero información sobre los tours de Sarwiri Tours en Iquique.') {
  return `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
}

export function assetUrl(ruta) {
  if (!ruta) return '/img/iqq.jpg';
  if (ruta.startsWith('http://') || ruta.startsWith('https://') || ruta.startsWith('/')) {
    return ruta;
  }
  return '/' + ruta;
}
