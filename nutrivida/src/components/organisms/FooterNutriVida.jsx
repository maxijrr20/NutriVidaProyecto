import { Link } from 'react-router-dom';

export const FooterNutriVida = () => {
  return (
    <footer className="footer-completo">
      <div className="footer-contenido">
        <section>
          <h2>NutriVida</h2>
          <p>
            Asesoría nutricional personalizada para acompañarte
            en el cuidado de tu alimentación.
          </p>
        </section>

        <section>
          <h3>Contacto</h3>
          <p>Teléfono: +56 45 234 5678</p>
          <p>WhatsApp: +56 9 4567 8901</p>
          <p>Email: contacto@nutrivida.cl</p>
          <p>Lunes a viernes 08:00 a 19:00 | Sábados 09:00 a 14:00</p>
        </section>

        <section>
          <h3>Ubicación</h3>
          <p>Av. Alemania 0450, Of. 302 - Temuco, Región de La Araucanía</p>
          <p><Link to="/ubicacion">Ver mapa y cómo llegar</Link></p>
        </section>
      </div>

      <p className="footer-copy">
        &copy; 2026 Clínica Nutricional NutriVida. Todos los derechos reservados.
      </p>
    </footer>
  );
};