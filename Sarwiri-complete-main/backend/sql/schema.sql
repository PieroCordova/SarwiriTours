-- ========================================================
-- Gestor de Reservas de Turismo: Sarwiri Tours
-- Entrega N° 2 y N° 3 – Desarrollo Full Stack (PostgreSQL)
-- ========================================================

-- --------------------------------------------------------
-- Limpieza ordenada por llaves foráneas
-- --------------------------------------------------------
DROP TABLE IF EXISTS favoritos;
DROP TABLE IF EXISTS resenas;
DROP TABLE IF EXISTS reservas;
DROP TABLE IF EXISTS tours;
DROP TABLE IF EXISTS guias;
DROP TABLE IF EXISTS usuarios;

-- --------------------------------------------------------
-- Tabla: usuarios
-- --------------------------------------------------------
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(100) NOT NULL UNIQUE,
  contrasena VARCHAR(255) NOT NULL,
  rol VARCHAR(20) DEFAULT 'visitante' CHECK (rol IN ('visitante', 'admin')),
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------
-- Tabla: guias
-- --------------------------------------------------------
CREATE TABLE guias (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  titulo VARCHAR(150) NOT NULL,
  foto VARCHAR(255) NOT NULL,
  descripcion TEXT NOT NULL,
  experiencia_anos INT NOT NULL DEFAULT 1,
  especialidades TEXT NOT NULL,
  idiomas TEXT NOT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------
-- Tabla: tours
-- --------------------------------------------------------
CREATE TABLE tours (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  categoria VARCHAR(50) NOT NULL,
  duracion VARCHAR(50) NOT NULL,
  precio INT NOT NULL,
  max_personas INT NOT NULL,
  imagen VARCHAR(255) NOT NULL,
  galeria TEXT,
  horarios TEXT,
  ubicacion VARCHAR(255),
  incluye TEXT,
  no_incluye TEXT,
  recomendaciones TEXT,
  que_llevar TEXT,
  guia_id INT NULL,
  descripcion TEXT NOT NULL,
  FOREIGN KEY (guia_id) REFERENCES guias(id) ON DELETE SET NULL
);

-- --------------------------------------------------------
-- Tabla: reservas
-- --------------------------------------------------------
CREATE TABLE reservas (
  id SERIAL PRIMARY KEY,
  usuario_id INT NOT NULL,
  tour_id INT NOT NULL,
  fecha DATE NOT NULL,
  horario VARCHAR(50) DEFAULT 'Por coordinar',
  personas INT NOT NULL,
  total INT NOT NULL,
  nombre_contacto VARCHAR(100) NOT NULL,
  correo_contacto VARCHAR(100) NOT NULL,
  telefono_contacto VARCHAR(20),
  estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmada', 'cancelada')),
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Tabla: resenas (para tours y guías)
-- --------------------------------------------------------
CREATE TABLE resenas (
  id SERIAL PRIMARY KEY,
  tour_id INT NULL,
  guia_id INT NULL,
  usuario_id INT NULL,
  autor_nombre VARCHAR(100) NOT NULL,
  calificacion SMALLINT NOT NULL,
  comentario TEXT NOT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE,
  FOREIGN KEY (guia_id) REFERENCES guias(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- --------------------------------------------------------
-- Tabla: favoritos
-- --------------------------------------------------------
CREATE TABLE favoritos (
  id SERIAL PRIMARY KEY,
  usuario_id INT NOT NULL,
  tour_id INT NOT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_favorito UNIQUE (usuario_id, tour_id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE
);

-- ========================================================
-- Datos Iniciales (Seed Data)
-- ========================================================

-- 1. Usuarios de prueba
-- Contraseña para admin@sarwiri.cl: admin123
-- Contraseña para visitante@correo.cl: clave123
INSERT INTO usuarios (id, nombre, correo, contrasena, rol) VALUES
(1, 'Administrador Sarwiri', 'admin@sarwiri.cl', '$2a$10$qEBI/suHZNRhoX6fTe4POe0omlbCIrvredjJ3mhPJeTs4Nk5gGhyi', 'admin'),
(2, 'Ana Pérez', 'visitante@correo.cl', '$2a$10$YzTMA5Qxs/0Pg/PYZcWVKO2.RsveDWmG5/05xXz5bz4GsRPhznim.', 'visitante');

-- 2. Guías turísticos iniciales
INSERT INTO guias (id, nombre, titulo, foto, descripcion, experiencia_anos, especialidades, idiomas) VALUES
(
  1,
  'Matías Mamani',
  'Guía Especialista en Aventura y Dunas',
  'img/cerrodragoniqq.jpg',
  'Instructor certificado de sandboard y deportes costeros en Tarapacá. Conoce cada ladera del Cerro Dragón y garantiza una experiencia segura tanto para principiantes como para deportistas avanzados.',
  7,
  '["Sandboard", "Kayak costero", "Primeros auxilios en terreno", "Ecoturismo"]',
  '["Español", "Inglés"]'
),
(
  2,
  'Camila Rojas',
  'Historiadora y Guía Patrimonial de Tarapacá',
  'img/Humberstoneiqq.jpg',
  'Licenciada en Historia apasionada por el patrimonio salitrero y la arquitectura georgiana de Iquique. Sus recorridos combinan relatos vivos, fotografía histórica y datos culturales poco conocidos.',
  9,
  '["Historia del Salitre", "Patrimonio Arquitectónico", "Turismo Cultural", "Rutas del Oasis"]',
  '["Español", "Inglés", "Francés"]'
),
(
  3,
  'Diego Morales',
  'Piloto Tándem y Guía de Altura',
  'img/parapenteiqq.jpg',
  'Piloto certificado DGAC con más de 1.800 vuelos sobre la bahía de Iquique y Alto Hospicio. Especialista en meteorología costera y fotografía aérea de aventura.',
  11,
  '["Parapente Tándem", "Seguridad Aérea", "Fotografía de Aventura", "Geografía Costera"]',
  '["Español", "Inglés", "Portugués"]'
);

-- 3. Tours iniciales enriquecidos
INSERT INTO tours (
  id, nombre, categoria, duracion, precio, max_personas, imagen,
  galeria, horarios, ubicacion, incluye, no_incluye, recomendaciones, que_llevar, guia_id, descripcion
) VALUES
(
  1,
  'Sandboard en Cerro Dragón',
  'Aventura',
  '3 horas',
  25000,
  10,
  'img/cerrodragoniqq.jpg',
  '["img/cerrodragoniqq.jpg", "img/skyviewiqq.jpg", "img/iqq.jpg"]',
  '["09:30 - 12:30", "16:30 - 19:30 (Atardecer)"]',
  'Santuario de la Naturaleza Cerro Dragón, acceso sur, Iquique',
  '["Tabla profesional de sandboard y cera", "Casco y protecciones básicas", "Clase introductoria con instructor", "Botella de agua mineral (500 ml)", "Fotografías grupales en la cima"]',
  '["Traslado desde hoteles fuera del radio urbano", "Propinas voluntarias", "Alimentación o snacks adicionales"]',
  '["Llegar 15 minutos antes del horario elegido", "No apto para personas con lesiones recientes de rodilla o espalda", "Seguir siempre la zona demarcada de descenso"]',
  '["Zapatillas cerradas deportivas", "Bloqueador solar FPS 50+", "Lentes de sol con sujeción", "Ropa cómoda y cortaviento ligero para el atardecer"]',
  1,
  'Desliza por las impresionantes dunas urbanas del Cerro Dragón con vista panorámica a la ciudad de Iquique y al Océano Pacífico. Ideal para principiantes y amantes de la adrenalina.'
),
(
  2,
  'Oficina Salitrera Humberstone',
  'Cultura',
  '5 horas',
  30000,
  15,
  'img/Humberstoneiqq.jpg',
  '["img/Humberstoneiqq.jpg", "img/baquedanoiqq.jpg", "img/picaiqq.jpg"]',
  '["09:00 - 14:00", "14:30 - 19:30"]',
  'Ruta A-16 km 47, Pozo Almonte (salida desde Plaza Prat, Iquique)',
  '["Transporte turístico ida y vuelta climatizado", "Guía patrimonial acreditado", "Recorrido guiado por Teatro, Pulpería y Casa de Administración", "Seguro de pasajeros en ruta"]',
  '["Ticket de entrada al sitio patrimonial ($6.000 CLP aprox.)", "Almuerzo o consumo en cafetería", "Souvenirs"]',
  '["Hidratarse constantemente debido al clima seco de la pampa", "Respetar las zonas de conservación del museo", "Ideal para todo público y familias"]',
  '["Sombrero o gorro para el sol", "Protector solar y bálsamo labial", "Calzado cómodo para caminar por tierra", "1 litro de agua y efectivo para entrada"]',
  2,
  'Recorre el antiguo pueblo salitrero declarado Patrimonio de la Humanidad por la UNESCO y revive la historia de la pampa tarapaqueña entre sus casonas, teatro y maestranza.'
),
(
  3,
  'Parapente en Alto Hospicio',
  'Aventura',
  '2 horas',
  60000,
  4,
  'img/parapenteiqq.jpg',
  '["img/parapenteiqq.jpg", "img/skyviewiqq.jpg", "img/cerrodragoniqq.jpg"]',
  '["11:00 - 13:00", "15:00 - 17:00", "17:15 - 19:15"]',
  'Mirador de Despegue Alto Hospicio — Aterrizaje en Playa Brava, Iquique',
  '["Vuelo tándem de 15 a 20 min con piloto certificado DGAC", "Equipo completo homologado y arnés de seguridad", "Traslado desde punto de encuentro en Iquique al despegue", "Video en HD con cámara GoPro"]',
  '["Seguro médico privado internacional", "Comidas o bebidas"]',
  '["Peso permitido entre 35 kg y 105 kg", "Actividad sujeta a condiciones favorables de viento costero", "Evitar comidas pesadas 1 hora antes del vuelo"]',
  '["Cortaviento o chaqueta ligera", "Zapatillas deportivas bien ajustadas (obligatorio)", "Lentes de sol", "Documento de identidad o pasaporte"]',
  3,
  'Vuela sobre la costa de Iquique en un inolvidable vuelo tándem acompañado de un piloto profesional, contemplando las playas, el Cerro Dragón y la ciudad desde el aire.'
),
(
  4,
  'Oasis de Pica y Matilla',
  'Cultura',
  '8 horas',
  40000,
  12,
  'img/picaiqq.jpg',
  '["img/picaiqq.jpg", "img/Humberstoneiqq.jpg", "img/skyviewiqq.jpg"]',
  '["08:30 - 16:30"]',
  'Salida desde Plaza Prat, Iquique hacia Oasis de Pica y Matilla',
  '["Transporte ida y vuelta desde Iquique", "Visita al Parque Jurásico y Lagar de Matilla", "Degustación de jugos naturales y dulces de Pica", "Guía turístico bilingüe durante todo el día"]',
  '["Entrada a las Cochas Resbaladero ($4.000 CLP aprox.)", "Almuerzo típico en restaurante local"]',
  '["Llevar traje de baño puesto para aprovechar mejor el tiempo en la Cocha", "Considerar cambio de temperatura entre la mañana y la tarde"]',
  '["Traje de baño y toalla", "Sandalias de agua y calzado cómodo", "Bloqueador solar y gorro", "Dinero en efectivo para almuerzo y artesanías"]',
  2,
  'Descubre un oasis verde en pleno Desierto de Atacama: báñate en las aguas semi-termales de la Cocha Resbaladero, visita el histórico Lagar de Matilla y prueba el famoso limón y mango de Pica.'
),
(
  5,
  'City Tour Histórico de Iquique',
  'Cultura',
  '3 horas',
  15000,
  20,
  'img/baquedanoiqq.jpg',
  '["img/baquedanoiqq.jpg", "img/iqq.jpg", "img/skyviewiqq.jpg"]',
  '["10:00 - 13:00", "16:00 - 19:00"]',
  'Inicio en Plaza Arturo Prat (frente a la Torre Reloj), Iquique',
  '["Guía patrimonial especializado", "Recorrido a pie por Plaza Prat, Teatro Municipal y Paseo Baquedano", "Visita exterior al Palacio Astoreca y Muelle de Pasajeros", "Mapa ilustrado del casco histórico"]',
  '["Entradas interiores a museos opcionales", "Consumiciones en cafés del Paseo Baquedano"]',
  '["Apto para todas las edades y movilidad familiar", "Ritmo tranquilo con pausas para fotografías"]',
  '["Calzado cómodo para caminar", "Gorro y protector solar", "Botella de agua reutilizable", "Cámara fotográfica o celular con carga"]',
  2,
  'Camina por el corazón histórico de Iquique recorriendo la emblemática calle Baquedano, las casonas de pino oregón de la época salitrera, el Teatro Municipal y la costa.'
),
(
  6,
  'Kayak en Playa Cavancha',
  'Aventura',
  '2 horas',
  20000,
  8,
  'img/kayakiqq.jpg',
  '["img/kayakiqq.jpg", "img/iqq.jpg", "img/skyviewiqq.jpg"]',
  '["09:00 - 11:00", "11:30 - 13:30", "15:30 - 17:30"]',
  'Sector sur de Playa Cavancha (frente a Península), Iquique',
  '["Kayak individual o doble estable", "Chaleco salvavidas certificado y remo", "Charla técnica de remo y seguridad en mar", "Guía acompañante en el agua", "Bolsa estanca compartida para objetos pequeños"]',
  '["Traje de neopreno (opcional por arriendo local)", "Estacionamiento vehicular"]',
  '["Saber nadar básico o sentirse cómodo en el agua", "No requiere experiencia previa en kayak", "Mantener distancia respetuosa con la fauna marina"]',
  '["Ropa deportiva que pueda mojarse o traje de baño", "Polera manga larga con filtro UV", "Sandalias ajustables o escarpines", "Toalla y muda de ropa seca"]',
  1,
  'Rema por las aguas tranquilas de Playa Cavancha bordeando la península y los roqueríos costeros donde habitualmente descansan lobos marinos, pelícanos y aves marinas.'
);

-- 4. Reservas iniciales de ejemplo para el historial del visitante
INSERT INTO reservas (id, usuario_id, tour_id, fecha, horario, personas, total, nombre_contacto, correo_contacto, telefono_contacto, estado) VALUES
(1, 2, 1, '2026-12-20', '16:30 - 19:30 (Atardecer)', 2, 50000, 'Ana Pérez', 'visitante@correo.cl', '+56 9 8765 4321', 'confirmada'),
(2, 2, 2, '2026-11-15', '09:00 - 14:00', 3, 90000, 'Ana Pérez', 'visitante@correo.cl', '+56 9 8765 4321', 'confirmada');

-- 5. Reseñas iniciales de turistas (para tours y guías)
INSERT INTO resenas (tour_id, guia_id, usuario_id, autor_nombre, calificacion, comentario) VALUES
(1, 1, 2, 'Ana Pérez', 5, '¡Increíble experiencia bajando las dunas al atardecer! Matías tuvo mucha paciencia explicando la técnica desde cero.'),
(1, 1, NULL, 'Lucas Fernández', 5, 'La vista de toda la ciudad desde la cima del Cerro Dragón es única. Muy seguro y entretenido.'),
(2, 2, 2, 'Ana Pérez', 5, 'Camila hace que la historia del salitre cobre vida. El teatro de Humberstone es impresionante.'),
(2, 2, NULL, 'Sofía Valdivia', 4, 'Muy buen recorrido y puntualidad. Recomiendo llevar gorro porque el sol de la pampa es fuerte.'),
(3, 3, NULL, 'Martín Echeverría', 5, 'Volar con Diego fue el punto alto de mi viaje a Iquique. Te sientes seguro todo el tiempo y el video queda genial.'),
(4, 2, NULL, 'Valentina Soto', 5, 'La Cocha Resbaladero es exquisita y los jugos naturales en Pica son imperdibles. Día súper completo.'),
(5, 2, NULL, 'Roberto Castillo', 4, 'Paseo relajado e informativo por Baquedano y Plaza Prat. Ideal para el primer día en Iquique.'),
(6, 1, NULL, 'Carla Muñoz', 5, 'Pudimos ver lobos marinos muy cerca desde el kayak. Aguas súper tranquilas en Cavancha.');

-- 6. Favoritos iniciales del usuario visitante de prueba
INSERT INTO favoritos (usuario_id, tour_id) VALUES
(2, 1),
(2, 3);

-- 7. Sincronizar secuencias SERIAL tras inserciones con IDs explícitos
SELECT setval(pg_get_serial_sequence('usuarios', 'id'), COALESCE((SELECT MAX(id) FROM usuarios), 1));
SELECT setval(pg_get_serial_sequence('guias', 'id'), COALESCE((SELECT MAX(id) FROM guias), 1));
SELECT setval(pg_get_serial_sequence('tours', 'id'), COALESCE((SELECT MAX(id) FROM tours), 1));
SELECT setval(pg_get_serial_sequence('reservas', 'id'), COALESCE((SELECT MAX(id) FROM reservas), 1));
SELECT setval(pg_get_serial_sequence('resenas', 'id'), COALESCE((SELECT MAX(id) FROM resenas), 1));
SELECT setval(pg_get_serial_sequence('favoritos', 'id'), COALESCE((SELECT MAX(id) FROM favoritos), 1));
