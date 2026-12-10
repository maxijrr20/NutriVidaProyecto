import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CLINICA, distanciaKm, urlComoLlegar } from '../../utils/ubicacion';

// Mapa interactivo (Leaflet + OpenStreetMap) con la ubicación de la clínica.
// "Cómo llegar desde mi ubicación" pide permiso al navegador, marca dónde está la persona,
// calcula la distancia y deja listo el enlace con la ruta en Google Maps.
// Los marcadores son círculos (circleMarker): no dependen de imágenes externas.
export const MapaClinica = () => {
  const contenedor = useRef(null);
  const mapa = useRef(null);
  const capaUsuario = useRef(null);
  const [origen, setOrigen] = useState(null);
  const [estado, setEstado] = useState('');

  useEffect(() => {
    if (!contenedor.current || mapa.current) return undefined;
    const m = L.map(contenedor.current, { scrollWheelZoom: false }).setView([CLINICA.lat, CLINICA.lng], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; colaboradores de OpenStreetMap',
    }).addTo(m);
    L.circleMarker([CLINICA.lat, CLINICA.lng], { radius: 10, color: '#198754', fillColor: '#198754', fillOpacity: 0.85 })
      .addTo(m)
      .bindPopup(`<strong>${CLINICA.nombre}</strong><br>${CLINICA.direccion}`)
      .openPopup();
    mapa.current = m;
    return () => {
      m.remove();
      mapa.current = null;
    };
  }, []);

  const ubicarme = () => {
    if (!navigator.geolocation) {
      setEstado('Tu navegador no permite obtener la ubicación. Usa el enlace de Google Maps.');
      return;
    }
    setEstado('Buscando tu ubicación…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const punto = { lat: coords.latitude, lng: coords.longitude };
        setOrigen(punto);
        setEstado(`Estás a ${distanciaKm(punto, CLINICA).toLocaleString('es-CL')} km de la clínica (en línea recta).`);
        const m = mapa.current;
        if (m) {
          capaUsuario.current?.remove();
          capaUsuario.current = L.layerGroup([
            L.circleMarker([punto.lat, punto.lng], { radius: 8, color: '#0d6efd', fillColor: '#0d6efd', fillOpacity: 0.85 })
              .bindPopup('Tu ubicación'),
            L.polyline([[punto.lat, punto.lng], [CLINICA.lat, CLINICA.lng]], { color: '#0d6efd', dashArray: '6 6' }),
          ]).addTo(m);
          m.fitBounds([[punto.lat, punto.lng], [CLINICA.lat, CLINICA.lng]], { padding: [30, 30] });
        }
      },
      () => setEstado('No pudimos obtener tu ubicación (permiso denegado o sin señal). Usa el enlace de Google Maps.'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <section aria-labelledby="titulo-mapa">
      <h2 id="titulo-mapa" className="h4 fw-bold">Cómo llegar</h2>
      <p className="mb-2">{CLINICA.direccion}</p>
      <div
        ref={contenedor}
        className="rounded border mb-3"
        style={{ height: 380, width: '100%' }}
        role="region"
        aria-label="Mapa con la ubicación de la clínica"
        data-testid="mapa-clinica"
      />
      <div className="d-flex flex-wrap gap-2 mb-2">
        <button type="button" className="btn btn-success" onClick={ubicarme}>
          Cómo llegar desde mi ubicación
        </button>
        <a className="btn btn-outline-success" href={urlComoLlegar(origen)} target="_blank" rel="noopener noreferrer">
          Abrir la ruta en Google Maps
        </a>
      </div>
      {estado && <p className="small mb-0" role="status">{estado}</p>}
    </section>
  );
};

export default MapaClinica;
