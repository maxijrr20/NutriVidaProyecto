import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import RutaPrivada from './RutaPrivada';
import { iniciarSesionDePrueba } from '../mockApi';

const renderRuta = (roles) =>
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route path="/admin" element={<RutaPrivada roles={roles}><p>Contenido privado</p></RutaPrivada>} />
        <Route path="/login" element={<p>Pantalla de login</p>} />
        <Route path="/sin-permiso" element={<p>Pantalla 403</p>} />
      </Routes>
    </MemoryRouter>
  );

describe('RutaPrivada', () => {
  it('sin sesión manda al login', () => {
    renderRuta(['ADMIN']);
    expect(screen.getByText('Pantalla de login')).toBeInTheDocument();
  });

  it('con un rol sin permiso manda a /sin-permiso', () => {
    iniciarSesionDePrueba({ rol: 'PACIENTE' });
    renderRuta(['ADMIN']);
    expect(screen.getByText('Pantalla 403')).toBeInTheDocument();
  });

  it('con el rol correcto muestra el contenido', () => {
    iniciarSesionDePrueba({ rol: 'ADMIN' });
    renderRuta(['ADMIN']);
    expect(screen.getByText('Contenido privado')).toBeInTheDocument();
  });

  it('con el token vencido se trata como sin sesión', () => {
    iniciarSesionDePrueba({ rol: 'ADMIN', expiraEn: Date.now() - 1000 });
    renderRuta(['ADMIN']);
    expect(screen.getByText('Pantalla de login')).toBeInTheDocument();
  });
});
