// Datos de respaldo local para garantizar funcionamiento completo incluso sin conexión al backend MySQL

export const GUIAS_RESPALDO = [
  {
    id: 1,
    nombre: 'Matías Mamani',
    titulo: 'Guía Especialista en Aventura y Dunas',
    foto: 'img/cerrodragoniqq.jpg',
    descripcion:
      'Instructor certificado de sandboard y deportes costeros en Tarapacá. Conoce cada ladera del Cerro Dragón y garantiza una experiencia segura tanto para principiantes como para deportistas avanzados.',
    experiencia_anos: 7,
    especialidades: ['Sandboard', 'Kayak costero', 'Primeros auxilios en terreno', 'Ecoturismo'],
    idiomas: ['Español', 'Inglés'],
    calificacion_promedio: 5.0,
    total_resenas: 3
  },
  {
    id: 2,
    nombre: 'Camila Rojas',
    titulo: 'Historiadora y Guía Patrimonial de Tarapacá',
    foto: 'img/Humberstoneiqq.jpg',
    descripcion:
      'Licenciada en Historia apasionada por el patrimonio salitrero y la arquitectura georgiana de Iquique. Sus recorridos combinan relatos vivos, fotografía histórica y datos culturales poco conocidos.',
    experiencia_anos: 9,
    especialidades: ['Historia del Salitre', 'Patrimonio Arquitectónico', 'Turismo Cultural', 'Rutas del Oasis'],
    idiomas: ['Español', 'Inglés', 'Francés'],
    calificacion_promedio: 4.8,
    total_resenas: 4
  },
  {
    id: 3,
    nombre: 'Diego Morales',
    titulo: 'Piloto Tándem y Guía de Altura',
    foto: 'img/parapenteiqq.jpg',
    descripcion:
      'Piloto certificado DGAC con más de 1.800 vuelos sobre la bahía de Iquique y Alto Hospicio. Especialista en meteorología costera y fotografía aérea de aventura.',
    experiencia_anos: 11,
    especialidades: ['Parapente Tándem', 'Seguridad Aérea', 'Fotografía de Aventura', 'Geografía Costera'],
    idiomas: ['Español', 'Inglés', 'Portugués'],
    calificacion_promedio: 5.0,
    total_resenas: 1
  }
];

export const RESENAS_INICIALES = [
  {
    id: 101,
    tour_id: 1,
    guia_id: 1,
    autor_nombre: 'Ana Pérez',
    calificacion: 5,
    comentario: '¡Increíble experiencia bajando las dunas al atardecer! Matías tuvo mucha paciencia explicando la técnica desde cero.',
    creado_en: '2026-11-10T18:30:00Z'
  },
  {
    id: 102,
    tour_id: 1,
    guia_id: 1,
    autor_nombre: 'Lucas Fernández',
    calificacion: 5,
    comentario: 'La vista de toda la ciudad desde la cima del Cerro Dragón es única. Muy seguro y entretenido.',
    creado_en: '2026-11-04T15:10:00Z'
  },
  {
    id: 103,
    tour_id: 2,
    guia_id: 2,
    autor_nombre: 'Ana Pérez',
    calificacion: 5,
    comentario: 'Camila hace que la historia del salitre cobre vida. El teatro de Humberstone es impresionante.',
    creado_en: '2026-11-01T14:20:00Z'
  },
  {
    id: 104,
    tour_id: 2,
    guia_id: 2,
    autor_nombre: 'Sofía Valdivia',
    calificacion: 4,
    comentario: 'Muy buen recorrido y puntualidad. Recomiendo llevar gorro porque el sol de la pampa es fuerte.',
    creado_en: '2026-10-28T17:00:00Z'
  },
  {
    id: 105,
    tour_id: 3,
    guia_id: 3,
    autor_nombre: 'Martín Echeverría',
    calificacion: 5,
    comentario: 'Volar con Diego fue el punto alto de mi viaje a Iquique. Te sientes seguro todo el tiempo y el video queda genial.',
    creado_en: '2026-10-25T19:00:00Z'
  },
  {
    id: 106,
    tour_id: 4,
    guia_id: 2,
    autor_nombre: 'Valentina Soto',
    calificacion: 5,
    comentario: 'La Cocha Resbaladero es exquisita y los jugos naturales en Pica son imperdibles. Día súper completo.',
    creado_en: '2026-10-20T20:15:00Z'
  },
  {
    id: 107,
    tour_id: 5,
    guia_id: 2,
    autor_nombre: 'Roberto Castillo',
    calificacion: 4,
    comentario: 'Paseo relajado e informativo por Baquedano y Plaza Prat. Ideal para el primer día en Iquique.',
    creado_en: '2026-10-18T13:45:00Z'
  },
  {
    id: 108,
    tour_id: 6,
    guia_id: 1,
    autor_nombre: 'Carla Muñoz',
    calificacion: 5,
    comentario: 'Pudimos ver lobos marinos muy cerca desde el kayak. Aguas súper tranquilas en Cavancha.',
    creado_en: '2026-10-14T16:10:00Z'
  }
];

