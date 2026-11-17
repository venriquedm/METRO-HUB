/**
 * METRO-HUB - Mock Data de Negocio
 * Datos oficiales de marca, espacios, tarifas, planes y disponibilidad
 */

const METRO_HUB_DATA = {
  business: {
    name: "METRO-HUB",
    legalName: "Metro Hub Coworking Space C.A.",
    location: "CC Paseo Las Mercedes, Piso 2, Av. Pedro Eraso, urb. Las Mercedes, Caracas, Venezuela",
    shortAddress: "Paseo Las Mercedes, Piso 2, Caracas",
    email: "info@metrohubs.net",
    phone: "+58 412 9524091",
    landline: "0212 9924333",
    whatsappNumber: "584129524091",
    instagram: "@metrohub.cs",
    slogan: "Tu centro de operaciones",
    purpose: "Conectar a profesionales, empresas y emprendedores en un entorno moderno y eficiente que impulse la productividad, la colaboración y el crecimiento de sus negocios.",
    vatNotice: "Precios no incluyen IVA",
    schedule: {
      weekdays: "Lunes a Viernes: 8:00 am – 9:00 pm",
      weekends: "Fines de semana y feriados: 9:00 am – 8:00 pm",
      privateOffices: "Oficinas privadas: acceso extendido de 7:30 am a 9:00 pm"
    }
  },

  amenities: [
    {
      id: "wifi",
      name: "Wi-Fi de Alta Velocidad",
      desc: "Fibra simétrica de alta redundancia, 500 Mbps con backup permanente.",
      icon: "wifi"
    },
    {
      id: "coffee",
      name: "Café e Hidratación Ilimitados",
      desc: "Estación de café gourmet venezolano, infusiones naturales y agua purificada.",
      icon: "coffee"
    },
    {
      id: "booths",
      name: "Cabinas Telefónicas Privadas",
      desc: "Espacios insonorizados para videollamadas y llamadas confidenciales sin interrupciones.",
      icon: "phone-call"
    },
    {
      id: "printing",
      name: "Centro de Impresión y Copiado",
      desc: "Impresoras láser b/n y color de alta calidad listas para tus documentos.",
      icon: "printer"
    },
    {
      id: "biometrics",
      name: "Acceso con Huella Biométrica",
      desc: "Seguridad 24/7 y control de acceso automatizado en puertas principales.",
      icon: "fingerprint"
    },
    {
      id: "ac",
      name: "Aire Acondicionado Central",
      desc: "Climatización constante y óptima en cada rincón para máxima concentración.",
      icon: "wind"
    },
    {
      id: "cleaning",
      name: "Limpieza Diaria Continua",
      desc: "Protocolos rigurosos de higiene, desinfección y orden permanente.",
      icon: "sparkles"
    },
    {
      id: "facilities",
      name: "Instalaciones al Día",
      desc: "Mobiliario ergonómico, césped sintético relajante y soporte técnico local.",
      icon: "shield-check"
    }
  ],

  spaces: [
    {
      id: "beijing",
      name: "Sala Beijing",
      category: "sala",
      capacityMin: 1,
      capacityMax: 6,
      capacityTable: 6,
      capacityChairs: 6,
      hourlyRate: 15,
      image: "assets/img/sala-reuniones.jpg",
      badge: "Ideal para juntas pequeñas",
      description: "Espacio ejecutivo privado equipado para sesiones de trabajo ágiles, entrevistas y juntas directivas de hasta 6 personas.",
      includes: [
        "Pizarrón acrílico y marcadores",
        "Video Beam HD / Conexión HDMI/Type-C",
        "Wi-Fi corporativo de alta velocidad",
        "Café e hidratación ilimitados",
        "Sillas ergonómicas y mesa de reunión"
      ]
    },
    {
      id: "londres",
      name: "Sala Londres",
      category: "sala",
      capacityMin: 1,
      capacityMax: 15,
      capacityTable: 12,
      capacityChairs: 15,
      hourlyRate: 35,
      image: "assets/img/sala-reuniones.jpg",
      badge: "Directorio & Presentaciones",
      description: "Sala ejecutiva premium con mesa de directorio para 12 personas y sillería perimetral para 15 asistentes, climatización y pantalla de alta definición.",
      includes: [
        "Pantalla o video beam HD para presentaciones",
        "Wi-Fi corporativo de alta velocidad",
        "Café e hidratación ilimitados",
        "Pizarrón acrílico y marcadores",
        "Sillas y mesa ejecutiva"
      ]
    },
    {
      id: "tokio",
      name: "Sala Tokio",
      category: "sala",
      capacityMin: 1,
      capacityMax: 15,
      capacityTable: 12,
      capacityChairs: 15,
      hourlyRate: 35,
      image: "assets/img/sala-reuniones.jpg",
      badge: "Reuniones de impacto",
      description: "Diseñada para capacitaciones grupales, talleres dinámicos y reuniones de equipo de hasta 15 personas con conectividad total.",
      includes: [
        "Pantalla o video beam HD",
        "Wi-Fi corporativo de alta velocidad",
        "Café e hidratación ilimitados",
        "Pizarrón acrílico y marcadores",
        "Sillas ergonómicas y mesa de directorio"
      ]
    },
    {
      id: "berlin",
      name: "Sala Berlín",
      category: "sala",
      capacityMin: 1,
      capacityMax: 15,
      capacityTable: 12,
      capacityChairs: 15,
      hourlyRate: 35,
      image: "assets/img/sala-reuniones.jpg",
      badge: "Sesiones estratégicas",
      description: "Amplitud y tecnología avanzada para presentaciones corporativas y mesas de trabajo de hasta 15 personas.",
      includes: [
        "Pantalla o video beam HD",
        "Wi-Fi corporativo de alta velocidad",
        "Café e hidratación ilimitados",
        "Pizarrón acrílico y marcadores",
        "Sillas y mesas de trabajo"
      ]
    },
    {
      id: "area-social",
      name: "Área Social & Networking",
      category: "social",
      capacityMin: 1,
      capacityMax: 25,
      capacityTable: 16,
      capacityChairs: 25,
      hourlyRate: 55,
      image: "assets/img/coworking-turf-red-chairs.jpg",
      badge: "Ambiente distendido",
      description: "Nuestra icónica zona sobre césped sintético con bancos vinotinto corridos, mesas negras y sillas rojas de diseño. Perfecta para meetups, after-offices y dinámicas de grupo hasta 25 personas.",
      includes: [
        "Césped sintético y sofás vinotinto exclusivos",
        "Capacidad hasta 25 personas sentadas",
        "Barra de café y refrigerios cercana",
        "Iluminación cálida regulable",
        "Wi-Fi de alta densidad para eventos"
      ]
    },
    {
      id: "gran-salon",
      name: "Gran Salón de Conferencias",
      category: "conferencia",
      capacityMin: 1,
      capacityMax: 190,
      capacityTable: null,
      capacityChairs: 190,
      hourlyRate: null,
      hourlyRateCustom: "Tarifa a confirmar con asesor",
      image: "assets/img/area-social-open.jpg",
      badge: "Hasta 190 personas",
      description: "El espacio más imponente de Las Mercedes para conferencias masivas, asambleas, lanzamientos de producto y foros empresariales.",
      includes: [
        "Capacidad hasta 190 personas en silletería",
        "Escenario, podio y atril institucional",
        "Sistema de sonido profesional para eventos",
        "Doble proyección sincronizada y operadores técnicos",
        "Tarifa a confirmar con asesor comercial",
        "Área anexa para acreditación y coffee break"
      ]
    },
    {
      id: "hotdesk-flex",
      name: "Day Pass (Escritorio Flexible)",
      category: "coworking-dia",
      capacityMin: 1,
      capacityMax: 1,
      hourlyRate: null,
      dayRate: 10,
      image: "assets/img/daypass-desk.jpg",
      badge: "Tu día productivo",
      description: "Llega, elige tu puesto favorito en el área abierta y empieza a producir con todo incluido de 8:00 am a 9:00 pm.",
      includes: [
        "Acceso de 8:00 am a 9:00 pm",
        "Wi-Fi ilimitado de máxima velocidad",
        "Cabinas privadas de llamadas",
        "Café e hidratación gourmet ilimitados",
        "5 impresiones en b/n"
      ]
    },
    {
      id: "escritorio-fijo-space",
      name: "Escritorio Fijo Dedicado",
      category: "coworking-mes",
      capacityMin: 1,
      capacityMax: 1,
      hourlyRate: null,
      monthRate: 200,
      image: "assets/img/escritorios-fijos.jpg",
      badge: "El más completo",
      description: "Tu propio escritorio reservado con cajonera con llave, silla ergonómica de oficina y vista al arbolado de Las Mercedes.",
      includes: [
        "Puesto fijo permanente 100% exclusivo",
        "Gavetero personal con llave de seguridad",
        "2 horas semanales en sala multiusos",
        "2 cupones de invitados al mes",
        "30 impresiones al mes",
        "Café e hidratación premium ilimitados"
      ]
    },
    {
      id: "oficina-privada-space",
      name: "Oficinas Privadas Corporativas",
      category: "coworking-mes",
      capacityMin: 2,
      capacityMax: 12,
      hourlyRate: null,
      monthRate: null,
      monthRateCustom: "Consultar con un asesor",
      image: "assets/img/hero-coworking.jpg",
      badge: "Máxima privacidad",
      description: "Módulos privados cerrados para empresas y equipos en crecimiento. Acceso desde las 7:30 am, cerradura biométrica y horas de sala incluidas.",
      includes: [
        "Acceso extendido 7:30 am – 9:00 pm",
        "8 horas mensuales en salas de reunión",
        "30 impresiones al mes por puesto",
        "Café e hidratación ilimitados para tu equipo",
        "Presencia y domicilio fiscal corporativo"
      ]
    }
  ],

  hourlyRateTiers: [
    { people: "6-8 personas", rate: 20, min: 1, max: 8 },
    { people: "10 personas", rate: 30, min: 9, max: 10 },
    { people: "20 personas", rate: 40, min: 11, max: 20 },
    { people: "25 personas", rate: 50, min: 21, max: 25 },
    { people: "30 personas", rate: 60, min: 26, max: 30 },
    { people: "35 personas", rate: 70, min: 31, max: 35 },
    { people: "40 personas", rate: 80, min: 36, max: 40 },
    { people: "45 personas", rate: 90, min: 41, max: 45 },
    { people: "50 personas", rate: 100, min: 46, max: 50 },
    { people: "Más de 60 personas", rate: 250, customRate: "$250–$300 todo incluido (a confirmar con asesor)", min: 51, max: 190 }
  ],

  plans: [
    {
      id: "daypass",
      name: "Day Pass",
      subtitle: "Escritorio flexible",
      rentalType: "day",
      priceUSD: 10,
      pricePeriod: "por día",
      badge: "De tu trabajo a todas partes",
      isPopular: false,
      description: "La solución perfecta para un día de trabajo enfocado sin compromisos a largo plazo.",
      features: [
        { text: "Wi-Fi ilimitado de 500 Mbps", included: true },
        { text: "Acceso total a instalaciones (8:00 am – 9:00 pm)", included: true },
        { text: "Cabinas telefónicas privadas", included: true },
        { text: "Café e hidratación ilimitados", included: true },
        { text: "5 impresiones incluidas", included: true },
        { text: "Horas de sala de reunión", included: false },
        { text: "Cupones para invitados", included: false }
      ],
      ctaText: "Elegir Day Pass"
    },
    {
      id: "plan10",
      name: "Plan de 10 Días",
      subtitle: "Paquete flexible de 10 pases",
      rentalType: "day",
      priceUSD: 80,
      pricePeriod: "paquete",
      badge: "Ahorra $20",
      isPopular: false,
      description: "10 accesos diarios que puedes usar cuando quieras durante 60 días hábiles.",
      features: [
        { text: "10 pases independientes (equivalente a $8/día)", included: true },
        { text: "Wi-Fi ilimitado de alta velocidad", included: true },
        { text: "Acceso a instalaciones (8:00 am – 9:00 pm)", included: true },
        { text: "Cabinas telefónicas privadas", included: true },
        { text: "Café e hidratación ilimitados", included: true },
        { text: "10 impresiones incluidas", included: true },
        { text: "Horas de sala de reunión", included: false }
      ],
      ctaText: "Elegir Plan 10 Días"
    },
    {
      id: "compartido",
      name: "Espacio Compartido",
      subtitle: "Membresía mensual flexible",
      rentalType: "month",
      priceUSD: 180,
      pricePeriod: "/mes",
      badge: "Nómadas & Startups",
      isPopular: false,
      description: "Tu puesto flexible garantizado todo el mes en nuestros espacios abiertos y colaborativos.",
      features: [
        { text: "Acceso ilimitado de Lun–Vie 8:00 am – 9:00 pm y fines de semana", included: true },
        { text: "Wi-Fi corporativo de alta velocidad", included: true },
        { text: "Café gourmet e hidratación ilimitados", included: true },
        { text: "15 impresiones al mes", included: true },
        { text: "1 hora semanal en salas de reunión", included: true },
        { text: "Cabinas privadas para videollamadas", included: true },
        { text: "Cupones de invitados", included: false }
      ],
      ctaText: "Elegir Espacio Compartido"
    },
    {
      id: "fijo",
      name: "Escritorio Fijo",
      subtitle: "Tu estación fija dedicada",
      rentalType: "month",
      priceUSD: 200,
      pricePeriod: "/mes",
      badge: "El más completo",
      isPopular: true,
      description: "Tu mesa de trabajo propia con cajonera con llave, silla ergonómica y beneficios ejecutivos.",
      features: [
        { text: "Puesto fijo garantizado y exclusivo", included: true },
        { text: "Gavetero personal con llave de seguridad", included: true },
        { text: "Acceso extendido 8:00 am – 9:00 pm todos los días", included: true },
        { text: "Café gourmet e hidratación ilimitados", included: true },
        { text: "30 impresiones al mes", included: true },
        { text: "2 horas semanales en sala multiusos", included: true },
        { text: "2 cupones para invitados al mes", included: true }
      ],
      ctaText: "Elegir Escritorio Fijo"
    },
    {
      id: "oficina",
      name: "Oficina Privada",
      subtitle: "Espacios de 2 a 12 puestos",
      rentalType: "month",
      priceUSD: null,
      priceCustom: "Consultar con un asesor",
      pricePeriod: "a cotizar",
      badge: "Equipos & Corporativos",
      isPopular: false,
      description: "Oficinas cerradas llave en mano para empresas que exigen privacidad, biometría y representatividad.",
      features: [
        { text: "Oficina cerrada privada con cerradura inteligente", included: true },
        { text: "Acceso temprano extendido: 7:30 am – 9:00 pm", included: true },
        { text: "Café e hidratación ilimitados para todo el equipo", included: true },
        { text: "30 impresiones al mes por puesto asignado", included: true },
        { text: "8 horas mensuales en salas de reunión", included: true },
        { text: "Domicilio fiscal y comercial incluido", included: true },
        { text: "Mobiliario y climatización exclusiva", included: true }
      ],
      ctaText: "Consultar con un asesor"
    }
  ],

  // Plano de planta interactivo del Piso 2 para Escritorio Fijo y Oficinas Privadas
  floorPlan: {
    title: "Piso 2 - CC Paseo Las Mercedes",
    zones: [
      { id: "zone-turf", name: "Zona Grama & Social (Área Abierta)" },
      { id: "zone-desks", name: "Zona Escritorios Dedicados (Ventanal Norte)" },
      { id: "zone-offices", name: "Módulo Oficinas Privadas" },
      { id: "zone-meeting", name: "Salas de Reunión 1-4" }
    ],
    desks: [
      { id: "D-01", name: "Puesto 01", zone: "Ventanal", status: "occupied", occupiedBy: "Empresa Financiera" },
      { id: "D-02", name: "Puesto 02", zone: "Ventanal", status: "occupied", occupiedBy: "Agencia Creativa" },
      { id: "D-03", name: "Puesto 03", zone: "Ventanal", status: "available", features: "Vista panorámica, toma eléctrica doble" },
      { id: "D-04", name: "Puesto 04", zone: "Ventanal", status: "available", features: "Vista panorámica, toma eléctrica doble" },
      { id: "D-05", name: "Puesto 05", zone: "Central", status: "available", features: "Junto a cabina telefónica 1" },
      { id: "D-06", name: "Puesto 06", zone: "Central", status: "occupied", occupiedBy: "Consultor TI" },
      { id: "D-07", name: "Puesto 07", zone: "Silenciosa", status: "available", features: "Zona silenciosa, luz natural indirecta" },
      { id: "D-08", name: "Puesto 08", zone: "Silenciosa", status: "available", features: "Zona silenciosa, luz natural indirecta" },
      { id: "D-09", name: "Puesto 09", zone: "Césped", status: "occupied", occupiedBy: "Startup Fintech" },
      { id: "D-10", name: "Puesto 10", zone: "Césped", status: "available", features: "Cerca de estación de café gourmet" },
      { id: "D-11", name: "Puesto 11", zone: "Césped", status: "available", features: "Cerca de estación de café gourmet" },
      { id: "D-12", name: "Puesto 12", zone: "Ventanal", status: "occupied", occupiedBy: "Abogado Corporativo" }
    ],
    offices: [
      { id: "OF-A", name: "Oficina A (4 puestos)", capacity: 4, status: "occupied", occupiedBy: "Holding de Inversiones" },
      { id: "OF-B", name: "Oficina B (6 puestos)", capacity: 6, status: "available", features: "Vista exterior, aire acondicionado propio" },
      { id: "OF-C", name: "Oficina C (8 puestos)", capacity: 8, status: "available", features: "Mesa de reuniones interna, biometría" },
      { id: "OF-D", name: "Oficina Ejecutiva (2 puestos)", capacity: 2, status: "occupied", occupiedBy: "Directorio Regional" }
    ]
  },

  // Perfiles de público objetivo (Pilares del manual)
  targetAudience: [
    {
      id: "freelancers",
      title: "Profesionales Independientes y Nómadas Digitales",
      subtitle: "Freelancers, consultores, creativos y trabajadores remotos",
      description: "Supera las limitaciones del trabajo en casa o las cafeterías. Disfruta de flexibilidad de horarios, Wi-Fi simétrico infalible, café premium y una comunidad dinámica para conectar con proyectos de alto valor.",
      highlight: "Flexibilidad total y ambiente enfocado",
      tag: "Independientes"
    },
    {
      id: "startups",
      title: "Emprendedores y Startups en Crecimiento",
      subtitle: "Equipos jóvenes y empresas emergentes",
      description: "Infraestructura corporativa sólida sin asumir los costos fijos ni la rigidez de un contrato de alquiler tradicional. Proyecta una imagen impecable ante tus clientes e inversores en pleno corazón de Las Mercedes.",
      highlight: "Escalabilidad sin contratos forzosos",
      tag: "Startups"
    },
    {
      id: "corporates",
      title: "Empresas Consolidadas y Equipos Corporativos",
      subtitle: "Compañías estructuradas y sedes satélite",
      description: "Soluciones de trabajo híbrido, salas de conferencia ejecutivas y oficinas privadas llave en mano. Atención a directores, capacitaciones masivas para hasta 190 personas y privacidad garantizada.",
      highlight: "Privacidad, representatividad y servicio 360°",
      tag: "Corporativo"
    }
  ],

  // Testimonios de la comunidad METRO-HUB
  testimonials: [
    {
      quote: "METRO-HUB cambió el ritmo de mi negocio. El ambiente sobre el césped sintético y las salas de reunión le dan a mis clientes una impresión corporativa insuperable en Caracas.",
      name: "Mariana Villasmil",
      role: "Directora de Operaciones · Nova Media",
      plan: "Escritorio Fijo",
      avatar: "MV"
    },
    {
      quote: "La velocidad del Wi-Fi y no tener que preocuparme por cortes de luz ni café nos permite concentrarnos 100% en el código de nuestra app.",
      name: "Carlos Eduardo Mendoza",
      role: "Lead Developer · PagoFácil VE",
      plan: "Espacio Compartido",
      avatar: "CM"
    },
    {
      quote: "Alquilamos frecuentemente la Sala de 20 personas para nuestras juntas mensuales y capacitaciones. La atención del equipo y la puntualidad técnica son impecables.",
      name: "Ing. Roberto Albornoz",
      role: "Gerente General · Asesores & Co.",
      plan: "Salas de Reunión por Hora",
      avatar: "RA"
    }
  ],

  // Reservas simuladas en el sistema para la pantalla "Mis Reservas"
  initialReservations: [
    {
      id: "MH-8491",
      code: "MH-8491",
      type: "hour",
      spaceName: "Sala de Reuniones 2",
      dateFormatted: "18 Nov 2026",
      timeFormatted: "10:00 am – 1:00 pm (3 horas)",
      people: 10,
      subtotal: 90,
      isPriceConfirmed: true,
      status: "pending",
      statusLabel: "Pendiente de confirmación",
      customerName: "Valeria Gómez",
      customerPhone: "+58 412 8891234",
      createdAt: "Hoy, 10:30 am"
    },
    {
      id: "MH-8210",
      code: "MH-8210",
      type: "day",
      spaceName: "Day Pass (Escritorio Flexible)",
      dateFormatted: "20 Nov 2026",
      timeFormatted: "Jornada completa (8:00 am – 9:00 pm)",
      people: 1,
      subtotal: 10,
      isPriceConfirmed: true,
      status: "confirmed",
      statusLabel: "Confirmada por asesor",
      customerName: "Alejandro Silva",
      customerPhone: "+58 414 3004567",
      createdAt: "Ayer, 4:15 pm"
    },
    {
      id: "MH-7945",
      code: "MH-7945",
      type: "month",
      spaceName: "Escritorio Fijo (Puesto D-03)",
      dateFormatted: "01 Dic 2026 – 31 Dic 2026 (1 mes)",
      timeFormatted: "Acceso ilimitado 8:00 am – 9:00 pm",
      people: 1,
      subtotal: 200,
      isPriceConfirmed: true,
      status: "confirmed",
      statusLabel: "Confirmada por asesor",
      customerName: "Carlos Eduardo Mendoza",
      customerPhone: "+58 424 1225569",
      createdAt: "10 Nov 2026"
    }
  ],

  // Escenarios demo rápidos listos para probar (según requerimiento de la consigna)
  demoScenarios: {
    scenario1: {
      label: "Sala 10 pers · 3 horas",
      type: "hour",
      spaceId: "sala-2",
      peopleCount: 10,
      date: "2026-11-20",
      startHour: 10,
      hoursCount: 3,
      stepTarget: 2
    },
    scenario2: {
      label: "Day Pass (1 día)",
      type: "day",
      planId: "daypass",
      date: "2026-11-17",
      stepTarget: 2
    },
    scenario3: {
      label: "Escritorio Fijo Mensual",
      type: "month",
      planId: "fijo",
      seatId: "D-03",
      monthsCount: 1,
      startDate: "2026-12-01",
      stepTarget: 2
    }
  }
};

// Exponer globalmente
window.METRO_HUB_DATA = METRO_HUB_DATA;
