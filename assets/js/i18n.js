/**
 * METRO-HUB · Módulo Central de Internacionalización (ES / EN)
 * Fase 1: Shell global, vistas públicas, catálogo/detalle de espacios, Galería, Lightbox y Flujo de Reservas.
 * Preserva intactos los objetos de Supabase/BD, IDs, slugs, estados internos, precios USD y zona America/Caracas.
 */
(function (window) {
  'use strict';

  const STORAGE_KEY = 'mh_lang';
  const SUPPORTED_LANGS = ['es', 'en'];
  const DEFAULT_LANG = 'es';

  const MONTHS = {
    es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  };

  const MONTHS_SHORT = {
    es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  };

  const WEEKDAYS_MON_SHORT = {
    es: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  };

  const WEEKDAYS_SUN_SHORT = {
    es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  };

  const WEEKDAYS_SUN_LONG = {
    es: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  };

  // =========================================================================
  // DICCIONARIO PRINCIPAL DE INTERFAZ (ES / EN)
  // =========================================================================
  const DICT = {
    es: {
      // Meta & Documento
      'meta.title': 'METRO-HUB | Tu Centro de Operaciones · Coworking Las Mercedes',
      'meta.description': 'METRO-HUB, coworking premium en el Centro Comercial Paseo Las Mercedes, Piso 2, Local 154, Caracas. Salas de reunión, escritorios fijos, oficinas privadas y Day Pass.',

      // Selector de idioma
      'lang.group_aria': 'Selector de idioma',
      'lang.es_aria': 'Cambiar idioma a Español',
      'lang.en_aria': 'Switch language to English',
      'lang.mobile_label': 'Idioma',

      // Header & Navegación
      'header.logo_aria': 'METRO-HUB Inicio',
      'nav.main_aria': 'Navegación principal',
      'nav.home': 'Inicio',
      'nav.gallery': 'Galería',
      'nav.location': 'Ubicación',
      'nav.contact': 'Contacto',
      'nav.my_reservations': 'Mis Reservas',
      'nav.my_reservations_title': 'Ver mis reservas registradas',
      'nav.profile_aria': 'Menú de perfil',
      'nav.profile_default_name': 'Mi Cuenta METRO-HUB',
      'nav.profile_reservations': 'Mis Reservas y Bolsa de Horas',
      'nav.profile_admin': 'Panel de Administración',
      'nav.logout': 'Cerrar sesión',
      'nav.book_cta': 'Reserva tu espacio',
      'nav.hamburger_aria': 'Abrir menú de navegación',
      'drawer.aria': 'Menú móvil',
      'drawer.close_aria': 'Cerrar menú',
      'drawer.whatsapp_cta': 'Hablar con un asesor por WhatsApp',
      'drawer.address_short': 'CC Paseo Las Mercedes, Piso 2, Local 154 · Caracas',

      // Footer & WhatsApp Flotante
      'footer.brand_desc': 'Coworking arquitectónico, oficinas privadas y salas corporativas en Las Mercedes, Caracas.',
      'footer.nav_aria': 'Navegación del pie de página',
      'footer.heading_explore': 'Explorar',
      'footer.link_offices': 'Oficinas Privadas',
      'footer.link_plans': 'Planes y Membresías',
      'footer.heading_location': 'Ubicación y Contacto',
      'footer.address': 'C.C. Paseo Las Mercedes, Piso 2, Local 154, Caracas, Venezuela',
      'footer.directions': 'Cómo llegar ↗',
      'footer.instagram_aria': 'Instagram @metrohub.ccs',
      'footer.whatsapp_aria': 'WhatsApp +58 424 283 8757',
      'footer.heading_hours': 'Horarios',
      'footer.book_link': 'Reserva tu espacio →',
      'footer.copyright': '© 2026 METRO-HUB Coworking Space C.A. Todos los derechos reservados.',
      'footer.vat_notice': 'Precios expresados en USD · No incluyen IVA (16%).',
      'footer.terms_link': 'Términos y Condiciones',
      'footer.privacy_link': 'Política de Privacidad',
      'legal.back_home': '← Volver al inicio',
      'legal.back_previous': '← Volver',
      'legal.back_booking': '← Volver a la reserva',
      'wa.float_label': 'Escríbenos',
      'wa.float_aria': 'Escríbenos por WhatsApp',
      'wa.default_greeting': 'Hola METRO-HUB, me gustaría recibir información sobre sus espacios y disponibilidad en Paseo Las Mercedes.',

      // Hero Inicio
      'hero.eyebrow': 'PASEO LAS MERCEDES · CARACAS',
      'hero.title': 'TU CENTRO DE OPERACIONES',
      'hero.subtitle': 'Tú traes las ideas. Nosotros creamos el espacio.',
      'hero.cta_primary': 'Reserva tu espacio',
      'hero.cta_secondary': 'Explorar espacios',
      'hero.photo_alt': 'Espacios reales de METRO-HUB Coworking en Paseo Las Mercedes, Caracas',
      'hero.indicators_aria': 'Galería de portada METRO-HUB',
      'hero.slide_aria': 'Ver fotografía {{current}} de {{total}}',
      'hero.alt_social': 'Área Social de METRO-HUB Coworking en Paseo Las Mercedes, Caracas',
      'hero.alt_metropolis': 'Gran Salón Metrópolis para conferencias y eventos en METRO-HUB',
      'hero.alt_shared': 'Zona Compartida con Escritorios Fijos en METRO-HUB',
      'hero.alt_beijing': 'Sala de reuniones ejecutiva en METRO-HUB Caracas',

      // Inicio: Nuestros espacios
      'home.spaces.title': 'Nuestros espacios',
      'home.spaces.grid_aria': 'Nuestros espacios',
      'home.spaces.card_social': 'Área Social',
      'home.spaces.card_offices': 'Oficinas Privadas',
      'home.spaces.card_desks': 'Escritorios Fijos',
      'home.spaces.card_rooms': 'Salas y Eventos',
      'home.spaces.from_day': 'Desde ${{price}} / día',
      'home.spaces.from_month': 'Desde ${{price}} / mes',
      'home.spaces.from_hour': 'Desde ${{price}} / hora',
      'home.spaces.img_alt': '{{title}} en METRO-HUB',

      // Inicio: Tu jornada en METRO-HUB
      'home.exp.title': 'Tu jornada en METRO-HUB',
      'home.exp.gallery_link': 'Ver recorrido en Galería',
      'home.exp.metrics_aria': 'Cifras y horarios del espacio',
      'home.exp.metric_rooms_html': '<span id="stat-rooms-count">{{count}}</span> Salas Ejecutivas',
      'home.exp.metric_social_html': 'Área Social · <span id="stat-social-cap">{{cap}}</span> personas',
      'home.exp.metric_salon_html': 'Gran Salón · <span id="stat-salon-cap">{{cap}}</span> personas',
      'home.exp.open_mon_sun': 'Lun–Dom',
      'home.exp.open_mon_sat': 'Lun–Sáb',
      'home.exp.open_mon_fri': 'Lun–Vie',
      'home.exp.sundays_closed': 'Domingos cerrado',
      'home.exp.sat_prefix': 'Sáb',
      'home.exp.sun_prefix': 'Dom',
      'home.exp.cta_gallery': 'Ver en Galería',
      'home.exp.p1_tab': '01 Internet',
      'home.exp.p1_title': 'Internet de Alta Velocidad',
      'home.exp.p1_badge': 'Fibra óptica · Todas las áreas',
      'home.exp.p1_desc': 'Wi-Fi de alta velocidad pensado para videollamadas en HD, archivos pesados y equipos trabajando en simultáneo sin caídas.',
      'home.exp.p1_short': 'Fibra óptica en todas las áreas',
      'home.exp.p1_alt': 'Área de escritorios equipados con conexión Wi-Fi de fibra óptica en METRO-HUB',
      'home.exp.p2_tab': '02 Coffee Bar',
      'home.exp.p2_title': 'Coffee Bar & Hidratación',
      'home.exp.p2_badge': 'Café e hidratación ilimitados',
      'home.exp.p2_desc': 'Nuestra estación de café y agua siempre lista durante toda tu jornada para mantener tu energía y recibir bien a tus invitados.',
      'home.exp.p2_short': 'Café y agua ilimitados toda tu jornada',
      'home.exp.p2_alt': 'Estación de Coffee Bar e hidratación ilimitada en METRO-HUB',
      'home.exp.p3_tab': '03 Lounge',
      'home.exp.p3_title': 'Área Lounge & Comedor',
      'home.exp.p3_badge': 'Pausa, almuerzo & networking',
      'home.exp.p3_desc': 'Un espacio cómodo fuera del escritorio para almorzar tranquilo, despejar la mente o conectar de forma natural con la comunidad.',
      'home.exp.p3_short': 'Espacio cómodo para almorzar y conectar',
      'home.exp.p3_alt': 'Área Lounge y comedor del Área Social de METRO-HUB',

      // Inicio: Salas de reunión y Gran Salón
      'home.rooms.title': 'Salas de reunión y Gran Salón',
      'home.rooms.filter_aria': 'Filtrar salas y eventos',
      'home.rooms.tab_all': 'Todas',
      'home.rooms.tab_rooms': 'Salas de Reunión',
      'home.rooms.tab_events': 'Eventos',
      'home.rooms.grid_aria': 'Salas de reunión y espacios para eventos',
      'home.rooms.social_events_title': 'Área Social · Eventos',
      'home.rooms.up_to_ppl': 'Hasta {{max}} pers.',
      'home.rooms.max_ppl': 'Máx. {{max}} pers.',
      'home.rooms.zoom_aria': 'Ampliar fotografías de {{title}}',
      'home.rooms.cta': 'Ver disponibilidad',

      // Inicio: Planes y membresías
      'home.plans.title': 'Planes y membresías',
      'home.plans.filter_aria': 'Filtrar planes por perfil',
      'home.plans.tab_all': 'Todos',
      'home.plans.tab_day': 'Por Día',
      'home.plans.tab_freelancers': 'Freelancers',
      'home.plans.tab_offices': 'Puesto Fijo y Oficinas',
      'home.plans.grid_aria': 'Planes disponibles',
      'home.plans.badge_popular': 'Más elegido',
      'home.plans.badge_new': 'Nuevo',
      'home.plans.badge_recommended': 'Recomendado',
      'home.plans.consult_advisor': 'Consultar con un asesor',
      'home.plans.from_prefix': 'Desde ',
      'home.plans.period_day': 'día',
      'home.plans.period_month': 'mes',
      'home.plans.cta': 'Consultar disponibilidad',
      'home.plans.vat_footnote': 'Precios no incluyen IVA (16%).',
      'home.plans.wa_inquiry': 'Hola METRO-HUB, me interesa reservar el plan {{plan}}. ¿Podrían confirmarme disponibilidad y próximos pasos?',

      // Secciones ocultas de respaldo en index.html
      'home.audience.tag': 'PILARES DE COMUNIDAD',
      'home.audience.title': 'PARA QUIÉN ES METRO-HUB',
      'home.audience.subtitle': 'Un ecosistema multidisciplinario pensado para brindar la infraestructura exacta a tres perfiles que mueven la economía de Caracas.',
      'home.steps.tag': 'EXPERIENCIA SENCILLA',
      'home.steps.title': 'RESERVA EN 4 PASOS',
      'home.steps.subtitle': 'Un proceso ágil, transparente y asistido por nuestro equipo para asegurar tu puesto o sala ideal.',
      'home.steps.cta': 'Iniciar proceso de reserva ahora →',

      // Horarios dinámicos
      'hours.closed': 'Cerrado',
      'hours.closed_holidays': 'Cerrado (Feriados sujetos a confirmación)',
      'hours.holidays_note': '(Feriados sujetos a confirmación)',
      'hours.weekdays_short': 'Lun–Vie',
      'hours.saturdays': 'Sábados',
      'hours.sundays': 'Domingos',
      'hours.day_1': 'Lunes',
      'hours.day_2': 'Martes',
      'hours.day_3': 'Miércoles',
      'hours.day_4': 'Jueves',
      'hours.day_5': 'Viernes',
      'hours.day_6': 'Sábado',
      'hours.day_0': 'Domingo',

      // Galería Editorial & Lightbox
      'gallery.hero_alt': 'Vista panorámica luminosa de METRO-HUB en Paseo Las Mercedes, Caracas',
      'gallery.hero_eyebrow': 'RECORRIDO VISUAL · PASEO LAS MERCEDES',
      'gallery.hero_title': 'CADA ESPACIO, PENSADO PARA TU MEJOR JORNADA',
      'gallery.hero_sub': 'Luz natural, arquitectura contemporánea y rincones diseñados para enfocarte.',
      'gallery.tabs_aria': 'Categorías de la galería',
      'gallery.grid_aria': 'Showroom fotográfico de METRO-HUB',
      'gallery.tab_all': 'Todo',
      'gallery.tab_welcome': 'Bienvenida & Café',
      'gallery.tab_work': 'Trabajo & Comunidad',
      'gallery.tab_offices': 'Oficinas Privadas',
      'gallery.tab_rooms': 'Salas & Eventos',
      'gallery.chapter_kicker': 'Capítulo {{num}}',
      'gallery.ch1_title': 'Bienvenida, Café & Lounge',
      'gallery.ch1_cta': 'Reservar Day Pass',
      'gallery.ch2_title': 'Trabajo & Comunidad',
      'gallery.ch2_cta_social': 'Área Social',
      'gallery.ch2_cta_desks': 'Escritorios Fijos',
      'gallery.ch3_title': 'Oficinas Privadas',
      'gallery.ch3_cta': 'Ver todas las oficinas',
      'gallery.ch4_title': 'Salas de Reunión & Eventos',
      'gallery.ch4_cta': 'Ver salas en Inicio',
      'gallery.note_kicker': 'Atmósfera METRO-HUB',
      'gallery.note_quote': 'Recepción, estación de café e hidratación ilimitada y espacios pensados para recibir invitados o hacer una pausa en tu jornada.',
      'gallery.note_cta': 'Explorar áreas',
      'gallery.zoom_aria': 'Ampliar {{title}}',
      'gallery.view_space_btn': 'Ver espacio →',
      'gallery.closing_title': '¿Listo para elegir tu espacio?',
      'gallery.closing_sub': 'Agenda una visita o reserva tu jornada hoy mismo en Paseo Las Mercedes.',
      'gallery.closing_cta': 'Reserva tu espacio',
      'gallery.shot_num': 'Toma {{num}}',
      'gallery.photo_num': 'Foto {{num}}',
      'gallery.view_num': 'Vista {{num}}',

      // Ítems curados de Galería
      'gx.welcome.1.title': 'Lounge & Comedor',
      'gx.welcome.1.desc': 'Mesas de madera y sofás booth para pausar y conectar.',
      'gx.welcome.1.cap': 'Incluido en todas las modalidades',
      'gx.welcome.2.title': 'Lobby de Bienvenida',
      'gx.welcome.2.desc': 'Recepción cálida en el Piso 2 de Paseo Las Mercedes.',
      'gx.welcome.2.cap': 'Acceso biométrico L–S',
      'gx.welcome.3.title': 'Coffee Bar & Hidratación',
      'gx.welcome.3.desc': 'Café e hidratación siempre listos durante tu jornada.',
      'gx.welcome.3.cap': 'Ilimitado en tu visita',
      'gx.welcome.4.title': 'Recepción Principal',
      'gx.welcome.4.desc': 'Hospitalidad desde el primer paso.',
      'gx.welcome.4.cap': 'Lun–Sáb · Recepción activa',
      'gx.welcome.5.title': 'Sala de Espera',
      'gx.welcome.5.desc': 'Acabados cálidos y atención personalizada.',
      'gx.welcome.6.title': 'Luz Natural & Pausa',
      'gx.welcome.6.desc': 'Ventanales amplios y rincones cómodos.',
      'gx.welcome.6.cap': 'Áreas comunes climatizadas',
      'gx.work.social_0': 'Colaboración & Cabina',
      'gx.work.social_1': 'Comunidad Viva',
      'gx.work.social_2': 'Coworking Flexible',
      'gx.work.social_3': 'Luz & Confort',
      'gx.work.social_4': 'Rincón de Trabajo',
      'gx.work.social_5': 'Perspectiva Social',
      'gx.work.social_6': 'Área Social',
      'gx.work.social_desc': 'Coworking flexible con fibra óptica, cabina telefónica y café ilimitado.',
      'gx.work.fixed_0': 'Zona Compartida',
      'gx.work.fixed_1': 'Estaciones Dedicadas',
      'gx.work.fixed_2': 'Módulos con Privacidad',
      'gx.work.fixed_3': 'Puesto Fijo',
      'gx.work.fixed_4': 'Foco Diario',
      'gx.work.fixed_cap': '{{count}} puestos fijos',
      'gx.work.fixed_desc': 'Estación dedicada con división, archivador y acceso biométrico L–S.',
      'gx.rooms.events_suffix': 'Eventos',
      'gx.rooms.default_desc': 'Sala equipada con pantalla, pizarrón, Wi-Fi y climatización.',
      'gx.stage.lounge_title': 'Lounge & Comedor',
      'gx.stage.lounge_full': 'Lounge & Comedor · Atmósfera METRO-HUB',
      'gx.stage.lounge_desc': 'Mesas de madera, sofás tipo booth y luz cálida para pausar, almorzar o conversar.',
      'gx.stage.colab_suffix': 'Colaboración',
      'gx.stage.colab_full_suffix': 'Colaboración & Cabina',
      'gx.stage.colab_desc': 'Colaboración activa junto a la cabina telefónica privada.',
      'gx.stage.community_suffix': 'Comunidad',
      'gx.stage.community_full_suffix': 'Comunidad Viva',
      'gx.stage.community_desc': 'Encuentros reales y energía colaborativa en Paseo Las Mercedes.',
      'gx.stage.offices_title': 'Oficinas Ejecutivas',
      'gx.stage.offices_full': 'Oficinas Privadas Equipadas · Llave en Mano',
      'gx.stage.offices_cap': '{{count}} oficinas privadas',
      'gx.stage.offices_desc': 'Espacios cerrados listos para operar, con acceso biométrico y horas de sala incluidas.',
      'gx.stage.beijing_full_suffix': 'Ejecutiva',
      'gx.stage.beijing_desc': 'Smart TV, soundbar y pizarrón para reuniones ejecutivas.',
      'gx.stage.metro_train_suffix': 'Formación',
      'gx.stage.metro_train_full_suffix': 'Montaje Formación',
      'gx.stage.metro_train_desc': 'Aforo modular para formaciones, talleres y conferencias.',
      'gx.stage.metro_ev_full_suffix': 'Eventos & Masterclasses',
      'gx.stage.metro_ev_desc': 'Lanzamientos, conferencias y masterclasses en vivo.',
      'home.rooms.purpose_beijing': 'Cuando las decisiones clave necesitan un espacio privado.',
      'home.rooms.purpose_londres': 'Cuando tu presentación exige diseño, luz y versatilidad.',
      'home.rooms.purpose_tokio': 'Cuando tu equipo se reúne para capacitar, idear y avanzar.',
      'home.rooms.purpose_berlin': 'Cuando las juntas directivas y talleres marcan el rumbo.',
      'home.rooms.purpose_area_social': 'Cuando tu encuentro privado merece cercanía, diseño y estilo.',
      'home.rooms.purpose_gran_salon': 'Cuando tu conferencia o evento corporativo es el protagonista.',
      'carousel.page_aria': 'Página {{current}} de {{total}}',
      'booking.dp.day_selected_aria': ', seleccionado',
      'booking.dp.day_full_aria': ', sin cupo disponible',
      'booking.dp.day_closed_aria': ', cerrado',
      'booking.dp.day_event_aria': ', con evento programado en Área Social',
      'booking.er.occ_tip': 'Ocupada {{ranges}}',
      'contact.err_incomplete': 'Completa todos los campos antes de enviar.',
      'contact.saved_html': 'Mensaje guardado correctamente para <strong>info@metrohubs.net</strong>.<br>Gracias, {{name}}. Recibimos tu consulta de {{email}}.',
      'contact.copied': 'Correo copiado: info@metrohubs.net',
      'contact.copy_failed': 'No se pudo copiar automáticamente. Usa info@metrohubs.net.',

      // Lightbox
      'lbx.viewer_aria': 'Visor de imágenes',
      'lbx.thumbs_aria': 'Miniaturas de la galería',
      'lbx.thumb_aria': 'Ver foto {{num}}: {{title}}',
      'lbx.close_aria': 'Cerrar visor',
      'lbx.prev_aria': 'Foto anterior',
      'lbx.next_aria': 'Foto siguiente',
      'lbx.cta_reservable': 'Ver espacio y disponibilidad →',
      'lbx.cta_explore': 'Explorar espacios disponibles →',

      // Ubicación
      'loc.hero_alt': 'Recepción de METRO-HUB en el C.C. Paseo Las Mercedes, Piso 2',
      'loc.hero_eyebrow': 'LAS MERCEDES · CARACAS',
      'loc.hero_title': 'PASEO LAS MERCEDES · PISO 2',
      'loc.map_title': 'Mapa de C.C. Paseo Las Mercedes, Caracas',
      'loc.map_badge': 'METRO-HUB · Piso 2, Local 154',
      'loc.kicker_address': 'DIRECCIÓN',
      'loc.address_title': 'C.C. Paseo Las Mercedes, Piso 2, Local 154',
      'loc.address_text': 'Av. Pedro Eraso, Las Mercedes, Caracas, Venezuela.',
      'loc.kicker_hours': 'HORARIO OPERATIVO',
      'loc.weekdays': 'Lunes a Viernes',
      'loc.saturdays': 'Sábados',
      'loc.sundays': 'Domingos',
      'loc.attr_parking': 'Estacionamiento vigilado',
      'loc.attr_security': 'Seguridad 24 horas',
      'loc.attr_dining': 'Zona gastronómica y comercial',
      'loc.maps_cta': 'Abrir en Google Maps ↗',
      'loc.access_aria': 'Referencias de acceso',
      'loc.access_1': 'Acceso vehicular directo al estacionamiento del C.C.',
      'loc.access_2': 'Subida rápida al Piso 2 (Local 154)',
      'loc.access_3': 'A minutos de El Rosal, Chacaíto y autopista Prados del Este',

      // Contacto
      'contact.photo_alt': 'Interior arquitectónico cálido de METRO-HUB en Paseo Las Mercedes, Caracas',
      'contact.photo_caption': 'Visítanos en Paseo Las Mercedes o escríbenos directo para coordinar tu jornada.',
      'contact.eyebrow': 'ATENCIÓN DIRECTA',
      'contact.headline': 'CONECTA CON METRO-HUB',
      'contact.lead': 'Nuestro equipo responde al instante para consultas de espacios, eventos o membresías.',
      'contact.ch_wa_title': 'WhatsApp & Teléfono: +58 424 283 8757 · +58 212 994 4327',
      'contact.ch_wa_sub': 'Respuesta inmediata en horario operativo',
      'contact.ch_email_title': 'Correo electrónico: info@metrohubs.net',
      'contact.ch_email_sub': 'Cotizaciones corporativas y eventos',
      'contact.ch_ig_title': 'Instagram: @metrohub.ccs',
      'contact.ch_ig_sub': 'Novedades y comunidad',
      'contact.cta_book': 'Reserva tu espacio',
      'contact.cta_wa': 'Escribir por WhatsApp',
      'contact.form_missing': 'Completa todos los campos antes de enviar.',
      'contact.form_saved_html': 'Mensaje guardado correctamente para <strong>info@metrohubs.net</strong>.<br>Gracias, {{name}}. Recibimos tu consulta de {{email}}.',
      'contact.email_copied': 'Correo copiado: info@metrohubs.net',
      'contact.email_copy_fail': 'No se pudo copiar automáticamente. Usa info@metrohubs.net.',

      // Retornos y Galerías de Detalle de Espacio
      'detail.back_gallery': '← Volver a Galería',
      'detail.back_plans': '← Volver a planes',
      'detail.back_spaces': '← Volver a espacios',
      'detail.back_offices': '← Volver a oficinas',
      'detail.not_found': 'Espacio no encontrado.',
      'detail.gallery_aria': 'Galería de {{title}}',
      'detail.zoom_photo_aria': 'Ampliar fotografía de {{title}}',
      'detail.zoom_pill': 'Ampliar foto ↗',
      'detail.zoom_hint': 'Ampliar foto',
      'detail.thumbs_aria': 'Miniaturas disponibles',
      'detail.thumb_of_aria': 'Ver foto {{index}} de {{total}}',
      'detail.thumb_aria': 'Ver foto {{index}}',
      'detail.next_photo_aria': 'Ver siguiente foto',
      'detail.iva_footnote': 'Precios expresados en USD · No incluyen IVA ({{iva}}%).',
      'detail.iva_short_note': '*Nuestros precios no incluyen IVA ({{iva}}%)*',
      'detail.hour_wallet_note': 'Las horas incluidas en planes mensuales son canjeables únicamente en Sala Beijing y Sala Londres. Las demás salas se reservan de forma independiente.',
      'detail.deposit_inline': 'ⓘ Aplica depósito en garantía reembolsable equivalente a 1 mes del espacio al formalizar el alquiler.',
      'detail.view_terms': 'Ver términos',
      'detail.view_terms_full': 'Ver términos y condiciones →',
      'detail.deposit_footnote': 'Aplica depósito en garantía reembolsable equivalente a 1 mes al formalizar · Precios expresados en USD, no incluyen IVA ({{iva}}%).',

      // Detalle: Área Social
      'social.hero_title': 'ÁREA SOCIAL',
      'social.eyebrow': 'COWORKING FLEXIBLE Y EVENTOS PRIVADOS',
      'social.heading': 'Un espacio versátil para tu jornada o tu evento',
      'social.lead': 'Trabaja a tu ritmo en nuestras mesas abiertas, atiende videollamadas en privacidad desde la cabina telefónica o reserva el ambiente completo para talleres, conversatorios, networking y lanzamientos corporativos de hasta {{max}} personas.',
      'social.specs_aria': 'Especificaciones del Área Social',
      'social.spec_cap_label': 'Aforo eventos',
      'social.spec_cap_val': 'Hasta {{max}} personas',
      'social.spec_tables_label': 'Mesas',
      'social.spec_chairs_label': 'Sillas y muebles',
      'social.spec_booth_label': 'Cabina telefónica',
      'social.spec_booth_val': 'Privada para llamadas',
      'social.modes_eyebrow': 'DOS FORMAS DE USAR EL ÁREA SOCIAL',
      'social.modes_title': '¿Cómo deseas reservar el {{name}}?',
      'social.toggle_aria': 'Concepto de uso de Área Social',
      'social.tab_coworking': 'Trabajo Individual (Coworking)',
      'social.tab_events': 'Eventos Privados (Por horas)',
      'social.tag_day': 'Por día',
      'social.tag_month': 'Mensual',
      'social.chosen_plan': 'Plan elegido',
      'social.per_day_iva': '/ día + IVA',
      'social.per_month_iva': '/ mes + IVA',
      'social.cta_check': 'Consultar disponibilidad',
      'social.cta_choose': 'Elegir modalidad',
      'social.ev_eyebrow': 'ALQUILER COMPLETO PARA EVENTOS',
      'social.ev_title': 'Reserva el Área Social por horas (hasta {{max}} personas)',
      'social.ev_desc': 'Ideal para talleres, networking, lanzamientos íntimos, conversatorios y encuentros corporativos. Incluye mobiliario completo ({{tables}}, {{chairs}}), Wi-Fi de alta velocidad e hidratación.',
      'social.ev_weekdays': 'Lunes a Viernes',
      'social.ev_saturdays': 'Sábados',
      'social.ev_rate_1h': '${{price}} / hora (1h)',
      'social.ev_rate_weekday_sub': 'Desde {{th}}h: ${{price}}/h + IVA · Sin tarifa plana',
      'social.ev_rate_sat_sub': 'Desde {{th}}h: ${{price}}/h + IVA · Domingos cerrado',
      'social.ev_cta': 'Reservar Área Social para evento →',

      // Catálogo y Detalle de Oficinas Privadas
      'offices.hero_title': 'OFICINAS PRIVADAS',
      'offices.included_aria': 'Incluido en las oficinas privadas',
      'offices.included_label': 'INCLUIDO:',
      'offices.inc_access': 'Acceso L–S',
      'offices.inc_bio': 'Huella biométrica',
      'offices.inc_prints': 'Hasta 50 impresiones',
      'offices.inc_hours': 'Hasta 10h de sala',
      'offices.inc_branding': 'Branding incluido',
      'offices.tabs_aria': 'Filtrar oficinas por modalidad',
      'offices.tab_all': 'Todas',
      'offices.tab_flexible': 'Por escritorio fijo',
      'offices.tab_exclusive': 'Alquiler exclusivo',
      'offices.plan_selected': 'Plan seleccionado: {{name}}',
      'offices.plan_hint_mixed': 'Elige Oficina 10 u Oficina 11 para seleccionar tu modalidad y ver disponibilidad.',
      'offices.plan_hint_full': 'Explora las fotos reales y reserva directamente la oficina privada que prefieras.',
      'offices.cap_single': '{{n}} personas',
      'offices.cap_one': '1 persona',
      'offices.cap_range': '{{min}}–{{max}} personas',
      'offices.desc_closed': 'Oficina privada cerrada para {{range}}.',
      'offices.desc_exec': 'Oficina privada ejecutiva para equipo de {{range}}.',
      'offices.price_from_month': 'DESDE ${{price}} / MES',
      'offices.price_month': '${{price}} / MES',
      'offices.micro_mixed': 'POR ESCRITORIO O COMPLETA · {{desks}} ESCRITORIOS',
      'offices.micro_exclusive': 'ALQUILER EXCLUSIVO · {{cap}}',
      'offices.cta_choose_mod': 'ELEGIR MODALIDAD',
      'offices.cta_book': 'RESERVAR',
      'offices.prev_photo_aria': 'Foto anterior de {{name}}',
      'offices.next_photo_aria': 'Siguiente foto de {{name}}',
      'offices.dots_aria': 'Fotos de {{name}}',
      'offices.lbx_desc': '{{cap}} · ${{price}}/mes + IVA',
      'offices.b_mixed_1': 'Hasta {{max}} personas · {{desks}} escritorios fijos',
      'offices.b_mixed_2': 'Escritorio ${{desk}} · Equipo 4p ${{team}} · Completa ${{full}}',
      'offices.b_mixed_3': 'Hasta 10h de sala/mes · Acceso biométrico L–S',
      'offices.b_excl_1': 'Capacidad {{cap}} · Alquiler exclusivo',
      'offices.b_excl_hk': 'Formato ejecutivo compacto listo para operar',
      'offices.b_excl_4': 'Distribución privada ideal para equipos en crecimiento',
      'offices.b_excl_5': 'Amplitud ejecutiva con luz natural y privacidad total',
      'offices.b_excl_1_main': 'Oficina corporativa principal de mayor formato',
      'offices.b_excl_default': 'Oficina privada equipada lista para operar L–S',
      'offices.b_excl_3': '10h de sala/mes · 50 impresiones · Branding incluido',

      // Modal de Modalidades Oficina 10 / 11
      'offices.modal_eyebrow': 'SELECCIÓN EN 1 CLIC · HASTA {{max}} PERSONAS',
      'offices.modal_title': '{{name}} · Elige tu modalidad',
      'offices.modal_close_aria': 'Cerrar selector de modalidades',
      'offices.modal_footnote': 'Aplica depósito en garantía reembolsable equivalente a 1 mes · Precios expresados en USD, no incluyen IVA ({{iva}}%).',
      'offices.mod_desk_tag': '1 a {{desks}} escritorios',
      'offices.mod_desk_title': 'Escritorio Fijo',
      'offices.mod_desk_title_long': 'Escritorio Fijo en Oficina Privada',
      'offices.mod_desk_suffix': '/ escritorio / mes',
      'offices.mod_desk_suffix_iva': '/ escritorio / mes + IVA',
      'offices.mod_desk_desc': 'Tu estación fija en oficina privada; el espacio puede compartirse.',
      'offices.mod_desk_note': 'Alquilas tu escritorio fijo; el espacio puede compartirse con otros miembros.',
      'offices.mod_desk_b1': 'Acceso L–S · Huella biométrica',
      'offices.mod_desk_b2': '8h de sala/mes (Beijing o Londres)',
      'offices.mod_desk_b3': '30 impresiones/mes · Wi-Fi ilimitado',
      'offices.mod_desk_cta': 'Elegir escritorio →',
      'offices.mod_desk_cta_short': 'Elegir escritorios',
      'offices.mod_team_tag': '{{desks}} personas',
      'offices.mod_team_title': 'Plan Equipo 4p',
      'offices.mod_team_title_long': 'Plan Equipo METRO-HUB – 4 Personas',
      'offices.mod_team_suffix': '/ mes',
      'offices.mod_team_suffix_iva': '/ mes + IVA',
      'offices.mod_team_desc': 'Los {{desks}} escritorios fijos reservados juntos a tarifa preferencial.',
      'offices.mod_team_note': 'Reserva los {{desks}} escritorios fijos de la oficina a tarifa preferencial.',
      'offices.mod_team_b1': 'Los {{desks}} escritorios fijos incluidos',
      'offices.mod_team_b2': '7h de sala/mes · Prioridad de reservas',
      'offices.mod_team_b3': 'Branding de marca · Acceso L–S',
      'offices.mod_team_cta': 'Elegir Plan Equipo →',
      'offices.mod_team_cta_short': 'Elegir Plan Equipo',
      'offices.mod_full_tag': 'Uso exclusivo',
      'offices.mod_full_title': 'Oficina Completa',
      'offices.mod_full_desc': 'Privacidad total y libertad completa sobre toda la oficina.',
      'offices.mod_full_note': 'Uso exclusivo y libertad total sobre toda la oficina a tu medida.',
      'offices.mod_full_b1': 'Uso privado exclusivo L–S',
      'offices.mod_full_b2': '10h de sala/mes · 50 impresiones/mes',
      'offices.mod_full_b3': 'Branding corporativo · Biométrico',
      'offices.mod_full_cta': 'Elegir completa →',
      'offices.mod_full_cta_short': 'Elegir oficina completa',

      // Detalle de Oficina individual
      'office_detail.excl_tag': 'OFICINA PRIVADA · ALQUILER COMPLETO',
      'office_detail.mixed_tag': 'OFICINA PRIVADA · MODALIDAD MIXTA ({{desks}} ESCRITORIOS)',
      'office_detail.spec_cap': 'Capacidad',
      'office_detail.spec_mod': 'Modalidad',
      'office_detail.spec_mod_full': 'Oficina completa',
      'office_detail.spec_rate': 'Tarifa oficial',
      'office_detail.spec_rate_val': '${{price}}/mes + IVA',
      'office_detail.spec_desks': 'Escritorios físicos',
      'office_detail.spec_desks_val': '{{desks}} escritorios',
      'office_detail.spec_from': 'Desde',
      'office_detail.spec_from_val': '${{price}}/escritorio + IVA',
      'office_detail.benefits_title': 'Beneficios incluidos',
      'office_detail.inc_1': 'Acceso Lunes a Sábado (L–S)',
      'office_detail.inc_2': 'Wi-Fi e hidratación ilimitados',
      'office_detail.inc_3': '50 impresiones al mes',
      'office_detail.inc_4': '10h de sala/mes (Sala Beijing y Sala Londres)',
      'office_detail.inc_5': 'Acceso con huella biométrica',
      'office_detail.inc_6': 'Branding de la empresa',
      'office_detail.inc_prints_30': '30 impresiones/mes',
      'office_detail.inc_hours_8': '8h de sala/mes (Beijing/Londres)',
      'office_detail.inc_hours_7': '7h de sala/mes (Beijing/Londres)',
      'office_detail.inc_hours_10': '10h de sala/mes (Beijing/Londres)',
      'office_detail.inc_all_desks': 'Los {{desks}} escritorios fijos',
      'office_detail.inc_4p_ls': 'Acceso 4 personas L–S',
      'office_detail.inc_priority': 'Prioridad de reservas',
      'office_detail.inc_wifi_bio': 'Wi-Fi, hidratación y biométrico',
      'office_detail.inc_exclusive': 'Uso exclusivo y libertad total',
      'office_detail.cta': 'Consultar disponibilidad →',
      'office_detail.mixed_sec_tag': '3 MODALIDADES TRANSPARENTES EN {{name}}',
      'office_detail.mixed_sec_title': 'Elige cómo deseas alquilar {{name}}',

      // Detalle: Escritorios Fijos
      'desks.hero_title': 'ESCRITORIOS FIJOS',
      'desks.eyebrow': 'ZONA COMPARTIDA · ESTACIONES DEDICADAS',
      'desks.heading': 'Tu puesto fijo diario en un entorno enfocado',
      'desks.lead': 'Trabaja cada día desde tu propia estación asignada con división y archivador personal. Ideal para profesionales que requieren estabilidad diaria o equipos de hasta {{total}} personas que quieren operar juntos en zona compartida.',
      'desks.specs_aria': 'Especificaciones de Escritorios Fijos',
      'desks.spec_inv_label': 'Inventario',
      'desks.spec_inv_one': '1 escritorio fijo',
      'desks.spec_inv_many': '{{count}} escritorios fijos',
      'desks.spec_fmt_label': 'Formato',
      'desks.spec_fmt_val': 'Estación asignada',
      'desks.spec_cap_label': 'Capacidad',
      'desks.spec_cap_val': 'De 1 hasta {{total}} personas',
      'desks.spec_acc_label': 'Acceso',
      'desks.spec_acc_val': 'L–S · Huella biométrica',
      'desks.modes_eyebrow': 'ELIGE TU MODALIDAD EN ZONA COMPARTIDA',
      'desks.modes_title': 'Escritorios Individuales o Plan Equipo',
      'desks.modes_sub': 'Disponibilidad en tiempo real basada en los {{total}} escritorios físicos de la zona.',
      'desks.card1_tag': '1 a {{total}} escritorios',
      'desks.card1_name': 'Escritorio Fijo',
      'desks.card1_suffix': '/ escritorio / mes + IVA',
      'desks.card1_b1': 'Acceso L–S con huella biométrica',
      'desks.card1_b2': 'Wi-Fi de alta velocidad e hidratación ilimitada',
      'desks.card1_b3': '4h de sala/mes por escritorio (Beijing o Londres)',
      'desks.card1_b4': 'Elige de 1 hasta {{total}} escritorios según disponibilidad',
      'desks.card1_cta': 'Elegir cantidad y fechas',
      'desks.card2_tag': 'Hasta {{total}} personas',
      'desks.card2_name': 'Plan Equipo METRO-HUB',
      'desks.card2_suffix': '/ mes + IVA',
      'desks.card2_b1': 'Hasta {{total}} escritorios fijos en Zona Compartida',
      'desks.card2_b2': 'Acceso hasta {{total}} personas L–S con huella biométrica',
      'desks.card2_b3': '9h de sala/mes (Beijing o Londres) + prioridad de reservas',
      'desks.card2_b4': 'Branding de la marca, Wi-Fi e hidratación ilimitada',
      'desks.card2_cta': 'Consultar cupos para tu equipo',

      // Detalle: Salas de Reunión y Gran Salón Metrópolis
      'room.tag_events': 'EVENTOS Y CONFERENCIAS',
      'room.tag_meeting': 'SALA DE REUNIONES',
      'room.spec_max_cap': 'Capacidad máxima',
      'room.spec_people': '{{max}} personas',
      'room.spec_tables': 'Mesas',
      'room.spec_chairs': 'Sillas',
      'room.custom_layout': 'Según montaje',
      'room.equip_title': 'Equipamiento incluido',
      'room.rates_title': 'Tarifas',
      'room.rates_metro_title': 'Tarifas y modalidades por aforo',
      'room.custom_quote': 'Cotización personalizada con asesor',
      'room.confirm_advisor': 'A confirmar con asesor',
      'room.weekdays': 'Lunes–Viernes',
      'room.saturdays': 'Sábados',
      'room.from_hours_rate': 'Desde {{th}}h: ${{price}}/h',
      'room.from_hours_rate_iva': 'Desde {{th}}h: ${{price}}/h + IVA',
      'room.flat_rate': 'Tarifa plana ${{price}}',
      'room.metro_aria': 'Selecciona modalidad por aforo de Gran Salón Metrópolis',
      'room.metro_title': 'Modalidad por aforo (Gran Salón Metrópolis)',
      'room.metro_rate_html': '<strong>L–V:</strong> ${{wd1}} (1h) / ${{wdTh}} (desde {{wdH}}h)<br><strong>Sáb:</strong> ${{sat1}} (1h) / ${{satTh}} (desde {{satH}}h) + IVA',

      // Depósito en garantía reembolsable
      'deposit.aria': 'Depósito en garantía reembolsable',
      'deposit.label': 'Depósito en garantía (reembolsable)',
      'deposit.note': 'Se entrega al formalizar el alquiler (no incluye IVA) y se reembolsa al finalizar si el espacio se devuelve en condiciones óptimas y sin deterioros.',

      // Flujo de Reserva — Cabecera, Stepper y Navegación
      'booking.hero_title': 'RESERVA TU ESPACIO',
      'booking.back_short': '← Volver',
      'booking.change_space': 'Cambiar espacio',
      'booking.stepper_aria': 'Progreso de reserva',
      'booking.step_1': 'Disponibilidad',
      'booking.step_2': 'Cotización',
      'booking.step_3': 'Tus Datos',
      'booking.step_4': 'Confirmación',
      'booking.mobile_step_num': 'Paso {{current}} de 4',
      'booking.mobile_total_label': 'Total est. (con IVA)',
      'booking.mobile_continue': 'Continuar',
      'booking.back_to_detail': '← Volver al detalle del espacio',
      'booking.back_to_plans': '← Volver a Planes y Membresías',
      'booking.back_to_rooms': '← Volver a Salas y Eventos',
      'booking.back_to_spaces': '← Volver a Nuestros Espacios',
      'booking.back_to_avail': '← Volver a Disponibilidad',
      'booking.back_to_quote': '← Volver a Cotización',
      'booking.back_to_home': '← Volver al inicio',
      'booking.date_range_to': '{{start}} al {{end}}',

      // Paso 1 (Selector general)
      'booking.s1.credit_title': '🎟️ Usando tu Bolsa de Horas de Sala ({{avail}} de {{total}} h disponibles)',
      'booking.s1.credit_sub': 'Las horas cubiertas por tu membresía se descuentan a $0.00. Selecciona una sala de reuniones elegible:',
      'booking.s1.credit_cancel': 'Reserva regular sin bolsa',
      'booking.s1.with_wallet': '$0.00 con tu bolsa',
      'booking.s1.hourly_events_suffix': '(Eventos por hora)',
      'booking.s1.from_hour': 'Desde ${{price}}/h',
      'booking.s1.custom_quote': 'Cotización personalizada',
      'booking.s1.plus_vat': '+ IVA 16%',
      'booking.s1.daypass_cap': 'Área Social · Puestos flexibles por día',
      'booking.s1.daypass_desc': 'Acceso puntual por 1 o más días sueltos en Área Social. No incluye horas de sala.',
      'booking.s1.daypass_equip': 'Wi-Fi · Café/hidratación · Cabina telefónica',
      'booking.s1.per_day': '${{price}}/día',
      'booking.s1.per_month': '${{price}}/mes',
      'booking.s1.title': 'Paso 1: Selecciona el espacio a reservar',
      'booking.s1.subtitle': 'Elige alquiler puntual (por día o por horas) o una membresía mensual con horas de sala abonadas.',
      'booking.s1.mod_a_credit': 'Salas de Reuniones Elegibles',
      'booking.s1.mod_a_regular': 'Modalidad A: Alquiler Puntual (Day Pass y Salas / Eventos por Hora)',
      'booking.s1.mod_a_sub_credit': 'Canjea tus horas abonadas a $0.00',
      'booking.s1.mod_a_sub_regular': 'Tarifas completas y calendario en el Paso 2',
      'booking.s1.mod_b_title': 'Modalidad B: Membresías Mensuales (Lunes a Sábado)',
      'booking.s1.mod_b_sub': 'Incluyen bolsa mensual de horas de sala abonadas a tu cuenta',
      'booking.s1.continue': 'Continuar a disponibilidad',
      'booking.s1.pick_prompt': 'Selecciona un espacio o plan para continuar',

      // Paso 2 — Salas por Hora
      'booking.room.social_events': '{{name}} · Eventos Privados',
      'booking.room.up_to_ppl': 'Hasta {{max}} personas',
      'booking.room.credit_banner': 'Canjeando Bolsa de Horas: {{avail}} de {{total}} h disponibles ($0.00 por hora cubierta; excedentes a tarifa regular).',
      'booking.room.pick_slots_title': 'Elige tus bloques horarios',
      'booking.room.1_hour_selected': '1 hora seleccionada',
      'booking.room.n_hours_selected': '{{count}} horas seleccionadas',
      'booking.room.1h_blocks': 'Bloques de 1 hora',
      'booking.room.clear_all': 'Deseleccionar todo',
      'booking.room.avail_error': 'No se pudo consultar la disponibilidad: {{err}}',
      'booking.room.morning': 'MAÑANA',
      'booking.room.afternoon': 'TARDE / NOCHE',
      'booking.room.legend_aria': 'Leyenda de estados horarios',
      'booking.room.leg_avail': 'Disponible',
      'booking.room.leg_selected': 'Seleccionada',
      'booking.room.leg_occupied': 'Ocupada',
      'booking.room.slot_occ_title': 'Horario ocupado',
      'booking.room.slot_occ_aria': '{{range}} ocupado',
      'booking.room.slot_occ_tag': 'Ocupada',
      'booking.room.slot_past_title': 'Horario pasado',
      'booking.room.slot_past_aria': '{{range}} pasado',
      'booking.room.slot_sel_aria': '{{range}} seleccionado',
      'booking.room.slot_avail_aria': '{{range}} disponible',
      'booking.room.closed_sundays': 'Cerrado los domingos',
      'booking.room.no_hours_selectable': 'No se pueden seleccionar horas.',
      'booking.room.closed_pick_mon_sat': 'Cerrado los domingos · Elige lunes a sábado.',
      'booking.room.rate_confirm_advisor': 'Tarifa a confirmar con asesor',
      'booking.room.metro_rate_pill': '{{tier}}: Lun–Vie ${{wd1}}/h (1h), ${{wdTh}}/h (desde {{wdH}}h) · Sáb ${{sat1}}/h (1h), ${{satTh}}/h (desde {{satH}}h) + IVA',
      'booking.room.cal_prev': 'Mes anterior',
      'booking.room.cal_next': 'Mes siguiente',
      'booking.room.cal_hours_aria': ', {{count}} horas seleccionadas',
      'booking.room.cal_closed_aria': ', cerrado',
      'booking.room.switcher_title': 'Seleccionar otra sala',
      'booking.room.max_cap_alert': 'La capacidad máxima publicada de {{name}} es de {{max}} personas.',

      // Panel lateral "Tu Selección" (Salas / Day Pass / Mensual)
      'booking.side.title': 'Tu Selección',
      'booking.side.space': 'Espacio:',
      'booking.side.dates_hours': 'Fechas y horas:',
      'booking.side.no_hours': 'Ninguna hora seleccionada',
      'booking.side.people_max': 'Personas (Máx. {{max}}):',
      'booking.side.dec_people_aria': 'Reducir personas',
      'booking.side.inc_people_aria': 'Aumentar personas',
      'booking.side.wallet_applied_html': '🎟️ <strong>Bolsa de Horas:</strong> {{covered}} h cubiertas a $0.00{{excess}}.',
      'booking.side.wallet_excess': ' · {{hours}} h excedentes a tarifa regular',
      'booking.side.offer_applied_html': '✨ <strong>Oferta aplicada ({{date}}):</strong> {{label}}',
      'booking.side.flat_applied_html': '⭐ <strong>Tarifa plana aplicada ({{date}}):</strong> Tope ${{max}}. Ahorro de ${{savings}} adicionales.',
      'booking.side.advisor_rate': 'Tarifa a confirmar con un asesor',
      'booking.side.to_quote_short': 'A cotizar',
      'booking.side.subtotal_hours': 'Subtotal horas a pagar:',
      'booking.side.vat_line': 'IVA ({{pct}}%):',
      'booking.side.igtf_line': 'IGTF ({{pct}}%):',
      'booking.side.total_usd': 'Total USD:',
      'booking.side.continue_quote': 'Continuar a cotización →',
      'booking.side.pick_1_hour': 'Elige al menos 1 hora',
      'booking.side.pick_1_hour_short': 'Elige 1 hora',
      'booking.side.modality': 'Modalidad:',
      'booking.side.daypass_social': 'Day Pass · Área Social',
      'booking.side.daypass_with_room': 'Puestos flexibles + sala adicional',
      'booking.side.daypass_no_room': 'Puestos flexibles (sin sala incluida)',
      'booking.side.selected_days': 'Días seleccionados ({{count}}):',
      'booking.side.none_yet': 'Ninguno aún',
      'booking.side.extra_room': 'Sala adicional:',
      'booking.side.hour_singular': 'hora',
      'booking.side.hour_plural': 'horas',
      'booking.side.flat_short': ' · T. plana',
      'booking.side.disc_short': ' · Desc.',
      'booking.side.pick_1_day': 'Selecciona al menos 1 día',
      'booking.side.pick_1_day_short': 'Selecciona 1 día',
      'booking.side.membership': 'Membresía:',
      'booking.side.exclusive_use': ' · Uso exclusivo',
      'booking.side.desks_label': 'Escritorios:',
      'booking.side.desk_fixed_one': '1 escritorio fijo',
      'booking.side.desk_fixed_many': '{{count}} escritorios fijos',
      'booking.side.exact_period': 'Período exacto',
      'booking.side.no_dates_selected': 'Sin fechas seleccionadas',
      'booking.side.month_one': 'mes',
      'booking.side.month_many': 'meses',
      'booking.side.extra_daypass_days': 'Días adicionales Day Pass ({{count}}):',
      'booking.side.hour_wallet': 'Bolsa de Horas:',
      'booking.side.desk_one': 'escritorio',
      'booking.side.desk_many': 'escritorios',
      'booking.side.subtotal_months': 'Subtotal ({{count}} {{unit}}):',
      'booking.side.subtotal': 'Subtotal:',
      'booking.side.deposit_note': 'Depósito reembolsable: 1 mes (${{amount}} USD) al confirmar la reserva.',

      // Paso 2 — Day Pass, Eventos en Área Social, Recomendación Flex/Pro y Sala Adicional
      'booking.social_ev.alert_title': '⚠️ Aviso de evento en Área Social',
      'booking.social_ev.line_html': '<strong>{{date}}</strong>: evento privado de <strong>{{start}} a {{end}}</strong>{{selected}}.',
      'booking.social_ev.selected_tag': ' <em>(día seleccionado)</em>',
      'booking.social_ev.note': 'Puedes continuar tu reserva teniendo en cuenta ese horario.',
      'booking.social_ev.sidebar_title': '⚠️ Evento en Área Social:',
      'booking.dp.strict_notice_html': '<strong>Day Pass · Área Social:</strong> Cubre puestos flexibles por día (aforo diario hasta {{limit}} reservas individuales; no incluye salas de reuniones). Domingos cerrado.',
      'booking.dp.cal_title': 'Selecciona tus días · {{month}}',
      'booking.dp.no_spots': 'Sin cupo',
      'booking.dp.included': 'Incluido',
      'booking.dp.add': 'Agregar',
      'booking.dp.event_badge': 'Evento',
      'booking.dp.chips_title': 'Días agregados a tu Day Pass ({{count}})',
      'booking.dp.no_days_empty': 'Ningún día seleccionado aún.',
      'booking.dp.remove_date_aria': 'Quitar {{date}}',
      'booking.dp.add_extra_room_btn': '+ Añadir alquiler de sala aparte (+$)',
      'booking.dp.pill_save_flex': 'Ahorras cambiando {{month}} a Freelancer Flex',
      'booking.dp.pill_upgrade_pro': 'Te conviene cambiar {{month}} a Freelancer Pro',
      'booking.dp.reco_flex_title': '¡Te conviene más el Plan Freelancer Flex en {{month}}!',
      'booking.dp.reco_flex_body': 'Llevas {{days}} días en {{month}} (${{dpTotal}} USD con IVA). Con Freelancer Flex pagas solo ${{flexTotal}} USD/mes con IVA (ahorras ${{savings}} USD) e incluye 12 días de acceso al mes, 1 hora de sala (Beijing o Londres) y acceso biométrico.',
      'booking.dp.reco_flex_cta': 'Cambiar a Freelancer Flex (${{price}} + IVA)',
      'booking.dp.reco_keep_dp': 'Continuar con Day Pass',
      'booking.dp.reco_pro_up_title': 'Por {{days}} días en {{month}}, te conviene pasar a Freelancer Pro',
      'booking.dp.reco_pro_up_body': 'Llevas {{days}} días en {{month}} (${{dpTotal}} USD con IVA). Por solo ${{diff}} USD adicionales, Freelancer Pro (${{proTotal}} USD/mes con IVA) te da acceso continuo de Lunes a Sábado, 4 horas de sala (Beijing o Londres), 20 impresiones y acceso biométrico. Si ajustas a 12 días, Freelancer Flex te sale en ${{flexTotal}} USD.',
      'booking.dp.reco_pro_cta': 'Cambiar a Freelancer Pro (${{price}} + IVA)',
      'booking.dp.reco_flex_12_cta': 'Cambiar a Freelancer Flex (12 días)',
      'booking.dp.reco_pro_sav_phrase_pos': '(ahorras ${{savings}} USD)',
      'booking.dp.reco_pro_sav_phrase_eq': '(por el mismo monto que tus {{days}} días)',
      'booking.dp.reco_pro_sav_title': '¡Ahorras cambiando a Freelancer Pro en {{month}}!',
      'booking.dp.reco_pro_sav_body': 'Llevas {{days}} días en {{month}} (${{dpTotal}} USD con IVA). Con Freelancer Pro pagas ${{proTotal}} USD/mes con IVA {{phrase}} con acceso continuo de Lunes a Sábado, 4 horas de sala (Beijing o Londres), 20 impresiones y acceso biométrico.',

      // Sala adicional en Day Pass
      'booking.er.box_title': 'Alquiler adicional de sala aparte (tarifa regular por hora)',
      'booking.er.remove_btn': 'Quitar sala adicional',
      'booking.er.status_full': 'Ocupada',
      'booking.er.status_full_fem': 'Llena',
      'booking.er.status_partial': 'Parcial',
      'booking.er.status_partial_free': 'Parcial · {{free}}h libres',
      'booking.er.status_free': 'Libre',
      'booking.er.price_cap': 'Desde ${{rate}}/h + IVA · Máx. {{max}} pers.',
      'booking.er.active_room': 'Sala activa',
      'booking.er.regular_hourly': 'Tarifa regular por hora',
      'booking.er.view_photos': 'Ver fotos',
      'booking.er.date_of_use': 'Fecha de uso de {{name}}',
      'booking.er.the_room': 'la sala',
      'booking.er.hide_cal': 'Ocultar calendario del mes',
      'booking.er.show_cal': 'Ver calendario del mes',
      'booking.er.chips_aria': 'Días disponibles para sala adicional',
      'booking.er.legend_aria': 'Leyenda de disponibilidad de sala',
      'booking.er.leg_free': 'Disponible',
      'booking.er.leg_partial': 'Parcialmente ocupada',
      'booking.er.leg_full': 'Ocupada',
      'booking.er.leg_selected': 'Seleccionada',
      'booking.er.full_title': '{{name}} está completamente ocupada el {{date}}',
      'booking.er.next_free_day': 'Próximo día hábil con cupo: {{date}}.',
      'booking.er.pick_other_date': 'Elige otra fecha en el calendario o prueba con otra sala disponible.',
      'booking.er.use_date_cta': 'Usar el {{date}} →',
      'booking.er.free_rooms_on': 'Salas libres el {{date}}:',
      'booking.er.partial_notice_html': '<strong>Horario ocupado:</strong> {{name}} ya está reservada {{ranges}} el {{date}}.',
      'booking.er.range_from_to': 'de {{start}} a {{end}}',
      'booking.er.and_conj': ' y ',

      // Paso 2 — Calendario Mensual de Oficinas y Membresías
      'booking.m.status_available': 'Disponible',
      'booking.m.status_occupied': 'Ocupada',
      'booking.m.status_partial': 'Parcial',
      'booking.m.status_partial_occ': 'Ocupada parcial',
      'booking.m.inquiry_only': 'Solo consulta',
      'booking.m.not_available': 'no disponible',
      'booking.m.free_single_day': 'Libre {{day}} {{month}}',
      'booking.m.free_range_same': 'Libre {{d1}}–{{d2}} {{month}}',
      'booking.m.free_range_cross': 'Libre {{d1}} {{m1}}–{{d2}} {{m2}}',
      'booking.m.free_from': 'Libre desde {{date}}',
      'booking.m.desk_hint_one': '1 de {{total}} libre',
      'booking.m.desk_hint_many': '{{free}} de {{total}} libres',
      'booking.m.desk_hint_tip': 'Quedan {{hint}} en este mes',
      'booking.m.occ_tooltip': 'Ocupada {{ranges}}',
      'booking.m.range_from_to': 'del {{start}} al {{end}}',
      'booking.m.gap_tip_booked': 'Disponible del {{start}} al {{end}} ({{days}}) · Reservada desde el {{next}}',
      'booking.m.gap_tip_inquiry': 'Disponible del {{start}} al {{end}} ({{days}}) · Solo consulta',
      'booking.m.day_one': '1 día',
      'booking.m.day_many': '{{count}} días',
      'booking.m.role_start': 'Inicio',
      'booking.m.role_end': 'Fin',
      'booking.m.role_included': 'Incluido',
      'booking.m.role_close': 'Cierre',
      'booking.m.role_partial': 'Parcial',
      'booking.m.until_day': 'Hasta {{day}} {{month}}',
      'booking.m.cal_title': 'Selecciona el rango mensual',
      'booking.m.cal_sub': 'Elige el mes de inicio y extiende hasta 12 meses continuos.',
      'booking.m.year_nav_aria': 'Navegar por año',
      'booking.m.prev_year_aria': 'Año anterior',
      'booking.m.next_year_aria': 'Año siguiente',
      'booking.m.reset_btn': 'Reiniciar selección',
      'booking.m.grid_aria': 'Calendario de meses Enero a Diciembre',
      'booking.m.legend_aria': 'Leyenda de disponibilidad mensual',
      'booking.m.leg_full': 'Mes completo',
      'booking.m.leg_partial': 'Parcial (tu reserva)',
      'booking.m.leg_occupied': 'Ocupada',
      'booking.m.leg_gap': 'Solo consulta',
      'booking.m.start_day_label': 'Día exacto de inicio',
      'booking.m.closed_days_suffix': ' · {{days}} cerrados',
      'booking.m.cross_year_extend': 'Haz clic en un mes de {{year}} para extender (máx. 12 meses) o pulsa Reiniciar selección',
      'booking.m.cross_year_move': 'Haz clic en un mes de {{year}} para mover el inicio o pulsa Reiniciar selección',
      'booking.m.cross_year_active_html': 'Inicio activo: <strong>{{start}}</strong> · {{hint}}',
      'booking.m.go_to_year': 'Ir a {{year}}',
      'booking.m.selected_period_html': 'Período seleccionado: <strong>{{start}} → {{end}}</strong> ({{months}} {{unit}})',
      'booking.m.dur_stepper_aria': 'Ajustar duración en meses',
      'booking.m.dec_1m_aria': 'Restar 1 mes',
      'booking.m.inc_1m_aria': 'Sumar 1 mes',
      'booking.m.minus_1m': '- 1 mes',
      'booking.m.plus_1m': '+ 1 mes',
      'booking.m.empty_strip': 'Elige un mes disponible para seleccionar tu período.',
      'booking.m.pick_1_month': 'Selecciona al menos 1 mes',
      'booking.m.dates_unavailable': 'Fechas no disponibles',
      'booking.m.max_12_months_notice': 'Cada solicitud admite un máximo de 12 meses continuos',
      'booking.m.ext_blocked_switched': 'No es posible extender hasta {{month}} porque la oficina está reservada desde el {{date}}. Se seleccionó {{month}} como nuevo inicio.',
      'booking.m.ext_blocked_kept': 'No es posible extender hasta {{month}} porque la oficina está reservada desde el {{date}}.',
      'booking.m.hours_copy_1m': 'Incluye {{hours}} {{unit}} de sala abonadas a tu cuenta para usar en Sala Beijing o Sala Londres.',
      'booking.m.hours_copy_multi': 'Incluye {{total}} horas de sala acumuladas ({{perMonth}}h/mes × {{months}} meses) para usar en Sala Beijing o Sala Londres durante todo el período ({{range}}).',
      'booking.m.hours_wallet_title': 'Bolsa de Horas de Sala:',

      // Avisos y tarjetas de Oficinas / Zona Compartida en Paso 2
      'booking.m.select_private_office': 'Selecciona tu Oficina Privada',
      'booking.m.select_mixed_office': 'Elige tu oficina (Oficina 10 u Oficina 11)',
      'booking.m.office_one': 'oficina',
      'booking.m.office_many': 'oficinas',
      'booking.m.exclusive_use': 'Uso exclusivo',
      'booking.m.gap_title': 'Período disponible solo por consulta · {{office}}',
      'booking.m.gap_desc_booked': 'Disponible del {{start}} al {{end}} ({{days}}), pero no permite cotizar una membresía mensual completa porque la oficina ya está reservada desde el {{next}}.',
      'booking.m.gap_desc_plain': 'Disponible del {{start}} al {{end}} ({{days}}), pero no permite cotizar una membresía mensual completa.',
      'booking.m.gap_wa_msg': 'Hola administración de METRO-HUB, quiero consultar por {{office}} para el período libre del {{start}} al {{end}} ({{days}}). ¿Podemos evaluar este caso?',
      'booking.m.gap_wa_btn': 'Consultar este período con administración',
      'booking.m.gap_next_btn': 'Ver próxima fecha mensual disponible',
      'booking.m.occ_month_unavail': '{{month}} no disponible en {{office}}',
      'booking.m.occ_ranges_line': '{{office}} ocupada {{ranges}}.',
      'booking.m.go_next_free_month': 'Ir al próximo mes libre ({{month}}) →',
      'booking.m.also_free_in_month': 'También libres en {{month}}:',
      'booking.m.also_free_dates': 'También libres en estas fechas:',
      'booking.m.no_desks_in_office': 'Sin escritorios libres en {{office}}',
      'booking.m.office_busy_period': '{{office}} está ocupada en este período',
      'booking.m.booked_ranges': 'Reservada {{ranges}}',
      'booking.m.all_desks_busy': 'Todos los escritorios de {{office}} están ocupados en estas fechas',
      'booking.m.active_booking_exists': 'Esta oficina ya tiene una reserva activa en el período seleccionado',
      'booking.m.next_free_date': ' · Próxima fecha libre: {{date}}.',
      'booking.m.remaining_ind_desks': ' (Quedan {{avail}} de {{total}} escritorios individuales libres).',
      'booking.m.start_on_date': 'Iniciar el {{date}} →',
      'booking.m.rent_fixed_desk_btn': 'Alquilar Escritorio Fijo ($200/mes)',
      'booking.m.side_occ_from_to': 'Esta oficina está ocupada del {{start}} al {{end}}.',
      'booking.m.side_office_unavail': '{{office}} no está disponible en estas fechas.',
      'booking.m.side_no_avail': 'Sin disponibilidad en las fechas seleccionadas.',
      'booking.m.side_pick_1m_hint': 'Selecciona al menos 1 mes disponible en el calendario para continuar.',

      // Comparador 4 escritorios en Oficina 10/11 y 5+ escritorios en Zona Compartida
      'booking.m.4desk_title': 'Estás reservando los 4 escritorios de {{office}} (${{total}}/mes + IVA)',
      'booking.m.4desk_intro': 'Compara tus dos alternativas preferenciales para esta misma oficina:',
      'booking.m.4desk_opts_html': '• <strong>Plan Equipo 4 Personas (${{team}}/mes + IVA):</strong> Ahorras ${{save}}/mes e incluye branding y prioridad de reservas.<br>• <strong>Oficina Completa (${{full}}/mes + IVA):</strong> Uso exclusivo y libertad total como tu propia oficina, 50 impresiones y 10h de sala/mes.',
      'booking.m.4desk_btn_team': 'Cambiar a Plan Equipo (${{price}})',
      'booking.m.4desk_btn_full': 'Cambiar a Oficina Completa (${{price}})',
      'booking.m.4desk_btn_keep': 'Continuar individual',
      'booking.m.inv_fixed_title': '{{office}} · Escritorios Fijos',
      'booking.m.inv_fixed_sub': 'Alquilas únicamente tu escritorio fijo; es posible compartir la oficina con otros miembros.',
      'booking.m.inv_avail_desks': 'Disponibles: {{avail}} de {{total}} escritorios',
      'booking.m.inv_qty_in_office': 'Cantidad de escritorios en {{office}}',
      'booking.m.inv_qty_sub': '${{price}}/escritorio/mes + IVA · 30 impresiones y {{hours}}h de sala/mes (Beijing/Londres).',
      'booking.m.dec_desks_aria': 'Reducir escritorios',
      'booking.m.inc_desks_aria': 'Aumentar escritorios',
      'booking.m.inv_team4_title': '{{office}} · Plan Equipo 4 Personas (${{price}}/mes)',
      'booking.m.inv_team4_sub': 'Reservas los {{total}} escritorios fijos de la oficina a un precio preferencial.',
      'booking.m.select_a_period': 'Selecciona un período',
      'booking.m.all_desks_free': '{{total}} de {{total}} escritorios libres',
      'booking.m.only_n_free': 'Solo {{avail}} de {{total}} libres',
      'booking.m.inv_full_title': '{{office}} · Oficina Completa (${{price}}/mes + IVA)',
      'booking.m.inv_full_sub': 'Uso exclusivo y libertad total sobre la oficina · 50 impresiones · 10h de sala/mes · Branding.',
      'booking.m.avail_whole_period': 'Disponible todo el período',
      'booking.m.busy_these_dates': 'Ocupada en estas fechas',
      'booking.m.team6_save_title': '💡 ¡Ahorra cambiando al Plan Equipo METRO-HUB!',
      'booking.m.team6_save_p1_html': '<strong>{{count}} escritorios individuales = ${{indTotal}}/mes + IVA</strong> vs. <strong>Plan Equipo METRO-HUB (hasta 6 escritorios) = ${{teamPrice}}/mes + IVA</strong> (Ahorras <strong>${{save}}/mes</strong>).',
      'booking.m.team6_save_p2_html': 'Además incluye <strong>9h de sala/mes</strong> (Beijing/Londres), <strong>branding de la marca</strong> y <strong>prioridad de reservas</strong>.',
      'booking.m.team6_btn_switch': 'Cambiar a Plan Equipo (${{price}}/mes)',
      'booking.m.team6_btn_keep': 'Continuar con escritorios individuales',
      'booking.m.shared_partial_title': '⚠️ Disponibilidad parcial en Zona Compartida',
      'booking.m.shared_partial_body_html': 'Actualmente hay <strong>{{occ}} escritorio(s) ocupado(s)</strong> en la zona compartida para estas fechas. Solo quedan <strong>{{avail}} escritorios disponibles</strong> para el Plan Equipo.',
      'booking.m.pick_month_exact_avail': 'Selecciona un mes para ver la disponibilidad exacta',
      'booking.m.shared_inv_title': 'Zona Compartida – Escritorios Fijos',
      'booking.m.shared_avail_pill': 'Disponibles: {{avail}} de {{total}} escritorios fijos',
      'booking.m.shared_none_title': 'Sin escritorios disponibles',
      'booking.m.shared_none_body': 'No hay escritorios disponibles en la Zona Compartida para el período seleccionado. Prueba con otra fecha de inicio.',
      'booking.m.shared_how_many_team': '¿Cuántos escritorios necesita tu equipo?',
      'booking.m.shared_how_many_ind': 'Cantidad de escritorios a reservar',
      'booking.m.shared_sub_team': 'Plan Equipo cubre hasta 6 escritorios (máximo disponible ahora: {{max}}).',
      'booking.m.shared_sub_ind': '${{price}}/escritorio/mes + IVA · Incluye {{hours}}h de sala/mes (Beijing/Londres).',

      // Días adicionales Freelancer Flex
      'booking.flex.toggle_label': '+ ¿Necesitas días adicionales en Área Social fuera de los meses de tu plan? (Day Pass · $10/día + IVA)',
      'booking.flex.pill_active': 'Activo',
      'booking.flex.pill_optional': 'Opcional',
      'booking.flex.selected_heading': 'Días adicionales seleccionados ({{count}}):',
      'booking.flex.clear_btn': 'Deseleccionar días adicionales',
      'booking.flex.empty_hint': 'Ningún día adicional seleccionado. Cambia de mes en el calendario para agregar días fuera de tu plan.',
      'booking.flex.covered_aria': '{{date}}, cubierto por tu plan Freelancer Flex',
      'booking.flex.covered_small': 'Cubierto por tu plan',
      'booking.flex.extra_inc_aria': ', día adicional incluido',
      'booking.flex.cal_title': '📅 Días adicionales Day Pass · {{month}}{{covered}}',
      'booking.flex.cal_covered_suffix': ' (Cubierto por tu plan)',

      // Paso 3 — Cotización y Proceso Aside
      'booking.aside.aria': 'Cómo funciona tu pre-reserva',
      'booking.aside.pill': 'CÓMO FUNCIONA TU PRE-RESERVA',
      'booking.aside.s1_title': 'Bloqueo temporal',
      'booking.aside.s1_desc': 'Apartamos tu horario al registrar la solicitud para evitar dobles reservas.',
      'booking.aside.s2_title': 'Coordinación directa',
      'booking.aside.s2_desc': 'Un asesor de METRO-HUB te contacta por WhatsApp o correo con los métodos de pago.',
      'booking.aside.s3_title': 'Confirmación activa',
      'booking.aside.s3_desc': 'Al aprobar el pago, tu reserva queda confirmada en "Mis Reservas".',
      'booking.q.continue_data': 'Continuar a mis datos →',
      'booking.q.back_avail': '← Volver a disponibilidad',
      'booking.q.n_dates_selected': '{{count}} fechas seleccionadas',
      'booking.q.total_hours_summary': '{{count}} {{unit}} en total',
      'booking.q.requested_hours': 'Horas solicitadas',
      'booking.q.total_to_bill': 'Total a facturar',
      'booking.q.wallet_applied_line': 'Bolsa de horas abonadas aplicadas ({{hours}} h)',
      'booking.q.covered_by_wallet': '{{date}} ({{hours}} h cubiertas con bolsa)',
      'booking.q.base_rate': 'Tarifa base{{datePart}} ({{hours}} {{unit}} × ${{rate}} USD)',
      'booking.q.hours_on_date': 'Horas {{date}} ({{hours}} h × ${{rate}} USD)',
      'booking.q.offer_applied': 'Oferta aplicada ({{label}})',
      'booking.q.flat_rate_applied': 'Tarifa plana aplicada (tope ${{max}})',
      'booking.q.subtotal': 'Subtotal',
      'booking.q.vat': 'IVA ({{pct}}%)',
      'booking.q.igtf': 'IGTF ({{pct}}% divisas)',
      'booking.q.estimated_total': 'Total estimado USD',
      'booking.q.hourly_rental_sub': 'Alquiler por horas · Hasta {{max}} personas',
      'booking.q.edit_avail': 'Editar disponibilidad',
      'booking.q.edit_dates': 'Editar fechas',
      'booking.q.label_date': 'Fecha',
      'booking.q.label_dates': 'Fechas',
      'booking.q.label_schedule': 'Horario',
      'booking.q.label_attendees': 'Asistentes',
      'booking.q.person_one': 'persona',
      'booking.q.person_many': 'personas',
      'booking.q.no_online_charge_info': 'No se realiza ningún cobro en línea en este paso. Al confirmar tus datos, apartaremos el horario mientras nuestro asesor coordina el pago (divisas o Bolívares a tasa oficial BCV).',
      'booking.q.dp_sub_with_room': 'Puestos flexibles + alquiler adicional de sala',
      'booking.q.dp_sub_no_room': 'Puestos flexibles por día (no incluye salas)',
      'booking.q.days_chosen': 'Días elegidos',
      'booking.q.day_word_one': 'día',
      'booking.q.day_word_many': 'días',
      'booking.q.extra_room_line': 'Sala adicional: {{name}} ({{details}})',
      'booking.q.flat_tag': ' · Tarifa plana',
      'booking.q.offer_tag': ' · Oferta',
      'booking.q.dp_info_box': 'El Day Pass cubre puestos flexibles en Área Social (no incluye salas de reuniones). Si agregaste una sala aparte, se cotiza a tarifa regular por hora.',
      'booking.q.hours_copy_1m': 'Incluye {{hours}} {{unit}} de sala abonadas para canjear en Sala Beijing o Sala Londres.',
      'booking.q.hours_copy_multi': 'Incluye {{total}} horas de sala acumuladas ({{perMonth}}h/mes × {{months}} meses) válidas hasta {{endDate}} en Sala Beijing o Sala Londres.',
      'booking.q.validity': 'Vigencia',
      'booking.q.duration': 'Duración',
      'booking.q.label_desks': 'Escritorios',
      'booking.q.label_office': 'Oficina',
      'booking.q.label_modality': 'Modalidad',
      'booking.q.monthly_membership': 'Membresía mensual',
      'booking.q.monthly_fee': 'Mensualidad ({{months}} × ${{price}} USD)',
      'booking.q.extra_daypass_line': 'Días adicionales Day Pass ({{count}} × ${{price}} · {{months}})',
      'booking.q.included_room_hours': 'Bolsa de horas de sala incluidas ({{hours}}h · Beijing o Londres)',
      'booking.q.included_zero': 'Incluido ($0.00)',
      'booking.q.total_usd': 'Total USD',
      'booking.q.plan_not_found': 'No se encontró el plan seleccionado.',

      // Paso 4 — Tus Datos y Validaciones
      'booking.s4.summary_aria': 'Resumen de reserva',
      'booking.s4.summary_title': 'Resumen de reserva',
      'booking.s4.your_booking': 'Tu reserva',
      'booking.s4.n_dates': '{{count}} fechas',
      'booking.s4.ppl_short': 'pers.',
      'booking.s4.rate_label': 'Tarifa',
      'booking.s4.no_charge_note': 'Solicitud sin cobro inmediato · Sujeta a confirmación por asesor.',
      'booking.s4.auth_banner_title': 'Inicia sesión o crea tu cuenta para enviar tu solicitud',
      'booking.s4.auth_banner_text_html': 'Tu cotización está guardada. Al autenticarte completaremos tus datos automáticamente y podrás hacer seguimiento en <strong>Mis Reservas</strong>.',
      'booking.s4.login_btn': 'Iniciar sesión',
      'booking.s4.register_btn': 'Crear cuenta',
      'booking.s4.connected_as_html': 'Conectado como <strong>{{user}}</strong> · Datos precargados desde tu cuenta',
      'booking.s4.form_title': 'Datos del titular de la reserva',
      'booking.s4.form_sub': 'Confirmaremos tu solicitud con esta información y la vincularemos a tu historial en METRO-HUB.',
      'booking.s4.label_fullname': 'Nombre y apellido',
      'booking.s4.label_email': 'Correo electrónico',
      'booking.s4.label_phone': 'Teléfono WhatsApp',
      'booking.s4.label_doc': 'Documento de identidad',
      'booking.s4.doc_type_aria': 'Tipo de documento',
      'booking.s4.label_people': 'Número de personas',
      'booking.s4.max_people': 'Máx. {{max}} {{unit}}',
      'booking.s4.label_comments': 'Comentarios o requerimientos especiales',
      'booking.s4.placeholder_comments': 'Ej. montaje de mesas, requerimiento de video beam...',
      'booking.s4.terms_html': 'He leído y acepto los <a href="#" onclick="window.openTermsModal(); return false;">Términos y Condiciones de pre-reserva de METRO-HUB</a>.',
      'booking.s4.back_quote': '← Volver a cotización',
      'booking.s4.submit_auth': 'Enviar solicitud de reserva →',
      'booking.s4.submit_guest': 'Iniciar sesión y enviar →',
      'booking.s4.saving': 'Guardando reserva...',
      'booking.s4.confirm_retry': 'Confirmar solicitud',
      'booking.s4.err_phone': 'El teléfono debe tener entre 10 y 13 caracteres (ej. +584242838757).',
      'booking.s4.err_rif': 'El RIF jurídico/gubernamental debe tener entre 8 y 9 dígitos.',
      'booking.s4.err_cedula': 'V- y E- deben tener entre 6 y 9 dígitos.',
      'booking.s4.err_doc_full': 'Ingresa V-/E- con 6 a 9 dígitos o J-/G- con 8 a 9 dígitos.',
      'booking.s4.err_min_people': 'Debes ingresar al menos {{min}} persona(s).',
      'booking.s4.err_max_people': 'La cantidad de personas no puede exceder {{max}}.',
      'booking.s4.err_check_people': 'Verifica el número de personas.',
      'booking.s4.err_complete_all': 'Completa todos tus datos y acepta los términos.',

      // Paso 5 — Confirmación y Alertas de avance
      'booking.s5.eyebrow': 'PRE-RESERVA REGISTRADA',
      'booking.s5.title': '¡Hemos recibido tu solicitud!',
      'booking.s5.code_html': 'Código: <strong>{{code}}</strong>',
      'booking.s5.pending_advisor': 'Pendiente de confirmación por asesor',
      'booking.s5.holder': 'Titular',
      'booking.s5.est_total': 'Total estimado',
      'booking.s5.inc_vat': '(incluye IVA 16%)',
      'booking.s5.extra_dp_days': 'Días adicionales Day Pass ({{count}}):',
      'booking.s5.wallet_info_html': '<strong>Bolsa de Horas de Sala:</strong> {{total}} horas acumuladas ({{perMonth}}h/mes × {{months}} meses), disponibles: {{avail}} h.',
      'booking.s5.next_title': 'QUÉ SUCEDE AHORA',
      'booking.s5.step1': 'Horario apartado temporalmente en el calendario.',
      'booking.s5.step2': 'Un asesor coordinará contigo los métodos de pago.',
      'booking.s5.step3': 'Al aprobarse, verás tu estado "Confirmada" en Mis Reservas.',
      'booking.s5.btn_my_res': 'Ver en Mis Reservas',
      'booking.s5.btn_whatsapp': 'Agilizar por WhatsApp',
      'booking.s5.btn_print': 'Imprimir comprobante',
      'booking.s5.btn_home': 'Volver al inicio',
      'booking.s5.wa_msg': '¡Hola METRO-HUB! Acabo de registrar mi reserva con código {{code}}.\n• Espacio / Plan: {{space}}\n• Asistentes: {{people}} personas\n• Total estimado: ${{total}} USD (IVA incluido)\n• A nombre de: {{name}} ({{phone}})\n¿Me podrían confirmar la disponibilidad para formalizar la reserva? Gracias.',
      'booking.alert.pick_1_day': 'Selecciona al menos 1 día para tu Day Pass.',
      'booking.alert.pick_1_month': 'Selecciona al menos 1 mes disponible antes de continuar.',
      'booking.alert.shared_desks_left': 'Solo quedan {{avail}} escritorio(s) disponible(s) en la Zona Compartida para estas fechas.',
      'booking.alert.pick_office': 'Selecciona una oficina disponible antes de continuar.',
      'booking.alert.no_desks_office': 'No hay escritorios disponibles suficientes en esta oficina para esas fechas.',
      'booking.alert.office_not_full': 'La oficina seleccionada no está disponible completa en estas fechas.',
      'booking.alert.office_desks_left': 'Solo quedan {{avail}} escritorio(s) disponible(s) en esta oficina.',
      'booking.alert.pick_1_hour': 'Selecciona al menos una hora disponible.',
      'booking.date_unavailable': 'Fecha no disponible',

      // Modal Auth (Login / Registro)
      'auth.close_aria': 'Cerrar',
      'auth.hide_pw': 'Ocultar contraseña',
      'auth.show_pw': 'Mostrar contraseña',
      'auth.tabs_aria': 'Modo de acceso',
      'auth.tab_login': 'Iniciar sesión',
      'auth.tab_register': 'Crear cuenta',
      'auth.config_warn_html': 'Configura tus credenciales en <code>assets/js/supabase-config.js</code> para activar el inicio de sesión y registro en vivo.',
      'auth.label_name': 'Nombre completo',
      'auth.placeholder_name': 'Ej. María González',
      'auth.label_email': 'Correo electrónico',
      'auth.placeholder_email': 'tu@correo.com',
      'auth.label_phone': 'Teléfono WhatsApp',
      'auth.label_doc': 'Cédula / RIF',
      'auth.label_pw': 'Contraseña',
      'auth.min_6_chars': 'Mínimo 6 caracteres',
      'auth.submit_register': 'Crear cuenta y continuar',
      'auth.submit_login': 'Iniciar sesión',
      'auth.switch_to_login_html': '¿Ya tienes cuenta? <button type="button" onclick="window.setAuthMode(\'login\')">Inicia sesión aquí</button>',
      'auth.switch_to_reg_html': '¿Aún no tienes cuenta? <button type="button" onclick="window.setAuthMode(\'register\')">Crea una cuenta aquí</button>',
      'auth.err_email': 'Ingresa un correo electrónico válido.',
      'auth.err_pw': 'La contraseña debe tener al menos 6 caracteres.',
      'auth.err_name': 'Ingresa tu nombre completo.',
      'auth.creating': 'Creando cuenta...',
      'auth.signing_in': 'Iniciando sesión...',
      'auth.created_confirm_email': 'Cuenta creada. Revisa tu correo para confirmar tu cuenta y luego inicia sesión.',

      // Área de Cliente: Mis Reservas, Bolsas de Horas y Modal de Canje Multi-Día
      'res.hero_back': '← Volver al inicio',
      'res.hero_title': 'MIS RESERVAS',
      'res.auth_title': 'Mis Reservas y Bolsa de Horas',
      'res.auth_sub': 'Inicia sesión o crea tu cuenta METRO-HUB para consultar tus solicitudes, ver tu Bolsa de Horas de Sala y canjear horas al instante.',
      'res.loading': 'Cargando tus reservas y tu Bolsa de Horas...',
      'res.lookup_not_found': 'No encontramos ninguna reserva con ese código y correo.',
      'res.wallets_aria': 'Tus bolsas de horas',
      'res.wallets_eyebrow': 'TUS BOLSAS DE HORAS',
      'res.total_avail': 'Total disponible: {{count}} {{unit}}',
      'res.new_booking_btn': '+ Nueva reserva',
      'res.wallet_default_plan': 'Membresía METRO-HUB',
      'res.wallet_valid_until': 'Hasta {{date}}',
      'res.wallet_avail_of': 'disponibles de {{total}}h',
      'res.wallet_used': '{{used}}h usadas',
      'res.wallet_progress_aria': '{{remaining}} de {{total}} horas disponibles',
      'res.wallet_valid_in': 'Válido en: {{rooms}}',
      'res.wallet_redeem_btn': 'Canjear horas →',
      'res.wallets_empty_title': 'Aún no tienes horas de sala confirmadas',
      'res.wallets_empty_desc': 'Cuando nuestro equipo confirme tu membresía mensual, tus horas de sala abonadas aparecerán automáticamente aquí para canjearlas a costo $0.',
      'res.history_aria': 'Historial de reservas',
      'res.filter_aria': 'Filtrar reservas',
      'res.tab_all': 'Todas',
      'res.tab_active': 'Activas y pendientes',
      'res.tab_exchange': 'Canjes de sala',
      'res.tab_finished': 'Finalizadas',
      'res.status_pendiente': 'Pendiente',
      'res.status_confirmada': 'Confirmada',
      'res.status_cancelada': 'Cancelada',
      'res.status_rechazada': 'Rechazada',
      'res.type_canje': 'Canje de bolsa',
      'res.type_mensual': 'Membresía mensual',
      'res.type_puntual': 'Alquiler puntual',
      'res.from_wallet_code': 'Bolsa de {{code}}',
      'res.included_wallet': '· Bolsa incluida: {{hours}}h',
      'res.team_note': 'Nota del equipo: {{note}}',
      'res.canje_included': 'Incluido en tu plan',
      'res.includes_vat': 'Incluye IVA (16%)',
      'res.filter_empty_title': 'No hay reservas en esta categoría',
      'res.filter_empty_desc': 'Cambia de pestaña para revisar el resto de tu historial.',
      'res.empty_title': 'No tienes solicitudes registradas aún',
      'res.empty_desc': 'Explora nuestros espacios y planes para crear tu primera reserva en METRO-HUB.',
      'res.explore_spaces_btn': 'Explorar espacios',

      // Modal de Canje Multi-Día
      'wallet.pill': 'BOLSA DE HORAS',
      'wallet.title': 'Reservar sala con mis horas',
      'wallet.sub': '{{plan}} · {{remaining}} de {{total}} horas disponibles · Vigencia hasta {{date}}',
      'wallet.step1': '1. Elige la sala',
      'wallet.room_cap_beijing': 'Máx. {{cap}} personas · Mesa ejecutiva',
      'wallet.room_cap_londres': 'Máx. {{cap}} personas · Montaje configurable',
      'wallet.step2': '2. Selecciona uno o varios días',
      'wallet.step3': '3. Bloques horarios',
      'wallet.closed': 'Cerrado',
      'wallet.loading_slots': 'Consultando disponibilidad en vivo...',
      'wallet.closed_sunday': 'Cerrado los domingos. Elige otra fecha.',
      'wallet.selected_count_one': '{{selected}} de {{remaining}} hora seleccionada',
      'wallet.selected_count_many': '{{selected}} de {{remaining}} horas seleccionadas',
      'wallet.clear_btn': 'Limpiar selección',
      'wallet.confirming': 'Confirmando canje...',
      'wallet.confirm_btn': 'Confirmar canje ({{count}} {{unit}} · $0.00)',
      'wallet.err_limit': 'Has alcanzado el límite de tu bolsa ({{remaining}} {{unit}}). Desmarca algún bloque si deseas elegir otro.',
      'wallet.avail_unit_one': 'hora disponible',
      'wallet.avail_unit_many': 'horas disponibles',
      'wallet.err_pick_slot': 'Selecciona al menos 1 bloque horario disponible en el calendario.',
      'wallet.success_notice': '¡Canje confirmado! Código {{code}} · {{space}} ({{hours}} {{hourUnit}} en {{days}} {{dayUnit}}) · $0.00 USD.',

      // Acceso privado #admin
      'admin.gate.panel_eyebrow': 'PANEL ADMINISTRATIVO',
      'admin.gate.verifying_title': 'Verificando sesión...',
      'admin.gate.verifying_desc': 'Cargando credenciales de acceso desde Supabase.',
      'admin.gate.login_title': 'Iniciar sesión · Equipo',
      'admin.gate.login_desc': 'Usa el acceso unificado de METRO-HUB con tu cuenta de administrador o asesor.',
      'admin.gate.enter_btn': 'Ingresar al panel',
      'admin.gate.back_public': '← Volver al sitio público',

      // Panel Administrativo (#admin) — Barra superior, pestañas y común
      'admin.loading_live': 'Cargando datos en vivo desde Supabase...',
      'admin.topbar.view_public': 'Ver sitio público ↗',
      'admin.topbar.logout': 'Cerrar sesión',
      'admin.subnav.aria': 'Secciones de administración',
      'admin.tab.reservations': 'Reservas',
      'admin.tab.salas': 'Salas',
      'admin.tab.oficinas': 'Oficinas privadas',
      'admin.tab.compartidas': 'Áreas compartidas',
      'admin.tab.plans': 'Planes',
      'admin.tab.settings': 'Horarios y tarifas',
      'admin.common.active': 'Activo',
      'admin.common.inactive': 'Inactivo',
      'admin.common.edit': 'Editar',
      'admin.common.collapse': 'Contraer',
      'admin.common.delete': 'Eliminar',
      'admin.common.cancel': 'Cancelar',
      'admin.common.close': 'Cerrar',
      'admin.common.back': 'Volver',
      'admin.common.save_changes': 'Guardar cambios',
      'admin.common.processing': 'Procesando...',
      'admin.common.close_toast_aria': 'Cerrar aviso',
      'admin.common.new_record': 'Nuevo registro',
      'admin.common.available_for_booking': 'Disponible para reserva',

      // Panel #admin — Pestaña Reservas, KPIs, filtros, tabla y modales
      'admin.res.title': 'Gestión de reservas',
      'admin.res.sub': 'Supervisa solicitudes entrantes, abono automático de horas y estado operativo en vivo.',
      'admin.res.export_csv': 'Exportar CSV',
      'admin.res.manual_btn': '+ Reserva manual / Bloquear horario',
      'admin.kpi.pending_label': 'Pendientes por aprobar',
      'admin.kpi.pending_meta': 'Requieren revisión de asesor',
      'admin.kpi.confirmed_label': 'Confirmadas este mes',
      'admin.kpi.confirmed_meta': '{{count}} confirmadas en total',
      'admin.kpi.subtotal_label': 'Ingresos Subtotal',
      'admin.kpi.subtotal_meta': 'Base imponible USD',
      'admin.kpi.vat_label': 'IVA Recaudado (16%)',
      'admin.kpi.vat_meta': 'Total facturado ${{total}}',
      'admin.res.search_placeholder': 'Buscar por código, cliente, correo o espacio...',
      'admin.res.filter_status_aria': 'Filtrar por estado',
      'admin.res.all_statuses': 'Todos los estados',
      'admin.res.filter_space_aria': 'Filtrar por espacio',
      'admin.res.all_spaces': 'Todos los espacios',
      'admin.res.table_aria': 'Tabla de reservas',
      'admin.res.th_code': 'CÓDIGO',
      'admin.res.th_client': 'CLIENTE',
      'admin.res.th_space': 'ESPACIO Y FECHA',
      'admin.res.th_total': 'TOTAL / HORAS',
      'admin.res.th_actions': 'ACCIONES',
      'admin.res.badge_canje': 'Canje CH',
      'admin.res.space_fallback': 'Espacio',
      'admin.res.redemption_sub': 'Canje · Incluido',
      'admin.res.hours_incl_short': '+{{hours}}h sala incl.',
      'admin.res.sub_short': 'Sub ${{amount}}',
      'admin.res.btn_confirm': 'Confirmar',
      'admin.res.btn_confirm_credit_title': 'Confirmar y abonar {{hours}}h',
      'admin.res.btn_confirm_title': 'Confirmar reserva',
      'admin.res.btn_reject': 'Rechazar',
      'admin.res.btn_reject_title': 'Rechazar solicitud',
      'admin.res.btn_cancel': 'Cancelar',
      'admin.res.btn_cancel_title': 'Cancelar reserva confirmada',
      'admin.res.btn_note': 'Nota',
      'admin.res.btn_view': 'Ver',
      'admin.res.btn_detail_title': 'Ver detalle y nota interna',
      'admin.res.closed_final': 'Cerrada · Definitiva',
      'admin.res.cancelled_final': 'Cancelada · Definitiva',
      'admin.res.empty_filter': 'No hay reservas que coincidan con el filtro actual.',

      // Modales de confirmación, detalle y reserva manual
      'admin.confirm.badge': 'ACCIÓN DEFINITIVA',
      'admin.confirm.cancel_title': '¿Cancelar reserva confirmada {{code}}?',
      'admin.confirm.reject_title': '¿Rechazar solicitud {{code}}?',
      'admin.confirm.cancel_body': 'El espacio se liberará inmediatamente en el calendario y la reserva quedará cerrada de forma definitiva.',
      'admin.confirm.reject_body': 'El espacio se liberará inmediatamente en el calendario. Esta acción es definitiva y la solicitud no podrá volver a confirmarse.',
      'admin.confirm.wallet_warn': 'Las horas restantes de la Bolsa de Horas asociada también quedarán desactivadas.',
      'admin.confirm.cancel_note_label': 'Motivo / nota interna (opcional)',
      'admin.confirm.reject_note_label': 'Nota interna (opcional)',
      'admin.confirm.cancel_note_ph': 'Ej. Cancelación solicitada por el cliente...',
      'admin.confirm.reject_note_ph': 'Ej. Sin comprobante de pago / cliente desistió...',
      'admin.confirm.cancel_btn': 'Sí, cancelar reserva',
      'admin.confirm.reject_btn': 'Sí, rechazar',
      'admin.detail.close_aria': 'Cerrar detalle',
      'admin.detail.status': 'Estado actual',
      'admin.detail.type': 'Tipo',
      'admin.detail.client': 'Cliente',
      'admin.detail.email': 'Correo',
      'admin.detail.phone': 'Teléfono',
      'admin.detail.date_period': 'Fecha / Periodo',
      'admin.detail.subtotal': 'Subtotal',
      'admin.detail.total_vat': 'Total (con IVA)',
      'admin.detail.included_plan': 'Incluido en plan',
      'admin.detail.credit_notice_html': 'Al confirmar se abonarán automáticamente <strong>{{hours}} horas de sala</strong> a la Bolsa de Horas del cliente.',
      'admin.detail.note_label': 'Nota interna del asesor (opcional)',
      'admin.detail.note_ph': 'Ej. Pago verificado por Zelle / transferencia...',
      'admin.manual.eyebrow': 'RESERVA MANUAL / BLOQUEO',
      'admin.manual.title': 'Selecciona qué deseas reservar o bloquear',
      'admin.manual.desc': 'Se abrirá el flujo de reserva con tu sesión de staff para registrar la pre-reserva o bloqueo directamente en Supabase.',
      'admin.manual.hourly_cta': 'Reservar / bloquear por horas →',
      'admin.manual.monthly_cta': 'Reservar / bloquear mensual →',
      'admin.manual.offices_title': 'Oficinas Privadas',
      'admin.manual.desks_title': 'Escritorios Fijos',

      // CSV & Toasts de Reservas
      'admin.csv.headers': 'Código,Estado,Tipo,Cliente,Correo,Teléfono,Espacio,Unidad,Inicio,Fin,Subtotal USD,IVA USD,Total USD,Nota',
      'admin.toast.csv_exported': 'CSV exportado correctamente ({{count}} {{unit}}).',
      'admin.toast.res_word_one': 'reserva',
      'admin.toast.res_word_many': 'reservas',
      'admin.toast.already_closed_confirm': 'Esta reserva ya está cerrada de forma definitiva y no puede volver a confirmarse.',
      'admin.toast.confirmed_credit': 'Reserva confirmada y {{hours}}h abonadas a la Bolsa de Horas ({{plan}}).',
      'admin.toast.confirmed_ok': 'Reserva confirmada correctamente.',
      'admin.toast.already_closed': 'Esta reserva ya está cerrada de forma definitiva.',
      'admin.toast.only_reject_pending': 'Solo se pueden rechazar solicitudes en estado pendiente.',
      'admin.toast.only_cancel_confirmed': 'Solo se pueden cancelar reservas confirmadas.',
      'admin.toast.rejected_ok': 'Reserva {{code}} rechazada. El espacio ya está disponible nuevamente.',
      'admin.toast.cancelled_ok': 'Reserva {{code}} cancelada. El espacio ya está disponible nuevamente.',
      'admin.toast.status_updated': 'Reserva actualizada a estado "{{status}}".',
      'admin.toast.membership_confirmed': 'Membresía {{code}} confirmada: se abonaron {{hours}} horas de sala a {{email}}.',

      // Gestor visual de fotos
      'admin.photo.title': 'Galería y portada (Supabase Storage)',
      'admin.photo.uploading': 'Subiendo fotos...',
      'admin.photo.upload_btn': '+ Subir fotos desde tu PC',
      'admin.photo.grid_aria': 'Galería y selector de portada',
      'admin.photo.alt': 'Fotografía {{num}}',
      'admin.photo.remove_aria': 'Quitar fotografía {{num}}',
      'admin.photo.current_cover': 'Portada actual',
      'admin.photo.set_cover': 'Poner como portada',
      'admin.photo.empty': 'Sin fotos cargadas todavía. Usa "+ Subir fotos desde tu PC" para agregar imágenes.',
      'admin.photo.toast_uploaded': '{{count}} {{unit}} y guardada(s) en vivo.',
      'admin.photo.unit_one': 'foto subida',
      'admin.photo.unit_many': 'fotos subidas',
      'admin.photo.confirm_remove': '¿Quitar esta fotografía de la galería de este espacio?',
      'admin.photo.toast_removed': 'Fotografía eliminada y galería actualizada en vivo.',
      'admin.photo.toast_cover_ok': 'Portada actualizada y sincronizada en vivo.',

      // Categorías / Badges CRUD
      'admin.cat.salas': 'Salas de Reuniones',
      'admin.cat.social': 'Área Social',
      'admin.cat.eventos': 'Metrópolis / Eventos',
      'admin.cat.coworking': 'Coworking',
      'admin.cat.coworking_full': 'Zona Compartida / Coworking',
      'admin.cat.fixed_desk': 'Escritorio Fijo',
      'admin.cat.exec_office': 'Oficina Privada Ejecutiva',
      'admin.cat.new_plan': 'Nuevo Plan',
      'admin.cat.offices': 'Oficinas Privadas',
      'admin.cat.desks': 'Escritorios Fijos',
      'admin.cat.day_social': 'Por Día / Área Social',
      'admin.cat.freelancer': 'Membresía Freelancer',

      // Pestaña Oficinas Privadas
      'admin.off.title': 'Oficinas privadas',
      'admin.off.sub': 'Edita precios, escritorios físicos y fotografías. Los cambios se reflejan en vivo en toda la web.',
      'admin.off.add_btn': '+ Agregar oficina',
      'admin.off.new_title': 'Nueva Oficina Privada',
      'admin.off.new_sub': 'Crea una nueva oficina privada en Supabase; luego podrás subir sus fotos locales.',
      'admin.off.create_btn': 'Crear oficina en Supabase',
      'admin.off.pill_flex': 'Oficina Privada · Flexible',
      'admin.off.pill_excl': 'Oficina Privada · Exclusiva',
      'admin.off.sub_flex': 'Modo dual: alquiler completo o por escritorios fijos individuales',
      'admin.off.sub_excl': 'Uso exclusivo · ${{price}}/mes · {{min}}–{{max}} pers.',
      'admin.off.collapsed_sub': '{{name}} · {{mode}} · ${{price}}/mes · {{min}}–{{max}} pers.',
      'admin.off.mode_flex': 'Flexible',
      'admin.off.mode_excl': 'Uso exclusivo',
      'admin.off.type_priv': 'Oficina Privada',
      'admin.off.type_exec4': 'Oficina Ejecutiva (4 pers.)',
      'admin.off.type_exec68': 'Oficina Ejecutiva (6–8 pers.)',
      'admin.off.f_name': 'Nombre',
      'admin.off.f_name_ph': 'Ej. Oficina 12',
      'admin.off.f_id': 'ID único (opcional)',
      'admin.off.f_id_ph': 'ej. oficina-12',
      'admin.off.f_price': 'Precio completa USD',
      'admin.off.f_desks': 'Escritorios físicos',
      'admin.off.f_cap_min': 'Capacidad mín.',
      'admin.off.f_cap_max': 'Capacidad máx.',
      'admin.off.f_type': 'Tipo de oficina',
      'admin.off.f_desc': 'Descripción breve',
      'admin.off.chk_fixed': 'Permite Escritorio Fijo ($200/mes)',
      'admin.off.chk_team4': 'Permite Plan Equipo 4p ($780/mes)',
      'admin.off.toast_created': 'Oficina "{{name}}" creada en Supabase.',
      'admin.off.confirm_delete': '¿Eliminar permanentemente "{{name}}" de Supabase? Esta acción no se puede deshacer.',
      'admin.off.toast_deleted': 'Oficina "{{name}}" eliminada permanentemente.',
      'admin.off.toast_saved': 'Oficina "{{name}}" guardada (${{price}}/mes · {{desks}} escritorios).',

      // Pestañas Salas y Áreas Compartidas
      'admin.sp.salas_title': 'Salas de reuniones',
      'admin.sp.salas_sub': 'Edita capacidades, equipamiento y fotografías de las salas ejecutivas en vivo.',
      'admin.sp.comp_title': 'Áreas compartidas y eventos',
      'admin.sp.comp_sub': 'Gestiona Área Social, Zona Compartida y Metrópolis. Los cambios se reflejan en vivo en toda la web.',
      'admin.sp.add_sala': '+ Agregar sala',
      'admin.sp.add_area': '+ Agregar área',
      'admin.sp.new_sala': 'Nueva Sala de Reuniones',
      'admin.sp.new_area': 'Nueva Área Compartida / Eventos',
      'admin.sp.new_sub': 'Se creará en Supabase; luego podrás subir sus fotos locales y configurar tarifas.',
      'admin.sp.create_btn': 'Crear en Supabase',
      'admin.sp.f_name_ph_sala': 'Ej. Sala Madrid',
      'admin.sp.f_name_ph_area': 'Ej. Terraza Coworking',
      'admin.sp.f_id_ph_sala': 'ej. madrid',
      'admin.sp.f_id_ph_area': 'ej. terraza',
      'admin.sp.f_cap_max_full': 'Capacidad máxima',
      'admin.sp.f_tables': 'Mesas',
      'admin.sp.f_tables_ph': 'Ej. 1 mesa ejecutiva',
      'admin.sp.f_chairs': 'Sillas',
      'admin.sp.f_chairs_ph': 'Ej. 10 sillas',
      'admin.sp.f_cat': 'Categoría',
      'admin.sp.f_equip': 'Equipamiento (separado por comas)',
      'admin.sp.chk_wallet': 'Elegible para Bolsa de Horas',
      'admin.sp.chk_wallet_full': 'Elegible para Bolsa de Horas de Membresías',
      'admin.sp.chk_published': 'Publicado y reservable',
      'admin.sp.collapsed_meta': '{{cat}} · Máx. {{max}} pers.{{desks}}{{wallet}}',
      'admin.sp.meta_desks': ' · {{count}} escritorios',
      'admin.sp.meta_desks_phys': ' · {{count}} escritorios físicos',
      'admin.sp.meta_wallet': ' · Bolsa de Horas',
      'admin.sp.meta_wallet_full': ' · Elegible para Bolsa de Horas',
      'admin.sp.expanded_meta': 'Máx. {{max}} personas{{desks}}{{wallet}}',
      'admin.sp.toast_created': '"{{name}}" creado en Supabase.',
      'admin.sp.toast_deleted': '"{{name}}" eliminado permanentemente.',
      'admin.sp.toast_saved': 'Espacio "{{name}}" actualizado en vivo.',

      // Pestaña Planes
      'admin.plan.title': 'Planes y membresías',
      'admin.plan.sub': 'Los precios se expresan en USD (+IVA 16%). Edita beneficios, precios y horas abonadas en vivo.',
      'admin.plan.add_btn': '+ Nuevo plan',
      'admin.plan.new_title': 'Crear nuevo plan',
      'admin.plan.new_sub': 'Completa los campos para agregar un plan comercial en Supabase.',
      'admin.plan.create_btn': 'Crear plan en Supabase',
      'admin.plan.hours_per_mo': '{{hours}}h de sala/mes',
      'admin.plan.f_id': 'ID único',
      'admin.plan.f_id_ph': 'ej. plan-corporativo',
      'admin.plan.f_type': 'Tipo',
      'admin.plan.type_day': 'Por día',
      'admin.plan.type_month': 'Mensual',
      'admin.plan.f_price': 'Precio USD',
      'admin.plan.f_freq': 'Frecuencia',
      'admin.plan.f_space': 'Espacio incluido',
      'admin.plan.f_hours_text': 'Texto horas de sala',
      'admin.plan.f_hours_num': 'Horas abonadas/mes',
      'admin.plan.f_badge': 'Etiqueta',
      'admin.plan.f_benefits': 'Beneficios (separados por comas)',
      'admin.plan.toast_saved': 'Plan "{{name}}" guardado y sincronizado en vivo.',
      'admin.plan.confirm_delete': '¿Eliminar permanentemente el plan "{{name}}" de Supabase? Esta acción no se puede deshacer.',
      'admin.plan.toast_deleted': 'Plan "{{name}}" eliminado permanentemente.',
      'admin.plan.toast_toggle': 'Plan "{{name}}": {{status}}.',

      // Pestaña Horarios y Tarifas
      'admin.set.title': 'Horarios y tarifas',
      'admin.set.sub': 'Configura los horarios operativos, reglas globales, tarifas por espacio y días feriados en vivo.',
      'admin.set.hours_title': 'Horarios de atención',
      'admin.set.weekdays': 'Lunes a Viernes',
      'admin.set.saturday': 'Sábado',
      'admin.set.sunday': 'Domingo',
      'admin.set.to_sep': 'a',
      'admin.set.closed': 'Cerrado',
      'admin.set.open': 'Abierto',
      'admin.set.save_hours': 'Guardar horarios',
      'admin.set.global_title': 'Reglas globales y planes',
      'admin.set.vat_label': 'IVA vigente (%)',
      'admin.set.lock_label': 'Bloqueo temporal pre-reserva (horas)',
      'admin.set.social_limit_label': 'Tope reservas individuales Área Social/día',
      'admin.set.save_config': 'Guardar configuración',
      'admin.set.eligible_title': 'Salas elegibles para Bolsa de Horas',
      'admin.set.eligible_count': '{{count}} activas',
      'admin.set.eligible_sub': 'Por defecto incluye únicamente Sala Beijing y Sala Londres (excluye Tokio, Berlín, Área Social y Metrópolis).',
      'admin.set.save_eligible': 'Guardar salas elegibles',
      'admin.set.rates_title': 'Tarifas por espacio',
      'admin.set.edit_rates': 'Editar tarifas',
      'admin.set.rules_count': '{{count}} reglas de tarifa por día configuradas',
      'admin.set.rules_count_short': '{{count}} reglas de tarifa por día',
      'admin.set.plans_only_sub': 'Comercializado por planes (sin tarifa por hora)',
      'admin.set.plans_only_note': 'Este espacio se reserva mediante Day Pass y Membresías en la pestaña Planes.',
      'admin.set.sunday_hidden_note': 'Domingos cerrados en Horarios de atención. Si activas el interruptor de Domingo arriba, podrás editar su tarifa aquí.',
      'admin.set.rule_weekdays': 'Lunes a viernes',
      'admin.set.rule_saturday': 'Sábados',
      'admin.set.rule_sunday': 'Domingos',
      'admin.set.rule_holiday': 'Feriados',
      'admin.set.f_rate_1h': '1.ª hora USD',
      'admin.set.f_threshold': 'Umbral N hrs',
      'admin.set.f_rate_th': 'Desde N hrs USD',
      'admin.set.f_flat': 'Tarifa plana USD',
      'admin.set.chk_advisor': 'Confirmar con asesor',
      'admin.set.chk_active_fem': 'Activa',
      'admin.set.save_rate': 'Guardar tarifa',
      'admin.set.holidays_title': 'Días feriados y bloqueos especiales',
      'admin.set.holidays_count': '{{count}} registrados',
      'admin.set.holidays_sub': 'Los domingos permanecen cerrados por defecto. Agrega o elimina feriados nacionales.',
      'admin.set.f_date': 'Fecha',
      'admin.set.f_desc': 'Descripción',
      'admin.set.f_desc_ph': 'Ej. Feriado nacional',
      'admin.set.add_holiday': 'Agregar feriado',
      'admin.set.del_holiday_aria': 'Eliminar feriado {{date}}',
      'admin.set.toast_hours_toggled': 'Horario actualizado ({{status}}).',
      'admin.set.err_close_after_open': 'La hora de cierre debe ser posterior a la hora de apertura.',
      'admin.set.toast_hours_saved': 'Horarios de atención guardados y sincronizados en vivo.',
      'admin.set.toast_config_saved': 'Configuración global guardada y sincronizada en vivo.',
      'admin.set.toast_social_limit': 'Tope diario de Área Social actualizado a {{limit}} reservas.',
      'admin.set.toast_eligible_saved': 'Salas elegibles actualizadas en vivo.',
      'admin.set.toast_rate_saved': 'Tarifa guardada y sincronizada en vivo.',
      'admin.set.toast_hour_saved': 'Horario de atención guardado en vivo.',
      'admin.set.toast_holiday_added': 'Feriado agregado en vivo.',
      'admin.set.toast_holiday_deleted': 'Feriado eliminado en vivo.',

      // Modal Términos y Condiciones
      'terms.eyebrow': 'TÉRMINOS Y CONDICIONES',
      'terms.title': 'Términos y Condiciones Generales (Versión 1.1)',
      'terms.company_line': 'METRO-HUB Coworking Space C.A.',
      'terms.s1_title': '1. Naturaleza de la pre-reserva y bloqueo temporal',
      'terms.s1_body_html': 'Toda solicitud enviada a través de la web constituye una <strong>pre-reserva</strong> sin cobro automático en línea. El horario o espacio queda bloqueado temporalmente por <strong>24 horas</strong> (o hasta <strong>2 horas antes</strong> del inicio si se reserva el mismo día). La reserva pasa a estado confirmado únicamente al validarse el pago con un asesor; de no completarse en ese plazo, la disponibilidad se libera automáticamente.',
      'terms.s2_title': '2. Tarifas, impuestos y métodos de pago',
      'terms.s2_body_html': 'Las tarifas se expresan en dólares estadounidenses (USD) y no incluyen <strong>IVA (16%)</strong>, el cual se muestra desglosado en la cotización y factura. Se aceptan transferencia y Pago Móvil en bolívares a la tasa oficial BCV vigente, efectivo en divisas, Zelle y demás medios coordinados con el asesor. Los pagos en divisas se rigen por la normativa tributaria vigente (incluyendo IGTF cuando aplique).',
      'terms.s3_title': '3. Depósito en garantía (Oficinas Privadas y Escritorios Fijos)',
      'terms.s3_body_html': 'Las contrataciones mensuales de Oficinas Privadas y Escritorios Fijos requieren un depósito en garantía reembolsable equivalente a <strong>un (1) mes de canon sin IVA</strong>. Este depósito será reintegrado en un plazo de <strong>5 a 10 días hábiles</strong> tras finalizar el contrato, una vez entregado el espacio y accesos en buenas condiciones y verificada la solvencia administrativa.',
      'terms.s4_title': '4. Cancelaciones, reprogramaciones y no-show',
      'terms.s4_body_html': '<ul><li><strong>Salas de reunión, Área Social para Eventos y Gran Salón Metrópolis:</strong> permiten reprogramación sin penalidad avisando con al menos <strong>24 horas</strong> de anticipación (sujeto a disponibilidad). Las cancelaciones fuera de plazo o inasistencias (<em>no-show</em>) no son reembolsables.</li><li><strong>Day Pass:</strong> reprogramable por una única vez avisando antes del inicio de la jornada reservada; no reembolsable.</li><li><strong>Oficinas Privadas y Planes Mensuales:</strong> el mes iniciado no es reembolsable. Para no renovar un plan mensual se requiere preaviso mínimo de <strong>15 días</strong> continuos antes del vencimiento.</li></ul>',
      'terms.s5_title': '5. Bolsa de Horas de Sala (`CH-XXXX`)',
      'terms.s5_body_html': 'Las horas de sala incluidas en membresías y oficinas aplican exclusivamente en <strong>Sala Beijing</strong> o <strong>Sala Londres</strong> (sujeto a disponibilidad), tienen vigencia únicamente durante el período activo del plan (no son acumulables para renovaciones futuras ni transferibles a terceros) y pueden cancelarse con reintegro a la bolsa avisando con un mínimo de <strong>12 horas</strong> de anticipación.',
      'terms.s6_title': '6. Horario, puntualidad y uso de instalaciones',
      'terms.s6_body_html': 'Horario operativo: Lunes a Viernes de 8:00 am a 9:00 pm y Sábados de 9:00 am a 8:00 pm (Domingos cerrado). La reserva cubre estrictamente el bloque contratado; el tiempo adicional queda sujeto a disponibilidad y se factura según la tarifa horaria vigente. Debe respetarse en todo momento el aforo máximo de cada espacio; el titular responde por daños ocasionados a mobiliario, pantallas o equipos.',
      'terms.s7_title': '7. Acceso, seguridad y normas de convivencia',
      'terms.s7_body_html': 'El acceso para miembros y usuarios se gestiona mediante registro y control biométrico en sede. METRO-HUB es un espacio 100% libre de humo y vapeo. Las visitas breves deben registrarse en recepción; cualquier acompañante que permanezca trabajando en áreas compartidas requiere Day Pass o plan activo.',
      'terms.s8_title': '8. Responsabilidad sobre objetos personales',
      'terms.s8_body': 'METRO-HUB no asume responsabilidad por objetos personales olvidados, extraviados o dejados sin supervisión en áreas comunes.',
      'terms.s9_title': '9. Contacto y actualizaciones',
      'terms.s9_body_html': 'METRO-HUB Coworking Space C.A. podrá actualizar estos términos cuando sea necesario. Consultas: <a href="mailto:info@metrohubs.net">info@metrohubs.net</a> · <a href="tel:+582129944327">+58 212 994 4327</a> · <a href="tel:+584242838757">+58 424 283 8757</a> · <a href="https://instagram.com/metrohub.ccs" target="_blank" rel="noopener">Instagram @metrohub.ccs</a> · C.C. Paseo Las Mercedes, Piso 2, Local 154, Caracas, Venezuela.',

      // Política de Privacidad
      'privacy.eyebrow': 'POLÍTICA DE PRIVACIDAD',
      'privacy.title': 'Política de Privacidad',
      'privacy.company_line': 'METRO-HUB Coworking Space C.A.',
      'privacy.s1_title': '1. Responsable del tratamiento',
      'privacy.s1_body': 'METRO-HUB Coworking Space C.A., ubicado en C.C. Paseo Las Mercedes, Piso 2, Local 154, Caracas, Venezuela.',
      'privacy.s2_title': '2. Información que recopilamos',
      'privacy.s2_body': 'Datos proporcionados voluntariamente al registrarte, contactarnos o solicitar una reserva (nombre, correo electrónico, número de WhatsApp, documento de identidad, empresa opcional, historial de reservas/bolsas de horas) y datos de registro biométrico en sede para el control de acceso físico.',
      'privacy.s3_title': '3. Finalidad de uso',
      'privacy.s3_body': 'Exclusivamente para gestionar pre-reservas, enviar códigos de acceso (OTP) y notificaciones de estado, emitir cotizaciones y facturación, coordinar atención vía WhatsApp o correo, y resguardar la seguridad de las instalaciones.',
      'privacy.s4_title': '4. Confidencialidad y resguardo',
      'privacy.s4_body': 'Los datos se almacenan bajo medidas técnicas de acceso restringido. METRO-HUB no vende, alquila ni cede datos personales a terceros, salvo requerimiento legal competente o proveedores tecnológicos estrictamente necesarios para operar la plataforma.',
      'privacy.s5_title': '5. Derechos del titular y contacto',
      'privacy.s5_body_html': 'Puedes solicitar en cualquier momento la actualización, rectificación o eliminación de tus datos escribiendo a <a href="mailto:info@metrohubs.net">info@metrohubs.net</a>.'
    },

    en: {
      // Meta & Document
      'meta.title': 'METRO-HUB | Your Operations Hub · Coworking in Las Mercedes',
      'meta.description': 'METRO-HUB, architectural coworking at C.C. Paseo Las Mercedes, Floor 2, Suite 154, Caracas. Meeting rooms, dedicated desks, private offices, and Day Pass.',

      // Language Switcher
      'lang.group_aria': 'Language switcher',
      'lang.es_aria': 'Cambiar idioma a Español',
      'lang.en_aria': 'Switch language to English',
      'lang.mobile_label': 'Language',

      // Header & Navigation
      'header.logo_aria': 'METRO-HUB Home',
      'nav.main_aria': 'Main navigation',
      'nav.home': 'Home',
      'nav.gallery': 'Gallery',
      'nav.location': 'Location',
      'nav.contact': 'Contact',
      'nav.my_reservations': 'My Bookings',
      'nav.my_reservations_title': 'View my registered bookings',
      'nav.profile_aria': 'Profile menu',
      'nav.profile_default_name': 'My METRO-HUB Account',
      'nav.profile_reservations': 'My Bookings & Hour Wallet',
      'nav.profile_admin': 'Admin Panel',
      'nav.logout': 'Sign out',
      'nav.book_cta': 'Book your space',
      'nav.hamburger_aria': 'Open navigation menu',
      'drawer.aria': 'Mobile menu',
      'drawer.close_aria': 'Close menu',
      'drawer.whatsapp_cta': 'Chat with an advisor on WhatsApp',
      'drawer.address_short': 'C.C. Paseo Las Mercedes, Floor 2, Suite 154 · Caracas',

      // Footer & Floating WhatsApp
      'footer.brand_desc': 'Architectural coworking, private offices, and corporate meeting rooms in Las Mercedes, Caracas.',
      'footer.nav_aria': 'Footer navigation',
      'footer.heading_explore': 'Explore',
      'footer.link_offices': 'Private Offices',
      'footer.link_plans': 'Plans & Memberships',
      'footer.heading_location': 'Location & Contact',
      'footer.address': 'C.C. Paseo Las Mercedes, Floor 2, Suite 154, Caracas, Venezuela',
      'footer.directions': 'Get directions ↗',
      'footer.instagram_aria': 'Instagram @metrohub.ccs',
      'footer.whatsapp_aria': 'WhatsApp +58 424 283 8757',
      'footer.heading_hours': 'Hours',
      'footer.book_link': 'Book your space →',
      'footer.copyright': '© 2026 METRO-HUB Coworking Space C.A. All rights reserved.',
      'footer.vat_notice': 'Prices in USD · Excludes 16% VAT.',
      'footer.terms_link': 'Terms & Conditions',
      'footer.privacy_link': 'Privacy Policy',
      'legal.back_home': '← Back to home',
      'legal.back_previous': '← Back',
      'legal.back_booking': '← Back to booking',
      'wa.float_label': 'Chat with us',
      'wa.float_aria': 'Message us on WhatsApp',
      'wa.default_greeting': 'Hello METRO-HUB, I would like information about your workspaces and availability at Paseo Las Mercedes.',

      // Hero Home
      'hero.eyebrow': 'PASEO LAS MERCEDES · CARACAS',
      'hero.title': 'YOUR OPERATIONS HUB',
      'hero.subtitle': 'You bring the ideas. We create the space.',
      'hero.cta_primary': 'Book your space',
      'hero.cta_secondary': 'Explore spaces',
      'hero.photo_alt': 'Real workspaces at METRO-HUB Coworking in Paseo Las Mercedes, Caracas',
      'hero.indicators_aria': 'METRO-HUB cover gallery',
      'hero.slide_aria': 'View photo {{current}} of {{total}}',
      'hero.alt_social': 'Social Area at METRO-HUB Coworking in Paseo Las Mercedes, Caracas',
      'hero.alt_metropolis': 'Metropolis Grand Hall for conferences and events at METRO-HUB',
      'hero.alt_shared': 'Shared Zone with Dedicated Desks at METRO-HUB',
      'hero.alt_beijing': 'Executive meeting room at METRO-HUB Caracas',

      // Home: Our Spaces
      'home.spaces.title': 'Our spaces',
      'home.spaces.grid_aria': 'Our spaces',
      'home.spaces.card_social': 'Social Area',
      'home.spaces.card_offices': 'Private Offices',
      'home.spaces.card_desks': 'Dedicated Desks',
      'home.spaces.card_rooms': 'Rooms & Events',
      'home.spaces.from_day': 'From ${{price}} / day',
      'home.spaces.from_month': 'From ${{price}} / mo',
      'home.spaces.from_hour': 'From ${{price}} / hr',
      'home.spaces.img_alt': '{{title}} at METRO-HUB',

      // Home: Your Workday at METRO-HUB
      'home.exp.title': 'Your workday at METRO-HUB',
      'home.exp.gallery_link': 'Take the Gallery tour',
      'home.exp.metrics_aria': 'Workspace figures and hours',
      'home.exp.metric_rooms_html': '<span id="stat-rooms-count">{{count}}</span> Executive Rooms',
      'home.exp.metric_social_html': 'Social Area · <span id="stat-social-cap">{{cap}}</span> people',
      'home.exp.metric_salon_html': 'Grand Hall · <span id="stat-salon-cap">{{cap}}</span> people',
      'home.exp.open_mon_sun': 'Mon–Sun',
      'home.exp.open_mon_sat': 'Mon–Sat',
      'home.exp.open_mon_fri': 'Mon–Fri',
      'home.exp.sundays_closed': 'Closed Sundays',
      'home.exp.sat_prefix': 'Sat',
      'home.exp.sun_prefix': 'Sun',
      'home.exp.cta_gallery': 'View in Gallery',
      'home.exp.p1_tab': '01 Internet',
      'home.exp.p1_title': 'High-Speed Fiber Internet',
      'home.exp.p1_badge': 'Fiber optic · All areas',
      'home.exp.p1_desc': 'High-speed Wi-Fi engineered for HD video calls, large file transfers, and entire teams working simultaneously without drops.',
      'home.exp.p1_short': 'Fiber-optic Wi-Fi across all areas',
      'home.exp.p1_alt': 'Workstations equipped with fiber-optic Wi-Fi at METRO-HUB',
      'home.exp.p2_tab': '02 Coffee Bar',
      'home.exp.p2_title': 'Coffee Bar & Hydration',
      'home.exp.p2_badge': 'Unlimited coffee & water',
      'home.exp.p2_desc': 'Our coffee and hydration station is always ready throughout your workday to keep your energy up and welcome your guests.',
      'home.exp.p2_short': 'Unlimited coffee and water all day',
      'home.exp.p2_alt': 'Coffee Bar and unlimited hydration station at METRO-HUB',
      'home.exp.p3_tab': '03 Lounge',
      'home.exp.p3_title': 'Lounge & Dining Area',
      'home.exp.p3_badge': 'Breaks, lunch & networking',
      'home.exp.p3_desc': 'A comfortable setting away from your desk to enjoy lunch, recharge, or connect organically with the community.',
      'home.exp.p3_short': 'Comfortable lounge to dine and connect',
      'home.exp.p3_alt': 'Lounge and dining area at METRO-HUB Social Area',

      // Home: Meeting Rooms & Grand Hall
      'home.rooms.title': 'Meeting rooms & Grand Hall',
      'home.rooms.filter_aria': 'Filter rooms and event spaces',
      'home.rooms.tab_all': 'All',
      'home.rooms.tab_rooms': 'Meeting Rooms',
      'home.rooms.tab_events': 'Events',
      'home.rooms.grid_aria': 'Meeting rooms and event spaces',
      'home.rooms.social_events_title': 'Social Area · Events',
      'home.rooms.up_to_ppl': 'Up to {{max}} ppl',
      'home.rooms.max_ppl': 'Max. {{max}} ppl',
      'home.rooms.zoom_aria': 'Enlarge photos of {{title}}',
      'home.rooms.cta': 'Check availability',

      // Home: Plans & Memberships
      'home.plans.title': 'Plans & memberships',
      'home.plans.filter_aria': 'Filter plans by profile',
      'home.plans.tab_all': 'All',
      'home.plans.tab_day': 'By Day',
      'home.plans.tab_freelancers': 'Freelancers',
      'home.plans.tab_offices': 'Dedicated Desks & Offices',
      'home.plans.grid_aria': 'Available plans',
      'home.plans.badge_popular': 'Most popular',
      'home.plans.badge_new': 'New',
      'home.plans.badge_recommended': 'Recommended',
      'home.plans.consult_advisor': 'Inquire with an advisor',
      'home.plans.from_prefix': 'From ',
      'home.plans.period_day': 'day',
      'home.plans.period_month': 'month',
      'home.plans.cta': 'Check availability',
      'home.plans.vat_footnote': 'Prices exclude 16% VAT.',
      'home.plans.wa_inquiry': 'Hello METRO-HUB, I am interested in booking the {{plan}} plan. Could you confirm availability and next steps?',

      // Hidden fallback sections in index.html
      'home.audience.tag': 'COMMUNITY PILLARS',
      'home.audience.title': 'WHO METRO-HUB IS FOR',
      'home.audience.subtitle': 'A multidisciplinary ecosystem built to provide the exact infrastructure for three profiles driving Caracas forward.',
      'home.steps.tag': 'SEAMLESS EXPERIENCE',
      'home.steps.title': 'BOOK IN 4 STEPS',
      'home.steps.subtitle': 'A fast, transparent process assisted by our team to secure your ideal desk or meeting room.',
      'home.steps.cta': 'Start booking now →',

      // Dynamic Business Hours
      'hours.closed': 'Closed',
      'hours.closed_holidays': 'Closed (Holidays subject to confirmation)',
      'hours.holidays_note': '(Holidays subject to confirmation)',
      'hours.weekdays_short': 'Mon–Fri',
      'hours.saturdays': 'Saturdays',
      'hours.sundays': 'Sundays',
      'hours.day_1': 'Monday',
      'hours.day_2': 'Tuesday',
      'hours.day_3': 'Wednesday',
      'hours.day_4': 'Thursday',
      'hours.day_5': 'Friday',
      'hours.day_6': 'Saturday',
      'hours.day_0': 'Sunday',

      // Editorial Gallery & Lightbox
      'gallery.hero_alt': 'Bright panoramic view of METRO-HUB at Paseo Las Mercedes, Caracas',
      'gallery.hero_eyebrow': 'VISUAL TOUR · PASEO LAS MERCEDES',
      'gallery.hero_title': 'EVERY SPACE, DESIGNED FOR YOUR BEST WORKDAY',
      'gallery.hero_sub': 'Natural light, contemporary architecture, and corners crafted for deep focus.',
      'gallery.tabs_aria': 'Gallery categories',
      'gallery.grid_aria': 'METRO-HUB photo showroom',
      'gallery.tab_all': 'Full Tour',
      'gallery.tab_welcome': 'Welcome & Coffee',
      'gallery.tab_work': 'Work & Community',
      'gallery.tab_offices': 'Private Offices',
      'gallery.tab_rooms': 'Rooms & Events',
      'gallery.chapter_kicker': 'Chapter {{num}}',
      'gallery.ch1_title': 'Welcome, Coffee & Lounge',
      'gallery.ch1_cta': 'Book Day Pass',
      'gallery.ch2_title': 'Work & Community',
      'gallery.ch2_cta_social': 'Social Area',
      'gallery.ch2_cta_desks': 'Dedicated Desks',
      'gallery.ch3_title': 'Private Offices',
      'gallery.ch3_cta': 'View all offices',
      'gallery.ch4_title': 'Meeting Rooms & Events',
      'gallery.ch4_cta': 'View rooms on Home',
      'gallery.note_kicker': 'METRO-HUB Atmosphere',
      'gallery.note_quote': 'Reception, unlimited coffee and hydration bar, and inviting spaces crafted to host guests or take a mindful break.',
      'gallery.note_cta': 'Explore areas',
      'gallery.zoom_aria': 'Enlarge {{title}}',
      'gallery.view_space_btn': 'View space →',
      'gallery.closing_title': 'Ready to choose your space?',
      'gallery.closing_sub': 'Schedule a tour or book your workday today at Paseo Las Mercedes.',
      'gallery.closing_cta': 'Book your space',
      'gallery.shot_num': 'Shot {{num}}',
      'gallery.photo_num': 'Photo {{num}}',
      'gallery.view_num': 'View {{num}}',

      // Curated Gallery Items
      'gx.welcome.1.title': 'Lounge & Dining',
      'gx.welcome.1.desc': 'Wood tables and booth seating to pause and connect.',
      'gx.welcome.1.cap': 'Included in all plans',
      'gx.welcome.2.title': 'Welcome Lobby',
      'gx.welcome.2.desc': 'Warm reception on Floor 2 at C.C. Paseo Las Mercedes.',
      'gx.welcome.2.cap': 'Biometric access Mon–Sat',
      'gx.welcome.3.title': 'Coffee Bar & Hydration',
      'gx.welcome.3.desc': 'Coffee and water always ready throughout your workday.',
      'gx.welcome.3.cap': 'Unlimited during your visit',
      'gx.welcome.4.title': 'Main Reception',
      'gx.welcome.4.desc': 'Hospitality from your very first step.',
      'gx.welcome.4.cap': 'Mon–Sat · Front desk open',
      'gx.welcome.5.title': 'Waiting Lounge',
      'gx.welcome.5.desc': 'Warm architectural finishes and attentive service.',
      'gx.welcome.6.title': 'Natural Light & Pause',
      'gx.welcome.6.desc': 'Expansive windows and comfortable corners.',
      'gx.welcome.6.cap': 'Climate-controlled common areas',
      'gx.work.social_0': 'Collaboration & Phone Booth',
      'gx.work.social_1': 'Vibrant Community',
      'gx.work.social_2': 'Flexible Coworking',
      'gx.work.social_3': 'Light & Comfort',
      'gx.work.social_4': 'Work Corner',
      'gx.work.social_5': 'Social Perspective',
      'gx.work.social_6': 'Social Area',
      'gx.work.social_desc': 'Flexible coworking with fiber-optic Wi-Fi, private phone booth, and unlimited coffee.',
      'gx.work.fixed_0': 'Shared Zone',
      'gx.work.fixed_1': 'Dedicated Workstations',
      'gx.work.fixed_2': 'Private Partitions',
      'gx.work.fixed_3': 'Dedicated Desk',
      'gx.work.fixed_4': 'Daily Focus',
      'gx.work.fixed_cap': '{{count}} dedicated desks',
      'gx.work.fixed_desc': 'Assigned workstation with privacy divider, storage pedestal, and Mon–Sat biometric access.',
      'gx.rooms.events_suffix': 'Events',
      'gx.rooms.default_desc': 'Equipped room with display, whiteboard, high-speed Wi-Fi, and A/C.',
      'gx.stage.lounge_title': 'Lounge & Dining',
      'gx.stage.lounge_full': 'Lounge & Dining · METRO-HUB Atmosphere',
      'gx.stage.lounge_desc': 'Wooden tables, booth seating, and warm lighting to take a break, have lunch, or chat.',
      'gx.stage.colab_suffix': 'Collaboration',
      'gx.stage.colab_full_suffix': 'Collaboration & Booth',
      'gx.stage.colab_desc': 'Active collaboration next to the private phone booth.',
      'gx.stage.community_suffix': 'Community',
      'gx.stage.community_full_suffix': 'Vibrant Community',
      'gx.stage.community_desc': 'Real connections and collaborative energy at Paseo Las Mercedes.',
      'gx.stage.offices_title': 'Executive Offices',
      'gx.stage.offices_full': 'Turnkey Private Offices · Ready to Move In',
      'gx.stage.offices_cap': '{{count}} private offices',
      'gx.stage.offices_desc': 'Enclosed offices ready to operate, with biometric access and included meeting room hours.',
      'gx.stage.beijing_full_suffix': 'Executive',
      'gx.stage.beijing_desc': 'Smart TV, soundbar, and whiteboard for executive meetings.',
      'gx.stage.metro_train_suffix': 'Training',
      'gx.stage.metro_train_full_suffix': 'Training Setup',
      'gx.stage.metro_train_desc': 'Modular seating for training sessions, workshops, and conferences.',
      'gx.stage.metro_ev_full_suffix': 'Events & Masterclasses',
      'gx.stage.metro_ev_desc': 'Launches, conferences, and live masterclasses.',
      'home.rooms.purpose_beijing': 'When key decisions call for a private room.',
      'home.rooms.purpose_londres': 'When your presentation demands design, light, and versatility.',
      'home.rooms.purpose_tokio': 'When your team gathers to train, ideate, and move forward.',
      'home.rooms.purpose_berlin': 'When board meetings and workshops set the direction.',
      'home.rooms.purpose_area_social': 'When your private gathering deserves warmth, design, and style.',
      'home.rooms.purpose_gran_salon': 'When your conference or corporate event takes center stage.',
      'carousel.page_aria': 'Page {{current}} of {{total}}',
      'booking.dp.day_selected_aria': ', selected',
      'booking.dp.day_full_aria': ', no spots available',
      'booking.dp.day_closed_aria': ', closed',
      'booking.dp.day_event_aria': ', private event scheduled in Social Area',
      'booking.er.occ_tip': 'Booked {{ranges}}',
      'contact.err_incomplete': 'Please complete all fields before submitting.',
      'contact.saved_html': 'Message saved successfully for <strong>info@metrohubs.net</strong>.<br>Thank you, {{name}}. We received your inquiry from {{email}}.',
      'contact.copied': 'Email copied: info@metrohubs.net',
      'contact.copy_failed': 'Could not copy automatically. Please use info@metrohubs.net.',

      // Lightbox
      'lbx.viewer_aria': 'Image viewer',
      'lbx.thumbs_aria': 'Gallery thumbnails',
      'lbx.thumb_aria': 'View photo {{num}}: {{title}}',
      'lbx.close_aria': 'Close viewer',
      'lbx.prev_aria': 'Previous photo',
      'lbx.next_aria': 'Next photo',
      'lbx.cta_reservable': 'View space & availability →',
      'lbx.cta_explore': 'Explore available spaces →',

      // Location
      'loc.hero_alt': 'METRO-HUB reception at C.C. Paseo Las Mercedes, Floor 2',
      'loc.hero_eyebrow': 'LAS MERCEDES · CARACAS',
      'loc.hero_title': 'PASEO LAS MERCEDES · FLOOR 2',
      'loc.map_title': 'Map of C.C. Paseo Las Mercedes, Caracas',
      'loc.map_badge': 'METRO-HUB · Floor 2, Suite 154',
      'loc.kicker_address': 'ADDRESS',
      'loc.address_title': 'C.C. Paseo Las Mercedes, Floor 2, Suite 154',
      'loc.address_text': 'Av. Pedro Eraso, Las Mercedes, Caracas, Venezuela.',
      'loc.kicker_hours': 'OPERATING HOURS',
      'loc.weekdays': 'Monday to Friday',
      'loc.saturdays': 'Saturdays',
      'loc.sundays': 'Sundays',
      'loc.attr_parking': 'Guarded parking',
      'loc.attr_security': '24-hour security',
      'loc.attr_dining': 'Dining & retail district',
      'loc.maps_cta': 'Open in Google Maps ↗',
      'loc.access_aria': 'Access highlights',
      'loc.access_1': 'Direct vehicle access to the mall parking garage',
      'loc.access_2': 'Quick access up to Floor 2 (Suite 154)',
      'loc.access_3': 'Minutes from El Rosal, Chacaíto, and Prados del Este highway',

      // Contact
      'contact.photo_alt': 'Warm architectural interior of METRO-HUB at Paseo Las Mercedes, Caracas',
      'contact.photo_caption': 'Visit us at Paseo Las Mercedes or message us directly to plan your workday.',
      'contact.eyebrow': 'DIRECT ASSISTANCE',
      'contact.headline': 'CONNECT WITH METRO-HUB',
      'contact.lead': 'Our team replies right away for workspace, event, or membership inquiries.',
      'contact.ch_wa_title': 'WhatsApp & Phone: +58 424 283 8757 · +58 212 994 4327',
      'contact.ch_wa_sub': 'Immediate response during operating hours',
      'contact.ch_email_title': 'Email: info@metrohubs.net',
      'contact.ch_email_sub': 'Corporate quotes & private events',
      'contact.ch_ig_title': 'Instagram: @metrohub.ccs',
      'contact.ch_ig_sub': 'Updates & community',
      'contact.cta_book': 'Book your space',
      'contact.cta_wa': 'Chat on WhatsApp',
      'contact.form_missing': 'Please fill out all fields before submitting.',
      'contact.form_saved_html': 'Message saved for <strong>info@metrohubs.net</strong>.<br>Thank you, {{name}}. We received your inquiry from {{email}}.',
      'contact.email_copied': 'Email copied: info@metrohubs.net',
      'contact.email_copy_fail': 'Could not copy automatically. Please use info@metrohubs.net.',

      // Space Detail Back Links & Galleries
      'detail.back_gallery': '← Back to Gallery',
      'detail.back_plans': '← Back to plans',
      'detail.back_spaces': '← Back to spaces',
      'detail.back_offices': '← Back to offices',
      'detail.not_found': 'Space not found.',
      'detail.gallery_aria': '{{title}} gallery',
      'detail.zoom_photo_aria': 'Enlarge photo of {{title}}',
      'detail.zoom_pill': 'Enlarge photo ↗',
      'detail.zoom_hint': 'Enlarge photo',
      'detail.thumbs_aria': 'Available thumbnails',
      'detail.thumb_of_aria': 'View photo {{index}} of {{total}}',
      'detail.thumb_aria': 'View photo {{index}}',
      'detail.next_photo_aria': 'View next photo',
      'detail.iva_footnote': 'Prices in USD · Excludes {{iva}}% VAT.',
      'detail.iva_short_note': '*Prices exclude {{iva}}% VAT*',
      'detail.hour_wallet_note': 'Meeting room hours included in monthly plans can be redeemed exclusively in Beijing Room and London Room. Other rooms are booked separately.',
      'detail.deposit_inline': 'ⓘ A refundable security deposit equal to 1 month of the space applies upon formalizing the lease.',
      'detail.view_terms': 'View terms',
      'detail.view_terms_full': 'View terms & conditions →',
      'detail.deposit_footnote': 'Refundable 1-month security deposit applies upon formalizing · Prices in USD, excludes {{iva}}% VAT.',

      // Detail: Social Area
      'social.hero_title': 'SOCIAL AREA',
      'social.eyebrow': 'FLEXIBLE COWORKING & PRIVATE EVENTS',
      'social.heading': 'A versatile setting for your workday or private event',
      'social.lead': 'Work at your own pace at our open tables, take private video calls from the phone booth, or book the entire venue for workshops, talks, networking, and corporate launches for up to {{max}} guests.',
      'social.specs_aria': 'Social Area specifications',
      'social.spec_cap_label': 'Event capacity',
      'social.spec_cap_val': 'Up to {{max}} people',
      'social.spec_tables_label': 'Tables',
      'social.spec_chairs_label': 'Seating & lounge',
      'social.spec_booth_label': 'Phone booth',
      'social.spec_booth_val': 'Private for calls',
      'social.modes_eyebrow': 'TWO WAYS TO USE THE SOCIAL AREA',
      'social.modes_title': 'How would you like to book the {{name}}?',
      'social.toggle_aria': 'Social Area usage mode',
      'social.tab_coworking': 'Individual Work (Coworking)',
      'social.tab_events': 'Private Events (Hourly)',
      'social.tag_day': 'By day',
      'social.tag_month': 'Monthly',
      'social.chosen_plan': 'Selected plan',
      'social.per_day_iva': '/ day + VAT',
      'social.per_month_iva': '/ month + VAT',
      'social.cta_check': 'Check availability',
      'social.cta_choose': 'Choose plan',
      'social.ev_eyebrow': 'FULL VENUE RENTAL FOR EVENTS',
      'social.ev_title': 'Book the Social Area by the hour (up to {{max}} people)',
      'social.ev_desc': 'Ideal for workshops, networking, intimate product launches, panels, and corporate gatherings. Includes full furniture ({{tables}}, {{chairs}}), high-speed Wi-Fi, and hydration.',
      'social.ev_weekdays': 'Monday to Friday',
      'social.ev_saturdays': 'Saturdays',
      'social.ev_rate_1h': '${{price}} / hour (1h)',
      'social.ev_rate_weekday_sub': 'From {{th}}h+: ${{price}}/h + VAT · No flat rate',
      'social.ev_rate_sat_sub': 'From {{th}}h+: ${{price}}/h + VAT · Closed Sundays',
      'social.ev_cta': 'Book Social Area for event →',

      // Private Offices Catalog & Detail
      'offices.hero_title': 'PRIVATE OFFICES',
      'offices.included_aria': 'Included with private offices',
      'offices.included_label': 'INCLUDED:',
      'offices.inc_access': 'Mon–Sat access',
      'offices.inc_bio': 'Biometric access',
      'offices.inc_prints': 'Up to 50 prints',
      'offices.inc_hours': 'Up to 10h room credits',
      'offices.inc_branding': 'Company branding',
      'offices.tabs_aria': 'Filter offices by modality',
      'offices.tab_all': 'All',
      'offices.tab_flexible': 'By dedicated desk',
      'offices.tab_exclusive': 'Exclusive office',
      'offices.plan_selected': 'Selected plan: {{name}}',
      'offices.plan_hint_mixed': 'Choose Office 10 or Office 11 to select your modality and check availability.',
      'offices.plan_hint_full': 'Explore real photos and book your preferred private office directly.',
      'offices.cap_single': '{{n}} people',
      'offices.cap_one': '1 person',
      'offices.cap_range': '{{min}}–{{max}} people',
      'offices.desc_closed': 'Turnkey private office for {{range}}.',
      'offices.desc_exec': 'Executive private office for a team of {{range}}.',
      'offices.price_from_month': 'FROM ${{price}} / MO',
      'offices.price_month': '${{price}} / MO',
      'offices.micro_mixed': 'BY DESK OR FULL OFFICE · {{desks}} DESKS',
      'offices.micro_exclusive': 'EXCLUSIVE RENTAL · {{cap}}',
      'offices.cta_choose_mod': 'VIEW 3 MODALITIES',
      'offices.cta_book': 'BOOK OFFICE',
      'offices.prev_photo_aria': 'Previous photo of {{name}}',
      'offices.next_photo_aria': 'Next photo of {{name}}',
      'offices.dots_aria': 'Photos of {{name}}',
      'offices.lbx_desc': '{{cap}} · ${{price}}/mo + VAT',
      'offices.b_mixed_1': 'Up to {{max}} people · {{desks}} dedicated desks',
      'offices.b_mixed_2': 'Desk ${{desk}} · 4p Team ${{team}} · Full ${{full}}',
      'offices.b_mixed_3': 'Up to 10h room/mo · Biometric access Mon–Sat',
      'offices.b_excl_1': 'Capacity {{cap}} · Exclusive rental',
      'offices.b_excl_hk': 'Compact executive suite ready to operate',
      'offices.b_excl_4': 'Private layout ideal for growing teams',
      'offices.b_excl_5': 'Spacious executive suite with natural light & full privacy',
      'offices.b_excl_1_main': 'Flagship large-format corporate office',
      'offices.b_excl_default': 'Equipped turnkey private office ready Mon–Sat',
      'offices.b_excl_3': '10h room/mo · 50 prints · Company branding',

      // Office 10 / 11 Modality Modal
      'offices.modal_eyebrow': '1-CLICK SELECTION · UP TO {{max}} PEOPLE',
      'offices.modal_title': '{{name}} · Choose your modality',
      'offices.modal_close_aria': 'Close modality selector',
      'offices.modal_footnote': 'Refundable 1-month security deposit applies · Prices in USD, excludes {{iva}}% VAT.',
      'offices.mod_desk_tag': '1 to {{desks}} desks',
      'offices.mod_desk_title': 'Dedicated Desk',
      'offices.mod_desk_title_long': 'Dedicated Desk in Private Office',
      'offices.mod_desk_suffix': '/ desk / month',
      'offices.mod_desk_suffix_iva': '/ desk / month + VAT',
      'offices.mod_desk_desc': 'Your assigned desk inside a private office; space may be shared.',
      'offices.mod_desk_note': 'Rent your dedicated desk; the office may be shared with other members.',
      'offices.mod_desk_b1': 'Mon–Sat access · Biometric entry',
      'offices.mod_desk_b2': '8h room/mo (Beijing or London Room)',
      'offices.mod_desk_b3': '30 prints/mo · Unlimited Wi-Fi',
      'offices.mod_desk_cta': 'Choose desk →',
      'offices.mod_desk_cta_short': 'Choose desks',
      'offices.mod_team_tag': '{{desks}} people',
      'offices.mod_team_title': '4-Person Team Plan',
      'offices.mod_team_title_long': 'METRO-HUB Team Plan – 4 People',
      'offices.mod_team_suffix': '/ month',
      'offices.mod_team_suffix_iva': '/ month + VAT',
      'offices.mod_team_desc': 'All {{desks}} dedicated desks reserved together at a preferred team rate.',
      'offices.mod_team_note': 'Reserve all {{desks}} dedicated desks in this office at a preferred team rate.',
      'offices.mod_team_b1': 'All {{desks}} dedicated desks included',
      'offices.mod_team_b2': '7h room/mo · Priority booking',
      'offices.mod_team_b3': 'Brand signage · Mon–Sat access',
      'offices.mod_team_cta': 'Choose Team Plan →',
      'offices.mod_team_cta_short': 'Choose Team Plan',
      'offices.mod_full_tag': 'Exclusive use',
      'offices.mod_full_title': 'Full Private Office',
      'offices.mod_full_desc': 'Total privacy and full control over the entire office.',
      'offices.mod_full_note': 'Exclusive use and complete freedom over the entire office tailored to your team.',
      'offices.mod_full_b1': 'Exclusive private use Mon–Sat',
      'offices.mod_full_b2': '10h room/mo · 50 prints/mo',
      'offices.mod_full_b3': 'Corporate branding · Biometric entry',
      'offices.mod_full_cta': 'Choose full office →',
      'offices.mod_full_cta_short': 'Choose full office',

      // Individual Office Detail
      'office_detail.excl_tag': 'PRIVATE OFFICE · EXCLUSIVE RENTAL',
      'office_detail.mixed_tag': 'PRIVATE OFFICE · MIXED MODALITY ({{desks}} DESKS)',
      'office_detail.spec_cap': 'Capacity',
      'office_detail.spec_mod': 'Modality',
      'office_detail.spec_mod_full': 'Full private office',
      'office_detail.spec_rate': 'Official rate',
      'office_detail.spec_rate_val': '${{price}}/mo + VAT',
      'office_detail.spec_desks': 'Physical desks',
      'office_detail.spec_desks_val': '{{desks}} desks',
      'office_detail.spec_from': 'From',
      'office_detail.spec_from_val': '${{price}}/desk + VAT',
      'office_detail.benefits_title': 'Included benefits',
      'office_detail.inc_1': 'Monday to Saturday access (Mon–Sat)',
      'office_detail.inc_2': 'Unlimited Wi-Fi & hydration',
      'office_detail.inc_3': '50 prints per month',
      'office_detail.inc_4': '10h meeting room/mo (Beijing Room & London Room)',
      'office_detail.inc_5': 'Biometric fingerprint access',
      'office_detail.inc_6': 'Company branding signage',
      'office_detail.inc_prints_30': '30 prints/mo',
      'office_detail.inc_hours_8': '8h room/mo (Beijing/London)',
      'office_detail.inc_hours_7': '7h room/mo (Beijing/London)',
      'office_detail.inc_hours_10': '10h room/mo (Beijing/London)',
      'office_detail.inc_all_desks': 'All {{desks}} dedicated desks',
      'office_detail.inc_4p_ls': 'Access for 4 people Mon–Sat',
      'office_detail.inc_priority': 'Priority booking',
      'office_detail.inc_wifi_bio': 'Wi-Fi, hydration & biometric access',
      'office_detail.inc_exclusive': 'Exclusive use & complete privacy',
      'office_detail.cta': 'Check availability →',
      'office_detail.mixed_sec_tag': '3 TRANSPARENT MODALITIES IN {{name}}',
      'office_detail.mixed_sec_title': 'Choose how you would like to rent {{name}}',

      // Detail: Dedicated Desks
      'desks.hero_title': 'DEDICATED DESKS',
      'desks.eyebrow': 'SHARED ZONE · ASSIGNED WORKSTATIONS',
      'desks.heading': 'Your permanent daily desk in a focused environment',
      'desks.lead': 'Work every day from your own assigned workstation with privacy divider and personal storage. Ideal for professionals seeking daily consistency or teams of up to {{total}} people operating together in our shared zone.',
      'desks.specs_aria': 'Dedicated Desks specifications',
      'desks.spec_inv_label': 'Inventory',
      'desks.spec_inv_one': '1 dedicated desk',
      'desks.spec_inv_many': '{{count}} dedicated desks',
      'desks.spec_fmt_label': 'Format',
      'desks.spec_fmt_val': 'Assigned workstation',
      'desks.spec_cap_label': 'Capacity',
      'desks.spec_cap_val': 'From 1 up to {{total}} people',
      'desks.spec_acc_label': 'Access',
      'desks.spec_acc_val': 'Mon–Sat · Biometric entry',
      'desks.modes_eyebrow': 'CHOOSE YOUR SHARED ZONE MODALITY',
      'desks.modes_title': 'Individual Desks or Team Plan',
      'desks.modes_sub': 'Real-time availability across the {{total}} physical desks in this zone.',
      'desks.card1_tag': '1 to {{total}} desks',
      'desks.card1_name': 'Dedicated Desk',
      'desks.card1_suffix': '/ desk / month + VAT',
      'desks.card1_b1': 'Mon–Sat access with biometric entry',
      'desks.card1_b2': 'High-speed Wi-Fi & unlimited hydration',
      'desks.card1_b3': '4h meeting room/mo per desk (Beijing or London)',
      'desks.card1_b4': 'Select from 1 up to {{total}} desks based on availability',
      'desks.card1_cta': 'Select quantity & dates',
      'desks.card2_tag': 'Up to {{total}} people',
      'desks.card2_name': 'METRO-HUB Team Plan',
      'desks.card2_suffix': '/ month + VAT',
      'desks.card2_b1': 'Up to {{total}} dedicated desks in Shared Zone',
      'desks.card2_b2': 'Access for up to {{total}} people Mon–Sat with biometric entry',
      'desks.card2_b3': '9h meeting room/mo (Beijing or London) + priority booking',
      'desks.card2_b4': 'Brand signage, high-speed Wi-Fi & unlimited hydration',
      'desks.card2_cta': 'Check availability for your team',

      // Detail: Meeting Rooms & Metropolis Grand Hall
      'room.tag_events': 'EVENTS & CONFERENCES',
      'room.tag_meeting': 'MEETING ROOM',
      'room.spec_max_cap': 'Maximum capacity',
      'room.spec_people': '{{max}} people',
      'room.spec_tables': 'Tables',
      'room.spec_chairs': 'Seating',
      'room.custom_layout': 'Custom layout',
      'room.equip_title': 'Included equipment',
      'room.rates_title': 'Rates',
      'room.rates_metro_title': 'Rates & capacity tiers',
      'room.custom_quote': 'Custom quote with an advisor',
      'room.confirm_advisor': 'To be confirmed with advisor',
      'room.weekdays': 'Monday–Friday',
      'room.saturdays': 'Saturdays',
      'room.from_hours_rate': 'From {{th}}h+: ${{price}}/h',
      'room.from_hours_rate_iva': 'From {{th}}h+: ${{price}}/h + VAT',
      'room.flat_rate': 'Flat rate ${{price}}',
      'room.metro_aria': 'Select capacity tier for Metropolis Grand Hall',
      'room.metro_title': 'Capacity tier (Metropolis Grand Hall)',
      'room.metro_rate_html': '<strong>Mon–Fri:</strong> ${{wd1}} (1h) / ${{wdTh}} (from {{wdH}}h+)<br><strong>Sat:</strong> ${{sat1}} (1h) / ${{satTh}} (from {{satH}}h+) + VAT',

      // Refundable Security Deposit
      'deposit.aria': 'Refundable security deposit',
      'deposit.label': 'Security deposit (refundable)',
      'deposit.note': 'Payable upon formalizing the rental (exempt from VAT) and refunded in full at the end of the term when the space is returned in optimal condition.',

      // Booking Flow — Header, Stepper & Navigation
      'booking.hero_title': 'BOOK YOUR SPACE',
      'booking.back_short': '← Back',
      'booking.change_space': 'Change space',
      'booking.stepper_aria': 'Booking progress',
      'booking.step_1': 'Availability',
      'booking.step_2': 'Quote',
      'booking.step_3': 'Your Details',
      'booking.step_4': 'Confirmation',
      'booking.mobile_step_num': 'Step {{current}} of 4',
      'booking.mobile_total_label': 'Est. total (incl. VAT)',
      'booking.mobile_continue': 'Continue',
      'booking.back_to_detail': '← Back to space details',
      'booking.back_to_plans': '← Back to Plans & Memberships',
      'booking.back_to_rooms': '← Back to Rooms & Events',
      'booking.back_to_spaces': '← Back to Our Spaces',
      'booking.back_to_avail': '← Back to Availability',
      'booking.back_to_quote': '← Back to Quote',
      'booking.back_to_home': '← Back to Home',
      'booking.date_range_to': '{{start}} to {{end}}',

      // Step 1 (General Picker)
      'booking.s1.credit_title': '🎟️ Using your Meeting Room Hour Wallet ({{avail}} of {{total}} h available)',
      'booking.s1.credit_sub': 'Hours covered by your membership are redeemed at $0.00. Choose an eligible meeting room:',
      'booking.s1.credit_cancel': 'Regular booking without wallet',
      'booking.s1.with_wallet': '$0.00 with wallet',
      'booking.s1.hourly_events_suffix': '(Hourly events)',
      'booking.s1.from_hour': 'From ${{price}}/h',
      'booking.s1.custom_quote': 'Custom quote',
      'booking.s1.plus_vat': '+ 16% VAT',
      'booking.s1.daypass_cap': 'Social Area · Flexible hot desks by day',
      'booking.s1.daypass_desc': 'Single-day or multi-day flexible access in the Social Area. Meeting rooms not included.',
      'booking.s1.daypass_equip': 'Wi-Fi · Coffee & water · Private phone booth',
      'booking.s1.per_day': '${{price}}/day',
      'booking.s1.per_month': '${{price}}/mo',
      'booking.s1.title': 'Step 1: Select the space to book',
      'booking.s1.subtitle': 'Choose on-demand access (daily or hourly) or a monthly membership with credited meeting room hours.',
      'booking.s1.mod_a_credit': 'Eligible Meeting Rooms',
      'booking.s1.mod_a_regular': 'Option A: On-Demand Booking (Day Pass & Hourly Rooms / Events)',
      'booking.s1.mod_a_sub_credit': 'Redeem your credited hours at $0.00',
      'booking.s1.mod_a_sub_regular': 'Full rates and live calendar in Step 2',
      'booking.s1.mod_b_title': 'Option B: Monthly Memberships (Monday to Saturday)',
      'booking.s1.mod_b_sub': 'Includes monthly meeting room hours credited to your account',
      'booking.s1.continue': 'Continue to availability',
      'booking.s1.pick_prompt': 'Select a space or plan to continue',

      // Step 2 — Hourly Rooms
      'booking.room.social_events': '{{name}} · Private Events',
      'booking.room.up_to_ppl': 'Up to {{max}} people',
      'booking.room.credit_banner': 'Redeeming Hour Wallet: {{avail}} of {{total}} h available ($0.00 per covered hour; extra hours billed at standard rate).',
      'booking.room.pick_slots_title': 'Choose your time slots',
      'booking.room.1_hour_selected': '1 hour selected',
      'booking.room.n_hours_selected': '{{count}} hours selected',
      'booking.room.1h_blocks': '1-hour blocks',
      'booking.room.clear_all': 'Clear all',
      'booking.room.avail_error': 'Could not check availability: {{err}}',
      'booking.room.morning': 'MORNING',
      'booking.room.afternoon': 'AFTERNOON / EVENING',
      'booking.room.legend_aria': 'Time slot status legend',
      'booking.room.leg_avail': 'Available',
      'booking.room.leg_selected': 'Selected',
      'booking.room.leg_occupied': 'Booked',
      'booking.room.slot_occ_title': 'Time slot booked',
      'booking.room.slot_occ_aria': '{{range}} booked',
      'booking.room.slot_occ_tag': 'Booked',
      'booking.room.slot_past_title': 'Past time slot',
      'booking.room.slot_past_aria': '{{range}} past',
      'booking.room.slot_sel_aria': '{{range}} selected',
      'booking.room.slot_avail_aria': '{{range}} available',
      'booking.room.closed_sundays': 'Closed on Sundays',
      'booking.room.no_hours_selectable': 'No time slots can be selected.',
      'booking.room.closed_pick_mon_sat': 'Closed on Sundays · Please pick Monday to Saturday.',
      'booking.room.rate_confirm_advisor': 'Rate to be confirmed with advisor',
      'booking.room.metro_rate_pill': '{{tier}}: Mon–Fri ${{wd1}}/h (1h), ${{wdTh}}/h (from {{wdH}}h+) · Sat ${{sat1}}/h (1h), ${{satTh}}/h (from {{satH}}h+) + VAT',
      'booking.room.cal_prev': 'Previous month',
      'booking.room.cal_next': 'Next month',
      'booking.room.cal_hours_aria': ', {{count}} hours selected',
      'booking.room.cal_closed_aria': ', closed',
      'booking.room.switcher_title': 'Select another room',
      'booking.room.max_cap_alert': 'The published maximum capacity for {{name}} is {{max}} people.',

      // Sidebar "Your Selection" (Rooms / Day Pass / Monthly)
      'booking.side.title': 'Your Selection',
      'booking.side.space': 'Space:',
      'booking.side.dates_hours': 'Dates & hours:',
      'booking.side.no_hours': 'No hours selected',
      'booking.side.people_max': 'Attendees (Max. {{max}}):',
      'booking.side.dec_people_aria': 'Decrease attendees',
      'booking.side.inc_people_aria': 'Increase attendees',
      'booking.side.wallet_applied_html': '🎟️ <strong>Hour Wallet:</strong> {{covered}} h covered at $0.00{{excess}}.',
      'booking.side.wallet_excess': ' · {{hours}} extra h at regular rate',
      'booking.side.offer_applied_html': '✨ <strong>Multi-hour rate ({{date}}):</strong> {{label}}',
      'booking.side.flat_applied_html': '⭐ <strong>Daily flat cap ({{date}}):</strong> Max ${{max}}. You save an extra ${{savings}}.',
      'booking.side.advisor_rate': 'Rate to be confirmed with an advisor',
      'booking.side.to_quote_short': 'Custom quote',
      'booking.side.subtotal_hours': 'Billable hours subtotal:',
      'booking.side.vat_line': 'VAT ({{pct}}%):',
      'booking.side.igtf_line': 'IGTF ({{pct}}%):',
      'booking.side.total_usd': 'Total USD:',
      'booking.side.continue_quote': 'Continue to quote →',
      'booking.side.pick_1_hour': 'Pick at least 1 hour',
      'booking.side.pick_1_hour_short': 'Pick 1 hour',
      'booking.side.modality': 'Modality:',
      'booking.side.daypass_social': 'Day Pass · Social Area',
      'booking.side.daypass_with_room': 'Flexible desks + add-on meeting room',
      'booking.side.daypass_no_room': 'Flexible desks (meeting rooms not included)',
      'booking.side.selected_days': 'Selected days ({{count}}):',
      'booking.side.none_yet': 'None yet',
      'booking.side.extra_room': 'Add-on room:',
      'booking.side.hour_singular': 'hour',
      'booking.side.hour_plural': 'hours',
      'booking.side.flat_short': ' · Flat cap',
      'booking.side.disc_short': ' · Disc.',
      'booking.side.pick_1_day': 'Select at least 1 day',
      'booking.side.pick_1_day_short': 'Select 1 day',
      'booking.side.membership': 'Membership:',
      'booking.side.exclusive_use': ' · Exclusive use',
      'booking.side.desks_label': 'Desks:',
      'booking.side.desk_fixed_one': '1 dedicated desk',
      'booking.side.desk_fixed_many': '{{count}} dedicated desks',
      'booking.side.exact_period': 'Exact period',
      'booking.side.no_dates_selected': 'No dates selected',
      'booking.side.month_one': 'month',
      'booking.side.month_many': 'months',
      'booking.side.extra_daypass_days': 'Extra Day Pass days ({{count}}):',
      'booking.side.hour_wallet': 'Hour Wallet:',
      'booking.side.desk_one': 'desk',
      'booking.side.desk_many': 'desks',
      'booking.side.subtotal_months': 'Subtotal ({{count}} {{unit}}):',
      'booking.side.subtotal': 'Subtotal:',
      'booking.side.deposit_note': 'Refundable deposit: 1 month (${{amount}} USD) upon booking confirmation.',

      // Step 2 — Day Pass, Social Events, Flex/Pro Recommendation & Add-on Room
      'booking.social_ev.alert_title': '⚠️ Scheduled event in Social Area',
      'booking.social_ev.line_html': '<strong>{{date}}</strong>: private event from <strong>{{start}} to {{end}}</strong>{{selected}}.',
      'booking.social_ev.selected_tag': ' <em>(selected day)</em>',
      'booking.social_ev.note': 'You may continue with your booking keeping this schedule in mind.',
      'booking.social_ev.sidebar_title': '⚠️ Event in Social Area:',
      'booking.dp.strict_notice_html': '<strong>Day Pass · Social Area:</strong> Covers flexible desks by the day (daily cap of {{limit}} individual bookings; meeting rooms not included). Closed Sundays.',
      'booking.dp.cal_title': 'Select your days · {{month}}',
      'booking.dp.no_spots': 'Full',
      'booking.dp.included': 'Selected',
      'booking.dp.add': 'Add',
      'booking.dp.event_badge': 'Event',
      'booking.dp.chips_title': 'Days added to your Day Pass ({{count}})',
      'booking.dp.no_days_empty': 'No days selected yet.',
      'booking.dp.remove_date_aria': 'Remove {{date}}',
      'booking.dp.add_extra_room_btn': '+ Add separate meeting room rental (+$)',
      'booking.dp.pill_save_flex': 'Save by switching {{month}} to Freelancer Flex',
      'booking.dp.pill_upgrade_pro': 'Upgrade {{month}} to Freelancer Pro for better value',
      'booking.dp.reco_flex_title': 'Freelancer Flex is a better deal for {{month}}!',
      'booking.dp.reco_flex_body': 'You selected {{days}} days in {{month}} (${{dpTotal}} USD incl. VAT). With Freelancer Flex you pay only ${{flexTotal}} USD/mo incl. VAT (saving ${{savings}} USD) and get 12 days/mo, 1 meeting room hour (Beijing or London), and biometric access.',
      'booking.dp.reco_flex_cta': 'Switch to Freelancer Flex (${{price}} + VAT)',
      'booking.dp.reco_keep_dp': 'Keep Day Pass',
      'booking.dp.reco_pro_up_title': 'For {{days}} days in {{month}}, Freelancer Pro gives you full access',
      'booking.dp.reco_pro_up_body': 'You selected {{days}} days in {{month}} (${{dpTotal}} USD incl. VAT). For just ${{diff}} USD more, Freelancer Pro (${{proTotal}} USD/mo incl. VAT) unlocks unlimited Mon–Sat access, 4 meeting room hours (Beijing or London), 20 prints, and biometric entry. Or adjust to 12 days with Freelancer Flex at ${{flexTotal}} USD.',
      'booking.dp.reco_pro_cta': 'Switch to Freelancer Pro (${{price}} + VAT)',
      'booking.dp.reco_flex_12_cta': 'Switch to Freelancer Flex (12 days)',
      'booking.dp.reco_pro_sav_phrase_pos': '(saving ${{savings}} USD)',
      'booking.dp.reco_pro_sav_phrase_eq': '(for the same price as your {{days}} days)',
      'booking.dp.reco_pro_sav_title': 'Save by switching to Freelancer Pro in {{month}}!',
      'booking.dp.reco_pro_sav_body': 'You selected {{days}} days in {{month}} (${{dpTotal}} USD incl. VAT). With Freelancer Pro you pay ${{proTotal}} USD/mo incl. VAT {{phrase}} and enjoy unlimited Mon–Sat access, 4 meeting room hours (Beijing or London), 20 prints, and biometric entry.',

      // Add-on Room in Day Pass
      'booking.er.box_title': 'Separate add-on meeting room rental (standard hourly rate)',
      'booking.er.remove_btn': 'Remove add-on room',
      'booking.er.status_full': 'Booked',
      'booking.er.status_full_fem': 'Full',
      'booking.er.status_partial': 'Partial',
      'booking.er.status_partial_free': 'Partial · {{free}}h free',
      'booking.er.status_free': 'Available',
      'booking.er.price_cap': 'From ${{rate}}/h + VAT · Max. {{max}} ppl',
      'booking.er.active_room': 'Active room',
      'booking.er.regular_hourly': 'Standard hourly rate',
      'booking.er.view_photos': 'View photos',
      'booking.er.date_of_use': 'Date for {{name}}',
      'booking.er.the_room': 'the room',
      'booking.er.hide_cal': 'Hide monthly calendar',
      'booking.er.show_cal': 'Show monthly calendar',
      'booking.er.chips_aria': 'Available days for add-on room',
      'booking.er.legend_aria': 'Room availability legend',
      'booking.er.leg_free': 'Available',
      'booking.er.leg_partial': 'Partially booked',
      'booking.er.leg_full': 'Booked',
      'booking.er.leg_selected': 'Selected',
      'booking.er.full_title': '{{name}} is fully booked on {{date}}',
      'booking.er.next_free_day': 'Next open day with availability: {{date}}.',
      'booking.er.pick_other_date': 'Pick another date on the calendar or try a different room.',
      'booking.er.use_date_cta': 'Use {{date}} →',
      'booking.er.free_rooms_on': 'Available rooms on {{date}}:',
      'booking.er.partial_notice_html': '<strong>Booked hours:</strong> {{name}} is already reserved {{ranges}} on {{date}}.',
      'booking.er.range_from_to': 'from {{start}} to {{end}}',
      'booking.er.and_conj': ' and ',

      // Step 2 — Monthly Calendar for Offices & Memberships
      'booking.m.status_available': 'Available',
      'booking.m.status_occupied': 'Booked',
      'booking.m.status_partial': 'Partial',
      'booking.m.status_partial_occ': 'Partially booked',
      'booking.m.inquiry_only': 'Inquiry only',
      'booking.m.not_available': 'unavailable',
      'booking.m.free_single_day': 'Free {{month}} {{day}}',
      'booking.m.free_range_same': 'Free {{month}} {{d1}}–{{d2}}',
      'booking.m.free_range_cross': 'Free {{m1}} {{d1}}–{{m2}} {{d2}}',
      'booking.m.free_from': 'Free from {{date}}',
      'booking.m.desk_hint_one': '1 of {{total}} free',
      'booking.m.desk_hint_many': '{{free}} of {{total}} free',
      'booking.m.desk_hint_tip': '{{hint}} remaining this month',
      'booking.m.occ_tooltip': 'Booked {{ranges}}',
      'booking.m.range_from_to': 'from {{start}} to {{end}}',
      'booking.m.gap_tip_booked': 'Available {{start}} to {{end}} ({{days}}) · Booked from {{next}}',
      'booking.m.gap_tip_inquiry': 'Available {{start}} to {{end}} ({{days}}) · Inquiry only',
      'booking.m.day_one': '1 day',
      'booking.m.day_many': '{{count}} days',
      'booking.m.role_start': 'Start',
      'booking.m.role_end': 'End',
      'booking.m.role_included': 'Included',
      'booking.m.role_close': 'End',
      'booking.m.role_partial': 'Partial',
      'booking.m.until_day': 'Until {{month}} {{day}}',
      'booking.m.cal_title': 'Select monthly term',
      'booking.m.cal_sub': 'Pick your start month and extend up to 12 consecutive months.',
      'booking.m.year_nav_aria': 'Navigate by year',
      'booking.m.prev_year_aria': 'Previous year',
      'booking.m.next_year_aria': 'Next year',
      'booking.m.reset_btn': 'Reset selection',
      'booking.m.grid_aria': 'Monthly calendar January to December',
      'booking.m.legend_aria': 'Monthly availability legend',
      'booking.m.leg_full': 'Full month',
      'booking.m.leg_partial': 'Partial (your term)',
      'booking.m.leg_occupied': 'Booked',
      'booking.m.leg_gap': 'Inquiry only',
      'booking.m.start_day_label': 'Exact start day',
      'booking.m.closed_days_suffix': ' · Closed {{days}}',
      'booking.m.cross_year_extend': 'Click a month in {{year}} to extend (max. 12 months) or click Reset selection',
      'booking.m.cross_year_move': 'Click a month in {{year}} to move start date or click Reset selection',
      'booking.m.cross_year_active_html': 'Active start: <strong>{{start}}</strong> · {{hint}}',
      'booking.m.go_to_year': 'Go to {{year}}',
      'booking.m.selected_period_html': 'Selected period: <strong>{{start}} → {{end}}</strong> ({{months}} {{unit}})',
      'booking.m.dur_stepper_aria': 'Adjust duration in months',
      'booking.m.dec_1m_aria': 'Subtract 1 month',
      'booking.m.inc_1m_aria': 'Add 1 month',
      'booking.m.minus_1m': '- 1 month',
      'booking.m.plus_1m': '+ 1 month',
      'booking.m.empty_strip': 'Choose an available month to select your term.',
      'booking.m.pick_1_month': 'Select at least 1 month',
      'booking.m.dates_unavailable': 'Dates unavailable',
      'booking.m.max_12_months_notice': 'Each booking supports up to 12 consecutive months',
      'booking.m.ext_blocked_switched': 'Cannot extend through {{month}} because the office is booked starting {{date}}. {{month}} was selected as your new start.',
      'booking.m.ext_blocked_kept': 'Cannot extend through {{month}} because the office is booked starting {{date}}.',
      'booking.m.hours_copy_1m': 'Includes {{hours}} meeting room {{unit}} credited to your account for Beijing Room or London Room.',
      'booking.m.hours_copy_multi': 'Includes {{total}} total meeting room hours ({{perMonth}}h/mo × {{months}} months) valid in Beijing Room or London Room across your entire term ({{range}}).',
      'booking.m.hours_wallet_title': 'Meeting Room Hour Wallet:',

      // Offices & Shared Zone Notices/Cards in Step 2
      'booking.m.select_private_office': 'Select your Private Office',
      'booking.m.select_mixed_office': 'Choose your office (Office 10 or Office 11)',
      'booking.m.office_one': 'office',
      'booking.m.office_many': 'offices',
      'booking.m.exclusive_use': 'Exclusive use',
      'booking.m.gap_title': 'Window available by inquiry only · {{office}}',
      'booking.m.gap_desc_booked': 'Available from {{start}} to {{end}} ({{days}}), which is shorter than a full 1-month term because the office is already booked starting {{next}}.',
      'booking.m.gap_desc_plain': 'Available from {{start}} to {{end}} ({{days}}), which is shorter than a full 1-month membership term.',
      'booking.m.gap_wa_msg': 'Hello METRO-HUB team, I would like to inquire about {{office}} for the open window from {{start}} to {{end}} ({{days}}). Could we review options for these dates?',
      'booking.m.gap_wa_btn': 'Inquire about these dates via WhatsApp',
      'booking.m.gap_next_btn': 'Jump to next available monthly date',
      'booking.m.occ_month_unavail': '{{month}} unavailable in {{office}}',
      'booking.m.occ_ranges_line': '{{office}} booked {{ranges}}.',
      'booking.m.go_next_free_month': 'Go to next available month ({{month}}) →',
      'booking.m.also_free_in_month': 'Also available in {{month}}:',
      'booking.m.also_free_dates': 'Also available for these dates:',
      'booking.m.no_desks_in_office': 'No dedicated desks available in {{office}}',
      'booking.m.office_busy_period': '{{office}} is booked during this period',
      'booking.m.booked_ranges': 'Booked {{ranges}}',
      'booking.m.all_desks_busy': 'All desks in {{office}} are booked for these dates',
      'booking.m.active_booking_exists': 'This office already has an active booking during the selected period',
      'booking.m.next_free_date': ' · Next available date: {{date}}.',
      'booking.m.remaining_ind_desks': ' ({{avail}} of {{total}} individual desks remain available).',
      'booking.m.start_on_date': 'Start on {{date}} →',
      'booking.m.rent_fixed_desk_btn': 'Rent Dedicated Desk ($200/mo)',
      'booking.m.side_occ_from_to': 'This office is booked from {{start}} to {{end}}.',
      'booking.m.side_office_unavail': '{{office}} is unavailable for these dates.',
      'booking.m.side_no_avail': 'Unavailable for the selected dates.',
      'booking.m.side_pick_1m_hint': 'Select at least 1 available month on the calendar to continue.',

      // 4-desk comparison in Office 10/11 & 5+ desks comparison in Shared Zone
      'booking.m.4desk_title': 'You are booking all 4 desks in {{office}} (${{total}}/mo + VAT)',
      'booking.m.4desk_intro': 'Compare two preferred options for this exact office:',
      'booking.m.4desk_opts_html': '• <strong>4-Person Team Plan (${{team}}/mo + VAT):</strong> Save ${{save}}/mo plus brand signage and priority booking.<br>• <strong>Full Private Office (${{full}}/mo + VAT):</strong> Exclusive private use, 50 prints, and 10h meeting room/mo.',
      'booking.m.4desk_btn_team': 'Switch to Team Plan (${{price}})',
      'booking.m.4desk_btn_full': 'Switch to Full Office (${{price}})',
      'booking.m.4desk_btn_keep': 'Keep individual desks',
      'booking.m.inv_fixed_title': '{{office}} · Dedicated Desks',
      'booking.m.inv_fixed_sub': 'You rent your assigned desk; the office may be shared with other members.',
      'booking.m.inv_avail_desks': 'Available: {{avail}} of {{total}} desks',
      'booking.m.inv_qty_in_office': 'Number of desks in {{office}}',
      'booking.m.inv_qty_sub': '${{price}}/desk/mo + VAT · 30 prints & {{hours}}h room/mo (Beijing/London).',
      'booking.m.dec_desks_aria': 'Decrease desks',
      'booking.m.inc_desks_aria': 'Increase desks',
      'booking.m.inv_team4_title': '{{office}} · 4-Person Team Plan (${{price}}/mo)',
      'booking.m.inv_team4_sub': 'Reserves all {{total}} dedicated desks in this office at a preferred team rate.',
      'booking.m.select_a_period': 'Select a period',
      'booking.m.all_desks_free': '{{total}} of {{total}} desks free',
      'booking.m.only_n_free': 'Only {{avail}} of {{total}} free',
      'booking.m.inv_full_title': '{{office}} · Full Private Office (${{price}}/mo + VAT)',
      'booking.m.inv_full_sub': 'Exclusive use & complete privacy · 50 prints · 10h room/mo · Branding.',
      'booking.m.avail_whole_period': 'Available for entire period',
      'booking.m.busy_these_dates': 'Booked on these dates',
      'booking.m.team6_save_title': '💡 Save by switching to the METRO-HUB Team Plan!',
      'booking.m.team6_save_p1_html': '<strong>{{count}} individual desks = ${{indTotal}}/mo + VAT</strong> vs. <strong>METRO-HUB Team Plan (up to 6 desks) = ${{teamPrice}}/mo + VAT</strong> (You save <strong>${{save}}/mo</strong>).',
      'booking.m.team6_save_p2_html': 'Also includes <strong>9h room/mo</strong> (Beijing/London), <strong>brand signage</strong>, and <strong>priority booking</strong>.',
      'booking.m.team6_btn_switch': 'Switch to Team Plan (${{price}}/mo)',
      'booking.m.team6_btn_keep': 'Keep individual desks',
      'booking.m.shared_partial_title': '⚠️ Partial availability in Shared Zone',
      'booking.m.shared_partial_body_html': 'There are currently <strong>{{occ}} desk(s) occupied</strong> in the shared zone for these dates. Only <strong>{{avail}} desks remain available</strong> for the Team Plan.',
      'booking.m.pick_month_exact_avail': 'Select a month to view exact desk availability',
      'booking.m.shared_inv_title': 'Shared Zone – Dedicated Desks',
      'booking.m.shared_avail_pill': 'Available: {{avail}} of {{total}} dedicated desks',
      'booking.m.shared_none_title': 'No desks available',
      'booking.m.shared_none_body': 'No desks are available in the Shared Zone for the selected period. Please try a different start date.',
      'booking.m.shared_how_many_team': 'How many desks does your team need?',
      'booking.m.shared_how_many_ind': 'Number of desks to book',
      'booking.m.shared_sub_team': 'Team Plan covers up to 6 desks (maximum available right now: {{max}}).',
      'booking.m.shared_sub_ind': '${{price}}/desk/mo + VAT · Includes {{hours}}h room/mo (Beijing/London).',

      // Freelancer Flex Extra Days
      'booking.flex.toggle_label': '+ Need extra days in the Social Area outside your plan months? (Day Pass · $10/day + VAT)',
      'booking.flex.pill_active': 'Active',
      'booking.flex.pill_optional': 'Optional',
      'booking.flex.selected_heading': 'Selected extra days ({{count}}):',
      'booking.flex.clear_btn': 'Clear extra days',
      'booking.flex.empty_hint': 'No extra days selected. Navigate to another month on the calendar to add days outside your plan.',
      'booking.flex.covered_aria': '{{date}}, covered by your Freelancer Flex plan',
      'booking.flex.covered_small': 'Covered by plan',
      'booking.flex.extra_inc_aria': ', extra day included',
      'booking.flex.cal_title': '📅 Extra Day Pass days · {{month}}{{covered}}',
      'booking.flex.cal_covered_suffix': ' (Covered by your plan)',

      // Step 3 — Quote & Process Aside
      'booking.aside.aria': 'How your pre-booking works',
      'booking.aside.pill': 'HOW YOUR PRE-BOOKING WORKS',
      'booking.aside.s1_title': 'Temporary hold',
      'booking.aside.s1_desc': 'We hold your time slot as soon as you submit to prevent double bookings.',
      'booking.aside.s2_title': 'Direct coordination',
      'booking.aside.s2_desc': 'A METRO-HUB advisor reaches out via WhatsApp or email with payment options.',
      'booking.aside.s3_title': 'Active confirmation',
      'booking.aside.s3_desc': 'Once payment is verified, your booking appears as Confirmed in "My Bookings".',
      'booking.q.continue_data': 'Continue to your details →',
      'booking.q.back_avail': '← Back to availability',
      'booking.q.n_dates_selected': '{{count}} dates selected',
      'booking.q.total_hours_summary': '{{count}} {{unit}} total',
      'booking.q.requested_hours': 'Requested hours',
      'booking.q.total_to_bill': 'Total to bill',
      'booking.q.wallet_applied_line': 'Credited Hour Wallet applied ({{hours}} h)',
      'booking.q.covered_by_wallet': '{{date}} ({{hours}} h covered by wallet)',
      'booking.q.base_rate': 'Base rate{{datePart}} ({{hours}} {{unit}} × ${{rate}} USD)',
      'booking.q.hours_on_date': 'Hours {{date}} ({{hours}} h × ${{rate}} USD)',
      'booking.q.offer_applied': 'Multi-hour rate applied ({{label}})',
      'booking.q.flat_rate_applied': 'Daily flat cap applied (max ${{max}})',
      'booking.q.subtotal': 'Subtotal',
      'booking.q.vat': 'VAT ({{pct}}%)',
      'booking.q.igtf': 'IGTF ({{pct}}% foreign currency)',
      'booking.q.estimated_total': 'Estimated total USD',
      'booking.q.hourly_rental_sub': 'Hourly rental · Up to {{max}} people',
      'booking.q.edit_avail': 'Edit availability',
      'booking.q.edit_dates': 'Edit dates',
      'booking.q.label_date': 'Date',
      'booking.q.label_dates': 'Dates',
      'booking.q.label_schedule': 'Schedule',
      'booking.q.label_attendees': 'Attendees',
      'booking.q.person_one': 'person',
      'booking.q.person_many': 'people',
      'booking.q.no_online_charge_info': 'No online payment is charged at this step. Once you confirm your details, we place a hold on your schedule while our advisor coordinates payment (USD or VES at official BCV rate).',
      'booking.q.dp_sub_with_room': 'Flexible desks + separate add-on room rental',
      'booking.q.dp_sub_no_room': 'Flexible hot desks by day (meeting rooms not included)',
      'booking.q.days_chosen': 'Selected days',
      'booking.q.day_word_one': 'day',
      'booking.q.day_word_many': 'days',
      'booking.q.extra_room_line': 'Add-on room: {{name}} ({{details}})',
      'booking.q.flat_tag': ' · Flat rate',
      'booking.q.offer_tag': ' · Discount',
      'booking.q.dp_info_box': 'Day Pass covers flexible desks in the Social Area (meeting rooms not included). Any add-on meeting room is billed at its standard hourly rate.',
      'booking.q.hours_copy_1m': 'Includes {{hours}} meeting room {{unit}} credited for redemption in Beijing Room or London Room.',
      'booking.q.hours_copy_multi': 'Includes {{total}} total meeting room hours ({{perMonth}}h/mo × {{months}} months) valid through {{endDate}} in Beijing Room or London Room.',
      'booking.q.validity': 'Validity',
      'booking.q.duration': 'Duration',
      'booking.q.label_desks': 'Desks',
      'booking.q.label_office': 'Office',
      'booking.q.label_modality': 'Modality',
      'booking.q.monthly_membership': 'Monthly membership',
      'booking.q.monthly_fee': 'Monthly fee ({{months}} × ${{price}} USD)',
      'booking.q.extra_daypass_line': 'Extra Day Pass days ({{count}} × ${{price}} · {{months}})',
      'booking.q.included_room_hours': 'Included meeting room hours ({{hours}}h · Beijing or London)',
      'booking.q.included_zero': 'Included ($0.00)',
      'booking.q.total_usd': 'Total USD',
      'booking.q.plan_not_found': 'Selected plan was not found.',

      // Step 4 — Your Details & Live Validation
      'booking.s4.summary_aria': 'Booking summary',
      'booking.s4.summary_title': 'Booking summary',
      'booking.s4.your_booking': 'Your booking',
      'booking.s4.n_dates': '{{count}} dates',
      'booking.s4.ppl_short': 'ppl',
      'booking.s4.rate_label': 'Rate',
      'booking.s4.no_charge_note': 'No immediate charge · Subject to advisor confirmation.',
      'booking.s4.auth_banner_title': 'Sign in or create an account to submit your request',
      'booking.s4.auth_banner_text_html': 'Your quote is saved. Once signed in, we auto-fill your details and you can track everything in <strong>My Bookings</strong>.',
      'booking.s4.login_btn': 'Sign in',
      'booking.s4.register_btn': 'Create account',
      'booking.s4.connected_as_html': 'Signed in as <strong>{{user}}</strong> · Details pre-filled from your account',
      'booking.s4.form_title': 'Booking holder details',
      'booking.s4.form_sub': 'We will confirm your request with this information and link it to your METRO-HUB history.',
      'booking.s4.label_fullname': 'Full name',
      'booking.s4.label_email': 'Email address',
      'booking.s4.label_phone': 'WhatsApp phone',
      'booking.s4.label_doc': 'ID / Tax ID (V/E/J/G)',
      'booking.s4.doc_type_aria': 'Document type',
      'booking.s4.label_people': 'Number of people',
      'booking.s4.max_people': 'Max. {{max}} {{unit}}',
      'booking.s4.label_comments': 'Comments or special requests',
      'booking.s4.placeholder_comments': 'E.g. table layout, projector setup...',
      'booking.s4.terms_html': 'I have read and accept the <a href="#" onclick="window.openTermsModal(); return false;">METRO-HUB Pre-Booking Terms & Conditions</a>.',
      'booking.s4.back_quote': '← Back to quote',
      'booking.s4.submit_auth': 'Submit booking request →',
      'booking.s4.submit_guest': 'Sign in & submit →',
      'booking.s4.saving': 'Saving booking...',
      'booking.s4.confirm_retry': 'Confirm request',
      'booking.s4.err_phone': 'Phone number must be 10 to 13 characters (e.g. +584242838757).',
      'booking.s4.err_rif': 'Corporate/government Tax ID (J-/G-) must be 8 to 9 digits.',
      'booking.s4.err_cedula': 'Personal ID (V-/E-) must be 6 to 9 digits.',
      'booking.s4.err_doc_full': 'Enter V-/E- with 6–9 digits or J-/G- with 8–9 digits.',
      'booking.s4.err_min_people': 'Please enter at least {{min}} person(s).',
      'booking.s4.err_max_people': 'Number of people cannot exceed {{max}}.',
      'booking.s4.err_check_people': 'Please check the number of people.',
      'booking.s4.err_complete_all': 'Please complete all required fields and accept the terms.',

      // Step 5 — Confirmation & Step Alerts
      'booking.s5.eyebrow': 'PRE-BOOKING REGISTERED',
      'booking.s5.title': 'We have received your request!',
      'booking.s5.code_html': 'Code: <strong>{{code}}</strong>',
      'booking.s5.pending_advisor': 'Pending advisor confirmation',
      'booking.s5.holder': 'Holder',
      'booking.s5.est_total': 'Estimated total',
      'booking.s5.inc_vat': '(includes 16% VAT)',
      'booking.s5.extra_dp_days': 'Extra Day Pass days ({{count}}):',
      'booking.s5.wallet_info_html': '<strong>Meeting Room Hour Wallet:</strong> {{total}} accumulated hours ({{perMonth}}h/mo × {{months}} months), available: {{avail}} h.',
      'booking.s5.next_title': 'WHAT HAPPENS NEXT',
      'booking.s5.step1': 'Schedule temporarily held on our calendar.',
      'booking.s5.step2': 'An advisor will coordinate payment methods with you.',
      'booking.s5.step3': 'Once approved, your status updates to "Confirmed" in My Bookings.',
      'booking.s5.btn_my_res': 'View in My Bookings',
      'booking.s5.btn_whatsapp': 'Fast-track via WhatsApp',
      'booking.s5.btn_print': 'Print receipt',
      'booking.s5.btn_home': 'Back to Home',
      'booking.s5.wa_msg': 'Hello METRO-HUB! I just submitted my booking request with code {{code}}.\n• Space / Plan: {{space}}\n• Attendees: {{people}} people\n• Estimated total: ${{total}} USD (incl. VAT)\n• Booked by: {{name}} ({{phone}})\nCould you please confirm availability to finalize the booking? Thank you!',
      'booking.alert.pick_1_day': 'Please select at least 1 day for your Day Pass.',
      'booking.alert.pick_1_month': 'Please select at least 1 available month before continuing.',
      'booking.alert.shared_desks_left': 'Only {{avail}} desk(s) remain available in the Shared Zone for these dates.',
      'booking.alert.pick_office': 'Please select an available office before continuing.',
      'booking.alert.no_desks_office': 'Not enough desks are available in this office for those dates.',
      'booking.alert.office_not_full': 'The selected office is not available in full for these dates.',
      'booking.alert.office_desks_left': 'Only {{avail}} desk(s) remain available in this office.',
      'booking.alert.pick_1_hour': 'Please select at least one available hour.',
      'booking.date_unavailable': 'Date unavailable',

      // Auth Modal (Login / Register)
      'auth.close_aria': 'Close',
      'auth.hide_pw': 'Hide password',
      'auth.show_pw': 'Show password',
      'auth.tabs_aria': 'Access mode',
      'auth.tab_login': 'Sign in',
      'auth.tab_register': 'Create account',
      'auth.config_warn_html': 'Configure your credentials in <code>assets/js/supabase-config.js</code> to enable live sign-in and registration.',
      'auth.label_name': 'Full name',
      'auth.placeholder_name': 'E.g. María González',
      'auth.label_email': 'Email address',
      'auth.placeholder_email': 'you@email.com',
      'auth.label_phone': 'WhatsApp phone',
      'auth.label_doc': 'ID / Tax ID',
      'auth.label_pw': 'Password',
      'auth.min_6_chars': 'Minimum 6 characters',
      'auth.submit_register': 'Create account & continue',
      'auth.submit_login': 'Sign in',
      'auth.switch_to_login_html': 'Already have an account? <button type="button" onclick="window.setAuthMode(\'login\')">Sign in here</button>',
      'auth.switch_to_reg_html': 'Don\'t have an account yet? <button type="button" onclick="window.setAuthMode(\'register\')">Create an account here</button>',
      'auth.err_email': 'Please enter a valid email address.',
      'auth.err_pw': 'Password must be at least 6 characters.',
      'auth.err_name': 'Please enter your full name.',
      'auth.creating': 'Creating account...',
      'auth.signing_in': 'Signing in...',
      'auth.created_confirm_email': 'Account created. Please check your inbox to confirm your email and then sign in.',

      // Client Area: My Bookings, Hour Wallets & Multi-Day Redemption Modal
      'res.hero_back': '← Back to home',
      'res.hero_title': 'MY BOOKINGS',
      'res.auth_title': 'My Bookings & Hour Wallet',
      'res.auth_sub': 'Sign in or create your METRO-HUB account to view your requests, check your Meeting Room Hour Wallet, and redeem hours instantly.',
      'res.loading': 'Loading your bookings and Hour Wallet...',
      'res.lookup_not_found': 'No booking was found with that code and email.',
      'res.wallets_aria': 'Your hour wallets',
      'res.wallets_eyebrow': 'YOUR HOUR WALLETS',
      'res.total_avail': 'Total available: {{count}} {{unit}}',
      'res.new_booking_btn': '+ New booking',
      'res.wallet_default_plan': 'METRO-HUB Membership',
      'res.wallet_valid_until': 'Valid until {{date}}',
      'res.wallet_avail_of': 'available of {{total}}h',
      'res.wallet_used': '{{used}}h used',
      'res.wallet_progress_aria': '{{remaining}} of {{total}} hours available',
      'res.wallet_valid_in': 'Valid in: {{rooms}}',
      'res.wallet_redeem_btn': 'Redeem hours →',
      'res.wallets_empty_title': 'You have no confirmed room hours yet',
      'res.wallets_empty_desc': 'Once our team confirms your monthly membership, your included meeting room hours will appear here automatically to redeem at $0.',
      'res.history_aria': 'Booking history',
      'res.filter_aria': 'Filter bookings',
      'res.tab_all': 'All',
      'res.tab_active': 'Active & pending',
      'res.tab_exchange': 'Room redemptions',
      'res.tab_finished': 'Completed',
      'res.status_pendiente': 'Pending',
      'res.status_confirmada': 'Confirmed',
      'res.status_cancelada': 'Cancelled',
      'res.status_rechazada': 'Rejected',
      'res.type_canje': 'Hour redemption',
      'res.type_mensual': 'Monthly membership',
      'res.type_puntual': 'On-demand booking',
      'res.from_wallet_code': 'Wallet {{code}}',
      'res.included_wallet': '· Included wallet: {{hours}}h',
      'res.team_note': 'Team note: {{note}}',
      'res.canje_included': 'Included in your plan',
      'res.includes_vat': 'Includes 16% VAT',
      'res.filter_empty_title': 'No bookings in this category',
      'res.filter_empty_desc': 'Switch tabs to view the rest of your history.',
      'res.empty_title': 'You have no bookings yet',
      'res.empty_desc': 'Explore our workspaces and plans to make your first booking at METRO-HUB.',
      'res.explore_spaces_btn': 'Explore spaces',

      // Multi-Day Redemption Modal
      'wallet.pill': 'HOUR WALLET',
      'wallet.title': 'Book a room with my hours',
      'wallet.sub': '{{plan}} · {{remaining}} of {{total}} hours available · Valid until {{date}}',
      'wallet.step1': '1. Choose a room',
      'wallet.room_cap_beijing': 'Max. {{cap}} people · Executive table',
      'wallet.room_cap_londres': 'Max. {{cap}} people · Configurable layout',
      'wallet.step2': '2. Select one or more days',
      'wallet.step3': '3. Time slots',
      'wallet.closed': 'Closed',
      'wallet.loading_slots': 'Checking live availability...',
      'wallet.closed_sunday': 'Closed on Sundays. Please pick another date.',
      'wallet.selected_count_one': '{{selected}} of {{remaining}} hour selected',
      'wallet.selected_count_many': '{{selected}} of {{remaining}} hours selected',
      'wallet.clear_btn': 'Clear selection',
      'wallet.confirming': 'Confirming redemption...',
      'wallet.confirm_btn': 'Confirm redemption ({{count}} {{unit}} · $0.00)',
      'wallet.err_limit': 'You have reached your wallet limit ({{remaining}} {{unit}}). Uncheck a slot to pick another.',
      'wallet.avail_unit_one': 'hour available',
      'wallet.avail_unit_many': 'hours available',
      'wallet.err_pick_slot': 'Please select at least 1 available time slot on the calendar.',
      'wallet.success_notice': 'Redemption confirmed! Code {{code}} · {{space}} ({{hours}} {{hourUnit}} across {{days}} {{dayUnit}}) · $0.00 USD.',

      // Private #admin Login Gate
      'admin.gate.panel_eyebrow': 'ADMIN PANEL',
      'admin.gate.verifying_title': 'Verifying session...',
      'admin.gate.verifying_desc': 'Loading access credentials from Supabase.',
      'admin.gate.login_title': 'Team Sign In',
      'admin.gate.login_desc': 'Use your unified METRO-HUB administrator or advisor account.',
      'admin.gate.enter_btn': 'Enter panel',
      'admin.gate.back_public': '← Back to public site',

      // Admin Panel (#admin) — Topbar, tabs & common
      'admin.loading_live': 'Loading live data from Supabase...',
      'admin.topbar.view_public': 'View public site ↗',
      'admin.topbar.logout': 'Sign out',
      'admin.subnav.aria': 'Admin sections',
      'admin.tab.reservations': 'Bookings',
      'admin.tab.salas': 'Meeting Rooms',
      'admin.tab.oficinas': 'Private Offices',
      'admin.tab.compartidas': 'Shared Areas',
      'admin.tab.plans': 'Plans',
      'admin.tab.settings': 'Hours & Rates',
      'admin.common.active': 'Active',
      'admin.common.inactive': 'Inactive',
      'admin.common.edit': 'Edit',
      'admin.common.collapse': 'Collapse',
      'admin.common.delete': 'Delete',
      'admin.common.cancel': 'Cancel',
      'admin.common.close': 'Close',
      'admin.common.back': 'Back',
      'admin.common.save_changes': 'Save changes',
      'admin.common.processing': 'Processing...',
      'admin.common.close_toast_aria': 'Dismiss notice',
      'admin.common.new_record': 'New record',
      'admin.common.available_for_booking': 'Available for booking',

      // Admin Panel — Bookings tab, KPIs, filters, table & modals
      'admin.res.title': 'Booking management',
      'admin.res.sub': 'Monitor incoming requests, automatic hour credits, and live operational status.',
      'admin.res.export_csv': 'Export CSV',
      'admin.res.manual_btn': '+ Manual booking / Block time',
      'admin.kpi.pending_label': 'Pending approval',
      'admin.kpi.pending_meta': 'Requires advisor review',
      'admin.kpi.confirmed_label': 'Confirmed this month',
      'admin.kpi.confirmed_meta': '{{count}} confirmed total',
      'admin.kpi.subtotal_label': 'Subtotal revenue',
      'admin.kpi.subtotal_meta': 'Taxable base USD',
      'admin.kpi.vat_label': 'VAT collected (16%)',
      'admin.kpi.vat_meta': 'Total billed ${{total}}',
      'admin.res.search_placeholder': 'Search by code, client, email, or space...',
      'admin.res.filter_status_aria': 'Filter by status',
      'admin.res.all_statuses': 'All statuses',
      'admin.res.filter_space_aria': 'Filter by space',
      'admin.res.all_spaces': 'All spaces',
      'admin.res.table_aria': 'Bookings table',
      'admin.res.th_code': 'CODE',
      'admin.res.th_client': 'CLIENT',
      'admin.res.th_space': 'SPACE & DATE',
      'admin.res.th_total': 'TOTAL / HOURS',
      'admin.res.th_actions': 'ACTIONS',
      'admin.res.badge_canje': 'Redemption CH',
      'admin.res.space_fallback': 'Space',
      'admin.res.redemption_sub': 'Redemption · Included',
      'admin.res.hours_incl_short': '+{{hours}}h room incl.',
      'admin.res.sub_short': 'Sub ${{amount}}',
      'admin.res.btn_confirm': 'Confirm',
      'admin.res.btn_confirm_credit_title': 'Confirm & credit {{hours}}h',
      'admin.res.btn_confirm_title': 'Confirm booking',
      'admin.res.btn_reject': 'Reject',
      'admin.res.btn_reject_title': 'Reject request',
      'admin.res.btn_cancel': 'Cancel',
      'admin.res.btn_cancel_title': 'Cancel confirmed booking',
      'admin.res.btn_note': 'Note',
      'admin.res.btn_view': 'View',
      'admin.res.btn_detail_title': 'View details & internal note',
      'admin.res.closed_final': 'Closed · Final',
      'admin.res.cancelled_final': 'Cancelled · Final',
      'admin.res.empty_filter': 'No bookings match the current filter.',

      // Confirmation, Detail & Manual Booking Modals
      'admin.confirm.badge': 'FINAL ACTION',
      'admin.confirm.cancel_title': 'Cancel confirmed booking {{code}}?',
      'admin.confirm.reject_title': 'Reject request {{code}}?',
      'admin.confirm.cancel_body': 'The space will be released immediately on the calendar and the booking will be permanently closed.',
      'admin.confirm.reject_body': 'The space will be released immediately on the calendar. This action is permanent and cannot be confirmed again.',
      'admin.confirm.wallet_warn': 'Any remaining hours in the associated Hour Wallet will also be deactivated.',
      'admin.confirm.cancel_note_label': 'Reason / internal note (optional)',
      'admin.confirm.reject_note_label': 'Internal note (optional)',
      'admin.confirm.cancel_note_ph': 'E.g. Cancellation requested by client...',
      'admin.confirm.reject_note_ph': 'E.g. No payment receipt / client withdrew...',
      'admin.confirm.cancel_btn': 'Yes, cancel booking',
      'admin.confirm.reject_btn': 'Yes, reject',
      'admin.detail.close_aria': 'Close details',
      'admin.detail.status': 'Current status',
      'admin.detail.type': 'Type',
      'admin.detail.client': 'Client',
      'admin.detail.email': 'Email',
      'admin.detail.phone': 'Phone',
      'admin.detail.date_period': 'Date / Period',
      'admin.detail.subtotal': 'Subtotal',
      'admin.detail.total_vat': 'Total (incl. VAT)',
      'admin.detail.included_plan': 'Included in plan',
      'admin.detail.credit_notice_html': 'Confirming will automatically credit <strong>{{hours}} room hours</strong> to the client\'s Hour Wallet.',
      'admin.detail.note_label': 'Advisor internal note (optional)',
      'admin.detail.note_ph': 'E.g. Payment verified via Zelle / wire transfer...',
      'admin.manual.eyebrow': 'MANUAL BOOKING / BLOCK',
      'admin.manual.title': 'Select what you want to book or block',
      'admin.manual.desc': 'This opens the booking flow under your staff session to register the booking or time block directly in Supabase.',
      'admin.manual.hourly_cta': 'Book / block by the hour →',
      'admin.manual.monthly_cta': 'Book / block monthly →',
      'admin.manual.offices_title': 'Private Offices',
      'admin.manual.desks_title': 'Dedicated Desks',

      // CSV & Bookings Toasts
      'admin.csv.headers': 'Code,Status,Type,Client,Email,Phone,Space,Unit,Start,End,Subtotal USD,VAT USD,Total USD,Note',
      'admin.toast.csv_exported': 'CSV exported successfully ({{count}} {{unit}}).',
      'admin.toast.res_word_one': 'booking',
      'admin.toast.res_word_many': 'bookings',
      'admin.toast.already_closed_confirm': 'This booking is permanently closed and cannot be confirmed again.',
      'admin.toast.confirmed_credit': 'Booking confirmed and {{hours}}h credited to Hour Wallet ({{plan}}).',
      'admin.toast.confirmed_ok': 'Booking confirmed successfully.',
      'admin.toast.already_closed': 'This booking is already permanently closed.',
      'admin.toast.only_reject_pending': 'Only pending requests can be rejected.',
      'admin.toast.only_cancel_confirmed': 'Only confirmed bookings can be cancelled.',
      'admin.toast.rejected_ok': 'Booking {{code}} rejected. The space is available again.',
      'admin.toast.cancelled_ok': 'Booking {{code}} cancelled. The space is available again.',
      'admin.toast.status_updated': 'Booking updated to "{{status}}".',
      'admin.toast.membership_confirmed': 'Membership {{code}} confirmed: {{hours}} room hours credited to {{email}}.',

      // Visual Photo Manager
      'admin.photo.title': 'Gallery & cover (Supabase Storage)',
      'admin.photo.uploading': 'Uploading...',
      'admin.photo.upload_btn': '+ Upload photos from PC',
      'admin.photo.grid_aria': 'Gallery & cover selector',
      'admin.photo.alt': 'Photo {{num}}',
      'admin.photo.remove_aria': 'Remove photo {{num}}',
      'admin.photo.current_cover': 'Current cover',
      'admin.photo.set_cover': 'Set as cover',
      'admin.photo.empty': 'No photos uploaded yet. Use "+ Upload photos from PC" to add images.',
      'admin.photo.toast_uploaded': '{{count}} {{unit}} and saved live.',
      'admin.photo.unit_one': 'photo uploaded',
      'admin.photo.unit_many': 'photos uploaded',
      'admin.photo.confirm_remove': 'Remove this photo from this space\'s gallery?',
      'admin.photo.toast_removed': 'Photo removed and gallery updated live.',
      'admin.photo.toast_cover_ok': 'Cover updated and synced live.',

      // CRUD Categories / Badges
      'admin.cat.salas': 'Meeting Rooms',
      'admin.cat.social': 'Social Area',
      'admin.cat.eventos': 'Metropolis / Events',
      'admin.cat.coworking': 'Coworking',
      'admin.cat.coworking_full': 'Shared Zone / Coworking',
      'admin.cat.fixed_desk': 'Dedicated Desk',
      'admin.cat.exec_office': 'Executive Private Office',
      'admin.cat.new_plan': 'New Plan',
      'admin.cat.offices': 'Private Offices',
      'admin.cat.desks': 'Dedicated Desks',
      'admin.cat.day_social': 'Daily / Social Area',
      'admin.cat.freelancer': 'Freelancer Membership',

      // Private Offices Tab
      'admin.off.title': 'Private Offices',
      'admin.off.sub': 'Edit prices, physical desks, and photos. Saved changes reflect live across the site.',
      'admin.off.add_btn': '+ Add office',
      'admin.off.new_title': 'New Private Office',
      'admin.off.new_sub': 'Create a new private office in Supabase; you can upload local photos right after.',
      'admin.off.create_btn': 'Create office in Supabase',
      'admin.off.pill_flex': 'Private Office · Flexible',
      'admin.off.pill_excl': 'Private Office · Exclusive',
      'admin.off.sub_flex': 'Dual mode: full office rental or individual dedicated desks',
      'admin.off.sub_excl': 'Exclusive use · ${{price}}/mo · {{min}}–{{max}} ppl',
      'admin.off.collapsed_sub': '{{name}} · {{mode}} · ${{price}}/mo · {{min}}–{{max}} ppl',
      'admin.off.mode_flex': 'Flexible',
      'admin.off.mode_excl': 'Exclusive use',
      'admin.off.type_priv': 'Private Office',
      'admin.off.type_exec4': 'Executive Office (4 ppl)',
      'admin.off.type_exec68': 'Executive Office (6–8 ppl)',
      'admin.off.f_name': 'Name',
      'admin.off.f_name_ph': 'E.g. Office 12',
      'admin.off.f_id': 'Unique ID (optional)',
      'admin.off.f_id_ph': 'e.g. office-12',
      'admin.off.f_price': 'Full office price USD',
      'admin.off.f_desks': 'Physical desks',
      'admin.off.f_cap_min': 'Min. capacity',
      'admin.off.f_cap_max': 'Max. capacity',
      'admin.off.f_type': 'Office type',
      'admin.off.f_desc': 'Short description',
      'admin.off.chk_fixed': 'Allows Dedicated Desk ($200/mo)',
      'admin.off.chk_team4': 'Allows 4-Person Team Plan ($780/mo)',
      'admin.off.toast_created': 'Office "{{name}}" created in Supabase.',
      'admin.off.confirm_delete': 'Permanently delete "{{name}}" from Supabase? This action cannot be undone.',
      'admin.off.toast_deleted': 'Office "{{name}}" permanently deleted.',
      'admin.off.toast_saved': 'Office "{{name}}" saved (${{price}}/mo · {{desks}} desks).',

      // Meeting Rooms & Shared Areas Tabs
      'admin.sp.salas_title': 'Meeting Rooms',
      'admin.sp.salas_sub': 'Edit capacities, equipment, and photos for executive meeting rooms live.',
      'admin.sp.comp_title': 'Shared Areas & Events',
      'admin.sp.comp_sub': 'Manage Social Area, Shared Zone, and Metropolis. Saved changes reflect live across the site.',
      'admin.sp.add_sala': '+ Add room',
      'admin.sp.add_area': '+ Add area',
      'admin.sp.new_sala': 'New Meeting Room',
      'admin.sp.new_area': 'New Shared / Event Area',
      'admin.sp.new_sub': 'Will be created in Supabase; you can upload local photos and configure rates right after.',
      'admin.sp.create_btn': 'Create in Supabase',
      'admin.sp.f_name_ph_sala': 'E.g. Madrid Room',
      'admin.sp.f_name_ph_area': 'E.g. Coworking Terrace',
      'admin.sp.f_id_ph_sala': 'e.g. madrid',
      'admin.sp.f_id_ph_area': 'e.g. terrace',
      'admin.sp.f_cap_max_full': 'Max capacity',
      'admin.sp.f_tables': 'Tables',
      'admin.sp.f_tables_ph': 'E.g. 1 executive table',
      'admin.sp.f_chairs': 'Chairs',
      'admin.sp.f_chairs_ph': 'E.g. 10 chairs',
      'admin.sp.f_cat': 'Category',
      'admin.sp.f_equip': 'Equipment (comma-separated)',
      'admin.sp.chk_wallet': 'Eligible for Hour Wallet',
      'admin.sp.chk_wallet_full': 'Eligible for Membership Hour Wallet',
      'admin.sp.chk_published': 'Published & bookable',
      'admin.sp.collapsed_meta': '{{cat}} · Max. {{max}} ppl{{desks}}{{wallet}}',
      'admin.sp.meta_desks': ' · {{count}} desks',
      'admin.sp.meta_desks_phys': ' · {{count}} physical desks',
      'admin.sp.meta_wallet': ' · Hour Wallet',
      'admin.sp.meta_wallet_full': ' · Eligible for Hour Wallet',
      'admin.sp.expanded_meta': 'Max. {{max}} people{{desks}}{{wallet}}',
      'admin.sp.toast_created': '"{{name}}" created in Supabase.',
      'admin.sp.toast_deleted': '"{{name}}" permanently deleted.',
      'admin.sp.toast_saved': 'Space "{{name}}" updated live.',

      // Plans Tab
      'admin.plan.title': 'Plans & Memberships',
      'admin.plan.sub': 'Prices are in USD (+16% VAT). Edit benefits, pricing, and included room hours live.',
      'admin.plan.add_btn': '+ New plan',
      'admin.plan.new_title': 'Create new plan',
      'admin.plan.new_sub': 'Fill in the fields to add a commercial plan in Supabase.',
      'admin.plan.create_btn': 'Create plan in Supabase',
      'admin.plan.hours_per_mo': '{{hours}}h room/mo',
      'admin.plan.f_id': 'Unique ID',
      'admin.plan.f_id_ph': 'e.g. corporate-plan',
      'admin.plan.f_type': 'Type',
      'admin.plan.type_day': 'Daily',
      'admin.plan.type_month': 'Monthly',
      'admin.plan.f_price': 'Price USD',
      'admin.plan.f_freq': 'Frequency',
      'admin.plan.f_space': 'Included space',
      'admin.plan.f_hours_text': 'Room hours label',
      'admin.plan.f_hours_num': 'Included hours/mo',
      'admin.plan.f_badge': 'Badge',
      'admin.plan.f_benefits': 'Benefits (comma-separated)',
      'admin.plan.toast_saved': 'Plan "{{name}}" saved and synced live.',
      'admin.plan.confirm_delete': 'Permanently delete plan "{{name}}" from Supabase? This action cannot be undone.',
      'admin.plan.toast_deleted': 'Plan "{{name}}" permanently deleted.',
      'admin.plan.toast_toggle': 'Plan "{{name}}": {{status}}.',

      // Hours & Rates Tab
      'admin.set.title': 'Hours & Rates',
      'admin.set.sub': 'Configure operating hours, global rules, space rates, and holidays live.',
      'admin.set.hours_title': 'Operating hours',
      'admin.set.weekdays': 'Monday to Friday',
      'admin.set.saturday': 'Saturday',
      'admin.set.sunday': 'Sunday',
      'admin.set.to_sep': 'to',
      'admin.set.closed': 'Closed',
      'admin.set.open': 'Open',
      'admin.set.save_hours': 'Save hours',
      'admin.set.global_title': 'Global rules & plans',
      'admin.set.vat_label': 'Active VAT (%)',
      'admin.set.lock_label': 'Temporary pre-booking hold (hours)',
      'admin.set.social_limit_label': 'Daily individual Social Area limit',
      'admin.set.save_config': 'Save settings',
      'admin.set.eligible_title': 'Hour Wallet eligible rooms',
      'admin.set.eligible_count': '{{count}} active',
      'admin.set.eligible_sub': 'Defaults to Beijing Room and London Room only (excludes Tokyo, Berlin, Social Area, and Metropolis).',
      'admin.set.save_eligible': 'Save eligible rooms',
      'admin.set.rates_title': 'Rates by space',
      'admin.set.edit_rates': 'Edit rates',
      'admin.set.rules_count': '{{count}} daily rate rules configured',
      'admin.set.rules_count_short': '{{count}} daily rate rules',
      'admin.set.plans_only_sub': 'Sold via Plans (no hourly rate)',
      'admin.set.plans_only_note': 'This space is booked via Day Pass and Memberships under the Plans tab.',
      'admin.set.sunday_hidden_note': 'Sundays are closed under Operating hours. Enable the Sunday switch above to edit Sunday rates here.',
      'admin.set.rule_weekdays': 'Monday to Friday',
      'admin.set.rule_saturday': 'Saturdays',
      'admin.set.rule_sunday': 'Sundays',
      'admin.set.rule_holiday': 'Holidays',
      'admin.set.f_rate_1h': '1st hour USD',
      'admin.set.f_threshold': 'Threshold N hrs',
      'admin.set.f_rate_th': 'From N hrs USD',
      'admin.set.f_flat': 'Flat rate USD',
      'admin.set.chk_advisor': 'Confirm with advisor',
      'admin.set.chk_active_fem': 'Active',
      'admin.set.save_rate': 'Save rate',
      'admin.set.holidays_title': 'Holidays & special closures',
      'admin.set.holidays_count': '{{count}} registered',
      'admin.set.holidays_sub': 'Sundays remain closed by default. Add or remove national holidays.',
      'admin.set.f_date': 'Date',
      'admin.set.f_desc': 'Description',
      'admin.set.f_desc_ph': 'E.g. National holiday',
      'admin.set.add_holiday': 'Add holiday',
      'admin.set.del_holiday_aria': 'Remove holiday {{date}}',
      'admin.set.toast_hours_toggled': 'Operating hours updated ({{status}}).',
      'admin.set.err_close_after_open': 'Closing time must be later than opening time.',
      'admin.set.toast_hours_saved': 'Operating hours saved and synced live.',
      'admin.set.toast_config_saved': 'Global settings saved and synced live.',
      'admin.set.toast_social_limit': 'Social Area daily limit updated to {{limit}} bookings.',
      'admin.set.toast_eligible_saved': 'Eligible rooms updated live.',
      'admin.set.toast_rate_saved': 'Rate saved and synced live.',
      'admin.set.toast_hour_saved': 'Operating hour saved live.',
      'admin.set.toast_holiday_added': 'Holiday added live.',
      'admin.set.toast_holiday_deleted': 'Holiday removed live.',

      // Terms & Conditions Modal
      'terms.eyebrow': 'TERMS & CONDITIONS',
      'terms.title': 'General Terms & Conditions (Version 1.1)',
      'terms.company_line': 'METRO-HUB Coworking Space C.A.',
      'terms.s1_title': '1. Nature of the pre-booking and temporary hold',
      'terms.s1_body_html': 'Every request submitted through the website constitutes a <strong>pre-booking</strong> without automatic online charge. The time or space is temporarily held for <strong>24 hours</strong> (or until <strong>2 hours before</strong> the start when booked on the same day). The booking becomes confirmed only after payment is validated by an advisor; if payment is not completed within that period, availability is released automatically.',
      'terms.s2_title': '2. Rates, taxes and payment methods',
      'terms.s2_body_html': 'Rates are quoted in United States Dollars (USD) and exclude <strong>16% VAT</strong>, which is itemized in the quote and invoice. Bank transfer and Pago Móvil in bolívares at the prevailing official BCV rate, foreign-currency cash, Zelle, and other methods coordinated with an advisor are accepted. Foreign-currency payments are governed by applicable tax rules (including IGTF when applicable).',
      'terms.s3_title': '3. Security deposit (Private Offices & Dedicated Desks)',
      'terms.s3_body_html': 'Monthly Private Office and Dedicated Desk contracts require a refundable security deposit equal to <strong>one (1) month of rent excluding VAT</strong>. The deposit is returned within <strong>5 to 10 business days</strong> after the contract ends, once the space and access devices are returned in good condition and administrative solvency is verified.',
      'terms.s4_title': '4. Cancellations, rescheduling and no-show',
      'terms.s4_body_html': '<ul><li><strong>Meeting rooms, Social Area for Events and Gran Salón Metrópolis:</strong> may be rescheduled without penalty when notice is given at least <strong>24 hours</strong> in advance (subject to availability). Cancellations outside the notice period or <em>no-shows</em> are non-refundable.</li><li><strong>Day Pass:</strong> may be rescheduled once when notice is given before the booked workday starts; it is non-refundable.</li><li><strong>Private Offices and Monthly Plans:</strong> a started month is non-refundable. A minimum <strong>15 consecutive days</strong> notice before expiry is required to avoid renewal.</li></ul>',
      'terms.s5_title': '5. Room Hours Wallet (`CH-XXXX`)',
      'terms.s5_body_html': 'Room hours included with memberships and offices apply exclusively to <strong>Beijing Room</strong> or <strong>London Room</strong> (subject to availability), are valid only during the active plan period (not carried into future renewals or transferable), and may be cancelled with credit returned to the wallet when notice is given at least <strong>12 hours</strong> in advance.',
      'terms.s6_title': '6. Operating hours, punctuality and facility use',
      'terms.s6_body_html': 'Operating hours: Monday to Friday from 8:00 am to 9:00 pm and Saturdays from 9:00 am to 8:00 pm (Sundays closed). The booking covers strictly the contracted block; extra time is subject to availability and billed at the prevailing hourly rate. Maximum occupancy for each space must be respected at all times; the holder is responsible for damage to furniture, screens or equipment.',
      'terms.s7_title': '7. Access, security and community rules',
      'terms.s7_body_html': 'Member and guest access is managed through registration and biometric control at the premises. METRO-HUB is 100% smoke- and vape-free. Brief visitors must register at reception; any companion remaining to work in shared areas requires a Day Pass or active plan.',
      'terms.s8_title': '8. Responsibility for personal property',
      'terms.s8_body': 'METRO-HUB assumes no responsibility for personal items forgotten, lost or left unattended in common areas.',
      'terms.s9_title': '9. Contact and updates',
      'terms.s9_body_html': 'METRO-HUB Coworking Space C.A. may update these terms when necessary. Inquiries: <a href="mailto:info@metrohubs.net">info@metrohubs.net</a> · <a href="tel:+582129944327">+58 212 994 4327</a> · <a href="tel:+584242838757">+58 424 283 8757</a> · <a href="https://instagram.com/metrohub.ccs" target="_blank" rel="noopener">Instagram @metrohub.ccs</a> · C.C. Paseo Las Mercedes, Floor 2, Suite 154, Caracas, Venezuela.',

      // Privacy Policy
      'privacy.eyebrow': 'PRIVACY POLICY',
      'privacy.title': 'Privacy Policy',
      'privacy.company_line': 'METRO-HUB Coworking Space C.A.',
      'privacy.s1_title': '1. Data controller',
      'privacy.s1_body': 'METRO-HUB Coworking Space C.A., located at C.C. Paseo Las Mercedes, Floor 2, Suite 154, Caracas, Venezuela.',
      'privacy.s2_title': '2. Information we collect',
      'privacy.s2_body': 'Information voluntarily provided when you register, contact us or request a booking (name, email, WhatsApp number, identity document, optional company, booking/hour-wallet history), plus biometric registration data at the premises for physical access control.',
      'privacy.s3_title': '3. Purpose of use',
      'privacy.s3_body': 'Exclusively to manage pre-bookings, send access codes (OTP) and status notifications, issue quotes and invoices, coordinate assistance via WhatsApp or email, and safeguard premises security.',
      'privacy.s4_title': '4. Confidentiality and protection',
      'privacy.s4_body': 'Data is stored under restricted-access technical safeguards. METRO-HUB does not sell, rent or transfer personal data to third parties, except where required by competent legal authority or by technology providers strictly necessary to operate the platform.',
      'privacy.s5_title': '5. Data subject rights and contact',
      'privacy.s5_body_html': 'You may request access, correction or deletion of your data at any time by writing to <a href="mailto:info@metrohubs.net">info@metrohubs.net</a>.'
    }
  };

  // =========================================================================
  // MAPAS DE TRADUCCIÓN EN TIEMPO DE RENDER PARA SUPABASE / MOCK DATA
  // =========================================================================
  const SPACE_ID_MAP_EN = {
    'area-social': 'Social Area',
    'espacio-compartido': 'Shared Zone – Dedicated Desks',
    'zona-compartida-escritorios-fijos': 'Shared Zone – Dedicated Desks',
    'beijing': 'Beijing Room',
    'sala-beijing': 'Beijing Room',
    'londres': 'London Room',
    'sala-londres': 'London Room',
    'tokio': 'Tokyo Room',
    'sala-tokio': 'Tokyo Room',
    'berlin': 'Berlin Room',
    'sala-berlin': 'Berlin Room',
    'gran-salon': 'Metropolis Grand Hall',
    'gran-salon-metropolis': 'Metropolis Grand Hall',
    'oficina-privada-1': 'Hong Kong Office',
    'oficina-hong-kong': 'Hong Kong Office',
    'oficina-1': 'Office 1',
    'oficina-4': 'Office 4',
    'oficina-5': 'Office 5',
    'oficina-privada-2': 'Office 5',
    'oficina-10': 'Office 10',
    'oficina-privada-3': 'Office 10',
    'oficina-11': 'Office 11',
    'oficina-privada-4': 'Office 11',
    'oficinas-privadas': 'Private Offices',
    'escritorios-fijos': 'Dedicated Desks'
  };

  const SPACE_EXACT_NAME_EN = {
    'Área Social': 'Social Area',
    'Área Social · Eventos': 'Social Area · Events',
    'Zona Compartida': 'Shared Zone',
    'Zona Compartida – Escritorios Fijos': 'Shared Zone – Dedicated Desks',
    'Zona Compartida con Escritorios Fijos': 'Shared Zone with Dedicated Desks',
    'Escritorios Fijos': 'Dedicated Desks',
    'Sala Beijing': 'Beijing Room',
    'Sala Londres': 'London Room',
    'Sala Tokio': 'Tokyo Room',
    'Sala Berlín': 'Berlin Room',
    'Sala Berlin': 'Berlin Room',
    'Sala Metrópolis': 'Metropolis Grand Hall',
    'Gran Salón Metrópolis': 'Metropolis Grand Hall',
    'Oficina Hong Kong': 'Hong Kong Office',
    'Oficinas Privadas': 'Private Offices',
    'Oficinas Privadas METRO-HUB': 'METRO-HUB Private Offices',
    'Oficinas Ejecutivas': 'Executive Offices'
  };

  const PLAN_ID_MAP_EN = {
    'daypass': 'Day Pass',
    'freelancer-flex': 'Freelancer Flex',
    'freelancer-pro': 'Freelancer Pro',
    'espacio-compartido-fijo': 'Dedicated Desk – Shared Zone',
    'escritorio-fijo-oficina-privada': 'Dedicated Desk – Private Office',
    'oficinas-privadas': 'Private Offices',
    'equipo-metrohub-4': 'METRO-HUB Team Plan – 4 People',
    'equipo-metrohub-6': 'METRO-HUB Team Plan – Up to 6 People',
    'equipo-metrohub-6-8': 'METRO-HUB Team Plan'
  };

  const PLAN_EXACT_NAME_EN = {
    'Day Pass': 'Day Pass',
    'Freelancer Flex': 'Freelancer Flex',
    'Freelancer Pro': 'Freelancer Pro',
    'Escritorio Fijo – Espacio Compartido': 'Dedicated Desk – Shared Zone',
    'Escritorio Fijo – Oficina Privada': 'Dedicated Desk – Private Office',
    'Oficinas Privadas': 'Private Offices',
    'Plan Equipo METRO-HUB': 'METRO-HUB Team Plan',
    'Plan Equipo METRO-HUB – 4 Personas': 'METRO-HUB Team Plan – 4 People',
    'Plan Equipo METRO-HUB – Hasta 6 Personas': 'METRO-HUB Team Plan – Up to 6 People'
  };

  const AMENITY_EXACT_EN = {
    // Equipamiento de espacios
    'Agua/café': 'Water & coffee',
    'Café/hidratación': 'Coffee & water',
    'Wi-Fi ilimitado': 'Unlimited Wi-Fi',
    'Wi-Fi': 'Wi-Fi',
    'Cabina telefónica privada': 'Private phone booth',
    'Cabina telefónica': 'Phone booth',
    'Zona lounge': 'Lounge area',
    'Mesas de trabajo': 'Work tables',
    'Escritorio fijo con división': 'Assigned desk with privacy divider',
    'Hidratación ilimitada': 'Unlimited hydration',
    'Huella biométrica': 'Biometric entry',
    'Acceso biométrico': 'Biometric access',
    'Acceso con huella biométrica': 'Biometric fingerprint access',
    'Pantalla TV': 'TV Display',
    'Pantalla/Video beam': 'Screen / Projector',
    'Video beam/pantalla': 'Screen / Projector',
    'Pizarrón': 'Whiteboard',
    'Sonido básico': 'Basic sound system',
    'Climatización': 'Climate control (A/C)',
    'Montaje configurable': 'Configurable layout',
    'Mobiliario configurable': 'Configurable furniture',
    '1 mesa y 6 sillas': '1 table & 6 chairs',
    '1 mesa ejecutiva y 16–17 sillas': '1 executive table & 16–17 chairs',
    'Branding de la empresa': 'Company branding',
    'Branding de la marca': 'Brand signage',
    'Prioridad de reservas': 'Priority booking',
    // Capacidades de mesas y sillas
    '~10 mesas': '~10 tables',
    '10 mesas': '10 tables',
    '28 sillas y 6 muebles': '28 chairs & 6 lounge seats',
    '28 sillas y 4 muebles': '28 chairs & 4 lounge seats',
    '6 escritorios fijos': '6 dedicated desks',
    '6 sillas ergonómicas': '6 ergonomic chairs',
    '1 mesa': '1 table',
    '1 mesa grande': '1 boardroom table',
    '6 sillas': '6 chairs',
    '1 a 6 mesas': '1 to 6 tables',
    '1 a 6 mesas (según montaje)': '1 to 6 tables (by layout)',
    '0 a 4 mesas': '0 to 4 tables',
    '0 a 4 mesas (según montaje)': '0 to 4 tables (by layout)',
    '12 a 20 sillas': '12 to 20 chairs',
    '12 a 20 sillas (según montaje)': '12 to 20 chairs (by layout)',
    '10 a 15 sillas': '10 to 15 chairs',
    '10 a 15 sillas (según montaje)': '10 to 15 chairs (by layout)',
    '16 a 17 sillas': '16 to 17 chairs',
    'Hasta 190 sillas': 'Up to 190 chairs',
    'Hasta 190 sillas según montaje': 'Up to 190 chairs (by layout)',
    'Según montaje': 'Custom layout',
    'Según montaje del evento': 'Custom event layout',
    // Beneficios, frecuencias y alcances de planes (mock-data + schema.sql + migrations)
    'Acceso puntual por día': 'Single-day flexible access',
    'Área Social (puestos flexibles)': 'Social Area (flexible desks)',
    'No incluye salas (0h sala)': 'Meeting rooms not included (0h)',
    'Acceso a los espacios (Área Social)': 'Workspace access (Social Area)',
    'Acceso a Área Social': 'Access to Social Area',
    '12 días al mes (Lun–Sáb)': '12 days per month (Mon–Sat)',
    '12 días al mes en Área Social': '12 days per month in Social Area',
    'Wi-Fi e hidratación ilimitada': 'Unlimited Wi-Fi & hydration',
    'Wi-Fi e hidratación ilimitados': 'Unlimited Wi-Fi & hydration',
    'Acceso Lunes a Sábado (L–S)': 'Monday to Saturday access (Mon–Sat)',
    'Acceso L–S en Área Social': 'Mon–Sat access in Social Area',
    'Acceso L–S a escritorio fijo compartido': 'Mon–Sat access to dedicated desk in Shared Zone',
    'Acceso L–S a escritorio fijo en oficina privada': 'Mon–Sat access to dedicated desk in private office',
    'Acceso L–S a oficina privada cerrada': 'Mon–Sat access to turnkey private office',
    'Escritorio fijo asignado en espacio compartido': 'Assigned dedicated desk in Shared Zone',
    'Escritorio fijo en oficina privada': 'Dedicated desk in private office',
    'Oficina privada cerrada': 'Turnkey private office',
    'Zona Compartida con Escritorios Fijos': 'Shared Zone with Dedicated Desks',
    'Zona Compartida con Escritorios Fijos (hasta 6)': 'Shared Zone with Dedicated Desks (up to 6)',
    'Oficina 10 u Oficina 11 (escritorio fijo)': 'Office 10 or Office 11 (dedicated desk)',
    'Oficina 10 u Oficina 11 (4 escritorios fijos)': 'Office 10 or Office 11 (4 dedicated desks)',
    'Acceso L–S en Oficina 10 u Oficina 11': 'Mon–Sat access in Office 10 or Office 11',
    'Oficina privada completa (6 oficinas disponibles)': 'Full private office (6 offices available)',
    'Uso exclusivo de oficina privada (L–S)': 'Exclusive use of private office (Mon–Sat)',
    '4 personas · Lunes a Sábado (L–S)': '4 people · Monday to Saturday (Mon–Sat)',
    '4 escritorios fijos en Oficina 10 u 11 (L–S)': '4 dedicated desks in Office 10 or 11 (Mon–Sat)',
    '6 personas · Lunes a Sábado (L–S)': '6 people · Monday to Saturday (Mon–Sat)',
    'Hasta 6 personas · Lunes a Sábado (L–S)': 'Up to 6 people · Monday to Saturday (Mon–Sat)',
    'Hasta 6 escritorios fijos en Zona Compartida (L–S)': 'Up to 6 dedicated desks in Shared Zone (Mon–Sat)',
    'Escritorios fijos compartidos en oficina privada (4 personas)': 'Shared dedicated desks in private office (4 people)',
    'Escritorios fijos compartidos en oficina privada (4 personas L–S)': 'Shared dedicated desks in private office (4 people, Mon–Sat)',
    'Escritorios fijos compartidos en un mismo espacio (6 personas)': 'Shared dedicated desks in Shared Zone (6 people)',
    'Escritorios fijos compartidos en un mismo espacio (6 personas L–S)': 'Shared dedicated desks in Shared Zone (6 people, Mon–Sat)',
    // Badges de planes
    'Alquiler puntual': 'On-demand rental',
    'Recomendado': 'Recommended',
    'Oficinas 10 y 11': 'Offices 10 & 11',
    'Corporativo': 'Corporate',
    'Equipos · Of. 10 y 11': 'Teams · Off. 10 & 11',
    'Equipos · Zona Compartida': 'Teams · Shared Zone',
    'Nueva modalidad': 'New option',
    'Equipos': 'Teams'
  };

  const CATEGORY_MAP_EN = {
    'salas': 'Meeting Rooms',
    'eventos': 'Events',
    'metropolis': 'Metropolis Grand Hall',
    'area-social': 'Social Area',
    'coworking': 'Shared Zone',
    'oficinas': 'Private Offices',
    'oficinas-privadas': 'Private Offices',
    'Salas de Reunión': 'Meeting Rooms',
    'Salas de Reuniones': 'Meeting Rooms',
    'Salas y Eventos': 'Rooms & Events',
    'Salas & Eventos': 'Rooms & Events',
    'Sala Metrópolis': 'Metropolis Grand Hall',
    'Gran Salón Metrópolis': 'Metropolis Grand Hall',
    'Oficinas Privadas': 'Private Offices',
    'Área Social': 'Social Area',
    'Zona Compartida': 'Shared Zone',
    'Bienvenida & Café': 'Welcome & Coffee',
    'Trabajo & Comunidad': 'Work & Community',
    '01 · Bienvenida & Café': '01 · Welcome & Coffee',
    '02 · Trabajo & Comunidad': '02 · Work & Community',
    '03 · Oficinas Privadas': '03 · Private Offices',
    '04 · Salas & Eventos': '04 · Rooms & Events'
  };

  const STATUS_MAP = {
    es: {
      pendiente: 'Pendiente',
      confirmada: 'Confirmada',
      rechazada: 'Rechazada',
      cancelada: 'Cancelada',
      canje_horas: 'Canje de horas',
      mensual: 'Membresía mensual',
      puntual: 'Alquiler puntual',
      activa: 'Activa'
    },
    en: {
      pendiente: 'Pending',
      confirmada: 'Confirmed',
      rechazada: 'Declined',
      cancelada: 'Cancelled',
      canje_horas: 'Hour redemption',
      mensual: 'Monthly membership',
      puntual: 'On-demand booking',
      activa: 'Active'
    }
  };

  const DB_TEXT_EXACT_EN = {
    // Descripciones de espacios (mock-data / schema.sql / migrations)
    'Espacio versátil para coworking individual (Day Pass y Freelancers) o alquiler privado por horas para eventos de hasta 25 personas.':
      'Versatile venue for individual coworking (Day Pass & Freelancers) or private hourly event rentals for up to 25 guests.',
    'Puestos flexibles para trabajo o estudio con Wi-Fi ilimitado, hidratación ilimitada y cabina telefónica privada mediante Day Pass o membresías.':
      'Flexible hot desks for work or study with unlimited Wi-Fi, unlimited hydration, and a private phone booth via Day Pass or memberships.',
    'Zona compartida con 6 escritorios fijos dedicados, disponible por escritorio individual ($180/mes) o Plan Equipo hasta 6 personas ($850/mes).':
      'Shared zone with 6 dedicated desks, available per individual desk ($180/mo) or Team Plan for up to 6 people ($850/mo).',
    'Zona compartida con 6 escritorios fijos dedicados, ideal para alquiler individual ($180/escritorio/mes) o Plan Equipo hasta 6 personas ($850/mes).':
      'Shared zone with 6 dedicated desks, ideal for individual desk rental ($180/desk/mo) or Team Plan for up to 6 people ($850/mo).',
    'Sala privada para reuniones ejecutivas, entrevistas y asesorías de hasta 6 personas.':
      'Private room for executive meetings, interviews, and consultations of up to 6 people.',
    'Sala privada para reuniones ejecutivas, entrevistas y asesorías de hasta 6 personas. Elegible para Bolsa de Horas.':
      'Private room for executive meetings, interviews, and consultations of up to 6 people. Eligible for Hour Wallet.',
    'Sala ejecutiva configurable para reuniones y presentaciones de hasta 15 personas.':
      'Configurable executive room for meetings and presentations of up to 15 people.',
    'Sala ejecutiva configurable para reuniones y presentaciones de hasta 15 personas. Elegible para Bolsa de Horas.':
      'Configurable executive room for meetings and presentations of up to 15 people. Eligible for Hour Wallet.',
    'Sala flexible para capacitaciones, reuniones híbridas y dinámicas de equipo.':
      'Flexible room for training sessions, hybrid meetings, and team workshops.',
    'Sala ejecutiva amplia y configurable para talleres y reuniones de hasta 15 personas.':
      'Spacious, configurable executive room for workshops and board meetings of up to 15 people.',
    'Espacio versátil para reuniones de equipo, presentaciones y talleres hasta 10 personas.':
      'Versatile room for team meetings, presentations, and workshops for up to 10 people.',
    'Sala de juntas moderna equipada para sesiones de trabajo colaborativo de hasta 12 personas.':
      'Modern boardroom equipped for collaborative work sessions of up to 12 people.',
    'Sala corporativa de gran capacidad ideal para directorios, entrenamientos y lanzamientos.':
      'Large-capacity corporate room ideal for board meetings, training, and product launches.',
    'Salón versátil para formaciones, conferencias y eventos corporativos con tarifas por aforo (hasta 25, hasta 30 o hasta 190 personas).':
      'Versatile grand hall for training, conferences, and corporate events with tiered capacity rates (up to 25, up to 30, or up to 190 guests).',
    'Espacio corporativo multifuncional ideal para conferencias, talleres, eventos empresariales y lanzamientos.':
      'Multifunctional corporate venue ideal for conferences, workshops, corporate events, and launches.',
    'Estaciones de trabajo permanentes en nuestra zona compartida con ambiente enfocado y conectividad garantizada.':
      'Permanent workstations in our Shared Zone with a focused environment and reliable connectivity.',
    'Espacio abierto y luminoso para trabajo diario, networking, reuniones informales y eventos corporativos.':
      'Bright, open space for daily work, networking, informal meetings, and corporate events.',
    'Recepción y Áreas de Bienvenida': 'Reception & Welcome Areas',
    // Descripciones de oficinas (mock-data / schema.sql / migrations)
    'Oficina privada cerrada de alquiler completo con acceso L–S, 50 impresiones, 10h de sala y branding.':
      'Turnkey exclusive private office with Mon–Sat access, 50 prints, 10h meeting room credits, and branding.',
    'Oficina privada cerrada con acceso L–S, 50 impresiones, 10h de sala y branding.':
      'Turnkey private office with Mon–Sat access, 50 prints, 10h meeting room credits, and branding.',
    'Oficina privada amplia de alquiler completo con acceso L–S, 50 impresiones, 10h de sala y branding.':
      'Spacious exclusive private office with Mon–Sat access, 50 prints, 10h meeting room credits, and branding.',
    'Oficina privada corporativa principal de alquiler completo con acceso L–S, 50 impresiones, 10h de sala y branding.':
      'Flagship corporate private office with Mon–Sat access, 50 prints, 10h meeting room credits, and branding.',
    'Oficina privada versátil (4 escritorios): disponible como Oficina Completa ($850), Plan Equipo 4p ($780) o Escritorio Fijo individual ($200).':
      'Versatile private office (4 desks): available as Full Office ($850), 4-Person Team Plan ($780), or individual Dedicated Desk ($200).',
    'Escritorio fijo asignado con división y archivador en zona compartida.':
      'Assigned dedicated desk with privacy divider and locker in the Shared Zone.',
    // Descripciones de planes (schema.sql / migrations)
    'Acceso puntual por día en Área Social con Wi-Fi ilimitado, acceso a los espacios, hidratación ilimitada y cabina telefónica privada (0h sala).':
      'Single-day flexible access to the Social Area with unlimited Wi-Fi, workspace access, unlimited hydration, and a private phone booth (0h meeting rooms).',
    'Acceso puntual por día en Área Social con Wi-Fi ilimitado, hidratación ilimitada y cabina telefónica privada (0h sala).':
      'Single-day flexible access to the Social Area with unlimited Wi-Fi, unlimited hydration, and a private phone booth (0h meeting rooms).',
    '12 días al mes en Área Social, Wi-Fi ilimitado, hidratación ilimitada, 1h de sala (Beijing/Londres), cabina telefónica privada y acceso biométrico.':
      '12 days/month in the Social Area, unlimited Wi-Fi & hydration, 1h meeting room (Beijing/London), private phone booth, and biometric access.',
    '12 días al mes en Área Social, Wi-Fi, hidratación, 1h de sala, cabina telefónica privada y acceso biométrico.':
      '12 days/month in the Social Area, Wi-Fi, hydration, 1h meeting room, private phone booth, and biometric access.',
    'Acceso L–S en Área Social, Wi-Fi ilimitado, hidratación ilimitada, 4h de sala (Beijing/Londres), 20 impresiones, cabina telefónica privada y acceso biométrico.':
      'Mon–Sat access in the Social Area, unlimited Wi-Fi & hydration, 4h meeting room (Beijing/London), 20 prints, private phone booth, and biometric access.',
    'Acceso L–S en Área Social, Wi-Fi, hidratación, 4h de sala, 20 impresiones, cabina telefónica privada y acceso biométrico.':
      'Mon–Sat access in the Social Area, Wi-Fi, hydration, 4h meeting room, 20 prints, private phone booth, and biometric access.',
    '$180 por escritorio/mes + IVA. Acceso L–S, Wi-Fi ilimitado, hidratación ilimitada, 4h de sala/mes (Beijing/Londres) y huella biométrica.':
      '$180 per desk/month + VAT. Mon–Sat access, unlimited Wi-Fi & hydration, 4h meeting room/mo (Beijing/London), and biometric fingerprint entry.',
    'Acceso L–S a escritorio fijo en espacio compartido, Wi-Fi, hidratación, 4h de sala y acceso con huella biométrica.':
      'Mon–Sat access to a dedicated desk in the Shared Zone, Wi-Fi, hydration, 4h meeting room, and biometric fingerprint access.',
    '$200 por escritorio/mes + IVA. Válido únicamente para Oficinas 10 y 11. Acceso L–S, Wi-Fi, hidratación, 30 impresiones/mes, 8h de sala/mes y huella biométrica.':
      '$200 per desk/month + VAT. Valid exclusively for Offices 10 and 11. Mon–Sat access, Wi-Fi, hydration, 30 prints/mo, 8h meeting room/mo, and biometric access.',
    'Acceso L–S a escritorio fijo en oficina privada, Wi-Fi, hidratación, 30 impresiones, 8h de sala y acceso con huella biométrica.':
      'Mon–Sat access to a dedicated desk in a private office, Wi-Fi, hydration, 30 prints, 8h meeting room, and biometric fingerprint access.',
    'Desde $550/mes + IVA según oficina. Acceso L–S, Wi-Fi, hidratación, 50 impresiones/mes, 10h de sala/mes (Beijing/Londres), huella biométrica y branding de la empresa.':
      'From $550/mo + VAT depending on office. Mon–Sat access, Wi-Fi, hydration, 50 prints/mo, 10h meeting room/mo (Beijing/London), biometric entry, and company branding.',
    'Desde $550/mes + IVA. Acceso L–S, Wi-Fi, hidratación, 50 impresiones, 10h de sala abonadas en Bolsa de Horas, acceso biométrico y branding de la empresa.':
      'From $550/mo + VAT. Mon–Sat access, Wi-Fi, hydration, 50 prints, 10h meeting room credited to Hour Wallet, biometric access, and company branding.',
    'Válido únicamente para Oficinas 10 y 11 (reserva los 4 escritorios). Acceso 4 personas L–S, 7h de sala/mes, branding de la marca, prioridad de reservas, Wi-Fi, hidratación y biométrico.':
      'Valid exclusively for Offices 10 and 11 (reserves all 4 desks). Mon–Sat access for 4 people, 7h meeting room/mo, brand signage, priority booking, Wi-Fi, hydration, and biometric entry.',
    'Escritorios fijos compartidos en oficina privada para 4 personas L–S, 7h de sala, branding, prioridad de reservas, Wi-Fi, hidratación y acceso biométrico.':
      'Shared dedicated desks in a private office for 4 people (Mon–Sat), 7h meeting room, branding, priority booking, Wi-Fi, hydration, and biometric access.',
    'Escritorios fijos compartidos en la zona compartida (hasta 6 personas) L–S, 9h de sala/mes, branding de la marca, prioridad de reservas, Wi-Fi, hidratación y biométrico.':
      'Shared dedicated desks in the Shared Zone (up to 6 people, Mon–Sat), 9h meeting room/mo, brand signage, priority booking, Wi-Fi, hydration, and biometric entry.',
    'Escritorios fijos compartidos en un mismo espacio para 6 personas L–S, 9h de sala, branding, prioridad de reservas, Wi-Fi, hidratación y acceso biométrico.':
      'Shared dedicated desks in one space for 6 people (Mon–Sat), 9h meeting room, branding, priority booking, Wi-Fi, hydration, and biometric access.',
    // Aforos Metrópolis
    'Hasta 25 personas': 'Up to 25 people',
    'Hasta 25 pers.': 'Up to 25 ppl',
    'Hasta 30 personas': 'Up to 30 people',
    'Hasta 30 pers.': 'Up to 30 ppl',
    'Más de 30 personas (hasta 190 pers.)': 'Over 30 people (up to 190 ppl)',
    '31 a 190 pers.': '31 to 190 ppl',
    'Más de 30 pers.': 'Over 30 ppl',
    // Mensajes de error provenientes de db.translateError (sin tocar db.js)
    'Ocurrió un error inesperado. Inténtalo de nuevo.':
      'An unexpected error occurred. Please try again.',
    'Falta configurar las credenciales de Supabase en assets/js/supabase-config.js (URL y Anon Key).':
      'Supabase credentials are not configured in assets/js/supabase-config.js (URL and Anon Key).',
    'Correo o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.':
      'Incorrect email or password. Please check your credentials and try again.',
    'Ya existe una cuenta registrada con ese correo electrónico. Inicia sesión.':
      'An account with this email already exists. Please sign in.',
    'Tu correo aún no ha sido confirmado. Revisa tu bandeja de entrada o spam.':
      'Your email has not been confirmed yet. Please check your inbox or spam folder.',
    'La contraseña debe tener al menos 6 caracteres.':
      'Password must be at least 6 characters.',
    'Demasiados intentos en poco tiempo. Espera un momento antes de volver a intentarlo.':
      'Too many attempts in a short time. Please wait a moment before trying again.',
    'No se pudo conectar con Supabase. Verifica tu conexión a internet y las credenciales.':
      'Could not connect to Supabase. Please check your internet connection and credentials.',
    'Ese horario o registro ya está ocupado. Actualiza la disponibilidad y elige otra opción.':
      'That time slot or record is already taken. Please refresh availability and choose another option.',
    'No tienes permisos para realizar esta acción. Inicia sesión con una cuenta autorizada.':
      'You do not have permission to perform this action. Please sign in with an authorized account.'
  };

  function normalizeDbKey(rawText) {
    return String(rawText == null ? '' : rawText)
      .replace(/\*?\s*Nuestros precios no incluyen IVA \(16%\)\s*\*?/gi, '')
      .replace(/\s+/g, ' ')
      .replace(/[—–]/g, '–')
      .trim()
      .replace(/\.+$/, '');
  }

  const DB_TEXT_NORM_EN = Object.create(null);
  Object.entries(DB_TEXT_EXACT_EN).forEach(([k, v]) => {
    DB_TEXT_NORM_EN[normalizeDbKey(k).toLowerCase()] = v;
  });
  Object.entries(AMENITY_EXACT_EN).forEach(([k, v]) => {
    const nk = normalizeDbKey(k).toLowerCase();
    if (!DB_TEXT_NORM_EN[nk]) DB_TEXT_NORM_EN[nk] = v;
  });

  // =========================================================================
  // ESTADO Y NÚCLEO DE INTERNACIONALIZACIÓN
  // =========================================================================
  function readStoredLang() {
    try {
      const saved = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (saved && SUPPORTED_LANGS.includes(saved.toLowerCase())) {
        return saved.toLowerCase();
      }
    } catch (_) {}
    return DEFAULT_LANG;
  }

  let currentLang = readStoredLang();
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = currentLang;
  }

  function getLang() {
    return currentLang;
  }

  function isEn() {
    return currentLang === 'en';
  }

  function interpolate(template, vars) {
    if (!vars || typeof template !== 'string') return template;
    return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, k) =>
      Object.prototype.hasOwnProperty.call(vars, k) && vars[k] != null ? String(vars[k]) : ''
    );
  }

  function t(key, vars = {}) {
    const activeTable = DICT[currentLang] || DICT.es;
    const raw = Object.prototype.hasOwnProperty.call(activeTable, key)
      ? activeTable[key]
      : (Object.prototype.hasOwnProperty.call(DICT.es, key) ? DICT.es[key] : key);
    return interpolate(raw, vars);
  }

  function updateDocumentMeta() {
    if (typeof document === 'undefined') return;
    document.title = t('meta.title');
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', t('meta.description'));
    }
  }

  function applyStaticTranslations(root = document) {
    if (!root || typeof root.querySelectorAll !== 'function') return;

    root.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    root.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      if (key) el.innerHTML = t(key);
    });

    root.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });

    root.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
      const key = el.getAttribute('data-i18n-aria-label');
      if (key) el.setAttribute('aria-label', t(key));
    });

    root.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      if (key) el.setAttribute('title', t(key));
    });

    root.querySelectorAll('[data-i18n-alt]').forEach(el => {
      const key = el.getAttribute('data-i18n-alt');
      if (key) el.setAttribute('alt', t(key));
    });
  }

  function syncLangSwitchers(root = document) {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    root.querySelectorAll('[data-lang-group]').forEach(group => {
      group.setAttribute('aria-label', t('lang.group_aria'));
    });
    root.querySelectorAll('[data-lang-btn]').forEach(btn => {
      const btnLang = btn.getAttribute('data-lang-btn');
      const active = btnLang === currentLang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    const waFloat = document.getElementById('whatsapp-float-btn');
    if (waFloat) {
      waFloat.href = `https://wa.me/584242838757?text=${encodeURIComponent(t('wa.default_greeting'))}`;
    }
  }

  function renderLangSwitcherHtml(variant = 'header') {
    const cls = variant === 'admin'
      ? 'mh-lang-switch is-admin'
      : (variant === 'mobile' ? 'mh-lang-switch is-mobile' : 'mh-lang-switch is-header');
    return `
      <div class="${cls}" role="group" data-lang-group aria-label="${t('lang.group_aria')}">
        <button type="button" class="mh-lang-btn ${currentLang === 'es' ? 'is-active' : ''}"
          data-lang-btn="es" aria-pressed="${currentLang === 'es'}" aria-label="${t('lang.es_aria')}"
          onclick="window.setLang('es')">ES</button>
        <span class="mh-lang-sep" aria-hidden="true">|</span>
        <button type="button" class="mh-lang-btn ${currentLang === 'en' ? 'is-active' : ''}"
          data-lang-btn="en" aria-pressed="${currentLang === 'en'}" aria-label="${t('lang.en_aria')}"
          onclick="window.setLang('en')">EN</button>
      </div>
    `;
  }

  function setLang(nextLang) {
    const normalized = String(nextLang || '').toLowerCase();
    const target = SUPPORTED_LANGS.includes(normalized) ? normalized : DEFAULT_LANG;
    const prev = currentLang;
    currentLang = target;

    try {
      if (window.localStorage) window.localStorage.setItem(STORAGE_KEY, currentLang);
    } catch (_) {}

    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = currentLang;
    }

    updateDocumentMeta();
    applyStaticTranslations(document);
    syncLangSwitchers(document);

    if (prev !== currentLang) {
      window.dispatchEvent(new CustomEvent('mh:langchange', { detail: { lang: currentLang, prevLang: prev } }));
    }

    // Recalcular inmediatamente el indicador deslizante de todas las barras de filtro visibles
    if (typeof window.initSlidingFilterBars === 'function') {
      window.initSlidingFilterBars(document, true);
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => window.initSlidingFilterBars(document, true));
      }
    }
  }

  // =========================================================================
  // HELPERS DE FECHAS Y LOCALES ('es-VE' / 'en-US')
  // =========================================================================
  function getLocaleTag() {
    return currentLang === 'en' ? 'en-US' : 'es-VE';
  }

  function formatDateLocale(dateInput, opts = {}) {
    if (!dateInput) return '';
    let dt;
    if (dateInput instanceof Date) {
      dt = dateInput;
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(String(dateInput))) {
      dt = new Date(`${dateInput}T12:00:00-04:00`);
    } else {
      dt = new Date(dateInput);
    }
    if (Number.isNaN(dt.getTime())) return String(dateInput);
    const formatOpts = Object.assign({ timeZone: 'America/Caracas' }, opts);
    return new Intl.DateTimeFormat(getLocaleTag(), formatOpts).format(dt);
  }

  function getMonthName(monthIdx, short = false) {
    const idx = Math.max(0, Math.min(11, Number(monthIdx) || 0));
    const table = short ? MONTHS_SHORT : MONTHS;
    return (table[currentLang] || table.es)[idx];
  }

  function getWeekdayLabels(opts = {}) {
    const mondayFirst = opts.mondayFirst !== false;
    const long = Boolean(opts.long);
    if (long) {
      const sunLong = WEEKDAYS_SUN_LONG[currentLang] || WEEKDAYS_SUN_LONG.es;
      return mondayFirst ? [...sunLong.slice(1), sunLong[0]] : sunLong.slice();
    }
    const table = mondayFirst ? WEEKDAYS_MON_SHORT : WEEKDAYS_SUN_SHORT;
    return (table[currentLang] || table.es).slice();
  }

  // =========================================================================
  // CAPA DE TRADUCCIÓN EN TIEMPO DE RENDER PARA DATOS DINÁMICOS DE SUPABASE
  // =========================================================================
  function translateSpaceName(spaceOrName, explicitIdOrSlug = null) {
    if (!spaceOrName) return '';
    const isObj = typeof spaceOrName === 'object';
    const rawName = isObj ? String(spaceOrName.nombre || spaceOrName.name || '') : String(spaceOrName);
    if (!isEn()) return rawName;

    const idKey = String(explicitIdOrSlug || (isObj && (spaceOrName.id || spaceOrName.slug)) || '').trim().toLowerCase();
    const slugKey = String((isObj && spaceOrName.slug) || '').trim().toLowerCase();

    // Si el admin renombró un espacio a algo completamente distinto, priorizamos mapa exacto por nombre, y luego por ID oficial si coincide con el nombre base
    if (SPACE_EXACT_NAME_EN[rawName]) return SPACE_EXACT_NAME_EN[rawName];

    // Patrones dinámicos para salas u oficinas creadas desde #admin
    const officeNumMatch = rawName.match(/^Oficina\s+(\d+)$/i);
    if (officeNumMatch) return `Office ${officeNumMatch[1]}`;
    const officeNamedMatch = rawName.match(/^Oficina\s+(.+)$/i);
    if (officeNamedMatch) return `${officeNamedMatch[1].trim()} Office`;
    const roomMatch = rawName.match(/^Sala\s+(.+)$/i);
    if (roomMatch) {
      const inner = roomMatch[1].trim();
      if (/^Metr[oó]polis$/i.test(inner)) return 'Metropolis Grand Hall';
      if (/^Londres$/i.test(inner)) return 'London Room';
      if (/^Berl[ií]n$/i.test(inner)) return 'Berlin Room';
      if (/^Tokio$/i.test(inner)) return 'Tokyo Room';
      return `${inner} Room`;
    }
    if (/^Gran\s+Sal[oó]n\s+Metr[oó]polis$/i.test(rawName)) return 'Metropolis Grand Hall';

    if (idKey && SPACE_ID_MAP_EN[idKey] && !rawName) return SPACE_ID_MAP_EN[idKey];
    if (slugKey && SPACE_ID_MAP_EN[slugKey] && !rawName) return SPACE_ID_MAP_EN[slugKey];
    return rawName;
  }

  function translatePlanName(planOrName, explicitPlanId = null) {
    if (!planOrName) return '';
    const isObj = typeof planOrName === 'object';
    const rawName = isObj ? String(planOrName.nombre || planOrName.name || '') : String(planOrName);
    if (!isEn()) return rawName;

    if (PLAN_EXACT_NAME_EN[rawName]) return PLAN_EXACT_NAME_EN[rawName];
    const pid = String(explicitPlanId || (isObj && planOrName.id) || '').trim().toLowerCase();
    if (pid && PLAN_ID_MAP_EN[pid] && (!rawName || /Escritorio|Oficina|Plan Equipo/i.test(rawName))) {
      return PLAN_ID_MAP_EN[pid];
    }

    // Patrones dinámicos para planes creados o editados en #admin
    let out = rawName
      .replace(/Plan\s+Equipo\s+METRO-HUB/gi, 'METRO-HUB Team Plan')
      .replace(/Hasta\s+(\d+)\s+Personas/gi, 'Up to $1 People')
      .replace(/(\d+)\s+Personas/gi, '$1 People')
      .replace(/Escritorio\s+Fijo/gi, 'Dedicated Desk')
      .replace(/Espacio\s+Compartido/gi, 'Shared Zone')
      .replace(/Oficina\s+Privada/gi, 'Private Office')
      .replace(/Oficinas\s+Privadas/gi, 'Private Offices');
    return out;
  }

  function translateAmenity(rawText) {
    if (rawText == null) return '';
    const str = String(rawText).trim();
    if (!str || !isEn()) return str;
    if (AMENITY_EXACT_EN[str]) return AMENITY_EXACT_EN[str];

    // Reglas dinámicas para cantidades editables desde #admin
    let m;
    if ((m = str.match(/^(\d+)\s+d[ií]as\s+al\s+mes(?:\s+en\s+Área\s+Social)?(?:\s*\(Lun[–-]S[aá]b\))?$/i))) {
      const inSocial = /Área\s+Social/i.test(str) ? ' in Social Area' : '';
      const monSat = /Lun[–-]S[aá]b/i.test(str) ? ' (Mon–Sat)' : '';
      return `${m[1]} days per month${inSocial}${monSat}`;
    }
    if ((m = str.match(/^(\d+)h\s+de\s+sala\/mes\s*\(([^)]+)\)$/i))) {
      const rooms = m[2]
        .replace(/Sala\s+Beijing/gi, 'Beijing Room')
        .replace(/Sala\s+Londres/gi, 'London Room')
        .replace(/Londres/gi, 'London')
        .replace(/\bo\b/g, 'or')
        .replace(/\by\b/g, '&');
      return `${m[1]}h meeting room/mo (${rooms})`;
    }
    if ((m = str.match(/^(\d+)h\s+de\s+sala\s+abonadas?\s+al\s+mes(?:\s*\(([^)]+)\))?$/i))) {
      if (m[2]) {
        const rooms = m[2]
          .replace(/Sala\s+Beijing/gi, 'Beijing Room')
          .replace(/Sala\s+Londres/gi, 'London Room')
          .replace(/Londres/gi, 'London')
          .replace(/\bo\b/g, 'or')
          .replace(/\by\b/g, '&');
        return `${m[1]}h meeting room credited/mo (${rooms})`;
      }
      return `${m[1]}h meeting room credited/mo`;
    }
    if ((m = str.match(/^Hasta\s+(\d+)h\s+de\s+sala(?:\/mes)?$/i))) {
      return `Up to ${m[1]}h room/mo`;
    }
    if ((m = str.match(/^(\d+)\s+impresiones\s+(?:al\s+mes|\/mes)$/i))) {
      return `${m[1]} prints per month`;
    }
    if ((m = str.match(/^Hasta\s+(\d+)\s+impresiones$/i))) {
      return `Up to ${m[1]} prints`;
    }
    if ((m = str.match(/^(\d+)\s+a\s+(\d+)\s+mesas(?:\s*\(seg[uú]n\s+montaje\))?$/i))) {
      const byLayout = /seg[uú]n\s+montaje/i.test(str) ? ' (by layout)' : '';
      return `${m[1]} to ${m[2]} tables${byLayout}`;
    }
    if ((m = str.match(/^~?(\d+)\s+mesas?$/i))) {
      const tilde = str.startsWith('~') ? '~' : '';
      return `${tilde}${m[1]} ${Number(m[1]) === 1 ? 'table' : 'tables'}`;
    }
    if ((m = str.match(/^(\d+)\s+a\s+(\d+)\s+sillas(?:\s*\(seg[uú]n\s+montaje\))?$/i))) {
      const byLayout = /seg[uú]n\s+montaje/i.test(str) ? ' (by layout)' : '';
      return `${m[1]} to ${m[2]} chairs${byLayout}`;
    }
    if ((m = str.match(/^(\d+)\s+sillas\s+y\s+(\d+)\s+muebles$/i))) {
      return `${m[1]} chairs & ${m[2]} lounge seats`;
    }
    if ((m = str.match(/^Hasta\s+(\d+)\s+sillas(?:\s+seg[uú]n\s+montaje)?$/i))) {
      const byLayout = /seg[uú]n\s+montaje/i.test(str) ? ' (by layout)' : '';
      return `Up to ${m[1]} chairs${byLayout}`;
    }
    if ((m = str.match(/^(\d+)\s+sillas(?:\s+ergon[oó]micas)?$/i))) {
      const ergo = /ergon[oó]micas/i.test(str) ? ' ergonomic' : '';
      return `${m[1]}${ergo} ${Number(m[1]) === 1 ? 'chair' : 'chairs'}`;
    }
    if ((m = str.match(/^(\d+)\s+escritorios?\s+fijos?$/i))) {
      return `${m[1]} dedicated ${Number(m[1]) === 1 ? 'desk' : 'desks'}`;
    }
    if ((m = str.match(/^Hasta\s+(\d+)\s+escritorios?\s+fijos?(.*)$/i))) {
      const rest = m[2]
        .replace(/en\s+Zona\s+Compartida/gi, 'in Shared Zone')
        .replace(/\(L[–-]S\)/gi, '(Mon–Sat)');
      return `Up to ${m[1]} dedicated desks${rest}`;
    }

    return str
      .replace(/Área\s+Social/g, 'Social Area')
      .replace(/Zona\s+Compartida/g, 'Shared Zone')
      .replace(/Oficina\s+(\d+)/g, 'Office $1')
      .replace(/Sala\s+Beijing/g, 'Beijing Room')
      .replace(/Sala\s+Londres/g, 'London Room')
      .replace(/Londres/g, 'London')
      .replace(/\(L[–-]S\)/g, '(Mon–Sat)')
      .replace(/\bL[–-]S\b/g, 'Mon–Sat');
  }

  function translateCategory(catOrLabel) {
    if (!catOrLabel) return '';
    const str = String(catOrLabel).trim();
    if (!isEn()) return str;
    return CATEGORY_MAP_EN[str] || CATEGORY_MAP_EN[str.toLowerCase()] || str;
  }

  function translateStatus(status) {
    if (!status) return '';
    const key = String(status).trim().toLowerCase();
    const table = STATUS_MAP[currentLang] || STATUS_MAP.es;
    return table[key] || status;
  }

  function translateDbText(rawText) {
    if (rawText == null) return '';
    const str = String(rawText).trim();
    if (!str || !isEn()) return str;
    if (DB_TEXT_EXACT_EN[str]) return DB_TEXT_EXACT_EN[str];

    const norm = normalizeDbKey(str);
    const normLower = norm.toLowerCase();
    if (DB_TEXT_NORM_EN[normLower]) return DB_TEXT_NORM_EN[normLower];

    // Oferta por umbral generada por db.calculateReservationQuote:
    // "Con 2 h o más, la hora baja a $10 (Ahorras $10.00)"
    let m;
    if ((m = norm.match(/^Con\s+(\d+)\s*h\s+o\s+m[aá]s,\s+la\s+hora\s+baja\s+a\s+\$([\d.]+)\s*\(Ahorras\s+\$([\d.]+)\)$/i))) {
      return `With ${m[1]}h+, hourly rate drops to $${m[2]} (Save $${m[3]})`;
    }
    // Error de subida desde db.js
    if ((m = norm.match(/^Error\s+subiendo\s+"([^"]+)":\s*(.+)$/i))) {
      return `Error uploading "${m[1]}": ${translateDbText(m[2])}`;
    }
    // Aforos dinámicos "Hasta X personas" / "Hasta X pers." / "Máx. X pers."
    if ((m = norm.match(/^Hasta\s+(\d+)\s+personas$/i))) {
      return `Up to ${m[1]} people`;
    }
    if ((m = norm.match(/^Hasta\s+(\d+)\s+pers\.?$/i))) {
      return `Up to ${m[1]} ppl`;
    }
    if ((m = norm.match(/^M[aá]x\.?\s+(\d+)\s+pers\.?$/i))) {
      return `Max. ${m[1]} ppl`;
    }
    if ((m = norm.match(/^(\d+)\s+a\s+(\d+)\s+pers\.?$/i))) {
      return `${m[1]} to ${m[2]} ppl`;
    }
    // Descripciones dinámicas de oficinas
    if ((m = norm.match(/^Oficina\s+privada\s+cerrada\s+para\s+(\d+)\s+a\s+(\d+)\s+personas$/i))) {
      return `Turnkey private office for ${m[1]} to ${m[2]} people.`;
    }
    if ((m = norm.match(/^Oficina\s+privada\s+cerrada\s+para\s+(\d+)\s+personas?$/i))) {
      return `Turnkey private office for ${m[1]} ${Number(m[1]) === 1 ? 'person' : 'people'}.`;
    }
    if ((m = norm.match(/^Oficina\s+privada\s+ejecutiva\s+para\s+equipo\s+de\s+(\d+)(?:\s+a\s+|–)(\d+)\s+personas$/i))) {
      return `Executive private office for a team of ${m[1]} to ${m[2]} people.`;
    }

    return AMENITY_EXACT_EN[str] || translateAmenity(str);
  }

  function resolveCanonicalSpaceKey(spaceOrId) {
    if (!spaceOrId) return '';
    const isObj = typeof spaceOrId === 'object';
    const candidates = isObj
      ? [spaceOrId.id, spaceOrId.slug, spaceOrId.nombre, spaceOrId.name]
      : [spaceOrId];
    for (const raw of candidates) {
      const k = String(raw || '').trim().toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (!k) continue;
      if (k === 'beijing' || k === 'sala-beijing' || k === 'sala beijing') return 'beijing';
      if (k === 'londres' || k === 'sala-londres' || k === 'sala londres') return 'londres';
      if (k === 'tokio' || k === 'sala-tokio' || k === 'sala tokio') return 'tokio';
      if (k === 'berlin' || k === 'sala-berlin' || k === 'sala berlin') return 'berlin';
      if (k === 'area-social' || k === 'area social') return 'area-social';
      if (k === 'espacio-compartido' || k === 'zona-compartida-escritorios-fijos' || k.includes('zona compartida')) return 'espacio-compartido';
      if (k === 'gran-salon' || k === 'gran-salon-metropolis' || k.includes('metropolis')) return 'gran-salon';
    }
    return '';
  }

  function translateSpaceDescription(spaceOrId, fallbackRaw = '') {
    const isObj = spaceOrId && typeof spaceOrId === 'object';
    const raw = String((isObj ? (spaceOrId.descripcion || spaceOrId.description) : '') || fallbackRaw || '').trim();
    if (!isEn()) return raw;

    const canonical = resolveCanonicalSpaceKey(spaceOrId);
    const maxCap = isObj ? Number(spaceOrId.capacidad_max || spaceOrId.cap_maxima || 0) : 0;
    const desks = isObj ? Number(spaceOrId.total_desks || 0) : 0;
    const eligible = isObj ? Boolean(spaceOrId.elegible_bolsa_horas) : false;

    if (canonical) {
      const looksSpanish = !raw || /[áéíóúñ]|^Sala\b|^Sal[oó]n\b|^Espacio\b|^Zona\b|^Puestos\b/i.test(raw);
      if (looksSpanish) {
        if (canonical === 'beijing') {
          return `Private room for executive meetings, interviews, and consultations of up to ${maxCap || 6} people.${eligible ? ' Eligible for Hour Wallet.' : ''}`;
        }
        if (canonical === 'londres') {
          return `Configurable executive room for meetings and presentations of up to ${maxCap || 15} people.${eligible ? ' Eligible for Hour Wallet.' : ''}`;
        }
        if (canonical === 'tokio') {
          return 'Flexible room for training sessions, hybrid meetings, and team workshops.';
        }
        if (canonical === 'berlin') {
          return `Spacious, configurable executive room for workshops and board meetings of up to ${maxCap || 15} people.`;
        }
        if (canonical === 'area-social') {
          return `Versatile venue for individual coworking (Day Pass & Freelancers) or private hourly event rentals for up to ${maxCap || 25} guests.`;
        }
        if (canonical === 'espacio-compartido') {
          const dCount = desks || 6;
          return `Shared zone with ${dCount} dedicated desks, available per individual desk ($180/mo) or Team Plan for up to ${dCount} people ($850/mo).`;
        }
        if (canonical === 'gran-salon') {
          return `Versatile grand hall for training, conferences, and corporate events with tiered capacity rates (up to 25, up to 30, or up to ${maxCap || 190} guests).`;
        }
      }
    }

    return translateDbText(raw);
  }

  function translateSpaceSubtitle(spaceOrId) {
    const canonical = resolveCanonicalSpaceKey(spaceOrId);
    const keyMap = {
      beijing: 'home.rooms.purpose_beijing',
      londres: 'home.rooms.purpose_londres',
      tokio: 'home.rooms.purpose_tokio',
      berlin: 'home.rooms.purpose_berlin',
      'area-social': 'home.rooms.purpose_area_social',
      'gran-salon': 'home.rooms.purpose_gran_salon'
    };
    return keyMap[canonical] ? t(keyMap[canonical]) : '';
  }

  function translateUnitDescription(unit) {
    if (!unit) return '';
    const raw = String(unit.descripcion || unit.description || '').trim();
    const minCap = Math.max(Number(unit.capacidad_min) || 1, 1);
    const maxCap = Math.max(Number(unit.capacidad_max) || minCap, minCap);
    const rangePhrase = minCap === maxCap
      ? (maxCap === 1 ? t('offices.cap_one') : t('offices.cap_single', { n: maxCap }))
      : t('offices.cap_range', { min: minCap, max: maxCap });

    if (!raw || /^Oficina privada cerrada para \d+(?: a \d+)? personas\.?$/i.test(raw)) {
      return t('offices.desc_closed', { range: rangePhrase });
    }
    if (/^Oficina privada ejecutiva para equipo de \d+(?: a \d+|–\d+)? personas\.?$/i.test(raw)) {
      return t('offices.desc_exec', { range: rangePhrase });
    }
    if (!isEn()) return raw;

    const uid = String(unit.id || '').trim().toLowerCase();
    const looksSpanish = /[áéíóúñ]|^Oficina\b|^Escritorio\b/i.test(raw);
    if (looksSpanish) {
      if (unit.supports_fixed_desk || uid === 'oficina-privada-3' || uid === 'oficina-privada-4' || uid === 'oficina-10' || uid === 'oficina-11') {
        const desks = Number(unit.total_desks || 4);
        const price = Number(unit.monthly_price || 850);
        return `Versatile private office (${desks} desks): available as Full Office ($${price}), 4-Person Team Plan ($780), or individual Dedicated Desk ($200).`;
      }
      if (uid === 'oficina-privada-2' || uid === 'oficina-5') {
        return 'Spacious exclusive private office with Mon–Sat access, 50 prints, 10h meeting room credits, and branding.';
      }
      if (uid === 'oficina-1') {
        return 'Flagship corporate private office with Mon–Sat access, 50 prints, 10h meeting room credits, and branding.';
      }
      if (uid === 'oficina-privada-1' || uid === 'oficina-4' || uid === 'oficina-hong-kong') {
        return 'Turnkey exclusive private office with Mon–Sat access, 50 prints, 10h meeting room credits, and branding.';
      }
    }
    return translateDbText(raw);
  }

  function translatePlanDescription(plan) {
    if (!plan) return '';
    const raw = String(plan.descripcion || plan.description || '').trim();
    if (!isEn()) return raw;

    const pid = String(plan.id || '').trim().toLowerCase();
    const byId = {
      daypass: 'Single-day flexible access to the Social Area with unlimited Wi-Fi, hydration, and a private phone booth (0h meeting rooms).',
      'freelancer-flex': '12 days/month in the Social Area, unlimited Wi-Fi & hydration, 1h meeting room/mo (Beijing/London), private phone booth, and biometric access.',
      'freelancer-pro': 'Mon–Sat access in the Social Area, unlimited Wi-Fi & hydration, 4h meeting room/mo (Beijing/London), 20 prints/mo, private phone booth, and biometric access.',
      'espacio-compartido-fijo': '$180 per desk/month + VAT. Mon–Sat access to a dedicated desk in the Shared Zone, unlimited Wi-Fi & hydration, 4h meeting room/mo (Beijing/London), and biometric entry.',
      'escritorio-fijo-oficina-privada': '$200 per desk/month + VAT. Valid for Offices 10 and 11. Mon–Sat access, unlimited Wi-Fi & hydration, 30 prints/mo, 8h meeting room/mo, and biometric entry.',
      'oficinas-privadas': 'From $550/mo + VAT depending on office. Mon–Sat access, unlimited Wi-Fi & hydration, 50 prints/mo, 10h meeting room/mo (Beijing/London), biometric entry, and company branding.',
      'equipo-metrohub-4': 'Valid for Offices 10 and 11 (reserves all 4 desks). Mon–Sat access for 4 people, 7h meeting room/mo, brand signage, priority booking, Wi-Fi, hydration, and biometric entry.',
      'equipo-metrohub-6': 'Shared dedicated desks in the Shared Zone (up to 6 people, Mon–Sat), 9h meeting room/mo, brand signage, priority booking, Wi-Fi, hydration, and biometric entry.'
    };
    if (byId[pid] && (!raw || /[áéíóúñ]|Acceso|Escritorio|Válido|Desde|\bmes\b/i.test(raw))) {
      return byId[pid];
    }
    const translated = translateDbText(raw);
    if (translated !== raw) return translated;
    const parts = [plan.frecuencia, plan.espacio, plan.horas_sala].filter(Boolean).map(translateAmenity);
    return parts.length ? `${parts.join('. ')}.` : raw;
  }

  function translatePlanBenefit(text) {
    return translateAmenity(text);
  }

  function translateGalleryCaption(item) {
    if (!item || typeof item !== 'object') return item;
    if (!isEn()) return item;
    const navId = item.navId || item.bookingSpaceId || '';
    const desc = item.spaceObj
      ? translateSpaceDescription(item.spaceObj, item.description)
      : (item.unitObj
        ? translateUnitDescription(item.unitObj)
        : (navId && resolveCanonicalSpaceKey(navId)
          ? translateSpaceDescription({ id: navId, descripcion: item.description }, item.description)
          : translateDbText(item.description || '')));
    return Object.assign({}, item, {
      title: item.title ? translatePlanName(translateSpaceName(item.title, navId)) : '',
      spaceName: item.spaceName ? translatePlanName(translateSpaceName(item.spaceName, navId)) : '',
      description: desc,
      capacity: item.capacity ? translateDbText(item.capacity) : '',
      categoryLabel: item.categoryLabel ? translateCategory(item.categoryLabel) : (item.category ? translateCategory(item.category) : '')
    });
  }

  // Inicializar traducciones estáticas apenas el DOM esté listo
  function initStaticI18n() {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = currentLang;
    updateDocumentMeta();
    applyStaticTranslations(document);
    syncLangSwitchers(document);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initStaticI18n);
    } else {
      initStaticI18n();
    }
  }

  const api = {
    STORAGE_KEY,
    t,
    getLang,
    isEn,
    setLang,
    getLocaleTag,
    formatDateLocale,
    getMonthName,
    getWeekdayLabels,
    applyStaticTranslations,
    syncLangSwitchers,
    renderLangSwitcherHtml,
    translateSpaceName,
    translateSpaceDescription,
    translateSpaceSubtitle,
    translateUnitDescription,
    translatePlanName,
    translatePlanDescription,
    translatePlanBenefit,
    translateAmenity,
    translateCategory,
    translateStatus,
    translateDbText,
    translateGalleryCaption
  };

  window.METROHUB_I18N = api;
  window.mhI18n = api;
  window.setLang = setLang;
})(window);
