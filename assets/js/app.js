/**
 * METRO-HUB - Controlador Principal de la Aplicación (Fase de Pulido)
 * Integración con db.js y Supabase Auth,
 * Rediseño de disponibilidad de sala única, cálculo con ofertas e IVA (16%),
 * autenticación de usuarios, fechas limitadas, términos v1.0 y panel admin.
 */

document.addEventListener('DOMContentLoaded', () => {
  const db = window.metroHubDB;

  // --- ESTADO GLOBAL DE LA INTERFAZ ---
  const state = {
    currentView: 'home',
    session: null,
    profile: null,
    pendingAfterAuth: null,
    authMode: 'login',
    authEmail: '',
    authProfile: { nombre: '', telefono: '' },

    // Estado del flujo de reserva
    booking: {
      currentStep: 1,
      rentalType: 'hour', // 'hour', 'day', 'month'
      selectedSpaceId: 'beijing', // Sala por defecto
      selectedPlanId: null,
      selectedDate: getInitialDate(),
      daysMap: {}, // { 'YYYY-MM-DD': [10, 11, 12] }
      peopleCount: 1,
      
      customer: {
        comments: ''
      },

      confirmedReservation: null
    }
  };

  function getCaracasDate() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Caracas',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date()).reduce((result, part) => {
      result[part.type] = part.value;
      return result;
    }, {});
    return `${parts.year}-${parts.month}-${parts.day}`;
  }

  function addOneYear(dateKey) {
    const [year, month, day] = dateKey.split('-').map(Number);
    const maxDay = new Date(Date.UTC(year + 1, month, 0)).getUTCDate();
    return `${year + 1}-${String(month).padStart(2, '0')}-${String(Math.min(day, maxDay)).padStart(2, '0')}`;
  }

  function getInitialDate() {
    return getCaracasDate();
  }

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
  function navigateTo(viewName, scrollIntoSectionId = null, updateHash = true) {
    const aliases = { landing: 'home', spaces: 'home', planes: 'home', contacto: 'contact' };
    const route = aliases[viewName] || viewName;
    if (route === 'reservations' && !state.session) {
      state.pendingAfterAuth = 'reservations';
      openAuthModal('login');
      return;
    }

    state.currentView = route;
    const landing = document.getElementById('view-landing');
    const booking = document.getElementById('view-booking');
    const reservations = document.getElementById('view-reservations');
    const admin = document.getElementById('view-admin');
    const selectedTab = document.getElementById(`view-${route}`);

    [landing, booking, reservations, admin].forEach(view => {
      if (view) view.style.display = 'none';
    });
    document.querySelectorAll('.tab-view').forEach(view => { view.style.display = 'none'; });

    if (route === 'home') {
      landing.style.display = 'block';
      Array.from(landing.children).forEach(child => {
        child.style.display = child.hasAttribute('hidden') ? 'none' : '';
      });
    } else if (route === 'gallery' || route === 'location') {
      landing.style.display = 'block';
      Array.from(landing.children).forEach(child => {
        child.style.display = child === selectedTab ? 'block' : 'none';
      });
    }
    else if (route === 'booking') {
      booking.style.display = 'block';
      renderBookingFlow();
    } else if (route === 'reservations') {
      reservations.style.display = 'block';
      renderReservations();
    } else if (route === 'admin') {
      admin.style.display = 'block';
      renderAdminPanel();
    } else if (selectedTab) selectedTab.style.display = 'block';

    if (scrollIntoSectionId && route === 'home') {
      setTimeout(() => {
        const element = document.getElementById(scrollIntoSectionId);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const hashByRoute = { home: 'inicio', gallery: 'galeria', location: 'ubicacion', contact: 'contacto' };
    if (updateHash) {
      const hash = route === 'admin' ? 'admin' : (hashByRoute[route] || '');
      window.history.replaceState(null, '', hash ? `#${hash}` : window.location.pathname);
    }
    document.querySelectorAll('[data-nav]').forEach(link => {
      const target = aliases[link.getAttribute('data-nav')] || link.getAttribute('data-nav');
      link.classList.toggle('active', target === route);
    });
    closeMobileDrawer();
  }

  // Exponer navigateTo en window para navegación desde botones u onclick
  window.navigateTo = navigateTo;

  function syncUserHeader() {
    const name = document.getElementById('header-user-name');
    const logout = document.getElementById('header-logout');
    if (name) {
      name.textContent = state.session ? (state.profile && state.profile.nombre || state.session.user.email) : '';
      name.hidden = !state.session;
    }
    if (logout) logout.hidden = !state.session;
  }

  function openAuthModal(mode = 'login') {
    state.authMode = mode;
    const old = document.getElementById('user-auth-modal');
    if (old) old.remove();
    document.body.insertAdjacentHTML('beforeend', `
      <div class="modal-overlay active" id="user-auth-modal" role="dialog" aria-modal="true" aria-labelledby="user-auth-title">
        <div class="modal-box auth-modal-box">
          <div class="modal-header">
            <h2 class="modal-title" id="user-auth-title">Tu cuenta METRO-HUB</h2>
            <button type="button" class="btn-outline btn-sm" onclick="window.closeAuthModal()" aria-label="Cerrar">✕</button>
          </div>
          <div class="modal-body" id="user-auth-content"></div>
        </div>
      </div>
    `);
    renderAuthForm();
  }

  window.closeAuthModal = function() {
    const modal = document.getElementById('user-auth-modal');
    if (modal) modal.remove();
  };

  function renderAuthForm(codeSent = false) {
    const container = document.getElementById('user-auth-content');
    if (!container) return;
    const registering = state.authMode === 'register';
    container.innerHTML = codeSent ? `
      <p class="auth-description">Enviamos un código de 6 dígitos a <strong>${htmlEscape(state.authEmail)}</strong>. Ingrésalo para verificar tu correo e iniciar sesión.</p>
      <form onsubmit="window.verifyAuthCode(event)">
        <label class="form-label" for="auth-otp">Código de verificación</label>
        <input class="form-control auth-otp-input" id="auth-otp" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required />
        <p class="auth-error" id="auth-error" aria-live="polite"></p>
        <button class="btn btn-primary" type="submit" id="auth-submit">Verificar código</button>
        <button class="btn btn-outline" type="button" onclick="window.resendAuthCode()">Reenviar código</button>
      </form>
    ` : `
      <div class="auth-mode-tabs" role="tablist">
        <button type="button" class="${registering ? '' : 'active'}" onclick="window.setAuthMode('login')">Iniciar sesión</button>
        <button type="button" class="${registering ? 'active' : ''}" onclick="window.setAuthMode('register')">Crear cuenta</button>
      </div>
      <p class="auth-description">${registering ? 'Crea tu cuenta para reservar y consultar tus solicitudes.' : 'Te enviaremos un código de acceso de un solo uso a tu correo.'}</p>
      <form onsubmit="window.requestAuthCode(event)">
        ${registering ? `
          <label class="form-label" for="auth-name">Nombre completo</label>
          <input class="form-control" id="auth-name" autocomplete="name" required minlength="2" />
          <label class="form-label" for="auth-phone">Teléfono</label>
          <input class="form-control" id="auth-phone" type="tel" placeholder="+584129524091" pattern="\\+58[0-9]{10}" required />
        ` : ''}
        <label class="form-label" for="auth-email">Correo electrónico</label>
        <input class="form-control" id="auth-email" type="email" autocomplete="email" required value="${htmlEscape(state.authEmail)}" />
        <p class="auth-error" id="auth-error" aria-live="polite"></p>
        <button class="btn btn-primary" type="submit" id="auth-submit">Enviar código</button>
      </form>
    `;
  }

  window.setAuthMode = function(mode) {
    state.authMode = mode;
    state.authEmail = '';
    renderAuthForm();
  };

  window.requestAuthCode = async function(event) {
    event.preventDefault();
    const button = document.getElementById('auth-submit');
    const errorEl = document.getElementById('auth-error');
    const registering = state.authMode === 'register';
    state.authEmail = document.getElementById('auth-email').value.trim().toLowerCase();
    if (registering) {
      state.authProfile = {
        nombre: document.getElementById('auth-name').value.trim(),
        telefono: document.getElementById('auth-phone').value.trim()
      };
    }
    button.disabled = true;
    button.textContent = 'Enviando código...';
    errorEl.textContent = '';
    try {
      await db.requestEmailCode(state.authEmail, state.authProfile, registering);
      renderAuthForm(true);
    } catch (error) {
      errorEl.textContent = translateAuthError(error);
      button.disabled = false;
      button.textContent = 'Enviar código';
    }
  };

  window.verifyAuthCode = async function(event) {
    event.preventDefault();
    const button = document.getElementById('auth-submit');
    const errorEl = document.getElementById('auth-error');
    const token = document.getElementById('auth-otp').value.trim();
    if (!/^\d{6}$/.test(token)) {
      errorEl.textContent = 'Ingresa el código de verificación de 6 dígitos.';
      return;
    }
    button.disabled = true;
    button.textContent = 'Verificando...';
    errorEl.textContent = '';
    try {
      state.session = await db.verifyEmailCode(state.authEmail, token);
      if (!state.session) throw new Error('No se pudo iniciar la sesión. Solicita un nuevo código.');
      state.profile = await db.getProfile(state.session.user.id);
      syncUserHeader();
      window.closeAuthModal();
      const next = state.pendingAfterAuth;
      state.pendingAfterAuth = null;
      if (next) navigateTo(next);
      else if (state.currentView === 'booking' && state.booking.currentStep === 4) renderBookingFlow();
    } catch (error) {
      errorEl.textContent = translateAuthError(error);
      button.disabled = false;
      button.textContent = 'Verificar código';
    }
  };

  window.resendAuthCode = async function() {
    const errorEl = document.getElementById('auth-error');
    errorEl.textContent = 'Enviando un nuevo código...';
    try {
      await db.requestEmailCode(state.authEmail, state.authProfile, state.authMode === 'register');
      errorEl.textContent = 'Enviamos un nuevo código a tu correo.';
    } catch (error) {
      errorEl.textContent = translateAuthError(error);
    }
  };

  function translateAuthError(error) {
    const message = (error && error.message || '').toLowerCase();
    if (message.includes('invalid') || message.includes('expired') || message.includes('token')) return 'El código no es válido o venció. Revísalo o solicita uno nuevo.';
    if (message.includes('already registered')) return 'Ya existe una cuenta con ese correo. Inicia sesión.';
    if (message.includes('rate limit')) return 'Se alcanzó el límite de envíos. Espera un momento antes de intentarlo de nuevo.';
    if (message.includes('fetch') || message.includes('network')) return 'No se pudo conectar con el servicio. Verifica tu conexión e inténtalo de nuevo.';
    return error && error.message ? error.message : 'Ocurrió un error. Inténtalo de nuevo.';
  }

  const headerLogout = document.getElementById('header-logout');
  if (headerLogout) headerLogout.addEventListener('click', async () => {
    try {
      await db.signOut();
      state.session = null;
      state.profile = null;
      syncUserHeader();
      navigateTo('home');
    } catch (error) {
      alert(translateAuthError(error));
    }
  });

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

  function renderPlansCatalog(filter = 'all') {
    const container = document.getElementById('plans-cards-grid');
    if (!container) return;

    const plans = db.getPlans(true).filter(plan => filter === 'all' || plan.tipo === filter);
    container.innerHTML = plans.map(plan => {
      const featured = plan.id === 'fijo';
      const price = plan.precio == null
        ? '<span class="plan-price-custom">Consultar con un asesor</span>'
        : `<span class="plan-price-currency">$</span><span class="plan-price-amount">${Number(plan.precio).toFixed(2)}</span><span class="plan-price-period">${htmlEscape(plan.precio_periodo)}</span>`;
      const benefits = plan.beneficios.map(benefit => `
        <li class="plan-feature-item">
          ${getIcon('check', 16, 'plan-feature-icon')}
          <span>${htmlEscape(benefit)}</span>
        </li>
      `).join('');

      return `
        <article class="plan-card ${featured ? 'plan-featured' : ''}">
          ${plan.badge ? `<span class="plan-card-tag">${htmlEscape(plan.badge)}</span>` : ''}
          <header class="plan-card-header">
            <h3 class="plan-name">${htmlEscape(plan.nombre)}</h3>
            <p class="plan-subtitle">${htmlEscape(plan.descripcion)}</p>
          </header>
          <div class="plan-price-block">${price}</div>
          <ul class="plan-features-list">${benefits}</ul>
          <footer class="plan-card-footer">
            <button class="btn btn-primary" type="button" onclick="window.contactPlan('${htmlEscape(plan.id)}')">
              Solicitar reserva por WhatsApp
            </button>
            ${plan.precio == null ? '' : '<p class="vat-notice-badge">Precio antes de IVA (16%)</p>'}
          </footer>
        </article>
      `;
    }).join('');
  }

  document.querySelectorAll('.segmented-btn[data-plan-type]').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.segmented-btn[data-plan-type]').forEach(option => {
        option.classList.toggle('active', option === button);
      });
      renderPlansCatalog(button.dataset.planType);
    });
  });

  window.contactPlan = function(planId) {
    const plan = db.getPlan(planId);
    if (!plan) throw new Error(`No se encontró el plan ${planId}.`);
    const message = `Hola METRO-HUB, me interesa reservar el plan ${plan.nombre}. ¿Podrían confirmarme disponibilidad y próximos pasos?`;
    window.open(`https://wa.me/584129524091?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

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
    if (state.booking.selectedDate < getCaracasDate()) state.booking.selectedDate = getCaracasDate();
    if (state.booking.selectedDate > addOneYear(getCaracasDate())) state.booking.selectedDate = addOneYear(getCaracasDate());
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
    if (!db.hasLoadedOccupiedSlots(space.id, selectedDate)) {
      db.loadOccupiedSlots(space.id, selectedDate).then(() => {
        if (state.currentView === 'booking' && state.booking.currentStep === 2 &&
            state.booking.selectedSpaceId === space.id && state.booking.selectedDate === selectedDate) {
          renderBookingFlow();
        }
      }).catch(error => {
        const message = document.createElement('p');
        message.className = 'auth-error';
        message.textContent = `No se pudo consultar la disponibilidad: ${translateAuthError(error)}`;
        container.appendChild(message);
      });
    }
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
    const minDate = getCaracasDate();
    const maxDate = addOneYear(minDate);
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
      if (dateKey < minDate || dateKey > maxDate) continue;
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
            <button class="date-strip-nav-btn" onclick="window.shiftDateStrip(-1)" title="Día anterior" ${currentDateStr <= minDate ? 'disabled' : ''}>‹</button>
            <button class="date-strip-nav-btn" onclick="window.shiftDateStrip(1)" title="Día siguiente" ${currentDateStr >= maxDate ? 'disabled' : ''}>›</button>
          </div>
        </div>
        <div class="date-pills-row">
          ${pills}
        </div>
      </div>
    `;
  }

  window.selectDatePill = function(dateStr) {
    if (dateStr < getCaracasDate() || dateStr > addOneYear(getCaracasDate())) return;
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
    const requestedDate = `${y}-${m}-${d}`;
    if (requestedDate < getCaracasDate() || requestedDate > addOneYear(getCaracasDate())) return;
    state.booking.selectedDate = requestedDate;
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

  // --- PASO 4: CONFIRMACIÓN DE RESERVA AUTENTICADA ---
  function renderStep4(container) {
    const cust = state.booking.customer;
    const space = db.getSpace(state.booking.selectedSpaceId);

    if (!state.session || !state.profile) {
      state.booking.currentStep = 4;
      openAuthModal('login');
      return;
    }

    container.innerHTML = `
      <div class="booking-main-card">
        <div class="brand-bar-left" style="margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; text-transform: uppercase;">Paso 4: Confirma tus datos</h2>
          <p style="font-size: 0.875rem; color: var(--color-neutral-muted);">
            Reserva como ${state.profile.nombre} (${state.profile.email}) · ${state.profile.telefono}
          </p>
        </div>
        <form onsubmit="window.handleAuthenticatedBookingSubmit(event)">
          <div class="form-grid two-cols">
            <div class="form-group">
              <label class="form-label" for="inp-docid">Cédula de identidad</label>
              <input class="form-control" id="inp-docid" placeholder="V-18456789" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="inp-people">Personas (máximo ${space.cap_maxima})</label>
              <input class="form-control" id="inp-people" type="number" min="1" max="${space.cap_maxima}" value="${state.booking.peopleCount}" required />
            </div>
          </div>
          <div class="form-group" style="margin-top: 1rem;">
            <label class="form-label" for="inp-comments">Comentarios o requerimientos adicionales</label>
            <textarea class="form-control" id="inp-comments" rows="3" maxlength="500">${cust.comments}</textarea>
          </div>
          <label style="display: flex; align-items: flex-start; gap: 0.6rem; margin-top: 1.5rem; font-size: 0.85rem;">
            <input type="checkbox" id="inp-terms" required />
            <span>Acepto los <a href="#" onclick="window.openTermsModal(); return false;">Términos y Condiciones</a> de METRO-HUB.</span>
          </label>
          <p class="field-error-msg" id="booking-submit-error" aria-live="polite"></p>
          <div style="display: flex; justify-content: space-between; gap: 1rem; margin-top: 1.5rem;">
            <button type="button" class="btn btn-outline" onclick="window.goToStep(3)">← Volver a cotización</button>
            <button type="submit" class="btn btn-primary btn-lg" id="booking-submit-button">Confirmar reserva</button>
          </div>
        </form>
      </div>
    `;
  }


  // --- VALIDACIÓN DE RESERVA ---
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

  // Envío de la reserva de un usuario autenticado
  window.handleAuthenticatedBookingSubmit = async function(e) {
    e.preventDefault();
    const inpDocId = document.getElementById('inp-docid');
    const inpPeople = document.getElementById('inp-people');
    const inpTerms = document.getElementById('inp-terms');
    const docId = inpDocId.value.trim().toUpperCase();
    const validDocId = /^[VE]-?\d{6,9}$/.test(docId);
    const v5 = window.validatePeople(inpPeople);
    const errorEl = document.getElementById('booking-submit-error');
    const submitButton = document.getElementById('booking-submit-button');
    if (!validDocId || !v5 || !inpTerms.checked) {
      errorEl.textContent = !validDocId
        ? 'Ingresa una cédula válida (V o E y de 6 a 9 dígitos).'
        : (!v5 ? 'Verifica el número de personas.' : 'Debes aceptar los términos y condiciones.');
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Guardando reserva...';
    errorEl.textContent = '';
    const payload = {
      tipo: 'hour',
      space_id: state.booking.selectedSpaceId,
      daysMap: state.booking.daysMap,
      personas: state.booking.peopleCount,
      cliente_nombre: state.profile.nombre,
      cliente_telefono: state.profile.telefono,
      cliente_cedula: docId,
      cliente_tipo: 'individual',
      comentarios: document.getElementById('inp-comments').value
    };

    try {
      const result = await db.createAuthenticatedReservation(payload);
      if (result.error) throw new Error(result.error);
      state.booking.confirmedReservation = result.reservation;
      state.booking.currentStep = 5;
      renderBookingFlow();
    } catch (error) {
      errorEl.textContent = translateAuthError(error);
      submitButton.disabled = false;
      submitButton.textContent = 'Confirmar reserva';
    }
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
      `¡Hola METRO-HUB! Acabo de registrar mi reserva con código ${res.codigo}.\n` +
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
          ¡Recibimos tu solicitud de reserva!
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
    if (stepNum === 4 && !state.session) {
      state.booking.currentStep = 4;
      openAuthModal('login');
      return;
    }
    state.booking.currentStep = stepNum;
    renderBookingFlow();
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  window.advanceStep = function() {
    if (state.booking.currentStep < 5) {
      window.goToStep(state.booking.currentStep + 1);
    }
  };

  function htmlEscape(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function reservationStatusLabel(status) {
    const labels = {
      pendiente: 'Pendiente',
      confirmada: 'Confirmada',
      cancelada: 'Cancelada',
      rechazada: 'Rechazada'
    };
    return labels[status] || status;
  }

  function formatReservationDate(value) {
    if (!value) return 'Fecha no disponible';
    return new Intl.DateTimeFormat('es-VE', {
      dateStyle: 'long',
      timeZone: 'America/Caracas'
    }).format(new Date(value));
  }

  async function renderReservations() {
    const container = document.getElementById('reservations-content-area');
    if (!container) return;
    if (!state.session) {
      state.pendingAfterAuth = 'reservations';
      openAuthModal('login');
      return;
    }

    container.innerHTML = '<div class="booking-main-card"><p>Cargando tus reservas...</p></div>';
    try {
      const reservations = await db.getUserReservations(state.session.user.id);
      container.innerHTML = `
        <div class="booking-container" style="max-width: var(--max-width-container); margin: 0 auto;">
          <div class="booking-main-card">
            <div class="brand-bar-left">
              <h2 class="section-title">Mis Reservas</h2>
              <p class="section-subtitle">Reservas asociadas a tu cuenta METRO-HUB.</p>
            </div>
            ${reservations.length ? `<div class="user-reservations-list">${reservations.map(reservation => `
              <article class="user-reservation-card">
                <div>
                  <h3>${htmlEscape(reservation.space_name)}</h3>
                  <p>${htmlEscape(formatReservationDate(reservation.fecha_inicio))}</p>
                </div>
                <strong>$${Number(reservation.total).toFixed(2)} USD</strong>
                <span class="badge-status ${htmlEscape(reservation.estado)}">${htmlEscape(reservationStatusLabel(reservation.estado))}</span>
              </article>
            `).join('')}</div>` : '<p class="auth-description">Todavía no tienes reservas asociadas a tu cuenta.</p>'}
          </div>
        </div>
      `;
    } catch (error) {
      container.innerHTML = `<div class="booking-main-card"><p class="auth-error">${htmlEscape(translateAuthError(error))}</p></div>`;
    }
  }

  async function renderAdminPanel() {
    const container = document.getElementById('admin-content-area');
    if (!container) return;
    if (!state.session || !state.profile || state.profile.rol !== 'admin') {
      renderAdminLogin(container);
      return;
    }
    container.innerHTML = '<div class="booking-main-card"><p>Cargando panel administrativo...</p></div>';
    try {
      const reservations = await db.getAdminReservations();
      renderAdminDashboard(container, reservations);
    } catch (error) {
      container.innerHTML = `<div class="booking-main-card"><p class="auth-error">${htmlEscape(translateAuthError(error))}</p></div>`;
    }
  }

  function renderAdminLogin(container) {
    container.innerHTML = `
      <div class="booking-container admin-login-wrap">
        <div class="booking-main-card">
          <div class="brand-bar-left">
            <h2 class="section-title">Inicio de sesión administrativo</h2>
            <p class="section-subtitle">Acceso restringido al personal autorizado.</p>
          </div>
          <form onsubmit="window.handleAdminLogin(event)">
            <div class="form-group">
              <label class="form-label" for="admin-login-email">Correo administrativo</label>
              <input class="form-control" type="email" id="admin-login-email" autocomplete="username" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="admin-login-pass">Contraseña</label>
              <input class="form-control" type="password" id="admin-login-pass" autocomplete="current-password" required />
            </div>
            <p class="auth-error" id="admin-login-error" aria-live="polite"></p>
            <button type="submit" class="btn btn-primary" id="admin-login-submit">Iniciar sesión</button>
          </form>
        </div>
      </div>
    `;
  }

  window.handleAdminLogin = async function(event) {
    event.preventDefault();
    const button = document.getElementById('admin-login-submit');
    const errorEl = document.getElementById('admin-login-error');
    button.disabled = true;
    button.textContent = 'Verificando...';
    errorEl.textContent = '';
    try {
      const result = await db.signInAdmin(
        document.getElementById('admin-login-email').value.trim(),
        document.getElementById('admin-login-pass').value
      );
      state.session = result.session;
      state.profile = result.profile;
      syncUserHeader();
      renderAdminPanel();
    } catch (error) {
      errorEl.textContent = translateAuthError(error);
      button.disabled = false;
      button.textContent = 'Iniciar sesión';
    }
  };

  async function renderAdminDashboard(container, reservations) {
    const rows = reservations.length ? reservations.map(reservation => `
      <tr>
        <td>${htmlEscape(reservation.codigo)}</td>
        <td><span class="badge-status ${htmlEscape(reservation.estado)}">${htmlEscape(reservationStatusLabel(reservation.estado))}</span></td>
        <td>${htmlEscape(reservation.space_name)}</td>
        <td>${htmlEscape(reservation.cliente_nombre)}<br><small>${htmlEscape(reservation.cliente_email)}</small></td>
        <td>${htmlEscape(formatReservationDate(reservation.fecha_inicio))}</td>
        <td>$${Number(reservation.total).toFixed(2)}</td>
        <td>
          <select class="form-control admin-status-select" aria-label="Estado de reserva ${htmlEscape(reservation.codigo)}" onchange="window.adminSetStatus('${htmlEscape(reservation.id)}', this.value)">
            ${['pendiente', 'confirmada', 'cancelada', 'rechazada'].map(status => `<option value="${status}" ${status === reservation.estado ? 'selected' : ''}>${reservationStatusLabel(status)}</option>`).join('')}
          </select>
        </td>
      </tr>
    `).join('') : '<tr><td colspan="7">No hay reservas registradas.</td></tr>';
    container.innerHTML = `
      <div class="booking-container" style="max-width: var(--max-width-container); margin: 0 auto;">
        <div class="admin-heading">
          <div>
            <h2 class="section-title">Panel de Administración</h2>
            <p>Sesión: ${htmlEscape(state.profile.email)}</p>
          </div>
          <button type="button" class="btn btn-outline" onclick="window.adminLogout()">Cerrar sesión</button>
        </div>
        <div class="booking-main-card admin-reservations-table">
          <h3>Reservas</h3>
          <table class="admin-table">
            <thead><tr><th>Código</th><th>Estado</th><th>Espacio</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Actualizar estado</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  window.adminSetStatus = async function(id, status) {
    try {
      await db.updateReservationStatusRemote(id, status);
      await renderAdminPanel();
    } catch (error) {
      alert(translateAuthError(error));
      await renderAdminPanel();
    }
  };

  window.adminLogout = async function() {
    try {
      await db.signOut();
      state.session = null;
      state.profile = null;
      syncUserHeader();
      navigateTo('home');
    } catch (error) {
      alert(translateAuthError(error));
    }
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
            <p>Los datos recabados en la reserva se emplean exclusivamente para la gestión operativa y contacto de servicio, sin ser cedidos ni comercializados a terceros.</p>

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

  const contactForm = document.getElementById('contact-form');
  if (contactForm) contactForm.addEventListener('submit', event => {
    event.preventDefault();
    const form = new FormData(contactForm);
    const subject = encodeURIComponent(`Consulta desde METRO-HUB: ${form.get('name')}`);
    const body = encodeURIComponent(`${form.get('message')}\n\n${form.get('name')}\n${form.get('email')}`);
    document.getElementById('contact-form-status').textContent = 'Se abrirá tu aplicación de correo para enviar el mensaje.';
    window.location.href = `mailto:info@metrohubs.net?subject=${subject}&body=${body}`;
  });

  function navigateFromHash() {
    const hashRoutes = {
      '#inicio': 'home',
      '#galeria': 'gallery',
      '#ubicacion': 'location',
      '#contacto': 'contact',
      '#admin': 'admin'
    };
    navigateTo(hashRoutes[window.location.hash] || 'home', null, false);
  }
  window.addEventListener('hashchange', navigateFromHash);

  // Inicialización
  renderSpacesCatalog('all');
  renderPlansCatalog('all');
  (async function restoreSessionAndRoute() {
    try {
      state.session = await db.getSession();
      if (state.session) {
        state.profile = await db.getProfile(state.session.user.id);
        syncUserHeader();
      }
    } catch (error) {
      console.error('No se pudo restaurar la sesión de METRO-HUB:', error);
    }
    navigateFromHash();
  })();
});
