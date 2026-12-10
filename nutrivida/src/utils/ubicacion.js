// Ubicación de la clínica y cálculos para el mapa (funciones puras, fáciles de probar).
// La dirección es la que usa el sitio en el pie de página. Coordenadas de Av. Alemania según OpenStreetMap:
// revisarlas en el mapa si la clínica cambia de dirección.
export const CLINICA = {
  nombre: 'Clínica Nutricional NutriVida',
  direccion: 'Av. Alemania 0450, Of. 302 - Temuco, Región de La Araucanía',
  lat: -38.7316,
  lng: -72.6206,
};

// Distancia en línea recta entre dos puntos (fórmula de Haversine), en kilómetros con un decimal
export const distanciaKm = (a, b) => {
  const R = 6371;
  const rad = (g) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 10) / 10;
};

// Enlace de Google Maps con la ruta hasta la clínica. Sin origen, Google usa la ubicación de quien lo abre.
export const urlComoLlegar = (origen) => {
  const params = new URLSearchParams({ api: '1', destination: `${CLINICA.lat},${CLINICA.lng}` });
  if (origen) params.set('origin', `${origen.lat},${origen.lng}`);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
};
