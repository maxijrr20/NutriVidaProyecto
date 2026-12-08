import { useState } from 'react';

export const CORREO_CLINICA = 'contacto@nutrivida.cl';

const VACIO = { nombre: '', email: '', telefono: '', mensaje: '' };

// Reglas del formulario de contacto (función pura). Devuelve { campo: 'mensaje de error' }.
export const validarMensaje = (datos) => {
  const errores = {};
  const nombre = datos.nombre.trim();
  if (!nombre) errores.nombre = 'El nombre es obligatorio.';
  else if (nombre.length < 3) errores.nombre = 'Ingresa al menos 3 caracteres.';
  else if (!/^[\p{L}\s'.-]+$/u.test(nombre)) errores.nombre = 'El nombre solo puede tener letras y espacios.';

  if (!datos.email.trim()) errores.email = 'El correo electrónico es obligatorio.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email.trim())) errores.email = 'Ingresa un correo electrónico válido.';

  const telefono = datos.telefono.replace(/\s+/g, '');
  if (telefono && !/^(\+?56)?9\d{8}$/.test(telefono)) errores.telefono = 'Ingresa un celular chileno de 9 dígitos (+56 9...).';

  const mensaje = datos.mensaje.trim();
  if (!mensaje) errores.mensaje = 'Escribe tu mensaje.';
  else if (mensaje.length < 10) errores.mensaje = 'El mensaje debe tener al menos 10 caracteres.';
  else if (mensaje.length > 500) errores.mensaje = 'El mensaje no puede superar 500 caracteres.';
  return errores;
};

// Enlace mailto con el mensaje ya escrito para el correo de la clínica
export const armarCorreo = (datos) => {
  const cuerpo = [
    datos.mensaje.trim(),
    '',
    `Nombre: ${datos.nombre.trim()}`,
    `Correo: ${datos.email.trim()}`,
    datos.telefono.trim() ? `Teléfono: ${datos.telefono.trim()}` : null,
  ].filter((l) => l !== null).join('\n');
  return `mailto:${CORREO_CLINICA}?subject=${encodeURIComponent(`Consulta de ${datos.nombre.trim()}`)}&body=${encodeURIComponent(cuerpo)}`;
};

// Formulario de contacto validado. No hay una ruta del backend para mensajes: al enviarlo se abre
// el correo de la persona con el mensaje listo para la clínica. onEnviar permite cambiar ese paso en las pruebas.
export const MensajeContactoForm = ({ onEnviar = (url) => window.location.assign(url) }) => {
  const [datos, setDatos] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [listo, setListo] = useState(false);

  const cambiar = (e) => {
    const { name, value } = e.target;
    setDatos({ ...datos, [name]: value });
    if (errores[name]) setErrores({ ...errores, [name]: undefined });
    setListo(false);
  };

  const enviar = (e) => {
    e.preventDefault();
    const encontrados = validarMensaje(datos);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    onEnviar(armarCorreo(datos));
    setListo(true);
    setDatos(VACIO);
  };

  const campo = (name, etiqueta, props = {}) => (
    <div className="mb-3">
      <label htmlFor={`contacto-${name}`} className="form-label">{etiqueta}</label>
      <input
        id={`contacto-${name}`}
        name={name}
        className={`form-control ${errores[name] ? 'is-invalid' : ''}`}
        value={datos[name]}
        onChange={cambiar}
        aria-invalid={Boolean(errores[name])}
        {...props}
      />
      {errores[name] && <div className="invalid-feedback">{errores[name]}</div>}
    </div>
  );

  return (
    <form noValidate onSubmit={enviar} aria-labelledby="titulo-contacto">
      <h2 id="titulo-contacto" className="h4 fw-bold">Escríbenos</h2>
      {campo('nombre', 'Nombre')}
      {campo('email', 'Correo electrónico', { type: 'email' })}
      {campo('telefono', 'Teléfono (opcional)', { type: 'tel', placeholder: '+56 9 1234 5678' })}
      <div className="mb-3">
        <label htmlFor="contacto-mensaje" className="form-label">Mensaje</label>
        <textarea
          id="contacto-mensaje"
          name="mensaje"
          rows={4}
          maxLength={500}
          className={`form-control ${errores.mensaje ? 'is-invalid' : ''}`}
          value={datos.mensaje}
          onChange={cambiar}
          aria-invalid={Boolean(errores.mensaje)}
        />
        {errores.mensaje && <div className="invalid-feedback">{errores.mensaje}</div>}
        <div className="form-text">{datos.mensaje.length}/500 caracteres</div>
      </div>
      <button type="submit" className="btn btn-success">Enviar mensaje</button>
      {listo && (
        <p className="small mt-2 mb-0" role="status">
          Se abrió tu correo con el mensaje listo para {CORREO_CLINICA}. Solo falta enviarlo.
        </p>
      )}
    </form>
  );
};

export default MensajeContactoForm;
