import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { AdminUsuarios } from './AdminUsuarios';

const usuarios = [
  { id: 1, nombre: 'Admin NutriVida', email: 'admin@nutrivida.cl', rut: '11111111-1', rol: 'ADMIN', activo: true },
  { id: 2, nombre: 'Camila Rojas', email: 'camila@correo.cl', rut: '12345678-5', rol: 'PACIENTE', activo: true },
];

const escribir = (etiqueta, valor) => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });

describe('AdminUsuarios (CRUD del panel)', () => {
  it('lista los usuarios y no deja desactivar la propia cuenta', () => {
    render(<AdminUsuarios usuarios={usuarios} idActual={1} />);
    const filaAdmin = screen.getByText('admin@nutrivida.cl').closest('tr');
    expect(within(filaAdmin).getByRole('button', { name: 'Desactivar' })).toBeDisabled();
    expect(screen.getByText('Camila Rojas')).toBeInTheDocument();
  });

  it('crea un usuario con el rol elegido', async () => {
    const onCrear = vi.fn().mockResolvedValue({});
    render(<AdminUsuarios usuarios={[]} onCrear={onCrear} />);
    escribir('Nombre completo', 'Rodrigo Sepúlveda');
    escribir('Correo electrónico', 'rodrigo@nutrivida.cl');
    escribir('RUT', '12.345.678-5');
    escribir('Rol', 'NUTRICIONISTA');
    escribir('Contraseña', 'Clave-segura-2026');
    fireEvent.click(screen.getByRole('button', { name: 'Agregar' }));

    expect(await screen.findByRole('status')).toHaveTextContent('con rol NUTRICIONISTA');
    expect(onCrear).toHaveBeenCalledWith(expect.objectContaining({ email: 'rodrigo@nutrivida.cl', rol: 'NUTRICIONISTA' }));
  });

  it('valida antes de enviar y muestra el error del backend (409)', async () => {
    const onCrear = vi.fn().mockRejectedValue(Object.assign(new Error('Ya existe una cuenta con ese correo.'), { errores: {} }));
    render(<AdminUsuarios usuarios={[]} onCrear={onCrear} />);
    fireEvent.click(screen.getByRole('button', { name: 'Agregar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Ingresa un nombre válido.');
    expect(onCrear).not.toHaveBeenCalled();

    escribir('Nombre completo', 'Camila Rojas');
    escribir('Correo electrónico', 'camila@correo.cl');
    escribir('RUT', '12.345.678-5');
    escribir('Contraseña', 'Clave-segura-2026');
    fireEvent.click(screen.getByRole('button', { name: 'Agregar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Ya existe una cuenta con ese correo.');
  });

  it('edita un usuario sin cambiar su RUT', async () => {
    const onEditar = vi.fn().mockResolvedValue({});
    render(<AdminUsuarios usuarios={usuarios} idActual={1} onEditar={onEditar} />);
    fireEvent.click(within(screen.getByText('camila@correo.cl').closest('tr')).getByRole('button', { name: 'Editar' }));

    expect(screen.getByLabelText('RUT')).toBeDisabled();
    escribir('Nombre completo', 'Camila Rojas Pérez');
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Se actualizó la cuenta de Camila Rojas Pérez.');
    expect(onEditar).toHaveBeenCalledWith(usuarios[1], expect.objectContaining({ nombre: 'Camila Rojas Pérez' }));
  });

  it('desactiva una cuenta después de confirmar', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const onDesactivar = vi.fn().mockResolvedValue(null);
    render(<AdminUsuarios usuarios={usuarios} idActual={1} onDesactivar={onDesactivar} />);
    fireEvent.click(within(screen.getByText('camila@correo.cl').closest('tr')).getByRole('button', { name: 'Desactivar' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Se desactivó la cuenta de Camila Rojas.');
    expect(onDesactivar).toHaveBeenCalledWith(usuarios[1]);
    window.confirm.mockRestore();
  });
});