export const TOURS_RESPALDO = [
  {
    id: 1,
    nombre: 'Sandboard en Cerro Dragón',
    categoria: 'Aventura',
    duracion: '3 horas',
    precio: 25000,
    max_personas: 10,
    imagen: 'img/cerrodragoniqq.jpg',
    galeria: ['img/cerrodragoniqq.jpg', 'img/skyviewiqq.jpg', 'img/iqq.jpg'],
    horarios: ['09:30 - 12:30', '16:30 - 19:30 (Atardecer)'],
    ubicacion: 'Santuario de la Naturaleza Cerro Dragón, acceso sur, Iquique',
    incluye: [
      'Tabla profesional de sandboard y cera',
      'Casco y protecciones básicas',
      'Clase introductoria con instructor',
      'Botella de agua mineral (500 ml)',
      'Fotografías grupales en la cima'
    ],
    no_incluye: [
      'Traslado desde hoteles fuera del radio urbano',
      'Propinas voluntarias',
      'Alimentación o snacks adicionales'
    ],
    recomendaciones: [
      'Llegar 15 minutos antes del horario elegido',
      'No apto para personas con lesiones recientes de rodilla o espalda',
      'Seguir siempre la zona demarcada de descenso'
    ],
    que_llevar: [
      'Zapatillas cerradas deportivas',
      'Bloqueador solar FPS 50+',
      'Lentes de sol con sujeción',
      'Ropa cómoda y cortaviento ligero para el atardecer'
    ],
    guia_id: 1,
    guia_nombre: 'Matías Mamani',
    calificacion_promedio: 5.0,
    total_resenas: 2,
    descripcion:
      'Desliza por las impresionantes dunas urbanas del Cerro Dragón con vista panorámica a la ciudad de Iquique y al Océano Pacífico. Ideal para principiantes y amantes de la adrenalina.'
  },
  {
    id: 2,
    nombre: 'Oficina Salitrera Humberstone',
    categoria: 'Cultura',
    duracion: '5 horas',
    precio: 30000,
    max_personas: 15,
    imagen: 'img/Humberstoneiqq.jpg',
    galeria: ['img/Humberstoneiqq.jpg', 'img/baquedanoiqq.jpg', 'img/picaiqq.jpg'],
    horarios: ['09:00 - 14:00', '14:30 - 19:30'],
    ubicacion: 'Ruta A-16 km 47, Pozo Almonte (salida desde Plaza Prat, Iquique)',
    incluye: [
      'Transporte turístico ida y vuelta climatizado',
      'Guía patrimonial acreditado',
      'Recorrido guiado por Teatro, Pulpería y Casa de Administración',
      'Seguro de pasajeros en ruta'
    ],
    no_incluye: [
      'Ticket de entrada al sitio patrimonial ($6.000 CLP aprox.)',
      'Almuerzo o consumo en cafetería',
      'Souvenirs'
    ],
    recomendaciones: [
      'Hidratarse constantemente debido al clima seco de la pampa',
      'Respetar las zonas de conservación del museo',
      'Ideal para todo público y familias'
    ],
    que_llevar: [
      'Sombrero o gorro para el sol',
      'Protector solar y bálsamo labial',
      'Calzado cómodo para caminar por tierra',
      '1 litro de agua y efectivo para entrada'
    ],
    guia_id: 2,
    guia_nombre: 'Camila Rojas',
    calificacion_promedio: 4.5,
    total_resenas: 2,
    descripcion:
      'Recorre el antiguo pueblo salitrero declarado Patrimonio de la Humanidad por la UNESCO y revive la historia de la pampa tarapaqueña entre sus casonas, teatro y maestranza.'
  },
  {
    id: 3,
    nombre: 'Parapente en Alto Hospicio',
    categoria: 'Aventura',
    duracion: '2 horas',
    precio: 60000,
    max_personas: 4,
    imagen: 'img/parapenteiqq.jpg',
    galeria: ['img/parapenteiqq.jpg', 'img/skyviewiqq.jpg', 'img/cerrodragoniqq.jpg'],
    horarios: ['11:00 - 13:00', '15:00 - 17:00', '17:15 - 19:15'],
    ubicacion: 'Mirador de Despegue Alto Hospicio — Aterrizaje en Playa Brava, Iquique',
    incluye: [
      'Vuelo tándem de 15 a 20 min con piloto certificado DGAC',
      'Equipo completo homologado y arnés de seguridad',
      'Traslado desde punto de encuentro en Iquique al despegue',
      'Video en HD con cámara GoPro'
    ],
    no_incluye: ['Seguro médico privado internacional', 'Comidas o bebidas'],
    recomendaciones: [
      'Peso permitido entre 35 kg y 105 kg',
      'Actividad sujeta a condiciones favorables de viento costero',
      'Evitar comidas pesadas 1 hora antes del vuelo'
    ],
    que_llevar: [
      'Cortaviento o chaqueta ligera',
      'Zapatillas deportivas bien ajustadas (obligatorio)',
      'Lentes de sol',
      'Documento de identidad o pasaporte'
    ],
    guia_id: 3,
    guia_nombre: 'Diego Morales',
    calificacion_promedio: 5.0,
    total_resenas: 1,
    descripcion:
      'Vuela sobre la costa de Iquique en un inolvidable vuelo tándem acompañado de un piloto profesional, contemplando las playas, el Cerro Dragón y la ciudad desde el aire.'
  },
  {
    id: 4,
    nombre: 'Oasis de Pica y Matilla',
    categoria: 'Cultura',
    duracion: '8 horas',
    precio: 40000,
    max_personas: 12,
    imagen: 'img/picaiqq.jpg',
    galeria: ['img/picaiqq.jpg', 'img/Humberstoneiqq.jpg', 'img/skyviewiqq.jpg'],
    horarios: ['08:30 - 16:30'],
    ubicacion: 'Salida desde Plaza Prat, Iquique hacia Oasis de Pica y Matilla',
    incluye: [
      'Transporte ida y vuelta desde Iquique',
      'Visita al Parque Jurásico y Lagar de Matilla',
      'Degustación de jugos naturales y dulces de Pica',
      'Guía turístico bilingüe durante todo el día'
    ],
    no_incluye: ['Entrada a las Cochas Resbaladero ($4.000 CLP aprox.)', 'Almuerzo típico en restaurante local'],
    recomendaciones: [
      'Llevar traje de baño puesto para aprovechar mejor el tiempo en la Cocha',
      'Considerar cambio de temperatura entre la mañana y la tarde'
    ],
    que_llevar: [
      'Traje de baño y toalla',
      'Sandalias de agua y calzado cómodo',
      'Bloqueador solar y gorro',
      'Dinero en efectivo para almuerzo y artesanías'
    ],
    guia_id: 2,
    guia_nombre: 'Camila Rojas',
    calificacion_promedio: 5.0,
    total_resenas: 1,
    descripcion:
      'Descubre un oasis verde en pleno Desierto de Atacama: báñate en las aguas semi-termales de la Cocha Resbaladero, visita el histórico Lagar de Matilla y prueba el famoso limón y mango de Pica.'
  },
  {
    id: 5,
    nombre: 'City Tour Histórico de Iquique',
    categoria: 'Cultura',
    duracion: '3 horas',
    precio: 15000,
    max_personas: 20,
    imagen: 'img/baquedanoiqq.jpg',
    galeria: ['img/baquedanoiqq.jpg', 'img/iqq.jpg', 'img/skyviewiqq.jpg'],
    horarios: ['10:00 - 13:00', '16:00 - 19:00'],
    ubicacion: 'Inicio en Plaza Arturo Prat (frente a la Torre Reloj), Iquique',
    incluye: [
      'Guía patrimonial especializado',
      'Recorrido a pie por Plaza Prat, Teatro Municipal y Paseo Baquedano',
      'Visita exterior al Palacio Astoreca y Muelle de Pasajeros',
      'Mapa ilustrado del casco histórico'
    ],
    no_incluye: ['Entradas interiores a museos opcionales', 'Consumiciones en cafés del Paseo Baquedano'],
    recomendaciones: ['Apto para todas las edades y movilidad familiar', 'Ritmo tranquilo con pausas para fotografías'],
    que_llevar: [
      'Calzado cómodo para caminar',
      'Gorro y protector solar',
      'Botella de agua reutilizable',
      'Cámara fotográfica o celular con carga'
    ],
    guia_id: 2,
    guia_nombre: 'Camila Rojas',
    calificacion_promedio: 4.0,
    total_resenas: 1,
    descripcion:
      'Camina por el corazón histórico de Iquique recorriendo la emblemática calle Baquedano, las casonas de pino oregón de la época salitrera, el Teatro Municipal y la costa.'
  },
  {
    id: 6,
    nombre: 'Kayak en Playa Cavancha',
    categoria: 'Aventura',
    duracion: '2 horas',
    precio: 20000,
    max_personas: 8,
    imagen: 'img/kayakiqq.jpg',
    galeria: ['img/kayakiqq.jpg', 'img/iqq.jpg', 'img/skyviewiqq.jpg'],
    horarios: ['09:00 - 11:00', '11:30 - 13:30', '15:30 - 17:30'],
    ubicacion: 'Sector sur de Playa Cavancha (frente a Península), Iquique',
    incluye: [
      'Kayak individual o doble estable',
      'Chaleco salvavidas certificado y remo',
      'Charla técnica de remo y seguridad en mar',
      'Guía acompañante en el agua',
      'Bolsa estanca compartida para objetos pequeños'
    ],
    no_incluye: ['Traje de neopreno (opcional por arriendo local)', 'Estacionamiento vehicular'],
    recomendaciones: [
      'Saber nadar básico o sentirse cómodo en el agua',
      'No requiere experiencia previa en kayak',
      'Mantener distancia respetuosa con la fauna marina'
    ],
    que_llevar: [
      'Ropa deportiva que pueda mojarse o traje de baño',
      'Polera manga larga con filtro UV',
      'Sandalias ajustables o escarpines',
      'Toalla y muda de ropa seca'
    ],
    guia_id: 1,
    guia_nombre: 'Matías Mamani',
    calificacion_promedio: 5.0,
    total_resenas: 1,
    descripcion:
      'Rema por las aguas tranquilas de Playa Cavancha bordeando la península y los roqueríos costeros donde habitualmente descansan lobos marinos, pelícanos y aves marinas.'
  }
];

