import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './LoginPage';
import { mockApi } from '../mockApi';
import { obtenerSesion } from '../utils/sesion';

const usuario = (rol) => ({ id: 1, rut: '12345678-5', nombre: 'Cuenta Demo', email: 'demo@correo.cl', rol, activo: true });

const renderLogin = (estado) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: '/login', state: estado }]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<p>Panel del admin</p>} />
        <Route path="/agenda" element={<p>Agenda del nutricionista</p>} />
        <Route path="/" element={<p>Inicio</p>} />
        <Route path="/solicitud-en-curso" element={<p>Mis solicitudes</p>} />
      </Routes>
    </MemoryRouter>
  );

const ingresar = (email, password) => {
  fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
};

describe('LoginPage', () => {
  it('el ADMIN entra al panel y su sesión queda guardada', async () => {
    mockApi({ 'POST /auth/login': { accessToken: 't', tokenType: 'Bearer', expiresIn: 3600, usuario: usuario('ADMIN') } });
    renderLogin();
    ingresar('demo@correo.cl', 'Clave-segura-2026');
    expect(await screen.findByText('Panel del admin')).toBeInTheDocument();
    expect(obtenerSesion().rol).toBe('ADMIN');
  });

  it('el NUTRICIONISTA entra a su agenda', async () => {
    mockApi({ 'POST /auth/login': { accessToken: 't', tokenType: 'Bearer', expiresIn: 3600, usuario: usuario('NUTRICIONISTA') } });
    renderLogin();
    ingresar('demo@correo.cl', 'Clave-segura-2026');
    expect(await screen.findByText('Agenda del nutricionista')).toBeInTheDocument();
  });

  it('vuelve a la página protegida que se intentó abrir', async () => {
    mockApi({ 'POST /auth/login': { accessToken: 't', tokenType: 'Bearer', expiresIn: 3600, usuario: usuario('PACIENTE') } });
    renderLogin({ desde: '/solicitud-en-curso' });
    expect(screen.getByText('Inicia sesión para continuar.')).toBeInTheDocument();
    ingresar('demo@correo.cl', 'Clave-segura-2026');
    expect(await screen.findByText('Mis solicitudes')).toBeInTheDocument();
  });

  it('con credenciales incorrectas muestra el mensaje del backend', async () => {
    mockApi({ 'POST /auth/login': { status: 401, body: { estado: 401, mensaje: 'Correo o contraseña incorrectos.' } } });
    renderLogin();
    ingresar('demo@correo.cl', 'mala-clave');
    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos.');
    expect(obtenerSesion()).toBeNull();
  });
});
