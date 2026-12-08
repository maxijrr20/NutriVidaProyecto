import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '../test-utils';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

// El mapa (Leaflet) se simula: jsdom no dibuja mapas
vi.mock('leaflet', () => {
  const capa = () => ({ addTo: vi.fn().mockReturnThis(), bindPopup: vi.fn().mockReturnThis(), openPopup: vi.fn().mockReturnThis(), remove: vi.fn() });
  return {
    default: {
      map: vi.fn(() => ({ setView: vi.fn().mockReturnThis(), remove: vi.fn(), fitBounds: vi.fn() })),
      tileLayer: vi.fn(capa), circleMarker: vi.fn(capa), polyline: vi.fn(capa), layerGroup: vi.fn(capa),
    },
  };
});
vi.mock('leaflet/dist/leaflet.css', () => ({}));

import { MainLayout } from '../components/templates/MainLayout';
import HomePage from './HomePage';
import ServiciosPage from './ServiciosPage';
import ServiciosDestacadosPage from './ServiciosDestacadosPage';
import CategoriaDetallePage from './CategoriaDetallePage';
import NosotrosPage from './NosotrosPage';
import BlogPage from './BlogPage';
import BlogDetallePage from './BlogDetallePage';
import UbicacionPage from './UbicacionPage';
import ConfirmacionSolicitudPage from './ConfirmacionSolicitudPage';
import ResultadoPage from './ResultadoPage';
import SinPermisoPage from './SinPermisoPage';
import NoEncontradoPage from './NoEncontradoPage';
import { iniciarSesionDePrueba } from '../mockApi';
import { obtenerSesion } from '../utils/sesion';

const abrir = (entrada) =>
  render(
    <MemoryRouter initialEntries={[entrada]}>
      <MainLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/servicios" element={<ServiciosPage />} />
          <Route path="/destacados" element={<ServiciosDestacadosPage />} />
          <Route path="/categorias/:categoria" element={<CategoriaDetallePage />} />
          <Route path="/nosotros" element={<NosotrosPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:id" element={<BlogDetallePage />} />
          <Route path="/ubicacion" element={<UbicacionPage />} />
          <Route path="/confirmacion-solicitud" element={<ConfirmacionSolicitudPage />} />
          <Route path="/resultado" element={<ResultadoPage />} />
          <Route path="/sin-permiso" element={<SinPermisoPage />} />
          <Route path="/login" element={<p>Pantalla de login</p>} />
          <Route path="*" element={<NoEncontradoPage />} />
        </Routes>
      </MainLayout>
    </MemoryRouter>
  );

const solicitud = { id: 7, nombre: 'Camila Rojas', rut: '12345678-5', nutricionista: 'Nut. Carolina Fuentes M.', servicio: 'Primera consulta nutricional', fecha: '2026-12-15', hora: '10:30', precio: 35000, estado: 'Pendiente' };

describe('Páginas públicas (con el menú y el pie de página)', () => {
  it.each(['/', '/servicios', '/destacados', '/nosotros', '/blog'])('%s se muestra con su contenido', (ruta) => {
    abrir(ruta);
    expect(screen.getAllByRole('heading').length).toBeGreaterThan(1);
    expect(screen.getByRole('link', { name: 'Ubicación' })).toBeInTheDocument();
    expect(screen.getByText(/Todos los derechos reservados/)).toBeInTheDocument();
  });

  it('el detalle de una categoría muestra sus servicios del catálogo', () => {
    abrir('/categorias/Consultas');
    expect(screen.getByRole('heading', { name: 'Consultas' })).toBeInTheDocument();
    expect(screen.getByText('Primera consulta nutricional')).toBeInTheDocument();
  });

  it('el detalle de un artículo del blog muestra su título', () => {
    abrir('/blog/1');
    expect(screen.getByText('5 consejos para mejorar tus hábitos alimentarios')).toBeInTheDocument();
  });

  it('la página de ubicación muestra el mapa y el formulario de contacto', () => {
    abrir('/ubicacion');
    expect(screen.getByRole('heading', { name: 'Ubicación y contacto' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Mapa con la ubicación de la clínica' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Enviar mensaje' })).toBeInTheDocument();
  });

  it('la confirmación y el resultado muestran los datos de la solicitud', () => {
    abrir({ pathname: '/confirmacion-solicitud', state: { solicitud } });
    expect(screen.getByText('¡Solicitud Registrada!')).toBeInTheDocument();
    expect(screen.getByText(/#7/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Ver Resultado Final' }));
    expect(screen.getByText(/Solicitud Procesada con Éxito/)).toBeInTheDocument();
    expect(screen.getByText(/\$35\.000 CLP/)).toBeInTheDocument();
  });

  it('la página 403 muestra el rol y permite entrar con otra cuenta', () => {
    iniciarSesionDePrueba({ rol: 'PACIENTE', email: 'paciente@nutrivida.cl' });
    abrir('/sin-permiso');
    expect(screen.getByText(/tiene el rol PACIENTE/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar con otra cuenta' }));
    expect(obtenerSesion()).toBeNull();
    expect(screen.getByText('Pantalla de login')).toBeInTheDocument();
  });

  it('una dirección que no existe muestra la página 404', () => {
    abrir('/no-existe');
    expect(screen.getByText('La dirección que buscas no existe en NutriVida.')).toBeInTheDocument();
  });
});