export const DESTINOS_TARAPACA = [
  {
    id: 1,
    nombre: 'Cerro Dragón',
    zona: 'Iquique Urbano',
    imagen: 'img/cerrodragoniqq.jpg',
    descripcion: 'La duna urbana más grande del mundo, santuario natural ideal para el sandboard y atardeceres sobre el Pacífico.',
    tourId: 1
  },
  {
    id: 2,
    nombre: 'Playa Cavancha',
    zona: 'Borde Costero',
    imagen: 'img/kayakiqq.jpg',
    descripcion: 'Bahía de aguas templadas y tranquilas durante todo el año, perfecta para kayak, surf y paseos por la península.',
    tourId: 6
  },
  {
    id: 3,
    nombre: 'Oficina Salitrera Humberstone',
    zona: 'Pampa del Tamarugal',
    imagen: 'img/Humberstoneiqq.jpg',
    descripcion: 'Patrimonio de la Humanidad UNESCO que conserva intacto el legado histórico de la época de oro del salitre.',
    tourId: 2
  },
  {
    id: 4,
    nombre: 'Oasis de Pica y Matilla',
    zona: 'Tamarugal / Precordillera',
    imagen: 'img/picaiqq.jpg',
    descripcion: 'Famoso oasis desértico con cochas de aguas semi-termales, lagares históricos y los célebres limones y mangos de Pica.',
    tourId: 4
  },
  {
    id: 5,
    nombre: 'Plaza Prat y Calle Baquedano',
    zona: 'Centro Histórico',
    imagen: 'img/baquedanoiqq.jpg',
    descripcion: 'Conjunto patrimonial de arquitectura georgiana en pino oregón, presidido por la Torre Reloj y el Teatro Municipal.',
    tourId: 5
  },
  {
    id: 6,
    nombre: 'Alto Hospicio y Costa Aérea',
    zona: 'Cordillera de la Costa',
    imagen: 'img/parapenteiqq.jpg',
    descripcion: 'Acantilados con condiciones térmicas privilegiadas mundialmente para el vuelo libre en parapente sobre Iquique.',
    tourId: 3
  }
];

