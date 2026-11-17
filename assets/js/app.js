/**
 * METRO-HUB - Controlador Principal de la Aplicación (Fase de Pulido)
 * Integración con db.js (Base de datos real con CERO reservas iniciales),
 * Rediseño de disponibilidad de sala única, cálculo con ofertas e IVA (16%),
 * validaciones estrictas de invitado sin contraseñas, términos v1.0 y panel admin.
 */

document.addEventListener('DOMContentLoaded', () => {
  const db = window.metroHubDB;

  // --- ESTADO GLOBAL DE LA INTERFAZ ---
  const state = {
    currentView: 'landing', // 'landing', 'booking', 'reservations', 'admin', 'terminos'
    adminAuthenticated: false,
    adminUser: { email: 'admin@metrohubs.net', role: 'admin' },

    // Estado del flujo de reserva
    booking: {
      currentStep: 1,
      rentalType: 'hour', // 'hour', 'day', 'month'
      selectedSpaceId: 'beijing', // Sala por defecto
      selectedPlanId: null,
      selectedDate: getInitialDate(),
      daysMap: {}, // { 'YYYY-MM-DD': [10, 11, 12] }
      peopleCount: 1,
      
      // Formulario de invitado (Sin contraseña)
      customer: {
        clientType: 'individual',
        fullName: '',
        email: '',
        phone: '+58',
        docId: '',
        companyName: '',
        companyRif: '',
        comments: '',
        termsAccepted: false,
        honeypot: ''
      },

      // Última pre-reserva confirmada en sesión
      confirmedReservation: null
    },

    // Estado de Mis Reservas (búsqueda de invitado)
    lookup: {
      code: '',
      email: '',
      foundReservation: null,
      searched: false
    },

    // Filtros de administración
    adminFilters: {
      status: 'all',
      spaceId: 'all',
      search: ''
    }
  };

  // Helper para fecha inicial (Hoy en America/Caracas o mañana si es tarde)
  function getInitialDate() {
    const now = new Date();
    // Formato YYYY-MM-DD
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  // Inicializar días seleccionados por defecto para la primera sala
  state.booking.daysMap[state.booking.selectedDate] = [10]; // 1 hora por defecto (10:00 am)

  // --- ICONOS SVG REUTILIZABLES ---
  function getIcon(name, size = 18, className = "") {
    const icons = {
      'wifi': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M5 12.55a11 11 0 0 1 14.08 0"></path><path d="M1.42 9a16 16 0 0 1 21.16 0"></path><path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path><line x1="12" y1="20" x2="12.01" y2="20"></line></svg>`,
      'coffee': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>`,
      'phone-call': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`,
      'printer': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>`,
      'users': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
      'table': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><rect x="3" y="5" width="18" height="14" rx="2"></rect><line x1="3" y1="10" x2="21" y2="10"></line><line x1="10" y1="10" x2="10" y2="19"></line></svg>`,
      'chair': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M6 3v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3"></path><path d="M6 10h12"></path><path d="M7 16v5"></path><path d="M17 16v5"></path></svg>`,
      'check': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="${className}"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
      'arrow-right': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`,
      'calendar': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`,
      'clock': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
      'whatsapp': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" class="${className}"><path d="M17.472 14.382c-.301-.15-1.782-.879-2.058-.98-.276-.1-.476-.15-.677.15-.2.301-.776.98-.952 1.18-.175.201-.351.226-.652.075-.3-.151-1.27-.468-2.42-1.493-.895-.798-1.5-1.784-1.675-2.085-.176-.3-.019-.463.132-.613.135-.135.3-.351.451-.527.15-.176.2-.301.3-.502.1-.201.05-.376-.025-.526-.075-.151-.677-1.632-.928-2.234-.244-.587-.492-.507-.677-.516-.175-.008-.376-.01-.577-.01-.2 0-.526.075-.802.376-.275.301-1.052 1.029-1.052 2.508 0 1.48 1.077 2.909 1.228 3.11.15.201 2.12 3.238 5.136 4.542.717.31 1.277.496 1.713.634.72.229 1.375.197 1.893.119.578-.087 1.782-.728 2.033-1.43.25-.702.25-1.304.175-1.43-.075-.125-.276-.2-.577-.35zM12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.176L2 22l4.982-1.408A9.957 9.957 0 0 0 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.2a8.17 8.17 0 0 1-4.22-1.168l-.303-.18-2.96.837.842-2.885-.198-.316A8.18 8.18 0 0 1 3.8 12c0-4.522 3.678-8.2 8.2-8.2 4.522 0 8.2 3.678 8.2 8.2 0 4.522-3.678 8.2-8.2 8.2z"/></svg>`,
      'shield': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
      'search': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`
    };
    return icons[name] || '';
  }

  // --- ENRUTAMIENTO Y VISTAS ---
  function navigateTo(viewName, scrollIntoSectionId = null) {
    state.currentView = viewName;

    const views = {
      'landing': document.getElementById('view-landing'),
      'booking': document.getElementById('view-booking'),
      'reservations': document.getElementById('view-reservations'),
      'admin': document.getElementById('view-admin'),
      'terminos': document.getElementById('view-terminos')
    };

    // Ocultar todas las vistas
    Object.values(views).forEach(v => { if (v) v.style.display = 'none'; });

    // Mostrar la vista activa
    if (viewName === 'landing' || viewName === 'spaces' || viewName === 'planes' || viewName === 'contacto') {
      if (views.landing) views.landing.style.display = 'block';
      if (scrollIntoSectionId) {
        setTimeout(() => {
          const el = document.getElementById(scrollIntoSectionId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (viewName === 'booking') {
      if (views.booking) views.booking.style.display = 'block';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderBookingFlow();
    } else if (viewName === 'reservations') {
      if (views.reservations) views.reservations.style.display = 'block';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderGuestLookup();
    } else if (viewName === 'admin') {
      if (views.admin) views.admin.style.display = 'block';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderAdminPanel();
    } else if (viewName === 'terminos') {
      openTermsModal();
    }

    // Actualizar nav links
    document.querySelectorAll('[data-nav]').forEach(link => {
      const target = link.getAttribute('data-nav');
      if (target === viewName) link.classList.add('active');
      else link.classList.remove('active');
    });

    closeMobileDrawer();
  }

  // Exponer navigateTo en window para navegación desde botones u onclick
  window.navigateTo = navigateTo;

  // Mobile Drawer
  const hamburgerBtn = document.getElementById('btn-hamburger');
  const drawerOverlay = document.getElementById('mobile-drawer-overlay');
  const drawer = document.getElementById('mobile-drawer');
  const drawerCloseBtn = document.getElementById('btn-drawer-close');

  function openMobileDrawer() {
    if (hamburgerBtn) hamburgerBtn.classList.add('open');
    if (drawerOverlay) drawerOverlay.classList.add('active');
    if (drawer) drawer.classList.add('active');
  }

  function closeMobileDrawer() {
    if (hamburgerBtn) hamburgerBtn.classList.remove('open');
    if (drawerOverlay) drawerOverlay.classList.remove('active');
    if (drawer) drawer.classList.remove('active');
  }

  if (hamburgerBtn) hamburgerBtn.addEventListener('click', () => {
    if (hamburgerBtn.classList.contains('open')) closeMobileDrawer();
    else openMobileDrawer();
  });
  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeMobileDrawer);
  if (drawerOverlay) drawerOverlay.addEventListener('click', closeMobileDrawer);

  document.addEventListener('click', (e) => {
    const navEl = e.target.closest('[data-nav]');
    if (navEl) {
      e.preventDefault();
      const target = navEl.getAttribute('data-nav');
      const section = navEl.getAttribute('data-section');
      navigateTo(target, section);
    }
  });

  // --- CATÁLOGO REAL EN LA LANDING ---
  function renderSpacesCatalog(filter = 'all') {
    const container = document.getElementById('spaces-cards-grid');
    if (!container) return;

    let spaces = db.getSpaces(true);
    if (filter === 'salas') {
      spaces = spaces.filter(s => s.tipo === 'sala');
    } else if (filter === 'eventos') {
      spaces = spaces.filter(s => s.tipo === 'social' || s.tipo === 'conferencia');
    }

    container.innerHTML = spaces.map(s => {
      // Regla de tarifas para mostrar "Desde $X/h"
      let rateBadge = "";
      if (s.id === 'beijing') rateBadge = "Desde $10/h";
      else if (s.id === 'londres' || s.id === 'tokio' || s.id === 'berlin') rateBadge = "Desde $30/h";
      else if (s.id === 'area-social') rateBadge = "Desde $40/h";
      else if (s.id === 'gran-salon') rateBadge = "Tarifa a consultar";

      // Capacidad con mesa y sillas si están cargadas
      let capDetails = `<span>${getIcon('users', 14)} Máx. ${s.cap_maxima} personas</span>`;
      if (s.cap_mesa) {
        capDetails += `<span class="cap-badge-chip">${getIcon('table', 13)} Mesa: ${s.cap_mesa}</span>`;
      }
      if (s.cap_sillas) {
        capDetails += `<span class="cap-badge-chip">${getIcon('chair', 13)} Sillas: ${s.cap_sillas}</span>`;
      }

      const includesHtml = s.incluye.slice(0, 3).map(inc => `
        <div class="space-card-include-item">
          <span class="space-card-include-icon">${getIcon('check', 14)}</span>
          <span>${inc}</span>
        </div>
      `).join('');

      return `
        <div class="space-card" data-space-id="${s.id}">
          <div class="space-card-image-wrap">
            <img src="${s.fotos[0] || 'assets/img/sala-reuniones.jpg'}" alt="${s.nombre}" class="space-card-image" loading="lazy" />
            <span class="space-card-badge">${rateBadge}</span>
          </div>
          <div class="space-card-body">
            <h3 class="space-card-title">${s.nombre}</h3>
            <div class="picker-card-caps">
              ${capDetails}
            </div>
            <p class="space-card-desc">${s.descripcion}</p>
            <div class="space-card-includes-list">
              ${includesHtml}
            </div>
            <div class="space-card-footer">
              <div class="space-card-price-block">
                <span class="space-card-price-value">${rateBadge}</span>
                <span class="space-card-price-period">${s.id === 'gran-salon' ? 'A confirmar con asesor' : '+ IVA (16%)'}</span>
              </div>
              <button class="btn btn-primary-darktext btn-sm" onclick="window.startBookingRoom('${s.id}')">
                Ver disponibilidad
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  window.startBookingRoom = function(spaceId) {
    state.booking.rentalType = 'hour';
    state.booking.selectedSpaceId = spaceId;
    const sp = db.getSpace(spaceId);
    if (sp) {
      state.booking.peopleCount = Math.min(state.booking.peopleCount || 2, sp.cap_maxima);
    }
    state.booking.currentStep = 2; // Lleva directamente a disponibilidad de ESA sala
    navigateTo('booking');
  };

  // --- NÚCLEO: MOTOR DE RESERVA (STEPPER CON ANCHO UNIFORME --ancho-reserva) ---
  function renderBookingFlow() {
    renderStepperHeader();

    const container = document.getElementById('booking-step-content');
    if (!container) return;

    const step = state.booking.currentStep;
    if (step === 1) renderStep1(container);
    else if (step === 2) renderStep2(container);
    else if (step === 3) renderStep3(container);
    else if (step === 4) renderStep4(container);
    else if (step === 5) renderStep5(container);
  }

  function renderStepperHeader() {
    const step = state.booking.currentStep;
    document.querySelectorAll('.stepper-item').forEach((item, index) => {
      const idx = index + 1;
      item.classList.remove('active', 'completed');
      if (idx === step) item.classList.add('active');
      else if (idx < step) item.classList.add('completed');
    });

    const stepTitles = ["Plan o Espacio", "Disponibilidad", "Cotización", "Tus Datos", "Confirmación"];
    const mobileStepNum = document.getElementById('stepper-mobile-step-num');
    const mobileStepTitle = document.getElementById('stepper-mobile-step-title');
    const mobileProgress = document.getElementById('stepper-mobile-progress-fill');
    if (mobileStepNum) mobileStepNum.textContent = `Paso ${step} de 5`;
    if (mobileStepTitle) mobileStepTitle.textContent = stepTitles[step - 1];
    if (mobileProgress) mobileProgress.style.width = `${(step / 5) * 100}%`;
  }

  // --- PASO 1: SELECCIÓN DE SALA O PLAN ---
  function renderStep1(container) {
    const spaces = db.getSpaces(true);
    const selectedId = state.booking.selectedSpaceId;

    const cardsHtml = spaces.map(s => {
      const isSelected = s.id === selectedId;
      let capDetails = `<span>${getIcon('users', 14)} Máx. ${s.cap_maxima}p</span>`;
      if (s.cap_mesa) capDetails += `<span class="cap-badge-chip">${getIcon('table', 12)} Mesa: ${s.cap_mesa}</span>`;
      if (s.cap_sillas) capDetails += `<span class="cap-badge-chip">${getIcon('chair', 12)} Sillas: ${s.cap_sillas}</span>`;

      return `
        <div class="picker-card ${isSelected ? 'selected' : ''}" onclick="window.selectRoomStep1('${s.id}')">
          <div class="picker-card-check">${isSelected ? getIcon('check', 14) : ''}</div>
          <h3 class="picker-card-title">${s.nombre}</h3>
          <div class="picker-card-caps">${capDetails}</div>
          <p class="picker-card-desc">${s.descripcion}</p>
          <div style="font-size: 0.75rem; color: var(--color-primary-dark); font-weight: 700; margin-top: auto;">
            Alquiler por hora · Disponibilidad en tiempo real
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="booking-main-card">
        <div class="brand-bar-left" style="margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; text-transform: uppercase;">
            Paso 1: Selecciona el espacio a reservar
          </h2>
          <p style="font-size: 0.875rem; color: var(--color-neutral-muted);">
            Elige la sala para consultar su calendario de disponibilidad exclusivo.
          </p>
        </div>

        <div class="plan-picker-grid">
          ${cardsHtml}
        </div>

        <div style="margin-top: 2rem; display: flex; justify-content: flex-end;">
          <button class="btn btn-primary btn-lg" onclick="window.goToStep(2)">
            Continuar a disponibilidad ${getIcon('arrow-right', 18)}
          </button>
        </div>
      </div>
    `;
  }

  window.selectRoomStep1 = function(spaceId) {
    state.booking.selectedSpaceId = spaceId;
    const sp = db.getSpace(spaceId);
    if (sp) {
      state.booking.peopleCount = Math.min(state.booking.peopleCount || 2, sp.cap_maxima);
    }
    renderBookingFlow();
  };

  // --- PASO 2: REDISEÑO DE DISPONIBILIDAD PARA LA SALA ELEGIDA ---
  function renderStep2(container) {
    const spaceId = state.booking.selectedSpaceId;
    const space = db.getSpace(spaceId) || db.getSpaces(true)[0];
    const selectedDate = state.booking.selectedDate;
    const currentDateHours = state.booking.daysMap[selectedDate] || [];

    // 1. Tarjeta resumen superior de la sala
    let capPills = `<span class="cap-badge-chip">${getIcon('users', 14)} Máx. ${space.cap_maxima} personas</span>`;
    if (space.cap_mesa) capPills += `<span class="cap-badge-chip">${getIcon('table', 13)} Mesa: ${space.cap_mesa}</span>`;
    if (space.cap_sillas) capPills += `<span class="cap-badge-chip">${getIcon('chair', 13)} Sillas: ${space.cap_sillas}</span>`;

    const includesShort = space.incluye.slice(0, 4).map(i => `<span>• ${i}</span>`).join(' ');

    const bannerHtml = `
      <div class="room-summary-banner">
        <img src="${space.fotos[0] || 'assets/img/sala-reuniones.jpg'}" alt="${space.nombre}" class="room-summary-thumb" />
        <div class="room-summary-info">
          <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            <h3 class="room-summary-title">${space.nombre}</h3>
            <span class="room-summary-rate-pill">${getRoomRatePillText(space.id)}</span>
          </div>
          <div class="room-summary-caps">${capPills}</div>
          <div class="room-summary-includes">${includesShort}</div>
        </div>
        <button class="btn-change-room" onclick="window.openRoomSwitcherModal()">
          🔄 Cambiar sala
        </button>
      </div>
    `;

    // 2. Tira semanal de fechas
    const dateStripHtml = renderDateStrip(selectedDate);

    // 3. Bloques táctiles de 1 hora
    const hoursGridHtml = renderHourBlocks(space.id, selectedDate, currentDateHours);

    // 4. Panel lateral "Tu Selección"
    const selectionPanelHtml = renderSelectionSidebar(space, selectedDate);

    container.innerHTML = `
      <div class="booking-main-card">
        <div class="brand-bar-left" style="margin-bottom: 1.25rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; text-transform: uppercase;">
            Paso 2: Disponibilidad de ${space.nombre}
          </h2>
          <p style="font-size: 0.875rem; color: var(--color-neutral-muted);">
            Visualiza las horas operativas en tiempo real. Toca un bloque para seleccionarlo o agregar horas consecutivas.
          </p>
        </div>

        ${bannerHtml}

        <div class="availability-grid-layout">
          <!-- Columna Izquierda: Fecha y Horas táctiles -->
          <div class="availability-main-col">
            ${dateStripHtml}

            <!-- Leyenda accesible -->
            <div class="slots-legend">
              <div class="legend-chip"><div class="legend-square available"></div><span>Disponible</span></div>
              <div class="legend-chip"><div class="legend-square occupied"></div><span>Ocupada (con etiqueta)</span></div>
              <div class="legend-chip"><div class="legend-square selected"></div><span>Seleccionada (Naranja)</span></div>
              <div class="legend-chip"><div class="legend-square closed"></div><span>Cerrada</span></div>
            </div>

            <!-- Bloques de horas -->
            <div class="hours-blocks-grid">
              ${hoursGridHtml}
            </div>

            <div style="font-size: 0.8rem; color: var(--color-neutral-muted); margin-top: 0.5rem;">
              💡 <em>Puedes cambiar de día en la tira superior para incluir más fechas en tu misma solicitud.</em>
            </div>
          </div>

          <!-- Columna Derecha: Panel "Tu Selección" (Sticky y centrado) -->
          <aside class="selection-sidebar-panel" id="selection-sidebar-panel">
            ${selectionPanelHtml}
          </aside>
        </div>

        <!-- Botones de navegación inferiores -->
        <div style="margin-top: 2.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 1px solid var(--color-neutral-border-subtle); padding-top: 1.5rem;">
          <button class="btn btn-outline" onclick="window.goToStep(1)">
            ← Volver al catálogo
          </button>
          <button class="btn btn-primary btn-lg" onclick="window.advanceStep()">
            Continuar a cotización ${getIcon('arrow-right', 18)}
          </button>
        </div>
      </div>
    `;

    renderMobileBottomBar(space);
  }

  function getRoomRatePillText(spaceId) {
    if (spaceId === 'beijing') return "Lun–Vie: $15/h · Desde 2h: $10/h";
    if (spaceId === 'londres' || spaceId === 'tokio' || spaceId === 'berlin') return "Lun–Vie: $35/h · Desde 2h: $30/h · Plana: $250";
    if (spaceId === 'area-social') return "Lun–Vie: $55/h · Desde 3h: $40/h";
    if (spaceId === 'gran-salon') return "Tarifa a confirmar con asesor";
    return "";
  }

  // Tira semanal interactiva
  function renderDateStrip(currentDateStr) {
    const parts = currentDateStr.split('-');
    const currentDt = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));

    // Generar 7 días centrados
    const dows = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    let pills = '';

    for (let i = 0; i < 7; i++) {
      const dt = new Date(currentDt);
      dt.setDate(dt.getDate() + i);
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, '0');
      const d = String(dt.getDate()).padStart(2, '0');
      const dateKey = `${y}-${m}-${d}`;
      const isActive = dateKey === currentDateStr;
      const dowIndex = dt.getDay();
      const tipoDia = db.getTipoDia(dateKey);

      let tagLabel = "Lun–Vie";
      if (tipoDia === 'sabado') tagLabel = "Sábado";
      else if (tipoDia === 'domingo_feriado') tagLabel = "Dom/Fer";

      pills += `
        <button class="date-pill-btn ${isActive ? 'active' : ''}" onclick="window.selectDatePill('${dateKey}')">
          <span class="date-pill-dow">${dows[dowIndex]}</span>
          <span class="date-pill-day">${d}</span>
          <span class="date-pill-tag">${tagLabel}</span>
        </button>
      `;
    }

    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const currentMonthLabel = `${monthNames[currentDt.getMonth()]} ${currentDt.getFullYear()}`;

    return `
      <div class="date-strip-container">
        <div class="date-strip-header">
          <div class="date-strip-title">📅 ${currentMonthLabel}</div>
          <div style="display: flex; gap: 4px;">
            <button class="date-strip-nav-btn" onclick="window.shiftDateStrip(-1)" title="Día anterior">‹</button>
            <button class="date-strip-nav-btn" onclick="window.shiftDateStrip(1)" title="Día siguiente">›</button>
          </div>
        </div>
        <div class="date-pills-row">
          ${pills}
        </div>
      </div>
    `;
  }

  window.selectDatePill = function(dateStr) {
    state.booking.selectedDate = dateStr;
    renderBookingFlow();
  };

  window.shiftDateStrip = function(offset) {
    const parts = state.booking.selectedDate.split('-');
    const dt = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
    dt.setDate(dt.getDate() + offset);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    state.booking.selectedDate = `${y}-${m}-${d}`;
    renderBookingFlow();
  };

  // Bloques de 1 hora del día elegido
  function renderHourBlocks(spaceId, dateStr, selectedHours) {
    const occupied = db.getOccupiedSlots(spaceId, dateStr);
    const tipoDia = db.getTipoDia(dateStr);
    
    // Horarios oficiales: Lun-Vie 8:00 a 21:00; Sáb-Dom 9:00 a 20:00
    const startHour = (tipoDia === 'sabado' || tipoDia === 'domingo_feriado') ? 9 : 8;
    const endHour = (tipoDia === 'sabado' || tipoDia === 'domingo_feriado') ? 20 : 21;

    let blocksHtml = '';
    for (let h = 8; h <= 20; h++) {
      const isWithinOperating = h >= startHour && h < endHour;
      const isOccupied = occupied.includes(h);
      const isSelected = selectedHours.includes(h);

      const startTimeStr = `${String(h).padStart(2, '0')}:00`;
      const endTimeStr = `${String(h + 1).padStart(2, '0')}:00`;

      if (!isWithinOperating) {
        blocksHtml += `
          <button class="hour-block-btn status-closed" disabled aria-label="${startTimeStr} Fuera de horario">
            <span class="hour-block-time">${startTimeStr} - ${endTimeStr}</span>
            <span class="hour-block-label">Fuera de horario</span>
          </button>
        `;
      } else if (isOccupied) {
        blocksHtml += `
          <button class="hour-block-btn status-occupied" disabled aria-label="${startTimeStr} Ocupada">
            <span class="hour-block-time">${startTimeStr} - ${endTimeStr}</span>
            <span class="hour-block-label">🔒 Ocupada</span>
          </button>
        `;
      } else if (isSelected) {
        blocksHtml += `
          <button class="hour-block-btn status-selected" onclick="window.toggleHourBlock(${h})" aria-label="${startTimeStr} Seleccionada">
            <span class="hour-block-time">${startTimeStr} - ${endTimeStr}</span>
            <span class="hour-block-label">✓ Seleccionada</span>
          </button>
        `;
      } else {
        blocksHtml += `
          <button class="hour-block-btn status-available" onclick="window.toggleHourBlock(${h})" aria-label="${startTimeStr} Disponible">
            <span class="hour-block-time">${startTimeStr} - ${endTimeStr}</span>
            <span class="hour-block-label">Disponible</span>
          </button>
        `;
      }
    }
    return blocksHtml;
  }

  window.toggleHourBlock = function(hour) {
    const d = state.booking.selectedDate;
    if (!state.booking.daysMap[d]) state.booking.daysMap[d] = [];

    const hours = state.booking.daysMap[d];
    const idx = hours.indexOf(hour);

    if (idx >= 0) {
      hours.splice(idx, 1);
      if (hours.length === 0) delete state.booking.daysMap[d];
    } else {
      // Selección intuitiva: agregar hora y ordenar
      hours.push(hour);
      hours.sort((a, b) => a - b);
    }
    renderBookingFlow();
  };

  // Panel lateral "Tu Selección" (Calcula en tiempo real con db.calculateReservationQuote)
  function renderSelectionSidebar(space, selectedDate) {
    const quote = db.calculateReservationQuote(space.id, state.booking.daysMap);
    const b = state.booking;

    // Resumen de fechas y horas
    const daysKeys = Object.keys(b.daysMap);
    let datesSummaryHtml = "";
    if (daysKeys.length === 0) {
      datesSummaryHtml = `<span style="color: var(--color-neutral-muted);">Ninguna hora seleccionada</span>`;
    } else {
      datesSummaryHtml = daysKeys.map(d => {
        const hs = b.daysMap[d];
        if (!hs || hs.length === 0) return '';
        const hsFormatted = hs.map(h => `${h}:00`).join(', ');
        return `<div><strong>${d}:</strong> ${hs.length} h (${hsFormatted})</div>`;
      }).join('');
    }

    // Aportar avisos de ofertas aplicadas
    let offerCallouts = '';
    if (quote.daysBreakdown && quote.daysBreakdown.length > 0) {
      quote.daysBreakdown.forEach(day => {
        if (day.offerApplied) {
          offerCallouts += `
            <div class="offer-applied-notice">
              ✨ <strong>Oferta aplicada (${day.date}):</strong> ${day.offerApplied.label}
            </div>
          `;
        }
        if (day.flatRateApplied) {
          offerCallouts += `
            <div class="flat-rate-notice">
              ⭐ <strong>Tarifa plana aplicada (${day.date}):</strong> Tope $${day.flatRateMax}. Ahorro de $${day.flatRateSavings.toFixed(2)} adicionales.
            </div>
          `;
        }
      });
    }

    // Stepper de personas limitado estrictamente por cap_maxima
    const currentPeople = Math.min(b.peopleCount || 1, space.cap_maxima);
    b.peopleCount = currentPeople;

    let priceDisplay = '';
    if (quote.requiresAdvisor) {
      priceDisplay = `
        <div style="color: var(--color-primary-dark); font-weight: 700; font-size: 0.9rem;">
          Tarifa a confirmar con un asesor
        </div>
      `;
    } else {
      priceDisplay = `
        <div class="selection-price-box">
          <div class="selection-price-line">
            <span>Subtotal horas:</span>
            <span>$${quote.subtotal.toFixed(2)}</span>
          </div>
          <div class="selection-price-line">
            <span>IVA (${quote.ivaAlicuota}%):</span>
            <span>+$${quote.ivaMonto.toFixed(2)}</span>
          </div>
          ${quote.igtfActivo ? `
            <div class="selection-price-line">
              <span>IGTF (${quote.igtfPorcentaje}%):</span>
              <span>+$${quote.igtfMonto.toFixed(2)}</span>
            </div>
          ` : ''}
          <div class="selection-price-line total-line">
            <span>Total USD:</span>
            <span class="selection-price-amount">$${quote.total.toFixed(2)}</span>
          </div>
        </div>
      `;
    }

    return `
      <div class="selection-sidebar-header">
        <h3 class="selection-sidebar-title">Tu Selección</h3>
      </div>

      <div class="selection-detail-item">
        <span class="selection-detail-label">Espacio:</span>
        <span class="selection-detail-val">${space.nombre}</span>
      </div>

      <div class="selection-detail-item" style="flex-direction: column; align-items: flex-start;">
        <span class="selection-detail-label">Fechas y horas:</span>
        <div style="font-size: 0.75rem; color: var(--color-neutral-dark); margin-top: 2px;">
          ${datesSummaryHtml}
        </div>
      </div>

      <div class="selection-detail-item" style="align-items: center;">
        <span class="selection-detail-label">Personas (Máx. ${space.cap_maxima}):</span>
        <div class="persons-stepper-control">
          <button class="btn-person-step" onclick="window.stepPeople(-1)" aria-label="Reducir personas">-</button>
          <span class="persons-count-num" id="persons-count-num">${b.peopleCount}</span>
          <button class="btn-person-step" onclick="window.stepPeople(1)" aria-label="Aumentar personas">+</button>
        </div>
      </div>

      ${offerCallouts}

      ${priceDisplay}

      <button class="btn btn-primary" style="width: 100%; margin-top: 0.5rem;" onclick="window.advanceStep()">
        Continuar a cotización →
      </button>
    `;
  }

  window.stepPeople = function(delta) {
    const space = db.getSpace(state.booking.selectedSpaceId);
    if (!space) return;
    let next = (state.booking.peopleCount || 1) + delta;
    if (next < 1) next = 1;
    if (next > space.cap_maxima) {
      alert(`La capacidad máxima publicada de ${space.nombre} es de ${space.cap_maxima} personas.`);
      next = space.cap_maxima;
    }
    state.booking.peopleCount = next;
    renderBookingFlow();
  };

  function renderMobileBottomBar(space) {
    const quote = db.calculateReservationQuote(space.id, state.booking.daysMap);
    const mobileVal = document.getElementById('mobile-bottom-total-val');
    const mobileBtn = document.getElementById('mobile-bottom-action-btn');

    if (mobileVal) {
      mobileVal.textContent = quote.requiresAdvisor ? 'A cotizar' : `$${quote.total.toFixed(2)}`;
    }
    if (mobileBtn) {
      mobileBtn.textContent = 'Continuar a cotización';
      mobileBtn.onclick = () => window.advanceStep();
    }
  }

  // Modal para cambiar sala rápidamente sin perder el paso
  window.openRoomSwitcherModal = function() {
    const spaces = db.getSpaces(true);
    const currentId = state.booking.selectedSpaceId;

    const listHtml = spaces.map(s => `
      <div class="picker-card ${s.id === currentId ? 'selected' : ''}" style="margin-bottom: 0.5rem; cursor: pointer;" onclick="window.switchRoomTo('${s.id}')">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <strong style="font-size: 1rem;">${s.nombre}</strong>
          <span class="badge badge-orange">Máx. ${s.cap_maxima}p</span>
        </div>
        <p style="font-size: 0.75rem; color: var(--color-neutral-muted); margin-top: 2px;">${s.descripcion}</p>
      </div>
    `).join('');

    const modalHtml = `
      <div class="modal-overlay active" id="room-switcher-modal">
        <div class="modal-box">
          <div class="modal-header">
            <h3 class="modal-title">Seleccionar otra sala</h3>
            <button class="btn-outline btn-sm" onclick="window.closeRoomSwitcherModal()">✕</button>
          </div>
          <div class="modal-body">
            ${listHtml}
          </div>
        </div>
      </div>
    `;

    const existing = document.getElementById('room-switcher-modal');
    if (existing) existing.remove();
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  };

  window.closeRoomSwitcherModal = function() {
    const modal = document.getElementById('room-switcher-modal');
    if (modal) modal.remove();
  };

  window.switchRoomTo = function(spaceId) {
    state.booking.selectedSpaceId = spaceId;
    window.closeRoomSwitcherModal();
    renderBookingFlow();
  };

  // --- PASO 3: COTIZACIÓN CON DESGLOSE REAL E IVA (16%) ---
  function renderStep3(container) {
    const space = db.getSpace(state.booking.selectedSpaceId);
    const quote = db.calculateReservationQuote(space.id, state.booking.daysMap);
    const b = state.booking;

    let rowsHtml = '';
    if (quote.requiresAdvisor) {
      rowsHtml = `
        <tr>
          <td><strong>Espacio solicitado</strong></td>
          <td>${space.nombre} (${b.peopleCount} personas)</td>
        </tr>
        <tr>
          <td><strong>Horas contratadas</strong></td>
          <td>${quote.totalHours} horas</td>
        </tr>
        <tr class="total-row">
          <td>Total a facturar</td>
          <td><span class="total-amount-display" style="font-size: 1.25rem; color: var(--color-primary-dark);">Cotización a confirmar con un asesor</span></td>
        </tr>
      `;
    } else {
      let breakdownRows = '';
      quote.daysBreakdown.forEach(day => {
        breakdownRows += `
          <tr>
            <td>Horas ${day.date} (${day.hoursCount} h × $${day.ratePerHour}/h)</td>
            <td>$${day.daySubtotal.toFixed(2)}</td>
          </tr>
        `;
        if (day.offerApplied) {
          breakdownRows += `
            <tr class="highlight-offer">
              <td>↳ Oferta aplicada: ${day.offerApplied.label}</td>
              <td>-$${day.offerApplied.savings.toFixed(2)}</td>
            </tr>
          `;
        }
        if (day.flatRateApplied) {
          breakdownRows += `
            <tr class="highlight-offer">
              <td>↳ Tarifa plana tope aplicada</td>
              <td>-$${day.flatRateSavings.toFixed(2)}</td>
            </tr>
          `;
        }
      });

      rowsHtml = `
        <tr>
          <td><strong>Espacio</strong></td>
          <td>${space.nombre} (Capacidad: ${b.peopleCount} personas)</td>
        </tr>
        ${breakdownRows}
        <tr style="border-top: 2px solid var(--color-neutral-border);">
          <td><strong>Subtotal</strong></td>
          <td><strong>$${quote.subtotal.toFixed(2)} USD</strong></td>
        </tr>
        <tr>
          <td>IVA (${quote.ivaAlicuota}%)</td>
          <td>+$${quote.ivaMonto.toFixed(2)} USD</td>
        </tr>
        ${quote.igtfActivo ? `
          <tr>
            <td>IGTF (${quote.igtfPorcentaje}% divisas)</td>
            <td>+$${quote.igtfMonto.toFixed(2)} USD</td>
          </tr>
        ` : ''}
        <tr class="total-row">
          <td>Total General</td>
          <td><span class="total-amount-display">$${quote.total.toFixed(2)} USD</span></td>
        </tr>
      `;
    }

    container.innerHTML = `
      <div class="booking-main-card">
        <div class="brand-bar-left" style="margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; text-transform: uppercase;">
            Paso 3: Desglose Oficial de Cotización
          </h2>
          <p style="font-size: 0.875rem; color: var(--color-neutral-muted);">
            Tarifas transparentes según la normativa de METRO-HUB. Con desglose detallado de IVA.
          </p>
        </div>

        <div class="quote-breakdown-card">
          <table class="quote-lines-table">
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div class="quote-iva-badge">
            <span>ℹ️</span>
            <span>
              <strong>Desglose fiscal:</strong> Alícuota de IVA del ${quote.ivaAlicuota}% calculada sobre el subtotal neto. Pagadero en divisas o Bolívares a la tasa oficial del BCV del día de facturación.
            </span>
          </div>

          <div style="background-color: var(--color-neutral-bg); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--color-neutral-border);">
            <h4 style="font-size: 0.9rem; font-weight: 700; margin-bottom: 0.5rem;">Servicios incluidos:</h4>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.4rem; font-size: 0.8rem;">
              <span>✓ Café e hidratación ilimitada</span>
              <span>✓ Wi-Fi corporativo simétrico 500 Mbps</span>
              <span>✓ Pantalla / Video beam y pizarrón</span>
              <span>✓ Climatización y soporte técnico</span>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-top: 1rem;">
            <button class="btn btn-outline" onclick="window.goToStep(2)">
              ← Modificar horas o fecha
            </button>
            <button class="btn btn-primary btn-lg" onclick="window.advanceStep()">
              Continuar a ingresar datos ${getIcon('arrow-right', 18)}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // --- PASO 4: FORMULARIO DE INVITADO CON VALIDACIONES ESTRICTAS ---
  function renderStep4(container) {
    const cust = state.booking.customer;
    const space = db.getSpace(state.booking.selectedSpaceId);

    container.innerHTML = `
      <div class="booking-main-card">
        <div class="brand-bar-left" style="margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; text-transform: uppercase;">
            Paso 4: Tus Datos de Contacto (Reserva como Invitado)
          </h2>
          <p style="font-size: 0.875rem; color: var(--color-neutral-muted);">
            No requerimos contraseñas. Gestionarás tu pre-reserva mediante tu código único y correo.
          </p>
        </div>

        <form id="booking-guest-form" novalidate onsubmit="window.handleGuestFormSubmit(event)">
          <!-- Honeypot anti-spam -->
          <input type="text" name="website_hp" id="inp-hp" class="hp-trap-field" tabindex="-1" autocomplete="off" />

          <!-- Tipo de cliente -->
          <div style="margin-bottom: 1.25rem;">
            <label class="form-label">Tipo de Cliente</label>
            <div style="display: flex; gap: 1.5rem; margin-top: 0.4rem;">
              <label style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.875rem; cursor: pointer;">
                <input type="radio" name="clientType" value="individual" ${cust.clientType === 'individual' ? 'checked' : ''} onchange="window.setClientType('individual')">
                Persona Natural / Profesional Independiente
              </label>
              <label style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.875rem; cursor: pointer;">
                <input type="radio" name="clientType" value="company" ${cust.clientType === 'company' ? 'checked' : ''} onchange="window.setClientType('company')">
                Empresa / Razón Social
              </label>
            </div>
          </div>

          <div class="form-grid two-cols">
            <!-- Nombre y Apellido -->
            <div class="form-group" id="group-fullname">
              <label class="form-label" for="inp-fullname">
                <span>Nombre y Apellido <span style="color: var(--color-danger);">*</span></span>
              </label>
              <input type="text" id="inp-fullname" class="form-control" placeholder="Ej. Valeria Gómez" value="${cust.fullName}" required onblur="window.validateFullName(this)" />
              <div class="field-error-msg" id="err-fullname" aria-live="polite"></div>
            </div>

            <!-- Correo Electrónico -->
            <div class="form-group" id="group-email">
              <label class="form-label" for="inp-email">
                <span>Correo Electrónico <span style="color: var(--color-danger);">*</span></span>
              </label>
              <input type="email" id="inp-email" class="form-control" placeholder="valeria@tuempresa.com" value="${cust.email}" required onblur="window.validateEmail(this)" />
              <div id="typo-hint-email"></div>
              <div class="field-error-msg" id="err-email" aria-live="polite"></div>
            </div>

            <!-- Teléfono (+58 seguido de 10 dígitos = 13 caracteres) -->
            <div class="form-group" id="group-phone">
              <label class="form-label" for="inp-phone">
                <span>Teléfono WhatsApp <span style="color: var(--color-danger);">*</span></span>
                <span class="field-counter" id="phone-counter">0/13</span>
              </label>
              <input type="tel" id="inp-phone" class="form-control" placeholder="+584129524091" value="${cust.phone}" maxlength="13" required oninput="window.handlePhoneInput(this)" onblur="window.validatePhone(this)" />
              <div class="field-error-msg" id="err-phone" aria-live="polite"></div>
            </div>

            <!-- Cédula -->
            <div class="form-group" id="group-docid">
              <label class="form-label" for="inp-docid">
                <span>Cédula de Identidad <span style="color: var(--color-danger);">*</span></span>
              </label>
              <input type="text" id="inp-docid" class="form-control" placeholder="V-18456789" value="${cust.docId}" required onblur="window.validateDocId(this)" />
              <div class="field-error-msg" id="err-docid" aria-live="polite"></div>
            </div>
          </div>

          <!-- Campos condicionales para empresas -->
          <div id="company-fields-block" style="display: ${cust.clientType === 'company' ? 'grid' : 'none'}; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1rem;">
            <div class="form-group" id="group-company">
              <label class="form-label" for="inp-company">Razón Social de la Empresa <span style="color: var(--color-danger);">*</span></label>
              <input type="text" id="inp-company" class="form-control" placeholder="Asiaven Soluciones C.A." value="${cust.companyName}" onblur="window.validateCompany(this)" />
              <div class="field-error-msg" id="err-company" aria-live="polite"></div>
            </div>
            <div class="form-group" id="group-rif">
              <label class="form-label" for="inp-rif">RIF de la Empresa <span style="color: var(--color-danger);">*</span></label>
              <input type="text" id="inp-rif" class="form-control" placeholder="J-40123456-7" value="${cust.companyRif}" onblur="window.validateRif(this)" />
              <div class="field-error-msg" id="err-rif" aria-live="polite"></div>
            </div>
          </div>

          <!-- Número de personas -->
          <div class="form-group" style="margin-top: 1rem;">
            <label class="form-label" for="inp-people">
              <span>Número de personas que asistirán (Tope máximo de la sala: ${space.cap_maxima} personas) <span style="color: var(--color-danger);">*</span></span>
            </label>
            <input type="number" id="inp-people" class="form-control" min="1" max="${space.cap_maxima}" value="${state.booking.peopleCount}" required onblur="window.validatePeople(this)" />
            <div class="field-error-msg" id="err-people" aria-live="polite"></div>
          </div>

          <!-- Comentarios (Máx 500 caracteres) -->
          <div class="form-group" style="margin-top: 1rem;">
            <label class="form-label" for="inp-comments">
              <span>Comentarios o requerimientos técnicos adicionales</span>
              <span class="field-counter" id="comments-counter">0/500</span>
            </label>
            <textarea id="inp-comments" class="form-control" rows="3" maxlength="500" placeholder="Ej. Proyector con adaptador HDMI y café extra..." oninput="window.handleCommentsInput(this)">${cust.comments}</textarea>
          </div>

          <!-- Casilla de aceptación de Términos (Versión 1.0) -->
          <div style="margin-top: 1.5rem; padding: 1rem; background-color: var(--color-neutral-bg); border-radius: var(--radius-md); border: 1px solid var(--color-neutral-border);">
            <label style="display: flex; align-items: flex-start; gap: 0.6rem; font-size: 0.85rem; cursor: pointer;">
              <input type="checkbox" id="inp-terms" style="margin-top: 3px; accent-color: var(--color-primary);" ${cust.termsAccepted ? 'checked' : ''} required />
              <span>
                He leído y acepto los <a href="#" style="color: var(--color-primary-dark); font-weight: 700; text-decoration: underline;" onclick="window.openTermsModal(); return false;">Términos y Condiciones (Versión 1.0)</a> de METRO-HUB, reconociendo que mi solicitud constituye una pre-reserva sujeta a confirmación final por un asesor.
              </span>
            </label>
            <div class="field-error-msg" id="err-terms" aria-live="polite"></div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-top: 2rem;">
            <button type="button" class="btn btn-outline" onclick="window.goToStep(3)">
              ← Volver a cotización
            </button>
            <button type="submit" class="btn btn-primary btn-lg">
              Enviar solicitud de pre-reserva ${getIcon('arrow-right', 18)}
            </button>
          </div>
        </form>
      </div>
    `;

    // Actualizar contadores
    const phoneInp = document.getElementById('inp-phone');
    if (phoneInp) window.handlePhoneInput(phoneInp);
    const commInp = document.getElementById('inp-comments');
    if (commInp) window.handleCommentsInput(commInp);
  }

  window.setClientType = function(type) {
    state.booking.customer.clientType = type;
    const block = document.getElementById('company-fields-block');
    if (block) block.style.display = type === 'company' ? 'grid' : 'none';
  };

  // --- VALIDACIONES DE CAMPO ESTRICTAS (Sección 6) ---
  window.validateFullName = function(inp) {
    const val = inp.value.trim();
    inp.value = val;
    const err = document.getElementById('err-fullname');
    // Acepta letras de cualquier idioma, tildes, ñ, espacios, guiones, apóstrofes y puntos; 2 a 80 caracteres; no solo números ni símbolos; sin emojis.
    const regex = /^[\p{L}\s\-\.'’]{2,80}$/u;
    if (!val || val.length < 2) {
      setError(inp, err, 'Por favor ingresa tu nombre y apellido (mínimo 2 caracteres).');
      return false;
    }
    if (val.length > 80) {
      setError(inp, err, 'El nombre no puede superar los 80 caracteres.');
      return false;
    }
    if (!regex.test(val)) {
      setError(inp, err, 'Por favor utiliza solo letras válidas, tildes y signos de puntuación.');
      return false;
    }
    clearError(inp, err);
    state.booking.customer.fullName = val;
    return true;
  };

  window.validateEmail = function(inp) {
    const val = inp.value.trim().toLowerCase();
    inp.value = val;
    const err = document.getElementById('err-email');
    const hint = document.getElementById('typo-hint-email');
    hint.innerHTML = '';

    const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/;
    if (!val || !emailRegex.test(val) || val.length > 254) {
      setError(inp, err, 'Por favor ingresa un correo electrónico válido (ej. usuario@dominio.com).');
      return false;
    }

    // Detección de errores comunes de dominio
    const typos = {
      'gmai.com': 'gmail.com', 'gmial.com': 'gmail.com', 'gamil.com': 'gmail.com',
      'hotmial.com': 'hotmail.com', 'hotmai.com': 'hotmail.com',
      'outlok.com': 'outlook.com', 'yahho.com': 'yahoo.com'
    };
    const domain = val.split('@')[1];
    if (typos[domain]) {
      const suggested = val.replace(`@${domain}`, `@${typos[domain]}`);
      hint.innerHTML = `<span class="domain-typo-hint" onclick="window.applyEmailSuggestion('${suggested}')">💡 ¿Quisiste decir <strong>${suggested}</strong>? Haz clic para corregir.</span>`;
    }

    clearError(inp, err);
    state.booking.customer.email = val;
    return true;
  };

  window.applyEmailSuggestion = function(suggested) {
    const inp = document.getElementById('inp-email');
    if (inp) {
      inp.value = suggested;
      window.validateEmail(inp);
    }
  };

  window.handlePhoneInput = function(inp) {
    // Solo acepta "+" y números. El "+" solo puede ir al inicio. Bloquea cualquier otro carácter.
    let val = inp.value;
    let clean = "";
    for (let i = 0; i < val.length; i++) {
      const char = val[i];
      if (i === 0 && char === '+') clean += '+';
      else if (/\d/.test(char)) clean += char;
    }
    // Asegurar prefijo +58 si no está
    if (!clean.startsWith('+')) clean = '+' + clean.replace(/\+/g, '');
    if (clean.length > 13) clean = clean.substring(0, 13);
    inp.value = clean;

    const counter = document.getElementById('phone-counter');
    if (counter) counter.textContent = `${clean.length}/13`;
  };

  window.validatePhone = function(inp) {
    const val = inp.value.trim();
    const err = document.getElementById('err-phone');
    if (val.length !== 13 || !val.startsWith('+58')) {
      setError(inp, err, 'El teléfono debe tener formato +58 seguido de 10 dígitos (exactamente 13 caracteres, ej. +584129524091).');
      return false;
    }
    clearError(inp, err);
    state.booking.customer.phone = val;
    return true;
  };

  window.validateDocId = function(inp) {
    const val = inp.value.trim().toUpperCase();
    inp.value = val;
    const err = document.getElementById('err-docid');
    // V o E + 6 a 9 dígitos
    const regex = /^[VE]-?\d{6,9}$/;
    if (!regex.test(val)) {
      setError(inp, err, 'Formato de cédula inválido. Debe ser V o E seguido de 6 a 9 dígitos (ej. V-18456789).');
      return false;
    }
    clearError(inp, err);
    state.booking.customer.docId = val;
    return true;
  };

  window.validateCompany = function(inp) {
    if (state.booking.customer.clientType !== 'company') return true;
    const val = inp.value.trim();
    const err = document.getElementById('err-company');
    if (!val || val.length < 2) {
      setError(inp, err, 'Ingresa la razón social de la empresa.');
      return false;
    }
    clearError(inp, err);
    state.booking.customer.companyName = val;
    return true;
  };

  window.validateRif = function(inp) {
    if (state.booking.customer.clientType !== 'company') return true;
    const val = inp.value.trim().toUpperCase();
    inp.value = val;
    const err = document.getElementById('err-rif');
    // RIF: J/G/V/E/P-########-#
    const regex = /^[JGVEP]-?\d{8}-?\d$/;
    if (!regex.test(val)) {
      setError(inp, err, 'Formato de RIF inválido. Debe iniciar con J, G, V, E o P (ej. J-40123456-7).');
      return false;
    }
    clearError(inp, err);
    state.booking.customer.companyRif = val;
    return true;
  };

  window.validatePeople = function(inp) {
    const space = db.getSpace(state.booking.selectedSpaceId);
    const val = parseInt(inp.value, 10);
    const err = document.getElementById('err-people');
    if (isNaN(val) || val < 1) {
      setError(inp, err, 'Debes ingresar al menos 1 persona.');
      return false;
    }
    if (space && val > space.cap_maxima) {
      setError(inp, err, `El aforo no puede exceder la capacidad máxima de ${space.nombre} (${space.cap_maxima} personas).`);
      return false;
    }
    clearError(inp, err);
    state.booking.peopleCount = val;
    return true;
  };

  window.handleCommentsInput = function(inp) {
    const counter = document.getElementById('comments-counter');
    if (counter) counter.textContent = `${inp.value.length}/500`;
  };

  function setError(inp, errEl, msg) {
    if (inp) {
      inp.classList.add('is-invalid');
      inp.classList.remove('is-valid');
    }
    if (errEl) errEl.textContent = msg;
  }

  function clearError(inp, errEl) {
    if (inp) {
      inp.classList.remove('is-invalid');
      inp.classList.add('is-valid');
    }
    if (errEl) errEl.textContent = '';
  }

  // Envío del formulario de invitado
  window.handleGuestFormSubmit = function(e) {
    e.preventDefault();

    // Comprobar trampa Honeypot anti-spam
    const hp = document.getElementById('inp-hp');
    if (hp && hp.value !== '') {
      console.warn("Spam detectado y bloqueado.");
      return;
    }

    const inpName = document.getElementById('inp-fullname');
    const inpEmail = document.getElementById('inp-email');
    const inpPhone = document.getElementById('inp-phone');
    const inpDocId = document.getElementById('inp-docid');
    const inpPeople = document.getElementById('inp-people');
    const inpTerms = document.getElementById('inp-terms');

    const v1 = window.validateFullName(inpName);
    const v2 = window.validateEmail(inpEmail);
    const v3 = window.validatePhone(inpPhone);
    const v4 = window.validateDocId(inpDocId);
    const v5 = window.validatePeople(inpPeople);

    let vCompany = true;
    if (state.booking.customer.clientType === 'company') {
      const inpComp = document.getElementById('inp-company');
      const inpRif = document.getElementById('inp-rif');
      vCompany = window.validateCompany(inpComp) && window.validateRif(inpRif);
    }

    let vTerms = true;
    const errTerms = document.getElementById('err-terms');
    if (!inpTerms || !inpTerms.checked) {
      errTerms.textContent = 'Debes aceptar los Términos y Condiciones para solicitar la pre-reserva.';
      vTerms = false;
    } else {
      errTerms.textContent = '';
    }

    if (!v1 || !v2 || !v3 || !v4 || !v5 || !vCompany || !vTerms) {
      // Llevar el foco al primer campo con error
      const firstInvalid = document.querySelector('.is-invalid') || inpTerms;
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Crear pre-reserva a través de db.js
    const payload = {
      tipo: 'hour',
      space_id: state.booking.selectedSpaceId,
      daysMap: state.booking.daysMap,
      personas: state.booking.peopleCount,
      cliente_nombre: inpName.value,
      cliente_email: inpEmail.value,
      cliente_telefono: inpPhone.value,
      cliente_cedula: inpDocId.value,
      cliente_tipo: state.booking.customer.clientType,
      empresa_nombre: state.booking.customer.companyName,
      empresa_rif: state.booking.customer.companyRif,
      comentarios: document.getElementById('inp-comments')?.value || ''
    };

    const result = db.createPreReservation(payload);
    if (result.error) {
      alert(`Aviso: ${result.error}`);
      return;
    }

    state.booking.confirmedReservation = result.reservation;
    state.booking.currentStep = 5;
    renderBookingFlow();
  };

  // --- PASO 5: CONFIRMACIÓN CON ASESOR (WHATSAPP + VOUCHER) ---
  function renderStep5(container) {
    const res = state.booking.confirmedReservation;
    if (!res) {
      renderStep1(container);
      return;
    }

    const phoneWhatsapp = "584129524091";
    const msg = encodeURIComponent(
      `¡Hola METRO-HUB! Acabo de registrar mi pre-reserva con código ${res.codigo}.\n` +
      `• Espacio: ${res.space_name}\n` +
      `• Asistentes: ${res.personas} personas\n` +
      `• Total estimado: $${res.total.toFixed(2)} USD (IVA incluido)\n` +
      `• A nombre de: ${res.cliente_nombre} (${res.cliente_telefono})\n` +
      `¿Me podrían confirmar la disponibilidad para formalizar la reserva? Gracias.`
    );
    const whatsappUrl = `https://wa.me/${phoneWhatsapp}?text=${msg}`;

    container.innerHTML = `
      <div class="booking-main-card confirmation-card">
        <div class="confirmation-success-icon">
          ${getIcon('check', 36)}
        </div>

        <h2 style="font-size: 2rem; font-weight: 800; color: var(--color-neutral-dark); text-transform: uppercase; margin-bottom: 0.5rem;">
          ¡Recibimos tu solicitud de pre-reserva!
        </h2>
        <p style="font-size: 1rem; color: var(--color-neutral-muted); max-width: 580px; margin: 0 auto 1.5rem;">
          Tu solicitud fue ingresada exitosamente bajo el código oficial correlativo. Nuestro equipo confirmará tu espacio en menos de 15 minutos en horario hábil.
        </p>

        <div class="confirmation-code-banner">
          <span style="font-size: 0.8rem; color: var(--color-neutral-muted); text-transform: uppercase; font-weight: 700;">Código de Pre-Reserva:</span>
          <span class="confirmation-code-val">${res.codigo}</span>
        </div>

        <div>
          <span class="advisor-status-badge">
            ⏳ Pendiente de confirmación por un asesor
          </span>
        </div>

        <div style="background-color: var(--color-neutral-bg); border-radius: var(--radius-lg); padding: 1.5rem; max-width: 540px; margin: 0 auto 2rem; text-align: left; border: 1px solid var(--color-neutral-border);">
          <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--color-neutral-border-subtle); padding-bottom: 0.5rem; margin-bottom: 0.75rem;">
            <strong>Espacio:</strong>
            <span>${res.space_name} (${res.personas} personas)</span>
          </div>
          <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--color-neutral-border-subtle); padding-bottom: 0.5rem; margin-bottom: 0.75rem;">
            <strong>Cliente:</strong>
            <span>${res.cliente_nombre}</span>
          </div>
          <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--color-neutral-border-subtle); padding-bottom: 0.5rem; margin-bottom: 0.75rem;">
            <strong>Teléfono:</strong>
            <span>${res.cliente_telefono}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <strong>Total estimado (con IVA 16%):</strong>
            <span style="font-weight: 800; color: var(--color-neutral-dark);">$${res.total.toFixed(2)} USD</span>
          </div>
        </div>

        <div style="display: flex; justify-content: center; flex-wrap: wrap; gap: 1rem; margin-top: 1.5rem;">
          <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-lg">
            ${getIcon('whatsapp', 20)} Hablar con un asesor por WhatsApp
          </a>
          <button class="btn btn-outline btn-lg" onclick="window.print()">
            ${getIcon('printer', 18)} Imprimir Comprobante
          </button>
        </div>

        <div style="margin-top: 2.5rem; display: flex; justify-content: center; gap: 1rem;">
          <button class="btn btn-outline btn-sm" onclick="navigateTo('reservations')">
            Consultar en Mis Reservas
          </button>
          <button class="btn btn-outline btn-sm" onclick="navigateTo('landing')">
            Volver al inicio
          </button>
        </div>
      </div>
    `;
  }

  window.goToStep = function(stepNum) {
    state.booking.currentStep = stepNum;
    renderBookingFlow();
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  window.advanceStep = function() {
    if (state.booking.currentStep < 5) {
      window.goToStep(state.booking.currentStep + 1);
    }
  };

  // --- CONSULTA DE INVITADO EN MIS RESERVAS (CÓDIGO + CORREO) ---
  function renderGuestLookup() {
    const container = document.getElementById('reservations-content-area');
    if (!container) return;

    const res = state.lookup.foundReservation;
    const searched = state.lookup.searched;

    let resultHtml = '';
    if (searched && !res) {
      resultHtml = `
        <div style="margin-top: 2rem; padding: 2rem; text-align: center; background: #FFFFFF; border: 1px dashed var(--color-neutral-border); border-radius: var(--radius-lg);">
          <div style="font-size: 2rem; margin-bottom: 0.5rem;">🔍</div>
          <h4 style="font-weight: 700;">No se encontró ninguna pre-reserva</h4>
          <p style="font-size: 0.85rem; color: var(--color-neutral-muted); max-width: 440px; margin: 0 auto;">
            Verifica que el código (ej. <strong>MH-0001</strong>) y el correo electrónico coincidan exactamente con los datos con los que registraste tu solicitud.
          </p>
        </div>
      `;
    } else if (res) {
      const isPending = res.estado === 'pendiente';
      const statusBadge = isPending ? 
        `<span class="badge-status pendiente">⏳ Pendiente de confirmación</span>` :
        `<span class="badge-status confirmada">✓ Confirmada por asesor</span>`;

      resultHtml = `
        <div style="margin-top: 2rem; background: #FFFFFF; border: 1px solid var(--color-neutral-border); border-radius: var(--radius-lg); padding: 1.5rem; box-shadow: var(--shadow-sm);">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem;">
            <div>
              <span style="font-size: 0.75rem; font-weight: 700; color: var(--color-primary-dark);">CÓDIGO OFICIAL</span>
              <h3 style="font-size: 1.25rem; font-weight: 800;">${res.codigo} · ${res.space_name}</h3>
            </div>
            ${statusBadge}
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; padding: 1rem 0; border-top: 1px solid var(--color-neutral-border-subtle); border-bottom: 1px solid var(--color-neutral-border-subtle); font-size: 0.85rem;">
            <div>
              <span style="color: var(--color-neutral-muted); font-size: 0.75rem;">Titular:</span>
              <div><strong>${res.cliente_nombre}</strong> (${res.cliente_telefono})</div>
              <div style="font-size: 0.75rem; color: var(--color-neutral-muted);">${res.cliente_email}</div>
            </div>
            <div>
              <span style="color: var(--color-neutral-muted); font-size: 0.75rem;">Aforo:</span>
              <div><strong>${res.personas} personas</strong></div>
              <div style="font-size: 0.75rem; color: var(--color-neutral-muted);">Horas contratadas: ${res.horas_total} h</div>
            </div>
            <div>
              <span style="color: var(--color-neutral-muted); font-size: 0.75rem;">Monto Total con IVA:</span>
              <div style="font-size: 1.25rem; font-weight: 800; color: var(--color-neutral-dark);">$${res.total.toFixed(2)} USD</div>
              <div style="font-size: 0.75rem; color: var(--color-neutral-muted);">Subtotal: $${res.subtotal.toFixed(2)} · IVA: $${res.monto_iva.toFixed(2)}</div>
            </div>
          </div>

          <div style="margin-top: 1rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
            <span style="font-size: 0.75rem; color: var(--color-neutral-muted);">Registrada el: ${new Date(res.creada_en).toLocaleString('es-VE')}</span>
            <div style="display: flex; gap: 0.5rem;">
              <a href="https://wa.me/584129524091?text=${encodeURIComponent('Hola METRO-HUB, consulto mi pre-reserva ' + res.codigo)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">
                ${getIcon('whatsapp', 16)} Contactar asesor
              </a>
              <button class="btn btn-outline btn-sm" onclick="window.print()">
                ${getIcon('printer', 14)} Imprimir
              </button>
            </div>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="booking-container" style="max-width: var(--ancho-reserva-narrow); margin: 0 auto;">
        <div class="booking-main-card">
          <div class="brand-bar-left" style="margin-bottom: 1.5rem;">
            <h2 style="font-size: 1.5rem; font-weight: 800; text-transform: uppercase;">
              Consultar Mi Reserva (Modo Invitado)
            </h2>
            <p style="font-size: 0.875rem; color: var(--color-neutral-muted);">
              Ingresa el código correlativo de tu solicitud (ej. MH-0001) y tu correo electrónico para ver el estado en tiempo real.
            </p>
          </div>

          <form onsubmit="window.handleLookupSubmit(event)" style="display: grid; grid-template-columns: 1fr 1fr auto; gap: 0.75rem; align-items: end;">
            <div class="form-group">
              <label class="form-label" for="lookup-code">Código de Pre-Reserva</label>
              <input type="text" id="lookup-code" class="form-control" placeholder="MH-0001" value="${state.lookup.code}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="lookup-email">Correo Electrónico</label>
              <input type="email" id="lookup-email" class="form-control" placeholder="tu@correo.com" value="${state.lookup.email}" required />
            </div>
            <button type="submit" class="btn btn-primary" style="height: 48px;">
              ${getIcon('search', 16)} Consultar
            </button>
          </form>

          ${resultHtml}
        </div>
      </div>
    `;
  }

  window.handleLookupSubmit = function(e) {
    e.preventDefault();
    const code = document.getElementById('lookup-code').value.trim();
    const email = document.getElementById('lookup-email').value.trim();

    state.lookup.code = code;
    state.lookup.email = email;
    state.lookup.searched = true;
    state.lookup.foundReservation = db.lookupReservation(code, email);
    renderGuestLookup();
  };

  // --- PANEL DE ADMINISTRACIÓN (/admin) ---
  function renderAdminPanel() {
    const container = document.getElementById('admin-content-area');
    if (!container) return;

    if (!state.adminAuthenticated) {
      renderAdminLogin(container);
      return;
    }

    renderAdminDashboard(container);
  }

  function renderAdminLogin(container) {
    container.innerHTML = `
      <div class="booking-container" style="max-width: 440px; margin: 4rem auto;">
        <div class="booking-main-card" style="text-align: center;">
          <div style="width: 56px; height: 56px; border-radius: 50%; background: var(--color-primary-subtle); color: var(--color-primary); display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem;">
            ${getIcon('shield', 28)}
          </div>
          <h2 style="font-size: 1.4rem; font-weight: 800; text-transform: uppercase;">Acceso Administrativo</h2>
          <p style="font-size: 0.8rem; color: var(--color-neutral-muted); margin-bottom: 1.5rem;">
            Panel de control para asesores y administradores de METRO-HUB.
          </p>

          <form onsubmit="window.handleAdminLogin(event)">
            <div class="form-group" style="text-align: left; margin-bottom: 1rem;">
              <label class="form-label">Correo institucional</label>
              <input type="email" id="admin-login-email" class="form-control" value="admin@metrohubs.net" required />
            </div>
            <div class="form-group" style="text-align: left; margin-bottom: 1.5rem;">
              <label class="form-label">Contraseña de acceso</label>
              <input type="password" id="admin-login-pass" class="form-control" value="metrohub2026" required />
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%;">
              Iniciar Sesión en /admin
            </button>
          </form>
          <div style="margin-top: 1rem; font-size: 0.72rem; color: var(--color-neutral-muted);">
            🔐 Recomendación: verificación en dos pasos (2FA) activa para todos los roles administrativos.
          </div>
        </div>
      </div>
    `;
  }

  window.handleAdminLogin = function(e) {
    e.preventDefault();
    state.adminAuthenticated = true;
    renderAdminPanel();
  };

  function renderAdminDashboard(container) {
    const reservations = db.getAllReservations();
    const settings = db.getSettings();

    // KPIs
    const totalCount = reservations.length;
    const pendingCount = reservations.filter(r => r.estado === 'pendiente').length;
    const confirmedCount = reservations.filter(r => r.estado === 'confirmada').length;
    
    // Ingresos de reservas confirmadas
    let subtotalConfirmed = 0;
    let ivaConfirmed = 0;
    reservations.filter(r => r.estado === 'confirmada').forEach(r => {
      subtotalConfirmed += r.subtotal;
      ivaConfirmed += r.monto_iva;
    });

    const rowsHtml = reservations.length === 0 ? `
      <tr>
        <td colspan="7" style="text-align: center; padding: 2rem; color: var(--color-neutral-muted);">
          No hay reservas registradas en la base de datos (inicia con cero reservas reales).
        </td>
      </tr>
    ` : reservations.map(r => `
      <tr>
        <td><strong>${r.codigo}</strong></td>
        <td><span class="badge-status ${r.estado}">${r.estado}</span></td>
        <td>${r.space_name}</td>
        <td>${r.cliente_nombre}<br><small style="color: var(--color-neutral-muted);">${r.cliente_telefono}</small></td>
        <td>$${r.subtotal.toFixed(2)}</td>
        <td>$${r.monto_iva.toFixed(2)}</td>
        <td>
          <div style="display: flex; gap: 4px;">
            <button class="btn btn-sm btn-outline" onclick="window.adminSetStatus('${r.codigo}', 'confirmada')">Confirmar</button>
            <button class="btn btn-sm btn-outline" style="color: var(--color-danger);" onclick="window.adminSetStatus('${r.codigo}', 'rechazada')">Rechazar</button>
          </div>
        </td>
      </tr>
    `).join('');

    container.innerHTML = `
      <div class="booking-container" style="max-width: var(--max-width-container); margin: 0 auto;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h2 style="font-size: 1.8rem; font-weight: 800; text-transform: uppercase;">Panel de Administración</h2>
            <span style="font-size: 0.8rem; color: var(--color-neutral-muted);">Sesión iniciada como <strong>admin@metrohubs.net</strong> (Rol: Administrador)</span>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <button class="btn btn-outline btn-sm" onclick="window.exportReservationsCSV()">📥 Exportar CSV</button>
            <button class="btn btn-outline btn-sm" onclick="window.openSettingsModal()">⚙️ Ajustes (IVA/IGTF)</button>
            <button class="btn btn-outline btn-sm" onclick="state.adminAuthenticated = false; renderAdminPanel();">Cerrar Sesión</button>
          </div>
        </div>

        <!-- KPIs -->
        <div class="admin-kpis-grid">
          <div class="admin-kpi-card">
            <span class="admin-kpi-label">Total Solicitudes</span>
            <span class="admin-kpi-num">${totalCount}</span>
          </div>
          <div class="admin-kpi-card">
            <span class="admin-kpi-label">Pendientes por Asesor</span>
            <span class="admin-kpi-num" style="color: #B45309;">${pendingCount}</span>
          </div>
          <div class="admin-kpi-card">
            <span class="admin-kpi-label">Confirmadas</span>
            <span class="admin-kpi-num" style="color: #065F46;">${confirmedCount}</span>
          </div>
          <div class="admin-kpi-card">
            <span class="admin-kpi-label">Ingresos Confirmados (Neto)</span>
            <span class="admin-kpi-num">$${subtotalConfirmed.toFixed(2)}</span>
            <span style="font-size: 0.7rem; color: var(--color-neutral-muted);">+ IVA: $${ivaConfirmed.toFixed(2)}</span>
          </div>
        </div>

        <!-- Tabla de Reservas -->
        <div style="background: #FFFFFF; border-radius: var(--radius-lg); border: 1px solid var(--color-neutral-border); overflow-x: auto; box-shadow: var(--shadow-sm); padding: 1.5rem;">
          <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem;">Gestión de Pre-Reservas</h3>
          <table class="admin-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Estado</th>
                <th>Espacio</th>
                <th>Cliente</th>
                <th>Subtotal</th>
                <th>IVA (16%)</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  window.adminSetStatus = function(codigo, nuevoEstado) {
    const nota = prompt(`Ingresa una nota interna para la acción (${nuevoEstado}):`, `Atendido por asesor administrativo`);
    db.updateReservationStatus(codigo, nuevoEstado, nota || '', 'admin@metrohubs.net');
    renderAdminPanel();
  };

  window.exportReservationsCSV = function() {
    const csv = db.exportReservationsToCSV();
    if (!csv) {
      alert("No hay reservas para exportar todavía.");
      return;
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `metrohub_reservas_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  window.openSettingsModal = function() {
    const current = db.getSettings();
    const modalHtml = `
      <div class="modal-overlay active" id="settings-modal">
        <div class="modal-box">
          <div class="modal-header">
            <h3 class="modal-title">Ajustes del Sistema (IVA e IGTF)</h3>
            <button class="btn-outline btn-sm" onclick="window.closeSettingsModal()">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group" style="margin-bottom: 1rem;">
              <label class="form-label">Alícuota de IVA (%)</label>
              <input type="number" id="inp-setting-iva" class="form-control" value="${current.iva_alicuota}" step="0.5" min="0" max="100" />
              <small style="color: var(--color-neutral-muted);">Configuración real en la base de datos (por defecto 16%).</small>
            </div>
            <div class="form-group" style="margin-bottom: 1rem;">
              <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                <input type="checkbox" id="inp-setting-igtf-active" ${current.igtf_activo ? 'checked' : ''} />
                <strong>Activar cargo informativo IGTF en divisas</strong>
              </label>
            </div>
            <div class="form-group" style="margin-bottom: 1rem;">
              <label class="form-label">Porcentaje IGTF (%)</label>
              <input type="number" id="inp-setting-igtf-pct" class="form-control" value="${current.igtf_porcentaje}" step="0.5" />
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-primary" onclick="window.saveSettings()">Guardar Configuración</button>
          </div>
        </div>
      </div>
    `;
    const existing = document.getElementById('settings-modal');
    if (existing) existing.remove();
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  };

  window.closeSettingsModal = function() {
    const modal = document.getElementById('settings-modal');
    if (modal) modal.remove();
  };

  window.saveSettings = function() {
    const iva = parseFloat(document.getElementById('inp-setting-iva').value);
    const igtfActive = document.getElementById('inp-setting-igtf-active').checked;
    const igtfPct = parseFloat(document.getElementById('inp-setting-igtf-pct').value);

    db.updateSettings({
      iva_alicuota: iva,
      igtf_activo: igtfActive,
      igtf_porcentaje: igtfPct
    }, 'admin@metrohubs.net');

    window.closeSettingsModal();
    renderAdminPanel();
    alert("Configuración actualizada correctamente.");
  };

  // --- MODAL DE TÉRMINOS Y CONDICIONES (VERSIÓN 1.0) ---
  window.openTermsModal = function() {
    const modalHtml = `
      <div class="modal-overlay active" id="terms-modal">
        <div class="modal-box">
          <div class="modal-header">
            <h3 class="modal-title">Términos y Condiciones Generales (Versión 1.0)</h3>
            <button class="btn-outline btn-sm" onclick="window.closeTermsModal()">✕</button>
          </div>
          <div class="modal-body">
            <p style="margin-bottom: 1rem; font-size: 0.75rem; color: var(--color-primary-dark); font-weight: 700;">
              METRO-HUB Coworking Space C.A. · CC Paseo Las Mercedes, Piso 2, Caracas, Venezuela.
            </p>

            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">1. Naturaleza de la reserva</h4>
            <p>La solicitud generada por el usuario constituye una <strong>PRE-RESERVA</strong>. La reserva adquiere carácter definitivo únicamente cuando un asesor formaliza la confirmación. Las horas quedan bloqueadas de forma preventiva por un lapso de 24 horas [CONFIRMAR: plazo definitivo], transcurrido el cual sin confirmación quedarán liberadas.</p>

            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">2. Tarifas y pagos</h4>
            <p>Los precios publicados se cotizan en dólares de los Estados Unidos de América (USD) con desglose de Impuesto al Valor Agregado (IVA) a la alícuota vigente del 16%. Los pagos pueden realizarse en divisas o moneda nacional a la tasa oficial del Banco Central de Venezuela (BCV) del día de pago [CONFIRMAR: plazos y medios de pago].</p>

            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">3. Cancelaciones y cambios</h4>
            <p>Las reprogramaciones de salas están sujetas a disponibilidad previa con al menos 24 horas de antelación [CONFIRMAR: penalidades y política de reembolsos].</p>

            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">4. Horario y puntualidad</h4>
            <p>La reserva cubre estrictamente el bloque contratado (Lun–Vie 8:00–21:00, Sáb-Dom 9:00–20:00). Las fracciones adicionales de tiempo se cobrarán a la tarifa regular por hora [CONFIRMAR tarifa por fracción].</p>

            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">5. Capacidad estricta</h4>
            <p>Bajo ningún concepto se permitirá superar la capacidad máxima autorizada del espacio reservado (Sala Beijing: 6 personas; Salas Londres, Tokio y Berlín: 15 personas; Área Social: 25 personas; Gran Salón: 190 personas).</p>

            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">6. Uso de instalaciones y responsabilidad por daños</h4>
            <p>El cliente se compromete a hacer uso adecuado del mobiliario, pizarras, pantallas y equipos tecnológicos, respondiendo por deterioros ocasionados por negligencia.</p>

            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">7. Acceso y seguridad</h4>
            <p>El ingreso al coworking cuenta con control digital biométrico de huella dactilar. Los datos biométricos y personales son tratados bajo estrictas medidas de confidencialidad [CONFIRMAR protocolo de seguridad].</p>

            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">8. Política de invitados</h4>
            <p>Los invitados a salas de reunión tienen acceso libre durante el tiempo contratado de la sala. El acceso a áreas de coworking común se rige por el plan contratado.</p>

            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">9. Protección de datos personales</h4>
            <p>Los datos recabados en la pre-reserva se emplean exclusivamente para la gestión operativa y contacto de servicio, sin ser cedidos ni comercializados a terceros [CONFIRMAR].</p>

            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">10. Responsabilidad sobre bienes</h4>
            <p>METRO-HUB no se hace responsable por objetos personales, dispositivos electrónicos o documentos desatendidos en las áreas comunes o salas.</p>

            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">11. Modificaciones y contacto</h4>
            <p>Para aclaratorias y consultas legales: <strong>info@metrohubs.net</strong> · <strong>+58 412 9524091</strong> · Paseo Las Mercedes, Piso 2, Caracas.</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-primary" onclick="window.closeTermsModal()">Entendido y Acepto</button>
          </div>
        </div>
      </div>
    `;
    const existing = document.getElementById('terms-modal');
    if (existing) existing.remove();
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  };

  window.closeTermsModal = function() {
    const modal = document.getElementById('terms-modal');
    if (modal) modal.remove();
  };

  // --- EJECUCIÓN INMEDIATA DE LOS 7 CASOS DE PRUEBA DE TARIFAS (Sección 4) ---
  window.testPricingCase = function(caseNumber) {
    state.booking.currentStep = 3; // Llevar directo a cotización
    state.booking.rentalType = 'hour';
    state.booking.selectedPlanId = null;

    if (caseNumber === 1) {
      // 1. Beijing, martes, 1 h → subtotal $15.00 · IVA $2.40 · total $17.40
      state.booking.selectedSpaceId = 'beijing';
      state.booking.selectedDate = '2026-11-17';
      state.booking.peopleCount = 6;
      state.booking.daysMap = { '2026-11-17': [10] }; // Martes, 1h
    } else if (caseNumber === 2) {
      // 2. Beijing, martes, 3 h → subtotal $30.00 · IVA $4.80 · total $34.80
      state.booking.selectedSpaceId = 'beijing';
      state.booking.selectedDate = '2026-11-17';
      state.booking.peopleCount = 6;
      state.booking.daysMap = { '2026-11-17': [10, 11, 12] }; // Martes, 3h
    } else if (caseNumber === 3) {
      // 3. Beijing, sábado, 2 h → subtotal $36.00 · IVA $5.76 · total $41.76
      state.booking.selectedSpaceId = 'beijing';
      state.booking.selectedDate = '2026-11-21';
      state.booking.peopleCount = 6;
      state.booking.daysMap = { '2026-11-21': [10, 11] }; // Sábado, 2h
    } else if (caseNumber === 4) {
      // 4. Londres, miércoles, 4 h → subtotal $120.00 · IVA $19.20 · total $139.20
      state.booking.selectedSpaceId = 'londres';
      state.booking.selectedDate = '2026-11-18';
      state.booking.peopleCount = 15;
      state.booking.daysMap = { '2026-11-18': [10, 11, 12, 13] }; // Miércoles, 4h
    } else if (caseNumber === 5) {
      // 5. Londres, miércoles, 9 h → subtotal $250.00 (plana) · IVA $40.00 · total $290.00
      state.booking.selectedSpaceId = 'londres';
      state.booking.selectedDate = '2026-11-18';
      state.booking.peopleCount = 15;
      state.booking.daysMap = { '2026-11-18': [9, 10, 11, 12, 13, 14, 15, 16, 17] }; // Miércoles, 9h
    } else if (caseNumber === 6) {
      // 6. Área Social, jueves, 3 h → subtotal $120.00 · IVA $19.20 · total $139.20
      state.booking.selectedSpaceId = 'area-social';
      state.booking.selectedDate = '2026-11-19';
      state.booking.peopleCount = 25;
      state.booking.daysMap = { '2026-11-19': [14, 15, 16] }; // Jueves, 3h
    } else if (caseNumber === 7) {
      // 7. Área Social, sábado, 2 h → subtotal $130.00 · IVA $20.80 · total $150.80
      state.booking.selectedSpaceId = 'area-social';
      state.booking.selectedDate = '2026-11-21';
      state.booking.peopleCount = 25;
      state.booking.daysMap = { '2026-11-21': [14, 15] }; // Sábado, 2h
    }

    navigateTo('booking');
  };

  // Inicialización
  renderSpacesCatalog('all');
  console.log("METRO-HUB Controller v2.0 inicializado con Base de Datos limpia.");
});
