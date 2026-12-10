import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

// Leaflet dibuja con el DOM real del navegador; en las pruebas se reemplaza por funciones simuladas
const capa = () => ({ addTo: vi.fn().mockReturnThis(), bindPopup: vi.fn().mockReturnThis(), openPopup: vi.fn().mockReturnThis(), remove: vi.fn() });
const mapaFalso = { setView: vi.fn().mockReturnThis(), remove: vi.fn(), fitBounds: vi.fn() };
vi.mock('leaflet', () => ({
  default: {
    map: vi.fn(() => mapaFalso),
    tileLayer: vi.fn(() => capa()),
    circleMarker: vi.fn(() => capa()),
    polyline: vi.fn(() => capa()),
    layerGroup: vi.fn(() => capa()),
  },
}));
vi.mock('leaflet/dist/leaflet.css', () => ({}));

import L from 'leaflet';
import { MapaClinica } from './MapaClinica';
import { CLINICA } from '../../utils/ubicacion';

describe('MapaClinica (mapa interactivo con Leaflet)', () => {
  beforeEach(() => vi.clearAllMocks());

  it('crea el mapa centrado en la clínica y muestra la dirección', () => {
    render(<MapaClinica />);
    expect(L.map).toHaveBeenCalledTimes(1);
    expect(mapaFalso.setView).toHaveBeenCalledWith([CLINICA.lat, CLINICA.lng], 15);
    expect(screen.getByText(CLINICA.direccion)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Abrir la ruta en Google Maps' })).toHaveAttribute('href', expect.stringContaining('destination='));
  });

  it('con permiso de ubicación muestra la distancia y agrega el origen a la ruta', () => {
    const geolocation = {
      getCurrentPosition: vi.fn((ok) => ok({ coords: { latitude: -38.7397, longitude: -72.5984 } })),
    };
    Object.defineProperty(navigator, 'geolocation', { value: geolocation, configurable: true });
    render(<MapaClinica />);

    fireEvent.click(screen.getByRole('button', { name: 'Cómo llegar desde mi ubicación' }));

    expect(screen.getByRole('status')).toHaveTextContent(/km de la clínica/);
    expect(screen.getByRole('link', { name: 'Abrir la ruta en Google Maps' })).toHaveAttribute('href', expect.stringContaining('origin='));
    expect(mapaFalso.fitBounds).toHaveBeenCalled();
  });

  it('si la persona no da permiso, lo explica', () => {
    const geolocation = { getCurrentPosition: vi.fn((ok, error) => error({ code: 1 })) };
    Object.defineProperty(navigator, 'geolocation', { value: geolocation, configurable: true });
    render(<MapaClinica />);

    fireEvent.click(screen.getByRole('button', { name: 'Cómo llegar desde mi ubicación' }));

    expect(screen.getByRole('status')).toHaveTextContent('No pudimos obtener tu ubicación');
  });
});
