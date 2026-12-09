# Sarwiri Tours - Plataforma Web Full Stack de Turismo (Iquique, Chile)

Proyecto integral desarrollado para la asignatura **Tecnologías Web**, Universidad de Tarapacá.  
Integra el desarrollo completo de **Entrega 1 (Diseño Web y Bootstrap)**, **Entrega 2 (Backend API REST con Node.js, Express y MySQL)** y **Entrega 3 (Evolución del Frontend a React + React Router + Componentes Reutilizables)**.

---

## 📌 Funcionalidades Implementadas

### Funcionalidades Base Preservadas
- **Buscador con filtros (compatible con o sin tildes)**: búsqueda por palabra clave, categoría (`Aventura` / `Cultura`), fecha tentativa y capacidad mínima de personas.
- **Disponibilidad y capacidad en tiempo real**: validación de cupos disponibles por fecha frente al máximo permitido por tour.
- **Registro e inicio de sesión de usuarios**: autenticación con `bcryptjs` y tokens JWT (`POST /api/auth/registro`, `POST /api/auth/login`, `GET /api/auth/perfil`).
- **Reserva en línea y confirmación**: cálculo automático del total en servidor, selección de horario y comprobante de reserva.
- **Contacto directo por WhatsApp**: banner global en todas las vistas y botón directo en la sección de contacto.

### Nuevas Funcionalidades Incorporadas (Entrega N° 3)
1. **Sistema de calificaciones y reseñas** (`SeccionResenas`, `Estrellas`):
   - Visualización de promedio de estrellas (1 a 5), cantidad de opiniones y listado de comentarios en tours y guías.
   - Publicación de nuevas reseñas para usuarios autenticados (`POST /api/tours/:id/resenas` y `POST /api/guias/:id/resenas`).
2. **Detalle completo de cada tour** (`/tours/:id`):
   - Galería interactiva de fotografías, descripción completa, duración, horarios disponibles, ubicación/punto de encuentro, qué incluye, qué no incluye, recomendaciones y qué debe llevar el turista.
   - Enlace directo al perfil del guía turístico responsable, botón de favorito y selector de horario + fecha con verificación de cupos.
3. **Panel de usuario** (`/mi-cuenta`):
   - Consulta de reservas activas/próximas e historial (pasadas/canceladas), fecha, horario, cantidad de personas, total y estado (`pendiente`, `confirmada`, `cancelada`).
   - Posibilidad de cancelar reservas activas (`PATCH /api/reservas/:id/cancelar`) y acceso directo para reseñar tours realizados.
4. **Lista de favoritos** (`/favoritos` + botón corazón en tarjetas y detalle):
   - Guardar, consultar y eliminar tours favoritos sincronizados en MySQL (`GET/POST/DELETE /api/favoritos`) y con respaldo local en `localStorage`.
5. **Preguntas frecuentes (FAQ)** (`/preguntas-frecuentes`):
   - Acordeón interactivo con buscador y filtros por categoría sobre reservas, cancelaciones, pagos, horarios y condiciones.
6. **Sección de guías turísticos** (`/guias` y `/guias/:id`):
   - Listado del equipo de guías y perfiles individuales con fotografía, nombre, título, descripción, años de experiencia, especialidades, idiomas, tours asociados y calificaciones/reseñas.

---

## 🛠️ Arquitectura y Tecnologías

- **Frontend (`frontend/`)**: React 19, React Router DOM 7, Vite 6, Bootstrap 5.3, Bootstrap Icons, Context API (`AuthContext`, `FavoritosContext`).
  - Incluye modo **respaldo local automático** (`datosRespaldo.js` + `localStorage`) para operar sin interrupciones incluso si MySQL no está iniciado localmente.
- **Backend (`backend/`)**: Node.js, Express, `mysql2/promise`, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`.
- **Base de datos (`backend/sql/schema.sql`)**: MySQL (`sarwiri_tours`) con tablas `usuarios`, `guias`, `tours`, `reservas`, `resenas` y `favoritos`.

---

## 📂 Estructura del Proyecto

```text
Proyecto-Tecnologia-Web/
├── frontend/                          # Aplicación React + React Router (Entrega 3)
│   ├── public/img/                    # Imágenes servidas en desarrollo y build
│   ├── src/
│   │   ├── components/                # Navbar, Footer, TourCard, Estrellas, SeccionResenas
│   │   ├── context/                   # AuthContext, FavoritosContext
│   │   ├── data/datosRespaldo.js      # Tours, guías, destinos, reseñas y FAQs de respaldo
│   │   ├── pages/                     # Inicio, TourDetalle, Guias, GuiaDetalle, Favoritos,
│   │   │                              # PanelUsuario, PreguntasFrecuentes, Destinos,
│   │   │                              # Contacto, Reserva, Confirmacion, Ingresar
│   │   ├── services/api.js            # Cliente API REST + fallback local
│   │   ├── styles/app.css             # Identidad visual Sarwiri Tours
│   │   ├── utils/formato.js           # Formateo de precios, fechas, normalización y WhatsApp
│   │   ├── App.jsx                    # Configuración de React Router
│   │   └── main.jsx                   # Punto de entrada React
│   ├── package.json
│   └── vite.config.js                 # Proxy /api -> http://localhost:3000
├── backend/                           # API REST Node.js + Express + MySQL (Entrega 2)
│   ├── sql/schema.sql                 # Esquema completo y datos iniciales
│   ├── src/
│   │   ├── controllers/               # auth, tours, reservas, resenas, guias, favoritos
│   │   ├── middlewares/               # verificarToken, soloAdmin, errores
│   │   ├── routes/                    # auth, tours, reservas, guias, favoritos
│   │   ├── utils/helpers.js           # Normalización sin tildes y parseo JSON
│   │   ├── app.js                     # Express + sirve frontend/dist compilado
│   │   ├── initDb.js                  # Inicializador de BD MySQL
│   │   ├── probarCasos.js             # 14 casos de prueba automatizados
│   │   └── server.js
│   ├── insomnia_collection.json
│   └── package.json
├── img/                               # Imágenes originales del proyecto
└── README.md                          # Documentación general
```

---

## 🚀 Puesta en Marcha

### 1. Instalar dependencias
En la carpeta `backend/`:
```bash
cd backend
npm install
```
En la carpeta `frontend/`:
```bash
cd frontend
npm install
```

### 2. Inicializar la base de datos MySQL
Asegúrate de tener MySQL Server ejecutándose y revisa las credenciales en `backend/.env`:
```bash
cd backend
npm run init-db
```

### 3. Ejecutar en Modo Desarrollo (Frontend + Backend)
- **Terminal 1 (Backend API en puerto 3000)**:
  ```bash
  cd backend
  npm run dev
  ```
- **Terminal 2 (Frontend React en puerto 5173)**:
  ```bash
  cd frontend
  npm run dev
  ```
Abre `http://localhost:5173` en tu navegador.

### 4. Ejecutar en Modo Producción (Un solo servidor)
Compila el frontend React y sírvelo directamente desde Express:
```bash
cd frontend
npm run build
cd ../backend
npm start
```
Luego abre `http://localhost:3000`.

---

## 👥 Cuentas de Prueba Precargadas

| Rol | Correo | Contraseña |
| :--- | :--- | :--- |
| **Administrador** | `admin@sarwiri.cl` | `admin123` |
| **Visitante** | `visitante@correo.cl` | `clave123` |

---

## 🧪 Pruebas

Para ejecutar los 14 casos de prueba automatizados de la API REST (requiere MySQL activo):
```bash
cd backend
npm test
```
