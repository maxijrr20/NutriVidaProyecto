import { describe, it, expect } from 'vitest';
import { CLINICA, distanciaKm, urlComoLlegar } from './ubicacion';

describe('ubicación de la clínica', () => {
  it('la distancia a la misma ubicación es 0 y entre Temuco y Padre Las Casas es de pocos km', () => {
    expect(distanciaKm(CLINICA, CLINICA)).toBe(0);
    const d = distanciaKm(CLINICA, { lat: -38.7656, lng: -72.5953 });
    expect(d).toBeGreaterThan(2);
    expect(d).toBeLessThan(6);
  });

  it('arma el enlace de Google Maps con destino y, si se conoce, con origen', () => {
    expect(urlComoLlegar()).toBe(`https://www.google.com/maps/dir/?api=1&destination=${CLINICA.lat}%2C${CLINICA.lng}`);
    expect(urlComoLlegar({ lat: -38.7, lng: -72.6 })).toContain('origin=-38.7%2C-72.6');
  });
});
