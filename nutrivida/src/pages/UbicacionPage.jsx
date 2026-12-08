import { Link } from 'react-router-dom';
import { MapaClinica } from '../components/organisms/MapaClinica';
import { MensajeContactoForm } from '../components/organisms/MensajeContactoForm';

// Vista pública "Ubicación y contacto": mapa de la clínica en Temuco, indicaciones y formulario de contacto.
export const UbicacionPage = () => (
  <main className="py-5">
    <div className="container">
      <h1 className="fw-bold mb-2">Ubicación y contacto</h1>
      <p className="text-muted mb-4">
        Estamos en el centro de Temuco. Atendemos de lunes a viernes de 08:00 a 19:00 y los sábados de 09:00 a 14:00.
        Para pedir hora, usa <Link to="/contacto">Agendar Cita</Link>.
      </p>
      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <MapaClinica />
          <h3 className="h6 fw-bold mt-4">Indicaciones</h3>
          <ul className="small">
            <li>Presiona <strong>Cómo llegar desde mi ubicación</strong> para ver en el mapa dónde estás y a qué distancia quedas.</li>
            <li><strong>Abrir la ruta en Google Maps</strong> muestra el recorrido en auto, transporte público o a pie.</li>
            <li>Al llegar, busca la oficina 302. Si tienes dudas, llámanos al +56 45 234 5678.</li>
          </ul>
        </div>
        <div className="col-12 col-lg-5">
          <div className="card shadow-sm p-4">
            <MensajeContactoForm />
            <hr />
            <p className="small mb-1"><strong>Teléfono:</strong> +56 45 234 5678</p>
            <p className="small mb-1"><strong>WhatsApp:</strong> +56 9 4567 8901</p>
            <p className="small mb-0"><strong>Correo:</strong> contacto@nutrivida.cl</p>
          </div>
        </div>
      </div>
    </div>
  </main>
);

export default UbicacionPage;
