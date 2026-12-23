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
      admin_notification_email: 'info@metrohubs.net',
      eligible_credit_space_ids: ['beijing', 'londres'],
      social_daily_individual_limit: 20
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
        descripcion: 'Puestos flexibles para trabajo o estudio con café e hidratación mediante Day Pass o membresías de Área Social.',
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

      // Gran Salón: Tarifa a confirmar con asesor
      { space_id: 'gran-salon', tipo_dia: 'lun_vie', tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null, requiere_asesor: true },
      { space_id: 'gran-salon', tipo_dia: 'sabado', tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null, requiere_asesor: true },
      { space_id: 'gran-salon', tipo_dia: 'domingo_feriado', tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null, requiere_asesor: true }
    ]
  };

  Object.assign(SEED_DATA, window.METROHUB_MOCK_DATA || {});

  // Motor de almacenamiento en LocalStorage (simula Supabase local con CERO reservas iniciales)
  class MetroHubDB {
    constructor() {
      this.STORAGE_KEY_AUDIT = 'metrohub_real_audit_log_v2';
      this.STORAGE_KEY_SETTINGS = 'metrohub_real_settings_v5';
      this.STORAGE_KEY_SPACES = 'metrohub_real_spaces_v6';
      this.STORAGE_KEY_RULES = 'metrohub_real_pricing_rules_v5';
      this.STORAGE_KEY_PLANS = 'metrohub_real_plans_v4';
      this.STORAGE_KEY_UNITS = 'metrohub_real_physical_units_v3';
      this.STORAGE_KEY_CREDITS = 'metrohub_real_member_credits_v1';
      this.STORAGE_KEY_RESERVATIONS = 'metrohub_real_reservations_v1';
      this.STORAGE_KEY_RES_SEQ = 'metrohub_real_res_seq_v1';
      this.STORAGE_KEY_HOLIDAYS = 'metrohub_real_holidays_v1';
      this.STORAGE_KEY_BUSINESS_HOURS = 'metrohub_real_business_hours_v1';
      this.remoteOccupancy = {};
      this.remoteUnitOccupancy = {};
      this.remoteUnitRanges = {};
      this.inflightOccupancy = {};
      this.inflightUnitOccupancy = {};
      this.inflightUnitRanges = {};
      this.remoteDeskAvailability = {};
      this.inflightDeskAvailability = {};
      this.remoteSocialCalendar = {};
      this.inflightSocialCalendar = {};
      this.supabase = this.createSupabaseClient();

      this.init();
    }

    createSupabaseClient() {
      const config = window.METROHUB_SUPABASE_CONFIG || {};
      const url = String(config.url || '').trim();
      const anonKey = String(config.anonKey || '').trim();
      if (!window.supabase || !url || !anonKey) return null;
      if (url.includes('PEGA_AQUI') || anonKey.includes('PEGA_AQUI')) return null;
      if (!/^https?:\/\/.+/i.test(url)) return null;
      try {
        return window.supabase.createClient(url, anonKey);
      } catch (err) {
        console.error('Error inicializando cliente Supabase:', err);
        return null;
      }
    }

    isSupabaseConfigured() {
      return Boolean(this.supabase);
    }

    requireSupabase() {
      if (!this.supabase) {
        throw new Error('Falta configurar las credenciales de Supabase en assets/js/supabase-config.js.');
      }
      return this.supabase;
    }

    translateError(error) {
      if (!error) return 'Ocurrió un error inesperado. Inténtalo de nuevo.';
      const raw = String(error.message || error.error_description || error.details || error || '').trim();
      const msg = raw.toLowerCase();

      if (msg.includes('supabase-config.js') || msg.includes('no está configurado')) {
        return 'Falta configurar las credenciales de Supabase en assets/js/supabase-config.js (URL y Anon Key).';
      }
      if (msg.includes('invalid login credentials') || msg.includes('invalid_credentials')) {
        return 'Correo o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.';
      }
      if (msg.includes('user already registered') || msg.includes('already registered') || msg.includes('already exists')) {
        return 'Ya existe una cuenta registrada con ese correo electrónico. Inicia sesión.';
      }
      if (msg.includes('email not confirmed')) {
        return 'Tu correo aún no ha sido confirmado. Revisa tu bandeja de entrada o spam.';
      }
      if (msg.includes('password should be at least') || msg.includes('weak_password')) {
        return 'La contraseña debe tener al menos 6 caracteres.';
      }
      if (msg.includes('rate limit') || msg.includes('too many requests')) {
        return 'Demasiados intentos en poco tiempo. Espera un momento antes de volver a intentarlo.';
      }
      if (msg.includes('failed to fetch') || msg.includes('networkerror') || msg.includes('load failed')) {
        return 'No se pudo conectar con Supabase. Verifica tu conexión a internet y las credenciales.';
      }
      if (error.code === '23P01' || error.code === '23505') {
        return 'Ese horario o registro ya está ocupado. Actualiza la disponibilidad y elige otra opción.';
      }
      if (error.code === '42501' || msg.includes('row-level security')) {
        return 'No tienes permisos para realizar esta acción. Inicia sesión con una cuenta autorizada.';
      }
      return raw || 'Ocurrió un error al procesar la solicitud.';
    }

    normalizeProfile(row, user = null) {
      if (!row && !user) return null;
      const meta = (user && user.user_metadata) || {};
      const fullName = (row && row.full_name) || meta.full_name || meta.nombre || '';
      const email = (row && row.email) || (user && user.email) || '';
      const phone = (row && row.phone) || meta.phone || meta.telefono || '';
      const documentId = (row && row.document_id) || meta.document_id || meta.cedula || '';
      const role = (row && row.role) || 'client';
      return {
        id: (row && row.id) || (user && user.id) || '',
        full_name: fullName,
        email,
        phone,
        document_id: documentId,
        role,
        created_at: (row && row.created_at) || null,
        // Aliases para compatibilidad con componentes existentes
        nombre: fullName,
        telefono: phone,
        cedula: documentId,
        rol: role
      };
    }

    async getSession() {
      if (!this.supabase) return null;
      const { data, error } = await this.supabase.auth.getSession();
      if (error) throw new Error(this.translateError(error));
      return data.session;
    }

    onAuthStateChange(callback) {
      if (!this.supabase) return { data: { subscription: { unsubscribe() {} } } };
      return this.supabase.auth.onAuthStateChange((event, session) => {
        if (typeof callback === 'function') callback(event, session);
      });
    }

    async getProfile(userId, fallbackUser = null) {
      const client = this.requireSupabase();
      const { data, error } = await client
        .from('profiles')
        .select('id, full_name, email, phone, document_id, role, created_at')
        .eq('id', userId)
        .maybeSingle();
      if (error) throw new Error(this.translateError(error));
      return this.normalizeProfile(data, fallbackUser);
    }

    async updateProfile(userId, updates) {
      const client = this.requireSupabase();
      const payload = {};
      if (updates.full_name != null) payload.full_name = updates.full_name;
      if (updates.phone != null) payload.phone = updates.phone;
      if (updates.document_id != null) payload.document_id = updates.document_id;
      const { data, error } = await client
        .from('profiles')
        .update(payload)
        .eq('id', userId)
        .select('id, full_name, email, phone, document_id, role, created_at')
        .single();
      if (error) throw new Error(this.translateError(error));
      return this.normalizeProfile(data);
    }

    async signUp({ email, password, full_name, phone, document_id }) {
      const client = this.requireSupabase();
      const { data, error } = await client.auth.signUp({
        email: String(email || '').trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: String(full_name || '').trim(),
            phone: String(phone || '').trim(),
            document_id: String(document_id || '').trim()
          }
        }
      });
      if (error) throw new Error(this.translateError(error));
      const profile = data.session && data.user
        ? await this.getProfile(data.user.id, data.user).catch(() => this.normalizeProfile(null, data.user))
        : null;
      return {
        user: data.user,
        session: data.session,
        profile,
        requiresEmailConfirmation: Boolean(data.user && !data.session)
      };
    }

    async signInWithPassword(email, password) {
      const client = this.requireSupabase();
      const { data, error } = await client.auth.signInWithPassword({
        email: String(email || '').trim().toLowerCase(),
        password
      });
      if (error) throw new Error(this.translateError(error));
      const profile = data.user
        ? await this.getProfile(data.user.id, data.user).catch(() => this.normalizeProfile(null, data.user))
        : null;
      return { session: data.session, user: data.user, profile };
    }

    async signInAdmin(email, password) {
      const result = await this.signInWithPassword(email, password);
      if (result.profile && (result.profile.role === 'admin' || result.profile.role === 'asesor')) {
        return result;
      }
      await this.signOut();
      throw new Error('Acceso denegado: esta cuenta no tiene permisos de administrador o asesor.');
    }

    async signOut() {
      if (!this.supabase) return;
      const { error } = await this.supabase.auth.signOut();
      if (error) throw new Error(this.translateError(error));
    }

    computeMonthlyEndDate(startDateStr, durationMonths = 1) {
      const monthsToAdd = Math.max(Number(durationMonths) || 1, 1);
      const [year, month, day] = startDateStr.split('-').map(Number);
      const totalMonths = (month - 1) + monthsToAdd;
      const targetYear = year + Math.floor(totalMonths / 12);
      const targetMonth = totalMonths % 12;
      const maxDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
      const targetDay = Math.min(day, maxDay);
      return `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`;
    }

    calculateDayPassQuote(dayPassDates = [], extraRoom = null) {
      const settings = this.getSettings();
      const plan = this.getPlan('daypass');
      const unitPrice = plan ? Number(plan.precio) : 10;
      const daysCount = Array.isArray(dayPassDates) ? dayPassDates.length : 0;
      const dayPassSubtotal = Math.round(unitPrice * daysCount * 100) / 100;

      let extraRoomQuote = null;
      let extraRoomSubtotal = 0;
      if (extraRoom && extraRoom.spaceId && extraRoom.daysMap && Object.keys(extraRoom.daysMap).length) {
        extraRoomQuote = this.calculateReservationQuote(extraRoom.spaceId, extraRoom.daysMap);
        if (extraRoomQuote && !extraRoomQuote.error && !extraRoomQuote.requiresAdvisor) {
          extraRoomSubtotal = extraRoomQuote.subtotal;
        }
      }

      const subtotal = Math.round((dayPassSubtotal + extraRoomSubtotal) * 100) / 100;
      const ivaAlicuota = settings.iva_alicuota;
      const ivaMonto = Math.round((subtotal * (ivaAlicuota / 100)) * 100) / 100;
      const igtfMonto = settings.igtf_activo
        ? Math.round(((subtotal + ivaMonto) * (settings.igtf_porcentaje / 100)) * 100) / 100
        : 0;
      const total = Math.round((subtotal + ivaMonto + igtfMonto) * 100) / 100;

      return {
        spaceName: 'Day Pass – Área Social (Puestos flexibles)',
        daysCount,
        unitPrice,
        dayPassSubtotal,
        extraRoomQuote,
        extraRoomSubtotal,
        subtotal,
        ivaAlicuota,
        ivaMonto,
        igtfActivo: settings.igtf_activo,
        igtfPorcentaje: settings.igtf_porcentaje,
        igtfMonto,
        total
      };
    }

    calculateMonthlyPlanQuote(planId, durationMonths = 1, extraDayPassDates = [], options = {}) {
      const plan = this.getPlan(planId);
      const settings = this.getSettings();
      if (!plan) return { error: 'Plan no encontrado' };
      const months = Math.max(Number(durationMonths) || 1, 1);
      const desksCount = Math.max(Number(options.desksCount || 1), 1);
      const unit = options.unitId ? this.getPhysicalUnit(options.unitId) : null;
      const isPerDeskPlan = ['espacio-compartido-fijo', 'espacio-compartido', 'escritorio-fijo-oficina-privada', 'escritorio-oficina-privada'].includes(plan.id);
      let baseMonthlyPrice = Number(plan.precio || 0);
      if (plan.id === 'oficinas-privadas' && unit && unit.monthly_price != null) {
        baseMonthlyPrice = Number(unit.monthly_price);
      }
      const monthlyPrice = isPerDeskPlan
        ? Math.round(baseMonthlyPrice * desksCount * 100) / 100
        : baseMonthlyPrice;
      const monthlySubtotal = plan.precio == null && !(unit && unit.monthly_price != null)
        ? 0
        : Math.round(monthlyPrice * months * 100) / 100;
      const dayPassPlan = this.getPlan('daypass');
      const extraDayPassUnitPrice = dayPassPlan ? Number(dayPassPlan.precio) : 10;
      const validExtraDates = Array.isArray(extraDayPassDates) ? extraDayPassDates.filter(Boolean).slice().sort() : [];
      const extraDayPassCount = validExtraDates.length;
      const extraDayPassSubtotal = Math.round(extraDayPassCount * extraDayPassUnitPrice * 100) / 100;
      const subtotal = Math.round((monthlySubtotal + extraDayPassSubtotal) * 100) / 100;
      const ivaAlicuota = settings.iva_alicuota;
      const ivaMonto = Math.round((subtotal * (ivaAlicuota / 100)) * 100) / 100;
      const igtfMonto = settings.igtf_activo
        ? Math.round(((subtotal + ivaMonto) * (settings.igtf_porcentaje / 100)) * 100) / 100
        : 0;
      const total = Math.round((subtotal + ivaMonto + igtfMonto) * 100) / 100;
      return {
        spaceName: plan.nombre,
        plan,
        unit,
        desksCount,
        isPerDeskPlan,
        unitMonthlyPrice: baseMonthlyPrice,
        months,
        monthlyPrice,
        monthlySubtotal,
        extraDayPassDates: validExtraDates,
        extraDayPassCount,
        extraDayPassUnitPrice,
        extraDayPassSubtotal,
        subtotal,
        ivaAlicuota,
        ivaMonto,
        igtfActivo: settings.igtf_activo,
        igtfPorcentaje: settings.igtf_porcentaje,
        igtfMonto,
        total
      };
    }

    async createReservation(bookingData) {
      const client = this.requireSupabase();
      const bounds = this.getReservationDateBounds();
      const session = await this.getSession();
      if (!session || !session.user) {
        return { error: 'Debes iniciar sesión antes de enviar tu solicitud de reserva.' };
      }

      const nowIso = new Date().toISOString();

      if (bookingData.plan_id) {
        const plan = this.getPlan(bookingData.plan_id);
        if (!plan || !plan.activo || plan.precio == null) {
          return { error: 'El plan seleccionado no está disponible para reserva.' };
        }
        const boundsPeople = this.getPlanPeopleBounds(plan.id, bookingData.unit_id, bookingData.desks_count);
        const minPeople = boundsPeople.min;
        const maxPeople = boundsPeople.max;
        if (!Number.isInteger(bookingData.personas) || bookingData.personas < minPeople || bookingData.personas > maxPeople) {
          return { error: `La cantidad de personas debe estar entre ${minPeople} y ${maxPeople} para este plan.` };
        }
        const date = bookingData.fecha_inicio;
        if (date < bounds.today || date > bounds.max || !this.isBusinessDayOpen(date)) {
          return { error: 'La fecha de inicio debe estar abierta y dentro del próximo año.' };
        }
        if (plan.unit_type && !bookingData.unit_id) {
          return { error: 'Selecciona una unidad física disponible antes de continuar.' };
        }

        const durationMonths = plan.tipo === 'mensual' ? Math.max(Number(bookingData.duracion_meses) || 1, 1) : 1;
        const unit = bookingData.unit_id ? this.getPhysicalUnit(bookingData.unit_id) : null;
        const isPerDeskPlan = ['espacio-compartido-fijo', 'espacio-compartido', 'escritorio-fijo-oficina-privada', 'escritorio-oficina-privada'].includes(plan.id);
        const isSharedZonePlan = ['espacio-compartido-fijo', 'espacio-compartido', 'equipo-metrohub-6', 'equipo-6'].includes(plan.id);
        const isFullOfficeBooking = plan.id === 'oficinas-privadas' || Boolean(bookingData.full_office);
        const isTeam4Booking = plan.id === 'equipo-metrohub-4' || plan.id === 'equipo-4';
        let desksCount = Math.max(Number(bookingData.desks_count || 1), 1);
        if (isFullOfficeBooking && unit && Number(unit.total_desks || 0) > 0) {
          desksCount = Number(unit.total_desks);
        } else if (isTeam4Booking) {
          desksCount = (unit && Number(unit.total_desks || 0) > 0) ? Number(unit.total_desks) : 4;
        }
        const hoursPerMonth = plan.tipo === 'mensual'
          ? (isPerDeskPlan ? Number(plan.horas_sala_mes || 0) * desksCount : Number(plan.horas_sala_mes || 0))
          : 0;
        const includedRoomHours = hoursPerMonth * durationMonths;
        let startDate = date;
        let endDate = date;
        let quote;
        let dayList = [];
        let extraDayList = [];

        if (plan.tipo === 'por_dia') {
          if (!Array.isArray(bookingData.dayPassDates) || !bookingData.dayPassDates.length) {
            return { error: 'Selecciona al menos un día para el Day Pass.' };
          }
          dayList = bookingData.dayPassDates.slice().sort();
          if (dayList.some(d => d < bounds.today || d > bounds.max || !this.isBusinessDayOpen(d))) {
            return { error: 'Todas las fechas del Day Pass deben estar abiertas y dentro del próximo año.' };
          }
          startDate = dayList[0];
          endDate = dayList[dayList.length - 1];
          quote = this.calculateDayPassQuote(dayList, bookingData.extraRoom);
        } else {
          endDate = this.computeMonthlyEndDate(date, durationMonths);
          if (isSharedZonePlan) {
            const avail = await this.loadDeskAvailability('shared_zone', 'espacio-compartido', date, endDate, true);
            if (avail && avail.available_desks < desksCount) {
              return { error: `Solo quedan ${avail.available_desks} escritorio(s) disponible(s) en la Zona Compartida para esas fechas.` };
            }
          } else if (bookingData.unit_id) {
            const avail = await this.loadDeskAvailability('office', bookingData.unit_id, date, endDate, true);
            if ((isFullOfficeBooking || isTeam4Booking) && avail && !avail.full_office_available) {
              return { error: `Esta oficina ya tiene escritorios ocupados en ese rango de fechas (${avail.available_desks} libres de ${avail.total_desks}).` };
            }
            if (!isFullOfficeBooking && !isTeam4Booking && avail && avail.available_desks < desksCount) {
              return { error: `Solo quedan ${avail.available_desks} escritorio(s) disponible(s) en esta oficina para esas fechas.` };
            }
          }
          extraDayList = Array.isArray(bookingData.extraDayPassDates) ? bookingData.extraDayPassDates.slice().sort() : [];
          quote = this.calculateMonthlyPlanQuote(plan.id, durationMonths, extraDayList, {
            desksCount,
            unitId: bookingData.unit_id || null
          });
        }

        const detailsJson = {
          plan_name: plan.nombre,
          space_name: unit && plan.id === 'oficinas-privadas' ? `${unit.nombre} (Oficina Completa)` : plan.nombre,
          unit_id: bookingData.unit_id || null,
          unit_name: unit ? unit.nombre : null,
          target_zone: isSharedZonePlan ? 'espacio-compartido' : null,
          desks_count: desksCount,
          full_office: isFullOfficeBooking,
          office_modality: bookingData.office_modality || null,
          duration_months: durationMonths,
          horas_sala_mes: hoursPerMonth,
          personas: bookingData.personas,
          daypass_dates: dayList.length ? dayList : undefined,
          extra_daypass_dates: extraDayList.length ? extraDayList : undefined,
          extra_room: bookingData.extraRoom || undefined,
          cliente_nombre: bookingData.cliente_nombre,
          cliente_email: session.user.email,
          cliente_telefono: bookingData.cliente_telefono,
          cliente_cedula: bookingData.cliente_cedula
        };

        const { data, error } = await client.from('reservations').insert({
          user_id: session.user.id,
          space_id: null,
          plan_id: plan.id,
          reservation_type: plan.tipo === 'por_dia' ? 'puntual' : 'mensual',
          start_date: startDate,
          end_date: endDate,
          details_json: detailsJson,
          subtotal: quote.subtotal,
          iva: quote.ivaMonto,
          total: quote.total,
          included_room_hours: includedRoomHours,
          desks_count: desksCount,
          status: 'pendiente',
          client_comments: bookingData.comentarios || '',
          terms_version: '1.0',
          terms_accepted_at: nowIso
        }).select('*').single();

        if (error) return { error: this.translateError(error) };

        if (plan.tipo === 'por_dia' && bookingData.extraRoom && bookingData.extraRoom.spaceId && Object.keys(bookingData.extraRoom.daysMap || {}).length) {
          const extraDates = Object.entries(bookingData.extraRoom.daysMap).filter(([, h]) => h && h.length).sort(([a], [b]) => a.localeCompare(b));
          if (extraDates.length) {
            const extraSpace = this.getSpace(bookingData.extraRoom.spaceId);
            const extraQuote = quote.extraRoomQuote || this.calculateReservationQuote(bookingData.extraRoom.spaceId, bookingData.extraRoom.daysMap);
            await client.from('reservations').insert({
              user_id: session.user.id,
              space_id: bookingData.extraRoom.spaceId,
              plan_id: null,
              reservation_type: 'puntual',
              start_date: extraDates[0][0],
              end_date: extraDates[extraDates.length - 1][0],
              details_json: {
                space_name: extraSpace ? extraSpace.nombre : bookingData.extraRoom.spaceId,
                days_map: bookingData.extraRoom.daysMap,
                hours_count: extraDates.reduce((s, [, h]) => s + h.length, 0),
                personas: bookingData.extraRoom.peopleCount || 2,
                linked_daypass_code: data.code,
                cliente_nombre: bookingData.cliente_nombre,
                cliente_email: session.user.email,
                cliente_telefono: bookingData.cliente_telefono,
                cliente_cedula: bookingData.cliente_cedula
              },
              subtotal: extraQuote && !extraQuote.error ? extraQuote.subtotal : 0,
              iva: extraQuote && !extraQuote.error ? extraQuote.ivaMonto : 0,
              total: extraQuote && !extraQuote.error ? extraQuote.total : 0,
              included_room_hours: 0,
              status: 'pendiente',
              client_comments: `Sala adicional vinculada a Day Pass ${data.code}`,
              terms_version: '1.0',
              terms_accepted_at: nowIso
            });
          }
        }

        if (bookingData.cliente_cedula) {
          this.updateProfile(session.user.id, { document_id: bookingData.cliente_cedula }).catch(() => {});
        }
        this.remoteOccupancy = {};
        this.remoteUnitOccupancy = {};
        this.remoteUnitRanges = {};
        this.remoteDeskAvailability = {};
        this.remoteSocialCalendar = {};
        return { success: true, reservation: this.normalizeReservation(data, quote) };
      }

      // Reserva puntual de sala por horas
      const dates = Object.entries(bookingData.daysMap || {})
        .filter(([, hours]) => hours && hours.length)
        .sort(([a], [b]) => a.localeCompare(b));
      if (!dates.length) return { error: 'Selecciona al menos una hora disponible.' };
      if (dates.some(([date]) => date < bounds.today || date > bounds.max)) {
        return { error: 'Las fechas de la reserva deben estar entre hoy y un año hacia el futuro.' };
      }
      if (dates.some(([date]) => !this.isBusinessDayOpen(date))) {
        return { error: 'METRO-HUB permanece cerrado los domingos.' };
      }

      const space = this.getSpace(bookingData.space_id);
      const quote = this.calculateReservationQuote(bookingData.space_id, bookingData.daysMap, {
        metropolisTier: bookingData.metropolis_tier || null,
        peopleCount: bookingData.personas
      });
      if (quote.error) return { error: quote.error };
      const hoursTotal = dates.reduce((sum, [, hours]) => sum + hours.length, 0);
      const metroTier = bookingData.space_id === 'gran-salon'
        ? this.getMetropolisTier(bookingData.metropolis_tier, bookingData.personas)
        : null;

      const { data, error } = await client.from('reservations').insert({
        user_id: session.user.id,
        space_id: bookingData.space_id,
        plan_id: null,
        reservation_type: 'puntual',
        start_date: dates[0][0],
        end_date: dates[dates.length - 1][0],
        details_json: {
          space_name: space ? (metroTier ? `${space.nombre} (${metroTier.label})` : space.nombre) : bookingData.space_id,
          metropolis_tier: metroTier ? metroTier.id : undefined,
          metropolis_tier_label: metroTier ? metroTier.label : undefined,
          days_map: bookingData.daysMap,
          hours_count: hoursTotal,
          personas: bookingData.personas,
          requires_advisor: Boolean(quote.requiresAdvisor),
          cliente_nombre: bookingData.cliente_nombre,
          cliente_email: session.user.email,
          cliente_telefono: bookingData.cliente_telefono,
          cliente_cedula: bookingData.cliente_cedula
        },
        subtotal: quote.subtotal,
        iva: quote.ivaMonto,
        total: quote.total,
        included_room_hours: 0,
        status: 'pendiente',
        client_comments: bookingData.comentarios || '',
        terms_version: '1.0',
        terms_accepted_at: nowIso
      }).select('*').single();

      if (error) return { error: this.translateError(error) };
      if (bookingData.cliente_cedula) {
        this.updateProfile(session.user.id, { document_id: bookingData.cliente_cedula }).catch(() => {});
      }
      this.remoteOccupancy = {};
      return { success: true, reservation: this.normalizeReservation(data, quote) };
    }

    async createAuthenticatedReservation(bookingData) {
      return this.createReservation(bookingData);
    }

    createLocalReservation(bookingData, bounds) {
      const reservations = this.getLocalReservations();
      const nextSeq = (Number(localStorage.getItem(this.STORAGE_KEY_RES_SEQ)) || 0) + 1;
      localStorage.setItem(this.STORAGE_KEY_RES_SEQ, String(nextSeq));
      const codigo = `MH-${String(nextSeq).padStart(4, '0')}`;
      const id = `local-${Date.now()}-${nextSeq}`;
      const email = String(bookingData.cliente_email || '').trim().toLowerCase();

      if (bookingData.plan_id) {
        const plan = this.getPlan(bookingData.plan_id);
        if (!plan || !plan.activo || plan.precio == null) return { error: 'El plan seleccionado no está disponible para reserva.' };
        const boundsPeople = this.getPlanPeopleBounds(plan.id, bookingData.unit_id, bookingData.desks_count);
        const minPeople = boundsPeople.min;
        const maxPeople = boundsPeople.max;
        if (!Number.isInteger(bookingData.personas) || bookingData.personas < minPeople || bookingData.personas > maxPeople) {
          return { error: `La cantidad de personas debe estar entre ${minPeople} y ${maxPeople} para este plan.` };
        }
        const date = bookingData.fecha_inicio;
        if (date < bounds.today || date > bounds.max || !this.isBusinessDayOpen(date)) {
          return { error: 'La fecha de inicio debe estar abierta y dentro del próximo año.' };
        }
        if (plan.unit_type && !bookingData.unit_id) {
          return { error: 'Selecciona una unidad física disponible antes de continuar.' };
        }
        const durationMonths = plan.tipo === 'mensual' ? Math.max(Number(bookingData.duracion_meses) || 1, 1) : 1;
        const hoursPerMonth = plan.tipo === 'mensual' ? Number(plan.horas_sala_mes || 0) : 0;
        const hoursTotalAccumulated = hoursPerMonth * durationMonths;
        let endKey = date;
        let quote;
        let hoursTotal = 1;
        let dayList = [];
        if (plan.tipo === 'por_dia') {
          if (!Array.isArray(bookingData.dayPassDates) || !bookingData.dayPassDates.length) {
            return { error: 'Selecciona al menos un día para el Day Pass.' };
          }
          dayList = bookingData.dayPassDates.slice().sort();
          if (dayList.some(d => d < bounds.today || d > bounds.max || !this.isBusinessDayOpen(d))) {
            return { error: 'Todas las fechas del Day Pass deben estar abiertas y dentro del próximo año.' };
          }
          endKey = dayList[dayList.length - 1];
          hoursTotal = dayList.length;
          quote = this.calculateDayPassQuote(dayList, bookingData.extraRoom);
        } else {
          endKey = this.computeMonthlyEndDate(date, durationMonths);
          if (bookingData.unit_id) {
            const avail = this.getUnitAvailability(plan.unit_type, date, durationMonths);
            const chosen = avail.find(u => u.id === bookingData.unit_id);
            if (!chosen || !chosen.available) {
              return { error: 'La unidad seleccionada ya fue ocupada en ese rango de fechas.' };
            }
          }
          const extraDays = Array.isArray(bookingData.extraDayPassDates) ? bookingData.extraDayPassDates.slice().sort() : [];
          quote = this.calculateMonthlyPlanQuote(plan.id, durationMonths, extraDays);
        }

        const start = `${date}T09:00:00-04:00`;
        const end = `${endKey}T20:00:00-04:00`;
        const unit = bookingData.unit_id ? this.getPhysicalUnit(bookingData.unit_id) : null;
        const extraDayList = plan.tipo === 'mensual' && Array.isArray(bookingData.extraDayPassDates)
          ? bookingData.extraDayPassDates.slice().sort()
          : [];
        const row = {
          id,
          codigo,
          plan_id: plan.id,
          space_id: null,
          unit_id: bookingData.unit_id || null,
          unit_name: unit ? unit.nombre : null,
          duracion_meses: durationMonths,
          horas_sala_mes: hoursPerMonth,
          horas_sala_totales: hoursTotalAccumulated,
          horas_sala_disponibles: hoursTotalAccumulated,
          extra_daypass_dates: extraDayList,
          tipo: plan.tipo === 'por_dia' ? 'day' : 'month',
          fecha_inicio: start,
          fecha_fin: end,
          horas_total: hoursTotal,
          days_map: dayList.length ? { daypass_dates: dayList } : (extraDayList.length ? { extra_daypass_dates: extraDayList } : {}),
          desglose_oferta: bookingData.extraRoom ? { extra_room: bookingData.extraRoom } : (extraDayList.length ? { extra_daypass_dates: extraDayList } : {}),
          personas: bookingData.personas,
          estado: 'pendiente',
          subtotal: quote.subtotal,
          alicuota_iva: quote.ivaAlicuota,
          monto_iva: quote.ivaMonto,
          igtf_activo: quote.igtfActivo,
          igtf_porcentaje: quote.igtfPorcentaje,
          monto_igtf: quote.igtfMonto,
          total: quote.total,
          requiere_confirmacion_asesor: false,
          cliente_nombre: bookingData.cliente_nombre,
          cliente_email: email,
          cliente_telefono: bookingData.cliente_telefono,
          cliente_cedula: bookingData.cliente_cedula,
          cliente_tipo: 'individual',
          comentarios: bookingData.comentarios || '',
          creada_en: new Date().toISOString()
        };
        reservations.unshift(row);

        // Si el Day Pass incluye alquiler de sala aparte, registrar también el bloqueo horario de la sala
        if (plan.tipo === 'por_dia' && bookingData.extraRoom && bookingData.extraRoom.spaceId && Object.keys(bookingData.extraRoom.daysMap || {}).length) {
          const extraDates = Object.entries(bookingData.extraRoom.daysMap).filter(([, h]) => h && h.length).sort(([a], [b]) => a.localeCompare(b));
          if (extraDates.length && quote.extraRoomQuote && !quote.extraRoomQuote.error) {
            const nextSeq2 = nextSeq + 1;
            localStorage.setItem(this.STORAGE_KEY_RES_SEQ, String(nextSeq2));
            const firstH = Math.min(...extraDates[0][1]);
            const lastH = Math.max(...extraDates[extraDates.length - 1][1]) + 1;
            reservations.unshift({
              id: `local-${Date.now()}-${nextSeq2}`,
              codigo: `MH-${String(nextSeq2).padStart(4, '0')}`,
              plan_id: null,
              space_id: bookingData.extraRoom.spaceId,
              tipo: 'hour',
              fecha_inicio: `${extraDates[0][0]}T${String(firstH).padStart(2, '0')}:00:00-04:00`,
              fecha_fin: `${extraDates[extraDates.length - 1][0]}T${String(lastH).padStart(2, '0')}:00:00-04:00`,
              horas_total: extraDates.reduce((s, [, h]) => s + h.length, 0),
              days_map: bookingData.extraRoom.daysMap,
              personas: bookingData.extraRoom.peopleCount || 2,
              estado: 'pendiente',
              subtotal: quote.extraRoomQuote.subtotal,
              alicuota_iva: quote.extraRoomQuote.ivaAlicuota,
              monto_iva: quote.extraRoomQuote.ivaMonto,
              igtf_activo: quote.extraRoomQuote.igtfActivo,
              igtf_porcentaje: quote.extraRoomQuote.igtfPorcentaje,
              monto_igtf: quote.extraRoomQuote.igtfMonto,
              total: quote.extraRoomQuote.total,
              requiere_confirmacion_asesor: Boolean(quote.extraRoomQuote.requiresAdvisor),
              cliente_nombre: bookingData.cliente_nombre,
              cliente_email: email,
              cliente_telefono: bookingData.cliente_telefono,
              cliente_cedula: bookingData.cliente_cedula,
              cliente_tipo: 'individual',
              comentarios: `Sala adicional vinculada a Day Pass ${codigo}`,
              creada_en: new Date().toISOString()
            });
          }
        }

        localStorage.setItem(this.STORAGE_KEY_RESERVATIONS, JSON.stringify(reservations));
        this.remoteOccupancy = {};
        return { success: true, reservation: this.normalizeReservation(row, quote) };
      }

      const dates = Object.entries(bookingData.daysMap || {})
        .filter(([, hours]) => hours && hours.length)
        .sort(([a], [b]) => a.localeCompare(b));
      if (!dates.length) return { error: 'Selecciona al menos una hora disponible.' };
      if (dates.some(([date]) => date < bounds.today || date > bounds.max)) {
        return { error: 'Las fechas de la reserva deben estar entre hoy y un año hacia el futuro.' };
      }
      if (dates.some(([date]) => !this.isBusinessDayOpen(date))) {
        return { error: 'METRO-HUB permanece cerrado los domingos.' };
      }

      // Verificar colisión en modo local
      for (const [d, hrs] of dates) {
        const occ = this.getOccupiedSlots(bookingData.space_id, d);
        if (hrs.some(h => occ.includes(h))) {
          return { error: `Una o más horas en ${d} acaban de ser ocupadas. Actualiza la disponibilidad.` };
        }
      }

      const creditOptions = bookingData.credit ? {
        credit: bookingData.credit,
        availableCreditHours: Math.max((bookingData.credit.hours_total || 0) - (bookingData.credit.hours_used || 0), 0),
        metropolisTier: bookingData.metropolis_tier || null,
        peopleCount: bookingData.personas
      } : {
        metropolisTier: bookingData.metropolis_tier || null,
        peopleCount: bookingData.personas
      };
      const quote = this.calculateReservationQuote(bookingData.space_id, bookingData.daysMap, creditOptions);
      if (quote.error) return { error: quote.error };

      const firstHour = Math.min(...dates[0][1]);
      const lastHour = Math.max(...dates[dates.length - 1][1]) + 1;
      const start = `${dates[0][0]}T${String(firstHour).padStart(2, '0')}:00:00-04:00`;
      const end = `${dates[dates.length - 1][0]}T${String(lastHour).padStart(2, '0')}:00:00-04:00`;
      const hoursTotal = dates.reduce((sum, [, hours]) => sum + hours.length, 0);

      const row = {
        id,
        codigo,
        space_id: bookingData.space_id,
        credit_id: bookingData.credit ? bookingData.credit.id : null,
        credit_hours_applied: quote.creditHoursApplied || 0,
        tipo: 'hour',
        fecha_inicio: start,
        fecha_fin: end,
        horas_total: hoursTotal,
        days_map: bookingData.daysMap,
        personas: bookingData.personas,
        estado: 'pendiente',
        subtotal: quote.subtotal,
        alicuota_iva: quote.ivaAlicuota,
        monto_iva: quote.ivaMonto,
        igtf_activo: quote.igtfActivo,
        igtf_porcentaje: quote.igtfPorcentaje,
        monto_igtf: quote.igtfMonto,
        total: quote.total,
        requiere_confirmacion_asesor: Boolean(quote.requiresAdvisor),
        cliente_nombre: bookingData.cliente_nombre,
        cliente_email: email,
        cliente_telefono: bookingData.cliente_telefono,
        cliente_cedula: bookingData.cliente_cedula,
        cliente_tipo: bookingData.cliente_tipo || 'individual',
        empresa_nombre: bookingData.empresa_nombre || null,
        empresa_rif: bookingData.empresa_rif || null,
        comentarios: bookingData.comentarios || '',
        creada_en: new Date().toISOString()
      };

      if (bookingData.credit && quote.creditHoursApplied > 0) {
        this.consumeMemberCreditHours(bookingData.credit.id, quote.creditHoursApplied);
      }

      reservations.unshift(row);
      localStorage.setItem(this.STORAGE_KEY_RESERVATIONS, JSON.stringify(reservations));
      this.remoteOccupancy = {};
      return { success: true, reservation: this.normalizeReservation(row, quote) };
    }

    getLocalReservations() {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY_RESERVATIONS)) || [];
    }

    getReservationDateBounds() {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Caracas', year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(new Date()).reduce((result, part) => {
        result[part.type] = part.value;
        return result;
      }, {});
      const today = `${parts.year}-${parts.month}-${parts.day}`;
      const [year, month, day] = today.split('-').map(Number);
      const lastDay = new Date(Date.UTC(year + 1, month, 0)).getUTCDate();
      return {
        today,
        max: `${year + 1}-${String(month).padStart(2, '0')}-${String(Math.min(day, lastDay)).padStart(2, '0')}`
      };
    }

    async getMyReservations() {
      const client = this.requireSupabase();
      const session = await this.getSession();
      if (!session || !session.user) return [];
      const { data, error } = await client
        .from('reservations')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });
      if (error) throw new Error(this.translateError(error));
      return (data || []).map(row => this.normalizeReservation(row));
    }

    async getUserReservations() {
      return this.getMyReservations();
    }

    async getMyHourWallets() {
      const client = this.requireSupabase();
      const session = await this.getSession();
      if (!session || !session.user) return [];
      const { data, error } = await client
        .from('hour_wallets')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });
      if (error) throw new Error(this.translateError(error));
      return data || [];
    }

    async redeemRoomHours(walletId, spaceId, dateStr, slots, hoursCount) {
      const client = this.requireSupabase();
      const { data, error } = await client.rpc('redeem_room_hours', {
        p_wallet_id: walletId,
        p_space_id: spaceId,
        p_date: dateStr,
        p_slots: slots,
        p_hours_count: hoursCount
      });
      if (error) throw new Error(this.translateError(error));
      this.remoteOccupancy = {};
      return {
        reservation: data && data.reservation ? this.normalizeReservation(data.reservation) : null,
        wallet: data && data.wallet ? data.wallet : null
      };
    }

    async redeemRoomHoursBatch(walletId, spaceId, entries) {
      const client = this.requireSupabase();
      const { data, error } = await client.rpc('redeem_room_hours_batch', {
        p_wallet_id: walletId,
        p_space_id: spaceId,
        p_entries: entries
      });
      if (error) throw new Error(this.translateError(error));
      this.remoteOccupancy = {};
      return {
        reservation: data && data.reservation ? this.normalizeReservation(data.reservation) : null,
        wallet: data && data.wallet ? data.wallet : null
      };
    }

    async hydrateCatalogFromSupabase() {
      if (!this.supabase) return false;
      try {
        const [
          spacesRes,
          plansRes,
          unitsRes,
          rulesRes,
          hoursRes,
          holidaysRes,
          settingsRes
        ] = await Promise.all([
          this.supabase.from('spaces').select('*'),
          this.supabase.from('plans').select('*'),
          this.supabase.from('physical_units').select('*'),
          this.supabase.from('pricing_rules').select('*'),
          this.supabase.from('business_hours').select('*'),
          this.supabase.from('holidays').select('*'),
          this.supabase.from('settings').select('*')
        ]);

        if (!spacesRes.error && Array.isArray(spacesRes.data) && spacesRes.data.length) {
          const seedSpacesById = Object.fromEntries((SEED_DATA.spaces || []).map(s => [s.id, s]));
          const normalizedSpaces = spacesRes.data.map(s => {
            const seed = seedSpacesById[s.id] || {};
            const hasDbGallery = Array.isArray(s.gallery_images);
            const hasDbFotos = Array.isArray(s.fotos);
            const dbHasMediaColumns = hasDbGallery || hasDbFotos || s.cover_image !== undefined;
            let rawGallery;
            if (hasDbGallery && s.gallery_images.length > 0) {
              rawGallery = this.buildUniquePhotoList(s.gallery_images);
            } else if (hasDbGallery && s.gallery_images.length === 0) {
              rawGallery = (hasDbFotos && s.fotos.length > 0) ? this.buildUniquePhotoList(s.fotos) : [];
            } else if (hasDbFotos) {
              rawGallery = this.buildUniquePhotoList(s.fotos);
            } else {
              rawGallery = this.buildUniquePhotoList(seed.gallery_images || seed.fotos || []);
            }
            const rawCover = s.cover_image !== undefined
              ? String(s.cover_image || '').trim()
              : (dbHasMediaColumns ? '' : String(seed.cover_image || '').trim());
            const cover = rawCover || rawGallery[0] || '';
            const orderedPhotos = cover
              ? [cover, ...rawGallery.filter(p => !this.mediaUrlsEqual(p, cover))]
              : rawGallery.slice();
            return {
              ...seed,
              ...s,
              capacidad_max: Number(s.capacidad_max || s.cap_maxima || seed.capacidad_max || 1),
              cap_maxima: Number(s.capacidad_max || s.cap_maxima || seed.capacidad_max || 1),
              capacidad_mesa: s.capacidad_mesa || s.cap_mesa || seed.capacidad_mesa || '',
              cap_mesa: s.capacidad_mesa || s.cap_mesa || seed.capacidad_mesa || '',
              capacidad_sillas: s.capacidad_sillas || s.cap_sillas || seed.capacidad_sillas || '',
              cap_sillas: s.capacidad_sillas || s.cap_sillas || seed.capacidad_sillas || '',
              equipamiento: Array.isArray(s.equipamiento) ? s.equipamiento : (Array.isArray(s.incluye) ? s.incluye : (seed.equipamiento || [])),
              incluye: Array.isArray(s.equipamiento) ? s.equipamiento : (Array.isArray(s.incluye) ? s.incluye : (seed.equipamiento || [])),
              elegible_bolsa_horas: s.elegible_bolsa_horas !== undefined ? Boolean(s.elegible_bolsa_horas) : Boolean(seed.elegible_bolsa_horas),
              total_desks: s.total_desks != null ? Number(s.total_desks) : Number(seed.total_desks || 0),
              cover_image: cover,
              gallery_images: orderedPhotos.slice(),
              fotos: orderedPhotos
            };
          });
          // Asegurar zona compartida si la migración SQL aún no se ha ejecutado
          if (!normalizedSpaces.some(s => s.id === 'espacio-compartido') && seedSpacesById['espacio-compartido']) {
            normalizedSpaces.push(seedSpacesById['espacio-compartido']);
          }
          const order = (SEED_DATA.spaces || []).map(x => x.id);
          normalizedSpaces.sort((a, b) => {
            const ia = order.indexOf(a.id);
            const ib = order.indexOf(b.id);
            if (ia === -1 && ib === -1) return a.nombre.localeCompare(b.nombre);
            if (ia === -1) return 1;
            if (ib === -1) return -1;
            return ia - ib;
          });
          localStorage.setItem(this.STORAGE_KEY_SPACES, JSON.stringify(normalizedSpaces));
        }

        if (!plansRes.error && Array.isArray(plansRes.data) && plansRes.data.length) {
          const isPreV3Catalog = plansRes.data.some(p => p.id === 'equipo-metrohub-6-8') &&
            !plansRes.data.some(p => p.id === 'escritorio-fijo-oficina-privada');
          const normalizedPlans = isPreV3Catalog
            ? (SEED_DATA.plans || []).slice()
            : plansRes.data.map(p => ({
              ...p,
              precio: p.precio == null ? null : Number(p.precio),
              horas_sala_mes: Number(p.horas_sala_mes || 0),
              beneficios: Array.isArray(p.beneficios) ? p.beneficios : [],
              benefits: Array.isArray(p.beneficios) ? p.beneficios : []
            }));
          const order = (SEED_DATA.plans || []).map(x => x.id);
          normalizedPlans.sort((a, b) => {
            const ia = order.indexOf(a.id);
            const ib = order.indexOf(b.id);
            if (ia === -1 && ib === -1) return a.nombre.localeCompare(b.nombre);
            if (ia === -1) return 1;
            if (ib === -1) return -1;
            return ia - ib;
          });
          localStorage.setItem(this.STORAGE_KEY_PLANS, JSON.stringify(normalizedPlans));
        }

        if (!unitsRes.error && Array.isArray(unitsRes.data) && unitsRes.data.length) {
          const seedUnitsById = Object.fromEntries((SEED_DATA.physicalUnits || []).map(u => [u.id, u]));
          const hasV4Offices = unitsRes.data.some(u => u.id === 'oficina-1' || u.monthly_price != null);
          const normalizedUnits = unitsRes.data.map(u => {
            const seed = seedUnitsById[u.id] || {};
            const hasDbGallery = Array.isArray(u.gallery_images);
            const hasDbFotos = Array.isArray(u.fotos);
            const dbHasMediaColumns = hasDbGallery || hasDbFotos || u.cover_image !== undefined;
            let rawGallery;
            if (hasDbGallery && u.gallery_images.length > 0) {
              rawGallery = this.buildUniquePhotoList(u.gallery_images);
            } else if (hasDbGallery && u.gallery_images.length === 0) {
              rawGallery = (hasDbFotos && u.fotos.length > 0) ? this.buildUniquePhotoList(u.fotos) : [];
            } else if (hasDbFotos) {
              rawGallery = this.buildUniquePhotoList(u.fotos);
            } else {
              rawGallery = this.buildUniquePhotoList(seed.gallery_images || seed.fotos || []);
            }
            const rawCover = u.cover_image !== undefined
              ? String(u.cover_image || '').trim()
              : (dbHasMediaColumns ? '' : String(seed.cover_image || '').trim());
            const cover = rawCover || rawGallery[0] || '';
            const orderedPhotos = cover
              ? [cover, ...rawGallery.filter(p => !this.mediaUrlsEqual(p, cover))]
              : rawGallery.slice();
            return {
              ...seed,
              ...u,
              capacidad_min: Number(u.capacidad_min || seed.capacidad_min || 1),
              capacidad_max: Number(u.capacidad_max || seed.capacidad_max || 1),
              monthly_price: u.monthly_price != null ? Number(u.monthly_price) : (seed.monthly_price != null ? Number(seed.monthly_price) : 550),
              total_desks: u.total_desks != null ? Number(u.total_desks) : Number(seed.total_desks || 0),
              supports_fixed_desk: u.supports_fixed_desk !== undefined ? Boolean(u.supports_fixed_desk) : Boolean(seed.supports_fixed_desk),
              supports_team_4_plan: u.supports_team_4_plan !== undefined ? Boolean(u.supports_team_4_plan) : Boolean(seed.supports_team_4_plan),
              cover_image: cover,
              gallery_images: orderedPhotos.slice(),
              fotos: orderedPhotos
            };
          });
          if (!hasV4Offices) {
            (SEED_DATA.physicalUnits || []).forEach(su => {
              if (!normalizedUnits.some(u => u.id === su.id)) {
                normalizedUnits.push(su);
              }
            });
          }
          const order = (SEED_DATA.physicalUnits || []).map(x => x.id);
          normalizedUnits.sort((a, b) => {
            const ia = order.indexOf(a.id);
            const ib = order.indexOf(b.id);
            if (ia === -1 && ib === -1) return a.id.localeCompare(b.id);
            if (ia === -1) return 1;
            if (ib === -1) return -1;
            return ia - ib;
          });
          localStorage.setItem(this.STORAGE_KEY_UNITS, JSON.stringify(normalizedUnits));
        }

        if (!rulesRes.error && Array.isArray(rulesRes.data) && rulesRes.data.length) {
          const normalizedRules = rulesRes.data.map(r => ({
            ...r,
            tarifa_1h: r.tarifa_1h == null ? null : Number(r.tarifa_1h),
            horas_umbral: r.horas_umbral == null ? null : Number(r.horas_umbral),
            tarifa_desde_umbral: r.tarifa_desde_umbral == null ? null : Number(r.tarifa_desde_umbral),
            tarifa_plana: r.tarifa_plana == null ? null : Number(r.tarifa_plana)
          }));
          // Si Supabase aún no tiene las reglas de Área Social Eventos, inyectar las del seed oficial
          if (!normalizedRules.some(r => r.space_id === 'area-social')) {
            (SEED_DATA.pricingRules || []).filter(r => r.space_id === 'area-social').forEach(r => normalizedRules.push(r));
          }
          localStorage.setItem(this.STORAGE_KEY_RULES, JSON.stringify(normalizedRules));
        }

        if (!hoursRes.error && Array.isArray(hoursRes.data) && hoursRes.data.length) {
          const parseHour = val => {
            if (typeof val === 'number') return val;
            const match = String(val || '').match(/^(\d{1,2})/);
            return match ? Number(match[1]) : 8;
          };
          const normalizedHours = hoursRes.data
            .map(h => ({
              day: Number(h.dia_semana),
              name: h.nombre_dia,
              open: parseHour(h.apertura),
              close: parseHour(h.cierre),
              abierto: Boolean(h.abierto),
              activo: Boolean(h.activo)
            }))
            .sort((a, b) => (a.day === 0 ? 7 : a.day) - (b.day === 0 ? 7 : b.day));
          localStorage.setItem(this.STORAGE_KEY_BUSINESS_HOURS, JSON.stringify(normalizedHours));
        }

        if (!holidaysRes.error && Array.isArray(holidaysRes.data)) {
          const holidayDates = holidaysRes.data.map(h => String(h.fecha).slice(0, 10)).sort();
          localStorage.setItem(this.STORAGE_KEY_HOLIDAYS, JSON.stringify(holidayDates));
        }

        if (!settingsRes.error && Array.isArray(settingsRes.data) && settingsRes.data.length) {
          const current = this.getSettings();
          const merged = { ...current };
          settingsRes.data.forEach(row => {
            if (row.clave === 'iva' && row.valor && row.valor.alicuota != null) {
              merged.iva_alicuota = Number(row.valor.alicuota);
            }
            if (row.clave === 'igtf' && row.valor) {
              if (row.valor.activo != null) merged.igtf_activo = Boolean(row.valor.activo);
              if (row.valor.porcentaje != null) merged.igtf_porcentaje = Number(row.valor.porcentaje);
            }
            if (row.clave === 'general' && row.valor) {
              if (row.valor.horas_bloqueo_temporal != null) merged.horas_bloqueo_temporal = Number(row.valor.horas_bloqueo_temporal);
              if (row.valor.notificacion_email) merged.admin_notification_email = row.valor.notificacion_email;
            }
            if (row.clave === 'credit_spaces' && row.valor && Array.isArray(row.valor.eligible_space_ids)) {
              merged.eligible_credit_space_ids = row.valor.eligible_space_ids;
            }
            if (row.clave === 'social_daily_individual_limit') {
              const lim = (row.valor && row.valor.limit != null)
                ? Number(row.valor.limit)
                : (row.social_daily_individual_limit != null ? Number(row.social_daily_individual_limit) : 20);
              if (!Number.isNaN(lim) && lim > 0) merged.social_daily_individual_limit = lim;
            }
            if (row.clave === 'metropolis_tiers' && row.valor && Array.isArray(row.valor.tiers)) {
              merged.metropolis_tiers = row.valor.tiers;
            }
            if (row.clave === 'contact' && row.valor) {
              merged.contact_info = row.valor;
            }
          });
          localStorage.setItem(this.STORAGE_KEY_SETTINGS, JSON.stringify(merged));
        }

        return true;
      } catch (err) {
        console.warn('No se pudo hidratar el catálogo desde Supabase (usando fallback local):', err);
        return false;
      }
    }

    async adminGetReservations() {
      const client = this.requireSupabase();
      const { data: rows, error } = await client
        .from('reservations')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new Error(this.translateError(error));

      const userIds = [...new Set((rows || []).map(r => r.user_id).filter(Boolean))];
      let profilesById = {};
      if (userIds.length) {
        const { data: profiles } = await client
          .from('profiles')
          .select('id, full_name, email, phone, document_id, role')
          .in('id', userIds);
        (profiles || []).forEach(p => { profilesById[p.id] = p; });
      }

      return (rows || []).map(row => this.normalizeReservation(row, null, profilesById[row.user_id] || null));
    }

    async getAdminReservations() {
      return this.adminGetReservations();
    }

    invalidateAvailabilityCache() {
      this.remoteOccupancy = {};
      this.remoteUnitOccupancy = {};
      this.remoteUnitRanges = {};
      this.remoteDeskAvailability = {};
      this.remoteSocialCalendar = {};
    }

    async adminConfirmReservation(reservationId, adminNote = null) {
      const client = this.requireSupabase();
      const { data, error } = await client.rpc('confirm_reservation_and_credit_hours', {
        p_reservation_id: reservationId,
        p_admin_note: adminNote || null
      });
      if (error) throw new Error(this.translateError(error));
      this.invalidateAvailabilityCache();
      return {
        reservation: data && data.reservation ? this.normalizeReservation(data.reservation) : null,
        wallet: data && data.wallet ? data.wallet : null,
        walletCreated: Boolean(data && data.wallet_created)
      };
    }

    async adminUpdateReservationStatus(reservationId, status, adminNote = null) {
      const client = this.requireSupabase();
      const updatePayload = { status };
      if (adminNote !== null && adminNote !== undefined) {
        updatePayload.admin_notes = adminNote;
      }
      const { data, error } = await client
        .from('reservations')
        .update(updatePayload)
        .eq('id', reservationId)
        .select('*')
        .single();
      if (error) throw new Error(this.translateError(error));
      this.invalidateAvailabilityCache();
      return { reservation: this.normalizeReservation(data) };
    }

    async updateReservationStatusRemote(id, status, adminNote = null) {
      if (status === 'confirmada') {
        return this.adminConfirmReservation(id, adminNote);
      }
      return this.adminUpdateReservationStatus(id, status, adminNote);
    }

    async saveSpaceRemote(space) {
      const client = this.requireSupabase();
      const gallery = Array.isArray(space.gallery_images)
        ? this.buildUniquePhotoList(space.gallery_images)
        : (Array.isArray(space.fotos) ? this.buildUniquePhotoList(space.fotos) : []);
      const rawCover = space.cover_image ? String(space.cover_image).trim() : '';
      const cover = (rawCover && gallery.some(p => this.mediaUrlsEqual(p, rawCover)))
        ? rawCover
        : (gallery[0] || null);
      const orderedFotos = cover ? [cover, ...gallery.filter(p => !this.mediaUrlsEqual(p, cover))] : [];
      const payload = {
        id: space.id,
        nombre: space.nombre,
        slug: space.slug,
        tipo: space.tipo,
        categoria: space.categoria,
        capacidad_max: Number(space.capacidad_max),
        capacidad_mesa: space.capacidad_mesa || null,
        capacidad_sillas: space.capacidad_sillas || null,
        equipamiento: space.equipamiento || [],
        descripcion: space.descripcion,
        fotos: orderedFotos,
        elegible_bolsa_horas: Boolean(space.elegible_bolsa_horas),
        cover_image: cover,
        gallery_images: orderedFotos,
        total_desks: Number(space.total_desks || 0),
        activo: Boolean(space.activo)
      };
      const { data, error } = await client.from('spaces').upsert(payload).select('id');
      if (error) throw new Error(this.translateError(error));
      if (!data || !data.length) {
        throw new Error('Supabase no actualizó el espacio. Verifica que tu cuenta tenga rol admin o asesor en public.profiles.');
      }
    }

    async setSpaceCoverImageRemote(spaceId, coverUrl) {
      const client = this.requireSupabase();
      const space = this.getSpace(spaceId);
      if (!space) throw new Error('Espacio no encontrado.');
      const cleanCover = String(coverUrl || '').trim();
      const gallery = Array.isArray(space.gallery_images)
        ? this.buildUniquePhotoList(space.gallery_images)
        : (Array.isArray(space.fotos) ? this.buildUniquePhotoList(space.fotos) : []);
      const orderedFotos = cleanCover
        ? [cleanCover, ...gallery.filter(p => !this.mediaUrlsEqual(p, cleanCover))]
        : gallery;
      const { data, error } = await client.from('spaces')
        .update({ cover_image: cleanCover || null, gallery_images: orderedFotos, fotos: orderedFotos })
        .eq('id', spaceId)
        .select('id, cover_image, gallery_images, fotos');
      if (error) throw new Error(this.translateError(error));
      if (!data || !data.length) {
        throw new Error('Supabase no actualizó la portada del espacio. Verifica permisos RLS.');
      }
      this.updateSpace(spaceId, { cover_image: cleanCover, gallery_images: orderedFotos, fotos: orderedFotos });
      return { cover_image: cleanCover, fotos: orderedFotos };
    }

    async savePlanRemote(plan) {
      const client = this.requireSupabase();
      const { data, error } = await client.from('plans').upsert({
        id: plan.id,
        nombre: plan.nombre,
        tipo: plan.tipo,
        precio: plan.precio == null ? null : Number(plan.precio),
        precio_periodo: plan.precio_periodo || (plan.tipo === 'por_dia' ? 'por día' : 'por mes'),
        frecuencia: plan.frecuencia,
        espacio: plan.espacio,
        horas_sala: plan.horas_sala,
        horas_sala_mes: Number(plan.horas_sala_mes || 0),
        unit_type: plan.unit_type || null,
        badge: plan.badge || null,
        es_popular: Boolean(plan.es_popular),
        descripcion: plan.descripcion,
        beneficios: plan.beneficios || [],
        activo: Boolean(plan.activo)
      }).select('id');
      if (error) throw new Error(this.translateError(error));
      if (!data || !data.length) {
        throw new Error('Supabase no actualizó el plan. Verifica permisos RLS de administrador/asesor.');
      }
    }

    async deleteSpaceRemote(spaceId) {
      const client = this.requireSupabase();
      const { error } = await client.from('spaces').delete().eq('id', spaceId);
      if (error) throw new Error(this.translateError(error));
      const remaining = this.getSpaces(false).filter(s => s.id !== spaceId);
      localStorage.setItem(this.STORAGE_KEY_SPACES, JSON.stringify(remaining));
    }

    async deletePhysicalUnitRemote(unitId) {
      const client = this.requireSupabase();
      const { error } = await client.from('physical_units').delete().eq('id', unitId);
      if (error) throw new Error(this.translateError(error));
      const remaining = this.getPhysicalUnits(false).filter(u => u.id !== unitId);
      localStorage.setItem(this.STORAGE_KEY_UNITS, JSON.stringify(remaining));
    }

    async deletePlanRemote(planId) {
      const client = this.requireSupabase();
      const { error } = await client.from('plans').delete().eq('id', planId);
      if (error) throw new Error(this.translateError(error));
      const remaining = this.getPlans(false).filter(p => p.id !== planId);
      localStorage.setItem(this.STORAGE_KEY_PLANS, JSON.stringify(remaining));
    }

    normalizeMediaUrl(url) {
      const raw = String(url || '').trim();
      if (!raw) return '';
      try {
        return decodeURIComponent(raw).trim();
      } catch (_) {
        return raw;
      }
    }

    mediaUrlsEqual(a, b) {
      const na = this.normalizeMediaUrl(a);
      const nb = this.normalizeMediaUrl(b);
      return Boolean(na && nb && na === nb);
    }

    buildUniquePhotoList(list) {
      const seen = new Set();
      const out = [];
      (Array.isArray(list) ? list : []).forEach(item => {
        const clean = String(item || '').trim();
        const key = this.normalizeMediaUrl(clean);
        if (!clean || !key || seen.has(key)) return;
        seen.add(key);
        out.push(clean);
      });
      return out;
    }

    extractSpaceMediaStoragePath(url) {
      const marker = '/storage/v1/object/public/space-media/';
      const str = String(url || '').trim();
      const idx = str.indexOf(marker);
      if (idx === -1) return null;
      const rawPath = str.slice(idx + marker.length).split('?')[0].split('#')[0];
      try {
        return decodeURIComponent(rawPath).replace(/^\/+/, '');
      } catch (_) {
        return rawPath.replace(/^\/+/, '');
      }
    }

    async uploadMediaFilesToStorage(kind, entityId, fileList) {
      const client = this.requireSupabase();
      const files = Array.from(fileList || []).filter(f => f && f.size > 0);
      if (!files.length) throw new Error('Selecciona al menos una imagen válida.');

      const entity = kind === 'space' ? this.getSpace(entityId) : this.getPhysicalUnit(entityId);
      if (!entity) throw new Error(kind === 'space' ? 'Espacio no encontrado.' : 'Oficina no encontrada.');

      const folder = kind === 'space' ? `spaces/${entityId}` : `units/${entityId}`;
      const uploadedUrls = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const extMatch = String(file.name || '').match(/\.([a-z0-9]+)$/i);
        const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
        const baseName = String(file.name || 'foto')
          .replace(/\.[^/.]+$/, '')
          .toLowerCase()
          .replace(/[^a-z0-9-_]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 40) || 'foto';
        const uniquePath = `${folder}/${Date.now()}-${i + 1}-${baseName}.${ext}`;

        const { error: uploadErr } = await client.storage
          .from('space-media')
          .upload(uniquePath, file, { upsert: true, contentType: file.type || 'image/jpeg' });
        if (uploadErr) {
          throw new Error(`Error subiendo "${file.name}": ${this.translateError(uploadErr)}`);
        }

        const { data: pubData } = client.storage.from('space-media').getPublicUrl(uniquePath);
        if (pubData && pubData.publicUrl) {
          uploadedUrls.push(pubData.publicUrl);
        }
      }

      if (!uploadedUrls.length) throw new Error('No se pudo obtener la URL pública de las imágenes subidas.');

      const currentGallery = Array.isArray(entity.gallery_images)
        ? this.buildUniquePhotoList(entity.gallery_images)
        : (Array.isArray(entity.fotos) ? this.buildUniquePhotoList(entity.fotos) : []);
      const nextGallery = this.buildUniquePhotoList([...currentGallery, ...uploadedUrls]);
      const rawCover = entity.cover_image ? String(entity.cover_image).trim() : '';
      const nextCover = (rawCover && nextGallery.some(p => this.mediaUrlsEqual(p, rawCover)))
        ? rawCover
        : (nextGallery[0] || null);
      const nextFotos = nextCover ? [nextCover, ...nextGallery.filter(p => !this.mediaUrlsEqual(p, nextCover))] : [];

      const table = kind === 'space' ? 'spaces' : 'physical_units';
      const { data, error } = await client
        .from(table)
        .update({ cover_image: nextCover, gallery_images: nextFotos, fotos: nextFotos })
        .eq('id', entityId)
        .select('id, cover_image, gallery_images, fotos');
      if (error) throw new Error(this.translateError(error));
      if (!data || !data.length) {
        throw new Error('Supabase no actualizó la galería. Verifica permisos RLS.');
      }

      if (kind === 'space') {
        this.updateSpace(entityId, { cover_image: nextCover || '', gallery_images: nextFotos, fotos: nextFotos });
      } else {
        this.savePhysicalUnit({ ...entity, cover_image: nextCover || '', gallery_images: nextFotos, fotos: nextFotos });
      }
      return { uploadedUrls, cover_image: nextCover, gallery_images: nextFotos };
    }

    async removeMediaPhotoRemote(kind, entityId, photoUrl, photoIndex = -1) {
      const client = this.requireSupabase();
      const entity = kind === 'space' ? this.getSpace(entityId) : this.getPhysicalUnit(entityId);
      if (!entity) throw new Error(kind === 'space' ? 'Espacio no encontrado.' : 'Oficina no encontrada.');

      const existingCover = entity.cover_image ? String(entity.cover_image).trim() : '';
      const existingImageUrl = entity.image_url ? String(entity.image_url).trim() : '';
      const baseGallery = Array.isArray(entity.gallery_images)
        ? entity.gallery_images
        : (Array.isArray(entity.fotos) ? entity.fotos : []);
      const extraLists = [
        ...(Array.isArray(entity.fotos) ? entity.fotos : []),
        ...(Array.isArray(entity.images) ? entity.images : [])
      ];
      const currentPhotos = this.buildUniquePhotoList([
        ...(existingCover ? [existingCover] : []),
        ...baseGallery,
        ...extraLists
      ]);

      const idx = Number.isInteger(photoIndex) ? photoIndex : -1;
      const indexedUrl = (idx >= 0 && idx < currentPhotos.length) ? currentPhotos[idx] : '';
      const targetUrl = String(photoUrl || indexedUrl || '').trim();
      if (!targetUrl) {
        throw new Error('No se pudo identificar la fotografía seleccionada para eliminar.');
      }

      const nextGallery = currentPhotos.filter((p, i) => {
        if (idx >= 0 && i === idx && (!photoUrl || this.mediaUrlsEqual(p, photoUrl))) return false;
        if (this.mediaUrlsEqual(p, targetUrl)) return false;
        if (indexedUrl && this.mediaUrlsEqual(p, indexedUrl) && (!photoUrl || this.mediaUrlsEqual(indexedUrl, photoUrl))) return false;
        return true;
      });

      const coverWasRemoved = Boolean(existingCover) && (
        this.mediaUrlsEqual(existingCover, targetUrl) ||
        !nextGallery.some(p => this.mediaUrlsEqual(p, existingCover))
      );
      const nextCover = nextGallery.length === 0
        ? null
        : (coverWasRemoved ? nextGallery[0] : (existingCover || nextGallery[0]));
      const nextFotos = nextCover
        ? [nextCover, ...nextGallery.filter(p => !this.mediaUrlsEqual(p, nextCover))]
        : [];

      const table = kind === 'space' ? 'spaces' : 'physical_units';
      const { data, error } = await client
        .from(table)
        .update({ cover_image: nextCover, gallery_images: nextFotos, fotos: nextFotos })
        .eq('id', entityId)
        .select('id, cover_image, gallery_images, fotos');

      if (error) {
        console.error(`[METRO-HUB] Error al eliminar foto en ${table} (${entityId}):`, error);
        throw new Error(this.translateError(error));
      }
      if (!data || !data.length) {
        const msg = `No se pudo guardar la eliminación en ${table} (0 filas actualizadas). Verifica que el ID "${entityId}" exista y que tu cuenta tenga permisos RLS de admin/asesor.`;
        console.error('[METRO-HUB] UPDATE sin filas afectadas al eliminar imagen:', { table, entityId, targetUrl });
        throw new Error(msg);
      }

      // Si la imagen fue subida al bucket público space-media, eliminarla también de Storage
      const storagePath = this.extractSpaceMediaStoragePath(targetUrl);
      if (storagePath) {
        const { error: storageErr } = await client.storage.from('space-media').remove([storagePath]);
        if (storageErr) {
          console.warn('[METRO-HUB] La base de datos se actualizó, pero no se pudo borrar el archivo en Storage space-media:', storagePath, storageErr);
        }
      }

      const saved = data[0];
      const confirmedGallery = Array.isArray(saved.gallery_images)
        ? this.buildUniquePhotoList(saved.gallery_images)
        : nextFotos;
      const confirmedCover = saved.cover_image ? String(saved.cover_image).trim() : (confirmedGallery[0] || '');
      const confirmedFotos = confirmedCover
        ? [confirmedCover, ...confirmedGallery.filter(p => !this.mediaUrlsEqual(p, confirmedCover))]
        : [];

      const mediaPatch = {
        cover_image: confirmedCover,
        gallery_images: confirmedFotos,
        fotos: confirmedFotos
      };
      if ('image_url' in entity || existingImageUrl) {
        mediaPatch.image_url = confirmedCover || null;
      }
      if ('images' in entity) {
        mediaPatch.images = confirmedFotos;
      }

      if (kind === 'space') {
        this.updateSpace(entityId, mediaPatch);
      } else {
        this.savePhysicalUnit({ ...entity, ...mediaPatch });
      }
      return { cover_image: confirmedCover, gallery_images: confirmedFotos, fotos: confirmedFotos };
    }

    async savePhysicalUnitRemote(unit) {
      const client = this.requireSupabase();
      const gallery = Array.isArray(unit.gallery_images)
        ? this.buildUniquePhotoList(unit.gallery_images)
        : (Array.isArray(unit.fotos) ? this.buildUniquePhotoList(unit.fotos) : []);
      const rawCover = unit.cover_image ? String(unit.cover_image).trim() : '';
      const cover = (rawCover && gallery.some(p => this.mediaUrlsEqual(p, rawCover)))
        ? rawCover
        : (gallery[0] || null);
      const orderedFotos = cover ? [cover, ...gallery.filter(p => !this.mediaUrlsEqual(p, cover))] : [];
      const { data, error } = await client.from('physical_units').upsert({
        id: unit.id,
        nombre: unit.nombre,
        tipo: unit.tipo,
        plan_id: unit.plan_id || null,
        capacidad_min: Number(unit.capacidad_min || 1),
        capacidad_max: Number(unit.capacidad_max || 1),
        descripcion: unit.descripcion || '',
        monthly_price: unit.monthly_price != null ? Number(unit.monthly_price) : null,
        total_desks: Number(unit.total_desks || 0),
        supports_fixed_desk: Boolean(unit.supports_fixed_desk),
        supports_team_4_plan: Boolean(unit.supports_team_4_plan),
        cover_image: cover,
        gallery_images: orderedFotos,
        fotos: orderedFotos,
        activo: Boolean(unit.activo)
      }).select('id');
      if (error) throw new Error(this.translateError(error));
      if (!data || !data.length) {
        throw new Error('Supabase no actualizó la unidad física. Verifica permisos RLS.');
      }
    }

    async setUnitCoverImageRemote(unitId, coverUrl) {
      const client = this.requireSupabase();
      const unit = this.getPhysicalUnit(unitId);
      if (!unit) throw new Error('Oficina no encontrada.');
      const cleanCover = String(coverUrl || '').trim();
      const gallery = Array.isArray(unit.gallery_images)
        ? this.buildUniquePhotoList(unit.gallery_images)
        : (Array.isArray(unit.fotos) ? this.buildUniquePhotoList(unit.fotos) : []);
      const orderedFotos = cleanCover
        ? [cleanCover, ...gallery.filter(p => !this.mediaUrlsEqual(p, cleanCover))]
        : gallery;
      const { data, error } = await client.from('physical_units')
        .update({ cover_image: cleanCover || null, gallery_images: orderedFotos, fotos: orderedFotos })
        .eq('id', unitId)
        .select('id, cover_image, gallery_images, fotos');
      if (error) throw new Error(this.translateError(error));
      if (!data || !data.length) {
        throw new Error('Supabase no actualizó la portada de la oficina. Verifica permisos RLS.');
      }
      this.savePhysicalUnit({ ...unit, cover_image: cleanCover, gallery_images: orderedFotos, fotos: orderedFotos });
      return { cover_image: cleanCover, fotos: orderedFotos };
    }

    async saveSocialDailyLimitRemote(limitValue) {
      const client = this.requireSupabase();
      const cleanLimit = Math.max(Number(limitValue) || 20, 1);
      const { data, error } = await client.from('settings').upsert({
        clave: 'social_daily_individual_limit',
        valor: { limit: cleanLimit },
        social_daily_individual_limit: cleanLimit,
        descripcion: 'Tope diario de reservas individuales en Área Social (bloquea cuando supera el límite)'
      }).select('clave');
      if (error) throw new Error(this.translateError(error));
      if (!data || !data.length) {
        throw new Error('Supabase no actualizó el límite diario del Área Social. Verifica permisos RLS.');
      }
      this.updateSettings({ social_daily_individual_limit: cleanLimit });
      this.remoteSocialCalendar = {};
    }

    async saveEligibleCreditSpacesRemote(spaceIds) {
      const client = this.requireSupabase();
      const { data, error } = await client.from('settings').upsert({
        clave: 'credit_spaces',
        valor: { eligible_space_ids: spaceIds },
        descripcion: 'Salas elegibles para canje de horas abonadas de membresías'
      }).select('clave');
      if (error) throw new Error(this.translateError(error));
      if (!data || !data.length) {
        throw new Error('Supabase no actualizó las salas elegibles. Verifica permisos RLS.');
      }
      // Sincronizar también elegible_bolsa_horas en public.spaces
      const allSpaces = this.getSpaces(false);
      await Promise.all(allSpaces.map(sp => {
        const eligible = spaceIds.includes(sp.id);
        this.updateSpace(sp.id, { elegible_bolsa_horas: eligible });
        return client.from('spaces').update({ elegible_bolsa_horas: eligible }).eq('id', sp.id);
      }));
    }

    async savePricingRuleRemote(rule) {
      const client = this.requireSupabase();
      const { data, error } = await client.from('pricing_rules').upsert({
        space_id: rule.space_id,
        tipo_dia: rule.tipo_dia,
        tarifa_1h: rule.tarifa_1h,
        horas_umbral: rule.horas_umbral,
        tarifa_desde_umbral: rule.tarifa_desde_umbral,
        tarifa_plana: rule.tarifa_plana,
        requiere_asesor: Boolean(rule.requiere_asesor),
        activo: Boolean(rule.activo)
      }, { onConflict: 'space_id,tipo_dia' }).select('space_id');
      if (error) throw new Error(this.translateError(error));
      if (!data || !data.length) {
        throw new Error('Supabase no actualizó la tarifa. Verifica permisos RLS.');
      }
    }

    async saveBusinessHourRemote(hour) {
      const client = this.requireSupabase();
      const { data, error } = await client.from('business_hours').upsert({
        dia_semana: Number(hour.day),
        nombre_dia: hour.name,
        apertura: `${String(hour.open).padStart(2, '0')}:00:00`,
        cierre: `${String(hour.close).padStart(2, '0')}:00:00`,
        abierto: Boolean(hour.abierto),
        activo: true
      }).select('dia_semana');
      if (error) throw new Error(this.translateError(error));
      if (!data || !data.length) {
        throw new Error('Supabase no actualizó el horario. Verifica permisos RLS.');
      }
    }

    async saveHolidayRemote(holiday) {
      const client = this.requireSupabase();
      const { data, error } = await client.from('holidays').upsert({
        fecha: holiday.fecha,
        descripcion: holiday.descripcion
      }).select('fecha');
      if (error) throw new Error(this.translateError(error));
      if (!data || !data.length) {
        throw new Error('Supabase no guardó el feriado. Verifica permisos RLS.');
      }
    }

    async deleteHolidayRemote(date) {
      const client = this.requireSupabase();
      const { error } = await client.from('holidays').delete().eq('fecha', date);
      if (error) throw new Error(this.translateError(error));
    }

    async fetchOccupiedSlots(spaceId, fromDate, toDate) {
      if (!this.supabase) return [];
      const { data, error } = await this.supabase.rpc('get_occupied_slots', {
        p_space_id: spaceId || null,
        p_from: fromDate,
        p_to: toDate
      });
      if (error) throw new Error(this.translateError(error));
      return data || [];
    }

    async loadOccupiedSlots(spaceId, dateStr, force = false) {
      const cacheKey = `${spaceId}:${dateStr}`;
      if (!this.supabase) {
        this.remoteOccupancy[cacheKey] = [];
        return [];
      }
      if (!force && Object.prototype.hasOwnProperty.call(this.remoteOccupancy, cacheKey)) {
        return this.remoteOccupancy[cacheKey];
      }
      if (this.inflightOccupancy[cacheKey]) {
        return this.inflightOccupancy[cacheKey];
      }
      this.inflightOccupancy[cacheKey] = (async () => {
        try {
          const rows = await this.fetchOccupiedSlots(spaceId, dateStr, dateStr);
          const occupied = [];
          rows.forEach(row => {
            if (Array.isArray(row.occupied_hours)) {
              row.occupied_hours.forEach(h => {
                const num = Number(h);
                if (!Number.isNaN(num)) occupied.push(num);
              });
            }
          });
          this.remoteOccupancy[cacheKey] = [...new Set(occupied)].sort((a, b) => a - b);
          return this.remoteOccupancy[cacheKey];
        } finally {
          delete this.inflightOccupancy[cacheKey];
        }
      })();
      return this.inflightOccupancy[cacheKey];
    }

    async loadOccupiedUnits(startDateStr, durationMonths = 1, force = false) {
      const endDateStr = this.computeMonthlyEndDate(startDateStr, durationMonths);
      const cacheKey = `${startDateStr}:${endDateStr}`;
      if (!this.supabase) {
        this.remoteUnitOccupancy[cacheKey] = {};
        return {};
      }
      if (!force && Object.prototype.hasOwnProperty.call(this.remoteUnitOccupancy, cacheKey)) {
        return this.remoteUnitOccupancy[cacheKey];
      }
      if (this.inflightUnitOccupancy[cacheKey]) {
        return this.inflightUnitOccupancy[cacheKey];
      }
      this.inflightUnitOccupancy[cacheKey] = (async () => {
        try {
          const rows = await this.fetchOccupiedSlots(null, startDateStr, endDateStr);
          const occupied = {};
          rows.forEach(row => {
            if (row.unit_id) {
              const endDate = (row.occupied_hours && row.occupied_hours.end_date) || endDateStr;
              const candidate = `${endDate}T20:00:00-04:00`;
              if (!occupied[row.unit_id] || candidate > occupied[row.unit_id]) {
                occupied[row.unit_id] = candidate;
              }
            }
          });
          this.remoteUnitOccupancy[cacheKey] = occupied;
          return occupied;
        } finally {
          delete this.inflightUnitOccupancy[cacheKey];
        }
      })();
      return this.inflightUnitOccupancy[cacheKey];
    }

    hasLoadedOccupiedSlots(spaceId, dateStr) {
      if (!this.supabase) return true;
      return Object.prototype.hasOwnProperty.call(this.remoteOccupancy, `${spaceId}:${dateStr}`);
    }

    hasLoadedOccupiedUnits(startDateStr, durationMonths = 1) {
      if (!this.supabase) return true;
      const endDateStr = this.computeMonthlyEndDate(startDateStr, durationMonths);
      return Object.prototype.hasOwnProperty.call(this.remoteUnitOccupancy, `${startDateStr}:${endDateStr}`);
    }

    getLocalUnitOccupiedRanges(fromDateStr, toDateStr) {
      const ranges = {};
      this.getReservations()
        .filter(r => r && r.unit_id && ['pendiente', 'confirmada'].includes(r.estado || r.status))
        .forEach(r => {
          const s = String(r.start_date || r.fecha_inicio || '').slice(0, 10);
          const e = String(r.end_date || r.fecha_fin || '').slice(0, 10);
          if (!s || !e) return;
          if (s <= toDateStr && e >= fromDateStr) {
            if (!ranges[r.unit_id]) ranges[r.unit_id] = [];
            ranges[r.unit_id].push({ start: s, end: e });
          }
        });
      Object.keys(ranges).forEach(uid => {
        ranges[uid].sort((a, b) => a.start.localeCompare(b.start));
      });
      return ranges;
    }

    async loadUnitOccupiedRanges(fromDateStr, toDateStr, force = false) {
      const cacheKey = `${fromDateStr}:${toDateStr}`;
      if (!this.supabase) {
        const local = this.getLocalUnitOccupiedRanges(fromDateStr, toDateStr);
        this.remoteUnitRanges[cacheKey] = local;
        return local;
      }
      if (!force && Object.prototype.hasOwnProperty.call(this.remoteUnitRanges, cacheKey)) {
        return this.remoteUnitRanges[cacheKey];
      }
      if (this.inflightUnitRanges[cacheKey]) {
        return this.inflightUnitRanges[cacheKey];
      }
      this.inflightUnitRanges[cacheKey] = (async () => {
        try {
          const rows = await this.fetchOccupiedSlots(null, fromDateStr, toDateStr);
          const ranges = {};
          rows.forEach(row => {
            if (!row || !row.unit_id) return;
            const s = String((row.occupied_hours && row.occupied_hours.start_date) || row.slot_date || '').slice(0, 10);
            const e = String((row.occupied_hours && row.occupied_hours.end_date) || row.slot_date || '').slice(0, 10);
            if (!s || !e) return;
            if (!ranges[row.unit_id]) ranges[row.unit_id] = [];
            if (!ranges[row.unit_id].some(it => it.start === s && it.end === e)) {
              ranges[row.unit_id].push({ start: s, end: e });
            }
          });
          Object.keys(ranges).forEach(uid => {
            ranges[uid].sort((a, b) => a.start.localeCompare(b.start));
          });
          this.remoteUnitRanges[cacheKey] = ranges;
          return ranges;
        } catch (err) {
          console.warn('No se pudieron cargar rangos ocupados de oficinas:', err);
          const fallback = this.getLocalUnitOccupiedRanges(fromDateStr, toDateStr);
          this.remoteUnitRanges[cacheKey] = fallback;
          return fallback;
        } finally {
          delete this.inflightUnitRanges[cacheKey];
        }
      })();
      return this.inflightUnitRanges[cacheKey];
    }

    getCachedUnitOccupiedRanges(fromDateStr, toDateStr) {
      const cacheKey = `${fromDateStr}:${toDateStr}`;
      if (!this.supabase) return this.getLocalUnitOccupiedRanges(fromDateStr, toDateStr);
      return this.remoteUnitRanges[cacheKey] || {};
    }

    hasLoadedUnitOccupiedRanges(fromDateStr, toDateStr) {
      if (!this.supabase) return true;
      return Object.prototype.hasOwnProperty.call(this.remoteUnitRanges, `${fromDateStr}:${toDateStr}`);
    }

    getFallbackDeskAvailability(targetType, targetId) {
      if (targetType === 'shared_zone') {
        const zone = this.getSpace(targetId || 'espacio-compartido');
        const total = Math.max(Number((zone && zone.total_desks) || 6), 0);
        return { target_type: 'shared_zone', target_id: targetId || 'espacio-compartido', total_desks: total, occupied_desks: 0, available_desks: total, full_office_available: total > 0 };
      }
      const unit = this.getPhysicalUnit(targetId);
      const total = unit && Number(unit.total_desks || 0) > 0 ? Number(unit.total_desks) : 1;
      return { target_type: 'office', target_id: targetId, total_desks: total, occupied_desks: 0, available_desks: total, full_office_available: true };
    }

    async loadDeskAvailability(targetType, targetId, startDateStr, endDateStr, force = false) {
      const cacheKey = `${targetType}:${targetId}:${startDateStr}:${endDateStr}`;
      if (!this.supabase) {
        const fallback = this.getFallbackDeskAvailability(targetType, targetId);
        this.remoteDeskAvailability[cacheKey] = fallback;
        return fallback;
      }
      if (!force && Object.prototype.hasOwnProperty.call(this.remoteDeskAvailability, cacheKey)) {
        return this.remoteDeskAvailability[cacheKey];
      }
      if (this.inflightDeskAvailability[cacheKey]) {
        return this.inflightDeskAvailability[cacheKey];
      }
      this.inflightDeskAvailability[cacheKey] = (async () => {
        try {
          const { data, error } = await this.supabase.rpc('get_desk_availability', {
            p_target_type: targetType,
            p_target_id: targetId,
            p_start_date: startDateStr,
            p_end_date: endDateStr
          });
          if (error) throw error;
          const result = data || this.getFallbackDeskAvailability(targetType, targetId);
          this.remoteDeskAvailability[cacheKey] = result;
          return result;
        } catch (err) {
          console.warn('Fallback local para get_desk_availability:', err);
          const fallback = this.getFallbackDeskAvailability(targetType, targetId);
          this.remoteDeskAvailability[cacheKey] = fallback;
          return fallback;
        } finally {
          delete this.inflightDeskAvailability[cacheKey];
        }
      })();
      return this.inflightDeskAvailability[cacheKey];
    }

    getCachedDeskAvailability(targetType, targetId, startDateStr, endDateStr) {
      const cacheKey = `${targetType}:${targetId}:${startDateStr}:${endDateStr}`;
      return this.remoteDeskAvailability[cacheKey] || this.getFallbackDeskAvailability(targetType, targetId);
    }

    hasLoadedDeskAvailability(targetType, targetId, startDateStr, endDateStr) {
      if (!this.supabase) return true;
      const cacheKey = `${targetType}:${targetId}:${startDateStr}:${endDateStr}`;
      return Object.prototype.hasOwnProperty.call(this.remoteDeskAvailability, cacheKey);
    }

    async loadSocialAreaCalendarStatus(startDateStr, endDateStr, force = false) {
      const cacheKey = `${startDateStr}:${endDateStr}`;
      const defaultRes = { limit: this.getSocialDailyIndividualLimit(), days: {} };
      if (!this.supabase) {
        this.remoteSocialCalendar[cacheKey] = defaultRes;
        return defaultRes;
      }
      if (!force && Object.prototype.hasOwnProperty.call(this.remoteSocialCalendar, cacheKey)) {
        return this.remoteSocialCalendar[cacheKey];
      }
      if (this.inflightSocialCalendar[cacheKey]) {
        return this.inflightSocialCalendar[cacheKey];
      }
      this.inflightSocialCalendar[cacheKey] = (async () => {
        try {
          const { data, error } = await this.supabase.rpc('get_social_area_calendar_status', {
            p_start_date: startDateStr,
            p_end_date: endDateStr
          });
          if (error) throw error;
          const result = data && data.days ? data : defaultRes;
          this.remoteSocialCalendar[cacheKey] = result;
          return result;
        } catch (err) {
          console.warn('Fallback local para get_social_area_calendar_status:', err);
          this.remoteSocialCalendar[cacheKey] = defaultRes;
          return defaultRes;
        } finally {
          delete this.inflightSocialCalendar[cacheKey];
        }
      })();
      return this.inflightSocialCalendar[cacheKey];
    }

    getCachedSocialAreaStatus(startDateStr, endDateStr) {
      const cacheKey = `${startDateStr}:${endDateStr}`;
      return this.remoteSocialCalendar[cacheKey] || { limit: this.getSocialDailyIndividualLimit(), days: {} };
    }

    hasLoadedSocialAreaStatus(startDateStr, endDateStr) {
      if (!this.supabase) return true;
      return Object.prototype.hasOwnProperty.call(this.remoteSocialCalendar, `${startDateStr}:${endDateStr}`);
    }

    getSocialDailyIndividualLimit() {
      const settings = this.getSettings();
      const val = Number(settings && settings.social_daily_individual_limit);
      return !Number.isNaN(val) && val > 0 ? val : 20;
    }

    normalizeReservation(row, quote = null, profile = null) {
      const details = (row && typeof row.details_json === 'object' && row.details_json) ? row.details_json : {};
      const space = row.space_id ? this.getSpace(row.space_id) : null;
      const plan = row.plan_id ? this.getPlan(row.plan_id) : null;
      const unitId = row.unit_id || details.unit_id || null;
      const unit = unitId ? this.getPhysicalUnit(unitId) : null;
      const months = Number(row.duracion_meses || row.meses || details.duration_months || 1);
      const hoursPerMonth = Number(row.horas_sala_mes || details.horas_sala_mes || (plan && plan.horas_sala_mes) || 0);
      const includedHours = Number(row.included_room_hours ?? row.horas_sala_totales ?? (hoursPerMonth * months));
      const code = row.code || row.codigo || '';
      const status = row.status || row.estado || 'pendiente';
      const startDate = row.start_date || (row.fecha_inicio ? String(row.fecha_inicio).slice(0, 10) : '');
      const endDate = row.end_date || (row.fecha_fin ? String(row.fecha_fin).slice(0, 10) : startDate);
      const reservationType = row.reservation_type || (row.tipo === 'month' ? 'mensual' : 'puntual');
      const legacyTipo = reservationType === 'mensual' ? 'month' : (row.plan_id === 'daypass' ? 'day' : 'hour');
      const clienteNombre = (profile && profile.full_name) || details.cliente_nombre || row.cliente_nombre || '';
      const clienteEmail = (profile && profile.email) || details.cliente_email || row.cliente_email || '';
      const clienteTelefono = (profile && profile.phone) || details.cliente_telefono || row.cliente_telefono || '';
      const clienteCedula = (profile && profile.document_id) || details.cliente_cedula || row.cliente_cedula || '';

      return {
        ...row,
        id: row.id,
        code,
        codigo: code,
        status,
        estado: status,
        reservation_type: reservationType,
        tipo: legacyTipo,
        start_date: startDate,
        end_date: endDate,
        fecha_inicio: startDate ? `${startDate}T09:00:00-04:00` : (row.fecha_inicio || ''),
        fecha_fin: endDate ? `${endDate}T20:00:00-04:00` : (row.fecha_fin || ''),
        fecha_primera: startDate,
        details_json: details,
        days_map: details.days_map || row.days_map || {},
        parent_reservation_code: details.parent_reservation_code || '',
        hours_count: Number(details.hours_count || 0),
        unit_id: unitId,
        unit_name: (unit && unit.nombre) || details.unit_name || row.unit_name || null,
        space_name: (space && space.nombre) || (plan && plan.nombre) || details.space_name || details.plan_name || row.space_name || 'Espacio METRO-HUB',
        meses: months,
        duracion_meses: months,
        included_room_hours: includedHours,
        horas_sala_mes: hoursPerMonth,
        horas_sala_totales: includedHours,
        horas_sala_disponibles: includedHours,
        extra_daypass_dates: Array.isArray(details.extra_daypass_dates)
          ? details.extra_daypass_dates
          : (quote && Array.isArray(quote.extraDayPassDates) ? quote.extraDayPassDates : []),
        subtotal: Number(row.subtotal != null ? row.subtotal : (quote && quote.subtotal) || 0),
        iva: Number(row.iva != null ? row.iva : (row.monto_iva != null ? row.monto_iva : (quote && quote.ivaMonto) || 0)),
        monto_iva: Number(row.iva != null ? row.iva : (row.monto_iva != null ? row.monto_iva : (quote && quote.ivaMonto) || 0)),
        total: Number(row.total != null ? row.total : (quote && quote.total) || 0),
        personas: Number(details.personas || row.personas || 1),
        cliente_nombre: clienteNombre,
        cliente_email: clienteEmail,
        cliente_telefono: clienteTelefono,
        cliente_cedula: clienteCedula,
        client_comments: row.client_comments || row.comentarios || '',
        comentarios: row.client_comments || row.comentarios || '',
        admin_notes: row.admin_notes || row.notas_internas || '',
        created_at: row.created_at || row.creada_en || '',
        creada_en: row.created_at || row.creada_en || ''
      };
    }

    translateDatabaseError(error) {
      return this.translateError(error);
    }

    init() {
      if (!localStorage.getItem(this.STORAGE_KEY_SETTINGS)) {
        localStorage.setItem(this.STORAGE_KEY_SETTINGS, JSON.stringify(SEED_DATA.settings));
      }
      if (!localStorage.getItem(this.STORAGE_KEY_SPACES)) {
        localStorage.setItem(this.STORAGE_KEY_SPACES, JSON.stringify(SEED_DATA.spaces));
      }
      if (!localStorage.getItem(this.STORAGE_KEY_RULES)) {
        localStorage.setItem(this.STORAGE_KEY_RULES, JSON.stringify(SEED_DATA.pricingRules));
      }
      if (!localStorage.getItem(this.STORAGE_KEY_PLANS)) {
        localStorage.setItem(this.STORAGE_KEY_PLANS, JSON.stringify(SEED_DATA.plans));
      }
      if (!localStorage.getItem(this.STORAGE_KEY_UNITS)) {
        localStorage.setItem(this.STORAGE_KEY_UNITS, JSON.stringify(SEED_DATA.physicalUnits || []));
      }
      if (!localStorage.getItem(this.STORAGE_KEY_CREDITS)) {
        localStorage.setItem(this.STORAGE_KEY_CREDITS, JSON.stringify([]));
      }
      if (!localStorage.getItem(this.STORAGE_KEY_RESERVATIONS)) {
        localStorage.setItem(this.STORAGE_KEY_RESERVATIONS, JSON.stringify([]));
      }
      if (!localStorage.getItem(this.STORAGE_KEY_HOLIDAYS)) {
        localStorage.setItem(this.STORAGE_KEY_HOLIDAYS, JSON.stringify(SEED_DATA.holidays));
      }
      if (!localStorage.getItem(this.STORAGE_KEY_BUSINESS_HOURS)) {
        localStorage.setItem(this.STORAGE_KEY_BUSINESS_HOURS, JSON.stringify(SEED_DATA.businessHours));
      }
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

    // --- UNIDADES FÍSICAS Y DISPONIBILIDAD MENSUAL ---
    getPhysicalUnits(activeOnly = true, tipo = null) {
      const units = JSON.parse(localStorage.getItem(this.STORAGE_KEY_UNITS)) || SEED_DATA.physicalUnits || [];
      return units.filter(u => (!activeOnly || u.activo) && (!tipo || u.tipo === tipo));
    }

    getPhysicalUnit(unitId) {
      return this.getPhysicalUnits(false).find(u => u.id === unitId);
    }

    savePhysicalUnit(unit, user = 'admin') {
      const units = this.getPhysicalUnits(false);
      const index = units.findIndex(item => item.id === unit.id);
      if (index < 0) units.push(unit);
      else units[index] = { ...units[index], ...unit };
      localStorage.setItem(this.STORAGE_KEY_UNITS, JSON.stringify(units));
      this.logAudit('physical_units', unit.id, index < 0 ? 'INSERT' : 'UPDATE', user, unit);
      return unit;
    }

    getUnitAvailability(unitType, startDateStr, durationMonths = 1) {
      const units = this.getPhysicalUnits(true, unitType);
      const endDateStr = this.computeMonthlyEndDate(startDateStr, durationMonths);
      const cacheKey = `${startDateStr}:${endDateStr}`;
      const remoteOccupied = this.remoteUnitOccupancy[cacheKey] || {};
      const startTs = new Date(`${startDateStr}T09:00:00-04:00`).getTime();
      const endTs = new Date(`${endDateStr}T20:00:00-04:00`).getTime();
      const localOccupied = {};
      if (!this.supabase) {
        this.getLocalReservations().forEach(r => {
          if (!r.unit_id || !['pendiente', 'confirmada'].includes(r.estado)) return;
          const rStart = new Date(r.fecha_inicio).getTime();
          const rEnd = new Date(r.fecha_fin).getTime();
          if (rStart < endTs && rEnd > startTs) {
            localOccupied[r.unit_id] = r.fecha_fin;
          }
        });
      }
      const occupiedMap = this.supabase ? remoteOccupied : localOccupied;
      return units.map(unit => {
        const occEnd = occupiedMap[unit.id] || null;
        let occupiedUntilLabel = null;
        if (occEnd) {
          const isoMatch = String(occEnd).match(/^(\d{4})-(\d{2})-(\d{2})/);
          if (isoMatch) {
            occupiedUntilLabel = `${isoMatch[3]}/${isoMatch[2]}`;
          } else {
            const dt = new Date(occEnd);
            const dd = String(dt.getDate()).padStart(2, '0');
            const mm = String(dt.getMonth() + 1).padStart(2, '0');
            occupiedUntilLabel = `${dd}/${mm}`;
          }
        }
        return {
          ...unit,
          available: !occEnd,
          occupiedUntil: occupiedUntilLabel
        };
      });
    }

    // --- BOLSA MENSUAL DE HORAS ABONADAS (member_credits) ---
    getEligibleCreditSpaceIds() {
      const eligibleFromSpaces = this.getSpaces(true)
        .filter(s => s.elegible_bolsa_horas === true)
        .map(s => s.id);
      if (eligibleFromSpaces.length) return eligibleFromSpaces;
      const settings = this.getSettings();
      return Array.isArray(settings.eligible_credit_space_ids) && settings.eligible_credit_space_ids.length
        ? settings.eligible_credit_space_ids
        : (SEED_DATA.defaultEligibleCreditSpaceIds || ['beijing', 'londres']);
    }

    saveEligibleCreditSpaceIds(spaceIds, user = 'admin') {
      return this.updateSettings({ eligible_credit_space_ids: spaceIds }, user);
    }

    getMemberCredits() {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY_CREDITS)) || [];
    }

    getCreditsByEmail(email) {
      const emailNorm = String(email || '').trim().toLowerCase();
      if (!emailNorm) return [];
      return this.getMemberCredits().filter(c => String(c.client_email || '').toLowerCase() === emailNorm);
    }

    getActiveCreditsForEmail(email) {
      const now = Date.now();
      return this.getCreditsByEmail(email).filter(c =>
        c.status === 'active' && (c.hours_total - c.hours_used) > 0 && new Date(c.valid_until).getTime() >= now
      );
    }

    creditHoursForReservation(reservation) {
      const plan = this.getPlan(reservation.plan_id);
      if (!plan || !plan.horas_sala_mes || plan.horas_sala_mes <= 0) return null;
      const credits = this.getMemberCredits();
      const existing = credits.find(c => c.reservation_code === reservation.codigo);
      if (existing) return existing;

      const duration = Math.max(Number(reservation.duracion_meses) || 1, 1);
      const totalHours = Number(plan.horas_sala_mes) * duration;
      const credit = {
        id: `cred-${Date.now()}`,
        reservation_code: reservation.codigo,
        client_email: String(reservation.cliente_email || '').toLowerCase(),
        plan_id: plan.id,
        plan_nombre: plan.nombre,
        hours_total: totalHours,
        hours_used: 0,
        valid_from: reservation.fecha_inicio,
        valid_until: reservation.fecha_fin,
        eligible_space_ids: this.getEligibleCreditSpaceIds(),
        status: 'active',
        created_at: new Date().toISOString()
      };
      credits.unshift(credit);
      localStorage.setItem(this.STORAGE_KEY_CREDITS, JSON.stringify(credits));
      this.logAudit('member_credits', credit.id, 'INSERT', 'system', credit);
      return credit;
    }

    consumeMemberCreditHours(creditId, hoursApplied) {
      if (!hoursApplied || hoursApplied <= 0) return null;
      const credits = this.getMemberCredits();
      const idx = credits.findIndex(c => c.id === creditId);
      if (idx < 0) return null;
      const c = credits[idx];
      const remaining = Math.max(c.hours_total - c.hours_used, 0);
      const usedNow = Math.min(remaining, hoursApplied);
      c.hours_used += usedNow;
      if (c.hours_used >= c.hours_total) c.status = 'exhausted';
      localStorage.setItem(this.STORAGE_KEY_CREDITS, JSON.stringify(credits));
      return c;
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

    saveSpace(space, user = 'admin') {
      const spaces = this.getSpaces(false);
      const index = spaces.findIndex(item => item.id === space.id);
      const saved = {
        ...space,
        cap_maxima: Number(space.capacidad_max),
        cap_mesa: space.capacidad_mesa || null,
        cap_sillas: space.capacidad_sillas || null,
        incluye: space.equipamiento || []
      };
      if (index < 0) spaces.push(saved);
      else spaces[index] = { ...spaces[index], ...saved };
      localStorage.setItem(this.STORAGE_KEY_SPACES, JSON.stringify(spaces));
      this.logAudit('spaces', saved.id, index < 0 ? 'INSERT' : 'UPDATE', user, saved);
      return saved;
    }

    getPlans(activeOnly = true) {
      const raw = JSON.parse(localStorage.getItem(this.STORAGE_KEY_PLANS)) || SEED_DATA.plans;
      const seen = new Set();
      const plans = raw.filter(p => {
        if (!p || !p.id || seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
      });
      return activeOnly ? plans.filter(p => p.activo) : plans;
    }

    getPlan(planId) {
      return this.getPlans(false).find(p => p.id === planId);
    }

    savePlan(plan, user = 'admin') {
      const plans = this.getPlans(false);
      const index = plans.findIndex(item => item.id === plan.id);
      if (index < 0) plans.push(plan);
      else plans[index] = { ...plans[index], ...plan };
      localStorage.setItem(this.STORAGE_KEY_PLANS, JSON.stringify(plans));
      this.logAudit('plans', plan.id, index < 0 ? 'INSERT' : 'UPDATE', user, plan);
      return plan;
    }

    removePlan(planId, user = 'admin') {
      const plan = this.getPlan(planId);
      if (!plan) throw new Error('No se encontró el plan seleccionado.');
      plan.activo = false;
      this.savePlan(plan, user);
      return plan;
    }

    getPlanPeopleBounds(planId, unitId = null, desksCount = null) {
      const cleanDesks = Math.max(Number(desksCount) || 1, 1);
      if (planId === 'espacio-compartido-fijo' || planId === 'escritorio-fijo-oficina-privada') {
        return { min: 1, max: cleanDesks, defaultVal: cleanDesks };
      }
      if (planId === 'equipo-metrohub-4') {
        return { min: 1, max: 4, defaultVal: 4 };
      }
      if (planId === 'equipo-metrohub-6' || planId === 'equipo-metrohub-6-8') {
        const cap = Math.min(Math.max(Number(desksCount) || 6, 1), 6);
        return { min: 1, max: cap, defaultVal: cap };
      }
      if (unitId) {
        const unit = this.getPhysicalUnit(unitId);
        if (unit) {
          const maxCap = Math.max(Number(unit.capacidad_max) || 1, 1);
          return { min: 1, max: maxCap, defaultVal: Math.max(Number(unit.capacidad_min) || 1, 1) };
        }
      }
      const plan = this.getPlan(planId);
      if (plan && plan.unit_type) {
        let units = this.getPhysicalUnits(true, plan.unit_type);
        if (!units.length) units = this.getPhysicalUnits(false, plan.unit_type);
        if (units.length) {
          const maxs = units.map(u => Math.max(Number(u.capacidad_max) || 1, 1));
          return { min: 1, max: Math.max(...maxs), defaultVal: 1 };
        }
      }
      return { min: 1, max: 1, defaultVal: 1 };
    }

    getMetropolisTiers() {
      const settings = this.getSettings();
      if (settings && Array.isArray(settings.metropolis_tiers) && settings.metropolis_tiers.length) {
        return settings.metropolis_tiers;
      }
      return (SEED_DATA.metropolisTiers && SEED_DATA.metropolisTiers.length)
        ? SEED_DATA.metropolisTiers
        : [
          {
            id: 'hasta_25', label: 'Hasta 25 personas', shortLabel: 'Hasta 25 pers.',
            min_people: 1, max_people: 25, requiere_asesor: false,
            lun_vie: { tarifa_1h: 40, horas_umbral: 3, tarifa_desde_umbral: 34, tarifa_plana: null },
            sabado: { tarifa_1h: 50, horas_umbral: 3, tarifa_desde_umbral: 44, tarifa_plana: null }
          },
          {
            id: 'hasta_30', label: 'Hasta 30 personas', shortLabel: 'Hasta 30 pers.',
            min_people: 26, max_people: 30, requiere_asesor: false,
            lun_vie: { tarifa_1h: 55, horas_umbral: 3, tarifa_desde_umbral: 48, tarifa_plana: null },
            sabado: { tarifa_1h: 60, horas_umbral: 3, tarifa_desde_umbral: 58, tarifa_plana: null }
          },
          {
            id: 'mas_30', label: 'Más de 30 personas (hasta 190 pers.)', shortLabel: '31 a 190 pers.',
            min_people: 31, max_people: 190, requiere_asesor: true,
            lun_vie: { tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null },
            sabado: { tarifa_1h: null, horas_umbral: null, tarifa_desde_umbral: null, tarifa_plana: null }
          }
        ];
    }

    getMetropolisTier(tierId = null, peopleCount = null) {
      const tiers = this.getMetropolisTiers();
      if (tierId) {
        const found = tiers.find(t => t.id === tierId);
        if (found) return found;
      }
      if (peopleCount != null) {
        const p = Number(peopleCount);
        if (p > 30) return tiers.find(t => t.id === 'mas_30') || tiers[tiers.length - 1];
        if (p > 25) return tiers.find(t => t.id === 'hasta_30') || tiers[0];
      }
      return tiers[0];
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

    savePricingRule(rule, user = 'admin') {
      const rules = this.getPricingRules();
      const index = rules.findIndex(item => item.space_id === rule.space_id && item.tipo_dia === rule.tipo_dia);
      if (index < 0) rules.push(rule);
      else rules[index] = { ...rules[index], ...rule };
      localStorage.setItem(this.STORAGE_KEY_RULES, JSON.stringify(rules));
      this.logAudit('pricing_rules', `${rule.space_id}-${rule.tipo_dia}`, 'UPDATE', user, rule);
      return rule;
    }

    getBusinessHours() {
      const hours = JSON.parse(localStorage.getItem(this.STORAGE_KEY_BUSINESS_HOURS)) || SEED_DATA.businessHours;
      return hours.map(hour => ({
        ...hour,
        abierto: hour.abierto !== undefined ? Boolean(hour.abierto) : hour.day !== 0
      }));
    }

    updateBusinessHour(day, updates, user = 'admin') {
      const hours = this.getBusinessHours();
      const index = hours.findIndex(item => item.day === Number(day));
      if (index < 0) throw new Error('No se encontró el horario seleccionado.');
      hours[index] = { ...hours[index], ...updates };
      localStorage.setItem(this.STORAGE_KEY_BUSINESS_HOURS, JSON.stringify(hours));
      this.logAudit('business_hours', String(day), 'UPDATE', user, updates);
      return hours[index];
    }

    getHolidays() {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY_HOLIDAYS)) || SEED_DATA.holidays;
    }

    saveHoliday(date, description, user = 'admin') {
      const holidays = this.getHolidays();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('La fecha del feriado no es válida.');
      if (!holidays.includes(date)) holidays.push(date);
      localStorage.setItem(this.STORAGE_KEY_HOLIDAYS, JSON.stringify(holidays));
      this.logAudit('holidays', date, 'INSERT', user, { description });
      return { fecha: date, descripcion: description };
    }

    removeHoliday(date, user = 'admin') {
      localStorage.setItem(this.STORAGE_KEY_HOLIDAYS, JSON.stringify(
        this.getHolidays().filter(item => item !== date)
      ));
      this.logAudit('holidays', date, 'DELETE', user, {});
    }

    // --- DETERMINAR TIPO DE DÍA (America/Caracas) ---
    getTipoDia(dateStr) {
      const parts = dateStr.split('-');
      const dt = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      const dow = dt.getDay(); // 0 = Domingo, 6 = Sábado
      if (dow === 0) return 'domingo_feriado';
      if (this.getHolidays().includes(dateStr)) return 'feriado';
      if (dow === 6) return 'sabado';
      return 'lun_vie';
    }

    isBusinessDayOpen(dateStr) {
      const day = new Date(`${dateStr}T12:00:00`).getDay();
      const hours = this.getBusinessHours().find(item => item.day === day);
      return Boolean(hours && hours.abierto);
    }

    // --- REGLA Y MOTOR MATEMÁTICO DE CÁLCULO DE COTIZACIÓN (Sección 4) ---
    /**
     * Calcula la cotización exacta evaluando día por día y descontando horas abonadas (si aplica).
     * @param {string} spaceId - ID del espacio ('beijing', 'londres', etc.)
     * @param {Object} daysMap - Mapa { 'YYYY-MM-DD': [hora1, hora2, ...] }
     * @param {Object} options - { credit, availableCreditHours }
     */
    calculateReservationQuote(spaceId, daysMap, options = {}) {
      const space = this.getSpace(spaceId);
      const settings = this.getSettings();
      const rules = this.getPricingRules();

      if (!space) {
        return { error: 'Espacio no encontrado' };
      }

      let subtotalGeneral = 0;
      let totalHoursAllDays = 0;
      let requiresAdvisor = false;
      let advisorReasons = [];
      const daysBreakdown = [];

      let remainingCreditHours = Math.max(Number(options.availableCreditHours || 0), 0);
      let creditHoursApplied = 0;
      let excessHoursTotal = 0;

      const sortedEntries = Object.entries(daysMap || {}).sort(([a], [b]) => a.localeCompare(b));
      const metroTier = spaceId === 'gran-salon'
        ? this.getMetropolisTier(options.metropolisTier || null, options.peopleCount || null)
        : null;

      for (const [dateStr, hours] of sortedEntries) {
        if (!hours || hours.length === 0) continue;

        const hoursCount = hours.length;
        totalHoursAllDays += hoursCount;
        const tipoDia = this.getTipoDia(dateStr);

        let rule = rules.find(r => r.space_id === spaceId && r.tipo_dia === tipoDia && r.activo !== false);
        if (spaceId === 'gran-salon' && metroTier) {
          if (metroTier.requiere_asesor || (tipoDia !== 'lun_vie' && tipoDia !== 'sabado')) {
            rule = { space_id: spaceId, tipo_dia: tipoDia, tarifa_1h: null, requiere_asesor: true, activo: true };
          } else if (metroTier.id === 'hasta_25' && rule && !rule.requiere_asesor && rule.tarifa_1h != null) {
            // Respeta regla base sincronizada en pricing_rules
          } else if (metroTier[tipoDia]) {
            rule = {
              space_id: spaceId,
              tipo_dia: tipoDia,
              tarifa_1h: metroTier[tipoDia].tarifa_1h,
              horas_umbral: metroTier[tipoDia].horas_umbral,
              tarifa_desde_umbral: metroTier[tipoDia].tarifa_desde_umbral,
              tarifa_plana: metroTier[tipoDia].tarifa_plana,
              requiere_asesor: false,
              activo: true
            };
          }
        }
        if (!rule || rule.tarifa_1h === null || rule.requiere_asesor) {
          requiresAdvisor = true;
          advisorReasons.push(`Fecha ${dateStr}: tarifa sujeta a confirmación con un asesor.`);
          daysBreakdown.push({
            date: dateStr,
            tipoDia,
            hoursCount,
            hours,
            requiresAdvisor: true,
            note: 'Tarifa a confirmar con un asesor'
          });
          continue;
        }

        const coveredHere = Math.min(remainingCreditHours, hoursCount);
        remainingCreditHours -= coveredHere;
        creditHoursApplied += coveredHere;

        const billableCount = hoursCount - coveredHere;
        excessHoursTotal += billableCount;

        if (billableCount === 0) {
          daysBreakdown.push({
            date: dateStr,
            tipoDia,
            hoursCount,
            creditCoveredHours: coveredHere,
            billableHours: 0,
            hours,
            ratePerHour: 0,
            standardCost: 0,
            daySubtotal: 0,
            offerApplied: null,
            flatRateApplied: false,
            flatRateMax: rule.tarifa_plana,
            flatRateSavings: 0,
            totalDaySavings: 0
          });
          continue;
        }

        // 1. Evaluar si alcanza el umbral de oferta "desde N horas" sobre las horas excedentes a cobrar
        let ratePerHour = rule.tarifa_1h;
        let offerApplied = null;
        let offerSavings = 0;
        const standardCost = billableCount * rule.tarifa_1h;

        if (rule.horas_umbral && billableCount >= rule.horas_umbral && rule.tarifa_desde_umbral) {
          ratePerHour = rule.tarifa_desde_umbral;
          const offerCost = billableCount * rule.tarifa_desde_umbral;
          offerSavings = standardCost - offerCost;
          offerApplied = {
            threshold: rule.horas_umbral,
            reducedRate: rule.tarifa_desde_umbral,
            savings: offerSavings,
            label: `Con ${rule.horas_umbral} h o más, la hora baja a $${rule.tarifa_desde_umbral} (Ahorras $${offerSavings.toFixed(2)})`
          };
        }

        let dayCost = billableCount * ratePerHour;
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
          creditCoveredHours: coveredHere,
          billableHours: billableCount,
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
          creditHoursApplied,
          excessHours: excessHoursTotal,
          daysBreakdown
        };
      }

      const subtotalFixed = Math.round(subtotalGeneral * 100) / 100;
      const ivaAlicuota = settings.iva_alicuota;
      const ivaMonto = Math.round((subtotalFixed * (ivaAlicuota / 100)) * 100) / 100;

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
        creditHoursApplied,
        excessHours: excessHoursTotal,
        daysBreakdown
      };
    }

    // --- CONSULTA PÚBLICA SEGURA: HORAS OCUPADAS ---
    getOccupiedSlots(spaceId, dateStr) {
      return this.remoteOccupancy[`${spaceId}:${dateStr}`] || [];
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

  }

  // Instanciar globalmente
  window.metroHubDB = new MetroHubDB();

})(window);
