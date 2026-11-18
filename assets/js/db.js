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
      this.STORAGE_KEY_AUDIT = 'metrohub_real_audit_log_v2';
      this.STORAGE_KEY_SETTINGS = 'metrohub_real_settings_v2';
      this.STORAGE_KEY_SPACES = 'metrohub_real_spaces_v2';
      this.STORAGE_KEY_RULES = 'metrohub_real_pricing_rules_v2';
      this.remoteOccupancy = {};
      this.supabase = this.createSupabaseClient();

      this.init();
    }

    createSupabaseClient() {
      const config = window.METROHUB_SUPABASE_CONFIG || {};
      if (!window.supabase || !config.url || !config.anonKey) return null;
      return window.supabase.createClient(config.url, config.anonKey);
    }

    isSupabaseConfigured() {
      return Boolean(this.supabase);
    }

    async getSession() {
      if (!this.supabase) return null;
      const { data, error } = await this.supabase.auth.getSession();
      if (error) throw error;
      return data.session;
    }

    async getProfile(userId) {
      if (!this.supabase) throw new Error('Supabase no está configurado.');
      const { data, error } = await this.supabase.from('profiles')
        .select('id, nombre, email, telefono, rol')
        .eq('id', userId)
        .single();
      if (error) throw error;
      return data;
    }

    async requestEmailCode(email, profile, createAccount) {
      if (!this.supabase) throw new Error('El servicio de cuentas no está configurado. Contacta a METRO-HUB.');
      const { error } = await this.supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: createAccount,
          data: createAccount ? {
            nombre: profile.nombre,
            telefono: profile.telefono
          } : undefined
        }
      });
      if (error) throw error;
    }

    async verifyEmailCode(email, token) {
      if (!this.supabase) throw new Error('El servicio de cuentas no está configurado. Contacta a METRO-HUB.');
      const { data, error } = await this.supabase.auth.verifyOtp({ email, token, type: 'email' });
      if (error) throw error;
      return data.session;
    }

    async signInAdmin(email, password) {
      if (!this.supabase) throw new Error('Supabase no está configurado.');
      const { data, error } = await this.supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      try {
        const profile = await this.getProfile(data.user.id);
        if (profile.rol === 'admin') return { session: data.session, profile };
        throw new Error('Esta cuenta no tiene permisos de administración.');
      } catch (profileError) {
        await this.supabase.auth.signOut();
        throw profileError;
      }
    }

    async signOut() {
      if (!this.supabase) throw new Error('Supabase no está configurado.');
      const { error } = await this.supabase.auth.signOut();
      if (error) throw error;
    }

    async createAuthenticatedReservation(bookingData) {
      if (!this.supabase) return { error: 'Supabase no está configurado. No se guardó la reserva.' };
      const session = await this.getSession();
      if (!session) return { error: 'Inicia sesión antes de confirmar la reserva.' };
      const dates = Object.entries(bookingData.daysMap || {})
        .filter(([, hours]) => hours && hours.length)
        .sort(([a], [b]) => a.localeCompare(b));
      if (!dates.length) return { error: 'Selecciona al menos una hora disponible.' };
      const today = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Caracas', year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(new Date()).reduce((result, part) => {
        result[part.type] = part.value;
        return result;
      }, {});
      const todayKey = `${today.year}-${today.month}-${today.day}`;
      const [year, month, day] = todayKey.split('-').map(Number);
      const lastDayOfMaxMonth = new Date(Date.UTC(year + 1, month, 0)).getUTCDate();
      const maxDate = `${year + 1}-${String(month).padStart(2, '0')}-${String(Math.min(day, lastDayOfMaxMonth)).padStart(2, '0')}`;
      if (dates.some(([date]) => date < todayKey || date > maxDate)) {
        return { error: 'Las fechas de la reserva deben estar entre hoy y un año hacia el futuro.' };
      }

      const quote = this.calculateReservationQuote(bookingData.space_id, bookingData.daysMap);
      if (quote.error) return { error: quote.error };
      const firstHour = Math.min(...dates[0][1]);
      const lastHour = Math.max(...dates[dates.length - 1][1]) + 1;
      const start = `${dates[0][0]}T${String(firstHour).padStart(2, '0')}:00:00-04:00`;
      const end = `${dates[dates.length - 1][0]}T${String(lastHour).padStart(2, '0')}:00:00-04:00`;
      const hoursTotal = dates.reduce((sum, [, hours]) => sum + hours.length, 0);
      const { data, error } = await this.supabase.from('reservations').insert({
        user_id: session.user.id,
        space_id: bookingData.space_id,
        tipo: 'hour',
        fecha_inicio: start,
        fecha_fin: end,
        horas_total: hoursTotal,
        days_map: bookingData.daysMap,
        personas: bookingData.personas,
        cliente_nombre: bookingData.cliente_nombre,
        cliente_email: session.user.email,
        cliente_telefono: bookingData.cliente_telefono,
        cliente_cedula: bookingData.cliente_cedula,
        cliente_tipo: bookingData.cliente_tipo || 'individual',
        empresa_nombre: bookingData.empresa_nombre || null,
        empresa_rif: bookingData.empresa_rif || null,
        comentarios: bookingData.comentarios || '',
        terminos_version: '1.0'
      }).select('*').single();
      if (error) return { error: this.translateDatabaseError(error) };
      this.remoteOccupancy = {};
      return { success: true, reservation: this.normalizeReservation(data, quote) };
    }

    async getUserReservations(userId) {
      if (!this.supabase) throw new Error('Supabase no está configurado.');
      const { data, error } = await this.supabase.from('reservations')
        .select('*')
        .eq('user_id', userId)
        .order('creada_en', { ascending: false });
      if (error) throw error;
      return data.map(row => this.normalizeReservation(row));
    }

    async getAdminReservations() {
      if (!this.supabase) throw new Error('Supabase no está configurado.');
      const { data, error } = await this.supabase.from('reservations')
        .select('*')
        .order('creada_en', { ascending: false });
      if (error) throw error;
      return data.map(row => this.normalizeReservation(row));
    }

    async updateReservationStatusRemote(id, status) {
      if (!this.supabase) throw new Error('Supabase no está configurado.');
      const { error } = await this.supabase.from('reservations')
        .update({ estado: status })
        .eq('id', id);
      if (error) throw error;
    }

    async loadOccupiedSlots(spaceId, dateStr) {
      const cacheKey = `${spaceId}:${dateStr}`;
      if (!this.supabase) {
        this.remoteOccupancy[cacheKey] = this.getOccupiedSlots(spaceId, dateStr);
        return this.remoteOccupancy[cacheKey];
      }
      const { data, error } = await this.supabase.rpc('get_occupied_slots', {
        p_space_id: spaceId,
        p_date_start: dateStr,
        p_date_end: dateStr
      });
      if (error) throw error;
      const occupied = [];
      (data || []).forEach(slot => {
        const start = new Date(slot.inicio);
        const end = new Date(slot.fin);
        const startHour = Number(new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/Caracas', hour: '2-digit', hourCycle: 'h23'
        }).format(start));
        const endHour = Number(new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/Caracas', hour: '2-digit', hourCycle: 'h23'
        }).format(end));
        for (let hour = startHour; hour < endHour; hour++) occupied.push(hour);
      });
      this.remoteOccupancy[cacheKey] = [...new Set(occupied)].sort((a, b) => a - b);
      return this.remoteOccupancy[cacheKey];
    }

    hasLoadedOccupiedSlots(spaceId, dateStr) {
      return Object.prototype.hasOwnProperty.call(this.remoteOccupancy, `${spaceId}:${dateStr}`);
    }

    normalizeReservation(row, quote) {
      const space = row.space_id ? this.getSpace(row.space_id) : null;
      return {
        ...row,
        codigo: row.codigo,
        space_name: space ? space.nombre : row.space_name || 'Espacio METRO-HUB',
        total: Number(row.total || (quote && quote.total) || 0),
        subtotal: Number(row.subtotal || (quote && quote.subtotal) || 0),
        monto_iva: Number(row.monto_iva || (quote && quote.ivaMonto) || 0),
        fecha_primera: row.fecha_inicio
          ? new Intl.DateTimeFormat('en-CA', {
            timeZone: 'America/Caracas', year: 'numeric', month: '2-digit', day: '2-digit'
          }).format(new Date(row.fecha_inicio))
          : '',
        creada_en: row.creada_en || row.created_at
      };
    }

    translateDatabaseError(error) {
      if (error.code === '23P01' || error.code === '23505') {
        return 'Ese horario acaba de ser reservado. Actualiza la disponibilidad y elige otro horario.';
      }
      return error.message || 'No se pudo guardar la reserva.';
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
