import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RegistroPage from './RegistroPage';
import { mockApi } from '../mockApi';

const renderRegistro = () => {
  const { container } = render(<MemoryRouter><RegistroPage /></MemoryRouter>);
  const campo = (name) => container.querySelector(`[name="${name}"]`);
  const escribir = (name, value) => fireEvent.change(campo(name), { target: { value } });
  return { campo, escribir, enviar: () => fireEvent.click(screen.getByRole('button', { name: /registr|crear/i })) };
};

const llenarValido = (escribir) => {
  escribir('nombre', 'Camila Rojas');
  escribir('rut', '12.345.678-5');
  escribir('email', 'camila.rojas@correo.cl');
  escribir('telefono', '+56912345678');
  escribir('password', 'Clave-segura-2026');
};

describe('RegistroPage', () => {
  it('valida en el navegador antes de llamar al backend', () => {
    const llamadas = mockApi({});
    const { escribir, enviar } = renderRegistro();
    escribir('nombre', 'Ana');
    escribir('rut', '12.345.678-0');
    escribir('email', 'correo-malo');
    escribir('password', 'corta');
    enviar();

    expect(screen.getByText('Ingresa tu nombre y apellido.')).toBeInTheDocument();
    expect(screen.getByText('Ingresa un RUT chileno válido.')).toBeInTheDocument();
    expect(screen.getByText('Ingresa un correo electrónico válido.')).toBeInTheDocument();
    expect(screen.getByText('La contraseña debe tener entre 8 y 72 caracteres.')).toBeInTheDocument();
    expect(llamadas).not.toHaveBeenCalled();
  });

  it('con datos válidos registra al paciente y avisa que lo lleva al login', async () => {
    const llamadas = mockApi({ 'POST /auth/register': { id: 5, rol: 'PACIENTE' } });
    const { escribir, enviar } = renderRegistro();
    llenarValido(escribir);
    enviar();

    expect(await screen.findByText(/Registro exitoso/)).toBeInTheDocument();
    expect(JSON.parse(llamadas.mock.calls[0][1].body).email).toBe('camila.rojas@correo.cl');
  });

  it('un RUT ya registrado (409) se muestra junto al campo RUT', async () => {
    mockApi({ 'POST /auth/register': { status: 409, body: { estado: 409, mensaje: 'Ya existe una cuenta con ese RUT.' } } });
    const { escribir, enviar } = renderRegistro();
    llenarValido(escribir);
    enviar();

    expect(await screen.findByText('Ya existe una cuenta con ese RUT.')).toBeInTheDocument();
  });

  it('si el backend no responde muestra el error general', async () => {
    const { escribir, enviar } = renderRegistro();
    llenarValido(escribir);
    enviar();

    expect(await screen.findByRole('alert')).toHaveTextContent(/No se pudo conectar/);
  });
});