export const PREGUNTAS_FRECUENTES = [
  {
    id: 1,
    categoria: 'Reservas',
    pregunta: '¿Cómo realizo una reserva en Sarwiri Tours?',
    respuesta:
      'Solo debes elegir tu tour en el catálogo, seleccionar la fecha disponible, horario de salida y cantidad de personas, y completar tus datos de contacto en el formulario de reserva. Al confirmar, recibirás un código de reserva y podrás ver el estado en tu Panel de Usuario.'
  },
  {
    id: 2,
    categoria: 'Reservas',
    pregunta: '¿Necesito crear una cuenta para reservar o guardar favoritos?',
    respuesta:
      'Sí, contar con tu cuenta gratuita te permite asociar tus reservas a tu historial, cancelar o consultar estados desde el Panel de Usuario, guardar favoritos de forma permanente y publicar reseñas verificadas sobre tus experiencias y guías.'
  },
  {
    id: 3,
    categoria: 'Reservas',
    pregunta: '¿Con cuánta anticipación debo reservar un tour?',
    respuesta:
      'Recomendamos reservar con al menos 24 a 48 horas de anticipación, especialmente para actividades con cupos limitados como Parapente (máx. 4 personas) o Kayak (máx. 8 personas) durante fines de semana y temporada alta.'
  },
  {
    id: 4,
    categoria: 'Cancelaciones',
    pregunta: '¿Puedo cancelar o reprogramar mi reserva?',
    respuesta:
      'Sí. Puedes cancelar sin costo hasta 24 horas antes del inicio del tour directamente desde tu Panel de Usuario o escribiéndonos por WhatsApp con tu código de reserva.'
  },
  {
    id: 5,
    categoria: 'Cancelaciones',
    pregunta: '¿Qué ocurre si el clima impide realizar una actividad como parapente o kayak?',
    respuesta:
      'La seguridad es nuestra prioridad. Si la autoridad marítima o aeronáutica suspende condiciones de vuelo o navegación por viento o marejadas, te ofreceremos reprogramación prioritaria sin costo o la devolución del 100% de tu reserva.'
  },
  {
    id: 6,
    categoria: 'Pagos',
    pregunta: '¿Qué medios de pago aceptan y cuándo se realiza el cobro?',
    respuesta:
      'Al enviar tu reserva en línea, tu cupo queda pre-reservado en estado "Pendiente". Nuestro equipo te contactará por correo o WhatsApp para confirmar y gestionar el pago mediante transferencia bancaria, tarjetas de débito/crédito o efectivo el día del tour.'
  },
  {
    id: 7,
    categoria: 'Pagos',
    pregunta: '¿Los precios mostrados incluyen entradas a parques o museos?',
    respuesta:
      'Cada tour detalla explícitamente en su ficha las secciones "Qué incluye" y "Qué no incluye". Por ejemplo, en Humberstone y Oasis de Pica los tickets de ingreso a los recintos se cancelan directamente en boletería en efectivo.'
  },
  {
    id: 8,
    categoria: 'Horarios',
    pregunta: '¿Con cuánta anticipación debo presentarme en el punto de encuentro?',
    respuesta:
      'Pedimos llegar 15 minutos antes de la hora de inicio indicada en tu reserva. En la ficha de cada tour encontrarás la ubicación exacta de encuentro y los bloques horarios disponibles.'
  },
  {
    id: 9,
    categoria: 'Condiciones',
    pregunta: '¿Los tours requieren experiencia previa o condición física especial?',
    respuesta:
      'Nuestros recorridos culturales y sandboard inicial son aptos para principiantes. Para Parapente existe un rango de peso de 35 kg a 105 kg, y para Kayak es recomendable saber nadar de forma básica. Revisa las recomendaciones específicas dentro de cada tour.'
  },
  {
    id: 10,
    categoria: 'Condiciones',
    pregunta: '¿Los guías están certificados y hablan otros idiomas?',
    respuesta:
      'Sí. Todos nuestros guías cuentan con acreditación regional y experiencia comprobada. En la sección "Guías Turísticos" puedes revisar el perfil de cada guía, sus especialidades, certificaciones, idiomas (Español, Inglés, Francés, Portugués) y calificaciones de otros viajeros.'
  }
];
