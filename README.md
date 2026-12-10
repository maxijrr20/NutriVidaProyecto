# NutriVida

## Nombre del equipo

**Grupo N°3**

## Integrantes

- Maximiliano Andrés Valenzuela Barrera - max.valenzuelab@duocuc.cl
- Genesis Cerda - gene.cerda@duocuc.cl
- Yoximar Ruiz - yox.ruiz@duocuc.cl

---

## Caso

**Clínica Nutricional NutriVida**

## Descripción del proyecto

NutriVida es una aplicación web desarrollada para una clínica nutricional fundada en 2016 en Temuco.

El proyecto busca modernizar procesos que anteriormente se realizaban de forma manual, facilitando la consulta de servicios nutricionales, el registro de pacientes, el inicio de sesión, la gestión de citas y la administración de información desde una aplicación web construida con React.

Actualmente, la aplicación permite a los visitantes conocer los servicios de la clínica, revisar categorías y profesionales, acceder a contenido informativo y registrarse como pacientes.

Los pacientes registrados pueden iniciar sesión, solicitar citas, consultar sus solicitudes, cancelar o reprogramar una atención.

El sistema también cuenta con acceso diferenciado para administradores, quienes disponen de un panel protegido para gestionar información de la aplicación.

Todos los datos (usuarios, catálogo y solicitudes de cita) se guardan en **PostgreSQL** a través de la API REST del backend.

