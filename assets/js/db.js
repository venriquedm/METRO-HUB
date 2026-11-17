/**
 * METRO-HUB - Base de Datos Real y Motor de Lógica de Negocio
 * Arquitectura desacoplada: compatible con Supabase (PostgreSQL) y persistencia reactiva local.
 * Inicia con CERO reservas y CERO clientes de prueba.
 */

(function(window) {
  'use strict';

  // Configuración oficial y catálogo real (Seed Data de la base de datos)
  const SEED_DATA = {
    settings: {
      iva_alicuota: 16.00,        // Editable por el administrador (inicial 16%)
      igtf_activo: false,         // Apagado por defecto
      igtf_porcentaje: 3.00,      // 3% si se activa
      horas_bloqueo_temporal: 24, // [CONFIRMAR: X horas]
      admin_notification_email: 'info@metrohubs.net'
    },

    businessHours: [
      { day: 1, name: 'Lunes', open: 8, close: 21 },
      { day: 2, name: 'Martes', open: 8, close: 21 },
      { day: 3, name: 'Miércoles', open: 8, close: 21 },
      { day: 4, name: 'Jueves', open: 8, close: 21 },
      { day: 5, name: 'Viernes', open: 8, close: 21 },
      { day: 6, name: 'Sábado', open: 9, close: 20 },
      { day: 0, name: 'Domingo', open: 9, close: 20 }
    ],

    holidays: [
      '2026-01-01', '2026-04-19', '2026-05-01', '2026-06-24', 
      '2026-07-05', '2026-07-24', '2026-10-12', '2026-12-25'
    ],

    spaces: [
      {
        id: 'beijing',
        nombre: 'Sala Beijing',
        slug: 'sala-beijing',
        tipo: 'sala',
        cap_maxima: 6,
        cap_mesa: 6,
        cap_sillas: 6,
        descripcion: 'Espacio insonorizado y exclusivo para juntas ejecutivas ágiles, entrevistas, asesorías y reuniones de hasta 6 personas.',
        incluye: [
          'Agua y café gourmet ilimitados',
          'Wi-Fi corporativo de 500 Mbps',
          'Pantalla Smart TV / Video Beam',
          'Pizarrón acrílico y marcadores',
          'Mesa ejecutiva y sillas ergonómicas',
          'Aire acondicionado central'
        ],
        fotos: ['assets/img/sala-reuniones.jpg'],
        activo: true
      },
      {
        id: 'londres',
        nombre: 'Sala Londres',
        slug: 'sala-londres',
        tipo: 'sala',
        cap_maxima: 15,
        cap_mesa: 12,
        cap_sillas: 15,
        descripcion: 'Sala ejecutiva de formato medio con mesa central en madera noble, pantalla 4K y climatización independiente para presentaciones de impacto.',
        incluye: [
          'Agua y café gourmet ilimitados',
          'Wi-Fi corporativo de 500 Mbps',
          'Pantalla 4K / Video Beam HD',
          'Pizarrón de vidrio templado',
          'Mesa de conferencias y sillas ergonómicas',
          'Tomas eléctricas y de red integradas'
        ],
        fotos: ['assets/img/sala-reuniones.jpg'],
        activo: true
      },
      {
        id: 'tokio',
        nombre: 'Sala Tokio',
        slug: 'sala-tokio',
        tipo: 'sala',
        cap_maxima: 15,
        cap_mesa: 12,
        cap_sillas: 15,
        descripcion: 'Diseñada para juntas de equipo, presentaciones a clientes y talleres dinámicos con sistema de audio y cámara para reuniones híbridas.',
        incluye: [
          'Agua y café gourmet ilimitados',
          'Wi-Fi corporativo de 500 Mbps',
          'Sistema de videoconferencia 4K',
          'Pizarrón acrílico doble',
          'Mesa ejecutiva y sillas confortables',
          'Aire acondicionado central'
        ],
        fotos: ['assets/img/sala-reuniones.jpg'],
        activo: true
      },
      {
        id: 'berlin',
        nombre: 'Sala Berlín',
        slug: 'sala-berlin',
        tipo: 'sala',
        cap_maxima: 15,
        cap_mesa: 12,
        cap_sillas: 15,
        descripcion: 'Amplitud, acústica impecable y mobiliario reconfigurable para capacitaciones, workshops y sesiones estratégicas de hasta 15 participantes.',
        incluye: [
          'Agua y café gourmet ilimitados',
          'Wi-Fi corporativo de 500 Mbps',
          'Video Beam de alta luminosidad',
          'Pizarrón de vidrio templado',
          'Mesa modular y sillas ergonómicas',
          'Soporte técnico al inicio'
        ],
        fotos: ['assets/img/sala-reuniones.jpg'],
        activo: true
      },
      {
        id: 'area-social',
        nombre: 'Área Social',
        slug: 'area-social',
        tipo: 'social',
        cap_maxima: 25,
        cap_mesa: 16,
        cap_sillas: 25,
        descripcion: 'Nuestra icónica zona sobre césped sintético verde con bancos vinotinto corridos, mesas y sillas rojas de diseño. Perfecta para meetups, after-offices y dinámicas.',
        incluye: [
          'Barra de café gourmet y refrigerios cercana',
          'Césped sintético y sofás vinotinto exclusivos',
          'Mesas de interacción y sillas de diseño',
          'Iluminación cálida y sonido ambiental',
          'Wi-Fi corporativo simétrico',
          'Aire acondicionado central'
        ],
        fotos: ['assets/img/coworking-turf-red-chairs.jpg'],
        activo: true
      },
      {
        id: 'gran-salon',
        nombre: 'Gran Salón de Conferencias',
        slug: 'gran-salon',
        tipo: 'conferencia',
        cap_maxima: 190,
        cap_mesa: null,
        cap_sillas: 190,
        descripcion: 'El espacio más imponente de Las Mercedes para conferencias masivas, asambleas, lanzamientos de producto y foros empresariales hasta 190 personas.',
        incluye: [
          'Escenario, podio y atril institucional',
          'Sistema de sonido profesional para eventos',
          'Doble proyección sincronizada',
          'Climatización industrial',
          'Área anexa para acreditación y coffee break',
          'Operadores técnicos dedicados en sitio'
        ],
        fotos: ['assets/img/area-social-open.jpg'],
        activo: true
      }
    ],

    // Planes para membresías y Hot Desking
    plans: [
      {
        id: 'daypass',
        nombre: 'Day Pass (Escritorio flexible)',
        tipo: 'day',
        precio: 10.00,
        precio_periodo: 'por día',
        badge: 'De tu trabajo a todas partes',
        descripcion: 'Acceso flexible por jornada de 8:00 am a 9:00 pm con todo incluido sin ataduras.',
        beneficios: [
          'Wi-Fi ilimitado de 500 Mbps',
          'Acceso a cabinas telefónicas privadas',
          'Café gourmet e hidratación ilimitados',
          '5 impresiones incluidas'
        ],
        activo: true
      },
      {
        id: 'plan10',
        nombre: 'Plan de 10 Días',
        tipo: 'day',
        precio: 80.00,
        precio_periodo: 'paquete',
        badge: 'Ahorro flexible',
        descripcion: '10 accesos diarios válidos durante 60 días hábiles con total libertad de horario.',
        beneficios: [
          '10 pases independientes',
          'Wi-Fi ilimitado de alta velocidad',
          'Cabinas telefónicas acústicas',
          'Café e hidratación ilimitados',
          '10 impresiones incluidas'
        ],
        activo: true
      },
      {
        id: 'compartido',
        nombre: 'Espacio Compartido',
        tipo: 'month',
        precio: 180.00,
        precio_periodo: 'por mes',
        badge: 'Comunidad',
        descripcion: 'Puesto flexible garantizado todo el mes en áreas colaborativas abiertas.',
        beneficios: [
          'Acceso continuo 8:00 am – 9:00 pm',
          'Café gourmet e hidratación ilimitados',
          '15 impresiones al mes',
          '1 h semanal en salas de reunión'
        ],
        activo: true
      },
      {
        id: 'fijo',
        nombre: 'Escritorio Fijo Dedicado',
        tipo: 'month',
        precio: 200.00,
        precio_periodo: 'por mes',
        badge: 'El más completo',
        descripcion: 'Tu propia estación exclusiva con gavetero con llave, silla ejecutiva y horas de sala.',
        beneficios: [
          'Puesto personal exclusivo con llave',
          'Café e hidratación premium ilimitados',
          '30 impresiones al mes',
          '2 h semanales en sala multiusos',
          '2 cupones para invitados al mes'
        ],
        activo: true
      },
      {
        id: 'oficina',
        nombre: 'Oficinas Privadas Corporativas',
        tipo: 'month',
        precio: null,
        precio_periodo: 'a consultar',
        badge: 'Corporativo',
        descripcion: 'Módulos cerrados de 2 a 12 puestos con cerradura inteligente y presencia institucional.',
        beneficios: [
          'Acceso extendido 7:30 am – 9:00 pm',
          '30 impresiones al mes por puesto',
          '8 h mensuales en salas de reunión',
          'Domicilio fiscal y comercial incluido'
        ],
        activo: true
      }
    ],

    // Tarifas reales oficiales por sala (Sección 4 de la Consigna)
    pricingRules: [
      // Beijing: Lun-Vie 1h=$15, desde 2h=$10; Sab 1h=$20, desde 2h=$18
      { space_id: 'beijing', tipo_dia: 'lun_vie', tarifa_1h: 15.00, horas_umbral: 2, tarifa_desde_umbral: 10.00, tarifa_plana: null, requiere_asesor: false },
      { space_id: 'beijing', tipo_dia: 'sabado', tarifa_1h: 20.00, horas_umbral: 2, tarifa_desde_umbral: 18.00, tarifa_plana: null, requiere_asesor: false },
      { space_id: 'beijing', tipo_dia: 'domingo_feriado', tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null, requiere_asesor: true },

      // Londres: Lun-Vie 1h=$35, desde 2h=$30, Plana=$250; Sab 1h=$41, desde 2h=$38, Plana=$300
      { space_id: 'londres', tipo_dia: 'lun_vie', tarifa_1h: 35.00, horas_umbral: 2, tarifa_desde_umbral: 30.00, tarifa_plana: 250.00, requiere_asesor: false },
      { space_id: 'londres', tipo_dia: 'sabado', tarifa_1h: 41.00, horas_umbral: 2, tarifa_desde_umbral: 38.00, tarifa_plana: 300.00, requiere_asesor: false },
      { space_id: 'londres', tipo_dia: 'domingo_feriado', tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null, requiere_asesor: true },

      // Tokio: Lun-Vie 1h=$35, desde 2h=$30, Plana=$250; Sab 1h=$41, desde 2h=$38, Plana=$300
      { space_id: 'tokio', tipo_dia: 'lun_vie', tarifa_1h: 35.00, horas_umbral: 2, tarifa_desde_umbral: 30.00, tarifa_plana: 250.00, requiere_asesor: false },
      { space_id: 'tokio', tipo_dia: 'sabado', tarifa_1h: 41.00, horas_umbral: 2, tarifa_desde_umbral: 38.00, tarifa_plana: 300.00, requiere_asesor: false },
      { space_id: 'tokio', tipo_dia: 'domingo_feriado', tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null, requiere_asesor: true },

      // Berlín: Lun-Vie 1h=$35, desde 2h=$30, Plana=$250; Sab 1h=$41, desde 2h=$38, Plana=$300
      { space_id: 'berlin', tipo_dia: 'lun_vie', tarifa_1h: 35.00, horas_umbral: 2, tarifa_desde_umbral: 30.00, tarifa_plana: 250.00, requiere_asesor: false },
      { space_id: 'berlin', tipo_dia: 'sabado', tarifa_1h: 41.00, horas_umbral: 2, tarifa_desde_umbral: 38.00, tarifa_plana: 300.00, requiere_asesor: false },
      { space_id: 'berlin', tipo_dia: 'domingo_feriado', tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null, requiere_asesor: true },

      // Área Social: Lun-Vie 1h=$55, desde 3h=$40; Sab 1h=$65, desde 3h=$55
      { space_id: 'area-social', tipo_dia: 'lun_vie', tarifa_1h: 55.00, horas_umbral: 3, tarifa_desde_umbral: 40.00, tarifa_plana: null, requiere_asesor: false },
      { space_id: 'area-social', tipo_dia: 'sabado', tarifa_1h: 65.00, horas_umbral: 3, tarifa_desde_umbral: 55.00, tarifa_plana: null, requiere_asesor: false },
      { space_id: 'area-social', tipo_dia: 'domingo_feriado', tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null, requiere_asesor: true },

      // Gran Salón: Tarifa a confirmar con asesor
      { space_id: 'gran-salon', tipo_dia: 'lun_vie', tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null, requiere_asesor: true },
      { space_id: 'gran-salon', tipo_dia: 'sabado', tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null, requiere_asesor: true },
      { space_id: 'gran-salon', tipo_dia: 'domingo_feriado', tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null, requiere_asesor: true }
    ]
  };

  // Motor de almacenamiento en LocalStorage (simula Supabase local con CERO reservas iniciales)
  class MetroHubDB {
    constructor() {
      this.STORAGE_KEY_RES = 'metrohub_real_reservations_v2';
      this.STORAGE_KEY_BLOCKED = 'metrohub_real_blocked_slots_v2';
      this.STORAGE_KEY_AUDIT = 'metrohub_real_audit_log_v2';
      this.STORAGE_KEY_SETTINGS = 'metrohub_real_settings_v2';
      this.STORAGE_KEY_SPACES = 'metrohub_real_spaces_v2';
      this.STORAGE_KEY_RULES = 'metrohub_real_pricing_rules_v2';

      this.init();
    }

    init() {
      // 1. Configuración de settings
      if (!localStorage.getItem(this.STORAGE_KEY_SETTINGS)) {
        localStorage.setItem(this.STORAGE_KEY_SETTINGS, JSON.stringify(SEED_DATA.settings));
      }
      // 2. Espacios
      if (!localStorage.getItem(this.STORAGE_KEY_SPACES)) {
        localStorage.setItem(this.STORAGE_KEY_SPACES, JSON.stringify(SEED_DATA.spaces));
      }
      // 3. Reglas de tarifas
      if (!localStorage.getItem(this.STORAGE_KEY_RULES)) {
        localStorage.setItem(this.STORAGE_KEY_RULES, JSON.stringify(SEED_DATA.pricingRules));
      }
      // 4. Reservas: INICIA ESTRICTAMENTE CON CERO RESERVAS
      if (!localStorage.getItem(this.STORAGE_KEY_RES)) {
        localStorage.setItem(this.STORAGE_KEY_RES, JSON.stringify([]));
      }
      // 5. Horas bloqueadas manualmente (inicia vacío)
      if (!localStorage.getItem(this.STORAGE_KEY_BLOCKED)) {
        localStorage.setItem(this.STORAGE_KEY_BLOCKED, JSON.stringify([]));
      }
      // 6. Bitácora de auditoría
      if (!localStorage.getItem(this.STORAGE_KEY_AUDIT)) {
        localStorage.setItem(this.STORAGE_KEY_AUDIT, JSON.stringify([
          {
            id: 'log-001',
            tabla: 'system',
            registro_id: 'init',
            accion: 'INSERT',
            realizado_por: 'Sistema METRO-HUB',
            detalles: { mensaje: 'Base de datos inicializada sin datos de ejemplo.' },
            creado_en: new Date().toISOString()
          }
        ]));
      }
    }

    // --- ACCESO A CONFIGURACIÓN Y CATÁLOGOS ---
    getSettings() {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY_SETTINGS)) || SEED_DATA.settings;
    }

    updateSettings(newSettings, user = 'admin') {
      const current = this.getSettings();
      const updated = { ...current, ...newSettings };
      localStorage.setItem(this.STORAGE_KEY_SETTINGS, JSON.stringify(updated));
      this.logAudit('settings', 'global', 'SETTING_CHANGE', user, { prev: current, next: updated });
      return updated;
    }

    getSpaces(activeOnly = true) {
      const list = JSON.parse(localStorage.getItem(this.STORAGE_KEY_SPACES)) || SEED_DATA.spaces;
      return activeOnly ? list.filter(s => s.activo) : list;
    }

    getSpace(spaceId) {
      return this.getSpaces(false).find(s => s.id === spaceId);
    }

    updateSpace(spaceId, updates, user = 'admin') {
      const spaces = this.getSpaces(false);
      const idx = spaces.findIndex(s => s.id === spaceId);
      if (idx >= 0) {
        spaces[idx] = { ...spaces[idx], ...updates };
        localStorage.setItem(this.STORAGE_KEY_SPACES, JSON.stringify(spaces));
        this.logAudit('spaces', spaceId, 'UPDATE', user, updates);
        return spaces[idx];
      }
      return null;
    }

    getPlans(activeOnly = true) {
      return activeOnly ? SEED_DATA.plans.filter(p => p.activo) : SEED_DATA.plans;
    }

    getPlan(planId) {
      return SEED_DATA.plans.find(p => p.id === planId);
    }

    getPricingRules() {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY_RULES)) || SEED_DATA.pricingRules;
    }

    updatePricingRule(spaceId, tipoDia, updates, user = 'admin') {
      const rules = this.getPricingRules();
      const idx = rules.findIndex(r => r.space_id === spaceId && r.tipo_dia === tipoDia);
      if (idx >= 0) {
        rules[idx] = { ...rules[idx], ...updates };
        localStorage.setItem(this.STORAGE_KEY_RULES, JSON.stringify(rules));
        this.logAudit('pricing_rules', `${spaceId}-${tipoDia}`, 'UPDATE', user, updates);
        return rules[idx];
      }
      return null;
    }

    getHolidays() {
      return SEED_DATA.holidays;
    }

    // --- DETERMINAR TIPO DE DÍA (America/Caracas) ---
    getTipoDia(dateStr) {
      if (SEED_DATA.holidays.includes(dateStr)) {
        return 'domingo_feriado';
      }
      const parts = dateStr.split('-');
      const dt = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      const dow = dt.getDay(); // 0 = Domingo, 6 = Sábado
      if (dow === 0) return 'domingo_feriado';
      if (dow === 6) return 'sabado';
      return 'lun_vie';
    }

    // --- REGLA Y MOTOR MATEMÁTICO DE CÁLCULO DE COTIZACIÓN (Sección 4) ---
    /**
     * Calcula la cotización exacta evaluando día por día.
     * @param {string} spaceId - ID del espacio ('beijing', 'londres', etc.)
     * @param {Object} daysMap - Mapa { 'YYYY-MM-DD': [hora1, hora2, ...] }
     */
    calculateReservationQuote(spaceId, daysMap) {
      const space = this.getSpace(spaceId);
      const settings = this.getSettings();
      const rules = this.getPricingRules();

      if (!space) {
        return { error: 'Espacio no encontrado' };
      }

      // Caso Gran Salón de Conferencias o espacio especial: siempre a confirmar
      if (space.id === 'gran-salon' || space.tipo === 'conferencia') {
        return {
          spaceName: space.nombre,
          requiresAdvisor: true,
          advisorReason: 'Tarifa del Gran Salón a confirmar con un asesor según requerimientos técnicos.',
          subtotal: 0,
          ivaAlicuota: settings.iva_alicuota,
          ivaMonto: 0,
          igtfActivo: settings.igtf_activo,
          igtfPorcentaje: settings.igtf_porcentaje,
          igtfMonto: 0,
          total: 0,
          daysBreakdown: []
        };
      }

      let subtotalGeneral = 0;
      let totalHoursAllDays = 0;
      let requiresAdvisor = false;
      let advisorReasons = [];
      const daysBreakdown = [];

      for (const [dateStr, hours] of Object.entries(daysMap)) {
        if (!hours || hours.length === 0) continue;

        const hoursCount = hours.length;
        totalHoursAllDays += hoursCount;
        const tipoDia = this.getTipoDia(dateStr);

        // Domingos y feriados: a confirmar con asesor según consigna
        if (tipoDia === 'domingo_feriado') {
          requiresAdvisor = true;
          advisorReasons.push(`Fecha ${dateStr}: domingos y feriados requieren confirmación de tarifa.`);
          daysBreakdown.push({
            date: dateStr,
            tipoDia: 'domingo_feriado',
            hoursCount,
            hours,
            requiresAdvisor: true,
            note: 'Tarifa a confirmar con un asesor'
          });
          continue;
        }

        const rule = rules.find(r => r.space_id === spaceId && r.tipo_dia === tipoDia);
        if (!rule || rule.tarifa_1h === null || rule.requiere_asesor) {
          requiresAdvisor = true;
          advisorReasons.push(`No hay tarifa estándar configurada para ${tipoDia}.`);
          continue;
        }

        // 1. Evaluar si alcanza el umbral de oferta "desde N horas"
        let ratePerHour = rule.tarifa_1h;
        let offerApplied = null;
        let offerSavings = 0;
        const standardCost = hoursCount * rule.tarifa_1h;

        if (rule.horas_umbral && hoursCount >= rule.horas_umbral && rule.tarifa_desde_umbral) {
          ratePerHour = rule.tarifa_desde_umbral;
          const offerCost = hoursCount * rule.tarifa_desde_umbral;
          offerSavings = standardCost - offerCost;
          offerApplied = {
            threshold: rule.horas_umbral,
            reducedRate: rule.tarifa_desde_umbral,
            savings: offerSavings,
            label: `Con ${rule.horas_umbral} h o más, la hora baja a $${rule.tarifa_desde_umbral} (Ahorras $${offerSavings.toFixed(2)})`
          };
        }

        let dayCost = hoursCount * ratePerHour;
        let flatRateApplied = false;
        let flatRateSavings = 0;

        // 2. Evaluar Tarifa Plana como tope máximo por día
        if (rule.tarifa_plana && dayCost > rule.tarifa_plana) {
          flatRateSavings = dayCost - rule.tarifa_plana;
          dayCost = rule.tarifa_plana;
          flatRateApplied = true;
        }

        const totalDaySavings = offerSavings + flatRateSavings;
        subtotalGeneral += dayCost;

        daysBreakdown.push({
          date: dateStr,
          tipoDia,
          hoursCount,
          hours,
          ratePerHour,
          standardCost,
          daySubtotal: dayCost,
          offerApplied,
          flatRateApplied,
          flatRateMax: rule.tarifa_plana,
          flatRateSavings,
          totalDaySavings
        });
      }

      // Si cualquiera de los días requiere confirmación o no se calcularon horas
      if (requiresAdvisor) {
        return {
          spaceName: space.nombre,
          requiresAdvisor: true,
          advisorReason: advisorReasons.join(' '),
          subtotal: 0,
          ivaAlicuota: settings.iva_alicuota,
          ivaMonto: 0,
          igtfActivo: settings.igtf_activo,
          igtfPorcentaje: settings.igtf_porcentaje,
          igtfMonto: 0,
          total: 0,
          totalHours: totalHoursAllDays,
          daysBreakdown
        };
      }

      // Cálculo de IVA (16% editable en settings)
      const subtotalFixed = Math.round(subtotalGeneral * 100) / 100;
      const ivaAlicuota = settings.iva_alicuota;
      const ivaMonto = Math.round((subtotalFixed * (ivaAlicuota / 100)) * 100) / 100;

      // Cálculo de IGTF (opcional e informativo)
      let igtfMonto = 0;
      if (settings.igtf_activo) {
        igtfMonto = Math.round(((subtotalFixed + ivaMonto) * (settings.igtf_porcentaje / 100)) * 100) / 100;
      }

      const totalFixed = Math.round((subtotalFixed + ivaMonto + igtfMonto) * 100) / 100;

      return {
        spaceName: space.nombre,
        requiresAdvisor: false,
        subtotal: subtotalFixed,
        ivaAlicuota,
        ivaMonto,
        igtfActivo: settings.igtf_activo,
        igtfPorcentaje: settings.igtf_porcentaje,
        igtfMonto,
        total: totalFixed,
        totalHours: totalHoursAllDays,
        daysBreakdown
      };
    }

    // --- CONSULTA PÚBLICA SEGURA: HORAS OCUPADAS ---
    /**
     * Devuelve solo los bloques ocupados/bloqueados para la sala y fecha, sin datos de clientes.
     */
    getOccupiedSlots(spaceId, dateStr) {
      const reservations = this.getAllReservations();
      const blocked = this.getBlockedSlots();
      const occupiedHours = new Set();

      // 1. Horas ocupadas por reservas activas (pendientes y confirmadas)
      reservations.forEach(r => {
        if (r.space_id === spaceId && (r.estado === 'pendiente' || r.estado === 'confirmada')) {
          if (r.daysMap && r.daysMap[dateStr]) {
            r.daysMap[dateStr].forEach(h => occupiedHours.add(h));
          }
        }
      });

      // 2. Horas bloqueadas manualmente (mantenimiento / WhatsApp)
      blocked.forEach(b => {
        if (b.space_id === spaceId && b.date === dateStr) {
          b.hours.forEach(h => occupiedHours.add(h));
        }
      });

      return Array.from(occupiedHours).sort((a, b) => a - b);
    }

    // --- GESTIÓN DE PRE-RESERVAS ---
    getAllReservations() {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY_RES)) || [];
    }

    getNextReservationCode() {
      const res = this.getAllReservations();
      let maxNum = 0;
      res.forEach(r => {
        const match = r.codigo && r.codigo.match(/MH-(\d+)/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNum) maxNum = num;
        }
      });
      const next = maxNum + 1;
      return `MH-${String(next).padStart(4, '0')}`;
    }

    createPreReservation(bookingData) {
      const reservations = this.getAllReservations();
      const code = this.getNextReservationCode();

      // Recalcular precio en servidor/DB para evitar manipulación del cliente
      let quote;
      if (bookingData.tipo === 'hour') {
        quote = this.calculateReservationQuote(bookingData.space_id, bookingData.daysMap);
      } else {
        // Planes diarios o mensuales
        const plan = this.getPlan(bookingData.plan_id);
        const subtotal = plan ? (plan.precio || 0) : 0;
        const iva = Math.round(subtotal * (this.getSettings().iva_alicuota / 100) * 100) / 100;
        quote = {
          spaceName: plan ? plan.nombre : 'Plan Coworking',
          requiresAdvisor: !plan || plan.precio === null,
          subtotal,
          ivaAlicuota: this.getSettings().iva_alicuota,
          ivaMonto: iva,
          igtfActivo: false,
          total: subtotal + iva,
          daysBreakdown: []
        };
      }

      // Validar prevención de doble reserva
      if (bookingData.tipo === 'hour') {
        for (const [d, hours] of Object.entries(bookingData.daysMap)) {
          const currentlyOccupied = this.getOccupiedSlots(bookingData.space_id, d);
          for (const h of hours) {
            if (currentlyOccupied.includes(h)) {
              return { error: `La hora ${h}:00 en la fecha ${d} ya ha sido reservada por otro usuario. Por favor selecciona otro horario.` };
            }
          }
        }
      }

      const newReservation = {
        id: 'res-' + Date.now(),
        codigo: code,
        space_id: bookingData.space_id || null,
        space_name: quote.spaceName,
        plan_id: bookingData.plan_id || null,
        tipo: bookingData.tipo, // 'hour', 'day', 'month'
        daysMap: bookingData.daysMap || {},
        fecha_primera: Object.keys(bookingData.daysMap || {})[0] || new Date().toISOString().split('T')[0],
        horas_total: quote.totalHours || 1,
        personas: bookingData.personas,
        estado: 'pendiente', // pendiente, confirmada, cancelada, rechazada
        
        // Cotización
        subtotal: quote.subtotal,
        alicuota_iva: quote.ivaAlicuota,
        monto_iva: quote.ivaMonto,
        igtf_activo: quote.igtfActivo,
        monto_igtf: quote.igtfMonto,
        total: quote.total,
        requiere_asesor: quote.requiresAdvisor,
        desglose: quote.daysBreakdown,

        // Datos del cliente invitado
        cliente_nombre: bookingData.cliente_nombre.trim(),
        cliente_email: bookingData.cliente_email.trim().toLowerCase(),
        cliente_telefono: bookingData.cliente_telefono.trim(),
        cliente_cedula: bookingData.cliente_cedula.trim(),
        cliente_tipo: bookingData.cliente_tipo || 'individual',
        empresa_nombre: bookingData.empresa_nombre ? bookingData.empresa_nombre.trim() : null,
        empresa_rif: bookingData.empresa_rif ? bookingData.empresa_rif.trim() : null,
        comentarios: bookingData.comentarios ? bookingData.comentarios.trim() : '',

        // Términos
        terminos_version: '1.0',
        terminos_aceptados_en: new Date().toISOString(),

        // Auditoría
        notas_internas: '',
        creada_en: new Date().toISOString(),
        confirmada_por: null,
        confirmada_en: null
      };

      reservations.unshift(newReservation);
      localStorage.setItem(this.STORAGE_KEY_RES, JSON.stringify(reservations));

      this.logAudit('reservations', newReservation.codigo, 'INSERT', 'Cliente (Invitado)', {
        cliente: newReservation.cliente_nombre,
        total: newReservation.total
      });

      return { success: true, reservation: newReservation };
    }

    // Consulta de pre-reserva de invitado (Código + Correo)
    lookupReservation(codigo, email) {
      const cleanCode = (codigo || '').trim().toUpperCase();
      const cleanEmail = (email || '').trim().toLowerCase();

      const reservations = this.getAllReservations();
      return reservations.find(r => 
        r.codigo.toUpperCase() === cleanCode && 
        r.cliente_email.toLowerCase() === cleanEmail
      ) || null;
    }

    // --- ADMINISTRACIÓN: BLOQUEO DE HORAS Y AUDITORÍA ---
    getBlockedSlots() {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY_BLOCKED)) || [];
    }

    addBlockedSlot(spaceId, dateStr, hours, motivo, user = 'admin') {
      const blocked = this.getBlockedSlots();
      const newSlot = {
        id: 'block-' + Date.now(),
        space_id: spaceId,
        date: dateStr,
        hours: hours,
        motivo: motivo.trim(),
        creado_por: user,
        creado_en: new Date().toISOString()
      };
      blocked.push(newSlot);
      localStorage.setItem(this.STORAGE_KEY_BLOCKED, JSON.stringify(blocked));
      this.logAudit('blocked_slots', newSlot.id, 'BLOCK_SLOT', user, newSlot);
      return newSlot;
    }

    removeBlockedSlot(slotId, user = 'admin') {
      const blocked = this.getBlockedSlots();
      const filtered = blocked.filter(b => b.id !== slotId);
      localStorage.setItem(this.STORAGE_KEY_BLOCKED, JSON.stringify(filtered));
      this.logAudit('blocked_slots', slotId, 'DELETE', user, { slotId });
      return true;
    }

    updateReservationStatus(codigo, nuevoEstado, notaInterna = '', user = 'admin') {
      const reservations = this.getAllReservations();
      const res = reservations.find(r => r.codigo === codigo);
      if (!res) return { error: 'Reserva no encontrada' };

      const prevEstado = res.estado;
      res.estado = nuevoEstado;
      if (notaInterna) {
        res.notas_internas = (res.notas_internas ? res.notas_internas + '\n' : '') + 
          `[${new Date().toLocaleDateString('es-VE')} ${user}]: ${notaInterna}`;
      }

      if (nuevoEstado === 'confirmada') {
        res.confirmada_por = user;
        res.confirmada_en = new Date().toISOString();
      }

      localStorage.setItem(this.STORAGE_KEY_RES, JSON.stringify(reservations));
      this.logAudit('reservations', res.codigo, 'STATUS_CHANGE', user, {
        anterior: prevEstado,
        nuevo: nuevoEstado,
        nota: notaInterna
      });

      return { success: true, reservation: res };
    }

    getAuditLog() {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY_AUDIT)) || [];
    }

    logAudit(tabla, registro_id, accion, realizado_por, detalles) {
      const logs = this.getAuditLog();
      logs.unshift({
        id: 'log-' + Date.now(),
        tabla,
        registro_id,
        accion,
        realizado_por,
        detalles,
        creado_en: new Date().toISOString()
      });
      // Mantener máx 200 logs
      if (logs.length > 200) logs.pop();
      localStorage.setItem(this.STORAGE_KEY_AUDIT, JSON.stringify(logs));
    }

    // Exportar reservas a CSV (subtotal, IVA y total por separado)
    exportReservationsToCSV() {
      const list = this.getAllReservations();
      if (list.length === 0) return null;

      const headers = [
        'Codigo', 'Estado', 'Espacio', 'Personas', 'Fecha', 'Horas',
        'Subtotal_USD', 'IVA_Alicuota', 'IVA_USD', 'IGTF_USD', 'Total_USD',
        'Cliente_Nombre', 'Cliente_Email', 'Cliente_Telefono', 'Cliente_Cedula',
        'Empresa', 'RIF', 'Creada_En', 'Confirmada_Por'
      ];

      const rows = list.map(r => [
        r.codigo,
        r.estado,
        `"${r.space_name.replace(/"/g, '""')}"`,
        r.personas,
        r.fecha_primera,
        r.horas_total,
        r.subtotal.toFixed(2),
        r.alicuota_iva.toFixed(2),
        r.monto_iva.toFixed(2),
        r.monto_igtf.toFixed(2),
        r.total.toFixed(2),
        `"${r.cliente_nombre.replace(/"/g, '""')}"`,
        r.cliente_email,
        r.cliente_telefono,
        r.cliente_cedula,
        `"${(r.empresa_nombre || '').replace(/"/g, '""')}"`,
        r.empresa_rif || '',
        r.creada_en,
        r.confirmada_por || ''
      ]);

      return [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    }
  }

  // Instanciar globalmente
  window.metroHubDB = new MetroHubDB();

})(window);
