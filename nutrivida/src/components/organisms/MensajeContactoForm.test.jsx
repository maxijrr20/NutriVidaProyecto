import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MensajeContactoForm, validarMensaje } from './MensajeContactoForm';

const escribir = (etiqueta, valor) => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });

describe('MensajeContactoForm (formulario de contacto validado)', () => {
  it('con el formulario vacío muestra los errores y no envía', () => {
    const onEnviar = vi.fn();
    render(<MensajeContactoForm onEnviar={onEnviar} />);

    fireEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('El correo electrónico es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('Escribe tu mensaje.')).toBeInTheDocument();
    expect(onEnviar).not.toHaveBeenCalled();
  });

  it('con datos válidos abre el correo con el mensaje listo para la clínica', () => {
    const onEnviar = vi.fn();
    render(<MensajeContactoForm onEnviar={onEnviar} />);

    escribir('Nombre', 'Camila Rojas');
    escribir('Correo electrónico', 'camila.rojas@correo.cl');
    escribir('Mensaje', '¿Atienden a niños de 5 años?');
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(onEnviar).toHaveBeenCalledTimes(1);
    const url = onEnviar.mock.calls[0][0];
    expect(url).toMatch(/^mailto:contacto@nutrivida\.cl\?subject=/);
    expect(decodeURIComponent(url)).toContain('Correo: camila.rojas@correo.cl');
    expect(screen.getByRole('status')).toHaveTextContent('Solo falta enviarlo');
  });

  it('valida correo, teléfono chileno y largo del mensaje', () => {
    const errores = validarMensaje({ nombre: 'Ana', email: 'ana@', telefono: '12345', mensaje: 'Hola' });
    expect(errores.email).toBe('Ingresa un correo electrónico válido.');
    expect(errores.telefono).toMatch(/9 dígitos/);
    expect(errores.mensaje).toMatch(/al menos 10/);
    expect(validarMensaje({ nombre: 'Ana Pérez', email: 'ana@correo.cl', telefono: '+56 9 1234 5678', mensaje: 'Quiero pedir hora.' })).toEqual({});
  });
});