- **Repositorio Backend:** [NutriVida Backend Service](https://github.com/maxijrr20/nutrivida-backend)
- **Swagger del backend (EC2):** http://34.224.151.181:8080/swagger-ui.html

---

## Funcionalidades principales

### Sitio público

- Página de inicio.
- Menú de navegación responsive (Bootstrap Navbar): en móvil y tableta se colapsa en un botón.
- Catálogo de servicios nutricionales con buscador por texto y filtro por categoría.
- Visualización del detalle de cada servicio.
- Servicios organizados por categorías.
- Servicios destacados.
- Sección Nosotros.
- Blog con al menos dos publicaciones y vista de detalle.
- Página **Ubicación y contacto** (`/ubicacion`): mapa interactivo con Leaflet centrado en la clínica (Av. Alemania 0450, Temuco), botón "Cómo llegar desde mi ubicación" (marca dónde está la persona y la distancia) y enlace con la ruta en Google Maps.
- Formulario de contacto validado (nombre, correo, teléfono chileno opcional y mensaje de 10 a 500 caracteres): al enviarlo abre el correo de la persona con el mensaje listo para contacto@nutrivida.cl.
- Información del equipo de nutricionistas.
- Página 404 para direcciones que no existen.

### Registro e inicio de sesión

- Registro de pacientes.
- Validación de RUT chileno.
- Validación de formato de correo electrónico.
- Validación de contraseña mínima.
- Detección de correos y RUT registrados previamente (el backend responde 409).
- Inicio de sesión para pacientes registrados.
- Inicio de sesión para administrador.
- Inicio de sesión contra el backend con token **JWT** (60 minutos). La sesión se guarda en `localStorage` y, al recargar la página, se revalida con el backend (`GET /api/v1/auth/me`) antes de mostrar la aplicación.
- Rutas protegidas por sesión y rol (`RutaPrivada`): sin sesión se pide iniciarla; con un rol sin permiso se muestra la página 403.
- Cierre de sesión.

### Gestión de citas

- Solicitud de una cita nutricional.
- Selección de servicio.
- Selección de nutricionista.
- Selección de fecha y horario.
- Validación de datos del paciente.
- Confirmación de solicitud.
- Pantalla de resultado **exitoso** (número de solicitud, resumen y valor) o **con error** (aviso claro y botón "Volver a intentarlo").
- Control de disponibilidad: no se puede agendar con un nutricionista en una fecha y hora que ya tiene otra cita activa (las citas canceladas o rechazadas liberan el horario).
- Consulta de solicitudes realizadas por el paciente.
- Reprogramación de citas.
- Cancelación de citas.
- Filtrado de solicitudes según el usuario autenticado.

### Administración

- Panel de administración (acceso protegido solo para rol ADMIN, enlace "Panel Admin" en el menú).
- Dashboard con resumen de solicitudes, catálogo y usuarios, con accesos a cada módulo.
- Solicitudes: listado filtrable por estado, ficha/comprobante de cada solicitud, confirmar o rechazar.
- Catálogo: CRUD completo (crear, ver, editar todos los campos y eliminar con confirmación).
- Ítems críticos con disponibilidad real desde el backend: bloques de 30 minutos libres de cada nutricionista en los próximos 7, 14 o 30 días; en rojo los críticos (10 bloques libres o menos, u 80 % de ocupación o más).
- Categorías: crear y renombrar (el cambio se aplica a todos sus servicios).
- Usuarios: crear con un rol, listar, editar, cambiar el rol y desactivar (contra la base de datos).
- Historial de solicitudes de un usuario.
- Reportes de atenciones desde el backend con filtro por fechas: solicitudes por estado y por mes, atendidas, inasistencias, tasa de inasistencia y distribución por nutricionista (sin datos de pacientes); además ingresos del período, servicio más solicitado y perfil del administrador.

---

## Estructura del proyecto

El proyecto utiliza una organización basada en componentes reutilizables y principios de **Atomic Design**.

```text
NutriVidaProyecto/
└── nutrivida/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   │   ├── atoms/
    │   │   ├── molecules/
    │   │   ├── organisms/
    │   │   │   └── admin/      # una sección del panel por componente
    │   │   └── templates/
    │   ├── context/        # ServiciosContext y CitasContext (estado compartido)
    │   ├── data/           # datos de respaldo del catálogo si el backend no responde
    │   ├── pages/          # una página por ruta
    │   ├── services/       # llamadas a la API: api.js, authService, usuariosService, catalogoService, citasService
    │   ├── utils/          # validaciones, sesión, filtros y disponibilidad (funciones puras)
    │   ├── App.jsx
    │   └── main.jsx
    ├── package.json
    └── vite.config.js
```

Esta estructura permite separar las responsabilidades del sistema y facilita la reutilización, mantenimiento y prueba de los componentes.

### Niveles de Atomic Design

| Nivel | Ejemplos |
|---|---|
| Átomos | `Button`, `Input`, `Price`, `EstadoBadge` |
| Moléculas | `ServiceCard`, `FormField`, `NutritionistRow`, `StatCard` |
| Organismos | `NavbarNutriVida`, `AppointmentFormSection`, `ServicesCatalogSection`, `admin/AdminServicios`, `admin/AdminSolicitudes` |
| Templates | `MainLayout` |
| Páginas | `HomePage`, `ServiciosPage`, `ContactoPage`, `AdminDashboardPage`, `ResultadoPage` |

El estado compartido (catálogo y solicitudes de cita) vive en `ServiciosContext` y `CitasContext`. Las páginas lo leen con `useServicios()` y `useCitas()` y lo reparten a los componentes por **props**.

---

## Tecnologías utilizadas

- React
- Vite
- JavaScript
- React Router DOM
- React Bootstrap
- Bootstrap
- Context API
- Hooks de React
- Axios (cliente HTTP hacia la API REST del backend, con interceptores para el JWT y los errores)
- Leaflet + OpenStreetMap (mapa interactivo de la clínica)
- Vitest
- Testing Library
- Jest DOM
- jsdom
- Git
- GitHub

---

## Conexión con el backend y persistencia

El frontend no guarda datos propios: todo pasa por la API REST del backend (`/api/v1`) y queda en PostgreSQL.

| Datos | Rutas de la API | Dónde se usan |
|---|---|---|
| Registro, login y sesión | `/api/v1/auth/register`, `/api/v1/auth/login`, `/api/v1/auth/me` | Registro, Login, Navbar |
| Usuarios y roles | `/api/v1/usuarios`, `/api/v1/usuarios/{id}/rol` | Panel › CRUD de Usuarios |
| Catálogo y categorías | `/api/v1/servicios`, `/api/v1/categorias` | Inicio, Servicios, Categorías, Detalle, Panel › Catálogo y Categorías |
| Nutricionistas | `/api/v1/nutricionistas` | Servicios y Equipo, Agendar Cita |
| Solicitudes de cita | `/api/v1/citas`, `/api/v1/citas/{id}/cancelar`, `/api/v1/citas/{id}/reprogramar`, `/api/v1/citas/{id}/estado` | Agendar Cita, Mis Solicitudes, Panel › Solicitudes |
| Reportes (solo ADMIN) | `/api/v1/reportes/atenciones?desde=&hasta=`, `/api/v1/reportes/criticos?dias=` | Panel › Reportes, Panel › Ítems críticos |

- Todas las llamadas pasan por `src/services/api.js`, una instancia de **Axios** (`http`) con la dirección del backend:
    - un **interceptor de solicitud** agrega `Authorization: Bearer <token>` cuando hay sesión;
    - un **interceptor de respuesta** convierte los errores del backend (400, 401, 403, 409, 5xx o sin conexión) en mensajes para mostrar en pantalla y cierra la sesión ante un 401.
- En el navegador solo se guarda la sesión (`nutrivida_session`: datos públicos del usuario y el JWT).
- Al cargar o recargar la página, `ValidadorSesion` revalida esa sesión con el backend (`GET /api/v1/auth/me`): si el token fue rechazado (401, 403, 404) se cierra la sesión; si es válido se actualizan los datos guardados (por ejemplo, un rol nuevo); si el servidor no responde se mantiene, porque cada ruta protegida vuelve a validar el token.
- Si el backend no responde, el catálogo público se muestra con los datos de respaldo de `src/data` y el panel avisa que los cambios no se guardarán.

---

## Cómo ejecutar el proyecto

### 1. Clonar el repositorio

```bash
git clone https://github.com/maxijrr20/NutriVidaProyecto.git
```

### 2. Entrar a la carpeta de la aplicación

```bash
cd NutriVidaProyecto/nutrivida
```

### 3. Instalar las dependencias

```bash
npm install
```

### 4. Configurar la dirección del backend

Copiar `.env.example` como `.env`. Con el backend corriendo en el mismo computador basta con:

```text
VITE_API_URL=/api/v1
```

En `npm run dev`, Vite reenvía `/api` a `http://localhost:8080` (ver `vite.config.js`). El backend se levanta como indica su [README](https://github.com/maxijrr20/nutrivida-backend).

### 5. Iniciar el servidor de desarrollo

```bash
npm run dev
```

En Windows, si PowerShell bloquea el comando `npm`, también se puede utilizar:

```powershell
npm.cmd run dev
```

Vite mostrará en la terminal la dirección local de la aplicación, normalmente:

```text
http://localhost:5173/
```

---

## Cuentas para probar

- **Administrador:** se crea al iniciar el backend con las variables `ADMIN_EMAIL` y `ADMIN_PASSWORD` (su valor no se publica en el repositorio).
- **Pacientes:** se crean desde **Acceso › Crear una cuenta**.
- **Nutricionistas:** los crea el administrador en **Panel › CRUD de Usuarios**.

---

## Pruebas

El proyecto utiliza **Vitest** y **Testing Library** para realizar pruebas automatizadas.

Para ejecutar todas las pruebas:

```bash
npm run test:run
```

En Windows:

```powershell
npm.cmd run test:run
```

Actualmente, la suite cuenta con:

```text
24 archivos de prueba
86 pruebas
```

| Archivo | Pruebas | Qué verifica |
|---|---|---|
| `utils/validaciones.test.js` | 2 | RUT (módulo 11) y correo |
| `services/authService.test.js` | 10 | Login, error 401, correo repetido 409, token enviado por el interceptor, servidor sin respuesta, sesión vencida; revalidación de la sesión con `/api/v1/auth/me` (sin sesión, token aceptado, token rechazado, servidor sin respuesta) |
| `services/reportesService.test.js` | 3 | Ruta y parámetros de `/api/v1/reportes/atenciones` con el token, 403 para un rol que no es ADMIN, fechas locales y período por defecto |
| `components/organisms/admin/AdminReportes.test.jsx` | 4 | Tasa de inasistencia, meses y nutricionistas desde el backend; filtro por fechas; no consulta si "hasta" es anterior a "desde"; ingresos del período |
| `components/organisms/admin/AdminCriticos.test.jsx` | 3 | Crítico en rojo con su motivo; cambiar a 7 días vuelve a consultar; error si el backend no responde |
| `utils/ubicacion.test.js` | 2 | Distancia entre dos puntos (Haversine) y enlace de la ruta en Google Maps con y sin origen |
| `components/organisms/MapaClinica.test.jsx` | 3 | Mapa centrado en la clínica (Leaflet simulado); con permiso de ubicación muestra la distancia y agrega el origen a la ruta; sin permiso lo explica |
| `components/organisms/MensajeContactoForm.test.jsx` | 3 | Errores con el formulario vacío; con datos válidos arma el correo para la clínica; reglas de correo, teléfono y largo del mensaje |
| `pages/LoginPage.test.jsx` | 4 | El ADMIN entra al panel y el NUTRICIONISTA a su agenda; vuelve a la página protegida que se pidió; error 401 sin crear sesión |
| `pages/RegistroPage.test.jsx` | 4 | Validaciones en el navegador sin llamar al backend; registro exitoso; RUT repetido (409) junto al campo; backend sin respuesta |
| `components/RutaPrivada.test.jsx` | 4 | Sin sesión → login; rol sin permiso → `/sin-permiso`; rol correcto → contenido; token vencido = sin sesión |
| `components/organisms/admin/AdminUsuarios.test.jsx` | 5 | Listar (sin desactivar la propia cuenta); crear con rol; validación y error 409; editar sin cambiar el RUT; desactivar con confirmación |
| `pages/PaginasPublicas.test.jsx` | 11 | Inicio, servicios, destacados, nosotros y blog con menú y pie; detalle de categoría y de artículo; ubicación; confirmación y resultado de la solicitud; página 403; página 404 |
| `pages/FichaPacientePage.test.jsx` | 6 | Ficha, mediciones y plan vigente del paciente; aviso con 403; registrar una medición sin enviar el IMC; validaciones de mediciones y planes |
| `pages/MiProgresoPage.test.jsx` | 3 | Peso actual, variación desde el inicio y plan vigente pidiendo solo sus datos; aviso sin mediciones; cálculo de la variación |
| `components/ValidadorSesion.test.jsx` | 2 | Sin sesión muestra la app; con sesión espera `/api/v1/auth/me` y entra sin sesión si el token fue rechazado |
| `services/citasService.test.js` | 4 | Cuerpo de la solicitud de cita, error 409, token en `/api/v1/citas`, catálogo público sin token |
| `services/serviciosService.test.js` | 3 | Funciones del catálogo de respaldo |
| `components/organisms/AppointmentFormSection.test.jsx` | 2 | Errores con formulario vacío; datos válidos |
| `pages/AdminDashboardPage.test.jsx` | 2 | Menú del panel; confirmar una cita con `PATCH /api/v1/citas/{id}/estado` |
| `pages/SolicitudEnCursoPage.test.jsx` | 3 | Sin solicitudes; lista desde `GET /api/v1/citas`; cancelar |
| `pages/CategoriasPage.test.jsx` | 1 | Servicios por categoría |
| `pages/DetalleServicioPage.test.jsx` | 1 | Datos de un servicio |
| `pages/ContactoPage.test.jsx` | 1 | Renderiza el formulario de agendamiento |

Las pruebas no necesitan el backend encendido: `src/mockApi.js` reemplaza el *adapter* de Axios por respuestas simuladas.
Se usan mocks (`vi.fn`, `vi.mock`, `vi.spyOn`) para simular la navegación (`useNavigate`) y `Date.now`.
La configuración del entorno está en `vite.config.js` (bloque `test`) y en `src/setupTests.js` (jest-dom + limpieza con `afterEach`).

---

## Cobertura de pruebas

Para generar el reporte de cobertura:

```bash
npm run test:cov
```

En Windows:

```powershell
npm.cmd run test:cov
```

El reporte se muestra en la terminal, en HTML (`nutrivida/coverage/index.html`) y como resumen JSON (`coverage/coverage-summary.json`); la carpeta `coverage` no se sube al repositorio.

Resultado al 08/12/2026 (77 pruebas, 22 archivos, todas aprobadas; el 10/12/2026, con las pruebas de la ficha clínica, la suite tiene 86 pruebas en 24 archivos, todas aprobadas):

| Métrica | Cubierto | Total | Cobertura |
|---|---|---|---|
| Líneas | 811 | 1.171 | 69,25 % |
| Sentencias | 883 | 1.320 | 66,89 % |
| Funciones | 236 | 400 | 59,00 % |
| Ramas | 546 | 970 | 56,28 % |

Antes de esta actualización la cobertura de líneas era 46,96 % (49 pruebas). El detalle por archivo y el análisis están en el documento de cobertura del testing.

---

## Build de producción

Para comprobar que el proyecto puede compilarse correctamente para producción:

```bash
npm run build
```

En Windows:

```powershell
npm.cmd run build
```

El proceso genera la carpeta `dist` con los archivos optimizados de la aplicación.

---

## Control de versiones

El proyecto utiliza **Git y GitHub** para el trabajo colaborativo.

El equipo trabaja mediante ramas independientes para desarrollar nuevas funcionalidades, realizar correcciones y posteriormente integrarlas a la rama principal mediante Pull Requests.

Entre las ramas utilizadas se encuentran ramas de:

- funcionalidades;
- pruebas;
- integración;
- correcciones;
- administración;
- registro y autenticación.

La rama principal del proyecto es:

```text
main
```

---

## Documentación

El proyecto cuenta con una **Especificación de Requisitos de Software (ERS)** elaborada siguiendo la estructura del estándar IEEE 830.

También se dispone de documentación relacionada con:

- requisitos funcionales;
- requisitos no funcionales;
- arquitectura;
- casos de uso del sistema;
- pruebas;
- cobertura;
- funcionamiento de la aplicación.


## Estado actual

El frontend está integrado con el backend: registro, inicio de sesión, usuarios, catálogo, solicitudes de cita y panel de administración leen y escriben en PostgreSQL. El detalle de las pruebas de integración está en el README del backend y en el documento de integración.

## ENLACE GOOGLE DRIVE CON ERS

https://drive.google.com/drive/folders/1ncapMCk5xU48v4hHfm7bWwrtKheoQHpF?usp=drive_link
