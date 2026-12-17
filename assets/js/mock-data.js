(function(window) {
  'use strict';

  const ambientePhotos = [
    'assets/img/espacios/lobbys-y-recepcion/img-4226.jpg',
    'assets/img/espacios/lobbys-y-recepcion/img-4245.jpg',
    'assets/img/espacios/lobbys-y-recepcion/img-4237.jpg',
    'assets/img/espacios/lobbys-y-recepcion/img-4238.jpg',
    'assets/img/espacios/lobbys-y-recepcion/f4655ee8-ebc2-4687-be1e-8270c552c59c.jpg'
  ];

  const fixedDesksPhotos = [
    'assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg',
    'assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg',
    'assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg',
    'assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg',
    'assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg'
  ];

  const spaces = [
    {
      id: 'area-social', nombre: 'Área Social', slug: 'area-social', categoria: 'area-social', tipo: 'social',
      capacidad_max: 25, capacidad_mesa: '~10 mesas', capacidad_sillas: '28 sillas y 6 muebles',
      elegible_bolsa_horas: false, total_desks: 0,
      equipamiento: ['Agua/café', 'Wi-Fi ilimitado', 'Cabina telefónica privada', 'Zona lounge', 'Mesas de trabajo'],
      descripcion: 'Espacio versátil para coworking individual (Day Pass y Freelancers) o alquiler privado por horas para eventos de hasta 25 personas.',
      cover_image: 'assets/img/espacios/area-social/img-4241.jpg',
      gallery_images: [
        'assets/img/espacios/area-social/img-4241.jpg',
        'assets/img/espacios/area-social/img-4240.jpg',
        'assets/img/espacios/area-social/img-4231.jpg',
        'assets/img/espacios/area-social/img-4232.jpg',
        'assets/img/espacios/area-social/area-social.jpg',
        'assets/img/espacios/area-social/img-4239.jpg',
        'assets/img/espacios/area-social/055dcc45-77d9-4974-a2a7-cfb721384651.jpg'
      ],
      fotos: [
        'assets/img/espacios/area-social/img-4241.jpg',
        'assets/img/espacios/area-social/img-4240.jpg',
        'assets/img/espacios/area-social/img-4231.jpg',
        'assets/img/espacios/area-social/img-4232.jpg',
        'assets/img/espacios/area-social/area-social.jpg',
        'assets/img/espacios/area-social/img-4239.jpg',
        'assets/img/espacios/area-social/055dcc45-77d9-4974-a2a7-cfb721384651.jpg'
      ],
      activo: true
    },
    {
      id: 'espacio-compartido', nombre: 'Zona Compartida – Escritorios Fijos', slug: 'zona-compartida-escritorios-fijos',
      categoria: 'coworking', tipo: 'coworking',
      capacidad_max: 6, capacidad_mesa: '6 escritorios fijos', capacidad_sillas: '6 sillas ergonómicas',
      elegible_bolsa_horas: false, total_desks: 6,
      equipamiento: ['Escritorio fijo con división', 'Wi-Fi ilimitado', 'Hidratación ilimitada', 'Huella biométrica', '4h de sala/mes (Beijing/Londres)'],
      descripcion: 'Zona compartida con 6 escritorios fijos dedicados, disponible por escritorio individual ($180/mes) o Plan Equipo hasta 6 personas ($850/mes).',
      cover_image: fixedDesksPhotos[0],
      gallery_images: fixedDesksPhotos.slice(),
      fotos: fixedDesksPhotos.slice(),
      activo: true
    },
    {
      id: 'beijing', nombre: 'Sala Beijing', slug: 'sala-beijing', categoria: 'salas', tipo: 'sala',
      capacidad_max: 6, capacidad_mesa: '1 mesa', capacidad_sillas: '6 sillas',
      elegible_bolsa_horas: true, total_desks: 0,
      equipamiento: ['Agua/café', 'Wi-Fi', 'Pantalla TV', 'Pizarrón'],
      descripcion: 'Sala privada para reuniones ejecutivas, entrevistas y asesorías de hasta 6 personas. Elegible para Bolsa de Horas.',
      cover_image: 'assets/img/espacios/sala-beijing/sala-beijing-2.jpg',
      gallery_images: [
        'assets/img/espacios/sala-beijing/sala-beijing-2.jpg',
        'assets/img/espacios/sala-beijing/beijing.jpg',
        'assets/img/espacios/sala-beijing/63bf499f-3bba-49a3-889d-0d9a7e5bc45f.jpg',
        'assets/img/espacios/sala-beijing/7dc9ab91-f711-4228-9522-21c9f20275f7.jpg',
        'assets/img/espacios/sala-beijing/sala-beijing.jpg'
      ],
      fotos: [
        'assets/img/espacios/sala-beijing/sala-beijing-2.jpg',
        'assets/img/espacios/sala-beijing/beijing.jpg',
        'assets/img/espacios/sala-beijing/63bf499f-3bba-49a3-889d-0d9a7e5bc45f.jpg',
        'assets/img/espacios/sala-beijing/7dc9ab91-f711-4228-9522-21c9f20275f7.jpg',
        'assets/img/espacios/sala-beijing/sala-beijing.jpg'
      ],
      activo: true
    },
    {
      id: 'londres', nombre: 'Sala Londres', slug: 'sala-londres', categoria: 'salas', tipo: 'sala',
      capacidad_max: 15, capacidad_mesa: '1 a 6 mesas', capacidad_sillas: '12 a 20 sillas',
      elegible_bolsa_horas: true, total_desks: 0,
      equipamiento: ['Agua/café', 'Wi-Fi', 'Pantalla/Video beam', 'Pizarrón'],
      descripcion: 'Sala ejecutiva configurable para reuniones y presentaciones de hasta 15 personas. Elegible para Bolsa de Horas.',
      cover_image: 'assets/img/espacios/sala-londres/7c4a3b6c-2c0e-4060-89ed-6109c0b340f9.jpg',
      gallery_images: [
        'assets/img/espacios/sala-londres/7c4a3b6c-2c0e-4060-89ed-6109c0b340f9.jpg',
        'assets/img/espacios/sala-londres/05d1ff96-c195-4503-a966-37ab07372c1f.jpg',
        'assets/img/espacios/sala-londres/sala-londres-2.jpg',
        'assets/img/espacios/sala-londres/sala-londres.jpg'
      ],
      fotos: [
        'assets/img/espacios/sala-londres/7c4a3b6c-2c0e-4060-89ed-6109c0b340f9.jpg',
        'assets/img/espacios/sala-londres/05d1ff96-c195-4503-a966-37ab07372c1f.jpg',
        'assets/img/espacios/sala-londres/sala-londres-2.jpg',
        'assets/img/espacios/sala-londres/sala-londres.jpg'
      ],
      activo: true
    },
    {
      id: 'tokio', nombre: 'Sala Tokio', slug: 'sala-tokio', categoria: 'salas', tipo: 'sala',
      capacidad_max: 15, capacidad_mesa: '0 a 4 mesas', capacidad_sillas: '10 a 15 sillas',
      elegible_bolsa_horas: false, total_desks: 0,
      equipamiento: ['Agua/café', 'Wi-Fi', 'Pantalla/Video beam', 'Pizarrón'],
      descripcion: 'Sala flexible para capacitaciones, reuniones híbridas y dinámicas de equipo.',
      cover_image: 'assets/img/espacios/sala-tokio/sala-tokio.jpg',
      gallery_images: ['assets/img/espacios/sala-tokio/sala-tokio.jpg'],
      fotos: ['assets/img/espacios/sala-tokio/sala-tokio.jpg'],
      activo: true
    },
    {
      id: 'berlin', nombre: 'Sala Berlín', slug: 'sala-berlin', categoria: 'salas', tipo: 'sala',
      capacidad_max: 15, capacidad_mesa: '1 mesa grande', capacidad_sillas: '16 a 17 sillas',
      elegible_bolsa_horas: false, total_desks: 0,
      equipamiento: ['Agua/café', 'Wi-Fi', 'Pantalla/Video beam', 'Pizarrón'],
      descripcion: 'Sala ejecutiva amplia y configurable para talleres y reuniones de hasta 15 personas.',
      cover_image: 'assets/img/espacios/sala-berlin/img-4230.jpg',
      gallery_images: [
        'assets/img/espacios/sala-berlin/img-4230.jpg',
        'assets/img/espacios/sala-berlin/img-4229.jpg',
        'assets/img/espacios/sala-berlin/90e44b05-59b6-4881-9a30-49f3f6cb124b.jpg',
        'assets/img/espacios/sala-berlin/e943fb94-a2f1-4313-a5d9-7690c83b718d.jpg',
        'assets/img/espacios/sala-berlin/7438a12e-d373-43bd-835c-ec0ba8289cfa.jpg',
        'assets/img/espacios/sala-berlin/32f505aa-6806-4985-a30d-a020d5bd8bdb.jpg',
        'assets/img/espacios/sala-berlin/sala-berlin.jpg'
      ],
      fotos: [
        'assets/img/espacios/sala-berlin/img-4230.jpg',
        'assets/img/espacios/sala-berlin/img-4229.jpg',
        'assets/img/espacios/sala-berlin/90e44b05-59b6-4881-9a30-49f3f6cb124b.jpg',
        'assets/img/espacios/sala-berlin/e943fb94-a2f1-4313-a5d9-7690c83b718d.jpg',
        'assets/img/espacios/sala-berlin/7438a12e-d373-43bd-835c-ec0ba8289cfa.jpg',
        'assets/img/espacios/sala-berlin/32f505aa-6806-4985-a30d-a020d5bd8bdb.jpg',
        'assets/img/espacios/sala-berlin/sala-berlin.jpg'
      ],
      activo: true
    },
    {
      id: 'gran-salon', nombre: 'Sala Metrópolis', slug: 'gran-salon-metropolis',
      categoria: 'metropolis', tipo: 'conferencia', capacidad_max: 190,
      capacidad_mesa: 'Según montaje', capacidad_sillas: 'Hasta 190 sillas',
      elegible_bolsa_horas: false, total_desks: 0,
      equipamiento: ['Sonido básico', 'Wi-Fi', 'Climatización', 'Montaje configurable'],
      descripcion: 'Salón versátil para formaciones, conferencias y eventos corporativos con tarifas por aforo (hasta 25, hasta 30 o hasta 190 personas).',
      cover_image: 'assets/img/espacios/metropolis/img-4243.jpg',
      gallery_images: [
        'assets/img/espacios/metropolis/img-4243.jpg',
        'assets/img/espacios/metropolis/sala-metropolis.jpg',
        'assets/img/espacios/metropolis/img-4242.jpg',
        'assets/img/espacios/metropolis/8b8893b8-2200-448a-9ee4-ab1eb842154b.jpg',
        'assets/img/espacios/metropolis/metropolis-2.jpg',
        'assets/img/espacios/metropolis/90f4466c-400a-44a8-a304-bb247c0603ec.jpg',
        'assets/img/espacios/metropolis/160d9e8b-595f-4800-83ca-0f0621f267a3.jpg',
        'assets/img/espacios/metropolis/8697d744-1197-42a6-977a-d8b55bc3be6d.jpg'
      ],
      fotos: [
        'assets/img/espacios/metropolis/img-4243.jpg',
        'assets/img/espacios/metropolis/sala-metropolis.jpg',
        'assets/img/espacios/metropolis/img-4242.jpg',
        'assets/img/espacios/metropolis/8b8893b8-2200-448a-9ee4-ab1eb842154b.jpg',
        'assets/img/espacios/metropolis/metropolis-2.jpg',
        'assets/img/espacios/metropolis/90f4466c-400a-44a8-a304-bb247c0603ec.jpg',
        'assets/img/espacios/metropolis/160d9e8b-595f-4800-83ca-0f0621f267a3.jpg',
        'assets/img/espacios/metropolis/8697d744-1197-42a6-977a-d8b55bc3be6d.jpg'
      ],
      activo: true
    }
  ].map(space => ({
    ...space,
    cap_maxima: space.capacidad_max,
    cap_mesa: space.capacidad_mesa,
    cap_sillas: space.capacidad_sillas,
    incluye: space.equipamiento
  }));

  const metropolisTiers = [
    {
      id: 'hasta_25',
      label: 'Hasta 25 personas',
      shortLabel: 'Hasta 25 pers.',
      min_people: 1,
      max_people: 25,
      requiere_asesor: false,
      lun_vie: { tarifa_1h: 40, horas_umbral: 3, tarifa_desde_umbral: 34, tarifa_plana: null },
      sabado: { tarifa_1h: 50, horas_umbral: 3, tarifa_desde_umbral: 44, tarifa_plana: null }
    },
    {
      id: 'hasta_30',
      label: 'Hasta 30 personas',
      shortLabel: 'Hasta 30 pers.',
      min_people: 26,
      max_people: 30,
      requiere_asesor: false,
      lun_vie: { tarifa_1h: 55, horas_umbral: 3, tarifa_desde_umbral: 48, tarifa_plana: null },
      sabado: { tarifa_1h: 60, horas_umbral: 3, tarifa_desde_umbral: 58, tarifa_plana: null }
    },
    {
      id: 'mas_30',
      label: 'Más de 30 personas (hasta 190 pers.)',
      shortLabel: '31 a 190 pers.',
      min_people: 31,
      max_people: 190,
      requiere_asesor: true,
      lun_vie: { tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null },
      sabado: { tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null }
    }
  ];

  const plans = [
    {
      id: 'daypass', nombre: 'Day Pass', tipo: 'por_dia', precio: 10, precio_periodo: 'por día',
      frecuencia: 'Acceso puntual por día', espacio: 'Área Social (puestos flexibles)',
      horas_sala: 'No incluye salas (0h sala)', horas_sala_mes: 0, unit_type: null,
      beneficios: ['Wi-Fi ilimitado', 'Acceso a los espacios (Área Social)', 'Hidratación ilimitada', 'Cabina telefónica privada'],
      badge: 'Alquiler puntual', activo: true
    },
    {
      id: 'freelancer-flex', nombre: 'Freelancer Flex', tipo: 'mensual', precio: 100, precio_periodo: 'por mes',
      frecuencia: '12 días al mes (Lun–Sáb)', espacio: 'Área Social (puestos flexibles)',
      horas_sala: '1h de sala/mes (Beijing o Londres)', horas_sala_mes: 1, unit_type: null,
      beneficios: ['12 días al mes en Área Social', 'Wi-Fi e hidratación ilimitada', '1h de sala/mes (Beijing o Londres)', 'Cabina telefónica privada', 'Acceso biométrico'],
      badge: '', activo: true
    },
    {
      id: 'freelancer-pro', nombre: 'Freelancer Pro', tipo: 'mensual', precio: 160, precio_periodo: 'por mes',
      frecuencia: 'Acceso Lunes a Sábado (L–S)', espacio: 'Área Social (puestos flexibles)',
      horas_sala: '4h de sala/mes (Beijing o Londres)', horas_sala_mes: 4, unit_type: null,
      beneficios: ['Acceso L–S en Área Social', 'Wi-Fi e hidratación ilimitada', '4h de sala/mes (Beijing o Londres)', '20 impresiones al mes', 'Cabina telefónica privada', 'Acceso biométrico'],
      badge: '', activo: true
    },
    {
      id: 'espacio-compartido-fijo', nombre: 'Escritorio Fijo – Espacio Compartido', tipo: 'mensual', precio: 180, precio_periodo: 'por escritorio / mes',
      frecuencia: 'Acceso Lunes a Sábado (L–S)', espacio: 'Zona Compartida con Escritorios Fijos',
      horas_sala: '4h de sala/mes (Beijing o Londres)', horas_sala_mes: 4, unit_type: null,
      beneficios: ['Acceso L–S a escritorio fijo compartido', 'Wi-Fi e hidratación ilimitada', '4h de sala/mes (Beijing o Londres)', 'Acceso con huella biométrica'],
      badge: 'Recomendado', activo: true
    },
    {
      id: 'escritorio-fijo-oficina-privada', nombre: 'Escritorio Fijo – Oficina Privada', tipo: 'mensual', precio: 200, precio_periodo: 'por escritorio / mes',
      frecuencia: 'Acceso Lunes a Sábado (L–S)', espacio: 'Oficina 10 u Oficina 11 (escritorio fijo)',
      horas_sala: '8h de sala/mes (Beijing o Londres)', horas_sala_mes: 8, unit_type: null,
      beneficios: ['Acceso L–S en Oficina 10 u Oficina 11', 'Wi-Fi e hidratación ilimitada', '30 impresiones al mes', '8h de sala/mes (Beijing o Londres)', 'Acceso con huella biométrica'],
      badge: 'Oficinas 10 y 11', activo: true
    },
    {
      id: 'oficinas-privadas', nombre: 'Oficinas Privadas', tipo: 'mensual', precio: 550, precio_periodo: 'por mes',
      precio_prefijo: 'Desde',
      frecuencia: 'Acceso Lunes a Sábado (L–S)', espacio: 'Oficina privada completa (6 oficinas disponibles)',
      horas_sala: '10h de sala/mes (Beijing o Londres)', horas_sala_mes: 10, unit_type: 'oficina_privada',
      beneficios: ['Uso exclusivo de oficina privada (L–S)', 'Wi-Fi e hidratación ilimitada', '50 impresiones al mes', '10h de sala/mes (Beijing o Londres)', 'Branding de la empresa', 'Acceso biométrico'],
      badge: 'Corporativo', activo: true
    },
    {
      id: 'equipo-metrohub-4', nombre: 'Plan Equipo METRO-HUB – 4 Personas', tipo: 'mensual', precio: 780, precio_periodo: 'por mes',
      frecuencia: '4 personas · Lunes a Sábado (L–S)', espacio: 'Oficina 10 u Oficina 11 (4 escritorios fijos)',
      horas_sala: '7h de sala/mes (Beijing o Londres)', horas_sala_mes: 7, unit_type: null,
      beneficios: ['4 escritorios fijos en Oficina 10 u 11 (L–S)', '7h de sala/mes (Beijing o Londres)', 'Branding de la marca', 'Prioridad de reservas', 'Wi-Fi e hidratación ilimitada', 'Acceso biométrico'],
      badge: 'Equipos · Of. 10 y 11', activo: true
    },
    {
      id: 'equipo-metrohub-6', nombre: 'Plan Equipo METRO-HUB – Hasta 6 Personas', tipo: 'mensual', precio: 850, precio_periodo: 'por mes',
      frecuencia: 'Hasta 6 personas · Lunes a Sábado (L–S)', espacio: 'Zona Compartida con Escritorios Fijos (hasta 6)',
      horas_sala: '9h de sala/mes (Beijing o Londres)', horas_sala_mes: 9, unit_type: null,
      beneficios: ['Hasta 6 escritorios fijos en Zona Compartida (L–S)', '9h de sala/mes (Beijing o Londres)', 'Branding de la marca', 'Prioridad de reservas', 'Wi-Fi e hidratación ilimitada', 'Acceso biométrico'],
      badge: 'Equipos · Zona Compartida', activo: true
    }
  ].map(plan => ({
    ...plan,
    descripcion: `${plan.frecuencia}. ${plan.espacio}. ${plan.horas_sala}.`,
    benefits: plan.beneficios,
    activo: plan.activo
  }));

  const workspaceOptions = [
    {
      id: 'oficinas-privadas',
      nombre: 'Oficinas Privadas',
      categoria: 'oficinas-escritorios',
      foto: 'assets/img/espacios/oficina-5/img-4228.jpg',
      capacidad_resumen: '6 oficinas privadas (Hong Kong, Of. 4, Of. 10, Of. 11, Of. 5 y Of. 1)',
      descripcion: '6 oficinas privadas cerradas desde $550/mes + IVA (con modalidad mixta de escritorios en Oficinas 10 y 11).',
      precio_ancla: 'Desde $550/mes',
      precio_detalle: 'Disponibilidad mensual por oficina · + IVA (16%)',
      plan_filter: 'month',
      plan_id: 'oficinas-privadas'
    },
    {
      id: 'escritorios-fijos',
      nombre: 'Zona Compartida – Escritorios Fijos',
      categoria: 'oficinas-escritorios',
      foto: fixedDesksPhotos[0],
      capacidad_resumen: '6 escritorios fijos dedicados en zona compartida',
      descripcion: 'Alquila desde 1 escritorio fijo ($180/mes) o reserva hasta 6 escritorios con el Plan Equipo ($850/mes).',
      precio_ancla: '$180/escritorio',
      precio_detalle: 'Disponibilidad mensual por escritorio · + IVA (16%)',
      plan_filter: 'month',
      plan_id: 'espacio-compartido-fijo'
    }
  ];

  const physicalUnits = [
    {
      id: 'oficina-privada-1',
      nombre: 'Oficina Hong Kong',
      tipo: 'oficina_privada',
      plan_id: 'oficinas-privadas',
      capacidad_min: 1,
      capacidad_max: 3,
      monthly_price: 550,
      total_desks: 0,
      supports_fixed_desk: false,
      supports_team_4_plan: false,
      descripcion: 'Oficina privada cerrada de alquiler completo con acceso L–S, 50 impresiones, 10h de sala y branding.',
      cover_image: 'assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg',
      gallery_images: ['assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg'],
      fotos: ['assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg'],
      activo: true
    },
    {
      id: 'oficina-4',
      nombre: 'Oficina 4',
      tipo: 'oficina_privada',
      plan_id: 'oficinas-privadas',
      capacidad_min: 1,
      capacidad_max: 4,
      monthly_price: 790,
      total_desks: 0,
      supports_fixed_desk: false,
      supports_team_4_plan: false,
      descripcion: 'Oficina privada cerrada de alquiler completo con acceso L–S, 50 impresiones, 10h de sala y branding.',
      cover_image: 'assets/img/espacios/oficina-5/img-4228.jpg',
      gallery_images: [
        'assets/img/espacios/oficina-5/img-4228.jpg',
        'assets/img/espacios/oficina-5/oficina-5.jpg',
        'assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg'
      ],
      fotos: ['assets/img/espacios/oficina-5/img-4228.jpg', 'assets/img/espacios/oficina-5/oficina-5.jpg'],
      activo: true
    },
    {
      id: 'oficina-privada-3',
      nombre: 'Oficina 10',
      tipo: 'oficina_privada',
      plan_id: 'oficinas-privadas',
      capacidad_min: 1,
      capacidad_max: 4,
      monthly_price: 850,
      total_desks: 4,
      supports_fixed_desk: true,
      supports_team_4_plan: true,
      descripcion: 'Oficina privada versátil (4 escritorios): disponible como Oficina Completa ($850), Plan Equipo 4p ($780) o Escritorio Fijo individual ($200).',
      cover_image: 'assets/img/espacios/oficina-10/1303860a-de9e-48ec-9bc0-1c81de983824.jpg',
      gallery_images: [
        'assets/img/espacios/oficina-10/1303860a-de9e-48ec-9bc0-1c81de983824.jpg',
        'assets/img/espacios/oficina-10/oficina-10-escritorio-fijo-en-oficina-privada.jpg'
      ],
      fotos: [
        'assets/img/espacios/oficina-10/1303860a-de9e-48ec-9bc0-1c81de983824.jpg',
        'assets/img/espacios/oficina-10/oficina-10-escritorio-fijo-en-oficina-privada.jpg'
      ],
      activo: true
    },
    {
      id: 'oficina-privada-4',
      nombre: 'Oficina 11',
      tipo: 'oficina_privada',
      plan_id: 'oficinas-privadas',
      capacidad_min: 1,
      capacidad_max: 4,
      monthly_price: 850,
      total_desks: 4,
      supports_fixed_desk: true,
      supports_team_4_plan: true,
      descripcion: 'Oficina privada versátil (4 escritorios): disponible como Oficina Completa ($850), Plan Equipo 4p ($780) o Escritorio Fijo individual ($200).',
      cover_image: 'assets/img/espacios/oficina-11/img-4236.jpg',
      gallery_images: [
        'assets/img/espacios/oficina-11/img-4236.jpg',
        'assets/img/espacios/oficina-11/oficina-11-escritorio-fijo-en-oficina-privada.jpg'
      ],
      fotos: [
        'assets/img/espacios/oficina-11/img-4236.jpg',
        'assets/img/espacios/oficina-11/oficina-11-escritorio-fijo-en-oficina-privada.jpg'
      ],
      activo: true
    },
    {
      id: 'oficina-privada-2',
      nombre: 'Oficina 5',
      tipo: 'oficina_privada',
      plan_id: 'oficinas-privadas',
      capacidad_min: 1,
      capacidad_max: 5,
      monthly_price: 1100,
      total_desks: 0,
      supports_fixed_desk: false,
      supports_team_4_plan: false,
      descripcion: 'Oficina privada amplia de alquiler completo con acceso L–S, 50 impresiones, 10h de sala y branding.',
      cover_image: 'assets/img/espacios/oficina-5/img-4228.jpg',
      gallery_images: [
        'assets/img/espacios/oficina-5/img-4228.jpg',
        'assets/img/espacios/oficina-5/oficina-5.jpg'
      ],
      fotos: [
        'assets/img/espacios/oficina-5/img-4228.jpg',
        'assets/img/espacios/oficina-5/oficina-5.jpg'
      ],
      activo: true
    },
    {
      id: 'oficina-1',
      nombre: 'Oficina 1',
      tipo: 'oficina_privada',
      plan_id: 'oficinas-privadas',
      capacidad_min: 1,
      capacidad_max: 8,
      monthly_price: 2200,
      total_desks: 0,
      supports_fixed_desk: false,
      supports_team_4_plan: false,
      descripcion: 'Oficina privada corporativa principal de alquiler completo con acceso L–S, 50 impresiones, 10h de sala y branding.',
      cover_image: 'assets/img/espacios/oficina-11/img-4236.jpg',
      gallery_images: [
        'assets/img/espacios/oficina-11/img-4236.jpg',
        'assets/img/espacios/oficina-5/img-4228.jpg',
        'assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg'
      ],
      fotos: [
        'assets/img/espacios/oficina-11/img-4236.jpg',
        'assets/img/espacios/oficina-5/img-4228.jpg'
      ],
      activo: true
    }
  ];

  const pricingRules = [];
  const addRules = (spaceId, weekday, saturday, threshold, advisor) => {
    [['lun_vie', weekday], ['sabado', saturday]].forEach(([tipo_dia, values]) => {
      pricingRules.push({
        space_id: spaceId, tipo_dia, tarifa_1h: values[0], horas_umbral: threshold,
        tarifa_desde_umbral: values[1], tarifa_plana: values[2], requiere_asesor: advisor, activo: true
      });
    });
    pricingRules.push({
      space_id: spaceId, tipo_dia: 'domingo_feriado', tarifa_1h: null,
      horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null,
      requiere_asesor: true, activo: true
    });
    pricingRules.push({
      space_id: spaceId, tipo_dia: 'feriado', tarifa_1h: null,
      horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null,
      requiere_asesor: true, activo: true
    });
  };
  addRules('beijing', [15, 10, null], [20, 18, null], 2, false);
  ['londres', 'tokio', 'berlin'].forEach(id => addRules(id, [35, 30, 250], [41, 38, 300], 2, false));
  // Área Social Eventos (máx. 25 pers.): L–V $55 (1h) / $40 (desde 3h); Sáb $65 (1h) / $55 (desde 3h). Sin tarifa plana.
  addRules('area-social', [55, 40, null], [65, 55, null], 3, false);
  // Sala Metrópolis base (Hasta 25 pers.): L–V $40 (1h) / $34 (desde 3h); Sáb $50 (1h) / $44 (desde 3h).
  addRules('gran-salon', [40, 34, null], [50, 44, null], 3, false);

  const contactInfo = {
    direccion: 'Av. Pedro Eraso, Las Mercedes, Centro Comercial Paseo Las Mercedes, Piso 2, Local 154, Caracas - Venezuela',
    telefono_fijo: '+58 212 994 4327',
    telefono_movil: '+58 424 283 8757',
    whatsapp: '584242838757',
    instagram: '@metrohub.ccs',
    instagram_url: 'https://instagram.com/metrohub.ccs',
    email: 'info@metrohubs.net',
    nota_iva: '*Nuestros precios no incluyen IVA (16%)*'
  };

  window.METROHUB_MOCK_DATA = {
    spaces,
    plans,
    workspaceOptions,
    physicalUnits,
    pricingRules,
    metropolisTiers,
    ambientePhotos,
    fixedDesksPhotos,
    contactInfo,
    defaultEligibleCreditSpaceIds: ['beijing', 'londres'],
    socialDailyIndividualLimit: 20,
    holidays: [
      '2026-01-01', '2026-04-19', '2026-05-01', '2026-06-24',
      '2026-07-05', '2026-07-24', '2026-10-12', '2026-12-25'
    ],
    businessHours: [
      { day: 1, name: 'Lunes', open: 8, close: 21, abierto: true },
      { day: 2, name: 'Martes', open: 8, close: 21, abierto: true },
      { day: 3, name: 'Miércoles', open: 8, close: 21, abierto: true },
      { day: 4, name: 'Jueves', open: 8, close: 21, abierto: true },
      { day: 5, name: 'Viernes', open: 8, close: 21, abierto: true },
      { day: 6, name: 'Sábado', open: 9, close: 20, abierto: true },
      { day: 0, name: 'Domingo', open: 9, close: 20, abierto: false }
    ]
  };
})(window);
