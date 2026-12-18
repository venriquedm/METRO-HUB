/**
 * METRO-HUB - Controlador Principal de la Aplicación
 * Arquitectura comercial: Áreas primero -> Planes después.
 * Modalidad A (Alquiler puntual: Day Pass + Salas por hora) vs Modalidad B (Membresías mensuales).
 * Disponibilidad mensual de unidades físicas y Bolsa de Horas de Sala Abonadas.
 */

document.addEventListener('DOMContentLoaded', () => {
  const db = window.metroHubDB;

  const state = {
    currentView: 'home',
    session: null,
    profile: null,
    localAdminUnlocked: false,
    adminTab: 'reservations',
    adminCreateKind: null,
    adminUploadingKey: '',
    homeSpaceFilter: 'all',
    editorialRoomsFilter: 'all',
    officeCatalogFilter: 'all',
    officeCatalogPage: 0,
    heroSlideIndex: 0,
    heroSlideTimer: null,
    heroSlides: [],
    plansCarousel: { pageIndex: 0, trackIndex: 0, totalPages: 1, isTransitioning: false, fallbackTimer: null, onTransitionEnd: null },
    editorialCarousel: { pageIndex: 0, trackIndex: 0, totalPages: 1, isTransitioning: false, fallbackTimer: null, onTransitionEnd: null },
    homeSelectedSpaceId: null,
    homeSelectedWorkspaceId: null,
    homePlanFilter: 'all',
    homeSelectedPlanId: null,
    activeExperienceIndex: 0,
    galleryFilter: 'all',
    lightbox: { open: false, items: [], index: 0 },
    spaceDetailType: null,
    selectedDetailSpaceId: null,
    selectedOfficeUnitId: null,
    detailReturnView: 'home',
    pendingPlanContext: null,
    returnTo: { type: 'home-spaces', detailType: null, spaceId: null, officeId: null },
    pendingAfterAuth: null,
    authMode: 'login',
    authEmail: '',
    authSuccessMsg: '',
    adminFilterStatus: 'all',
    adminSearchQuery: '',
    walletRedeem: {
      wallet: null,
      spaceId: 'beijing',
      selectedDate: '',
      calendarMonth: '',
      selectionsByDate: {},
      occupiedByDate: {},
      loadingSlots: false,
      submitting: false,
      error: ''
    },

    reservationsLookup: {
      codigo: '',
      email: '',
      searched: false,
      result: null,
      error: ''
    },

    booking: {
      currentStep: 1,
      bookingMode: 'hourly', // 'hourly' | 'day' | 'month'
      rentalType: 'hour', // 'hour' | 'day' | 'month'
      isSocialEvent: false,
      selectedSpaceId: null,
      selectedPlanId: null,
      selectedUnitId: null,
      durationMonths: 1,
      selectedDate: getInitialDate(),
      roomCalendarMonth: getInitialDate().slice(0, 7),
      monthlyRangeStartMonth: getCaracasDate().slice(0, 7),
      monthlyRangeEndMonth: getCaracasDate().slice(0, 7),
      monthlyStartDay: Number(getInitialDate().slice(-2)),
      dayPassDates: [],
      dayPassCalendarMonth: getCaracasDate().slice(0, 7),
      dayPassComparisonDismissed: false,
      flexExtraDayPassEnabled: false,
      flexExtraDayPassDates: [],
      flexExtraCalendarMonth: addMonthsToMonthKey(getCaracasDate().slice(0, 7), 1),
      extraRoom: {
        enabled: false,
        spaceId: 'beijing',
        selectedDate: null,
        calendarMonth: getInitialDate().slice(0, 7),
        calendarOpen: false,
        daysMap: {},
        peopleCount: 2
      },
      daysMap: {},
      metropolisTier: 'hasta_25',
      peopleCount: 1,
      desksCount: 1,
      officeModality: 'full', // 'fixed_desk' | 'team_4' | 'full'
      sharedZoneSuggestionDismissed: false,
      officeDeskSuggestionDismissed: false,
      areaSocialTab: 'coworking', // 'coworking' | 'events'
      activeCredit: null,
      lastMonthlyFetchKey: '',
      isFetchingMonthlyAvailability: false,
      lastDeskFetchKey: '',
      isFetchingDeskAvailability: false,
      lastUnitRangesFetchKey: '',
      isFetchingUnitRanges: false,
      lastSocialFetchKey: '',
      isFetchingSocialStatus: false,
      lastRoomFetchKey: '',
      isFetchingRoomAvailability: false,
      lastExtraRoomFetchKey: '',
      isFetchingExtraRoom: false,
      extraRoomOccupancyCache: {},
      customer: {
        nombre: '',
        email: '',
        telefono: '',
        cedula: '',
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

  function getCaracasCurrentHour() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Caracas',
      hour: '2-digit',
      hour12: false
    }).formatToParts(new Date());
    const hPart = parts.find(p => p.type === 'hour');
    const val = hPart ? Number(hPart.value) : 0;
    return val === 24 ? 0 : val;
  }

  function addOneYear(dateKey) {
    const [year, month, day] = dateKey.split('-').map(Number);
    const maxDay = new Date(Date.UTC(year + 1, month, 0)).getUTCDate();
    return `${year + 1}-${String(month).padStart(2, '0')}-${String(Math.min(day, maxDay)).padStart(2, '0')}`;
  }

  function getInitialDate() {
    return getNextOpenDate(getCaracasDate());
  }

  function monthKeyFromDate(dateKey) {
    return dateKey.slice(0, 7);
  }

  function addMonthsToMonthKey(monthKey, offset) {
    const [year, month] = monthKey.split('-').map(Number);
    const date = new Date(year, month - 1 + offset, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }

  function monthDistance(startMonth, endMonth) {
    const [startYear, startMonthNumber] = startMonth.split('-').map(Number);
    const [endYear, endMonthNumber] = endMonth.split('-').map(Number);
    return (endYear - startYear) * 12 + endMonthNumber - startMonthNumber;
  }

  function formatMonthLabel(monthKey) {
    const [year, month] = monthKey.split('-').map(Number);
    const names = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return `${names[month - 1]} ${year}`;
  }

  function formatDateLong(dateKey) {
    const [year, month, day] = dateKey.split('-').map(Number);
    const names = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return `${day} de ${names[month - 1]} de ${year}`;
  }

  function formatDateRange(startDate, endDate) {
    const crossesYear = startDate.slice(0, 4) !== endDate.slice(0, 4);
    const format = dateKey => {
      const [year, month, day] = dateKey.split('-');
      return `${day}/${month}${crossesYear || year !== getCaracasDate().slice(0, 4) ? `/${year}` : ''}`;
    };
    return `${format(startDate)} al ${format(endDate)}`;
  }

  function getMonthlyHoursCopy(plan, months, startDate, endDate) {
    const hoursPerMonth = Number(plan.horas_sala_mes || 0);
    const totalHours = hoursPerMonth * months;
    if (!hoursPerMonth) return null;
    if (months === 1) {
      return `Incluye ${hoursPerMonth} ${hoursPerMonth === 1 ? 'hora' : 'horas'} de sala abonadas a tu cuenta para usar durante el mes.`;
    }
    return `Incluye ${totalHours} horas de sala acumuladas (${hoursPerMonth}h/mes × ${months} meses) para usar libremente durante todo el período contratado (${formatDateRange(startDate, endDate)}).`;
  }

  function getMonthlyStartDayOptions(monthKey) {
    const [year, month] = monthKey.split('-').map(Number);
    const today = getCaracasDate();
    const firstDay = monthKey === monthKeyFromDate(today) ? Number(today.slice(-2)) : 1;
    const lastDay = new Date(year, month, 0).getDate();
    const options = [];
    for (let day = firstDay; day <= lastDay; day++) {
      const dateKey = `${monthKey}-${String(day).padStart(2, '0')}`;
      if (db.isBusinessDayOpen(dateKey)) options.push(day);
    }
    return options;
  }

  function updateMonthlySelectedDate() {
    const monthKey = state.booking.monthlyRangeStartMonth;
    const availableDays = getMonthlyStartDayOptions(monthKey);
    const preferredDay = state.booking.monthlyStartDay;
    const day = availableDays.includes(preferredDay) ? preferredDay : (availableDays[0] || 1);
    state.booking.monthlyStartDay = day;
    state.booking.selectedDate = `${monthKey}-${String(day).padStart(2, '0')}`;
  }

  function initializeMonthlyRange(reset = false) {
    const currentMonth = monthKeyFromDate(getCaracasDate());
    if (reset || !state.booking.monthlyRangeStartMonth || !state.booking.monthlyRangeEndMonth) {
      state.booking.monthlyRangeStartMonth = currentMonth;
      state.booking.monthlyRangeEndMonth = currentMonth;
      state.booking.monthlyStartDay = Number(getInitialDate().slice(-2));
    }
    updateMonthlySelectedDate();
    state.booking.durationMonths = monthDistance(
      state.booking.monthlyRangeStartMonth,
      state.booking.monthlyRangeEndMonth
    ) + 1;
  }

  function getNextOpenDate(dateKey) {
    const today = getCaracasDate();
    const maxDate = addOneYear(today);
    const boundedDate = dateKey < today ? today : (dateKey > maxDate ? maxDate : dateKey);
    const date = new Date(`${boundedDate}T12:00:00`);
    for (let attempt = 0; attempt <= 366; attempt++) {
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      if (key >= today && key <= maxDate && db.isBusinessDayOpen(key)) return key;
      date.setDate(date.getDate() + 1);
    }
    return boundedDate;
  }

  function getIcon(name, size = 18, className = '') {
    const icons = {
      wifi: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M5 12.55a11 11 0 0 1 14.08 0"></path><path d="M1.42 9a16 16 0 0 1 21.16 0"></path><path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path><line x1="12" y1="20" x2="12.01" y2="20"></line></svg>`,
      coffee: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>`,
      printer: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>`,
      users: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
      table: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><rect x="3" y="5" width="18" height="14" rx="2"></rect><line x1="3" y1="10" x2="21" y2="10"></line><line x1="10" y1="10" x2="10" y2="19"></line></svg>`,
      chair: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><path d="M6 3v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3"></path><path d="M6 10h12"></path><path d="M7 16v5"></path><path d="M17 16v5"></path></svg>`,
      check: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="${className}"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
      'arrow-right': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`,
      whatsapp: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" class="${className}"><path d="M17.472 14.382c-.301-.15-1.782-.879-2.058-.98-.276-.1-.476-.15-.677.15-.2.301-.776.98-.952 1.18-.175.201-.351.226-.652.075-.3-.151-1.27-.468-2.42-1.493-.895-.798-1.5-1.784-1.675-2.085-.176-.3-.019-.463.132-.613.135-.135.3-.351.451-.527.15-.176.2-.301.3-.502.1-.201.05-.376-.025-.526-.075-.151-.677-1.632-.928-2.234-.244-.587-.492-.507-.677-.516-.175-.008-.376-.01-.577-.01-.2 0-.526.075-.802.376-.275.301-1.052 1.029-1.052 2.508 0 1.48 1.077 2.909 1.228 3.11.15.201 2.12 3.238 5.136 4.542.717.31 1.277.496 1.713.634.72.229 1.375.197 1.893.119.578-.087 1.782-.728 2.033-1.43.25-.702.25-1.304.175-1.43-.075-.125-.276-.2-.577-.35zM12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.176L2 22l4.982-1.408A9.957 9.957 0 0 0 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.2a8.17 8.17 0 0 1-4.22-1.168l-.303-.18-2.96.837.842-2.885-.198-.316A8.18 8.18 0 0 1 3.8 12c0-4.522 3.678-8.2 8.2-8.2 4.522 0 8.2 3.678 8.2 8.2 0 4.522-3.678 8.2-8.2 8.2z"/></svg>`
    };
    return icons[name] || '';
  }

  // --- ENRUTAMIENTO Y VISTAS ---
  function navigateTo(viewName, scrollIntoSectionId = null, updateHash = true) {
    const aliases = { landing: 'home', spaces: 'home', planes: 'home', contacto: 'contact' };
    const route = aliases[viewName] || viewName;

    state.currentView = route;
    if (route !== 'space-detail' && route !== 'booking') {
      state.pendingPlanContext = null;
    }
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
      startHeroSlideshowTimer();
    } else if (route === 'gallery' || route === 'location') {
      stopHeroSlideshow();
      landing.style.display = 'block';
      Array.from(landing.children).forEach(child => {
        child.style.display = child === selectedTab ? 'block' : 'none';
      });
      if (route === 'gallery') renderGalleryView();
    } else if (route === 'booking') {
      stopHeroSlideshow();
      booking.style.display = 'block';
      renderBookingFlow();
    } else if (route === 'reservations') {
      stopHeroSlideshow();
      reservations.style.display = 'block';
      renderReservations();
    } else if (route === 'admin') {
      stopHeroSlideshow();
      admin.style.display = 'block';
      renderAdminPanel();
    } else if (selectedTab) {
      stopHeroSlideshow();
      selectedTab.style.display = 'block';
    }

    if (scrollIntoSectionId && route === 'home') {
      setTimeout(() => {
        const element = document.getElementById(scrollIntoSectionId);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const hashByRoute = { home: 'inicio', gallery: 'galeria', location: 'ubicacion', contact: 'contacto', 'space-detail': 'espacio' };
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

  window.navigateTo = navigateTo;

  function getUserInitials(fullName, email) {
    const cleanName = String(fullName || '').trim();
    if (cleanName) {
      const parts = cleanName.split(/\s+/).filter(Boolean);
      if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      return cleanName.slice(0, 2).toUpperCase();
    }
    const cleanEmail = String(email || '').trim();
    return cleanEmail ? cleanEmail.slice(0, 2).toUpperCase() : 'MH';
  }

  function closeProfileDropdown() {
    const dropdown = document.getElementById('header-profile-dropdown');
    const trigger = document.getElementById('header-profile-trigger');
    if (dropdown) dropdown.hidden = true;
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }

  function syncUserHeader() {
    const isSignedIn = Boolean(state.session && state.session.user);
    const fullName = isSignedIn
      ? ((state.profile && (state.profile.full_name || state.profile.nombre)) || '')
      : '';
    const email = isSignedIn
      ? ((state.profile && state.profile.email) || state.session.user.email || '')
      : '';
    const displayName = fullName || email;

    const profileMenu = document.getElementById('header-profile-menu');
    const initialsEl = document.getElementById('header-profile-initials');
    const fullnameEl = document.getElementById('header-profile-fullname');
    const emailEl = document.getElementById('header-profile-email');
    if (profileMenu) profileMenu.hidden = !isSignedIn;
    if (initialsEl) initialsEl.textContent = getUserInitials(fullName, email);
    if (fullnameEl) fullnameEl.textContent = fullName || 'Mi Cuenta METRO-HUB';
    if (emailEl) emailEl.textContent = email;
    if (!isSignedIn) closeProfileDropdown();

    const mobileUserWrap = document.getElementById('mobile-drawer-user');
    const mobileUserName = document.getElementById('mobile-drawer-user-name');
    if (mobileUserWrap) {
      mobileUserWrap.hidden = !isSignedIn;
      mobileUserWrap.style.display = isSignedIn ? 'flex' : 'none';
    }
    if (mobileUserName) mobileUserName.textContent = displayName;
  }

  const profileTrigger = document.getElementById('header-profile-trigger');
  const profileDropdown = document.getElementById('header-profile-dropdown');
  const profileReservationsBtn = document.getElementById('header-profile-reservations');
  if (profileTrigger && profileDropdown) {
    profileTrigger.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = profileDropdown.hidden;
      profileDropdown.hidden = !willOpen;
      profileTrigger.setAttribute('aria-expanded', String(willOpen));
    });
    document.addEventListener('click', (event) => {
      if (!profileDropdown.hidden && !event.target.closest('#header-profile-menu')) {
        closeProfileDropdown();
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !profileDropdown.hidden) {
        closeProfileDropdown();
      }
    });
  }
  if (profileReservationsBtn) {
    profileReservationsBtn.addEventListener('click', () => {
      closeProfileDropdown();
      navigateTo('reservations');
    });
  }

  function prefillCustomerFromProfile() {
    if (!state.profile && !state.session) return;
    const p = state.profile || {};
    state.booking.customer.nombre = p.full_name || p.nombre || state.booking.customer.nombre || '';
    state.booking.customer.email = p.email || (state.session && state.session.user && state.session.user.email) || state.booking.customer.email || '';
    state.booking.customer.telefono = p.phone || p.telefono || state.booking.customer.telefono || '';
    state.booking.customer.cedula = p.document_id || p.cedula || state.booking.customer.cedula || '';
  }

  function openAuthModal(mode = 'login', pendingTarget = null) {
    state.authMode = mode === 'register' ? 'register' : 'login';
    state.authSuccessMsg = '';
    if (pendingTarget) state.pendingAfterAuth = pendingTarget;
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

  window.openAuthModal = openAuthModal;

  window.closeAuthModal = function() {
    const modal = document.getElementById('user-auth-modal');
    if (modal) modal.remove();
  };

  function bindAuthRegisterValidation() {
    const phone = document.getElementById('auth-phone');
    const phoneCounter = document.getElementById('auth-phone-counter');
    const phoneError = document.getElementById('auth-err-phone');
    const docPrefix = document.getElementById('auth-doc-prefix');
    const docDigits = document.getElementById('auth-doc-digits');
    const docError = document.getElementById('auth-err-doc');

    if (phone) {
      const sanitizePhone = () => {
        const sanitized = phone.value.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
        phone.value = sanitized.slice(0, 13);
        if (phoneCounter) phoneCounter.textContent = `${phone.value.length}/13`;
        const valid = phone.value.length >= 10 && phone.value.length <= 13;
        if (phone.value && !valid) {
          setError(phone, phoneError, 'El teléfono debe tener entre 10 y 13 caracteres (ej. +584242838757).');
        } else {
          clearError(phone, phoneError);
          phone.classList.remove('is-valid');
        }
      };
      phone.addEventListener('input', sanitizePhone);
      phone.addEventListener('paste', event => {
        event.preventDefault();
        const pasted = event.clipboardData ? event.clipboardData.getData('text') : '';
        const start = phone.selectionStart || 0;
        const end = phone.selectionEnd || start;
        phone.setRangeText(pasted, start, end, 'end');
        sanitizePhone();
      });
      sanitizePhone();
    }

    if (docPrefix && docDigits) {
      const normalizeDoc = () => {
        docDigits.value = docDigits.value.replace(/\D/g, '').slice(0, 9);
        const digits = docDigits.value;
        const valid = isValidDocumentId(docPrefix.value, digits);
        if (digits && !valid) {
          setError(docDigits, docError, docPrefix.value === 'J'
            ? 'El RIF jurídico debe tener entre 8 y 9 dígitos.'
            : 'V- y E- deben tener entre 6 y 9 dígitos.');
        } else {
          clearError(docDigits, docError);
        }
      };
      docDigits.addEventListener('input', normalizeDoc);
      docDigits.addEventListener('blur', normalizeDoc);
      docPrefix.addEventListener('change', normalizeDoc);
    }
  }

  function renderAuthForm() {
    const container = document.getElementById('user-auth-content');
    if (!container) return;
    const registering = state.authMode === 'register';
    const configNotice = !db.isSupabaseConfigured()
      ? `<div class="auth-config-warning">Configura tus credenciales en <code>assets/js/supabase-config.js</code> para activar el inicio de sesión y registro en vivo.</div>`
      : '';
    const successHtml = state.authSuccessMsg
      ? `<div class="credit-booking-banner" style="margin-bottom:0.85rem;">${htmlEscape(state.authSuccessMsg)}</div>`
      : '';

    container.innerHTML = `
      <div class="auth-mode-tabs" role="tablist">
        <button type="button" class="${registering ? '' : 'active'}" onclick="window.setAuthMode('login')">Iniciar sesión</button>
        <button type="button" class="${registering ? 'active' : ''}" onclick="window.setAuthMode('register')">Crear cuenta</button>
      </div>
      ${configNotice}
      ${successHtml}
      <p class="auth-description">
        ${registering
          ? 'Crea tu cuenta METRO-HUB para gestionar tus solicitudes y canjear tu Bolsa de Horas de Sala.'
          : 'Ingresa con tu correo electrónico y contraseña para ver tus reservas y tu Bolsa de Horas.'}
      </p>
      <form onsubmit="window.handleAuthSubmit(event)" novalidate>
        ${registering ? `
          <div class="form-group">
            <label class="form-label" for="auth-name">Nombre completo</label>
            <input class="form-control" id="auth-name" autocomplete="name" placeholder="Ej. María González" required minlength="2" />
          </div>
          <div class="form-group">
            <label class="form-label" for="auth-email">Correo electrónico</label>
            <input class="form-control" id="auth-email" type="email" autocomplete="email" placeholder="tu@correo.com" required value="${htmlEscape(state.authEmail)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="auth-phone">Teléfono (WhatsApp)</label>
            <input class="form-control" id="auth-phone" type="tel" inputmode="tel" maxlength="13" placeholder="+584242838757" required />
            <span class="field-counter" id="auth-phone-counter">0/13</span>
            <span class="field-error-msg" id="auth-err-phone"></span>
          </div>
          <div class="form-group">
            <label class="form-label" for="auth-doc-digits">Cédula / RIF</label>
            <div class="document-composite">
              <select id="auth-doc-prefix" aria-label="Tipo de documento">
                <option value="V" selected>V-</option>
                <option value="E">E-</option>
                <option value="J">J-</option>
              </select>
              <input id="auth-doc-digits" type="text" inputmode="numeric" maxlength="9" placeholder="12345678" required />
            </div>
            <span class="field-error-msg" id="auth-err-doc"></span>
          </div>
          <div class="form-group">
            <label class="form-label" for="auth-password">Contraseña (mínimo 6 caracteres)</label>
            <input class="form-control" id="auth-password" type="password" autocomplete="new-password" minlength="6" placeholder="••••••" required />
          </div>
        ` : `
          <div class="form-group">
            <label class="form-label" for="auth-email">Correo electrónico</label>
            <input class="form-control" id="auth-email" type="email" autocomplete="email" placeholder="tu@correo.com" required value="${htmlEscape(state.authEmail)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="auth-password">Contraseña</label>
            <input class="form-control" id="auth-password" type="password" autocomplete="current-password" minlength="6" placeholder="••••••" required />
          </div>
        `}
        <p class="auth-error" id="auth-error" aria-live="polite"></p>
        <button class="btn btn-primary btn-lg" type="submit" id="auth-submit" style="width:100%;">
          ${registering ? 'Crear cuenta' : 'Iniciar sesión'}
        </button>
      </form>
    `;

    if (registering) bindAuthRegisterValidation();
  }

  window.setAuthMode = function(mode) {
    state.authMode = mode === 'register' ? 'register' : 'login';
    state.authSuccessMsg = '';
    renderAuthForm();
  };

  window.handleAuthSubmit = async function(event) {
    event.preventDefault();
    const button = document.getElementById('auth-submit');
    const errorEl = document.getElementById('auth-error');
    const registering = state.authMode === 'register';
    const email = (document.getElementById('auth-email').value || '').trim().toLowerCase();
    const password = document.getElementById('auth-password').value || '';
    state.authEmail = email;
    errorEl.textContent = '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errorEl.textContent = 'Ingresa un correo electrónico válido.';
      return;
    }
    if (password.length < 6) {
      errorEl.textContent = 'La contraseña debe tener al menos 6 caracteres.';
      return;
    }

    let fullName = '';
    let phone = '';
    let documentId = '';
    if (registering) {
      fullName = (document.getElementById('auth-name').value || '').trim();
      phone = (document.getElementById('auth-phone').value || '').trim();
      const docPrefix = document.getElementById('auth-doc-prefix').value;
      const docDigits = (document.getElementById('auth-doc-digits').value || '').trim();

      if (fullName.length < 2) {
        errorEl.textContent = 'Ingresa tu nombre completo.';
        return;
      }
      if (phone.length < 10 || phone.length > 13) {
        errorEl.textContent = 'El teléfono debe tener entre 10 y 13 caracteres (ej. +584242838757).';
        return;
      }
      if (!isValidDocumentId(docPrefix, docDigits)) {
        errorEl.textContent = docPrefix === 'J'
          ? 'El RIF jurídico debe tener entre 8 y 9 dígitos.'
          : 'La cédula V-/E- debe tener entre 6 y 9 dígitos.';
        return;
      }
      documentId = `${docPrefix}-${docDigits}`;
    }

    button.disabled = true;
    button.textContent = registering ? 'Creando cuenta...' : 'Iniciando sesión...';

    try {
      if (registering) {
        const res = await db.signUp({ email, password, full_name: fullName, phone, document_id: documentId });
        if (res.requiresEmailConfirmation) {
          state.authMode = 'login';
          state.authSuccessMsg = 'Cuenta creada. Revisa tu correo para confirmar tu cuenta y luego inicia sesión.';
          renderAuthForm();
          return;
        }
        state.session = res.session;
        state.profile = res.profile;
      } else {
        const res = await db.signInWithPassword(email, password);
        state.session = res.session;
        state.profile = res.profile;
      }

      prefillCustomerFromProfile();
      syncUserHeader();
      window.closeAuthModal();

      const next = state.pendingAfterAuth;
      state.pendingAfterAuth = null;
      if (next) {
        navigateTo(next);
      } else if (state.currentView === 'booking' && state.booking.currentStep === 4) {
        renderBookingFlow();
      } else if (state.currentView === 'reservations') {
        renderReservations();
      }
    } catch (error) {
      errorEl.textContent = translateAuthError(error);
      button.disabled = false;
      button.textContent = registering ? 'Crear cuenta' : 'Iniciar sesión';
    }
  };

  function translateAuthError(error) {
    return db.translateError(error);
  }

  async function performSignOut() {
    try {
      await db.signOut();
    } catch (error) {
      alert(translateAuthError(error));
      return;
    }
    state.session = null;
    state.profile = null;
    state.localAdminUnlocked = false;
    state.pendingAfterAuth = null;
    syncUserHeader();
    navigateTo('home');
  }

  const headerLogout = document.getElementById('header-logout');
  if (headerLogout) headerLogout.addEventListener('click', performSignOut);
  const mobileLogout = document.getElementById('mobile-drawer-logout');
  if (mobileLogout) mobileLogout.addEventListener('click', performSignOut);

  // Acceso privado discreto al panel administrativo mediante doble clic en el logo
  const headerLogoLink = document.querySelector('.header-logo-link');
  if (headerLogoLink) {
    headerLogoLink.addEventListener('dblclick', (event) => {
      event.preventDefault();
      navigateTo('admin');
    });
  }

  // Mobile Drawer
  const hamburgerBtn = document.getElementById('btn-hamburger');
  const drawerOverlay = document.getElementById('mobile-drawer-overlay');
  const drawer = document.getElementById('mobile-drawer');
  const drawerCloseBtn = document.getElementById('btn-drawer-close');

  function openMobileDrawer() {
    if (hamburgerBtn) hamburgerBtn.classList.add('open');
    if (hamburgerBtn) hamburgerBtn.setAttribute('aria-expanded', 'true');
    if (drawerOverlay) drawerOverlay.classList.add('active');
    if (drawer) drawer.classList.add('active');
    document.body.classList.add('drawer-open');
  }

  function closeMobileDrawer() {
    if (hamburgerBtn) hamburgerBtn.classList.remove('open');
    if (hamburgerBtn) hamburgerBtn.setAttribute('aria-expanded', 'false');
    if (drawerOverlay) drawerOverlay.classList.remove('active');
    if (drawer) drawer.classList.remove('active');
    document.body.classList.remove('drawer-open');
  }

  if (hamburgerBtn) hamburgerBtn.addEventListener('click', () => {
    if (hamburgerBtn.classList.contains('open')) closeMobileDrawer();
    else openMobileDrawer();
  });
  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeMobileDrawer);
  if (drawerOverlay) drawerOverlay.addEventListener('click', closeMobileDrawer);
  document.querySelectorAll('.mobile-drawer a, .mobile-drawer button').forEach(control => {
    control.addEventListener('click', closeMobileDrawer, { passive: true });
  });

  document.addEventListener('click', (e) => {
    const navEl = e.target.closest('[data-nav]');
    if (navEl) {
      e.preventDefault();
      const target = navEl.getAttribute('data-nav');
      const section = navEl.getAttribute('data-section');
      if (target === 'reservations' && !state.session) {
        closeMobileDrawer();
        openAuthModal('login', 'reservations');
        return;
      }
      if (target === 'booking' && !section) {
        // Llevar al catálogo visual de Nuestros Espacios en Inicio (nunca al Paso 1 aburrido)
        navigateTo('home', 'section-spaces');
        return;
      }
      navigateTo(target, section);
    }
  });

  document.querySelectorAll('.btn-space-filter[data-filter]').forEach(button => {
    button.addEventListener('click', () => {
      state.homeSpaceFilter = button.dataset.filter;
      document.querySelectorAll('.btn-space-filter[data-filter]').forEach(option => {
        const active = option === button;
        option.classList.toggle('active', active);
        option.setAttribute('aria-pressed', String(active));
      });
      renderSpacesCatalog(button.dataset.filter);
    });
  });

  document.querySelectorAll('.segmented-btn[data-plan-type]').forEach(button => {
    button.addEventListener('click', () => {
      state.homePlanFilter = button.dataset.planType;
      setPlansFilterButtons(button.dataset.planType);
      renderPlansCatalog(button.dataset.planType);
    });
  });

  // --- HELPERS DE FORMATO Y HORARIOS ---
  function formatSpaceCapacity(space) {
    const details = [];
    const maxCapacity = space.capacidad_max || space.cap_maxima;
    const tableCapacity = space.capacidad_mesa || space.cap_mesa;
    const chairCapacity = space.capacidad_sillas || space.cap_sillas;
    if (maxCapacity) details.push(`Máx. ${htmlEscape(maxCapacity)} pers.`);
    if (tableCapacity) details.push(`${htmlEscape(tableCapacity)}`);
    if (chairCapacity) details.push(`${htmlEscape(chairCapacity)}`);
    return details.join(' · ');
  }

  function formatEquipmentLine(space) {
    const equipment = (space.equipamiento || space.incluye || [])
      .filter(item => !/^\d.*(?:mesa|sillas)/i.test(item))
      .map(item => item.replace('Wi-Fi ilimitado', 'Wi-Fi').replace('Video beam/pantalla', 'Pantalla/Video beam'));
    return equipment.join(' · ');
  }

  function formatDateShort(dateStr) {
    if (!dateStr) return '';
    const [, m, d] = dateStr.split('-');
    return `${d}/${m}`;
  }

  function getBusinessHoursSummary() {
    const hours = db.getBusinessHours();
    const getDay = day => hours.find(hour => hour.day === day);
    const formatRange = hour => hour && hour.abierto
      ? `${formatBusinessHour(hour.open)} – ${formatBusinessHour(hour.close)}`
      : 'Cerrado';
    const weekdays = [1, 2, 3, 4, 5].map(getDay);
    const sameWeekdaySchedule = weekdays.every(hour =>
      hour && weekdays[0] && hour.abierto === weekdays[0].abierto &&
      hour.open === weekdays[0].open && hour.close === weekdays[0].close
    );
    const weekdayText = sameWeekdaySchedule
      ? `Lun–Vie: ${formatRange(weekdays[0])}`
      : weekdays.map((hour, index) => `${['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'][index + 1]}: ${formatRange(hour)}`).join(' · ');
    const saturdayText = `Sábados: ${formatRange(getDay(6))}`;
    const sundayText = `Domingos: ${formatRange(getDay(0))}`;
    return `${weekdayText} · ${saturdayText} · ${sundayText} (Feriados sujetos a confirmación)`;
  }

  function formatBusinessHour(hour) {
    const suffix = hour >= 12 && hour < 24 ? 'pm' : 'am';
    const clockHour = hour % 12 || 12;
    return `${clockHour}:00 ${suffix}`;
  }

  function renderBusinessHoursSummary() {
    const summary = getBusinessHoursSummary();
    document.querySelectorAll('.visit-hours-list').forEach(element => {
      element.textContent = summary;
    });

    const hours = db.getBusinessHours();
    const getDay = day => hours.find(hour => hour.day === day);
    const formatRange = hour => hour && hour.abierto
      ? `${formatBusinessHour(hour.open)} – ${formatBusinessHour(hour.close)}`
      : 'Cerrado';

    const mon = getDay(1);
    const sat = getDay(6);
    const sun = getDay(0);

    const weekdaysHoursEl = document.getElementById('stat-weekdays-hours');
    const saturdayHoursEl = document.getElementById('stat-saturday-hours');
    const sundayStatusEl = document.getElementById('stat-sunday-status');
    const socialCapEl = document.getElementById('stat-social-cap');
    const salonCapEl = document.getElementById('stat-salon-cap');

    if (weekdaysHoursEl) weekdaysHoursEl.textContent = mon ? formatRange(mon) : '8:00 am – 9:00 pm';
    if (saturdayHoursEl) saturdayHoursEl.textContent = `Sáb · ${sat ? formatRange(sat) : '9:00 am – 8:00 pm'}`;
    if (sundayStatusEl) sundayStatusEl.textContent = sun && sun.abierto ? `Dom · ${formatRange(sun)}` : 'Domingos cerrado';

    const socialSpace = db.getSpace('area-social');
    const salonSpace = db.getSpace('gran-salon');
    if (socialCapEl && socialSpace) socialCapEl.textContent = String(socialSpace.capacidad_max || socialSpace.cap_maxima || 25);
    if (salonCapEl && salonSpace) salonCapEl.textContent = String(salonSpace.capacidad_max || salonSpace.cap_maxima || 190);
  }

  function setPlansFilterButtons(filter) {
    document.querySelectorAll('.segmented-btn[data-plan-type]').forEach(button => {
      const active = button.dataset.planType === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  const AREA_SOCIAL_PLAN_IDS = ['daypass', 'freelancer-flex', 'freelancer-pro'];

  function getPlansForFilter(filter) {
    const rawPlans = db.getPlans(true);
    const hasNewTeam6 = rawPlans.some(p => p.id === 'equipo-metrohub-6');
    const plans = hasNewTeam6 ? rawPlans.filter(p => p.id !== 'equipo-metrohub-6-8') : rawPlans;
    if (filter === 'day') return plans.filter(plan => plan.tipo === 'por_dia');
    if (filter === 'freelancers') return plans.filter(plan => plan.tipo === 'mensual' && AREA_SOCIAL_PLAN_IDS.includes(plan.id));
    if (filter === 'offices') return plans.filter(plan => plan.tipo === 'mensual' && !AREA_SOCIAL_PLAN_IDS.includes(plan.id));
    return plans;
  }

  // --- CATÁLOGO DE ÁREAS Y ESPACIOS EN INICIO (ORDEN LÓGICO: ÁREA SOCIAL -> OFICINAS/ESCRITORIOS -> SALAS -> METRÓPOLIS) ---
  const OFFICIAL_SPACE_IDS = ['area-social', 'beijing', 'londres', 'tokio', 'berlin', 'gran-salon'];
  const ADMIN_SPACE_IDS = ['area-social', 'espacio-compartido', 'beijing', 'londres', 'tokio', 'berlin', 'gran-salon'];
  const OFFICIAL_OFFICE_UNIT_IDS = ['oficina-privada-1', 'oficina-4', 'oficina-privada-3', 'oficina-privada-4', 'oficina-privada-2', 'oficina-1'];
  const HOUR_WALLET_NOTE = 'Las horas incluidas en planes mensuales son canjeables únicamente en Sala Beijing y Sala Londres. Las demás salas se reservan de forma independiente.';

  const OFFICIAL_SPACE_PHOTOS = {
    'area-social': [
      'assets/img/espacios/area-social/img-4241.jpg',
      'assets/img/espacios/area-social/img-4240.jpg',
      'assets/img/espacios/area-social/img-4231.jpg',
      'assets/img/espacios/area-social/img-4232.jpg',
      'assets/img/espacios/area-social/area-social.jpg',
      'assets/img/espacios/area-social/img-4239.jpg',
      'assets/img/espacios/area-social/055dcc45-77d9-4974-a2a7-cfb721384651.jpg'
    ],
    'espacio-compartido': [
      'assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg',
      'assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg',
      'assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg',
      'assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg',
      'assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg'
    ],
    beijing: [
      'assets/img/espacios/sala-beijing/sala-beijing-2.jpg',
      'assets/img/espacios/sala-beijing/beijing.jpg',
      'assets/img/espacios/sala-beijing/63bf499f-3bba-49a3-889d-0d9a7e5bc45f.jpg',
      'assets/img/espacios/sala-beijing/7dc9ab91-f711-4228-9522-21c9f20275f7.jpg',
      'assets/img/espacios/sala-beijing/sala-beijing.jpg'
    ],
    londres: [
      'assets/img/espacios/sala-londres/7c4a3b6c-2c0e-4060-89ed-6109c0b340f9.jpg',
      'assets/img/espacios/sala-londres/05d1ff96-c195-4503-a966-37ab07372c1f.jpg',
      'assets/img/espacios/sala-londres/sala-londres-2.jpg',
      'assets/img/espacios/sala-londres/sala-londres.jpg'
    ],
    tokio: [
      'assets/img/espacios/sala-tokio/sala-tokio.jpg'
    ],
    berlin: [
      'assets/img/espacios/sala-berlin/img-4230.jpg',
      'assets/img/espacios/sala-berlin/img-4229.jpg',
      'assets/img/espacios/sala-berlin/90e44b05-59b6-4881-9a30-49f3f6cb124b.jpg',
      'assets/img/espacios/sala-berlin/e943fb94-a2f1-4313-a5d9-7690c83b718d.jpg',
      'assets/img/espacios/sala-berlin/7438a12e-d373-43bd-835c-ec0ba8289cfa.jpg',
      'assets/img/espacios/sala-berlin/32f505aa-6806-4985-a30d-a020d5bd8bdb.jpg',
      'assets/img/espacios/sala-berlin/sala-berlin.jpg'
    ],
    'gran-salon': [
      'assets/img/espacios/metropolis/img-4243.jpg',
      'assets/img/espacios/metropolis/sala-metropolis.jpg',
      'assets/img/espacios/metropolis/img-4242.jpg',
      'assets/img/espacios/metropolis/8b8893b8-2200-448a-9ee4-ab1eb842154b.jpg',
      'assets/img/espacios/metropolis/metropolis-2.jpg',
      'assets/img/espacios/metropolis/90f4466c-400a-44a8-a304-bb247c0603ec.jpg',
      'assets/img/espacios/metropolis/160d9e8b-595f-4800-83ca-0f0621f267a3.jpg',
      'assets/img/espacios/metropolis/8697d744-1197-42a6-977a-d8b55bc3be6d.jpg'
    ]
  };

  const OFFICIAL_UNIT_PHOTOS = {
    'oficina-privada-1': [
      'assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg'
    ],
    'oficina-4': [
      'assets/img/espacios/oficina-5/img-4228.jpg',
      'assets/img/espacios/oficina-5/oficina-5.jpg',
      'assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg'
    ],
    'oficina-privada-2': [
      'assets/img/espacios/oficina-5/img-4228.jpg',
      'assets/img/espacios/oficina-5/oficina-5.jpg'
    ],
    'oficina-privada-3': [
      'assets/img/espacios/oficina-10/1303860a-de9e-48ec-9bc0-1c81de983824.jpg',
      'assets/img/espacios/oficina-10/oficina-10-escritorio-fijo-en-oficina-privada.jpg'
    ],
    'oficina-privada-4': [
      'assets/img/espacios/oficina-11/img-4236.jpg',
      'assets/img/espacios/oficina-11/oficina-11-escritorio-fijo-en-oficina-privada.jpg'
    ],
    'oficina-1': [
      'assets/img/espacios/oficina-11/img-4236.jpg',
      'assets/img/espacios/oficina-5/img-4228.jpg',
      'assets/img/espacios/oficina-10/1303860a-de9e-48ec-9bc0-1c81de983824.jpg'
    ],
    'escritorios-fijos': [
      'assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg',
      'assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg',
      'assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg',
      'assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg',
      'assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg'
    ]
  };

  const OFFICIAL_AMBIENTE_PHOTOS = (window.METROHUB_MOCK_DATA && Array.isArray(window.METROHUB_MOCK_DATA.ambientePhotos) && window.METROHUB_MOCK_DATA.ambientePhotos.length)
    ? window.METROHUB_MOCK_DATA.ambientePhotos
    : [
      'assets/img/espacios/lobbys-y-recepcion/img-4226.jpg',
      'assets/img/espacios/lobbys-y-recepcion/img-4245.jpg',
      'assets/img/espacios/lobbys-y-recepcion/img-4237.jpg',
      'assets/img/espacios/lobbys-y-recepcion/img-4238.jpg',
      'assets/img/espacios/lobbys-y-recepcion/f4655ee8-ebc2-4687-be1e-8270c552c59c.jpg'
    ];

  function getOfficialOfficeUnits(activeOnly = true) {
    const units = db.getPhysicalUnits(activeOnly).filter(unit => unit.tipo !== 'escritorio_fijo');
    return units.sort((a, b) => {
      const ia = OFFICIAL_OFFICE_UNIT_IDS.indexOf(a.id);
      const ib = OFFICIAL_OFFICE_UNIT_IDS.indexOf(b.id);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return String(a.nombre || '').localeCompare(String(b.nombre || ''));
    });
  }

  function getSharedZoneTotalDesks() {
    const sharedZone = db.getSpace('espacio-compartido');
    if (sharedZone && Number(sharedZone.total_desks) > 0) return Number(sharedZone.total_desks);
    return 6;
  }

  function getOrderedLandingAreas() {
    const allSpaces = db.getSpaces(true).filter(s => s.id !== 'espacio-compartido');
    const byId = id => allSpaces.find(s => s.id === id);
    const workspaces = (window.METROHUB_MOCK_DATA && window.METROHUB_MOCK_DATA.workspaceOptions) || [];
    const items = [];
    const includedSpaceIds = new Set();

    const areaSocial = byId('area-social');
    if (areaSocial) {
      items.push({ kind: 'space', id: areaSocial.id, data: areaSocial, filters: ['area-social', 'metropolis'] });
      includedSpaceIds.add(areaSocial.id);
    }
    workspaces.forEach(ws => {
      if (ws.id === 'oficinas-privadas') {
        const activeOfficeUnits = getOfficialOfficeUnits(true);
        if (!activeOfficeUnits.length) return;
      } else if (ws.id === 'escritorios-fijos') {
        const sharedZone = db.getSpace('espacio-compartido');
        const deskPlan = db.getPlan('espacio-compartido-fijo');
        if ((sharedZone && sharedZone.activo === false) || (deskPlan && !deskPlan.activo)) return;
      }
      items.push({ kind: 'workspace', id: ws.id, data: ws, filters: ['oficinas-escritorios'] });
    });
    ['beijing', 'londres', 'tokio', 'berlin'].forEach(roomId => {
      const room = byId(roomId);
      if (room && !includedSpaceIds.has(room.id)) {
        items.push({ kind: 'space', id: room.id, data: room, filters: ['salas'] });
        includedSpaceIds.add(room.id);
      }
    });
    const metropolis = byId('gran-salon');
    if (metropolis && !includedSpaceIds.has(metropolis.id)) {
      items.push({ kind: 'space', id: metropolis.id, data: metropolis, filters: ['metropolis'] });
      includedSpaceIds.add(metropolis.id);
    }
    // Incluir cualquier nueva sala o área creada dinámicamente desde #admin
    allSpaces.forEach(sp => {
      if (includedSpaceIds.has(sp.id)) return;
      const filters = sp.categoria === 'salas' ? ['salas'] : (sp.categoria === 'area-social' ? ['area-social'] : ['metropolis']);
      items.push({ kind: 'space', id: sp.id, data: sp, filters });
      includedSpaceIds.add(sp.id);
    });
    return items;
  }

  function getSpaceCapacityBadgeText(space) {
    const maxCapacity = Number(space.capacidad_max || space.cap_maxima || 0);
    if (!maxCapacity) return '';
    if (space.id === 'area-social' || space.id === 'gran-salon') return `Hasta ${maxCapacity} pers.`;
    return `Máx. ${maxCapacity} pers.`;
  }

  const EDITORIAL_PURPOSE_COPY = {
    beijing: 'Cuando las decisiones clave necesitan un espacio privado.',
    londres: 'Cuando tu presentación exige diseño, luz y versatilidad.',
    tokio: 'Cuando tu equipo se reúne para capacitar, idear y avanzar.',
    berlin: 'Cuando las juntas directivas y talleres marcan el rumbo.',
    'area-social': 'Cuando tu encuentro privado merece cercanía, diseño y estilo.',
    'gran-salon': 'Cuando tu conferencia o evento corporativo es el protagonista.'
  };

  let homeRevealObserver = null;
  function observeRevealElements() {
    const targets = document.querySelectorAll('.reveal-on-scroll:not(.is-visible)');
    if (!targets.length) return;
    if (typeof window.IntersectionObserver !== 'function') {
      targets.forEach(el => el.classList.add('is-visible'));
      return;
    }
    if (!homeRevealObserver) {
      homeRevealObserver = new window.IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            homeRevealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
    }
    targets.forEach(el => homeRevealObserver.observe(el));
  }

  window.scrollToEditorialRooms = function() {
    const target = document.getElementById('section-editorial-rooms');
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  };

  window.openAreaSocialEventsDetail = function() {
    state.booking.areaSocialTab = 'events';
    window.openSpaceDetail('space', 'area-social');
  };

  function getViewportWidth() {
    return (typeof window.innerWidth === 'number' && window.innerWidth > 0) ? window.innerWidth : 1280;
  }

  function getPlansPerPage() {
    const w = getViewportWidth();
    if (w >= 1024) return 3;
    if (w >= 768) return 2;
    return 1;
  }

  function getEditorialPerPage() {
    return getViewportWidth() >= 768 ? 2 : 1;
  }

  function chunkArray(items, size) {
    const out = [];
    const step = Math.max(Number(size) || 1, 1);
    for (let i = 0; i < items.length; i += step) {
      out.push(items.slice(i, i + step));
    }
    return out;
  }

  function bindCarouselSwipe(viewportId, onStep) {
    const vp = document.getElementById(viewportId);
    if (!vp || (vp.dataset && vp.dataset.swipeBound === 'true')) return;
    if (vp.dataset) vp.dataset.swipeBound = 'true';
    let startX = 0;
    let startY = 0;
    vp.addEventListener('touchstart', (e) => {
      if (!e.touches || !e.touches.length) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    vp.addEventListener('touchend', (e) => {
      if (!e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        onStep(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  const CAROUSEL_CONFIG = {
    plans: {
      stateKey: 'plansCarousel',
      trackId: 'plans-cards-grid',
      viewportId: 'plans-carousel-viewport',
      shellId: 'plans-carousel-shell',
      prevId: 'plans-carousel-prev',
      nextId: 'plans-carousel-next',
      dotsId: 'plans-carousel-dots',
      goToFn: 'goToPlansCarouselPage',
      cardSelector: '.plan-card',
      onCardActivate(card) {
        const planId = card && card.dataset ? card.dataset.planId : null;
        if (planId) window.openPlanVisualPreview(planId);
      }
    },
    editorial: {
      stateKey: 'editorialCarousel',
      trackId: 'editorial-rooms-grid',
      viewportId: 'editorial-carousel-viewport',
      shellId: 'editorial-carousel-shell',
      prevId: 'editorial-carousel-prev',
      nextId: 'editorial-carousel-next',
      dotsId: 'editorial-carousel-dots',
      goToFn: 'goToEditorialCarouselPage',
      cardSelector: '.editorial-room-piece',
      onCardActivate(card) {
        if (!card || !card.dataset) return;
        if (card.dataset.editorialAction === 'area-social-events') {
          window.openAreaSocialEventsDetail();
        } else if (card.dataset.spaceId) {
          window.openSpaceDetail('space', card.dataset.spaceId);
        }
      }
    }
  };

  function isReducedMotionPreferred() {
    return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function nextFrame(cb) {
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => window.requestAnimationFrame(cb));
    } else {
      cb();
    }
  }

  function clearCarouselTransition(prefix) {
    const cfg = CAROUSEL_CONFIG[prefix];
    const cs = state[cfg.stateKey];
    const track = document.getElementById(cfg.trackId);
    if (cs.fallbackTimer) {
      clearTimeout(cs.fallbackTimer);
      cs.fallbackTimer = null;
    }
    if (track && cs.onTransitionEnd && typeof track.removeEventListener === 'function') {
      track.removeEventListener('transitionend', cs.onTransitionEnd);
    }
    cs.onTransitionEnd = null;
    cs.isTransitioning = false;
  }

  function resolveRealPageFromTrack(trackIndex, totalPages) {
    if (totalPages <= 1) return 0;
    if (trackIndex <= 0) return totalPages - 1;
    if (trackIndex >= totalPages + 1) return 0;
    return trackIndex - 1;
  }

  function syncCarouselDotsAndArrows(prefix) {
    const cfg = CAROUSEL_CONFIG[prefix];
    const cs = state[cfg.stateKey];
    const shell = document.getElementById(cfg.shellId);
    const prevBtn = document.getElementById(cfg.prevId);
    const nextBtn = document.getElementById(cfg.nextId);
    const dotsEl = document.getElementById(cfg.dotsId);
    const safeTotal = Math.max(Number(cs.totalPages) || 1, 1);
    const activeDot = resolveRealPageFromTrack(cs.trackIndex, safeTotal);
    cs.pageIndex = activeDot;

    if (shell && shell.classList) {
      shell.classList.toggle('is-single-page', safeTotal <= 1);
    }
    // En bucle infinito con > 1 página, ambas flechas permanecen siempre habilitadas
    if (prevBtn) prevBtn.disabled = safeTotal <= 1;
    if (nextBtn) nextBtn.disabled = safeTotal <= 1;

    if (dotsEl) {
      if (safeTotal <= 1) {
        dotsEl.innerHTML = '';
        dotsEl.style.display = 'none';
      } else {
        dotsEl.style.display = 'flex';
        dotsEl.innerHTML = Array.from({ length: safeTotal }, (_, i) => `
          <button type="button"
            class="mh-carousel-dot ${i === activeDot ? 'is-active' : ''}"
            role="tab"
            aria-selected="${i === activeDot}"
            aria-label="Página ${i + 1} de ${safeTotal}"
            onclick="window.${cfg.goToFn}(${i})">
          </button>
        `).join('');
      }
    }
  }

  function setTrackTransform(track, trackIndex, animate) {
    if (!track) return;
    if (!animate) {
      if (track.classList) track.classList.add('is-no-transition');
      if (track.style) track.style.transform = `translateX(-${trackIndex * 100}%)`;
      void track.offsetWidth;
      nextFrame(() => {
        if (track.classList) track.classList.remove('is-no-transition');
      });
    } else {
      if (track.classList) track.classList.remove('is-no-transition');
      if (track.style) track.style.transform = `translateX(-${trackIndex * 100}%)`;
    }
  }

  function bindCarouselDelegation(prefix) {
    const cfg = CAROUSEL_CONFIG[prefix];
    const track = document.getElementById(cfg.trackId);
    if (!track || (track.dataset && track.dataset.delegated === 'true')) return;
    if (track.dataset) track.dataset.delegated = 'true';
    track.addEventListener('click', (e) => {
      const card = e.target && typeof e.target.closest === 'function'
        ? e.target.closest(cfg.cardSelector)
        : null;
      if (!card || !track.contains(card)) return;
      cfg.onCardActivate(card);
    });
    track.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target && typeof e.target.closest === 'function'
        ? e.target.closest(cfg.cardSelector)
        : null;
      if (!card || !track.contains(card)) return;
      e.preventDefault();
      cfg.onCardActivate(card);
    });
  }

  function mountInfiniteCarousel(prefix, pageHtmlList, preservePage = false) {
    const cfg = CAROUSEL_CONFIG[prefix];
    const cs = state[cfg.stateKey];
    const track = document.getElementById(cfg.trackId);
    if (!track) return;

    clearCarouselTransition(prefix);

    const totalPages = Math.max(pageHtmlList.length, 1);
    cs.totalPages = totalPages;

    if (totalPages <= 1) {
      cs.pageIndex = 0;
      cs.trackIndex = 0;
      track.innerHTML = pageHtmlList.join('');
      setTrackTransform(track, 0, false);
    } else {
      const markClone = (html, cloneType) => html
        .replace('<div class="carousel-page ', `<div data-clone="${cloneType}" aria-hidden="true" class="carousel-page `)
        .replace(/\stabindex="0"/g, ' tabindex="-1"');
      const firstClone = markClone(pageHtmlList[0], 'first');
      const lastClone = markClone(pageHtmlList[totalPages - 1], 'last');
      track.innerHTML = [lastClone, ...pageHtmlList, firstClone].join('');

      const targetRealPage = preservePage && cs.pageIndex < totalPages ? cs.pageIndex : 0;
      cs.pageIndex = targetRealPage;
      cs.trackIndex = targetRealPage + 1;
      setTrackTransform(track, cs.trackIndex, false);
    }

    syncCarouselDotsAndArrows(prefix);
    bindCarouselDelegation(prefix);
    bindCarouselSwipe(cfg.viewportId, (delta) => stepInfiniteCarousel(prefix, delta));
  }

  function stepInfiniteCarousel(prefix, delta) {
    const cfg = CAROUSEL_CONFIG[prefix];
    const cs = state[cfg.stateKey];
    const track = document.getElementById(cfg.trackId);
    const totalPages = Math.max(Number(cs.totalPages) || 1, 1);
    if (!track || totalPages <= 1 || cs.isTransitioning) return;

    const dir = delta >= 0 ? 1 : -1;
    const nextTrackIndex = cs.trackIndex + dir;

    if (isReducedMotionPreferred()) {
      const realIdx = resolveRealPageFromTrack(nextTrackIndex, totalPages);
      cs.trackIndex = realIdx + 1;
      setTrackTransform(track, cs.trackIndex, false);
      syncCarouselDotsAndArrows(prefix);
      return;
    }

    cs.isTransitioning = true;
    cs.trackIndex = nextTrackIndex;
    setTrackTransform(track, nextTrackIndex, true);
    syncCarouselDotsAndArrows(prefix);

    const finalize = () => {
      clearCarouselTransition(prefix);
      if (cs.trackIndex <= 0) {
        cs.trackIndex = totalPages;
        setTrackTransform(track, cs.trackIndex, false);
      } else if (cs.trackIndex >= totalPages + 1) {
        cs.trackIndex = 1;
        setTrackTransform(track, cs.trackIndex, false);
      }
      syncCarouselDotsAndArrows(prefix);
    };

    const onEnd = (event) => {
      if (event && (event.target !== track || (event.propertyName && event.propertyName !== 'transform'))) return;
      finalize();
    };
    cs.onTransitionEnd = onEnd;
    track.addEventListener('transitionend', onEnd);
    // Respaldo de seguridad por si transitionend no dispara (cambio de pestaña / headless)
    cs.fallbackTimer = setTimeout(finalize, 520);
  }

  function goToInfiniteCarouselPage(prefix, dotIndex) {
    const cfg = CAROUSEL_CONFIG[prefix];
    const cs = state[cfg.stateKey];
    const track = document.getElementById(cfg.trackId);
    const totalPages = Math.max(Number(cs.totalPages) || 1, 1);
    if (!track || totalPages <= 1 || cs.isTransitioning) return;

    const safeDot = Math.max(0, Math.min(Number(dotIndex) || 0, totalPages - 1));
    const targetTrackIndex = safeDot + 1;
    if (targetTrackIndex === cs.trackIndex) return;

    if (isReducedMotionPreferred()) {
      cs.trackIndex = targetTrackIndex;
      setTrackTransform(track, cs.trackIndex, false);
      syncCarouselDotsAndArrows(prefix);
      return;
    }

    cs.isTransitioning = true;
    cs.trackIndex = targetTrackIndex;
    setTrackTransform(track, targetTrackIndex, true);
    syncCarouselDotsAndArrows(prefix);

    const finalize = () => {
      clearCarouselTransition(prefix);
      syncCarouselDotsAndArrows(prefix);
    };
    const onEnd = (event) => {
      if (event && (event.target !== track || (event.propertyName && event.propertyName !== 'transform'))) return;
      finalize();
    };
    cs.onTransitionEnd = onEnd;
    track.addEventListener('transitionend', onEnd);
    cs.fallbackTimer = setTimeout(finalize, 520);
  }

  // --- HERO SLIDESHOW (CROSSFADE LENTO DE 4 FOTOS HORIZONTALES CURADAS) ---
  function pickHorizontalPhoto(photos, fallback) {
    const list = (photos || []).filter(Boolean);
    const wide = list.find(src => getGalleryPhotoOrientation(src) === 'horizontal');
    return wide || fallback;
  }

  function getCuratedHeroSlides() {
    const areaSocial = db.getSpace('area-social');
    const metropolis = db.getSpace('gran-salon');
    const sharedZone = db.getSpace('espacio-compartido');
    const beijing = db.getSpace('beijing');

    const candidates = [
      {
        src: pickHorizontalPhoto(areaSocial ? getSpacePhotos(areaSocial) : [], 'assets/img/espacios/area-social/img-4241.jpg'),
        alt: 'Área Social de METRO-HUB Coworking en Paseo Las Mercedes, Caracas'
      },
      {
        src: pickHorizontalPhoto(metropolis ? getSpacePhotos(metropolis) : [], 'assets/img/espacios/metropolis/img-4243.jpg'),
        alt: 'Sala Metrópolis para conferencias y eventos en METRO-HUB'
      },
      {
        src: pickHorizontalPhoto(sharedZone ? getSpacePhotos(sharedZone) : [], 'assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg'),
        alt: 'Zona Compartida con Escritorios Fijos en METRO-HUB'
      },
      {
        src: pickHorizontalPhoto(beijing ? getSpacePhotos(beijing) : [], 'assets/img/espacios/sala-beijing/sala-beijing-2.jpg'),
        alt: 'Sala de reuniones ejecutiva en METRO-HUB Caracas'
      }
    ];

    const seen = new Set();
    return candidates.filter(slide => {
      if (!slide.src || seen.has(slide.src)) return false;
      seen.add(slide.src);
      return true;
    }).slice(0, 4);
  }

  function stopHeroSlideshow() {
    if (state.heroSlideTimer) {
      clearInterval(state.heroSlideTimer);
      state.heroSlideTimer = null;
    }
  }

  function applyHeroSlideActive(index) {
    const total = state.heroSlides.length;
    if (!total) return;
    const safeIdx = ((index % total) + total) % total;
    state.heroSlideIndex = safeIdx;

    const layersWrap = document.getElementById('hero-slideshow-layers');
    if (layersWrap && typeof layersWrap.querySelectorAll === 'function') {
      layersWrap.querySelectorAll('.hero-slide-layer').forEach((layer, i) => {
        layer.classList.toggle('is-active', i === safeIdx);
      });
    }
    const indWrap = document.getElementById('hero-slide-indicators');
    if (indWrap && typeof indWrap.querySelectorAll === 'function') {
      indWrap.querySelectorAll('.hero-slide-dot').forEach((btn, i) => {
        const active = i === safeIdx;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    }
  }

  function startHeroSlideshowTimer() {
    stopHeroSlideshow();
    if (state.currentView !== 'home') return;
    if (!state.heroSlides || state.heroSlides.length <= 1) return;
    const reducedMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    state.heroSlideTimer = setInterval(() => {
      if (state.currentView !== 'home') {
        stopHeroSlideshow();
        return;
      }
      applyHeroSlideActive(state.heroSlideIndex + 1);
    }, 6800);
  }

  window.goToHeroSlide = function(index) {
    applyHeroSlideActive(index);
    startHeroSlideshowTimer();
  };

  function renderHeroSlideshow() {
    const layersWrap = document.getElementById('hero-slideshow-layers');
    const indWrap = document.getElementById('hero-slide-indicators');
    if (!layersWrap) return;

    const slides = getCuratedHeroSlides();
    state.heroSlides = slides;
    if (state.heroSlideIndex >= slides.length) state.heroSlideIndex = 0;

    layersWrap.innerHTML = slides.map((slide, idx) => `
      <div class="hero-slide-layer ${idx === state.heroSlideIndex ? 'is-active' : ''}">
        <img ${idx === 0 ? 'id="hero-panoramic-img"' : ''} src="${htmlEscape(slide.src)}" alt="${htmlEscape(slide.alt)}" class="hero-photo-img" ${idx === 0 ? '' : 'loading="lazy"'} />
      </div>
    `).join('');

    if (indWrap) {
      indWrap.innerHTML = slides.length > 1
        ? slides.map((_, idx) => `
          <button type="button"
            class="hero-slide-dot ${idx === state.heroSlideIndex ? 'is-active' : ''}"
            role="tab"
            aria-selected="${idx === state.heroSlideIndex}"
            aria-label="Ver fotografía ${idx + 1} de ${slides.length}"
            onclick="window.goToHeroSlide(${idx})">
          </button>
        `).join('')
        : '';
    }

    startHeroSlideshowTimer();
  }

  window.setEditorialRoomsFilter = function(filter) {
    state.editorialRoomsFilter = ['all', 'salas', 'eventos'].includes(filter) ? filter : 'all';
    state.editorialCarousel.pageIndex = 0;
    document.querySelectorAll('[data-editorial-filter]').forEach(btn => {
      const active = btn.dataset.editorialFilter === state.editorialRoomsFilter;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    renderEditorialRoomsShowcase(state.editorialRoomsFilter, false);
  };

  window.stepEditorialCarousel = function(delta) {
    stepInfiniteCarousel('editorial', delta);
  };

  window.goToEditorialCarouselPage = function(pageIndex) {
    goToInfiniteCarouselPage('editorial', pageIndex);
  };

  function getMinHourlyRoomRate() {
    const activeRooms = db.getSpaces(true).filter(s => s.categoria === 'salas' || s.id === 'gran-salon' || s.id === 'area-social');
    const rules = db.getPricingRules().filter(r => r.activo !== false && r.tipo_dia === 'lun_vie' && !r.requiere_asesor);
    const rates = [];
    activeRooms.forEach(sp => {
      const r = rules.find(x => x.space_id === sp.id);
      if (r && r.tarifa_desde_umbral != null) rates.push(Number(r.tarifa_desde_umbral));
      else if (r && r.tarifa_1h != null) rates.push(Number(r.tarifa_1h));
    });
    const valid = rates.filter(n => Number.isFinite(n) && n > 0);
    return valid.length ? Math.min(...valid) : 10;
  }

  function renderEditorialRoomsShowcase(filter = state.editorialRoomsFilter || 'all', preservePage = false) {
    const container = document.getElementById('editorial-rooms-grid');
    if (!container) return;

    state.editorialRoomsFilter = filter;
    const allSpaces = db.getSpaces(true).filter(s => s.id !== 'espacio-compartido');
    const byId = id => allSpaces.find(s => s.id === id);

    // Orden editorial curado: 4 Salas de Reunión + Área Social (Eventos) + Metrópolis + nuevas salas creadas en #admin
    const orderedIds = ['beijing', 'londres', 'tokio', 'berlin', 'area-social', 'gran-salon'];
    const showcaseList = [];
    const seen = new Set();

    orderedIds.forEach(id => {
      const sp = byId(id);
      if (!sp) return;
      seen.add(sp.id);
      const isEventSpace = sp.id === 'area-social' || sp.id === 'gran-salon' || sp.categoria === 'metropolis' || sp.categoria === 'eventos';
      showcaseList.push({ space: sp, group: isEventSpace ? 'eventos' : 'salas' });
    });

    allSpaces.forEach(sp => {
      if (seen.has(sp.id)) return;
      const isEventSpace = sp.categoria === 'metropolis' || sp.categoria === 'eventos' || sp.categoria === 'area-social';
      showcaseList.push({ space: sp, group: isEventSpace ? 'eventos' : 'salas' });
    });

    const visible = showcaseList.filter(entry => filter === 'all' || entry.group === filter);
    const perPage = getEditorialPerPage();
    const pages = chunkArray(visible, perPage);

    const pageHtmlList = pages.map(pageEntries => `
      <div class="carousel-page carousel-page-editorial" data-page-count="${pageEntries.length}">
        ${pageEntries.map(({ space }) => {
          const photo = getSpacePhotos(space)[0] || 'assets/img/espacios/sala-beijing/sala-beijing-2.jpg';
          const maxCap = Number(space.capacidad_max || space.cap_maxima || 0);
          const isAreaSocial = space.id === 'area-social';
          const pillTitle = isAreaSocial ? 'Área Social · Eventos' : space.nombre;
          const pillText = maxCap ? `${pillTitle} · Hasta ${maxCap} pers.` : pillTitle;
          const purposeLine = EDITORIAL_PURPOSE_COPY[space.id] || space.descripcion || 'Un espacio pensado para impulsar tu próxima reunión.';

          return `
            <article class="editorial-room-piece"
              data-space-id="${htmlEscape(space.id)}"
              data-editorial-action="${isAreaSocial ? 'area-social-events' : 'space-detail'}"
              role="link" tabindex="0">
              <div class="editorial-room-media">
                <img src="${htmlEscape(photo)}" alt="${htmlEscape(pillTitle)}" class="editorial-room-img" loading="lazy" />
                <span class="editorial-room-pill">${htmlEscape(pillText)}</span>
              </div>
              <div class="editorial-room-caption">
                <p class="editorial-room-purpose">${htmlEscape(purposeLine)}</p>
                <span class="editorial-room-cta">CONSULTAR DISPONIBILIDAD <span class="editorial-cta-arrow" aria-hidden="true">&gt;</span></span>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `);

    mountInfiniteCarousel('editorial', pageHtmlList, preservePage);
    observeRevealElements();
  }

  function renderSpacesCatalog(filter = state.homeSpaceFilter || 'all') {
    state.homeSpaceFilter = filter;

    // 1. Renderizar carrusel fotográfico lento del Hero con 4 fotos horizontales curadas
    renderHeroSlideshow();

    // 2. Renderizar las 4 grandes áreas fotográficas con Hover Reveal
    const areaSocial = db.getSpace('area-social');
    const container = document.getElementById('spaces-cards-grid');
    if (container) {
      const dayPass = db.getPlan('daypass');
      const dayPrice = dayPass && dayPass.precio != null ? Number(dayPass.precio).toFixed(0) : '10';

      const officeUnits = getOfficialOfficeUnits(true);
      const officePrices = officeUnits.map(u => Number(u.monthly_price || 0)).filter(p => p > 0);
      const minOfficePrice = officePrices.length ? Math.min(...officePrices).toFixed(0) : '550';
      const leadOffice = officeUnits.find(u => u.id === 'oficina-privada-2') || officeUnits[0];
      const officePhoto = leadOffice ? getOfficePhotoSet(leadOffice)[0] : 'assets/img/espacios/oficina-5/img-4228.jpg';

      const sharedZone = db.getSpace('espacio-compartido');
      const deskPlan = db.getPlan('espacio-compartido-fijo');
      const deskPrice = deskPlan && deskPlan.precio != null ? Number(deskPlan.precio).toFixed(0) : '180';
      const sharedPhoto = sharedZone ? getSpacePhotos(sharedZone)[0] : 'assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg';

      const beijing = db.getSpace('beijing');
      const metropolis = db.getSpace('gran-salon');
      const roomsPhoto = (beijing && getSpacePhotos(beijing)[0]) || (metropolis && getSpacePhotos(metropolis)[0]) || 'assets/img/espacios/sala-beijing/sala-beijing-2.jpg';
      const minRoomRate = getMinHourlyRoomRate().toFixed(0);

      const fourAreas = [
        {
          id: 'area-social',
          title: 'ÁREA SOCIAL',
          photo: areaSocial ? getSpacePhotos(areaSocial)[0] : 'assets/img/espacios/area-social/img-4241.jpg',
          tagline: 'Coworking flexible, café ilimitado y eventos privados a tu ritmo.',
          price: `DESDE $${dayPrice} / DÍA + IVA`,
          mobilePrice: `Desde $${dayPrice}/día`,
          onclick: "window.openSpaceDetail('space','area-social')"
        },
        {
          id: 'oficinas-privadas',
          title: 'OFICINAS PRIVADAS',
          photo: officePhoto,
          tagline: 'Espacios cerrados con privacidad, branding y horas de sala incluidas.',
          price: `DESDE $${minOfficePrice} / MES + IVA`,
          mobilePrice: `Desde $${minOfficePrice}/mes`,
          onclick: "window.openSpaceDetail('office-catalog')"
        },
        {
          id: 'escritorios-fijos',
          title: 'ESCRITORIOS FIJOS',
          photo: sharedPhoto,
          tagline: 'Tu estación dedicada en zona compartida con huella biométrica.',
          price: `DESDE $${deskPrice} / MES + IVA`,
          mobilePrice: `Desde $${deskPrice}/mes`,
          onclick: "window.openSpaceDetail('fixed-desks')"
        },
        {
          id: 'salas-y-eventos',
          title: 'SALAS Y EVENTOS',
          photo: roomsPhoto,
          tagline: 'Salas ejecutivas y gran salón para tus acuerdos y conferencias.',
          price: `DESDE $${minRoomRate} / HORA + IVA`,
          mobilePrice: `Desde $${minRoomRate}/hora`,
          onclick: "window.scrollToEditorialRooms()"
        }
      ];

      container.innerHTML = fourAreas.map((area, idx) => `
        <article class="home-area-card reveal-on-scroll"
          style="transition-delay: ${idx * 70}ms;"
          data-area-id="${htmlEscape(area.id)}"
          role="link" tabindex="0"
          onclick="${area.onclick}"
          onkeydown="window.handleCatalogCardKeydown(event)">
          <div class="home-area-media">
            <img src="${htmlEscape(area.photo)}" alt="${htmlEscape(area.title)}" class="home-area-img" loading="lazy" />
            <div class="home-area-gradient" aria-hidden="true"></div>
            <span class="home-area-mobile-price" aria-hidden="true">${htmlEscape(area.mobilePrice)}</span>
            <div class="home-area-hover-overlay">
              <div class="home-area-hover-inner">
                <p class="home-area-hover-copy">${htmlEscape(area.tagline)}</p>
                <span class="home-area-hover-price">${htmlEscape(area.price)}</span>
              </div>
            </div>
            <div class="home-area-label">
              <div class="home-area-label-left">
                <span class="home-area-accent" aria-hidden="true"></span>
                <h3 class="home-area-title">${htmlEscape(area.title)}</h3>
              </div>
              <span class="home-area-arrow" aria-hidden="true">→</span>
            </div>
          </div>
        </article>
      `).join('');
    }

    // 3. Renderizar el escaparate editorial 2 columnas (Salas y Eventos)
    renderEditorialRoomsShowcase(state.editorialRoomsFilter || 'all');
    observeRevealElements();
  }

  window.selectHomeCatalogCard = function(kind, id) {
    if (kind === 'plan') {
      state.homeSelectedPlanId = id;
      renderPlansCatalog(state.homePlanFilter);
      return;
    }
    if (kind === 'workspace') {
      state.homeSelectedWorkspaceId = id;
      state.homeSelectedSpaceId = null;
    } else {
      state.homeSelectedSpaceId = id;
      state.homeSelectedWorkspaceId = null;
    }
    renderSpacesCatalog(state.homeSpaceFilter);
  };

  window.handleCatalogCardKeydown = function(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  // =========================================================================
  // SECCIÓN EDITORIAL "TU JORNADA EN METRO-HUB" (DATOS CENTRALIZADOS)
  // Para reemplazar fácilmente las fotos de Coffee Bar o Área Lounge cuando
  // lleguen las tomas definitivas, basta actualizar `image` (y `imagePosition`)
  // en el pilar correspondiente dentro de EXPERIENCE_PILLARS.
  // =========================================================================
  const EXPERIENCE_PILLARS = [
    {
      id: 'internet',
      num: '01',
      tabLabel: '01 Internet',
      shortTitle: 'Conexión sin cortes',
      title: 'Conexión sin cortes',
      badge: 'Fibra óptica · Todas las áreas',
      description: 'Wi-Fi de alta velocidad pensado para videollamadas en HD, archivos pesados y equipos trabajando en simultáneo sin caídas.',
      // Toma real de zona de escritorios de trabajo (1600×1200)
      shortDesc: 'Fibra óptica dedicada y Wi-Fi estable en todas las áreas para videollamadas y equipos sin cortes.',
      image: 'assets/img/oficinas%20Metro-Hub/fotos-mejoradas/8a4302cc-6de9-443c-9d18-8478e96a3829.webp',
      imageAlt: 'Área de escritorios equipados con conexión Wi-Fi de fibra óptica en METRO-HUB',
      imagePosition: '50% 45%',
      galleryChapter: 'trabajo',
      ctaLabel: 'Ver ambiente en Galería',
      iconSvg: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.55a11 11 0 0 1 14.08 0"></path><path d="M1.42 9a16 16 0 0 1 21.16 0"></path><path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path><line x1="12" y1="20" x2="12.01" y2="20"></line></svg>'
    },
    {
      id: 'coffee',
      num: '02',
      tabLabel: '02 Coffee Bar',
      shortTitle: 'Coffee Bar & Hidratación',
      title: 'Coffee Bar & Hidratación',
      badge: 'Café e hidratación ilimitados',
      description: 'Nuestra estación de café y agua siempre lista durante toda tu jornada para mantener tu energía y recibir bien a tus invitados.',
      // Toma real de la estación de café METRO-HUB (reemplazar aquí cuando llegue foto horizontal definitiva)
      shortDesc: 'Estación de café e hidratación ilimitados durante toda tu jornada para ti y tus invitados.',
      image: 'assets/img/espacios/lobbys-y-recepcion/img-4238.jpg',
      imageAlt: 'Estación de Coffee Bar e hidratación ilimitada en METRO-HUB',
      imagePosition: '50% 30%',
      galleryChapter: 'bienvenida',
      ctaLabel: 'Ver ambiente en Galería',
      iconSvg: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>'
    },
    {
      id: 'lounge',
      num: '03',
      tabLabel: '03 Lounge',
      shortTitle: 'Área Lounge & Comedor',
      title: 'Área Lounge & Comedor',
      badge: 'Pausa, almuerzo & networking',
      description: 'Un espacio cómodo fuera del escritorio para almorzar tranquilo, despejar la mente o conectar de forma natural con la comunidad.',
      // Toma real amplia de Área Social con mesas comedor y sofás lounge (1600×1200)
      shortDesc: 'Un espacio cómodo fuera del escritorio para almorzar tranquilo, despejar la mente o hacer networking.',
      image: 'assets/img/oficinas%20Metro-Hub/fotos-mejoradas/70fd1892-0b2e-4e10-a2a6-5445361f83eb.webp',
      imageAlt: 'Área Lounge y comedor del Área Social de METRO-HUB',
      imagePosition: '50% 56%',
      galleryChapter: 'bienvenida',
      ctaLabel: 'Ver ambiente en Galería',
      iconSvg: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v4"></path><path d="M2 11a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v2h10v-2a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5z"></path><line x1="6" y1="18" x2="6" y2="20"></line><line x1="18" y1="18" x2="18" y2="20"></line></svg>'
    }
  ];

  window.openGalleryFromExperience = function(chapterKey = 'all') {
    const chapterAliases = {
      all: 'all',
      todo: 'all',
      ambiente: 'bienvenida',
      bienvenida: 'bienvenida',
      cafe: 'bienvenida',
      lounge: 'bienvenida',
      trabajo: 'trabajo',
      comunidad: 'trabajo',
      conexion: 'trabajo',
      oficinas: 'oficinas',
      privadas: 'oficinas',
      salas: 'salas',
      eventos: 'salas'
    };
    state.galleryFilter = chapterAliases[String(chapterKey || 'all').toLowerCase()] || 'all';
    const targetKey = state.galleryFilter;
    state._gxStageIndex = 0;
    navigateTo('gallery');
    if (targetKey !== 'all') {
      setTimeout(() => {
        if (state.currentView === 'gallery' && typeof window.gxScrollToChapter === 'function') {
          window.gxScrollToChapter(targetKey, 'smooth');
        }
      }, 90);
    }
  };

  function setActiveExperiencePillar(index) {
    const total = EXPERIENCE_PILLARS.length;
    if (!total) return;
    const safeIndex = ((Number(index) || 0) % total + total) % total;
    state.activeExperienceIndex = safeIndex;
    const root = document.getElementById('svc-showcase');
    if (!root) return;
    root.querySelectorAll('.svc-item').forEach((el, i) => {
      const on = i === safeIndex;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-selected', String(on));
    });
    root.querySelectorAll('.svc-slide').forEach((el, i) => el.classList.toggle('is-active', i === safeIndex));
    root.querySelectorAll('.svc-tab').forEach((el, i) => {
      const on = i === safeIndex;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-selected', String(on));
    });
    const p = EXPERIENCE_PILLARS[safeIndex];
    const desc = root.querySelector('.svc-mobile-desc');
    const link = root.querySelector('.svc-mobile-detail .svc-link');
    if (desc) desc.textContent = p.shortDesc || p.description;
    if (link) link.dataset.chapter = p.galleryChapter;
  }

  function renderExperienceSection() {
    const root = document.getElementById('svc-showcase');
    if (!root) return;
    const activeIdx = Math.max(0, Math.min(state.activeExperienceIndex || 0, EXPERIENCE_PILLARS.length - 1));
    const linkHtml = (p) => `
      <button type="button" class="svc-link" data-chapter="${htmlEscape(p.galleryChapter)}">
        <span>EXPLORAR EN GALERÍA</span><span class="svc-link-arrow" aria-hidden="true">›</span>
      </button>`;

    root.innerHTML = `
      <div class="svc-index" role="tablist" aria-label="Servicios incluidos">
        ${EXPERIENCE_PILLARS.map((p, i) => `
          <div class="svc-item ${i === activeIdx ? 'is-active' : ''}" role="tab" tabindex="0" aria-selected="${i === activeIdx}" data-i="${i}">
            <span class="svc-num">${htmlEscape(p.num)}</span>
            <div class="svc-copy">
              <h3 class="svc-title">${htmlEscape(p.title)}</h3>
              <div class="svc-more"><div class="svc-more-inner">
                <p class="svc-desc">${htmlEscape(p.shortDesc || p.description)}</p>
                ${linkHtml(p)}
              </div></div>
            </div>
          </div>`).join('')}
      </div>
      <div class="svc-visual">
        <div class="svc-photo">
          ${EXPERIENCE_PILLARS.map((p, i) => `
            <div class="svc-slide ${i === activeIdx ? 'is-active' : ''}">
              <img src="${htmlEscape(p.image)}" alt="${htmlEscape(p.imageAlt)}" style="object-position:${htmlEscape(p.imagePosition || '50% 50%')}" loading="${i === activeIdx ? 'eager' : 'lazy'}" decoding="async" draggable="false" />
            </div>`).join('')}
        </div>
        <div class="svc-tabs" role="tablist" aria-label="Servicios incluidos (móvil)">
          ${EXPERIENCE_PILLARS.map((p, i) => `<button type="button" class="svc-tab ${i === activeIdx ? 'is-active' : ''}" role="tab" aria-selected="${i === activeIdx}" data-i="${i}">${htmlEscape(p.tabLabel)}</button>`).join('')}
        </div>
        <div class="svc-mobile-detail">
          <p class="svc-mobile-desc">${htmlEscape(EXPERIENCE_PILLARS[activeIdx].shortDesc || EXPERIENCE_PILLARS[activeIdx].description)}</p>
          <button type="button" class="svc-link" data-chapter="${htmlEscape(EXPERIENCE_PILLARS[activeIdx].galleryChapter)}">
            <span>EXPLORAR EN GALERÍA</span><span class="svc-link-arrow" aria-hidden="true">›</span>
          </button>
        </div>
        <p class="svc-extras">
          <span>Acceso biométrico L–S</span><i aria-hidden="true"></i><span>Cabina telefónica privada</span><i aria-hidden="true"></i><span>Paseo Las Mercedes, Piso 2</span>
        </p>
      </div>`;

    const canHover = typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)').matches;
    root.querySelectorAll('.svc-item').forEach((el) => {
      const i = Number(el.dataset.i);
      if (canHover) el.addEventListener('mouseenter', () => setActiveExperiencePillar(i));
      el.addEventListener('click', (e) => { if (!e.target.closest('.svc-link')) setActiveExperiencePillar(i); });
      el.addEventListener('focus', () => setActiveExperiencePillar(i));
      el.addEventListener('keydown', (e) => {
        if (e.target.closest('.svc-link')) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveExperiencePillar(i); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); const n = root.querySelectorAll('.svc-item')[(i + 1) % EXPERIENCE_PILLARS.length]; n.focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); const n = root.querySelectorAll('.svc-item')[(i - 1 + EXPERIENCE_PILLARS.length) % EXPERIENCE_PILLARS.length]; n.focus(); }
      });
    });
    root.querySelectorAll('.svc-tab').forEach((el) => el.addEventListener('click', () => setActiveExperiencePillar(Number(el.dataset.i))));
    root.querySelectorAll('.svc-link').forEach((el) => el.addEventListener('click', (e) => {
      e.stopPropagation();
      window.openGalleryFromExperience(el.dataset.chapter || 'all');
    }));
  }

  function isV3SubfolderPhotoPath(p) {
    return /^assets\/img\/espacios\/[a-z0-9-]+\/.+\.(?:jpg|jpeg|webp)$/i.test(String(p || '').trim());
  }

  function normalizePhotoList(list) {
    const seen = new Set();
    const out = [];
    (Array.isArray(list) ? list : []).forEach(item => {
      const clean = String(item || '').trim();
      if (!clean) return;
      let key = clean;
      try { key = decodeURIComponent(clean).trim(); } catch (_) {}
      if (seen.has(key)) return;
      seen.add(key);
      out.push(clean);
    });
    return out;
  }

  function getSpacePhotos(space, options = {}) {
    const allowFallback = options.allowFallback !== false;
    const fallback = (space && OFFICIAL_SPACE_PHOTOS[space.id]) || ['assets/img/espacios/sala-beijing/sala-beijing-2.jpg'];
    if (!space) return allowFallback ? fallback : [];

    const hasExplicitGallery = Array.isArray(space.gallery_images);
    const hasExplicitFotos = Array.isArray(space.fotos);
    const rawGallery = hasExplicitGallery ? normalizePhotoList(space.gallery_images) : [];
    const rawFotos = hasExplicitFotos ? normalizePhotoList(space.fotos) : [];
    const cover = (space.cover_image && String(space.cover_image).trim()) || '';

    // Respetar exactamente las fotos persistidas en BD/estado sin resucitar fotos fallback
    if (hasExplicitGallery || hasExplicitFotos) {
      const baseList = rawGallery.length ? rawGallery : rawFotos;
      return normalizePhotoList(cover ? [cover, ...baseList] : baseList);
    }

    if (!allowFallback) return cover ? [cover] : [];
    const pool = normalizePhotoList(cover ? [cover, ...fallback] : fallback);
    return pool.length ? pool : fallback;
  }

  function renderSpaceGallery(photos, title, lightboxMeta = null) {
    const safePhotos = (photos || []).filter(Boolean);
    state._activeDetailLightboxItems = safePhotos.map((src, i) => ({
      src,
      title: safePhotos.length > 1 ? `${title} · Toma ${i + 1}` : title,
      spaceName: title,
      description: (lightboxMeta && lightboxMeta.description) || '',
      capacity: (lightboxMeta && lightboxMeta.capacity) || '',
      category: (lightboxMeta && lightboxMeta.category) || '',
      navType: (lightboxMeta && lightboxMeta.navType) || null,
      navId: (lightboxMeta && lightboxMeta.navId) || null
    }));
    state._activeDetailPhotoIndex = 0;

    return `
      <div class="space-detail-gallery" aria-label="Galería de ${htmlEscape(title)}">
        <div class="space-detail-main-photo" onclick="window.openDetailLightbox()" role="button" tabindex="0" aria-label="Ampliar fotografía de ${htmlEscape(title)}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.openDetailLightbox();}">
          <img id="space-detail-main-image" src="${htmlEscape(safePhotos[0])}" alt="${htmlEscape(title)}" />
          <span class="space-detail-zoom-hint">Ampliar foto</span>
        </div>
        ${safePhotos.length > 1 ? `
          <div class="space-detail-thumbnails" role="list" aria-label="Fotos disponibles">
            ${safePhotos.map((photo, index) => `
              <button type="button" role="listitem" class="${index === 0 ? 'active' : ''}" onclick="window.selectDetailPhoto('${htmlEscape(photo)}', this, ${index})" aria-label="Ver foto ${index + 1}">
                <img src="${htmlEscape(photo)}" alt="" loading="lazy" />
              </button>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  // --- GALERÍA EDITORIAL NARRATIVA (4 CAPÍTULOS BENTO) Y LIGHTBOX INMERSIVO ---
  const GALLERY_PORTRAIT_SET = new Set([
    'assets/img/espacios/area-social/img-4239.jpg',
    'assets/img/espacios/area-social/055dcc45-77d9-4974-a2a7-cfb721384651.jpg',
    'assets/img/espacios/lobbys-y-recepcion/img-4238.jpg',
    'assets/img/espacios/lobbys-y-recepcion/f4655ee8-ebc2-4687-be1e-8270c552c59c.jpg',
    'assets/img/espacios/metropolis/90f4466c-400a-44a8-a304-bb247c0603ec.jpg',
    'assets/img/espacios/metropolis/160d9e8b-595f-4800-83ca-0f0621f267a3.jpg',
    'assets/img/espacios/metropolis/8697d744-1197-42a6-977a-d8b55bc3be6d.jpg',
    'assets/img/espacios/oficina-10/oficina-10-escritorio-fijo-en-oficina-privada.jpg',
    'assets/img/espacios/oficina-11/oficina-11-escritorio-fijo-en-oficina-privada.jpg',
    'assets/img/espacios/oficina-5/oficina-5.jpg',
    'assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg',
    'assets/img/espacios/sala-beijing/7dc9ab91-f711-4228-9522-21c9f20275f7.jpg',
    'assets/img/espacios/sala-beijing/sala-beijing.jpg',
    'assets/img/espacios/sala-berlin/90e44b05-59b6-4881-9a30-49f3f6cb124b.jpg',
    'assets/img/espacios/sala-berlin/e943fb94-a2f1-4313-a5d9-7690c83b718d.jpg',
    'assets/img/espacios/sala-berlin/7438a12e-d373-43bd-835c-ec0ba8289cfa.jpg',
    'assets/img/espacios/sala-berlin/32f505aa-6806-4985-a30d-a020d5bd8bdb.jpg',
    'assets/img/espacios/sala-berlin/sala-berlin.jpg',
    'assets/img/espacios/sala-londres/7c4a3b6c-2c0e-4060-89ed-6109c0b340f9.jpg',
    'assets/img/espacios/sala-londres/sala-londres-2.jpg',
    'assets/img/espacios/sala-londres/sala-londres.jpg',
    'assets/img/espacios/sala-tokio/sala-tokio.jpg',
    'assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg'
  ]);

  const GALLERY_SQUARE_SET = new Set([
    'assets/img/espacios/oficina-10/1303860a-de9e-48ec-9bc0-1c81de983824.jpg',
    'assets/img/espacios/sala-londres/05d1ff96-c195-4503-a966-37ab07372c1f.jpg'
  ]);

  function getGalleryPhotoOrientation(src) {
    const clean = String(src || '').trim();
    if (GALLERY_PORTRAIT_SET.has(clean)) return 'vertical';
    if (GALLERY_SQUARE_SET.has(clean)) return 'square';
    return 'horizontal';
  }

  window.syncEditorialTileAspect = function(imgEl) {
    if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return;
    const tile = imgEl.closest('.editorial-photo-tile');
    if (!tile || tile.dataset.fixedSlot === 'true') return;
    const ratio = imgEl.naturalWidth / imgEl.naturalHeight;
    tile.classList.toggle('is-natural-portrait', ratio < 0.94);
    tile.classList.toggle('is-natural-landscape', ratio > 1.06);
  };

  // =========================================================================
  // CATÁLOGO CENTRALIZADO DE GALERÍA EDITORIAL & FOTOS MEJORADAS CON IA
  // Todas las imágenes de `assets/img/oficinas Metro-Hub/fotos-mejoradas/`
  // son 2336×1752 (4:3 horizontal) y se asignan a su capítulo correspondiente.
  // Para agregar o mover fotos en el futuro, edita esta estructura.
  // =========================================================================
  const GALLERY_ENHANCED_PHOTOS = {
    hero: 'assets/img/oficinas%20Metro-Hub/fotos-mejoradas/2f775883-cb66-4940-8c01-9f8071504fb9.webp',
    ch01LoungeComedor: 'assets/img/oficinas%20Metro-Hub/fotos-mejoradas/70fd1892-0b2e-4e10-a2a6-5445361f83eb.webp',
    ch02ColabCabina: 'assets/img/oficinas%20Metro-Hub/fotos-mejoradas/8a4302cc-6de9-443c-9d18-8478e96a3829.webp',
    ch02ComunidadSocial: 'assets/img/oficinas%20Metro-Hub/fotos-mejoradas/4880bc25-a508-4adb-8158-e3e301ccac9e.webp',
    ch03OficinaEjecutiva: 'assets/img/oficinas%20Metro-Hub/fotos-mejoradas/7b52079f-2091-4faa-bb88-7ce826420372.webp',
    ch04SalaBeijing: 'assets/img/oficinas%20Metro-Hub/fotos-mejoradas/dc70d62a-3280-46cf-88b1-3e4815219b80.webp',
    ch04MetropolisFormacion: 'assets/img/oficinas%20Metro-Hub/fotos-mejoradas/2f775883-cb66-4940-8c01-9f8071504fb9.webp',
    ch04MetropolisEvento: 'assets/img/oficinas%20Metro-Hub/fotos-mejoradas/6848a470-738e-4ae9-b251-cd04192b35db.webp'
  };

  function isAdminCustomPhotoUrl(src) {
    const clean = String(src || '').trim();
    if (!clean) return false;
    return /^https?:\/\//i.test(clean) || /^data:/i.test(clean);
  }

  function mergeSpacePhotosWithEnhanced(spacePhotos, enhancedList = [], legacyDuplicates = []) {
    const base = (spacePhotos || []).filter(Boolean);
    const adminFirst = base.filter(isAdminCustomPhotoUrl);
    const dupSet = new Set(legacyDuplicates);
    const remainingBase = base.filter(src => !isAdminCustomPhotoUrl(src) && !dupSet.has(src));
    return [...new Set([...adminFirst, ...enhancedList.filter(Boolean), ...remainingBase])];
  }

  function formatSpaceGalleryPrice(space) {
    if (!space) return '';
    if (space.id === 'gran-salon') {
      const tiers = db.getMetropolisTiers();
      const firstTier = tiers && tiers.find(t => Number(t.precio_hora) > 0);
      return firstTier ? `Desde $${Number(firstTier.precio_hora)}/h` : 'Por aforo';
    }
    const hourly = Number(space.tarifa_hora || space.precio_hora || 0);
    if (hourly > 0) return `$${hourly}/h`;
    return '';
  }

  function renderEditorialPhotoTile(item, idx, options = {}) {
    const orient = getGalleryPhotoOrientation(item.src);
    const slotClass = options.slotClass || '';
    const objPos = item.imagePosition ? ` style="object-position: ${htmlEscape(item.imagePosition)};"` : '';
    const hoverBadge = options.pillText || item.badge || item.categoryLabel || '';
    const subtitleText = options.subtitleText != null ? options.subtitleText : (item.subtitle || item.capacity || '');
    const restLabel = item.restLabel || '';
    const restPrice = item.restPrice || '';
    const directActionHtml = item.navType
      ? `<span class="gal-tile-space-link" role="link" tabindex="0"
           onclick="event.stopPropagation(); window.openSpaceDetail('${htmlEscape(item.navType)}'${item.navId ? `, '${htmlEscape(item.navId)}'` : ''})"
           onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();window.openSpaceDetail('${htmlEscape(item.navType)}'${item.navId ? `, '${htmlEscape(item.navId)}'` : ''});}">
           ${htmlEscape(options.directActionLabel || 'Ver espacio →')}
         </span>`
      : '';

    return `
      <figure class="gal-tile orient-${orient} ${slotClass} reveal-on-scroll"
        role="button"
        tabindex="0"
        aria-label="Ampliar ${htmlEscape(item.title)}"
        onclick="window.openGalleryLightbox(${idx})"
        onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.openGalleryLightbox(${idx});}">
        <img src="${htmlEscape(item.src)}" alt="${htmlEscape(item.title)}" class="gal-tile-img"${objPos} loading="lazy" decoding="async" />
        ${restLabel ? `
          <span class="gal-tile-rest-pill" aria-hidden="true">
            <span>${htmlEscape(restLabel)}</span>
            ${restPrice ? `<span class="gal-tile-rest-price">· ${htmlEscape(restPrice)}</span>` : ''}
          </span>
        ` : ''}
        ${hoverBadge ? `<span class="gal-tile-hover-badge">${htmlEscape(hoverBadge)}</span>` : ''}
        <figcaption class="gal-tile-overlay">
          <div class="gal-tile-copy">
            <strong class="gal-tile-title">${htmlEscape(item.displayTitle || item.title)}</strong>
            ${subtitleText ? `<span class="gal-tile-meta">${htmlEscape(subtitleText)}</span>` : ''}
          </div>
          <div class="gal-tile-actions">
            ${directActionHtml || `<span class="gal-tile-zoom-cue">Ampliar ↗</span>`}
          </div>
        </figcaption>
      </figure>
    `;
  }

  // =========================================================================
  // SHOWROOM ARQUITECTÓNICO INTERACTIVO (Galería)
  // Escenario principal (fotos-mejoradas) + 4 exhibiciones con mecánicas distintas.
  // Todos los datos de espacios/oficinas/capacidades son vivos (db / Supabase).
  // =========================================================================
  const GX_CHAPTERS = [
    { key: 'bienvenida', num: '01', label: 'Bienvenida & Café' },
    { key: 'trabajo', num: '02', label: 'Trabajo & Comunidad' },
    { key: 'oficinas', num: '03', label: 'Oficinas Privadas' },
    { key: 'salas', num: '04', label: 'Salas & Eventos' }
  ];

  function gxItem(o) {
    return Object.assign({
      src: '', title: '', displayTitle: '', spaceName: '', description: '', capacity: '',
      categoryLabel: '', area: '', navType: null, navId: null, imagePosition: ''
    }, o || {});
  }

  function gxUniqueBySrc(list) {
    const seen = new Set();
    return list.filter(it => it && it.src && !seen.has(it.src) && seen.add(it.src));
  }

  function gxMaxCap(sp, fallback) {
    return (sp && (sp.capacidad_max || sp.cap_maxima)) || fallback;
  }

  // --- Datos del Escenario Principal: TODAS las fotos de fotos-mejoradas ---
  function gxBuildStageItems() {
    const E = GALLERY_ENHANCED_PHOTOS;
    const areaSocial = db.getSpace('area-social');
    const beijing = db.getSpace('beijing');
    const metro = db.getSpace('gran-salon');
    const socialName = (areaSocial && areaSocial.nombre) || 'Área Social';
    const beijingName = (beijing && beijing.nombre) || 'Sala Beijing';
    const metroName = (metro && metro.nombre) || 'Gran Salón Metrópolis';
    const ordered = [
      gxItem({
        src: E.ch01LoungeComedor, area: 'Bienvenida & Café', displayTitle: 'Lounge & Comedor',
        title: 'Lounge & Comedor · Atmósfera METRO-HUB', categoryLabel: '01 · Bienvenida & Café',
        description: 'Mesas de madera, sofás tipo booth y luz cálida para pausar, almorzar o conversar.',
        capacity: 'Incluido en todas las modalidades', imagePosition: '50% 56%'
      }),
      gxItem({
        src: E.ch02ColabCabina, area: 'Trabajo & Comunidad', displayTitle: `${socialName} · Colaboración`,
        title: `${socialName} · Colaboración & Cabina`, categoryLabel: '02 · Trabajo & Comunidad',
        spaceName: socialName, capacity: `Hasta ${gxMaxCap(areaSocial, 25)} pers.`, navType: 'space', navId: 'area-social',
        description: 'Colaboración activa junto a la cabina telefónica privada.'
      }),
      gxItem({
        src: E.ch02ComunidadSocial, area: 'Trabajo & Comunidad', displayTitle: `${socialName} · Comunidad`,
        title: `${socialName} · Comunidad Viva`, categoryLabel: '02 · Trabajo & Comunidad',
        spaceName: socialName, capacity: `Hasta ${gxMaxCap(areaSocial, 25)} pers.`, navType: 'space', navId: 'area-social',
        description: 'Encuentros reales y energía colaborativa en Paseo Las Mercedes.'
      }),
      gxItem({
        src: E.ch03OficinaEjecutiva, area: 'Oficinas Privadas', displayTitle: 'Oficinas Ejecutivas',
        title: 'Oficinas Privadas Equipadas · Llave en Mano', categoryLabel: '03 · Oficinas Privadas',
        spaceName: 'Oficinas Privadas METRO-HUB', capacity: `${getOfficialOfficeUnits(true).length} oficinas privadas`,
        navType: 'office-catalog', description: 'Espacios cerrados listos para operar, con acceso biométrico y horas de sala incluidas.'
      }),
      gxItem({
        src: E.ch04SalaBeijing, area: 'Salas & Eventos', displayTitle: beijingName,
        title: `${beijingName} · Ejecutiva`, categoryLabel: '04 · Salas & Eventos', spaceName: beijingName,
        capacity: `Máx. ${gxMaxCap(beijing, 6)} pers.`, navType: 'space', navId: 'beijing',
        description: 'Smart TV, soundbar y pizarrón para reuniones ejecutivas.'
      }),
      gxItem({
        src: E.ch04MetropolisFormacion, area: 'Salas & Eventos', displayTitle: `${metroName} · Formación`,
        title: `${metroName} · Montaje Formación`, categoryLabel: '04 · Salas & Eventos', spaceName: metroName,
        capacity: `Hasta ${gxMaxCap(metro, 190)} pers.`, navType: 'space', navId: 'gran-salon', imagePosition: '50% 56%',
        description: 'Aforo modular para formaciones, talleres y conferencias.'
      }),
      gxItem({
        src: E.ch04MetropolisEvento, area: 'Salas & Eventos', displayTitle: `${metroName} · Eventos`,
        title: `${metroName} · Eventos & Masterclasses`, categoryLabel: '04 · Salas & Eventos', spaceName: metroName,
        capacity: `Hasta ${gxMaxCap(metro, 190)} pers.`, navType: 'space', navId: 'gran-salon',
        description: 'Lanzamientos, conferencias y masterclasses en vivo.'
      })
    ];
    // Sala Metrópolis · Eventos abre el recorrido (01/07); el resto avanza un puesto.
    return [ordered[ordered.length - 1], ...ordered.slice(0, -1)];
  }

  // --- Sección 01: Bienvenida (Filmstrip) ---
  function gxBuildWelcomeItems() {
    const cat = '01 · Bienvenida & Café';
    const mk = (src, title, description, extra) => gxItem(Object.assign({
      src, title, displayTitle: title, spaceName: title, description, categoryLabel: cat, area: 'Bienvenida & Café'
    }, extra || {}));
    return gxUniqueBySrc([
      mk(GALLERY_ENHANCED_PHOTOS.ch01LoungeComedor, 'Lounge & Comedor', 'Mesas de madera y sofás booth para pausar y conectar.', { capacity: 'Incluido en todas las modalidades', imagePosition: '50% 56%' }),
      mk('assets/img/espacios/lobbys-y-recepcion/img-4245.jpg', 'Lobby de Bienvenida', 'Recepción cálida en el Piso 2 de Paseo Las Mercedes.', { capacity: 'Acceso biométrico L–S' }),
      mk('assets/img/espacios/lobbys-y-recepcion/img-4238.jpg', 'Coffee Bar & Hidratación', 'Café e hidratación siempre listos durante tu jornada.', { capacity: 'Ilimitado en tu visita' }),
      mk('assets/img/espacios/lobbys-y-recepcion/img-4226.jpg', 'Recepción Principal', 'Hospitalidad desde el primer paso.', { capacity: 'Lun–Sáb · Recepción activa' }),
      mk('assets/img/espacios/lobbys-y-recepcion/img-4237.jpg', 'Sala de Espera', 'Acabados cálidos y atención personalizada.'),
      mk('assets/img/espacios/area-social/img-4232.jpg', 'Luz Natural & Pausa', 'Ventanales amplios y rincones cómodos.', { capacity: 'Áreas comunes climatizadas' })
    ]);
  }

  // --- Sección 02: Trabajo & Comunidad (Split) ---
  function gxBuildWorkItems() {
    const areaSocial = db.getSpace('area-social');
    const shared = db.getSpace('espacio-compartido');
    const fixedCount = getSharedZoneTotalDesks();
    const rawSocial = areaSocial ? getSpacePhotos(areaSocial) : (OFFICIAL_SPACE_PHOTOS['area-social'] || []);
    const social = mergeSpacePhotosWithEnhanced(
      rawSocial,
      [GALLERY_ENHANCED_PHOTOS.ch02ColabCabina, GALLERY_ENHANCED_PHOTOS.ch02ComunidadSocial],
      ['assets/img/espacios/area-social/area-social.jpg']
    ).slice(0, 7);
    const fixed = (shared ? getSpacePhotos(shared) : (OFFICIAL_UNIT_PHOTOS['escritorios-fijos'] || [])).filter(Boolean).slice(0, 5);
    const socialTitles = ['Colaboración & Cabina', 'Comunidad Viva', 'Coworking Flexible', 'Luz & Confort', 'Rincón de Trabajo', 'Perspectiva Social', 'Área Social'];
    const fixedTitles = ['Zona Compartida', 'Estaciones Dedicadas', 'Módulos con Privacidad', 'Puesto Fijo', 'Foco Diario'];
    const socialName = (areaSocial && areaSocial.nombre) || 'Área Social';
    const socialItems = social.map((src, i) => gxItem({
      src, displayTitle: socialTitles[i] || `${socialName} · Vista ${i + 1}`, title: `${socialName} · ${socialTitles[i] || 'Vista ' + (i + 1)}`,
      spaceName: socialName, area: socialName, categoryLabel: '02 · Trabajo & Comunidad',
      capacity: `Hasta ${gxMaxCap(areaSocial, 25)} pers.`, navType: 'space', navId: 'area-social',
      description: 'Coworking flexible con fibra óptica, cabina telefónica y café ilimitado.'
    }));
    const fixedItems = fixed.map((src, i) => gxItem({
      src, displayTitle: fixedTitles[i] || `Escritorios Fijos · Vista ${i + 1}`, title: `Escritorios Fijos · ${fixedTitles[i] || 'Vista ' + (i + 1)}`,
      spaceName: 'Escritorios Fijos', area: 'Escritorios Fijos', categoryLabel: '02 · Trabajo & Comunidad',
      capacity: `${fixedCount} puestos fijos`, navType: 'fixed-desks', navId: null,
      description: 'Estación dedicada con división, archivador y acceso biométrico L–S.'
    }));
    const mixed = [];
    for (let i = 0; i < Math.max(socialItems.length, fixedItems.length); i++) {
      if (socialItems[i]) mixed.push(socialItems[i]);
      if (fixedItems[i]) mixed.push(fixedItems[i]);
    }
    return gxUniqueBySrc(mixed);
  }

  // --- Sección 03: Oficinas privadas (Paneles expansibles) ---
  function gxBuildOfficeData() {
    return getOfficialOfficeUnits(true).map(unit => {
      const cap = formatOfficeCapacityRange(unit);
      const photos = getOfficePhotoSet(unit).filter(Boolean);
      const items = photos.map((src, i) => gxItem({
        src, title: i === 0 ? unit.nombre : `${unit.nombre} · Vista ${i + 1}`, displayTitle: unit.nombre,
        spaceName: unit.nombre, area: unit.nombre, categoryLabel: '03 · Oficinas Privadas', capacity: cap,
        navType: 'office-detail', navId: unit.id,
        description: `${getOfficeDynamicDescription(unit)}`
      }));
      return { unit, cap, items };
    }).filter(o => o.items.length);
  }

  // --- Sección 04: Salas & Eventos (Bento Spotlight) ---
  function gxBuildRoomItems() {
    const spaces = { gran: db.getSpace('gran-salon'), beijing: db.getSpace('beijing'), berlin: db.getSpace('berlin'), londres: db.getSpace('londres'), tokio: db.getSpace('tokio') };
    const fallbackKey = { gran: 'gran-salon', beijing: 'beijing', berlin: 'berlin', londres: 'londres', tokio: 'tokio' };
    const photosOf = (k) => spaces[k] ? getSpacePhotos(spaces[k]) : (OFFICIAL_SPACE_PHOTOS[fallbackKey[k]] || []);
    const E = GALLERY_ENHANCED_PHOTOS;
    const mk = (k, src, label, extra) => {
      const sp = spaces[k];
      const isMetro = k === 'gran';
      const max = gxMaxCap(sp, isMetro ? 190 : 15);
      return gxItem(Object.assign({
        src, displayTitle: label, title: label, spaceName: sp ? sp.nombre : label,
        area: sp ? sp.nombre : label, categoryLabel: '04 · Salas & Eventos',
        capacity: isMetro ? `Hasta ${max} pers.` : `Máx. ${max} pers.`,
        navType: 'space', navId: sp ? sp.id : fallbackKey[k],
        description: (sp && sp.descripcion) || 'Sala equipada con pantalla, pizarrón, Wi-Fi y climatización.'
      }, extra || {}));
    };
    const metroList = mergeSpacePhotosWithEnhanced(photosOf('gran'), [E.ch04MetropolisFormacion, E.ch04MetropolisEvento], ['assets/img/espacios/metropolis/sala-metropolis.jpg']);
    const beijingList = mergeSpacePhotosWithEnhanced(photosOf('beijing'), [E.ch04SalaBeijing], ['assets/img/espacios/sala-beijing/sala-beijing-2.jpg']);
    const nameOf = (k, fb) => (spaces[k] && spaces[k].nombre) || fb;
    const londresList = photosOf('londres');
    const londresPick = londresList.find(s => getGalleryPhotoOrientation(s) !== 'vertical') || londresList[0];
    const berlinList = photosOf('berlin');
    const berlinPick = berlinList.find(s => getGalleryPhotoOrientation(s) !== 'vertical') || berlinList[0];
    const tokioList = photosOf('tokio');
    const eventSrc = metroList.find(s => s === E.ch04MetropolisEvento) || metroList[1];
    const out = [
      mk('gran', metroList[0], nameOf('gran', 'Gran Salón Metrópolis'), { imagePosition: '50% 56%' }),
      mk('beijing', beijingList[0], nameOf('beijing', 'Sala Beijing'), { imagePosition: '50% 54%' }),
      eventSrc && mk('gran', eventSrc, `${nameOf('gran', 'Gran Salón Metrópolis')} · Eventos`),
      berlinPick && mk('berlin', berlinPick, nameOf('berlin', 'Sala Berlín')),
      tokioList[0] && mk('tokio', tokioList[0], nameOf('tokio', 'Sala Tokio'), { imagePosition: '50% 56%' }),
      londresPick && mk('londres', londresPick, nameOf('londres', 'Sala Londres'))
    ].filter(it => it && it.src);
    return gxUniqueBySrc(out);
  }

  // ---------- Helpers de HTML ----------
  function gxHead(num, title, actionsHtml) {
    return `
      <header class="gx-head">
        <span class="gx-head-num">${num}</span>
        <h3 class="gx-head-title">${htmlEscape(title)}</h3>
        <span class="gx-head-line" aria-hidden="true"></span>
        <div class="gx-head-actions">${actionsHtml || ''}</div>
      </header>`;
  }

  function gxNavCall(item) {
    if (!item || !item.navType) return '';
    return `window.openSpaceDetail('${htmlEscape(item.navType)}'${item.navId ? `, '${htmlEscape(item.navId)}'` : ''})`;
  }

  function gxPosStyle(item) {
    return item && item.imagePosition ? ` style="object-position:${htmlEscape(item.imagePosition)}"` : '';
  }

  window.gxSyncAr = function(img) {
    if (!img || !img.naturalWidth || !img.naturalHeight) return;
    const card = img.closest('.gx-film-card');
    if (card) card.style.setProperty('--ar', (img.naturalWidth / img.naturalHeight).toFixed(4));
  };

  window.gxOpenLightbox = function(setKey, index) {
    const items = (state._gxSets && state._gxSets[setKey]) || [];
    if (!items.length) return;
    state.lightbox = { open: true, items, index: Math.max(0, Math.min(Number(index) || 0, items.length - 1)) };
    renderLightboxModal();
  };

  function gxFilmHtml(items) {
    return `
      <div class="gx-film-wrap">
        <button type="button" class="gx-circle gx-circle-prev" aria-label="Anterior">←</button>
        <div class="gx-film" tabindex="0" aria-label="Pasarela de fotos de bienvenida y café">
          ${items.map((it, i) => {
            const orient = getGalleryPhotoOrientation(it.src);
            const ar = orient === 'vertical' ? 0.75 : (orient === 'square' ? 1 : 1.3333);
            return `
            <figure class="gx-film-card" style="--ar:${ar}" role="button" tabindex="0"
              aria-label="Ampliar ${htmlEscape(it.displayTitle)}"
              onclick="window.gxOpenLightbox('bienvenida', ${i})"
              onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.gxOpenLightbox('bienvenida', ${i});}">
              <img src="${htmlEscape(it.src)}" alt="${htmlEscape(it.title)}" draggable="false" loading="lazy" decoding="async"${gxPosStyle(it)} onload="window.gxSyncAr(this)" />
              <figcaption class="gx-hover-cap">
                <strong>${htmlEscape(it.displayTitle)}</strong>
                <span class="gx-zoom-cue">Ampliar ⤢</span>
              </figcaption>
            </figure>`;
          }).join('')}
        </div>
        <button type="button" class="gx-circle gx-circle-next" aria-label="Siguiente">→</button>
      </div>`;
  }

  function gxSplitHtml(items) {
    return `
      <div class="gx-split" data-set="trabajo">
        <div class="gx-split-stage">
          ${items.map((it, i) => `
            <div class="gx-fade ${i === 0 ? 'is-active' : ''}" data-i="${i}">
              <img src="${htmlEscape(it.src)}" alt="${htmlEscape(it.title)}" draggable="false" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async"${gxPosStyle(it)} />
            </div>`).join('')}
          <div class="gx-split-scrim" aria-hidden="true"></div>
          <div class="gx-split-info">
            <div class="gx-split-copy">
              <span class="gx-kicker" data-role="area"></span>
              <h4 class="gx-split-title" data-role="title"></h4>
              <span class="gx-split-detail" data-role="detail"></span>
            </div>
            <div class="gx-split-actions">
              <button type="button" class="gx-cta" data-role="explore">Explorar espacio →</button>
              <button type="button" class="gx-glass-btn gx-icon-btn" data-role="zoom" aria-label="Ampliar foto">⤢</button>
            </div>
          </div>
        </div>
        <div class="gx-split-list" role="listbox" aria-label="Más tomas de Trabajo y Comunidad">
          ${items.map((it, i) => `
            <button type="button" class="gx-mini ${i === 0 ? 'is-active' : ''}" data-i="${i}" role="option" aria-selected="${i === 0}" aria-label="${htmlEscape(it.title)}">
              <img src="${htmlEscape(it.src)}" alt="" draggable="false" loading="lazy" decoding="async"${gxPosStyle(it)} />
              <span class="gx-mini-label"><b>${htmlEscape(it.displayTitle)}</b><small>${htmlEscape(it.area)}</small></span>
            </button>`).join('')}
        </div>
      </div>`;
  }

  function gxOfficesHtml(data) {
    return `
      <div class="gx-offices" data-count="${data.length}">
        <div class="gx-office-tabs" role="tablist" aria-label="Oficinas privadas">
          ${data.map((o, i) => `<button type="button" class="gx-office-tab ${i === 0 ? 'is-active' : ''}" role="tab" aria-selected="${i === 0}" data-i="${i}">${htmlEscape(o.unit.nombre)}</button>`).join('')}
        </div>
        <div class="gx-acc">
          ${data.map((o, i) => `
            <article class="gx-panel ${i === 0 ? 'is-active' : ''}" data-i="${i}" tabindex="0" aria-label="${htmlEscape(o.unit.nombre)}">
              <div class="gx-panel-imgs">
                ${o.items.map((it, p) => `<img class="${p === 0 ? 'is-on' : ''}" src="${htmlEscape(it.src)}" alt="${htmlEscape(it.title)}" draggable="false" loading="lazy" decoding="async"${gxPosStyle(it)} />`).join('')}
              </div>
              <div class="gx-panel-scrim" aria-hidden="true"></div>
              <div class="gx-panel-body">
                <h4 class="gx-panel-name">${htmlEscape(o.unit.nombre)}</h4>
                <div class="gx-panel-extra">
                  <span class="gx-capsule">${getIcon('users', 14)} ${htmlEscape(o.cap)}</span>
                  <div class="gx-panel-row">
                    <button type="button" class="gx-cta" data-act="detail">Ver disponibilidad →</button>
                    ${o.items.length > 1 ? `<div class="gx-dots" role="group" aria-label="Ángulos de ${htmlEscape(o.unit.nombre)}">
                      ${o.items.map((_, p) => `<button type="button" class="gx-dot ${p === 0 ? 'is-on' : ''}" data-p="${p}" aria-label="Foto ${p + 1}"></button>`).join('')}
                    </div>` : ''}
                  </div>
                </div>
              </div>
            </article>`).join('')}
        </div>
      </div>`;
  }

  function gxBentoHtml(items) {
    const cls = ['gx-b1', 'gx-b2', 'gx-b3', 'gx-b4', 'gx-b5', 'gx-b6'];
    return `
      <div class="gx-bento">
        ${items.map((it, i) => `
          <figure class="gx-spot-card ${cls[i] || 'gx-b-extra'}" role="button" tabindex="0"
            aria-label="Ampliar ${htmlEscape(it.title)}"
            onclick="window.gxOpenLightbox('salas', ${i})"
            onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.gxOpenLightbox('salas', ${i});}">
            <img src="${htmlEscape(it.src)}" alt="${htmlEscape(it.title)}" draggable="false" loading="lazy" decoding="async"${gxPosStyle(it)} />
            <span class="gx-capsule gx-capsule-float">${getIcon('users', 14)} ${htmlEscape(it.capacity)}</span>
            <figcaption class="gx-hover-cap">
              <strong>${htmlEscape(it.displayTitle)}</strong>
              <button type="button" class="gx-cta gx-cta-sm" onclick="event.stopPropagation(); ${gxNavCall(it)}">Ver sala →</button>
            </figcaption>
          </figure>`).join('')}
      </div>`;
  }

  // ---------- Escenario principal ----------
  function gxBuildStage(host, items) {
    if (state._gxStage && typeof state._gxStage.destroy === 'function') state._gxStage.destroy();
    const n = items.length;
    if (!host || !n) return;
    let idx = Math.max(0, Math.min(Number(state._gxStageIndex) || 0, n - 1));
    const pad = v => String(v).padStart(2, '0');
    host.innerHTML = `
      <div class="gx-stage" id="gx-stage" tabindex="0" role="region" aria-roledescription="carrusel" aria-label="Escenario fotográfico de METRO-HUB">
        <div class="gx-stage-slides">
          ${items.map((it, i) => `
            <div class="gx-slide ${i === idx ? 'is-active' : ''}" data-i="${i}">
              <img src="${htmlEscape(it.src)}" alt="${htmlEscape(it.title)}" draggable="false" loading="${i === idx ? 'eager' : 'lazy'}" decoding="async"${gxPosStyle(it)} />
            </div>`).join('')}
        </div>
        <div class="gx-stage-scrim" aria-hidden="true"></div>
        <button type="button" class="gx-arrow gx-arrow-prev" aria-label="Foto anterior">←</button>
        <button type="button" class="gx-arrow gx-arrow-next" aria-label="Foto siguiente">→</button>
        <div class="gx-stage-caption" aria-live="polite">
          <span class="gx-stage-area"></span>
          <h2 class="gx-stage-title"></h2>
          <div class="gx-stage-meta">
            <span class="gx-stage-counter"></span>
            <button type="button" class="gx-glass-btn" data-act="zoom">Ampliar ⤢</button>
            <button type="button" class="gx-glass-btn" data-act="space">Ver espacio →</button>
          </div>
        </div>
      </div>`;

    const root = host.querySelector('.gx-stage');
    const slides = Array.from(root.querySelectorAll('.gx-slide'));
    const areaEl = root.querySelector('.gx-stage-area');
    const titleEl = root.querySelector('.gx-stage-title');
    const counterEl = root.querySelector('.gx-stage-counter');
    const spaceBtn = root.querySelector('[data-act="space"]');
    const zoomBtn = root.querySelector('[data-act="zoom"]');
    const DURATION = 6000;
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let elapsed = 0;
    let last = performance.now();
    let raf = 0;
    let hovering = false;
    let dragging = false;
    let holdUntil = 0;
    let prevTimer = 0;
    let destroyed = false;

    function paint(animate) {
      const it = items[idx];
      areaEl.textContent = it.area;
      titleEl.textContent = it.displayTitle;
      counterEl.textContent = `${pad(idx + 1)} / ${pad(n)}`;
      spaceBtn.style.display = it.navType ? '' : 'none';
      if (animate) {
        const cap = root.querySelector('.gx-stage-caption');
        cap.classList.remove('is-swap');
        void cap.offsetWidth;
        cap.classList.add('is-swap');
      }
      [1, 2].forEach(k => {
        const nx = items[(idx + k) % n];
        if (nx) { const im = new Image(); im.src = nx.src; }
      });
    }

    function go(target, manual) {
      const next = ((target % n) + n) % n;
      if (next === idx) { elapsed = 0; return; }
      const prevEl = slides[idx];
      slides.forEach(s => s.classList.remove('is-prev'));
      prevEl.classList.remove('is-active');
      prevEl.classList.add('is-prev');
      idx = next;
      slides[idx].classList.add('is-active');
      clearTimeout(prevTimer);
      prevTimer = setTimeout(() => slides.forEach(s => s.classList.remove('is-prev')), 1100);
      state._gxStageIndex = idx;
      elapsed = 0;
      if (manual) holdUntil = performance.now() + 9000;
      paint(true);
    }

    function inView() {
      const r = root.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      return r.bottom > vh * 0.25 && r.top < vh * 0.75;
    }

    function tick(now) {
      if (destroyed) return;
      if (!root.isConnected) { api.destroy(); return; }
      const dt = Math.min(now - last, 200);
      last = now;
      const active = state.currentView === 'gallery' && !document.hidden && !state.lightbox.open && inView();
      const paused = hovering || dragging || now < holdUntil || !active || reduceMotion;
      if (!paused) {
        elapsed += dt;
        if (elapsed >= DURATION) go(idx + 1, false);
      }
      raf = requestAnimationFrame(tick);
    }

    // Controles
    root.querySelector('.gx-arrow-prev').addEventListener('click', () => go(idx - 1, true));
    root.querySelector('.gx-arrow-next').addEventListener('click', () => go(idx + 1, true));
    zoomBtn.addEventListener('click', () => window.gxOpenLightbox('stage', idx));
    spaceBtn.addEventListener('click', () => {
      const it = items[idx];
      if (it.navType) window.openSpaceDetail(it.navType, it.navId);
    });
    root.addEventListener('mouseenter', () => { hovering = true; });
    root.addEventListener('mouseleave', () => { hovering = false; });
    root.addEventListener('focusin', () => { holdUntil = performance.now() + 9000; });

    // Arrastre (mouse) y swipe (táctil) con retroalimentación suave
    let startX = 0, startY = 0, dx = 0, tracking = false, moved = false, pid = null;
    const slidesWrap = root.querySelector('.gx-stage-slides');
    root.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button > 0) return;
      if (e.target.closest('button, a')) return;
      tracking = true; moved = false; dx = 0; pid = e.pointerId;
      startX = e.clientX; startY = e.clientY;
    });
    root.addEventListener('pointermove', (e) => {
      if (!tracking || e.pointerId !== pid) return;
      dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
        moved = true; dragging = true;
        root.classList.add('is-dragging');
        if (e.pointerType === 'mouse') { try { root.setPointerCapture(pid); } catch (_) {} }
      }
      if (moved) slidesWrap.style.setProperty('--gx-drag', `${(dx * 0.22).toFixed(1)}px`);
    });
    function endDrag(e, cancelled) {
      if (!tracking || (e && e.pointerId !== pid)) return;
      tracking = false;
      const wasMoved = moved;
      dragging = false;
      root.classList.remove('is-dragging');
      slidesWrap.style.setProperty('--gx-drag', '0px');
      if (wasMoved && !cancelled && Math.abs(dx) > 50) {
        go(dx < 0 ? idx + 1 : idx - 1, true);
      } else if (!wasMoved && !cancelled && e && !e.target.closest('button, a')) {
        window.gxOpenLightbox('stage', idx);
      }
      if (wasMoved) holdUntil = performance.now() + 9000;
      moved = false;
    }
    root.addEventListener('pointerup', (e) => endDrag(e, false));
    root.addEventListener('pointercancel', (e) => endDrag(e, true));

    const api = {
      step: (d, manual) => go(idx + d, manual),
      inView,
      destroy() {
        destroyed = true;
        cancelAnimationFrame(raf);
        clearTimeout(prevTimer);
        if (state._gxStage === api) state._gxStage = null;
      }
    };
    state._gxStage = api;
    paint(false);
    raf = requestAnimationFrame((t) => { last = t; tick(t); });
  }

  // ---------- Interacciones de las exhibiciones ----------
  function gxInitFilm(wrap) {
    const film = wrap.querySelector('.gx-film');
    const prev = wrap.querySelector('.gx-circle-prev');
    const next = wrap.querySelector('.gx-circle-next');
    if (!film) return;
    const step = () => Math.max(280, Math.round(film.clientWidth * 0.8));
    const sync = () => {
      const max = film.scrollWidth - film.clientWidth - 2;
      prev.disabled = film.scrollLeft <= 2;
      next.disabled = film.scrollLeft >= max;
    };
    prev.addEventListener('click', () => film.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => film.scrollBy({ left: step(), behavior: 'smooth' }));
    film.addEventListener('scroll', sync, { passive: true });
    film.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { film.scrollBy({ left: step() / 2, behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { film.scrollBy({ left: -step() / 2, behavior: 'smooth' }); }
    });
    window.addEventListener('resize', sync);
    setTimeout(sync, 120);

    let down = false, startX = 0, startLeft = 0, dragged = false;
    film.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; dragged = false; startX = e.clientX; startLeft = film.scrollLeft;
    });
    const onMove = (e) => {
      if (!down) return;
      const d = e.clientX - startX;
      if (!dragged && Math.abs(d) > 5) { dragged = true; film.classList.add('is-dragging'); }
      if (dragged) film.scrollLeft = startLeft - d;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      film.classList.remove('is-dragging');
      if (dragged) setTimeout(() => { dragged = false; }, 0);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    film.addEventListener('click', (e) => {
      if (dragged) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  }

  function gxInitSplit(el, items) {
    const fades = Array.from(el.querySelectorAll('.gx-fade'));
    const minis = Array.from(el.querySelectorAll('.gx-mini'));
    const area = el.querySelector('[data-role="area"]');
    const title = el.querySelector('[data-role="title"]');
    const detail = el.querySelector('[data-role="detail"]');
    const explore = el.querySelector('[data-role="explore"]');
    const zoom = el.querySelector('[data-role="zoom"]');
    const list = el.querySelector('.gx-split-list');
    let cur = -1;
    function set(i, fromHover) {
      if (i === cur || !items[i]) return;
      const prevIdx = cur;
      cur = i;
      fades.forEach((f, k) => {
        f.classList.toggle('is-active', k === i);
        f.classList.toggle('is-prev', k === prevIdx && k !== i);
      });
      setTimeout(() => fades.forEach(f => { if (f !== fades[cur]) f.classList.remove('is-prev'); }), 700);
      minis.forEach((m, k) => { m.classList.toggle('is-active', k === i); m.setAttribute('aria-selected', String(k === i)); });
      const it = items[i];
      area.textContent = it.area;
      title.textContent = it.displayTitle;
      detail.textContent = [it.capacity, it.description].filter(Boolean).join(' · ');
      explore.textContent = it.navType === 'fixed-desks' ? 'Explorar Escritorios Fijos →' : 'Explorar espacio →';
      explore.style.display = it.navType ? '' : 'none';
      if (!fromHover && list) {
        const m = minis[i];
        if (list.scrollWidth > list.clientWidth + 4 && list.clientHeight < 200) {
          list.scrollTo({ left: m.offsetLeft - list.clientWidth / 2 + m.clientWidth / 2, behavior: 'smooth' });
        }
      }
    }
    const canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    minis.forEach((m, k) => {
      m.addEventListener('click', () => set(k, false));
      if (canHover) m.addEventListener('mouseenter', () => set(k, true));
      m.addEventListener('focus', () => set(k, true));
    });
    explore.addEventListener('click', () => { const it = items[cur]; if (it && it.navType) window.openSpaceDetail(it.navType, it.navId); });
    zoom.addEventListener('click', () => window.gxOpenLightbox('trabajo', cur));
    el.querySelector('.gx-split-stage').addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      window.gxOpenLightbox('trabajo', cur);
    });
    set(0, true);
  }

  function gxInitOffices(el, data) {
    const panels = Array.from(el.querySelectorAll('.gx-panel'));
    const tabs = Array.from(el.querySelectorAll('.gx-office-tab'));
    const canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)').matches;
    function activate(i) {
      panels.forEach((p, k) => p.classList.toggle('is-active', k === i));
      tabs.forEach((t, k) => { t.classList.toggle('is-active', k === i); t.setAttribute('aria-selected', String(k === i)); });
    }
    function showPhoto(panel, p) {
      panel.querySelectorAll('.gx-panel-imgs img').forEach((im, k) => im.classList.toggle('is-on', k === p));
      panel.querySelectorAll('.gx-dot').forEach((d, k) => d.classList.toggle('is-on', k === p));
      panel.dataset.photo = String(p);
    }
    panels.forEach((panel, i) => {
      const o = data[i];
      panel.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        if (!panel.classList.contains('is-active')) { activate(i); return; }
        window.gxOpenLightbox(`off-${i}`, Number(panel.dataset.photo) || 0);
      });
      if (canHover) panel.addEventListener('mouseenter', () => activate(i));
      panel.addEventListener('focus', () => activate(i));
      panel.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.target.closest('button')) {
          if (panel.classList.contains('is-active')) window.gxOpenLightbox(`off-${i}`, Number(panel.dataset.photo) || 0);
          else activate(i);
        }
      });
      panel.querySelector('[data-act="detail"]').addEventListener('click', (e) => {
        e.stopPropagation();
        window.openSpaceDetail('office-detail', o.unit.id);
      });
      panel.querySelectorAll('.gx-dot').forEach(d => d.addEventListener('click', (e) => {
        e.stopPropagation();
        showPhoto(panel, Number(d.dataset.p) || 0);
      }));
    });
    tabs.forEach((t, k) => t.addEventListener('click', () => activate(k)));
  }

  // ---------- Barra sticky / navegación por capítulos ----------
  function gxHeaderOffset() {
    const header = document.querySelector('.site-header');
    const hh = header ? header.offsetHeight : 76;
    return hh;
  }

  function gxSetActiveTab(key) {
    state.galleryFilter = key;
    document.querySelectorAll('#gallery-filter-bar .gx-tab').forEach(btn => {
      const on = btn.dataset.key === key;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', String(on));
      if (on && btn.scrollIntoView && !btn._gxNoScroll) {
        const bar = btn.parentElement;
        if (bar && bar.scrollWidth > bar.clientWidth) {
          bar.scrollTo({ left: btn.offsetLeft - bar.clientWidth / 2 + btn.clientWidth / 2, behavior: 'smooth' });
        }
      }
    });
  }

  function gxScrollToChapter(key, behavior = 'smooth') {
    const nav = document.getElementById('gallery-sticky-nav');
    if (key === 'all' || !key) {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    const el = document.getElementById(`gx-sec-${key}`);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - gxHeaderOffset() - (nav ? nav.offsetHeight : 54) - 14;
    window.scrollTo({ top: Math.max(0, y), behavior });
  }

  function gxInstallScrollSpy() {
    if (window.__gxSpy) return;
    window.__gxSpy = true;
    let ticking = false;
    const run = () => {
      ticking = false;
      if (state.currentView !== 'gallery') return;
      const nav = document.getElementById('gallery-sticky-nav');
      const line = gxHeaderOffset() + (nav ? nav.offsetHeight : 54) + 90;
      let current = 'all';
      GX_CHAPTERS.forEach(ch => {
        const el = document.getElementById(`gx-sec-${ch.key}`);
        if (el && el.getBoundingClientRect().top <= line) current = ch.key;
      });
      if (current !== state.galleryFilter) gxSetActiveTab(current);
    };
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(run);
    }, { passive: true });
    document.addEventListener('keydown', (e) => {
      const st = state._gxStage;
      if (!st || state.currentView !== 'gallery' || (state.lightbox && state.lightbox.open)) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return;
      if (e.target && e.target.closest && e.target.closest('.gx-film')) return;
      if (!st.inView()) return;
      st.step(e.key === 'ArrowRight' ? 1 : -1, true);
    });
  }

  // ---------- Render principal ----------
  function renderGalleryView() {
    const filterBar = document.getElementById('gallery-filter-bar');
    const container = document.getElementById('gallery-showcase-grid');
    const stageHost = document.getElementById('gx-stage-host');
    if (!filterBar || !container || !stageHost) return;

    const validKeys = ['all', 'bienvenida', 'trabajo', 'oficinas', 'salas'];
    if (!validKeys.includes(state.galleryFilter)) state.galleryFilter = 'all';
    document.documentElement.style.setProperty('--header-height', `${gxHeaderOffset()}px`);

    const stageItems = gxBuildStageItems();
    const welcome = gxBuildWelcomeItems();
    const work = gxBuildWorkItems();
    const offices = gxBuildOfficeData();
    const rooms = gxBuildRoomItems();
    const officePhotoCount = offices.reduce((s, o) => s + o.items.length, 0);

    state._gxSets = { stage: stageItems, bienvenida: welcome, trabajo: work, salas: rooms };
    offices.forEach((o, i) => { state._gxSets[`off-${i}`] = o.items; });
    state._gxSets.oficinas = offices.flatMap(o => o.items);
    state._visibleGalleryItems = stageItems;

    gxBuildStage(stageHost, stageItems);

    const total = welcome.length + work.length + officePhotoCount + rooms.length;
    const tabs = [
      { key: 'all', label: 'Recorrido completo', count: total },
      { key: 'bienvenida', label: 'Bienvenida & Café', count: welcome.length },
      { key: 'trabajo', label: 'Trabajo & Comunidad', count: work.length },
      { key: 'oficinas', label: 'Oficinas Privadas', count: officePhotoCount },
      { key: 'salas', label: 'Salas & Eventos', count: rooms.length }
    ];
    filterBar.innerHTML = tabs.map(tab => `
      <button type="button" class="gx-tab ${state.galleryFilter === tab.key ? 'active' : ''}" data-key="${tab.key}"
        role="tab" aria-selected="${state.galleryFilter === tab.key}" onclick="window.setGalleryFilter('${tab.key}')">
        <span>${htmlEscape(tab.label)}</span>
      </button>`).join('');

    container.innerHTML = `
      <section class="gx-section" id="gx-sec-bienvenida" data-chapter="bienvenida">
        <div class="container">
          ${gxHead('01', 'Bienvenida & Café', `<button type="button" class="gx-link" onclick="window.openSpaceDetail('space', 'area-social')">Reservar Day Pass →</button>`)}
          ${gxFilmHtml(welcome)}
        </div>
      </section>
      <section class="gx-section" id="gx-sec-trabajo" data-chapter="trabajo">
        <div class="container">
          ${gxHead('02', 'Trabajo & Comunidad', `
            <button type="button" class="gx-link" onclick="window.openSpaceDetail('space', 'area-social')">Área Social →</button>
            <button type="button" class="gx-link" onclick="window.openSpaceDetail('fixed-desks')">Escritorios Fijos →</button>`)}
          ${work.length ? gxSplitHtml(work) : ''}
        </div>
      </section>
      <section class="gx-section" id="gx-sec-oficinas" data-chapter="oficinas">
        <div class="container">
          ${gxHead('03', 'Oficinas Privadas', `<button type="button" class="gx-link" onclick="window.openSpaceDetail('office-catalog')">Ver todas →</button>`)}
          ${offices.length ? gxOfficesHtml(offices) : ''}
        </div>
      </section>
      <section class="gx-section" id="gx-sec-salas" data-chapter="salas">
        <div class="container">
          ${gxHead('04', 'Salas de Reunión & Metrópolis', `<button type="button" class="gx-link" onclick="window.navigateTo('home', 'section-spaces')">Ver todos los espacios →</button>`)}
          ${rooms.length ? gxBentoHtml(rooms) : ''}
        </div>
      </section>`;

    container.querySelectorAll('.gx-film-wrap').forEach(gxInitFilm);
    const split = container.querySelector('.gx-split');
    if (split) gxInitSplit(split, work);
    const acc = container.querySelector('.gx-offices');
    if (acc) gxInitOffices(acc, offices);
    gxInstallScrollSpy();
  }

  window.setGalleryFilter = function(catKey) {
    const key = ['all', 'bienvenida', 'trabajo', 'oficinas', 'salas'].includes(catKey) ? catKey : 'all';
    gxSetActiveTab(key);
    gxScrollToChapter(key, 'smooth');
  };
  window.gxScrollToChapter = gxScrollToChapter;

  function formatLightboxNum(n) {
    return String(n).padStart(2, '0');
  }

  let _lbxSwapSeq = 0;

  function preloadLightboxNeighbors(items, index) {
    const len = items.length;
    if (len <= 1) return;
    [(index + 1) % len, (index - 1 + len) % len].forEach(ni => {
      const target = items[ni];
      if (!target || !target.src) return;
      const im = new Image();
      im.src = target.src;
      if (typeof im.decode === 'function') im.decode().catch(() => {});
    });
  }

  function decodeImageSrc(src) {
    return new Promise((resolve) => {
      const pre = new Image();
      pre.src = src;
      if (typeof pre.decode === 'function') {
        pre.decode().then(resolve).catch(() => {
          if (pre.complete) resolve();
          else {
            pre.onload = resolve;
            pre.onerror = resolve;
          }
        });
      } else if (pre.complete) {
        resolve();
      } else {
        pre.onload = resolve;
        pre.onerror = resolve;
      }
    });
  }

  function updateLightboxSlide() {
    const modal = document.getElementById('mh-lightbox-modal');
    const lb = state.lightbox;
    if (!modal || !lb.open || !lb.items.length) return;

    const current = lb.items[lb.index] || lb.items[0];
    const isReservable = Boolean(current.navType);
    const chapter = current.categoryLabel || current.category || '';
    const ctaLabel = isReservable ? 'Ver espacio y disponibilidad →' : 'Explorar espacios disponibles →';
    const line = current.description || current.capacity || '';

    modal.setAttribute('aria-label', current.title || current.spaceName || 'Visor de imágenes');

    const countEl = modal.querySelector('.lbx-count');
    const chapterEl = modal.querySelector('.lbx-chapter');
    const titleEl = modal.querySelector('.lbx-text strong');
    const lineEl = modal.querySelector('.lbx-text span');
    const ctaEl = modal.querySelector('.lbx-cta');
    const imgEl = modal.querySelector('.lbx-img');

    if (countEl) countEl.textContent = `${formatLightboxNum(lb.index + 1)} / ${formatLightboxNum(lb.items.length)}`;
    if (chapterEl) {
      chapterEl.textContent = chapter;
      chapterEl.style.display = chapter ? '' : 'none';
    }
    if (titleEl) titleEl.textContent = current.title || current.spaceName || '';
    if (lineEl) {
      lineEl.textContent = line;
      lineEl.style.display = line ? '' : 'none';
    }
    if (ctaEl) ctaEl.textContent = ctaLabel;

    const thumbs = modal.querySelectorAll('.lbx-thumb');
    let activeThumb = null;
    thumbs.forEach((btn, idx) => {
      const on = idx === lb.index;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
      if (on) activeThumb = btn;
    });
    if (activeThumb && activeThumb.parentElement) {
      const strip = activeThumb.parentElement;
      strip.scrollLeft = activeThumb.offsetLeft - strip.clientWidth / 2 + activeThumb.clientWidth / 2;
    }

    if (imgEl && current.src) {
      const reqId = ++_lbxSwapSeq;
      const targetSrc = current.src;
      const targetAlt = current.title || current.spaceName || '';
      const resolvedTarget = new URL(targetSrc, window.location.href).href;
      if (imgEl.src === resolvedTarget) {
        imgEl.alt = targetAlt;
        imgEl.style.opacity = '1';
      } else {
        decodeImageSrc(targetSrc).then(() => {
          if (reqId !== _lbxSwapSeq || !state.lightbox.open) return;
          imgEl.style.opacity = '0.88';
          imgEl.src = targetSrc;
          imgEl.alt = targetAlt;
          requestAnimationFrame(() => {
            if (reqId === _lbxSwapSeq) imgEl.style.opacity = '1';
          });
        });
      }
    }

    preloadLightboxNeighbors(lb.items, lb.index);
  }

  function renderLightboxModal() {
    const existing = document.getElementById('mh-lightbox-modal');
    if (existing) existing.remove();
    const lb = state.lightbox;
    if (!lb.open || !lb.items.length) return;

    const current = lb.items[lb.index] || lb.items[0];
    const hasMultiple = lb.items.length > 1;
    const isReservable = Boolean(current.navType);
    const chapter = current.categoryLabel || current.category || '';
    const ctaLabel = isReservable ? 'Ver espacio y disponibilidad →' : 'Explorar espacios disponibles →';
    const line = current.description || current.capacity || '';

    const filmstripHtml = hasMultiple ? `
      <div class="lbx-strip" id="mh-lightbox-filmstrip" role="listbox" aria-label="Miniaturas de la galería">
        ${lb.items.map((item, idx) => `
          <button type="button" class="lbx-thumb ${idx === lb.index ? 'is-active' : ''}" role="option"
            aria-selected="${idx === lb.index}" aria-label="Ver foto ${idx + 1}: ${htmlEscape(item.title || item.spaceName || '')}"
            onclick="window.selectLightboxIndex(${idx})">
            <img src="${htmlEscape(item.src)}" alt="" loading="lazy" draggable="false" />
          </button>`).join('')}
      </div>` : '';

    document.body.insertAdjacentHTML('beforeend', `
      <div class="lbx" id="mh-lightbox-modal" role="dialog" aria-modal="true" aria-label="${htmlEscape(current.title || current.spaceName || '')}" onclick="if(event.target===this) window.closeLightbox()">
        <div class="lbx-top">
          <div class="lbx-top-meta">
            <span class="lbx-count">${formatLightboxNum(lb.index + 1)} / ${formatLightboxNum(lb.items.length)}</span>
            <span class="lbx-chapter" ${chapter ? '' : 'style="display:none"'}>${htmlEscape(chapter)}</span>
          </div>
          <button type="button" class="lbx-close" onclick="window.closeLightbox()" aria-label="Cerrar visor">×</button>
        </div>
        <div class="lbx-stage" id="mh-lightbox-stage" onclick="if(event.target===this) window.closeLightbox()">
          ${hasMultiple ? `<button type="button" class="lbx-nav prev" onclick="window.stepLightbox(-1)" aria-label="Foto anterior">‹</button>` : ''}
          <img class="lbx-img" src="${htmlEscape(current.src)}" alt="${htmlEscape(current.title || current.spaceName || '')}" draggable="false" />
          ${hasMultiple ? `<button type="button" class="lbx-nav next" onclick="window.stepLightbox(1)" aria-label="Foto siguiente">›</button>` : ''}
        </div>
        <div class="lbx-info">
          <div class="lbx-text">
            <strong>${htmlEscape(current.title || current.spaceName || '')}</strong>
            <span ${line ? '' : 'style="display:none"'}>${htmlEscape(line)}</span>
          </div>
          <button type="button" class="lbx-cta" onclick="window.lightboxGoToSpace()">${ctaLabel}</button>
        </div>
        ${filmstripHtml}
      </div>
    `);

    const activeThumb = document.querySelector('#mh-lightbox-filmstrip .lbx-thumb.is-active');
    if (activeThumb) {
      const strip = activeThumb.parentElement;
      strip.scrollLeft = activeThumb.offsetLeft - strip.clientWidth / 2 + activeThumb.clientWidth / 2;
    }

    const stage = document.getElementById('mh-lightbox-stage');
    if (stage && hasMultiple) {
      let sx = 0;
      let sy = 0;
      stage.addEventListener('touchstart', (e) => {
        if (!e.touches || e.touches.length !== 1) return;
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
      }, { passive: true });
      stage.addEventListener('touchend', (e) => {
        if (!e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          window.stepLightbox(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    }

    preloadLightboxNeighbors(lb.items, lb.index);
  }

  window.selectLightboxIndex = function(index) {
    const lb = state.lightbox;
    if (!lb.open || !lb.items.length) return;
    const next = Math.max(0, Math.min(Number(index) || 0, lb.items.length - 1));
    if (next === lb.index) return;
    lb.index = next;
    if (document.getElementById('mh-lightbox-modal')) updateLightboxSlide();
    else renderLightboxModal();
  };

  window.openGalleryLightbox = function(index) {
    const items = state._visibleGalleryItems || [];
    if (!items.length) return;
    state.lightbox = { open: true, items, index: Math.max(0, Math.min(index, items.length - 1)) };
    renderLightboxModal();
  };

  window.openDetailLightbox = function(startIndex = null) {
    const items = state._activeDetailLightboxItems || [];
    if (!items.length) return;
    const idx = startIndex != null ? startIndex : (state._activeDetailPhotoIndex || 0);
    state.lightbox = { open: true, items, index: Math.max(0, Math.min(idx, items.length - 1)) };
    renderLightboxModal();
  };

  window.closeLightbox = function() {
    _lbxSwapSeq++;
    state.lightbox.open = false;
    const existing = document.getElementById('mh-lightbox-modal');
    if (existing) existing.remove();
  };

  window.stepLightbox = function(delta) {
    const lb = state.lightbox;
    if (!lb.open || lb.items.length <= 1) return;
    lb.index = (lb.index + delta + lb.items.length) % lb.items.length;
    if (document.getElementById('mh-lightbox-modal')) updateLightboxSlide();
    else renderLightboxModal();
  };

  window.lightboxGoToSpace = function() {
    const lb = state.lightbox;
    const current = lb.items[lb.index];
    window.closeLightbox();
    if (!current) return;
    if (current.navType) {
      window.openSpaceDetail(current.navType, current.navId);
    } else {
      navigateTo('home', 'section-spaces');
    }
  };

  document.addEventListener('keydown', (event) => {
    if (!state.lightbox || !state.lightbox.open) return;
    if (event.key === 'Escape') window.closeLightbox();
    else if (event.key === 'ArrowLeft') window.stepLightbox(-1);
    else if (event.key === 'ArrowRight') window.stepLightbox(1);
  });

  function renderMetropolisTierSelector(context = 'detail') {
    const tiers = db.getMetropolisTiers();
    const selectedId = state.booking.metropolisTier || 'hasta_25';
    return `
      <div class="metropolis-tier-box" role="radiogroup" aria-label="Selecciona modalidad por aforo de Sala Metrópolis">
        <div class="metropolis-tier-header">
          <strong>Modalidad por aforo (Sala Metrópolis)</strong>
          <span>*Nuestros precios no incluyen IVA (16%)*</span>
        </div>
        <div class="metropolis-tier-grid">
          ${tiers.map(tier => {
            const active = tier.id === selectedId;
            const rateLine = tier.requiere_asesor
              ? 'Cotización personalizada con asesor'
              : `<strong>L–V:</strong> $${tier.lun_vie.tarifa_1h} (1h) / $${tier.lun_vie.tarifa_desde_umbral} (desde ${tier.lun_vie.horas_umbral}h)<br><strong>Sáb:</strong> $${tier.sabado.tarifa_1h} (1h) / $${tier.sabado.tarifa_desde_umbral} (desde ${tier.sabado.horas_umbral}h) + IVA`;
            return `
              <button type="button"
                class="metropolis-tier-btn ${active ? 'is-selected' : ''}"
                role="radio"
                aria-checked="${active}"
                onclick="window.selectMetropolisTier('${htmlEscape(tier.id)}', '${htmlEscape(context)}')">
                <div class="metropolis-tier-title">
                  <span>${htmlEscape(tier.label)}</span>
                  <span class="selection-radio" aria-hidden="true"></span>
                </div>
                <div class="metropolis-tier-rates">${rateLine}</div>
              </button>
            `;
          }).join('')}
        </div>
        <p class="wallet-restriction-note" style="margin-top:0.55rem;">ℹ️ ${htmlEscape(HOUR_WALLET_NOTE)}</p>
      </div>
    `;
  }

  window.selectMetropolisTier = function(tierId, context = 'detail') {
    const tier = db.getMetropolisTier(tierId);
    if (!tier) return;
    state.booking.metropolisTier = tier.id;
    const curr = Number(state.booking.peopleCount || 15);
    if (tier.id === 'hasta_25') {
      state.booking.peopleCount = (curr >= 1 && curr <= 25) ? curr : 20;
    } else if (tier.id === 'hasta_30') {
      state.booking.peopleCount = (curr >= 26 && curr <= 30) ? curr : 30;
    } else {
      state.booking.peopleCount = curr > 30 ? Math.min(curr, 190) : 50;
    }
    if (context === 'detail' && state.currentView === 'space-detail') {
      const prevPhotoIdx = state._activeDetailPhotoIndex || 0;
      renderSpaceDetailView();
      if (prevPhotoIdx > 0) {
        const thumbBtns = document.querySelectorAll('.space-detail-thumbnails button');
        if (thumbBtns[prevPhotoIdx]) thumbBtns[prevPhotoIdx].click();
      }
    } else if (state.currentView === 'booking') {
      renderBookingFlow();
    }
  };

  const REFUNDABLE_DEPOSIT_PLAN_IDS = [
    'oficinas-privadas',
    'oficina',
    'equipo-metrohub-4',
    'equipo-4',
    'escritorio-fijo-oficina-privada',
    'escritorio-oficina-privada',
    'espacio-compartido-fijo',
    'espacio-compartido',
    'equipo-metrohub-6',
    'equipo-6',
    'equipo-metrohub-6-8',
    'fijo'
  ];

  const PER_DESK_DEPOSIT_PLAN_IDS = [
    'espacio-compartido-fijo',
    'espacio-compartido',
    'escritorio-fijo-oficina-privada',
    'escritorio-oficina-privada'
  ];

  /**
   * Calcula el monto del depósito en garantía reembolsable (1 mes base, sin IVA).
   * Aplica únicamente a Oficinas Privadas y Escritorios Fijos.
   */
  function getRefundableDepositAmount(source = state.booking) {
    if (!source) return 0;
    const planId = source.selectedPlanId || source.plan_id || null;
    if (!planId || !REFUNDABLE_DEPOSIT_PLAN_IDS.includes(planId)) return 0;
    const plan = db.getPlan(planId);
    if (!plan) return 0;

    const unitId = source.selectedUnitId || source.unit_id || (source.details_json && source.details_json.unit_id) || null;
    const unit = unitId ? db.getPhysicalUnit(unitId) : null;
    let baseMonthly = Number(plan.precio || 0);
    if ((planId === 'oficinas-privadas' || planId === 'oficina') && unit && unit.monthly_price != null) {
      baseMonthly = Number(unit.monthly_price);
    }
    if (!Number.isFinite(baseMonthly) || baseMonthly <= 0) return 0;

    if (PER_DESK_DEPOSIT_PLAN_IDS.includes(planId)) {
      const desks = Math.max(
        Number(
          source.desksCount != null
            ? source.desksCount
            : (source.desks_count != null
              ? source.desks_count
              : (source.details_json && source.details_json.desks_count))
        ) || 1,
        1
      );
      return Math.round(baseMonthly * desks * 100) / 100;
    }

    return Math.round(baseMonthly * 100) / 100;
  }

  function renderDepositDetailNoteHtml() {
    return `
      <p class="space-detail-deposit-note">
        ⓘ Aplica depósito en garantía reembolsable equivalente a 1 mes del espacio al formalizar el alquiler.
        <a href="#" onclick="window.openTermsModal(); return false;">Ver términos</a>
      </p>
    `;
  }

  function renderRefundableDepositBlock(amount, options = {}) {
    if (!amount || amount <= 0) return '';
    const extraClass = options.confirmation ? ' is-confirmation' : '';
    return `
      <div class="refundable-deposit-box${extraClass}" role="note" aria-label="Depósito en garantía reembolsable">
        <div class="refundable-deposit-row">
          <span class="refundable-deposit-label">Depósito en garantía (reembolsable)</span>
          <strong class="refundable-deposit-amount">$${Number(amount).toFixed(2)} USD</strong>
        </div>
        <p class="refundable-deposit-note">
          Se entrega al formalizar el alquiler (no incluye IVA) y se reembolsa al finalizar si el espacio se devuelve en condiciones óptimas y sin deterioros.
        </p>
      </div>
    `;
  }

  function renderRoomDetail(space) {
    const ivaPct = db.getSettings().iva_alicuota;
    const isMetropolis = space.id === 'gran-salon';
    let rateSummary = '';

    if (isMetropolis) {
      const tier = db.getMetropolisTier(state.booking.metropolisTier || 'hasta_25');
      rateSummary = `
        ${renderMetropolisTierSelector('detail')}
        ${tier.requiere_asesor ? `
          <p class="space-detail-rate-note"><strong>${htmlEscape(tier.label)}:</strong> Cotización personalizada con asesor · *Nuestros precios no incluyen IVA (${ivaPct}%)*</p>
        ` : `
          <div class="space-detail-rate-grid">
            <div><span>Lunes–Viernes (${htmlEscape(tier.shortLabel || tier.label)})</span><strong>$${Number(tier.lun_vie.tarifa_1h).toFixed(0)}/h (1h)</strong><small>Desde ${tier.lun_vie.horas_umbral}h: $${Number(tier.lun_vie.tarifa_desde_umbral).toFixed(0)}/h + IVA</small></div>
            <div><span>Sábados (${htmlEscape(tier.shortLabel || tier.label)})</span><strong>$${Number(tier.sabado.tarifa_1h).toFixed(0)}/h (1h)</strong><small>Desde ${tier.sabado.horas_umbral}h: $${Number(tier.sabado.tarifa_desde_umbral).toFixed(0)}/h + IVA</small></div>
          </div>
          <p class="space-detail-rate-note">*Nuestros precios no incluyen IVA (${ivaPct}%)*</p>
        `}
      `;
    } else {
      const rules = db.getPricingRules().filter(rule => rule.space_id === space.id && rule.activo !== false);
      const weekday = rules.find(rule => rule.tipo_dia === 'lun_vie');
      const saturday = rules.find(rule => rule.tipo_dia === 'sabado');
      const weekdayValid = weekday && !weekday.requiere_asesor && weekday.tarifa_1h != null;
      const saturdayValid = saturday && !saturday.requiere_asesor && saturday.tarifa_1h != null;
      const quoteRequired = !weekdayValid && !saturdayValid;
      rateSummary = quoteRequired
        ? `<p class="space-detail-rate-note">Cotización personalizada con asesor · *Nuestros precios no incluyen IVA (${ivaPct}%)*</p>`
        : `
          <div class="space-detail-rate-grid">
            <div><span>Lunes–Viernes</span><strong>${weekdayValid ? `$${Number(weekday.tarifa_1h).toFixed(0)}/h (1h)` : 'A confirmar con asesor'}</strong><small>${weekdayValid && weekday.tarifa_desde_umbral != null ? `Desde ${weekday.horas_umbral}h: $${Number(weekday.tarifa_desde_umbral).toFixed(0)}/h` : ''}${weekdayValid && weekday.tarifa_plana ? ` · Tarifa plana $${Number(weekday.tarifa_plana).toFixed(0)}` : ''}</small></div>
            <div><span>Sábados</span><strong>${saturdayValid ? `$${Number(saturday.tarifa_1h).toFixed(0)}/h (1h)` : 'A confirmar con asesor'}</strong><small>${saturdayValid && saturday.tarifa_desde_umbral != null ? `Desde ${saturday.horas_umbral}h: $${Number(saturday.tarifa_desde_umbral).toFixed(0)}/h` : ''}${saturdayValid && saturday.tarifa_plana ? ` · Tarifa plana $${Number(saturday.tarifa_plana).toFixed(0)}` : ''}</small></div>
          </div>
          <p class="space-detail-rate-note">*Nuestros precios no incluyen IVA (${ivaPct}%)*</p>
        `;
    }

    return `
      <div class="space-detail-layout">
        ${renderSpaceGallery(getSpacePhotos(space), space.nombre, { capacity: `Máx. ${space.capacidad_max || space.cap_maxima} pers.`, category: isMetropolis ? 'Sala Metrópolis' : 'Salas de Reuniones' })}
        <div class="space-detail-copy">
          <span class="section-tag">${space.categoria === 'metropolis' || isMetropolis ? 'EVENTOS Y CONFERENCIAS' : 'SALA DE REUNIONES'}</span>
          <h1 class="space-detail-title">${htmlEscape(space.nombre)}</h1>
          <p class="space-detail-description">${htmlEscape(space.descripcion)}</p>
          <div class="space-detail-spec-grid">
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('users', 20)}</span><span>Capacidad máxima</span><strong>${htmlEscape(space.capacidad_max || space.cap_maxima)} personas</strong></div>
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('table', 20)}</span><span>Mesas</span><strong>${htmlEscape(space.capacidad_mesa || space.cap_mesa || 'Según montaje')}</strong></div>
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('chair', 20)}</span><span>Sillas</span><strong>${htmlEscape(space.capacidad_sillas || space.cap_sillas || 'Según montaje')}</strong></div>
          </div>
          <div class="space-detail-section">
            <h2>Equipamiento incluido</h2>
            <div class="space-detail-amenities">${(space.equipamiento || space.incluye || []).map(item => `<span>${getIcon('check', 16)} ${htmlEscape(item)}</span>`).join('')}</div>
          </div>
          <div class="space-detail-section">
            <h2>${isMetropolis ? 'Tarifas y modalidades por aforo' : 'Tarifas'}</h2>
            ${rateSummary}
            ${space.elegible_bolsa_horas !== true ? `<p class="wallet-restriction-note">ℹ️ ${htmlEscape(HOUR_WALLET_NOTE)}</p>` : ''}
          </div>
          <button type="button" class="btn btn-primary btn-lg space-detail-cta" onclick="window.startBookingRoom('${htmlEscape(space.id)}')">Consultar disponibilidad →</button>
        </div>
      </div>
    `;
  }

  window.setAreaSocialTab = function(tab) {
    state.booking.areaSocialTab = tab === 'events' ? 'events' : 'coworking';
    if (state.currentView === 'space-detail' && state.selectedDetailSpaceId === 'area-social') {
      const prevPhotoIdx = state._activeDetailPhotoIndex || 0;
      renderSpaceDetailView();
      if (prevPhotoIdx > 0) {
        const thumbBtns = document.querySelectorAll('.space-detail-thumbnails button');
        if (thumbBtns[prevPhotoIdx]) thumbBtns[prevPhotoIdx].click();
      }
    }
  };

  function renderAreaSocialDetail(space) {
    const ivaPct = db.getSettings().iva_alicuota;
    const plans = db.getPlans(true).filter(p => AREA_SOCIAL_PLAN_IDS.includes(p.id));
    const amenities = (space.equipamiento || space.incluye || []);
    const activeTab = state.booking.areaSocialTab === 'events' ? 'events' : 'coworking';

    const eventRules = db.getPricingRules().filter(r => r.space_id === 'area-social' && r.activo !== false);
    const evWeekday = eventRules.find(r => r.tipo_dia === 'lun_vie') || { tarifa_1h: 55, horas_umbral: 3, tarifa_desde_umbral: 40 };
    const evSaturday = eventRules.find(r => r.tipo_dia === 'sabado') || { tarifa_1h: 65, horas_umbral: 3, tarifa_desde_umbral: 55 };

    return `
      <div class="space-detail-layout">
        ${renderSpaceGallery(getSpacePhotos(space), space.nombre, { capacity: `Hasta ${space.capacidad_max || space.cap_maxima || 25} pers.`, category: 'Área Social' })}
        <div class="space-detail-copy">
          <span class="section-tag">COWORKING FLEXIBLE Y EVENTOS PRIVADOS</span>
          <h1 class="space-detail-title">${htmlEscape(space.nombre)}</h1>
          <p class="space-detail-description">${htmlEscape(space.descripcion)}</p>
          <div class="space-detail-spec-grid">
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('users', 20)}</span><span>Aforo eventos</span><strong>Hasta ${htmlEscape(space.capacidad_max || space.cap_maxima || 25)} personas</strong></div>
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('table', 20)}</span><span>Mesas</span><strong>${htmlEscape(space.capacidad_mesa || space.cap_mesa || '~10 mesas')}</strong></div>
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('chair', 20)}</span><span>Sillas y muebles</span><strong>${htmlEscape(space.capacidad_sillas || space.cap_sillas || '28 sillas y 6 muebles')}</strong></div>
          </div>
          <div class="space-detail-section">
            <h2>Servicios incluidos</h2>
            <div class="space-detail-amenities">${amenities.map(item => `<span>${getIcon('check', 16)} ${htmlEscape(item)}</span>`).join('')}</div>
          </div>
        </div>
      </div>

      <section class="area-social-plans">
        <header class="section-header">
          <span class="section-tag">DOS FORMAS DE USAR EL ÁREA SOCIAL</span>
          <h2 class="section-title">¿Cómo deseas reservar el ${htmlEscape(space.nombre)}?</h2>
          <p class="section-subtitle">*Nuestros precios no incluyen IVA (${ivaPct}%)*</p>
        </header>

        <div class="area-social-mode-tabs" role="tablist" aria-label="Concepto de uso de Área Social">
          <button type="button" role="tab" aria-selected="${activeTab === 'coworking'}"
            class="area-social-mode-tab ${activeTab === 'coworking' ? 'active' : ''}"
            onclick="window.setAreaSocialTab('coworking')">
            Trabajo Individual (Coworking)
          </button>
          <button type="button" role="tab" aria-selected="${activeTab === 'events'}"
            class="area-social-mode-tab ${activeTab === 'events' ? 'active' : ''}"
            onclick="window.setAreaSocialTab('events')">
            Eventos Privados (Por horas)
          </button>
        </div>

        ${activeTab === 'coworking' ? `
          <div class="area-social-plan-grid">
            ${plans.map(plan => {
              const listItems = (plan.beneficios || plan.benefits || []).length
                ? (plan.beneficios || plan.benefits)
                : [plan.frecuencia, plan.espacio, plan.horas_sala].filter(Boolean);
              const isChosen = Boolean(state.pendingPlanContext && state.pendingPlanContext.planId === plan.id);
              return `
                <article class="area-social-plan-card is-clickable-card" role="link" tabindex="0"
                  onclick="window.startBookingPlan('${htmlEscape(plan.id)}', 'area-social')"
                  onkeydown="window.handleCatalogCardKeydown(event)">
                  <div class="area-social-plan-head">
                    <h3>${htmlEscape(plan.nombre)}</h3>
                    <div class="plan-head-badges">
                      ${isChosen ? '<span class="plan-chosen-badge">Plan elegido</span>' : ''}
                      <span class="area-social-plan-tag">${plan.tipo === 'por_dia' ? 'Por día' : 'Mensual'}</span>
                    </div>
                  </div>
                  <p class="area-social-plan-price">$${Number(plan.precio || 0).toFixed(0)} <span>/ ${plan.tipo === 'por_dia' ? 'día' : 'mes'} + IVA</span></p>
                  <ul>${listItems.map(item => `<li>${getIcon('check', 16)} ${htmlEscape(item)}</li>`).join('')}</ul>
                  <span class="area-social-plan-link">${isChosen ? 'Consultar disponibilidad' : 'Elegir modalidad'} <span class="modality-arrow" aria-hidden="true">→</span></span>
                </article>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="area-social-events-panel">
            <div class="area-social-events-copy">
              <span class="section-tag">ALQUILER COMPLETO PARA EVENTOS</span>
              <h3>Reserva el Área Social por horas (hasta 25 personas)</h3>
              <p>Ideal para talleres, networking, lanzamientos íntimos, conversatorios y encuentros corporativos. Incluye mobiliario completo (~10 mesas, 28 sillas y 6 muebles), Wi-Fi de alta velocidad e hidratación.</p>
              <div class="space-detail-rate-grid">
                <div>
                  <span>Lunes a Viernes</span>
                  <strong>$${Number(evWeekday.tarifa_1h || 55).toFixed(0)} / hora (1h)</strong>
                  <small>Desde ${evWeekday.horas_umbral || 3}h: $${Number(evWeekday.tarifa_desde_umbral || 40).toFixed(0)}/h + IVA · Sin tarifa plana</small>
                </div>
                <div>
                  <span>Sábados</span>
                  <strong>$${Number(evSaturday.tarifa_1h || 65).toFixed(0)} / hora (1h)</strong>
                  <small>Desde ${evSaturday.horas_umbral || 3}h: $${Number(evSaturday.tarifa_desde_umbral || 55).toFixed(0)}/h + IVA · Domingos cerrado</small>
                </div>
              </div>
              <p class="wallet-restriction-note">ℹ️ ${htmlEscape(HOUR_WALLET_NOTE)}</p>
              <button type="button" class="btn btn-primary btn-lg" onclick="window.startBookingAreaSocialEvent()">
                Reservar Área Social para evento →
              </button>
            </div>
          </div>
        `}
      </section>
    `;
  }

  function getOfficePhotoSet(unit, options = {}) {
    const allowFallback = options.allowFallback !== false;
    const fallback = unit && unit.tipo === 'escritorio_fijo'
      ? OFFICIAL_UNIT_PHOTOS['escritorios-fijos']
      : ((unit && OFFICIAL_UNIT_PHOTOS[unit.id]) || ['assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg']);
    if (!unit) return allowFallback ? fallback : [];

    const hasExplicitGallery = Array.isArray(unit.gallery_images);
    const hasExplicitFotos = Array.isArray(unit.fotos);
    const rawGallery = hasExplicitGallery ? normalizePhotoList(unit.gallery_images) : [];
    const rawFotos = hasExplicitFotos ? normalizePhotoList(unit.fotos) : [];
    const cover = (unit.cover_image && String(unit.cover_image).trim()) || '';

    // Respetar exactamente las fotos persistidas en BD/estado sin resucitar fotos fallback
    if (hasExplicitGallery || hasExplicitFotos) {
      const baseList = rawGallery.length ? rawGallery : rawFotos;
      return normalizePhotoList(cover ? [cover, ...baseList] : baseList);
    }

    if (!allowFallback) return cover ? [cover] : [];
    const pool = normalizePhotoList(cover ? [cover, ...fallback] : fallback);
    return pool.length ? pool : fallback;
  }

  function formatOfficeCapacityRange(unit) {
    const minCap = Math.max(Number(unit && unit.capacidad_min) || 1, 1);
    const maxCap = Math.max(Number(unit && unit.capacidad_max) || minCap, minCap);
    return minCap === maxCap ? `${maxCap} personas` : `${minCap}–${maxCap} personas`;
  }

  function getOfficeDynamicDescription(unit) {
    const minCap = Math.max(Number(unit && unit.capacidad_min) || 1, 1);
    const maxCap = Math.max(Number(unit && unit.capacidad_max) || minCap, minCap);
    const raw = String((unit && unit.descripcion) || '').trim();
    const rangePhrase = minCap === maxCap ? `${maxCap} personas` : `${minCap} a ${maxCap} personas`;
    if (!raw || /^Oficina privada cerrada para \d+(?: a \d+)? personas\.?$/i.test(raw)) {
      return `Oficina privada cerrada para ${rangePhrase}.`;
    }
    if (/^Oficina privada ejecutiva para equipo de \d+(?: a \d+|–\d+)? personas\.?$/i.test(raw)) {
      return `Oficina privada ejecutiva para equipo de ${rangePhrase}.`;
    }
    return raw;
  }

  function getDetailBackLabel() {
    if (state.detailReturnView === 'gallery') return '← Volver a Galería';
    if (state.detailReturnView === 'home-plans') return '← Volver a planes';
    return '← Volver a espacios';
  }

  window.setOfficeCatalogFilter = function(filter) {
    state.officeCatalogFilter = ['all', 'exclusive', 'flexible'].includes(filter) ? filter : 'all';
    state.officeCatalogPage = 0;
    if (state.currentView === 'space-detail' && state.spaceDetailType === 'office-catalog') {
      renderSpaceDetailView();
    }
  };

  window.scrollToOfficeConditions = function(event) {
    if (event) event.preventDefault();
    const target = document.getElementById('oficinas-deposito');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  function syncOfficeCatalogCarouselUI() {
    const track = document.getElementById('offices-carousel-track');
    const shell = document.getElementById('offices-carousel-shell');
    if (!track || !shell) return false;
    const totalPages = Math.max(Number(shell.dataset.totalPages || 1), 1);
    const pageIndex = Math.max(0, Math.min(Number(state.officeCatalogPage || 0), totalPages - 1));
    state.officeCatalogPage = pageIndex;
    track.style.transform = `translateX(-${pageIndex * 100}%)`;

    const prevBtn = document.getElementById('offices-carousel-prev');
    const nextBtn = document.getElementById('offices-carousel-next');
    if (prevBtn) {
      prevBtn.disabled = pageIndex === 0;
      prevBtn.classList.toggle('is-disabled', pageIndex === 0);
    }
    if (nextBtn) {
      nextBtn.disabled = pageIndex >= totalPages - 1;
      nextBtn.classList.toggle('is-disabled', pageIndex >= totalPages - 1);
    }
    document.querySelectorAll('#offices-carousel-dots .offices-carousel-dot').forEach((dot, idx) => {
      const isAct = idx === pageIndex;
      dot.classList.toggle('active', isAct);
      dot.setAttribute('aria-current', isAct ? 'true' : 'false');
    });
    const counter = document.getElementById('offices-carousel-counter');
    if (counter) {
      counter.textContent = `${String(pageIndex + 1).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`;
    }
    return true;
  }

  window.stepOfficeCatalogCarousel = function(delta) {
    const shell = document.getElementById('offices-carousel-shell');
    if (!shell) return;
    const totalPages = Math.max(Number(shell.dataset.totalPages || 1), 1);
    const next = Math.max(0, Math.min(Number(state.officeCatalogPage || 0) + Number(delta || 0), totalPages - 1));
    if (next === state.officeCatalogPage) return;
    state.officeCatalogPage = next;
    if (!syncOfficeCatalogCarouselUI()) renderSpaceDetailView();
  };

  window.goToOfficeCatalogPage = function(index) {
    const shell = document.getElementById('offices-carousel-shell');
    const totalPages = shell ? Math.max(Number(shell.dataset.totalPages || 1), 1) : 1;
    const next = Math.max(0, Math.min(Number(index || 0), totalPages - 1));
    state.officeCatalogPage = next;
    if (!syncOfficeCatalogCarouselUI()) renderSpaceDetailView();
  };

  function renderOfficeCatalog() {
    const rawUnits = getOfficialOfficeUnits(true);
    const pending = state.pendingPlanContext;
    const isMixedPlanFilter = Boolean(pending && (pending.planId === 'escritorio-fijo-oficina-privada' || pending.planId === 'equipo-metrohub-4'));
    const isFlexibleUnit = (u) => Boolean(u && (u.supports_fixed_desk || u.supports_team_4_plan));

    // Siempre priorizar oficinas flexibles (Oficina 10 y 11) al inicio
    const orderedUnits = [...rawUnits].sort((a, b) => {
      const ac = isFlexibleUnit(a);
      const bc = isFlexibleUnit(b);
      return ac === bc ? 0 : (ac ? -1 : 1);
    });

    const activeFilter = ['all', 'exclusive', 'flexible'].includes(state.officeCatalogFilter)
      ? state.officeCatalogFilter
      : 'all';
    const units = orderedUnits.filter(unit => {
      const flexible = isFlexibleUnit(unit);
      if (activeFilter === 'exclusive') return !flexible;
      if (activeFilter === 'flexible') return flexible;
      return true;
    });

    const perPage = getEditorialPerPage();
    const pages = chunkArray(units, perPage);
    const totalPages = Math.max(pages.length, 1);
    const pageIndex = Math.max(0, Math.min(Number(state.officeCatalogPage || 0), totalPages - 1));
    state.officeCatalogPage = pageIndex;
    const hasMultiplePages = totalPages > 1;

    const ivaPct = db.getSettings().iva_alicuota || 16;
    const deskPlan = db.getPlan('escritorio-fijo-oficina-privada');
    const team4Plan = db.getPlan('equipo-metrohub-4');
    const deskPrice = deskPlan && deskPlan.precio != null ? Number(deskPlan.precio) : 200;
    const team4Price = team4Plan && team4Plan.precio != null ? Number(team4Plan.precio) : 780;

    const catalogBenefits = [
      {
        label: 'Acceso L–S',
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>'
      },
      {
        label: 'Huella biométrica',
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11a2 2 0 0 1 2 2c0 2.5-.5 5-1.5 7"/><path d="M8.5 19.5A12 12 0 0 0 10 13a2 2 0 0 1 2-2"/><path d="M6 15a6 6 0 0 1 12 0c0 1.8-.3 3.6-.8 5.2"/><path d="M4.5 11.5a8 8 0 0 1 15 0"/><path d="M7.5 6.8a10 10 0 0 1 9 0"/></svg>'
      },
      {
        label: 'Hasta 50 impresiones',
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="6 9 6 3 18 3 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/></svg>'
      },
      {
        label: 'Hasta 10h de sala',
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
      },
      {
        label: 'Branding incluido',
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.4 4.8 5.3.8-3.85 3.75.9 5.3L12 15.15 7.25 17.65l.9-5.3L4.3 8.6l5.3-.8L12 3z"/></svg>'
      }
    ];

    const planContextBannerHtml = pending && (isMixedPlanFilter || pending.planId === 'oficinas-privadas') ? `
      <div class="plan-context-banner" role="status">
        <span class="plan-context-dot" aria-hidden="true"></span>
        <div>
          <strong>Plan seleccionado: ${htmlEscape(pending.planName)}</strong>
          <span>${isMixedPlanFilter
            ? 'Elige la oficina compatible donde deseas aplicar este plan para ver fotos y disponibilidad.'
            : 'Explora las fotos reales y elige la oficina privada que prefieras para consultar disponibilidad.'}</span>
        </div>
      </div>
    ` : '';

    const renderOfficeItem = (unit) => {
      const unitPrice = Number(unit.monthly_price || 550);
      const isMixed = isFlexibleUnit(unit);
      const maxCap = Math.max(Number(unit.capacidad_max || unit.capacidad_min || 1), 1);
      const isOtherOffice = isMixedPlanFilter && !isMixed;
      const coverPhoto = getOfficePhotoSet(unit)[0] || '';
      const pillLabel = `${unit.nombre} · Hasta ${maxCap} pers.`;
      const priceLineHtml = isMixed
        ? `Desde <strong>$${deskPrice.toLocaleString('en-US')}/escritorio</strong> · Equipo $${team4Price.toLocaleString('en-US')} · Completa $${unitPrice.toLocaleString('en-US')}/mes + IVA`
        : `Uso exclusivo · <strong>$${unitPrice.toLocaleString('en-US')}/mes</strong> + IVA`;
      return `
        <article class="office-editorial-item ${isOtherOffice ? 'is-plan-other' : ''}" role="link" tabindex="0"
          onclick="window.openSpaceDetail('office-detail','${htmlEscape(unit.id)}', { preservePlanContext: true })"
          onkeydown="window.handleCatalogCardKeydown(event)">
          <div class="office-editorial-media">
            ${coverPhoto ? `<img src="${htmlEscape(coverPhoto)}" alt="${htmlEscape(unit.nombre)}" class="office-editorial-img" loading="lazy" />` : ''}
            ${isMixed ? '<span class="office-editorial-flex-tag">Por escritorio o completa</span>' : ''}
            <span class="office-editorial-pill">${htmlEscape(pillLabel)}</span>
          </div>
          <div class="office-editorial-caption">
            <p class="office-editorial-price-line">${priceLineHtml}</p>
            <span class="office-editorial-cta">${isMixed ? 'VER 3 MODALIDADES' : 'VER OFICINA'} <span class="office-editorial-chevron" aria-hidden="true">›</span></span>
          </div>
        </article>
      `;
    };

    const pagesHtml = pages.map(pageUnits => `
      <div class="offices-carousel-page">
        ${pageUnits.map(renderOfficeItem).join('')}
      </div>
    `).join('');

    return `
      <div class="office-catalog-back-row">
        <button type="button" class="office-catalog-back-link" onclick="window.openSpaceDetail('spaces')">${getDetailBackLabel()}</button>
      </div>
      ${planContextBannerHtml}
      <div class="office-catalog-hero">
        <div class="office-catalog-heading">
          <h1 class="office-catalog-title">OFICINAS PRIVADAS</h1>
          <p class="office-catalog-subtitle">Espacios cerrados listos para operar, en alquiler exclusivo o por escritorio fijo.</p>
        </div>
        <a href="#oficinas-deposito" class="office-catalog-jump-link" onclick="window.scrollToOfficeConditions(event)">Condiciones y depósito ↓</a>
      </div>
      <div class="office-catalog-included-bar" aria-label="Incluido con las oficinas">
        <span class="office-catalog-included-label">INCLUIDO CON LAS OFICINAS</span>
        <div class="office-catalog-included-items">
          ${catalogBenefits.map(item => `
            <span class="office-catalog-included-item">
              ${item.icon}
              <span>${htmlEscape(item.label)}</span>
            </span>
          `).join('')}
        </div>
      </div>
      <div class="office-editorial-tabs" role="tablist" aria-label="Filtrar oficinas por modalidad">
        <button type="button" role="tab" aria-selected="${activeFilter === 'all'}"
          class="office-editorial-tab ${activeFilter === 'all' ? 'active' : ''}"
          onclick="window.setOfficeCatalogFilter('all')">Todas</button>
        <button type="button" role="tab" aria-selected="${activeFilter === 'exclusive'}"
          class="office-editorial-tab ${activeFilter === 'exclusive' ? 'active' : ''}"
          onclick="window.setOfficeCatalogFilter('exclusive')">Alquiler exclusivo</button>
        <button type="button" role="tab" aria-selected="${activeFilter === 'flexible'}"
          class="office-editorial-tab ${activeFilter === 'flexible' ? 'active' : ''}"
          onclick="window.setOfficeCatalogFilter('flexible')">Por escritorio fijo</button>
      </div>
      <div class="offices-carousel-shell" id="offices-carousel-shell" data-total-pages="${totalPages}">
        ${hasMultiplePages ? `
          <button type="button" id="offices-carousel-prev" class="offices-carousel-arrow prev ${pageIndex === 0 ? 'is-disabled' : ''}"
            onclick="window.stepOfficeCatalogCarousel(-1)" ${pageIndex === 0 ? 'disabled' : ''} aria-label="Oficinas anteriores">‹</button>
        ` : ''}
        <div class="offices-carousel-viewport" id="offices-carousel-viewport">
          <div class="offices-carousel-track" id="offices-carousel-track" style="transform: translateX(-${pageIndex * 100}%);">
            ${pagesHtml}
          </div>
        </div>
        ${hasMultiplePages ? `
          <button type="button" id="offices-carousel-next" class="offices-carousel-arrow next ${pageIndex >= totalPages - 1 ? 'is-disabled' : ''}"
            onclick="window.stepOfficeCatalogCarousel(1)" ${pageIndex >= totalPages - 1 ? 'disabled' : ''} aria-label="Siguientes oficinas">›</button>
        ` : ''}
      </div>
      ${hasMultiplePages ? `
        <div class="offices-carousel-nav" aria-label="Paginación de oficinas">
          <div class="offices-carousel-dots" id="offices-carousel-dots">
            ${pages.map((_, idx) => `
              <button type="button" class="offices-carousel-dot ${idx === pageIndex ? 'active' : ''}"
                aria-label="Ir a página ${idx + 1}" aria-current="${idx === pageIndex ? 'true' : 'false'}"
                onclick="window.goToOfficeCatalogPage(${idx})"></button>
            `).join('')}
          </div>
          <span class="offices-carousel-counter" id="offices-carousel-counter">${String(pageIndex + 1).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}</span>
        </div>
      ` : ''}
      <aside id="oficinas-deposito" class="office-catalog-deposit-bar" aria-label="Condiciones y depósito reembolsable">
        <div class="office-catalog-conditions-left">
          <svg class="office-catalog-terms-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>
          <span>Aplica depósito en garantía reembolsable equivalente a 1 mes al formalizar · Precios no incluyen IVA (${ivaPct}%).</span>
        </div>
        <a href="#" class="office-catalog-terms-link" onclick="window.openTermsModal(); return false;">Ver términos →</a>
      </aside>
    `;
  }

  window.selectOfficeDetailModality = function(unitId, modality) {
    state.booking.officeModality = ['fixed_desk', 'team_4', 'full'].includes(modality) ? modality : 'full';
    if (state.currentView === 'space-detail' && state.selectedOfficeUnitId === unitId) {
      const prevPhotoIdx = state._activeDetailPhotoIndex || 0;
      renderSpaceDetailView();
      if (prevPhotoIdx > 0) {
        const thumbBtns = document.querySelectorAll('.space-detail-thumbnails button');
        if (thumbBtns[prevPhotoIdx]) thumbBtns[prevPhotoIdx].click();
      }
    }
  };

  function renderOfficeDetail(unit) {
    const plan = db.getPlan('oficinas-privadas');
    const deskPlan = db.getPlan('escritorio-fijo-oficina-privada');
    const team4Plan = db.getPlan('equipo-metrohub-4');
    const capLabel = formatOfficeCapacityRange(unit);
    const descText = getOfficeDynamicDescription(unit);
    const unitPrice = Number(unit.monthly_price || 550);
    const isMixed = Boolean(unit.supports_fixed_desk && unit.supports_team_4_plan);
    const totalDesks = Number(unit.total_desks || 4);

    if (!isMixed) {
      const included = [
        'Acceso Lunes a Sábado (L–S)',
        'Wi-Fi e hidratación ilimitados',
        '50 impresiones al mes',
        '10h de sala/mes (Sala Beijing y Sala Londres)',
        'Acceso con huella biométrica',
        'Branding de la empresa'
      ];
      return `
        <div class="detail-view-header">
          <button type="button" class="btn btn-outline btn-sm" onclick="window.openSpaceDetail('office-catalog', null, { preservePlanContext: true })">← Volver a oficinas</button>
        </div>
        <div class="space-detail-layout">
          ${renderSpaceGallery(getOfficePhotoSet(unit), unit.nombre, { capacity: capLabel, category: 'Oficinas Privadas' })}
          <div class="space-detail-copy">
            <span class="section-tag">OFICINA PRIVADA · ALQUILER COMPLETO</span>
            <h1 class="space-detail-title">${htmlEscape(unit.nombre)}</h1>
            <p class="space-detail-description">${htmlEscape(descText)}</p>
            <div class="space-detail-spec-grid">
              <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('users', 20)}</span><span>Capacidad</span><strong>${htmlEscape(capLabel)}</strong></div>
              <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('table', 20)}</span><span>Modalidad</span><strong>Oficina completa</strong></div>
              <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('chair', 20)}</span><span>Tarifa oficial</span><strong>$${unitPrice.toLocaleString('en-US')}/mes + IVA</strong></div>
            </div>
            <div class="space-detail-section">
              <h2>Beneficios incluidos</h2>
              <div class="space-detail-amenities">${included.map(item => `<span>${getIcon('check', 16)} ${htmlEscape(item)}</span>`).join('')}</div>
              <p class="space-detail-rate-note">*Nuestros precios no incluyen IVA (16%)*</p>
              ${renderDepositDetailNoteHtml()}
            </div>
            <button type="button" class="btn btn-primary btn-lg space-detail-cta" onclick="window.startBookingOffice('${htmlEscape(unit.id)}', 'full')">Consultar disponibilidad →</button>
          </div>
        </div>
      `;
    }

    const deskPrice = deskPlan && deskPlan.precio != null ? Number(deskPlan.precio) : 200;
    const team4Price = team4Plan && team4Plan.precio != null ? Number(team4Plan.precio) : 780;

    const options = [
      {
        key: 'fixed_desk',
        tag: `1 a ${totalDesks} escritorios`,
        title: 'Escritorio Fijo en Oficina Privada',
        priceAmount: `$${deskPrice}`,
        priceSuffix: '/ escritorio / mes + IVA',
        note: 'Alquilas tu escritorio fijo; el espacio puede compartirse con otros miembros.',
        benefits: ['Acceso L–S', 'Wi-Fi e hidratación ilimitados', '30 impresiones/mes', '8h de sala/mes (Beijing/Londres)', 'Huella biométrica'],
        ctaLabel: 'Elegir escritorios'
      },
      {
        key: 'team_4',
        tag: '4 personas',
        title: 'Plan Equipo Metro-Hub – 4 Personas',
        priceAmount: `$${team4Price}`,
        priceSuffix: '/ mes + IVA',
        note: `Reserva los ${totalDesks} escritorios fijos de la oficina a tarifa preferencial.`,
        benefits: [`Los ${totalDesks} escritorios fijos`, 'Acceso 4 personas L–S', '7h de sala/mes (Beijing/Londres)', 'Branding de la marca', 'Prioridad de reservas', 'Wi-Fi, hidratación y biométrico'],
        ctaLabel: 'Elegir Plan Equipo'
      },
      {
        key: 'full',
        tag: 'Uso exclusivo',
        title: 'Oficina Completa',
        priceAmount: `$${unitPrice.toLocaleString('en-US')}`,
        priceSuffix: '/ mes + IVA',
        note: 'Uso exclusivo y libertad total sobre toda la oficina a tu medida.',
        benefits: ['Uso exclusivo y libertad total', 'Acceso L–S', '50 impresiones/mes', '10h de sala/mes (Beijing/Londres)', 'Branding de la empresa', 'Wi-Fi, hidratación y biométrico'],
        ctaLabel: 'Elegir oficina completa'
      }
    ];

    return `
      <div class="detail-view-header">
        <button type="button" class="btn btn-outline btn-sm" onclick="window.openSpaceDetail('office-catalog')">← Volver a oficinas</button>
      </div>
      <div class="space-detail-layout">
        ${renderSpaceGallery(getOfficePhotoSet(unit), unit.nombre, { capacity: capLabel, category: 'Oficinas Privadas' })}
        <div class="space-detail-copy">
          <span class="section-tag">OFICINA PRIVADA · MODALIDAD MIXTA (${totalDesks} ESCRITORIOS)</span>
          <h1 class="space-detail-title">${htmlEscape(unit.nombre)}</h1>
          <p class="space-detail-description">${htmlEscape(descText)}</p>
          <div class="space-detail-spec-grid">
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('users', 20)}</span><span>Capacidad</span><strong>${htmlEscape(capLabel)}</strong></div>
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('table', 20)}</span><span>Escritorios físicos</span><strong>${totalDesks} escritorios</strong></div>
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('chair', 20)}</span><span>Desde</span><strong>$${deskPrice}/escritorio + IVA</strong></div>
          </div>
          <p class="space-detail-rate-note">*Nuestros precios no incluyen IVA (16%)*</p>
        </div>
      </div>

      <section class="office-mixed-options-section">
        <header class="section-header" style="text-align:left; margin-bottom:1.25rem;">
          <span class="section-tag">3 MODALIDADES TRANSPARENTES EN ${htmlEscape(unit.nombre.toUpperCase())}</span>
          <h2 class="section-title" style="font-size:1.35rem;">Elige cómo deseas alquilar ${htmlEscape(unit.nombre)}</h2>
        </header>
        <div class="area-social-plan-grid">
          ${options.map(opt => {
            const isChosenOpt = Boolean(state.pendingPlanContext && state.pendingPlanContext.modality === opt.key);
            return `
              <article class="area-social-plan-card is-clickable-card" role="link" tabindex="0"
                onclick="window.startBookingOffice('${htmlEscape(unit.id)}', '${opt.key}')"
                onkeydown="window.handleCatalogCardKeydown(event)">
                <div class="area-social-plan-head">
                  <h3>${htmlEscape(opt.title)}</h3>
                  <div class="plan-head-badges">
                    ${isChosenOpt ? '<span class="plan-chosen-badge">Plan elegido</span>' : ''}
                    <span class="area-social-plan-tag">${htmlEscape(opt.tag)}</span>
                  </div>
                </div>
                <p class="area-social-plan-price">${htmlEscape(opt.priceAmount)} <span>${htmlEscape(opt.priceSuffix)}</span></p>
                <p class="area-social-plan-desc">${htmlEscape(opt.note)}</p>
                <ul>
                  ${opt.benefits.map(b => `<li>${getIcon('check', 16)} ${htmlEscape(b)}</li>`).join('')}
                </ul>
                <span class="area-social-plan-link">${htmlEscape(opt.ctaLabel)} <span class="modality-arrow" aria-hidden="true">→</span></span>
              </article>
            `;
          }).join('')}
        </div>
        ${renderDepositDetailNoteHtml()}
      </section>
    `;
  }

  function renderFixedDesksDetail() {
    const sharedZone = db.getSpace('espacio-compartido');
    const deskPlan = db.getPlan('espacio-compartido-fijo');
    const team6Plan = db.getPlan('equipo-metrohub-6');
    const ivaPct = db.getSettings().iva_alicuota;
    const photos = sharedZone ? getSpacePhotos(sharedZone) : (OFFICIAL_UNIT_PHOTOS['escritorios-fijos'] || []);
    const totalDesks = getSharedZoneTotalDesks();
    const deskPrice = deskPlan && deskPlan.precio != null ? Number(deskPlan.precio) : 180;
    const team6Price = team6Plan && team6Plan.precio != null ? Number(team6Plan.precio) : 850;
    const benefits = deskPlan && (deskPlan.beneficios || deskPlan.benefits || []).length
      ? (deskPlan.beneficios || deskPlan.benefits)
      : ['Acceso L–S', 'Wi-Fi ilimitado', 'Hidratación ilimitada', '4h de sala/mes (Beijing o Londres)', 'Acceso con huella biométrica'];

    return `
      <div class="detail-view-header">
        <button type="button" class="btn btn-outline btn-sm" onclick="window.openSpaceDetail('spaces')">${getDetailBackLabel()}</button>
      </div>
      <div class="space-detail-layout">
        ${renderSpaceGallery(photos, sharedZone ? sharedZone.nombre : 'Zona Compartida – Escritorios Fijos', { capacity: `${totalDesks} escritorios fijos`, category: 'Zona Compartida' })}
        <div class="space-detail-copy">
          <span class="section-tag">INVENTARIO POR ESCRITORIO</span>
          <h1 class="space-detail-title">${htmlEscape(sharedZone ? sharedZone.nombre : 'Zona Compartida – Escritorios Fijos')}</h1>
          <p class="space-detail-description">${htmlEscape(sharedZone ? sharedZone.descripcion : 'Zona dedicada con escritorios fijos asignados con división y archivador personal.')}</p>
          <div class="space-detail-spec-grid">
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('users', 20)}</span><span>Inventario</span><strong>${totalDesks} ${totalDesks === 1 ? 'escritorio físico' : 'escritorios físicos'}</strong></div>
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('table', 20)}</span><span>Acceso</span><strong>Lunes a Sábado (L–S)</strong></div>
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('chair', 20)}</span><span>Tarifa base</span><strong>$${deskPrice}/escritorio + IVA</strong></div>
          </div>
          <div class="space-detail-section">
            <h2>Incluido en el área</h2>
            <div class="space-detail-amenities">
              ${benefits.map(b => `<span>${getIcon('check', 16)} ${htmlEscape(b)}</span>`).join('')}
            </div>
            <p class="space-detail-rate-note">*Nuestros precios no incluyen IVA (${ivaPct}%)*</p>
          </div>
        </div>
      </div>

      <section class="area-social-plans">
        <header class="section-header">
          <span class="section-tag">ELIGE TU MODALIDAD EN ZONA COMPARTIDA</span>
          <h2 class="section-title">Escritorios Individuales o Plan Equipo</h2>
          <p class="section-subtitle">Disponibilidad en tiempo real basada en los ${totalDesks} escritorios físicos de la zona.</p>
        </header>
        <div class="area-social-plan-grid shared-zone-dual-grid">
          <article class="area-social-plan-card is-clickable-card" role="link" tabindex="0"
            onclick="window.startBookingPlan('espacio-compartido-fijo', 'fixed-desks')"
            onkeydown="window.handleCatalogCardKeydown(event)">
            <div class="area-social-plan-head">
              <h3>Escritorio Fijo – Espacio Compartido</h3>
              <div class="plan-head-badges">
                ${state.pendingPlanContext && state.pendingPlanContext.planId === 'espacio-compartido-fijo' ? '<span class="plan-chosen-badge">Plan elegido</span>' : ''}
                <span class="area-social-plan-tag">1 a ${totalDesks} escritorios</span>
              </div>
            </div>
            <p class="area-social-plan-price">$${deskPrice} <span>/ escritorio / mes + IVA</span></p>
            <ul>
              <li>${getIcon('check', 16)} Acceso L–S con huella biométrica</li>
              <li>${getIcon('check', 16)} Wi-Fi e hidratación ilimitada</li>
              <li>${getIcon('check', 16)} 4h de sala/mes por escritorio (Beijing/Londres)</li>
              <li>${getIcon('check', 16)} Elige de 1 hasta ${totalDesks} escritorios según disponibilidad</li>
            </ul>
            <span class="area-social-plan-link">Elegir cantidad y fechas <span class="modality-arrow" aria-hidden="true">→</span></span>
          </article>

          <article class="area-social-plan-card is-clickable-card" role="link" tabindex="0"
            onclick="window.startBookingPlan('equipo-metrohub-6', 'fixed-desks')"
            onkeydown="window.handleCatalogCardKeydown(event)">
            <div class="area-social-plan-head">
              <h3>Plan Equipo Metro-Hub – Hasta 6 Personas</h3>
              <div class="plan-head-badges">
                ${state.pendingPlanContext && state.pendingPlanContext.planId === 'equipo-metrohub-6' ? '<span class="plan-chosen-badge">Plan elegido</span>' : ''}
                <span class="area-social-plan-tag">Ahorro para equipos</span>
              </div>
            </div>
            <p class="area-social-plan-price">$${team6Price} <span>/ mes + IVA</span></p>
            <ul>
              <li>${getIcon('check', 16)} Escritorios fijos compartidos en la zona (hasta 6)</li>
              <li>${getIcon('check', 16)} Acceso hasta 6 personas L–S con huella biométrica</li>
              <li>${getIcon('check', 16)} 9h de sala/mes (Beijing/Londres) + prioridad de reservas</li>
              <li>${getIcon('check', 16)} Branding de la marca, Wi-Fi e hidratación ilimitada</li>
            </ul>
            <span class="area-social-plan-link">Consultar cupos para tu equipo <span class="modality-arrow" aria-hidden="true">→</span></span>
          </article>
        </div>
        <div class="shared-zone-deposit-wrap">
          ${renderDepositDetailNoteHtml()}
        </div>
      </section>
    `;
  }

  function renderSpaceDetailView() {
    const container = document.getElementById('space-detail-content');
    if (!container) return;
    if (state.spaceDetailType === 'office-catalog') {
      container.innerHTML = renderOfficeCatalog();
      bindCarouselSwipe('offices-carousel-viewport', (delta) => window.stepOfficeCatalogCarousel(delta));
    } else if (state.spaceDetailType === 'fixed-desks') {
      container.innerHTML = renderFixedDesksDetail();
    } else if (state.spaceDetailType === 'office-detail') {
      const unit = db.getPhysicalUnit(state.selectedOfficeUnitId);
      container.innerHTML = unit ? renderOfficeDetail(unit) : renderOfficeCatalog();
    } else {
      const space = db.getSpace(state.selectedDetailSpaceId);
      container.innerHTML = space
        ? `<div class="detail-view-header"><button type="button" class="btn btn-outline btn-sm" onclick="window.openSpaceDetail('spaces')">${getDetailBackLabel()}</button></div>${space.id === 'area-social' ? renderAreaSocialDetail(space) : renderRoomDetail(space)}`
        : `<div class="detail-view-header"><button class="btn btn-outline" onclick="window.openSpaceDetail('spaces')">${getDetailBackLabel()}</button><p>Espacio no encontrado.</p></div>`;
    }
  }

  window.openPlanVisualPreview = function(planId) {
    const plan = db.getPlan(planId);
    if (!plan) return;
    const modality = plan.id === 'equipo-metrohub-4'
      ? 'team_4'
      : (plan.id === 'escritorio-fijo-oficina-privada' ? 'fixed_desk' : 'full');
    state.pendingPlanContext = {
      planId: plan.id,
      planName: plan.nombre,
      modality,
      from: 'home-plans'
    };
    state.detailReturnView = 'home-plans';

    if (AREA_SOCIAL_PLAN_IDS.includes(plan.id)) {
      state.booking.areaSocialTab = 'coworking';
      window.openSpaceDetail('space', 'area-social', { preservePlanContext: true });
      return;
    }
    if (plan.id === 'espacio-compartido-fijo' || plan.id === 'equipo-metrohub-6') {
      window.openSpaceDetail('fixed-desks', null, { preservePlanContext: true });
      return;
    }
    if (plan.id === 'oficinas-privadas' || plan.id === 'escritorio-fijo-oficina-privada' || plan.id === 'equipo-metrohub-4') {
      state.booking.officeModality = modality;
      window.openSpaceDetail('office-catalog', null, { preservePlanContext: true });
      return;
    }
    window.startBookingPlan(plan.id, 'home-plans');
  };

  window.openSpaceDetail = function(type, id = null, opts = {}) {
    if (type === 'spaces') {
      const returnView = state.detailReturnView;
      state.pendingPlanContext = null;
      if (returnView === 'gallery') {
        state.detailReturnView = 'home';
        const savedY = state._gxReturnScrollY;
        navigateTo('gallery');
        if (savedY != null) {
          setTimeout(() => window.scrollTo({ top: savedY, behavior: 'auto' }), 60);
          setTimeout(() => window.scrollTo({ top: savedY, behavior: 'auto' }), 260);
        }
      } else if (returnView === 'home-plans') {
        state.detailReturnView = 'home';
        navigateTo('home', 'section-plans');
      } else {
        navigateTo('home', 'section-spaces');
      }
      return;
    }
    const preserveContext = Boolean(opts && opts.preservePlanContext);
    if (!preserveContext) {
      state.pendingPlanContext = null;
      if (state.currentView === 'gallery') {
        state.detailReturnView = 'gallery';
        state._gxReturnScrollY = window.scrollY;
      } else if (state.currentView !== 'space-detail') {
        state.detailReturnView = 'home';
      }
    }
    if (type === 'office-detail' && state.pendingPlanContext && state.pendingPlanContext.modality) {
      const targetUnit = db.getPhysicalUnit(id);
      if (targetUnit && targetUnit.supports_fixed_desk && targetUnit.supports_team_4_plan) {
        state.booking.officeModality = state.pendingPlanContext.modality;
      } else {
        state.booking.officeModality = 'full';
      }
    }
    if (type === 'office-catalog' && state.currentView !== 'space-detail') {
      state.officeCatalogFilter = 'all';
      state.officeCatalogPage = 0;
    }
    state.spaceDetailType = type;
    state.selectedDetailSpaceId = type === 'space' ? id : null;
    state.selectedOfficeUnitId = type === 'office-detail' ? id : null;
    renderSpaceDetailView();
    navigateTo('space-detail');
    const detailHash = type === 'space' ? `espacio/space/${encodeURIComponent(id)}`
      : type === 'office-detail' ? `espacio/office-detail/${encodeURIComponent(id)}`
        : type === 'fixed-desks' ? 'espacio/fixed-desks'
          : 'espacio/office-catalog';
    window.history.replaceState(null, '', `#${detailHash}`);
  };

  window.selectDetailPhoto = function(photo, button, index = 0) {
    const image = document.getElementById('space-detail-main-image');
    if (image) image.src = photo;
    state._activeDetailPhotoIndex = Number(index) || 0;
    document.querySelectorAll('.space-detail-thumbnails button').forEach(item => item.classList.toggle('active', item === button));
  };

  window.startBookingOffice = function(unitId, modality = 'full') {
    const unit = db.getPhysicalUnit(unitId);
    if (!unit) return;
    const cleanMod = (unit.supports_fixed_desk && unit.supports_team_4_plan && ['fixed_desk', 'team_4', 'full'].includes(modality))
      ? modality
      : 'full';
    const planIdByMod = {
      fixed_desk: 'escritorio-fijo-oficina-privada',
      team_4: 'equipo-metrohub-4',
      full: 'oficinas-privadas'
    };
    const plan = db.getPlan(planIdByMod[cleanMod]) || db.getPlan('oficinas-privadas');
    if (!plan) return;
    const initDate = getInitialDate();
    state.returnTo = { type: 'space-detail', detailType: 'office-detail', spaceId: null, officeId: unit.id };
    state.booking.activeCredit = null;
    state.booking.selectedPlanId = plan.id;
    state.booking.selectedSpaceId = null;
    state.booking.selectedUnitId = unit.id;
    state.booking.officeModality = cleanMod;
    state.booking.desksCount = cleanMod === 'fixed_desk' ? 1 : (Number(unit.total_desks || 0) || 1);
    state.booking.officeDeskSuggestionDismissed = false;
    state.booking.sharedZoneSuggestionDismissed = false;
    state.booking.durationMonths = 1;
    state.booking.bookingMode = 'month';
    state.booking.rentalType = 'month';
    state.booking.isSocialEvent = false;
    state.booking.currentStep = 2;
    state.booking.selectedDate = initDate;
    initializeMonthlyRange(true);
    state.booking.dayPassDates = [];
    state.booking.flexExtraDayPassEnabled = false;
    state.booking.flexExtraDayPassDates = [];
    state.booking.daysMap = {};
    state.booking.lastMonthlyFetchKey = '';
    state.booking.isFetchingMonthlyAvailability = false;
    state.booking.lastDeskFetchKey = '';
    state.booking.isFetchingDeskAvailability = false;
    state.booking.peopleCount = cleanMod === 'team_4' ? 4 : (cleanMod === 'fixed_desk' ? 1 : Math.max(Number(unit.capacidad_min || 1), 1));
    navigateTo('booking');
  };

  function getSpaceRateSummary(spaceId) {
    const rules = db.getPricingRules().filter(rule => rule.activo !== false);
    const format = (rule, label) => {
      if (!rule || rule.requiere_asesor || rule.tarifa_1h == null) return `${label}: A confirmar con asesor`;
      const standard = `$${Number(rule.tarifa_1h).toFixed(0)}/h (1h)`;
      const threshold = rule.horas_umbral && rule.tarifa_desde_umbral != null
        ? `, $${Number(rule.tarifa_desde_umbral).toFixed(0)}/h (desde ${rule.horas_umbral}h)`
        : '';
      const flat = rule.tarifa_plana ? ` · Tarifa plana $${Number(rule.tarifa_plana).toFixed(0)}` : '';
      return `${label}: ${standard}${threshold}${flat}`;
    };
    return {
      weekday: format(rules.find(rule => rule.space_id === spaceId && rule.tipo_dia === 'lun_vie'), 'Lun–Vie'),
      saturday: format(rules.find(rule => rule.space_id === spaceId && rule.tipo_dia === 'sabado'), 'Sábados')
    };
  }

  function getPlanCardScope(plan) {
    const line1 = [plan.espacio, plan.frecuencia].filter(Boolean).join(' · ') || plan.descripcion || '';
    const line2 = [plan.horas_sala, ...(plan.beneficios || []).slice(0, 2)].filter(Boolean).join(' · ');
    return [line1, line2];
  }

  function getPlanShortScopeTag(plan) {
    const tags = {
      daypass: 'Área Social',
      'freelancer-flex': 'Área Social',
      'freelancer-pro': 'Área Social',
      'espacio-compartido-fijo': 'Espacio compartido',
      'escritorio-fijo-oficina-privada': 'Oficina privada',
      'oficinas-privadas': 'Oficina privada',
      'equipo-metrohub-4': 'Plan Equipo · 4 pers.',
      'equipo-metrohub-6': 'Plan Equipo · 6 pers.',
      'equipo-metrohub-6-8': 'Plan Equipo'
    };
    return tags[plan.id] || (plan.tipo === 'por_dia' ? 'Área Social' : 'Membresía');
  }

  window.stepPlansCarousel = function(delta) {
    stepInfiniteCarousel('plans', delta);
  };

  window.goToPlansCarouselPage = function(pageIndex) {
    goToInfiniteCarouselPage('plans', pageIndex);
  };

  function renderPlansCatalog(filter = state.homePlanFilter || 'all', preservePage = false) {
    const container = document.getElementById('plans-cards-grid');
    if (!container) return;

    const filterChanged = filter !== state.homePlanFilter;
    state.homePlanFilter = filter;
    const plans = getPlansForFilter(filter);
    const perPage = getPlansPerPage();
    const pages = chunkArray(plans, perPage);

    const pageHtmlList = pages.map(pagePlans => `
      <div class="carousel-page carousel-page-plans" data-page-count="${pagePlans.length}">
        ${pagePlans.map(plan => {
          const isRecommended = plan.id === 'espacio-compartido-fijo';
          const isNew = plan.id === 'escritorio-fijo-oficina-privada';
          const hasDesdePrefix = plan.id === 'oficinas-privadas' || plan.precio_prefijo === 'Desde';
          const price = plan.precio == null
            ? 'Consultar con un asesor'
            : `${hasDesdePrefix ? '<span class="plan-price-period">Desde </span>' : ''}$${Number(plan.precio).toFixed(0)} <span class="plan-price-period">/ ${plan.tipo === 'por_dia' ? 'día' : 'mes'}</span>`;
          const benefits = (plan.beneficios || plan.benefits || []).slice(0, 6);
          const scopeTag = getPlanShortScopeTag(plan);

          return `
            <article class="plan-card landing-plan-card" data-plan-id="${htmlEscape(plan.id)}"
              role="link" tabindex="0">
              <header class="plan-card-header">
                <div class="selectable-card-title-row">
                  <h3 class="plan-name">${htmlEscape(plan.nombre)}</h3>
                  ${isRecommended ? '<span class="plan-inline-badge">Más elegido</span>' : (isNew ? '<span class="plan-inline-badge">Nuevo</span>' : '')}
                </div>
              </header>
              <div class="plan-price-block">${price}</div>
              <p class="plan-vat-note">*Nuestros precios no incluyen IVA (16%)*</p>
              <ul class="plan-benefits-list">
                ${benefits.map(benefit => `<li>${getIcon('check', 16)} <span>${htmlEscape(benefit)}</span></li>`).join('')}
              </ul>
              <div class="plan-card-footer-clean">
                <span class="plan-card-scope-tag">${htmlEscape(scopeTag)}</span>
                <span class="plan-card-action-link">Ver disponibilidad <span class="action-arrow" aria-hidden="true">→</span></span>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `);

    mountInfiniteCarousel('plans', pageHtmlList, preservePage && !filterChanged);
  }

  window.contactPlan = function(planId) {
    const plan = db.getPlan(planId);
    if (!plan) throw new Error(`No se encontró el plan ${planId}.`);
    const message = `Hola METRO-HUB, me interesa reservar el plan ${plan.nombre}. ¿Podrían confirmarme disponibilidad y próximos pasos?`;
    window.open(`https://wa.me/584242838757?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  window.startBookingPlan = function(planId, source = 'home-plans', opts = {}) {
    const plan = db.getPlan(planId);
    if (!plan) throw new Error(`No se encontró el plan ${planId}.`);
    const initDate = getInitialDate();
    if (source === 'area-social') {
      state.returnTo = { type: 'space-detail', detailType: 'space', spaceId: 'area-social', officeId: null };
    } else if (source === 'fixed-desks') {
      state.returnTo = { type: 'space-detail', detailType: 'fixed-desks', spaceId: null, officeId: null };
    } else if (source === 'office-catalog') {
      state.returnTo = { type: 'space-detail', detailType: 'office-catalog', spaceId: null, officeId: null };
    } else {
      state.returnTo = { type: 'home-plans', detailType: null, spaceId: null, officeId: null };
    }
    state.booking.activeCredit = null;
    state.booking.selectedPlanId = plan.id;
    state.booking.selectedSpaceId = null;

    if (opts && opts.unitId) {
      state.booking.selectedUnitId = opts.unitId;
    } else if (plan.id === 'escritorio-fijo-oficina-privada' || plan.id === 'equipo-metrohub-4') {
      const mixedOffices = getOfficialOfficeUnits(true).filter(u => u.supports_fixed_desk && u.supports_team_4_plan);
      state.booking.selectedUnitId = mixedOffices[0] ? mixedOffices[0].id : 'oficina-privada-3';
    } else if (plan.id === 'oficinas-privadas') {
      const offices = getOfficialOfficeUnits(true);
      state.booking.selectedUnitId = offices[0] ? offices[0].id : null;
    } else {
      state.booking.selectedUnitId = null;
    }

    state.booking.officeModality = plan.id === 'escritorio-fijo-oficina-privada'
      ? 'fixed_desk'
      : (plan.id === 'equipo-metrohub-4' ? 'team_4' : 'full');
    state.booking.desksCount = plan.id === 'equipo-metrohub-6'
      ? Math.min(6, getSharedZoneTotalDesks())
      : (plan.id === 'equipo-metrohub-4' ? 4 : 1);
    state.booking.sharedZoneSuggestionDismissed = false;
    state.booking.officeDeskSuggestionDismissed = false;
    state.booking.durationMonths = 1;
    state.booking.bookingMode = plan.tipo === 'por_dia' ? 'day' : 'month';
    state.booking.rentalType = plan.tipo === 'por_dia' ? 'day' : 'month';
    state.booking.isSocialEvent = false;
    state.booking.currentStep = 2;
    state.booking.selectedDate = initDate;
    initializeMonthlyRange(true);
    state.booking.dayPassDates = plan.tipo === 'por_dia' ? [initDate] : [];
    state.booking.dayPassCalendarMonth = initDate.slice(0, 7);
    state.booking.dayPassComparisonDismissed = false;
    state.booking.flexExtraDayPassEnabled = false;
    state.booking.flexExtraDayPassDates = [];
    state.booking.flexExtraCalendarMonth = addMonthsToMonthKey(state.booking.monthlyRangeEndMonth, 1);
    state.booking.extraRoom = { enabled: false, spaceId: 'beijing', selectedDate: initDate, calendarMonth: initDate.slice(0, 7), calendarOpen: false, daysMap: {}, peopleCount: 2 };
    state.booking.lastExtraRoomFetchKey = '';
    state.booking.isFetchingExtraRoom = false;
    state.booking.daysMap = {};
    state.booking.lastMonthlyFetchKey = '';
    state.booking.isFetchingMonthlyAvailability = false;
    state.booking.lastDeskFetchKey = '';
    state.booking.isFetchingDeskAvailability = false;
    state.booking.lastSocialFetchKey = '';
    state.booking.isFetchingSocialStatus = false;
    const initPeopleBounds = db.getPlanPeopleBounds(plan.id, state.booking.selectedUnitId, state.booking.desksCount);
    state.booking.peopleCount = initPeopleBounds.defaultVal || initPeopleBounds.min;
    navigateTo('booking');
  };

  window.startBookingAreaSocialEvent = function() {
    const initDate = getInitialDate();
    state.returnTo = { type: 'space-detail', detailType: 'space', spaceId: 'area-social', officeId: null };
    state.booking.activeCredit = null;
    state.booking.bookingMode = 'hourly';
    state.booking.rentalType = 'hour';
    state.booking.isSocialEvent = true;
    state.booking.selectedPlanId = null;
    state.booking.selectedUnitId = null;
    state.booking.selectedSpaceId = 'area-social';
    state.booking.selectedDate = initDate;
    state.booking.roomCalendarMonth = initDate.slice(0, 7);
    state.booking.daysMap = {};
    state.booking.lastRoomFetchKey = '';
    state.booking.isFetchingRoomAvailability = false;
    state.booking.peopleCount = 15;
    state.booking.currentStep = 2;
    navigateTo('booking');
  };

  window.startBookingRoom = function(spaceId) {
    if (spaceId === 'area-social') {
      window.startBookingAreaSocialEvent();
      return;
    }
    const initDate = getInitialDate();
    state.returnTo = { type: 'space-detail', detailType: 'space', spaceId, officeId: null };
    state.booking.activeCredit = null;
    state.booking.bookingMode = 'hourly';
    state.booking.rentalType = 'hour';
    state.booking.isSocialEvent = false;
    state.booking.selectedPlanId = null;
    state.booking.selectedUnitId = null;
    state.booking.selectedSpaceId = spaceId;
    state.booking.selectedDate = initDate;
    state.booking.roomCalendarMonth = initDate.slice(0, 7);
    state.booking.daysMap = {};
    state.booking.lastRoomFetchKey = '';
    state.booking.isFetchingRoomAvailability = false;
    const sp = db.getSpace(spaceId);
    if (sp) {
      const maxCap = sp.capacidad_max || sp.cap_maxima || 1;
      if (spaceId === 'gran-salon') {
        if (!state.booking.metropolisTier) state.booking.metropolisTier = 'hasta_25';
        const tier = db.getMetropolisTier(state.booking.metropolisTier);
        if (tier.id === 'hasta_25') state.booking.peopleCount = Math.min(Math.max(state.booking.peopleCount || 15, 1), 25);
        else if (tier.id === 'hasta_30') state.booking.peopleCount = Math.min(Math.max(state.booking.peopleCount || 30, 26), 30);
        else state.booking.peopleCount = Math.min(Math.max(state.booking.peopleCount || 50, 31), maxCap);
      } else {
        state.booking.peopleCount = Math.min(state.booking.peopleCount || 2, maxCap);
      }
    }
    state.booking.currentStep = 2;
    navigateTo('booking');
  };

  window.startBookingWithCredits = function(creditId) {
    const lookup = state.reservationsLookup.result;
    let credits = (lookup && lookup.credits) || [];
    if (!credits.length && state.session) {
      credits = db.getCreditsByEmail(state.session.user.email);
    }
    const credit = credits.find(c => c.id === creditId) || credits[0];
    if (!credit) return;

    const eligibleIds = Array.isArray(credit.eligible_space_ids) && credit.eligible_space_ids.length
      ? credit.eligible_space_ids
      : db.getEligibleCreditSpaceIds();
    const eligibleSpaces = db.getSpaces(true).filter(s => eligibleIds.includes(s.id));
    const initDate = getInitialDate();

    state.returnTo = { type: 'home-spaces', detailType: null, spaceId: null, officeId: null };
    state.booking.activeCredit = { ...credit, eligible_space_ids: eligibleIds };
    state.booking.rentalType = 'hour';
    state.booking.selectedPlanId = null;
    state.booking.selectedUnitId = null;
    state.booking.selectedSpaceId = eligibleSpaces[0] ? eligibleSpaces[0].id : null;
    state.booking.selectedDate = initDate;
    state.booking.roomCalendarMonth = initDate.slice(0, 7);
    state.booking.daysMap = {};
    state.booking.peopleCount = 2;
    state.booking.customer.email = credit.client_email || state.booking.customer.email;
    state.booking.currentStep = 2;
    navigateTo('booking');
  };

  window.getBackFromAvailabilityLabel = function() {
    const ret = state.returnTo || { type: 'home-spaces' };
    if (ret.type === 'space-detail') return '← Volver al detalle del espacio';
    if (ret.type === 'home-plans') return '← Volver a Planes y Membresías';
    return '← Volver a Nuestros Espacios';
  };

  window.goBackFromAvailability = function() {
    const ret = state.returnTo || { type: 'home-spaces' };
    if (ret.type === 'space-detail') {
      if (ret.detailType === 'office-detail' && ret.officeId) {
        window.openSpaceDetail('office-detail', ret.officeId);
        return;
      }
      if (ret.detailType === 'fixed-desks') {
        window.openSpaceDetail('fixed-desks');
        return;
      }
      if (ret.detailType === 'office-catalog') {
        window.openSpaceDetail('office-catalog');
        return;
      }
      if (ret.detailType === 'space' && ret.spaceId) {
        window.openSpaceDetail('space', ret.spaceId);
        return;
      }
    }
    if (ret.type === 'home-plans') {
      navigateTo('home', 'section-plans');
      return;
    }
    navigateTo('home', 'section-spaces');
  };

  window.handleBookingHeaderBack = function() {
    const step = state.booking.currentStep;
    if (step <= 2) {
      window.goBackFromAvailability();
    } else if (step === 3) {
      window.goToStep(2);
    } else if (step === 4) {
      window.goToStep(3);
    } else {
      navigateTo('home');
    }
  };

  window.cancelCreditBookingMode = function() {
    state.booking.activeCredit = null;
    renderBookingFlow();
  };

  window.clearSelectedHours = function() {
    state.booking.daysMap = {};
    renderBookingFlow();
  };

  // --- MOTOR DE RESERVA (STEPPER DE 5 PASOS) ---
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
    const displayStep = Math.max(1, Math.min(4, step - 1));
    document.querySelectorAll('.stepper-item').forEach((item, index) => {
      const idx = index + 1;
      item.classList.remove('active', 'completed');
      if (idx === displayStep) item.classList.add('active');
      else if (idx < displayStep) item.classList.add('completed');
    });

    const stepTitles = ['Disponibilidad', 'Cotización', 'Tus Datos', 'Confirmación'];
    const mobileStepNum = document.getElementById('stepper-mobile-step-num');
    const mobileStepTitle = document.getElementById('stepper-mobile-step-title');
    const mobileProgress = document.getElementById('stepper-mobile-progress-fill');
    if (mobileStepNum) mobileStepNum.textContent = `Paso ${displayStep} de 4`;
    if (mobileStepTitle) mobileStepTitle.textContent = stepTitles[displayStep - 1];
    if (mobileProgress) mobileProgress.style.width = `${(displayStep / 4) * 100}%`;

    const backBtn = document.getElementById('btn-booking-header-back');
    if (backBtn) {
      if (step <= 2) backBtn.textContent = window.getBackFromAvailabilityLabel();
      else if (step === 3) backBtn.textContent = '← Volver a Disponibilidad';
      else if (step === 4) backBtn.textContent = '← Volver a Cotización';
      else backBtn.textContent = '← Volver al inicio';
    }

    const changeSpaceBtn = document.getElementById('btn-booking-change-space');
    if (changeSpaceBtn) {
      changeSpaceBtn.style.display = step === 2 ? '' : 'none';
    }

    const mobileBar = document.getElementById('booking-mobile-bottom-bar');
    if (mobileBar) {
      mobileBar.style.display = step === 2 ? '' : 'none';
    }
  }

  function getSpaceAnchorPrice(space) {
    if (space.id === 'gran-salon' || space.tipo === 'conferencia') {
      const baseTier = db.getMetropolisTier('hasta_25');
      const minMetro = baseTier && baseTier.lun_vie && baseTier.lun_vie.tarifa_desde_umbral != null
        ? baseTier.lun_vie.tarifa_desde_umbral
        : 34;
      return `Desde $${Number(minMetro).toFixed(0)}/h`;
    }
    const rules = db.getPricingRules().filter(r => r.space_id === space.id);
    const weekday = rules.find(r => r.tipo_dia === 'lun_vie');
    if (!weekday || weekday.requiere_asesor || weekday.tarifa_1h == null) return 'Cotización personalizada';
    const minRate = weekday.tarifa_desde_umbral != null ? weekday.tarifa_desde_umbral : weekday.tarifa_1h;
    return `Desde $${Number(minRate).toFixed(0)}/h`;
  }

  // --- PASO 1: SELECCIÓN COMPACTA Y SEPARACIÓN DE MODALIDADES ---
  function renderStep1(container) {
    const credit = state.booking.activeCredit;
    const allSpaces = db.getSpaces(true);
    const allPlans = db.getPlans(true);

    const creditAvailable = credit ? Math.max((credit.hours_total || 0) - (credit.hours_used || 0), 0) : 0;
    const creditBanner = credit ? `
      <div class="credit-booking-banner">
        <div>
          <strong>🎟️ Usando tu Bolsa de Horas de Sala (${creditAvailable} de ${credit.hours_total} h disponibles)</strong><br>
          <span>Las horas cubiertas por tu membresía se descuentan a $0.00. Selecciona una sala de reuniones elegible:</span>
        </div>
        <button type="button" class="btn btn-outline btn-sm" onclick="window.cancelCreditBookingMode()">Reserva regular sin bolsa</button>
      </div>
    ` : '';

    const visibleSpaces = credit
      ? allSpaces.filter(s => OFFICIAL_SPACE_IDS.includes(s.id) && (credit.eligible_space_ids || []).includes(s.id))
      : allSpaces.filter(s => OFFICIAL_SPACE_IDS.includes(s.id));

    const spaceCardsHtml = visibleSpaces.map(s => {
      const isSelected = !state.booking.selectedPlanId && s.id === state.booking.selectedSpaceId;
      const capText = formatSpaceCapacity(s);
      const equipText = formatEquipmentLine(s);
      const anchorPrice = credit ? '$0.00 con tu bolsa' : getSpaceAnchorPrice(s);
      const displayTitle = s.id === 'area-social' ? `${s.nombre} (Eventos por hora)` : s.nombre;

      return `
        <div class="picker-card ${isSelected ? 'is-selected' : ''}" role="radio" aria-checked="${isSelected}" tabindex="0"
          onclick="window.selectRoomStep1('${htmlEscape(s.id)}')" onkeydown="window.handleCatalogCardKeydown(event)">
          <div class="picker-card-header-row">
            <h3 class="picker-card-title">${htmlEscape(displayTitle)}</h3>
            <span class="selection-radio" aria-hidden="true"></span>
          </div>
          ${capText ? `<div class="picker-card-cap-row">${capText}</div>` : ''}
          <p class="picker-card-desc-clamp">${htmlEscape(s.descripcion)}</p>
          <div class="picker-card-equip-line">${htmlEscape(equipText)}</div>
          <div class="picker-card-footer">
            <span class="picker-card-anchor-price">${htmlEscape(anchorPrice)}</span>
            <span class="picker-card-anchor-note">+ IVA 16%</span>
          </div>
        </div>
      `;
    }).join('');

    const dayPassPlan = allPlans.find(p => p.id === 'daypass');
    const dayPassSelected = dayPassPlan && state.booking.selectedPlanId === dayPassPlan.id;
    const dayPassCardHtml = (!credit && dayPassPlan) ? `
      <div class="picker-card ${dayPassSelected ? 'is-selected' : ''}" role="radio" aria-checked="${dayPassSelected}" tabindex="0"
        onclick="window.selectPlanStep1('${htmlEscape(dayPassPlan.id)}')" onkeydown="window.handleCatalogCardKeydown(event)">
        <div class="picker-card-header-row">
          <h3 class="picker-card-title">${htmlEscape(dayPassPlan.nombre)}</h3>
          <span class="selection-radio" aria-hidden="true"></span>
        </div>
        <div class="picker-card-cap-row">Área Social · Puestos flexibles por día</div>
        <p class="picker-card-desc-clamp">Acceso puntual por 1 o más días sueltos en Área Social. No incluye horas de sala.</p>
        <div class="picker-card-equip-line">Wi-Fi · Café/hidratación · Cabina telefónica</div>
        <div class="picker-card-footer">
          <span class="picker-card-anchor-price">$${Number(dayPassPlan.precio).toFixed(0)}/día</span>
          <span class="picker-card-anchor-note">+ IVA 16%</span>
        </div>
      </div>
    ` : '';

    const monthlyPlans = credit ? [] : allPlans.filter(p => p.tipo === 'mensual');
    const monthlyCardsHtml = monthlyPlans.map(plan => {
      const isSelected = plan.id === state.booking.selectedPlanId;
      const scope = getPlanCardScope(plan);
      const isRecommended = plan.id === 'espacio-compartido-fijo';

      return `
        <div class="picker-card ${isSelected ? 'is-selected' : ''}" role="radio" aria-checked="${isSelected}" tabindex="0"
          onclick="window.selectPlanStep1('${htmlEscape(plan.id)}')" onkeydown="window.handleCatalogCardKeydown(event)">
          <div class="picker-card-header-row">
            <h3 class="picker-card-title">${htmlEscape(plan.nombre)}</h3>
            ${isRecommended ? '<span class="plan-inline-badge">Recomendado</span>' : ''}
            <span class="selection-radio" aria-hidden="true"></span>
          </div>
          <div class="picker-card-cap-row">${htmlEscape(plan.frecuencia)}</div>
          <p class="picker-card-desc-clamp">${htmlEscape(scope[0])}</p>
          <div class="picker-card-equip-line">${htmlEscape(plan.horas_sala)}</div>
          <div class="picker-card-footer">
            <span class="picker-card-anchor-price">$${Number(plan.precio).toFixed(0)}/mes</span>
            <span class="picker-card-anchor-note">+ IVA 16%</span>
          </div>
        </div>
      `;
    }).join('');

    const hasSelection = Boolean(state.booking.selectedSpaceId || state.booking.selectedPlanId);

    container.innerHTML = `
      <div class="booking-main-card">
        <div class="brand-bar-left" style="margin-bottom: 1.25rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; text-transform: uppercase;">
            Paso 1: Selecciona el espacio a reservar
          </h2>
          <p style="font-size: 0.875rem; color: var(--color-neutral-muted);">
            Elige alquiler puntual (por día o por horas) o una membresía mensual con horas de sala abonadas.
          </p>
        </div>

        ${creditBanner}

        <div class="booking-modality-section" style="margin-top: 0;">
          <div class="booking-modality-header">
            <h3 class="booking-modality-title">${credit ? 'Salas de Reuniones Elegibles' : 'Modalidad A: Alquiler Puntual (Day Pass y Salas / Eventos por Hora)'}</h3>
            <span class="booking-modality-sub">${credit ? 'Canjea tus horas abonadas a $0.00' : 'Tarifas completas y calendario en el Paso 2'}</span>
          </div>
          <div class="plan-picker-grid" role="radiogroup" aria-label="Alquiler puntual">
            ${dayPassCardHtml}
            ${spaceCardsHtml}
          </div>
        </div>

        ${!credit ? `
          <div class="booking-modality-section">
            <div class="booking-modality-header">
              <h3 class="booking-modality-title">Modalidad B: Membresías Mensuales (Lunes a Sábado)</h3>
              <span class="booking-modality-sub">Incluyen bolsa mensual de horas de sala abonadas a tu cuenta</span>
            </div>
            <div class="plan-picker-grid" role="radiogroup" aria-label="Membresías mensuales">
              ${monthlyCardsHtml}
            </div>
          </div>
        ` : ''}

        <div style="margin-top: 2rem; display: flex; justify-content: flex-end;">
          <button class="btn btn-primary btn-lg" onclick="window.advanceStep()" ${hasSelection ? '' : 'disabled'}>
            ${hasSelection ? `Continuar a disponibilidad ${getIcon('arrow-right', 18)}` : 'Selecciona un espacio o plan para continuar'}
          </button>
        </div>
      </div>
    `;
  }

  window.selectRoomStep1 = function(spaceId) {
    state.booking.selectedPlanId = null;
    state.booking.selectedUnitId = null;
    state.booking.selectedSpaceId = spaceId;
    state.booking.bookingMode = 'hourly';
    state.booking.rentalType = 'hour';
    state.booking.isSocialEvent = (spaceId === 'area-social');
    state.booking.dayPassComparisonDismissed = false;
    const sp = db.getSpace(spaceId);
    if (sp) {
      state.booking.peopleCount = Math.min(Math.max(state.booking.peopleCount || (spaceId === 'area-social' ? 15 : 2), 1), sp.capacidad_max || sp.cap_maxima);
    }
    renderBookingFlow();
  };

  window.changeDayPassToFreelancerFlex = function(primaryMonthKey) {
    const flexPlan = db.getPlan('freelancer-flex');
    if (!flexPlan) return;

    const currentDates = (state.booking.dayPassDates || []).slice().sort();
    const countsByMonth = currentDates.reduce((acc, dateKey) => {
      const mk = dateKey.slice(0, 7);
      acc[mk] = (acc[mk] || 0) + 1;
      return acc;
    }, {});

    const qualifyingMonths = Object.entries(countsByMonth)
      .filter(([, count]) => count >= 11)
      .map(([mk]) => mk)
      .sort();

    const startMonth = primaryMonthKey || qualifyingMonths[0] || monthKeyFromDate(getCaracasDate());
    let endMonth = startMonth;
    // Incluir meses consecutivos que también superen 10 días
    let probe = addMonthsToMonthKey(startMonth, 1);
    while (qualifyingMonths.includes(probe)) {
      endMonth = probe;
      probe = addMonthsToMonthKey(probe, 1);
    }

    // Conservar los días sueltos de otros meses fuera del rango de Freelancer Flex
    const preservedExtraDates = currentDates.filter(d => {
      const mk = d.slice(0, 7);
      return mk < startMonth || mk > endMonth;
    });

    state.booking.selectedPlanId = flexPlan.id;
    state.booking.selectedSpaceId = null;
    state.booking.selectedUnitId = null;
    state.booking.rentalType = 'month';
    state.booking.monthlyRangeStartMonth = startMonth;
    state.booking.monthlyRangeEndMonth = endMonth;
    const firstDateInStartMonth = currentDates.find(d => d.slice(0, 7) === startMonth);
    const validStartDays = getMonthlyStartDayOptions(startMonth);
    const preferredStartDay = firstDateInStartMonth ? Number(firstDateInStartMonth.slice(-2)) : (validStartDays[0] || 1);
    state.booking.monthlyStartDay = validStartDays.includes(preferredStartDay) ? preferredStartDay : (validStartDays[0] || 1);
    initializeMonthlyRange(false);

    state.booking.dayPassDates = [];
    state.booking.dayPassComparisonDismissed = false;
    state.booking.flexExtraDayPassDates = preservedExtraDates;
    state.booking.flexExtraDayPassEnabled = preservedExtraDates.length > 0;
    state.booking.flexExtraCalendarMonth = preservedExtraDates.length
      ? preservedExtraDates[0].slice(0, 7)
      : addMonthsToMonthKey(endMonth, 1);

    renderBookingFlow();
  };

  window.dismissDayPassComparison = function() {
    state.booking.dayPassComparisonDismissed = true;
    renderBookingFlow();
  };

  window.selectPlanStep1 = function(planId) {
    const plan = db.getPlan(planId);
    if (!plan) throw new Error(`No se encontró el plan ${planId}.`);
    const initDate = state.booking.selectedDate || getInitialDate();
    state.booking.selectedPlanId = planId;
    state.booking.selectedSpaceId = null;
    state.booking.isSocialEvent = false;
    if (plan.id === 'escritorio-fijo-oficina-privada' || plan.id === 'equipo-metrohub-4') {
      const mixedOffices = getOfficialOfficeUnits(true).filter(u => u.supports_fixed_desk && u.supports_team_4_plan);
      state.booking.selectedUnitId = mixedOffices[0] ? mixedOffices[0].id : 'oficina-privada-3';
    } else if (plan.id === 'oficinas-privadas') {
      const offices = getOfficialOfficeUnits(true);
      state.booking.selectedUnitId = offices[0] ? offices[0].id : null;
    } else {
      state.booking.selectedUnitId = null;
    }
    state.booking.officeModality = plan.id === 'escritorio-fijo-oficina-privada'
      ? 'fixed_desk'
      : (plan.id === 'equipo-metrohub-4' ? 'team_4' : 'full');
    state.booking.desksCount = plan.id === 'equipo-metrohub-6'
      ? Math.min(6, getSharedZoneTotalDesks())
      : (plan.id === 'equipo-metrohub-4' ? 4 : 1);
    state.booking.durationMonths = 1;
    state.booking.bookingMode = plan.tipo === 'por_dia' ? 'day' : 'month';
    state.booking.rentalType = plan.tipo === 'por_dia' ? 'day' : 'month';
    if (plan.tipo === 'mensual') initializeMonthlyRange(true);
    if (plan.tipo === 'por_dia' && !state.booking.dayPassDates.length) {
      state.booking.dayPassDates = [initDate];
    }
    if (plan.tipo === 'por_dia') {
      state.booking.dayPassCalendarMonth = initDate.slice(0, 7);
      state.booking.dayPassComparisonDismissed = false;
    }
    const step1Bounds = db.getPlanPeopleBounds(planId, state.booking.selectedUnitId, state.booking.desksCount);
    state.booking.peopleCount = step1Bounds.defaultVal || step1Bounds.min;
    state.booking.lastMonthlyFetchKey = '';
    state.booking.isFetchingMonthlyAvailability = false;
    state.booking.lastDeskFetchKey = '';
    state.booking.isFetchingDeskAvailability = false;
    renderBookingFlow();
  };

  // --- PASO 2: DISPONIBILIDAD (ÚNICO BOTÓN "Continuar a cotización →" EN PANEL DERECHO / MÓVIL) ---
  function renderStep2(container) {
    if (state.booking.selectedPlanId) {
      renderPlanStep2(container);
      return;
    }
    const spaceId = state.booking.selectedSpaceId;
    const space = db.getSpace(spaceId) || db.getSpaces(true)[0];
    state.booking.selectedSpaceId = space.id;

    if (state.booking.selectedDate < getCaracasDate()) state.booking.selectedDate = getInitialDate();
    if (state.booking.selectedDate > addOneYear(getCaracasDate())) state.booking.selectedDate = addOneYear(getCaracasDate());
    if (!db.isBusinessDayOpen(state.booking.selectedDate)) {
      state.booking.selectedDate = getNextOpenDate(state.booking.selectedDate);
    }
    const selectedDate = state.booking.selectedDate;
    const currentDateHours = state.booking.daysMap[selectedDate] || [];

    const maxCapacity = space.capacidad_max || space.cap_maxima;
    const tableCapacity = space.capacidad_mesa || space.cap_mesa;
    const chairCapacity = space.capacidad_sillas || space.cap_sillas;
    let capPills = `<span class="cap-badge-chip">${getIcon('users', 14)} Máx. ${htmlEscape(maxCapacity)} pers.</span>`;
    if (tableCapacity) capPills += `<span class="cap-badge-chip">${getIcon('table', 13)} Mesa: ${htmlEscape(tableCapacity)}</span>`;
    if (chairCapacity) capPills += `<span class="cap-badge-chip">${getIcon('chair', 13)} Sillas: ${htmlEscape(chairCapacity)}</span>`;

    const includesShort = (space.equipamiento || space.incluye || []).map(i => `<span>• ${htmlEscape(i)}</span>`).join(' ');

    const credit = state.booking.activeCredit;
    const creditAvailable = credit ? Math.max((credit.hours_total || 0) - (credit.hours_used || 0), 0) : 0;

    const bannerTitle = space.id === 'area-social' ? `${space.nombre} · Eventos Privados` : space.nombre;

    const bannerHtml = `
      <div class="room-summary-banner">
        <img src="${htmlEscape(getSpacePhotos(space)[0])}" alt="${htmlEscape(bannerTitle)}" class="room-summary-thumb" />
        <div class="room-summary-info">
          <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            <h3 class="room-summary-title">${htmlEscape(bannerTitle)}</h3>
            <span class="room-summary-rate-pill">${htmlEscape(getRoomRatePillText(space.id))}</span>
          </div>
          <div class="room-summary-caps">${capPills}</div>
          <div class="room-summary-includes">${includesShort}</div>
        </div>
        <button class="btn-change-room" onclick="window.openRoomSwitcherModal()">
          🔄 Cambiar sala
        </button>
      </div>
    `;

    const roomCalendarHtml = renderRoomMonthlyCalendar(selectedDate);
    const hoursGridHtml = renderHourBlocks(space.id, selectedDate, currentDateHours);
    const selectionPanelHtml = renderSelectionSidebar(space, selectedDate);
    const activeDayHoursCount = currentDateHours.length;

    container.innerHTML = `
      <div class="booking-main-card">
        <div class="brand-bar-left" style="margin-bottom: 1.25rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; text-transform: uppercase;">
            Paso 1: Disponibilidad de ${htmlEscape(bannerTitle)}
          </h2>
          <p style="font-size: 0.875rem; color: var(--color-neutral-muted);">
            ${htmlEscape(getBusinessHoursSummary())}
          </p>
        </div>

        ${credit ? `
          <div class="credit-booking-banner">
            <strong>🎟️ Canjeando Bolsa de Horas: ${creditAvailable} de ${credit.hours_total} h disponibles ($0.00 por hora cubierta; excedentes a tarifa regular).</strong>
          </div>
        ` : ''}

        ${bannerHtml}

        <div class="availability-grid-layout">
          <div class="availability-main-col">
            ${space.id === 'gran-salon' ? renderMetropolisTierSelector('booking') : ''}
            ${roomCalendarHtml}

            <div class="room-active-day-heading">
              <strong>Horarios para el ${htmlEscape(formatDateLong(selectedDate))}</strong>
              <span>${activeDayHoursCount ? `${activeDayHoursCount} ${activeDayHoursCount === 1 ? 'hora seleccionada' : 'horas seleccionadas'}` : 'Elige bloques de 1 hora'}</span>
            </div>

            ${hoursGridHtml}

            <div class="availability-clear-row">
              <button type="button" class="btn btn-outline btn-sm" onclick="window.clearSelectedHours()" ${Object.values(state.booking.daysMap).some(hours => hours && hours.length) ? '' : 'disabled'}>
                Deseleccionar todo
              </button>
            </div>

            <div style="font-size: 0.8rem; color: var(--color-neutral-muted); margin-top: 0.5rem;">
              💡 <em>Puedes seleccionar otros días en el calendario mensual superior para incluir múltiples fechas en tu misma solicitud.</em>
            </div>
          </div>

          <aside class="selection-sidebar-panel" id="selection-sidebar-panel">
            ${selectionPanelHtml}
          </aside>
        </div>

        <div class="booking-bottom-back-row">
          <button type="button" class="btn btn-outline" onclick="window.goBackFromAvailability()">
            ${htmlEscape(window.getBackFromAvailabilityLabel())}
          </button>
        </div>
      </div>
    `;

    renderMobileBottomBar(space);
    ensureRoomSlotsLoaded(space.id, selectedDate, container);
  }

  function ensureRoomSlotsLoaded(spaceId, dateStr, errorContainer = null) {
    if (!spaceId || !dateStr || !db.isSupabaseConfigured()) return;
    if (db.hasLoadedOccupiedSlots(spaceId, dateStr)) return;
    const fetchKey = `${spaceId}|${dateStr}`;
    if (state.booking.isFetchingRoomAvailability && state.booking.lastRoomFetchKey === fetchKey) return;
    if (state.booking.lastRoomFetchKey === fetchKey) return;

    state.booking.isFetchingRoomAvailability = true;
    state.booking.lastRoomFetchKey = fetchKey;

    db.loadOccupiedSlots(spaceId, dateStr).then(() => {
      state.booking.isFetchingRoomAvailability = false;
      if (state.currentView !== 'booking' || state.booking.currentStep !== 2) return;
      const isMainRoomMatch = !state.booking.selectedPlanId &&
        state.booking.selectedSpaceId === spaceId &&
        state.booking.selectedDate === dateStr;
      const isExtraRoomMatch = (state.booking.selectedPlanId === 'daypass' || state.booking.selectedPlanId === 'day-pass') &&
        state.booking.extraRoom &&
        state.booking.extraRoom.enabled &&
        state.booking.extraRoom.spaceId === spaceId &&
        state.booking.extraRoom.selectedDate === dateStr;
      if (isMainRoomMatch || isExtraRoomMatch) {
        renderBookingFlow();
      }
    }).catch(error => {
      state.booking.isFetchingRoomAvailability = false;
      if (errorContainer) {
        const message = document.createElement('p');
        message.className = 'auth-error';
        message.textContent = `No se pudo consultar la disponibilidad: ${translateAuthError(error)}`;
        errorContainer.appendChild(message);
      }
    });
  }

  // --- PASO 2 PARA DAY PASS Y MEMBRESÍAS MENSUALES ---
  function renderPlanStep2(container) {
    const plan = db.getPlan(state.booking.selectedPlanId);
    if (!plan) throw new Error('Selecciona un plan vigente antes de continuar.');
    if (!db.isBusinessDayOpen(state.booking.selectedDate)) {
      state.booking.selectedDate = getNextOpenDate(state.booking.selectedDate);
    }

    if (plan.tipo === 'por_dia') {
      renderDayPassStep2(container, plan);
      return;
    }
    renderMonthlyPlanStep2(container, plan);
  }

  function formatSocialEventDateEs(dateKey) {
    if (!dateKey) return '';
    const dt = new Date(`${dateKey}T12:00:00`);
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const [y, m, d] = dateKey.split('-');
    return `${days[dt.getDay()]} ${d}/${m}/${y}`;
  }

  function getMonthBounds(monthKey) {
    const [y, m] = monthKey.split('-').map(Number);
    const lastDay = new Date(y, m, 0).getDate();
    return {
      start: `${monthKey}-01`,
      end: `${monthKey}-${String(lastDay).padStart(2, '0')}`
    };
  }

  function ensureSocialAreaStatusLoaded(startDate, endDate) {
    if (!startDate || !endDate || !db.isSupabaseConfigured()) return;
    const fetchKey = `social|${startDate}|${endDate}`;
    if (db.hasLoadedSocialAreaStatus(startDate, endDate)) {
      state.booking.lastSocialFetchKey = fetchKey;
      return;
    }
    if (state.booking.isFetchingSocialStatus || state.booking.lastSocialFetchKey === fetchKey) return;
    state.booking.isFetchingSocialStatus = true;
    state.booking.lastSocialFetchKey = fetchKey;
    db.loadSocialAreaCalendarStatus(startDate, endDate).then(() => {
      state.booking.isFetchingSocialStatus = false;
      if (state.currentView === 'booking' && state.booking.currentStep === 2) {
        renderBookingFlow();
      }
    }).catch(err => {
      state.booking.isFetchingSocialStatus = false;
      console.warn('No se pudo consultar el estado del Área Social:', err);
    });
  }

  function ensureDeskAvailabilityLoaded(targetType, targetId, startDate, endDate) {
    if (!targetType || !targetId || !startDate || !endDate || !db.isSupabaseConfigured()) return;
    const fetchKey = `desk|${targetType}|${targetId}|${startDate}|${endDate}`;
    if (db.hasLoadedDeskAvailability(targetType, targetId, startDate, endDate)) {
      state.booking.lastDeskFetchKey = fetchKey;
      return;
    }
    if (state.booking.isFetchingDeskAvailability || state.booking.lastDeskFetchKey === fetchKey) return;
    state.booking.isFetchingDeskAvailability = true;
    state.booking.lastDeskFetchKey = fetchKey;
    db.loadDeskAvailability(targetType, targetId, startDate, endDate).then(() => {
      state.booking.isFetchingDeskAvailability = false;
      if (state.currentView === 'booking' && state.booking.currentStep === 2) {
        renderBookingFlow();
      }
    }).catch(err => {
      state.booking.isFetchingDeskAvailability = false;
      console.warn('No se pudo consultar disponibilidad de escritorios:', err);
    });
  }

  function ensureUnitRangesLoaded(fromDateStr, toDateStr) {
    if (!fromDateStr || !toDateStr || !db.isSupabaseConfigured()) return;
    const fetchKey = `ranges|${fromDateStr}|${toDateStr}`;
    if (db.hasLoadedUnitOccupiedRanges(fromDateStr, toDateStr)) {
      state.booking.lastUnitRangesFetchKey = fetchKey;
      return;
    }
    if (state.booking.isFetchingUnitRanges || state.booking.lastUnitRangesFetchKey === fetchKey) return;
    state.booking.isFetchingUnitRanges = true;
    state.booking.lastUnitRangesFetchKey = fetchKey;
    db.loadUnitOccupiedRanges(fromDateStr, toDateStr).then(() => {
      state.booking.isFetchingUnitRanges = false;
      if (state.currentView === 'booking' && state.booking.currentStep === 2) {
        renderBookingFlow();
      }
    }).catch(err => {
      state.booking.isFetchingUnitRanges = false;
      console.warn('No se pudo cargar rangos de oficinas:', err);
    });
  }

  function addDaysToIso(isoDate, deltaDays) {
    const [y, m, d] = String(isoDate).split('-').map(Number);
    const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + (deltaDays || 0)));
    return dt.toISOString().slice(0, 10);
  }

  function formatIsoShort(isoDate) {
    const p = String(isoDate || '').split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}` : isoDate;
  }

  function formatIsoSlash(isoDate) {
    const p = String(isoDate || '').split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : isoDate;
  }

  function getMonthDateBounds(monthKey) {
    const [y, m] = String(monthKey).split('-').map(Number);
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return {
      firstDay: `${monthKey}-01`,
      lastDay: `${monthKey}-${String(daysInMonth).padStart(2, '0')}`,
      daysInMonth
    };
  }

  function getOverlappingUnitRanges(unitRanges, startDate, endDate) {
    return (unitRanges || []).filter(r => r && r.start && r.end && r.start <= endDate && r.end >= startDate);
  }

  function evaluateOfficeMonthOccupancy(unitRanges, monthKey, todayIso) {
    const bounds = getMonthDateBounds(monthKey);
    const mStart = monthKey === todayIso.slice(0, 7) && todayIso > bounds.firstDay ? todayIso : bounds.firstDay;
    const mEnd = bounds.lastDay;
    const overlaps = getOverlappingUnitRanges(unitRanges, mStart, mEnd);
    if (!overlaps.length) return { status: 'free', label: 'Disponible', tooltip: '' };

    let freeDays = 0;
    let firstFreeDay = null;
    let firstDayBlocked = false;
    for (let cursor = mStart; cursor <= mEnd; cursor = addDaysToIso(cursor, 1)) {
      const blocked = overlaps.some(r => cursor >= r.start && cursor <= r.end);
      if (cursor === mStart) firstDayBlocked = blocked;
      if (!blocked) {
        freeDays++;
        if (!firstFreeDay) firstFreeDay = cursor;
      }
    }
    const tooltip = overlaps.map(r => `Ocupada del ${formatIsoSlash(r.start)} al ${formatIsoSlash(r.end)}`).join(' · ');
    if (freeDays === 0) {
      return { status: 'full', label: 'Ocupada', tooltip };
    }
    if (firstDayBlocked && firstFreeDay) {
      return { status: 'partial', label: `Libre desde ${formatIsoShort(firstFreeDay)}`, tooltip, firstFreeDay };
    }
    return { status: 'partial', label: 'Ocupada parcial', tooltip, firstFreeDay };
  }

  function findNextFreeStartDate(unitRanges, durationMonths, fromIso, maxWindowEndIso) {
    if (!unitRanges || !unitRanges.length) return fromIso;
    let candidate = fromIso;
    let guard = 0;
    while (candidate <= maxWindowEndIso && guard < 40) {
      guard++;
      const candEnd = db.computeMonthlyEndDate(candidate, durationMonths);
      const overlaps = getOverlappingUnitRanges(unitRanges, candidate, candEnd);
      if (!overlaps.length) return candidate;
      const latestEnd = overlaps.reduce((acc, r) => (r.end > acc ? r.end : acc), overlaps[0].end);
      const nextCand = addDaysToIso(latestEnd, 1);
      if (nextCand <= candidate) break;
      candidate = nextCand;
    }
    return null;
  }

  window.applyMonthlyQuickStartDate = function(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return;
    const currentMonth = monthKeyFromDate(getCaracasDate());
    const maxMonth = addMonthsToMonthKey(currentMonth, 11);
    const targetMonth = isoDate.slice(0, 7);
    if (targetMonth < currentMonth || targetMonth > maxMonth) return;
    const targetDay = Number(isoDate.slice(8, 10)) || 1;
    const desiredDur = Math.max(Number(state.booking.durationMonths || 1), 1);
    let endMonth = addMonthsToMonthKey(targetMonth, desiredDur - 1);
    if (endMonth > maxMonth) endMonth = maxMonth;

    state.booking.monthlyRangeStartMonth = targetMonth;
    state.booking.monthlyRangeEndMonth = endMonth;
    state.booking.monthlyStartDay = targetDay;
    state.booking.durationMonths = monthDistance(targetMonth, endMonth) + 1;
    updateMonthlySelectedDate();
    state.booking.lastMonthlyFetchKey = '';
    state.booking.lastDeskFetchKey = '';
    state.booking.lastSocialFetchKey = '';
    renderBookingFlow();
  };

  window.openOfficePhotosLightbox = function(unitId) {
    const unit = db.getPhysicalUnit(unitId);
    if (!unit) return;
    const photos = getOfficePhotoSet(unit);
    if (!photos.length) return;
    const cap = formatOfficeCapacityRange(unit);
    const desc = getOfficeDynamicDescription(unit);
    const items = photos.map((src, i) => ({
      src,
      title: photos.length > 1 ? `${unit.nombre} · Foto ${i + 1}` : unit.nombre,
      spaceName: unit.nombre,
      description: desc,
      capacity: cap,
      categoryLabel: 'Oficinas Privadas',
      navType: null,
      navId: null
    }));
    state.lightbox = { open: true, items, index: 0 };
    renderLightboxModal();
  };

  function collectSocialEventsList(socialStatus, filterDates = null) {
    const daysObj = (socialStatus && socialStatus.days) || {};
    const todayStr = getCaracasDate();
    const list = [];
    Object.entries(daysObj)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([dateKey, info]) => {
        if (dateKey < todayStr) return;
        if (filterDates && !filterDates.includes(dateKey)) return;
        const events = info && Array.isArray(info.events) ? info.events : [];
        events.forEach(ev => {
          list.push({ dateKey, start: ev.start || '09:00', end: ev.end || '12:00' });
        });
      });
    return list;
  }

  function renderSocialEventsAlertBanner(socialStatus, selectedDates = []) {
    const allEvents = collectSocialEventsList(socialStatus);
    if (!allEvents.length) return '';
    const lines = allEvents.slice(0, 6).map(ev => {
      const isSelectedDay = selectedDates.includes(ev.dateKey);
      return `<li class="${isSelectedDay ? 'is-selected-event-day' : ''}">
        <strong>${htmlEscape(formatSocialEventDateEs(ev.dateKey))}</strong>: evento privado de <strong>${htmlEscape(ev.start)} a ${htmlEscape(ev.end)}</strong>${isSelectedDay ? ' <em>(día seleccionado)</em>' : ''}.
      </li>`;
    }).join('');
    return `
      <div class="social-event-alert-banner" role="status">
        <div class="social-event-alert-title">⚠️ Aviso de evento en Área Social</div>
        <ul class="social-event-alert-list">${lines}</ul>
        <p class="social-event-alert-note">Puedes continuar tu reserva teniendo en cuenta ese horario.</p>
      </div>
    `;
  }

  function renderDayPassStep2(container, plan) {
    const extra = state.booking.extraRoom;
    if (!extra.selectedDate || !db.isBusinessDayOpen(extra.selectedDate)) {
      extra.selectedDate = state.booking.dayPassDates[0] || state.booking.selectedDate;
    }

    const activeMonthKey = state.booking.dayPassCalendarMonth || state.booking.selectedDate.slice(0, 7);
    const { start: monthStart, end: monthEnd } = getMonthBounds(activeMonthKey);
    const socialStatus = db.getCachedSocialAreaStatus(monthStart, monthEnd);
    const selectedDayEvents = collectSocialEventsList(socialStatus, state.booking.dayPassDates);
    const socialEventsBannerHtml = renderSocialEventsAlertBanner(socialStatus, state.booking.dayPassDates);

    const quote = db.calculateDayPassQuote(
      state.booking.dayPassDates,
      extra.enabled ? extra : null
    );

    const eligibleExtraSpaces = db.getSpaces(true).filter(s => ['beijing', 'londres', 'tokio', 'berlin'].includes(s.id));
    const extraSpace = db.getSpace(extra.spaceId) || eligibleExtraSpaces[0];
    if (extraSpace) extra.spaceId = extraSpace.id;

    const dateChips = state.booking.dayPassDates.slice().sort().map(d => `
      <span class="daypass-day-chip">
        ${htmlEscape(d)}
        <button type="button" onclick="window.toggleDayPassDate('${d}')" aria-label="Quitar ${d}">×</button>
      </span>
    `).join('');
    const dayPassByMonth = state.booking.dayPassDates.reduce((groups, dateKey) => {
      const monthKey = dateKey.slice(0, 7);
      groups[monthKey] = (groups[monthKey] || 0) + 1;
      return groups;
    }, {});
    const qualifyingMonths = Object.entries(dayPassByMonth)
      .filter(([, count]) => count >= 11)
      .sort(([monthA], [monthB]) => monthA.localeCompare(monthB));
    const suggestedMonth = qualifyingMonths[0];
    const showFlexComparison = Boolean(suggestedMonth) && !state.booking.dayPassComparisonDismissed;
    const suggestedMonthKey = suggestedMonth ? suggestedMonth[0] : null;
    const suggestedMonthCount = suggestedMonth ? suggestedMonth[1] : 0;

    let extraMonthsSummary = '';
    let extraDaysTotalCount = 0;
    if (suggestedMonthKey) {
      let flexEndMonth = suggestedMonthKey;
      const qualKeys = qualifyingMonths.map(([mk]) => mk);
      let probe = addMonthsToMonthKey(suggestedMonthKey, 1);
      while (qualKeys.includes(probe)) {
        flexEndMonth = probe;
        probe = addMonthsToMonthKey(probe, 1);
      }
      const otherMonthEntries = Object.entries(dayPassByMonth)
        .filter(([mk]) => mk < suggestedMonthKey || mk > flexEndMonth)
        .sort(([a], [b]) => a.localeCompare(b));
      extraDaysTotalCount = otherMonthEntries.reduce((sum, [, c]) => sum + c, 0);
      extraMonthsSummary = otherMonthEntries.map(([mk]) => formatMonthLabel(mk)).join(', ');
    }

    const flexComparisonHtml = showFlexComparison ? `
      <div class="plan-comparison-alert" role="status">
        <strong>Tu selección supera 10 días en ${formatMonthLabel(suggestedMonthKey)}</strong>
        <p>En ${formatMonthLabel(suggestedMonthKey)} seleccionaste ${suggestedMonthCount} días en Day Pass ($${suggestedMonthCount * 10} + IVA) vs. Freelancer Flex = $100/mes + IVA (cubre hasta 12 días en ese mes + 1h de sala).</p>
        ${extraDaysTotalCount > 0 ? `
          <p>Tus ${extraDaysTotalCount} ${extraDaysTotalCount === 1 ? 'día adicional' : 'días adicionales'} en ${htmlEscape(extraMonthsSummary)} ($${extraDaysTotalCount * 10} + IVA) se conservarán como Day Pass dentro del mismo pedido para que no pagues un mes completo extra.</p>
        ` : `
          <p>Freelancer Flex cubre hasta 12 días dentro de ese mes, acceso biométrico y 1 hora de sala de reuniones.</p>
        `}
        <div class="plan-comparison-actions">
          <button type="button" class="btn btn-primary" onclick="window.changeDayPassToFreelancerFlex('${suggestedMonthKey}')">Cambiar a Freelancer Flex</button>
          <button type="button" class="btn btn-outline" onclick="window.dismissDayPassComparison()">Continuar con Day Pass</button>
        </div>
      </div>
    ` : '';

    const extraHoursCount = Object.values(extra.daysMap || {}).reduce((s, h) => s + (h ? h.length : 0), 0);
    const extraCalendarMonth = extra.calendarMonth || (extra.selectedDate ? extra.selectedDate.slice(0, 7) : activeMonthKey);
    extra.calendarMonth = extraCalendarMonth;

    // Ventana única para cargar ocupación real de las 4 salas (cubre días Day Pass + mes visible)
    const extraBounds = getMonthBounds(extraCalendarMonth);
    const allInterestingDates = [extraBounds.start, extraBounds.end, extra.selectedDate, ...(state.booking.dayPassDates || [])].filter(Boolean).sort();
    const extraFetchFrom = allInterestingDates[0] || extraBounds.start;
    const extraFetchTo = allInterestingDates[allInterestingDates.length - 1] || extraBounds.end;
    const extraWindowKey = `extra|${extraFetchFrom}|${extraFetchTo}`;

    const extraRoomSection = extra.enabled
      ? renderDayPassExtraRoomBox(extra, eligibleExtraSpaces, extraSpace, extraWindowKey)
      : `
        <div>
          <button type="button" class="btn btn-secondary" onclick="window.toggleDayPassExtraRoom(true)">
            + Añadir alquiler de sala aparte (+$)
          </button>
        </div>
      `;

    const extraBreakdownDays = (extra.enabled && quote.extraRoomQuote && Array.isArray(quote.extraRoomQuote.daysBreakdown))
      ? quote.extraRoomQuote.daysBreakdown
      : [];
    const hasExtraRoomHours = extra.enabled && extraHoursCount > 0;

    const sidebarHtml = `
      <div class="selection-sidebar-header">
        <h3 class="selection-sidebar-title">Tu Selección</h3>
      </div>
      <div class="selection-detail-item">
        <span class="selection-detail-label">Modalidad:</span>
        <span class="selection-detail-val">Day Pass · Área Social<small class="selection-capacity-summary">${hasExtraRoomHours ? 'Puestos flexibles + sala adicional' : 'Puestos flexibles (sin sala incluida)'}</small></span>
      </div>
      <div class="selection-detail-item" style="flex-direction: column; align-items: flex-start;">
        <span class="selection-detail-label">Días seleccionados (${quote.daysCount}):</span>
        <div style="font-size: 0.78rem; color: var(--color-neutral-dark); margin-top: 2px;">
          ${state.booking.dayPassDates.slice().sort().join(', ') || 'Ninguno aún'}
        </div>
      </div>
      ${hasExtraRoomHours && extraSpace ? `
        <div class="selection-detail-item" style="flex-direction: column; align-items: flex-start;">
          <span class="selection-detail-label">Sala adicional:</span>
          <span class="selection-detail-val" style="text-align:left;">
            ${htmlEscape(extraSpace.nombre)} (${extraHoursCount} ${extraHoursCount === 1 ? 'hora' : 'horas'})
            <small class="selection-capacity-summary">${extraBreakdownDays.map(d => `${formatIsoShort(d.date)} · ${d.hours.map(h => `${String(h).padStart(2, '0')}:00`).join(', ')}`).join(' · ')}</small>
          </span>
        </div>
      ` : ''}
      ${showFlexComparison ? `
        <div class="sidebar-flex-saving-pill">
          <span>💡 Ahorras cambiando ${htmlEscape(formatMonthLabel(suggestedMonthKey))} a Freelancer Flex</span>
        </div>
      ` : ''}
      ${selectedDayEvents.length ? `
        <div class="sidebar-social-event-alert">
          <strong>⚠️ Evento en Área Social:</strong>
          ${selectedDayEvents.map(ev => `<div>${htmlEscape(formatSocialEventDateEs(ev.dateKey))} (${htmlEscape(ev.start)}–${htmlEscape(ev.end)})</div>`).join('')}
        </div>
      ` : ''}
      <div class="selection-price-box">
        <div class="selection-price-line">
          <span>Day Pass (${quote.daysCount} × $${quote.unitPrice.toFixed(2)}):</span>
          <span>$${quote.dayPassSubtotal.toFixed(2)}</span>
        </div>
        ${hasExtraRoomHours && quote.extraRoomSubtotal > 0 ? (
          extraBreakdownDays.length
            ? extraBreakdownDays.map(d => `
                <div class="selection-price-line">
                  <span>${htmlEscape(extraSpace.nombre)} (${formatIsoShort(d.date)} · ${d.hoursCount}h${d.flatRateApplied ? ' · T. plana' : (d.offerApplied ? ' · Desc.' : '')}):</span>
                  <span>$${Number(d.daySubtotal || 0).toFixed(2)}</span>
                </div>
              `).join('')
            : `
                <div class="selection-price-line">
                  <span>${htmlEscape(extraSpace ? extraSpace.nombre : 'Sala adicional')} (${extraHoursCount}h):</span>
                  <span>$${quote.extraRoomSubtotal.toFixed(2)}</span>
                </div>
              `
        ) : ''}
        <div class="selection-price-line">
          <span>IVA (${quote.ivaAlicuota}%):</span>
          <span>+$${quote.ivaMonto.toFixed(2)}</span>
        </div>
        <div class="selection-price-line total-line">
          <span>Total USD:</span>
          <span class="selection-price-amount">$${quote.total.toFixed(2)}</span>
        </div>
      </div>
      <button class="btn btn-primary" style="width: 100%; margin-top: 0.5rem;" onclick="window.advanceStep()" ${quote.daysCount ? '' : 'disabled'}>
        ${quote.daysCount ? 'Continuar a cotización →' : 'Selecciona al menos 1 día'}
      </button>
    `;

    container.innerHTML = `
      <div class="booking-main-card">
        <div class="brand-bar-left" style="margin-bottom: 1.25rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; text-transform: uppercase;">
            Paso 1: Day Pass – Área Social
          </h2>
          <p style="font-size: 0.875rem; color: var(--color-neutral-muted);">
            Selecciona uno o varios días sueltos (Lunes a Sábado; domingos cerrado).
          </p>
        </div>

        <div class="availability-grid-layout">
          <div class="availability-main-col">
            ${flexComparisonHtml}

            ${socialEventsBannerHtml}

            <div class="daypass-strict-notice">
              <strong>ℹ️ Importante:</strong> El Day Pass cubre puestos flexibles en Área Social (aforo diario hasta ${db.getSocialDailyIndividualLimit()} reservas individuales; no incluye salas de reuniones). Si necesitas una sala adicional, podrás cotizarla aparte por hora.
            </div>

            ${renderDayPassDateStrip(state.booking.selectedDate, socialStatus)}

            <div>
              <div class="daypass-chips-heading">
                <strong>Días agregados a tu Day Pass:</strong>
                <button type="button" class="btn btn-outline btn-sm" onclick="window.clearDayPassDates()" ${state.booking.dayPassDates.length ? '' : 'disabled'}>Deseleccionar todo</button>
              </div>
              <div class="daypass-days-chips">${dateChips}</div>
            </div>

            ${extraRoomSection}
          </div>

          <aside class="selection-sidebar-panel" id="selection-sidebar-panel">
            ${sidebarHtml}
          </aside>
        </div>

        <div class="booking-bottom-back-row">
          <button type="button" class="btn btn-outline" onclick="window.goBackFromAvailability()">
            ${htmlEscape(window.getBackFromAvailabilityLabel())}
          </button>
        </div>
      </div>
    `;

    const mobileVal = document.getElementById('mobile-bottom-total-val');
    const mobileBtn = document.getElementById('mobile-bottom-action-btn');
    if (mobileVal) mobileVal.textContent = `$${quote.total.toFixed(2)}`;
    if (mobileBtn) {
      mobileBtn.disabled = !quote.daysCount;
      mobileBtn.textContent = quote.daysCount ? 'Continuar a cotización →' : 'Selecciona 1 día';
      mobileBtn.onclick = () => window.advanceStep();
    }

    ensureSocialAreaStatusLoaded(monthStart, monthEnd);
    if (extra.enabled) {
      ensureExtraRoomOccupancyLoaded(extraFetchFrom, extraFetchTo);
    }
    if (extra.enabled && extraSpace && extra.selectedDate) {
      ensureRoomSlotsLoaded(extraSpace.id, extra.selectedDate, container);
    }
  }

  function formatExtraDayPassMonthsLabel(dates) {
    const months = [...new Set((dates || []).map(d => d.slice(0, 7)))].sort();
    return months.map(formatMonthLabel).join(', ');
  }

  function renderFlexExtraDayPassCalendar(coveredStartMonth, coveredEndMonth) {
    const minDate = getCaracasDate();
    const maxDate = addOneYear(minDate);
    const minMonth = minDate.slice(0, 7);
    const maxMonth = maxDate.slice(0, 7);
    let monthKey = state.booking.flexExtraCalendarMonth || addMonthsToMonthKey(coveredEndMonth, 1);
    if (monthKey < minMonth) monthKey = minMonth;
    if (monthKey > maxMonth) monthKey = maxMonth;
    state.booking.flexExtraCalendarMonth = monthKey;

    const [year, month] = monthKey.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    const mondayOffset = (firstDay.getDay() + 6) % 7;
    const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const currentMonthLabel = formatMonthLabel(monthKey);
    const isMonthCovered = monthKey >= coveredStartMonth && monthKey <= coveredEndMonth;
    const selectedExtraDates = state.booking.flexExtraDayPassDates || [];

    let calendarCells = '';
    const cellCount = 42;
    const occupiedCells = mondayOffset + daysInMonth;
    for (let index = 0; index < mondayOffset; index++) {
      calendarCells += '<span class="daypass-calendar-empty" aria-hidden="true"></span>';
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isPast = dateKey < minDate;
      const isPastOrFuture = isPast || dateKey > maxDate;
      const isSelected = !isPastOrFuture && selectedExtraDates.includes(dateKey);
      const isBusinessOpen = db.isBusinessDayOpen(dateKey);
      const isOpen = !isPastOrFuture && isBusinessOpen;

      if (isMonthCovered && isOpen) {
        calendarCells += `
          <button type="button" class="daypass-calendar-day is-covered-by-plan" disabled
            aria-label="${dateKey}, cubierto por tu plan Freelancer Flex">
            <span>${day}</span>
            <small>Cubierto por tu plan</small>
          </button>
        `;
      } else {
        const subContent = isPastOrFuture
          ? ''
          : (isOpen
            ? (isSelected ? '<small>Incluido</small>' : '<small>Agregar</small>')
            : '<small>Cerrado</small>');
        calendarCells += `
          <button type="button"
            class="daypass-calendar-day ${isPast ? 'is-past-day' : ''} ${isSelected ? 'is-selected' : ''} ${!isOpen ? 'is-closed' : ''}"
            ${isOpen ? `onclick="window.toggleFlexExtraDayPassDate('${dateKey}')"` : 'disabled'}
            aria-label="${dateKey}${isSelected ? ', día adicional incluido' : ''}${!isOpen ? ', cerrado' : ''}">
            <span>${day}</span>
            ${subContent}
          </button>
        `;
      }
    }
    for (let index = occupiedCells; index < cellCount; index++) {
      calendarCells += '<span class="daypass-calendar-empty" aria-hidden="true"></span>';
    }

    return `
      <div class="date-strip-container daypass-calendar calendar-card">
        <div class="date-strip-header">
          <div class="date-strip-title">📅 Días adicionales Day Pass · ${currentMonthLabel}${isMonthCovered ? ' (Cubierto por tu plan)' : ''}</div>
          <div class="calendar-nav-controls">
            <button type="button" class="date-strip-nav-btn" onclick="window.shiftFlexExtraMonth(-1)" title="Mes anterior" ${monthKey <= minMonth ? 'disabled' : ''}>‹</button>
            <button type="button" class="date-strip-nav-btn" onclick="window.shiftFlexExtraMonth(1)" title="Mes siguiente" ${monthKey >= maxMonth ? 'disabled' : ''}>›</button>
          </div>
        </div>
        <div class="daypass-calendar-weekdays">
          ${weekDays.map(day => `<span>${day}</span>`).join('')}
        </div>
        <div class="daypass-calendar-grid">
          ${calendarCells}
        </div>
      </div>
    `;
  }

  window.toggleFlexExtraDayPassPanel = function() {
    state.booking.flexExtraDayPassEnabled = !state.booking.flexExtraDayPassEnabled;
    if (state.booking.flexExtraDayPassEnabled) {
      const endMonth = state.booking.monthlyRangeEndMonth || monthKeyFromDate(getCaracasDate());
      const extraDates = state.booking.flexExtraDayPassDates || [];
      const currentMonth = state.booking.flexExtraCalendarMonth;
      const isCurrentCovered = currentMonth && currentMonth >= state.booking.monthlyRangeStartMonth && currentMonth <= endMonth;
      if (!currentMonth || isCurrentCovered) {
        state.booking.flexExtraCalendarMonth = extraDates.length
          ? extraDates[0].slice(0, 7)
          : addMonthsToMonthKey(endMonth, 1);
      }
    }
    renderBookingFlow();
  };

  window.toggleFlexExtraDayPassDate = function(dateStr) {
    if (!db.isBusinessDayOpen(dateStr)) return;
    const mk = dateStr.slice(0, 7);
    if (mk >= state.booking.monthlyRangeStartMonth && mk <= state.booking.monthlyRangeEndMonth) return;
    const list = state.booking.flexExtraDayPassDates || [];
    const idx = list.indexOf(dateStr);
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(dateStr);
      list.sort();
    }
    state.booking.flexExtraDayPassDates = list;
    renderBookingFlow();
  };

  window.shiftFlexExtraMonth = function(offset) {
    const baseMonth = state.booking.flexExtraCalendarMonth || monthKeyFromDate(getCaracasDate());
    const [year, month] = baseMonth.split('-').map(Number);
    const target = new Date(year, month - 1 + offset, 1);
    const targetKey = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}`;
    const minMonth = getCaracasDate().slice(0, 7);
    const maxMonth = addOneYear(getCaracasDate()).slice(0, 7);
    if (targetKey < minMonth || targetKey > maxMonth) return;
    state.booking.flexExtraCalendarMonth = targetKey;
    renderBookingFlow();
  };

  window.clearFlexExtraDayPassDates = function() {
    state.booking.flexExtraDayPassDates = [];
    renderBookingFlow();
  };

  function renderMonthlyPlanStep2(container, plan) {
    initializeMonthlyRange(false);
    const startDate = state.booking.selectedDate;
    const durationMonths = state.booking.durationMonths || 1;
    const endDate = db.computeMonthlyEndDate(startDate, durationMonths);
    const startMonth = state.booking.monthlyRangeStartMonth;
    const endMonth = state.booking.monthlyRangeEndMonth;

    const isFreelancerFlex = plan.id === 'freelancer-flex';
    const isFreelancerPro = plan.id === 'freelancer-pro';
    const isSharedDeskIndividual = plan.id === 'espacio-compartido-fijo';
    const isSharedTeam6 = plan.id === 'equipo-metrohub-6';
    const isSharedZonePlan = isSharedDeskIndividual || isSharedTeam6;
    const isOfficeFixedDesk = plan.id === 'escritorio-fijo-oficina-privada';
    const isOfficeTeam4 = plan.id === 'equipo-metrohub-4';
    const isFullOfficePlan = plan.id === 'oficinas-privadas';
    const isOfficePlan = isOfficeFixedDesk || isOfficeTeam4 || isFullOfficePlan;

    if (isFreelancerFlex) {
      state.booking.flexExtraDayPassDates = (state.booking.flexExtraDayPassDates || [])
        .filter(d => {
          const mk = d.slice(0, 7);
          return mk < startMonth || mk > endMonth;
        })
        .sort();
    }
    const extraDayPassDates = isFreelancerFlex ? (state.booking.flexExtraDayPassDates || []) : [];

    // Unidades elegibles para planes de oficina
    const eligibleOffices = isOfficePlan
      ? getOfficialOfficeUnits(true).filter(u => (isOfficeFixedDesk || isOfficeTeam4) ? (u.supports_fixed_desk && u.supports_team_4_plan) : true)
      : [];
    if (isOfficePlan) {
      if (!state.booking.selectedUnitId || !eligibleOffices.some(u => u.id === state.booking.selectedUnitId)) {
        state.booking.selectedUnitId = eligibleOffices[0] ? eligibleOffices[0].id : null;
      }
    }
    const selectedOffice = isOfficePlan ? eligibleOffices.find(u => u.id === state.booking.selectedUnitId) : null;

    // Disponibilidad real de escritorios (Zona Compartida u Oficina)
    let deskAvail = null;
    if (isSharedZonePlan) {
      deskAvail = db.getCachedDeskAvailability('shared_zone', 'espacio-compartido', startDate, endDate);
      const maxForPlan = isSharedTeam6 ? Math.min(6, deskAvail.available_desks) : deskAvail.available_desks;
      if (deskAvail.available_desks > 0) {
        state.booking.desksCount = Math.min(Math.max(Number(state.booking.desksCount || 1), 1), Math.max(maxForPlan, 1));
      } else {
        state.booking.desksCount = 0;
      }
    } else if (isOfficePlan && selectedOffice) {
      deskAvail = db.getCachedDeskAvailability('office', selectedOffice.id, startDate, endDate);
      if (isOfficeFixedDesk) {
        if (deskAvail.available_desks > 0) {
          state.booking.desksCount = Math.min(Math.max(Number(state.booking.desksCount || 1), 1), deskAvail.available_desks);
        } else {
          state.booking.desksCount = 0;
        }
      } else {
        state.booking.desksCount = Number(selectedOffice.total_desks || 4) || 1;
      }
    } else {
      state.booking.desksCount = 1;
    }

    const activeDesksCount = Math.max(Number(state.booking.desksCount || 1), 1);
    const quote = db.calculateMonthlyPlanQuote(plan.id, durationMonths, extraDayPassDates, {
      desksCount: activeDesksCount,
      unitId: selectedOffice ? selectedOffice.id : null
    });

    // Estado de eventos en Área Social para Freelancer Flex / Pro
    let socialEventsBannerHtml = '';
    if (isFreelancerFlex || isFreelancerPro) {
      const socialStatus = db.getCachedSocialAreaStatus(startDate, endDate);
      socialEventsBannerHtml = renderSocialEventsAlertBanner(socialStatus, []);
    }

    const isPerDesk = isSharedDeskIndividual || isOfficeFixedDesk;
    const hoursPerMonth = isPerDesk
      ? Number(plan.horas_sala_mes || 0) * activeDesksCount
      : Number(plan.horas_sala_mes || 0);
    const totalCreditedHours = hoursPerMonth * durationMonths;
    const hoursCopy = hoursPerMonth > 0
      ? (durationMonths === 1
        ? `Incluye ${hoursPerMonth} ${hoursPerMonth === 1 ? 'hora' : 'horas'} de sala abonadas a tu cuenta para usar en Sala Beijing o Sala Londres.`
        : `Incluye ${totalCreditedHours} horas de sala acumuladas (${hoursPerMonth}h/mes × ${durationMonths} meses) para usar en Sala Beijing o Sala Londres durante todo el período (${formatDateRange(startDate, endDate)}).`)
      : null;

    const todayIso = getCaracasDate();
    const currentMonth = monthKeyFromDate(todayIso);
    const maxMonth = addMonthsToMonthKey(currentMonth, 11);
    const windowFrom = `${currentMonth}-01`;
    const windowTo = getMonthDateBounds(maxMonth).lastDay;
    const allUnitRanges = isOfficePlan ? db.getCachedUnitOccupiedRanges(windowFrom, windowTo) : {};
    const selectedOfficeRanges = (isOfficePlan && selectedOffice) ? (allUnitRanges[selectedOffice.id] || []) : [];
    const overlappingRanges = (isOfficePlan && selectedOffice) ? getOverlappingUnitRanges(selectedOfficeRanges, startDate, endDate) : [];
    const nextFreeDate = (isOfficePlan && selectedOffice && !isOfficeFixedDesk)
      ? findNextFreeStartDate(selectedOfficeRanges, durationMonths, todayIso, windowTo)
      : null;

    const monthOptions = Array.from({ length: 12 }, (_, index) => addMonthsToMonthKey(currentMonth, index));
    const startDayOptions = getMonthlyStartDayOptions(startMonth);
    const showMonthOccupancy = Boolean(isOfficePlan && selectedOffice && !isOfficeFixedDesk);
    const monthlyCalendarHtml = `
      <div class="monthly-calendar">
        <div class="monthly-calendar-header">
          <div>
            <strong>Selecciona el rango mensual</strong>
            <span>Próximos 12 meses · ${formatMonthLabel(currentMonth)} a ${formatMonthLabel(maxMonth)}</span>
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.resetMonthlyRange()">Reiniciar selección</button>
        </div>
        <div class="monthly-calendar-grid" role="group" aria-label="Calendario de meses">
          ${monthOptions.map(monthKey => {
            const inRange = monthKey >= startMonth && monthKey <= endMonth;
            const isStart = monthKey === startMonth;
            const isEnd = monthKey === endMonth;
            const occ = showMonthOccupancy
              ? evaluateOfficeMonthOccupancy(selectedOfficeRanges, monthKey, todayIso)
              : { status: 'free', label: 'Disponible', tooltip: '' };
            const selClass = isStart || isEnd ? 'month-start-end' : (inRange ? 'month-intermediate' : 'month-available');
            const occClass = occ.status === 'full' ? 'month-occupied-full' : (occ.status === 'partial' ? 'month-occupied-partial' : '');
            const baseLabel = isStart && isEnd ? 'Inicio y fin' : (isStart ? 'Inicio' : (isEnd ? 'Fin' : (inRange ? 'Incluido' : 'Disponible')));
            const label = occ.status === 'full'
              ? 'Ocupada'
              : (occ.status === 'partial' ? occ.label : baseLabel);
            const titleAttr = occ.tooltip ? ` title="${htmlEscape(occ.tooltip)}"` : '';
            return `
              <button type="button" class="month-calendar-cell ${selClass} ${occClass}" onclick="window.selectMonthlyMonth('${monthKey}')"${titleAttr}
                aria-label="${formatMonthLabel(monthKey)}: ${htmlEscape(label)}" aria-pressed="${inRange}">
                <span class="month-calendar-name">${formatMonthLabel(monthKey)}</span>
                <span class="month-calendar-status">${htmlEscape(label)}</span>
              </button>
            `;
          }).join('')}
        </div>
        ${showMonthOccupancy ? `
          <div class="monthly-calendar-legend" aria-label="Leyenda de disponibilidad mensual">
            <span><i class="leg-dot is-free"></i>Disponible</span>
            <span><i class="leg-dot is-partial"></i>Parcialmente ocupada</span>
            <span><i class="leg-dot is-full"></i>Ocupada</span>
            <span><i class="leg-dot is-selected"></i>Seleccionado</span>
          </div>
        ` : ''}
        <div class="monthly-start-day-control">
          <label for="monthly-start-day">Día exacto de inicio</label>
          <select id="monthly-start-day" class="form-control" onchange="window.setMonthlyStartDay(this.value)">
            ${startDayOptions.map(day => `<option value="${day}" ${day === state.booking.monthlyStartDay ? 'selected' : ''}>${day}</option>`).join('')}
          </select>
          <span>${formatDateRange(startDate, endDate)}${(() => {
            const closedNames = db.getBusinessHours().filter(h => !h.abierto).map(h => h.name.toLowerCase() + 's');
            return closedNames.length ? ` · ${closedNames.join(', ')} cerrados` : '';
          })()}</span>
        </div>
      </div>
    `;

    const extraChipsHtml = extraDayPassDates.map(d => `
      <span class="daypass-day-chip">
        ${htmlEscape(d)}
        <button type="button" onclick="window.toggleFlexExtraDayPassDate('${d}')" aria-label="Quitar ${d}">×</button>
      </span>
    `).join('');

    const flexExtraSectionHtml = isFreelancerFlex ? `
      <div class="flex-extra-days-box">
        <button type="button" class="flex-extra-days-toggle" aria-expanded="${Boolean(state.booking.flexExtraDayPassEnabled)}" onclick="window.toggleFlexExtraDayPassPanel()">
          <span>+ ¿Necesitas días adicionales en Área Social fuera de los meses de tu plan? (Day Pass · $10/día + IVA)</span>
          <span class="flex-extra-days-toggle-pill">${state.booking.flexExtraDayPassEnabled ? (extraDayPassDates.length ? `${extraDayPassDates.length} ${extraDayPassDates.length === 1 ? 'día' : 'días'}` : 'Activo') : 'Opcional'}</span>
        </button>
        ${state.booking.flexExtraDayPassEnabled ? `
          <div class="flex-extra-days-body">
            ${renderFlexExtraDayPassCalendar(startMonth, endMonth)}
            <div>
              <div class="daypass-chips-heading">
                <strong>Días adicionales seleccionados (${extraDayPassDates.length}):</strong>
                <button type="button" class="btn btn-outline btn-sm" onclick="window.clearFlexExtraDayPassDates()" ${extraDayPassDates.length ? '' : 'disabled'}>Deseleccionar días adicionales</button>
              </div>
              <div class="daypass-days-chips">${extraChipsHtml || '<span style="font-size:0.78rem; color:var(--color-neutral-muted);">Ningún día adicional seleccionado. Cambia de mes en el calendario para agregar días fuera de tu plan.</span>'}</div>
            </div>
          </div>
        ` : ''}
      </div>
    ` : '';

    // --- BLOQUE ZONA COMPARTIDA (INVENTARIO POR ESCRITORIO) ---
    let sharedZoneBlockHtml = '';
    if (isSharedZonePlan && deskAvail) {
      const totalD = Number(deskAvail.total_desks || getSharedZoneTotalDesks());
      const occD = Number(deskAvail.occupied_desks || 0);
      const availD = Number(deskAvail.available_desks || 0);
      const team6Plan = db.getPlan('equipo-metrohub-6');
      const team6Price = team6Plan && team6Plan.precio != null ? Number(team6Plan.precio) : 850;
      const indUnitPrice = Number(plan.precio || 180);

      const showTeam6Suggestion = isSharedDeskIndividual && activeDesksCount >= 5 && (activeDesksCount * indUnitPrice) > team6Price && !state.booking.sharedZoneSuggestionDismissed;
      const suggestionHtml = showTeam6Suggestion ? `
        <div class="plan-comparison-alert" role="status">
          <strong>💡 ¡Ahorra cambiando al Plan Equipo Metro-Hub!</strong>
          <p><strong>${activeDesksCount} escritorios individuales = $${(activeDesksCount * indUnitPrice).toLocaleString('en-US')}/mes + IVA</strong> vs. <strong>Plan Equipo Metro-Hub (hasta 6 escritorios) = $${team6Price}/mes + IVA</strong> (Ahorras <strong>$${((activeDesksCount * indUnitPrice) - team6Price).toLocaleString('en-US')}/mes</strong>).</p>
          <p>Además incluye <strong>9h de sala/mes</strong> (Beijing/Londres), <strong>branding de la marca</strong> y <strong>prioridad de reservas</strong>.</p>
          <div class="plan-comparison-actions">
            <button type="button" class="btn btn-primary" onclick="window.switchSharedZoneToTeam6()">Cambiar a Plan Equipo ($${team6Price}/mes)</button>
            <button type="button" class="btn btn-outline" onclick="window.dismissSharedZoneSuggestion()">Continuar con escritorios individuales</button>
          </div>
        </div>
      ` : '';

      const team6ShortageHtml = (isSharedTeam6 && availD > 0 && availD < 6) ? `
        <div class="social-event-alert-banner" role="status">
          <div class="social-event-alert-title">⚠️ Disponibilidad parcial en Zona Compartida</div>
          <p class="social-event-alert-note" style="margin:0;">Actualmente hay <strong>${occD} escritorio(s) ocupado(s)</strong> en la zona compartida para estas fechas. Solo quedan <strong>${availD} escritorios disponibles</strong> para el Plan Equipo.</p>
        </div>
      ` : '';

      const maxSelectable = isSharedTeam6 ? Math.min(6, availD) : availD;
      sharedZoneBlockHtml = `
        ${suggestionHtml}
        ${team6ShortageHtml}
        <div class="desk-inventory-card">
          <div class="desk-inventory-header">
            <div>
              <strong>Zona Compartida – Escritorios Fijos</strong>
              <span class="desk-inventory-sub">${formatDateRange(startDate, endDate)}</span>
            </div>
            <span class="desk-availability-pill ${availD > 0 ? 'is-ok' : 'is-empty'}">
              Disponibles: ${availD} de ${totalD} escritorios fijos
            </span>
          </div>
          ${availD === 0 ? `
            <div class="auth-denied-box" style="margin-top:0.75rem;">
              <strong>Sin escritorios disponibles</strong>
              <p style="margin:0.25rem 0 0;">No hay escritorios disponibles en la Zona Compartida para el período seleccionado. Prueba con otra fecha de inicio.</p>
            </div>
          ` : `
            <div class="desk-stepper-row">
              <div>
                <strong>${isSharedTeam6 ? '¿Cuántos escritorios necesita tu equipo?' : 'Cantidad de escritorios a reservar'}</strong>
                <small style="display:block; color:var(--color-neutral-muted);">
                  ${isSharedTeam6
                    ? `Plan Equipo cubre hasta 6 escritorios (máximo disponible ahora: ${maxSelectable}).`
                    : `$${indUnitPrice}/escritorio/mes + IVA · Incluye ${4 * activeDesksCount}h de sala/mes (Beijing/Londres).`}
                </small>
              </div>
              <div class="persons-stepper-control desk-stepper-control">
                <button type="button" class="btn-person-step" onclick="window.stepBookingDesks(-1, ${maxSelectable})" ${activeDesksCount <= 1 ? 'disabled' : ''} aria-label="Reducir escritorios">-</button>
                <span class="persons-count-num">${activeDesksCount}</span>
                <button type="button" class="btn-person-step" onclick="window.stepBookingDesks(1, ${maxSelectable})" ${activeDesksCount >= maxSelectable ? 'disabled' : ''} aria-label="Aumentar escritorios">+</button>
              </div>
            </div>
          `}
        </div>
      `;
    }

    // --- BLOQUE OFICINAS PRIVADAS (6 OFICINAS + MODALIDAD MIXTA EN OFICINAS 10 Y 11) ---
    let officeBlockHtml = '';
    const unitIsBusyForRange = (u) => {
      if (!u) return false;
      if (selectedOffice && u.id === selectedOffice.id && deskAvail) {
        return isOfficeFixedDesk ? Number(deskAvail.available_desks || 0) <= 0 : !deskAvail.full_office_available;
      }
      if (isOfficeFixedDesk) return false;
      return getOverlappingUnitRanges(allUnitRanges[u.id] || [], startDate, endDate).length > 0;
    };

    if (isOfficePlan) {
      const officeSelectorHtml = `
        <div class="office-selector-block">
          <div style="display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.65rem;">
            <strong style="font-size: 0.95rem;">${isFullOfficePlan ? 'Selecciona tu Oficina Privada:' : 'Elige la oficina (válido únicamente en Oficina 10 y Oficina 11):'}</strong>
          </div>
          <div class="physical-units-grid">
            ${eligibleOffices.map(u => {
              const isSelected = selectedOffice && u.id === selectedOffice.id;
              const uPrice = Number(u.monthly_price || 550);
              const uThumb = getOfficePhotoSet(u)[0];
              const uBusy = unitIsBusyForRange(u);
              return `
                <div role="button" tabindex="0"
                  class="unit-slot-card unit-visual-card ${uBusy ? 'is-busy-card' : 'is-available'} ${isSelected ? 'is-selected' : ''}"
                  onclick="window.selectMonthlyUnit('${htmlEscape(u.id)}')"
                  onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.selectMonthlyUnit('${htmlEscape(u.id)}');}">
                  <img class="unit-card-thumb" src="${htmlEscape(uThumb)}" alt="${htmlEscape(u.nombre)}" loading="lazy" />
                  <div class="unit-card-content">
                    <div class="unit-card-top-row">
                      <span class="unit-slot-name">${htmlEscape(u.nombre)}</span>
                      <span class="unit-avail-pill ${uBusy ? 'is-busy' : 'is-free'}">${uBusy ? 'Ocupada' : 'Libre'}</span>
                    </div>
                    <span class="unit-card-price">
                      ${isFullOfficePlan ? `$${uPrice.toLocaleString('en-US')}/mes + IVA` : `${Number(u.total_desks || 4)} escritorios fijos`}
                    </span>
                    <div class="unit-card-bottom-row">
                      <span class="unit-slot-meta">${htmlEscape(formatOfficeCapacityRange(u))}</span>
                      <button type="button" class="unit-card-photos-link" onclick="event.stopPropagation(); window.openOfficePhotosLightbox('${htmlEscape(u.id)}')">Ver fotos</button>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      let officeDetailAvailabilityHtml = '';
      if (selectedOffice && deskAvail) {
        const totalD = Number(deskAvail.total_desks || selectedOffice.total_desks || 1);
        const availD = Number(deskAvail.available_desks || 0);
        const fullAvail = Boolean(deskAvail.full_office_available);

        if (isOfficeFixedDesk) {
          const deskUnitPrice = Number(plan.precio || 200);
          const team4Price = Number((db.getPlan('equipo-metrohub-4') || {}).precio || 780);
          const fullOfficePrice = Number(selectedOffice.monthly_price || 850);
          const show4DeskComparison = activeDesksCount >= 4 && !state.booking.officeDeskSuggestionDismissed;
          officeDetailAvailabilityHtml = `
            ${show4DeskComparison ? `
              <div class="plan-comparison-alert" role="status">
                <strong>💡 Estás reservando los 4 escritorios de ${htmlEscape(selectedOffice.nombre)} ($${activeDesksCount * deskUnitPrice}/mes + IVA)</strong>
                <p>Compara tus dos alternativas preferenciales para esta misma oficina:</p>
                <p>• <strong>Plan Equipo 4 Personas ($${team4Price}/mes + IVA):</strong> Ahorras $${(activeDesksCount * deskUnitPrice) - team4Price}/mes e incluye branding y prioridad de reservas.<br>
                   • <strong>Oficina Completa ($${fullOfficePrice}/mes + IVA):</strong> Uso exclusivo y libertad total como tu propia oficina, 50 impresiones y 10h de sala/mes.</p>
                <div class="plan-comparison-actions">
                  <button type="button" class="btn btn-primary btn-sm" onclick="window.startBookingOffice('${htmlEscape(selectedOffice.id)}', 'team_4')">Cambiar a Plan Equipo ($${team4Price})</button>
                  <button type="button" class="btn btn-secondary btn-sm" onclick="window.startBookingOffice('${htmlEscape(selectedOffice.id)}', 'full')">Cambiar a Oficina Completa ($${fullOfficePrice})</button>
                  <button type="button" class="btn btn-outline btn-sm" onclick="window.dismissOfficeDeskSuggestion()">Continuar individual</button>
                </div>
              </div>
            ` : ''}
            <div class="desk-inventory-card">
              <div class="desk-inventory-header">
                <div>
                  <strong>${htmlEscape(selectedOffice.nombre)} · Escritorios Fijos</strong>
                  <span class="desk-inventory-sub">Alquilas únicamente tu escritorio fijo; es posible compartir la oficina con otros miembros.</span>
                </div>
                <span class="desk-availability-pill ${availD > 0 ? 'is-ok' : 'is-empty'}">
                  Disponibles: ${availD} de ${totalD} escritorios
                </span>
              </div>
              ${availD > 0 ? `
                <div class="desk-stepper-row">
                  <div>
                    <strong>Cantidad de escritorios en ${htmlEscape(selectedOffice.nombre)}</strong>
                    <small style="display:block; color:var(--color-neutral-muted);">$${deskUnitPrice}/escritorio/mes + IVA · 30 impresiones y ${8 * activeDesksCount}h de sala/mes (Beijing/Londres).</small>
                  </div>
                  <div class="persons-stepper-control desk-stepper-control">
                    <button type="button" class="btn-person-step" onclick="window.stepBookingDesks(-1, ${availD})" ${activeDesksCount <= 1 ? 'disabled' : ''} aria-label="Reducir escritorios">-</button>
                    <span class="persons-count-num">${activeDesksCount}</span>
                    <button type="button" class="btn-person-step" onclick="window.stepBookingDesks(1, ${availD})" ${activeDesksCount >= availD ? 'disabled' : ''} aria-label="Aumentar escritorios">+</button>
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        } else if (isOfficeTeam4) {
          officeDetailAvailabilityHtml = `
            <div class="desk-inventory-card">
              <div class="desk-inventory-header">
                <div>
                  <strong>${htmlEscape(selectedOffice.nombre)} · Plan Equipo 4 Personas ($${Number(plan.precio || 780)}/mes)</strong>
                  <span class="desk-inventory-sub">Reservas los ${totalD} escritorios fijos de la oficina a un precio preferencial.</span>
                </div>
                <span class="desk-availability-pill ${fullAvail ? 'is-ok' : 'is-empty'}">
                  ${fullAvail ? `${totalD} de ${totalD} escritorios libres` : `Solo ${availD} de ${totalD} libres`}
                </span>
              </div>
            </div>
          `;
        } else {
          officeDetailAvailabilityHtml = `
            <div class="desk-inventory-card">
              <div class="desk-inventory-header">
                <div>
                  <strong>${htmlEscape(selectedOffice.nombre)} · Oficina Completa ($${Number(selectedOffice.monthly_price || 550).toLocaleString('en-US')}/mes + IVA)</strong>
                  <span class="desk-inventory-sub">Uso exclusivo y libertad total sobre la oficina · 50 impresiones · 10h de sala/mes · Branding.</span>
                </div>
                <span class="desk-availability-pill ${fullAvail ? 'is-ok' : 'is-empty'}">
                  ${fullAvail ? 'Disponible todo el período' : 'Ocupada en estas fechas'}
                </span>
              </div>
            </div>
          `;
        }
      }

      officeBlockHtml = `${officeSelectorHtml}${officeDetailAvailabilityHtml}`;
    }

    let canProceed = true;
    let disabledReason = 'Fechas no disponibles';
    if (isSharedZonePlan) {
      if (!deskAvail || deskAvail.available_desks <= 0 || state.booking.desksCount <= 0) {
        canProceed = false;
        disabledReason = 'Fechas no disponibles';
      }
    } else if (isOfficePlan) {
      if (!selectedOffice || !deskAvail) {
        canProceed = false;
        disabledReason = 'Elige una oficina';
      } else if (isOfficeFixedDesk && (deskAvail.available_desks <= 0 || state.booking.desksCount <= 0)) {
        canProceed = false;
        disabledReason = 'Fechas no disponibles';
      } else if ((isOfficeTeam4 || isFullOfficePlan) && !deskAvail.full_office_available) {
        canProceed = false;
        disabledReason = 'Fechas no disponibles';
      }
    }

    // --- AVISO PROTAGONISTA DE INDISPONIBILIDAD (ARRIBA, SIN SCROLL) ---
    let officeUnavailableBannerHtml = '';
    if (isOfficePlan && selectedOffice && deskAvail && !canProceed) {
      const availD = Number(deskAvail.available_desks || 0);
      const totalD = Number(deskAvail.total_desks || selectedOffice.total_desks || 1);
      const freeOtherOffices = eligibleOffices.filter(u => u.id !== selectedOffice.id && !unitIsBusyForRange(u));
      const rangeDetailText = overlappingRanges.length
        ? `Reservada ${overlappingRanges.map(r => `del ${formatIsoSlash(r.start)} al ${formatIsoSlash(r.end)}`).join(', ')}`
        : (isOfficeFixedDesk
          ? `Todos los escritorios de ${selectedOffice.nombre} están ocupados en estas fechas`
          : `Esta oficina ya tiene una reserva activa en el período seleccionado`);
      const nextFreeCopy = nextFreeDate
        ? ` · Próxima fecha libre: ${formatDateLong(nextFreeDate)}.`
        : '.';
      const bannerTitle = isOfficeFixedDesk
        ? `Sin escritorios libres en ${selectedOffice.nombre}`
        : `${selectedOffice.nombre} está ocupada en este período`;

      officeUnavailableBannerHtml = `
        <div class="office-unavail-banner" role="alert">
          <div class="office-unavail-head">
            <span class="office-unavail-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
                <line x1="9.5" y1="14.5" x2="14.5" y2="19.5"></line>
                <line x1="14.5" y1="14.5" x2="9.5" y2="19.5"></line>
              </svg>
            </span>
            <div class="office-unavail-copy">
              <strong>${htmlEscape(bannerTitle)}</strong>
              <p>${htmlEscape(rangeDetailText + nextFreeCopy)}${isOfficeTeam4 && availD > 0 ? ` (Quedan ${availD} de ${totalD} escritorios individuales libres).` : ''}</p>
            </div>
          </div>
          ${(nextFreeDate || freeOtherOffices.length || (isOfficeTeam4 && availD > 0)) ? `
            <div class="office-unavail-actions">
              ${nextFreeDate ? `
                <button type="button" class="btn-unavail-quick" onclick="window.applyMonthlyQuickStartDate('${nextFreeDate}')">
                  Iniciar el ${htmlEscape(formatDateLong(nextFreeDate))} →
                </button>
              ` : ''}
              ${(isOfficeTeam4 && availD > 0) ? `
                <button type="button" class="btn-unavail-quick is-secondary" onclick="window.startBookingOffice('${htmlEscape(selectedOffice.id)}', 'fixed_desk')">
                  Alquilar Escritorio Fijo ($200/mes)
                </button>
              ` : ''}
              ${freeOtherOffices.length ? `
                <div class="unavail-alt-offices">
                  <span>También libres en estas fechas:</span>
                  <div class="unavail-alt-chips">
                    ${freeOtherOffices.map(u => `
                      <button type="button" class="unavail-alt-chip" onclick="window.selectMonthlyUnit('${htmlEscape(u.id)}')">
                        ${htmlEscape(u.nombre)}${isFullOfficePlan ? ` · $${Number(u.monthly_price || 550).toLocaleString('en-US')}` : ''}
                      </button>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>
      `;
    }

    const sidebarUnavailableNote = !canProceed
      ? (overlappingRanges.length
        ? `Esta oficina está ocupada del ${formatIsoSlash(overlappingRanges[0].start)} al ${formatIsoSlash(overlappingRanges[0].end)}.`
        : (isOfficePlan && selectedOffice
          ? `${selectedOffice.nombre} no está disponible en estas fechas.`
          : 'Sin disponibilidad en las fechas seleccionadas.'))
      : '';

    const monthRangeText = startMonth === endMonth
      ? formatMonthLabel(startMonth)
      : `${formatMonthLabel(startMonth)} – ${formatMonthLabel(endMonth)}`;
    const extraMonthsLabel = formatExtraDayPassMonthsLabel(extraDayPassDates);

    const sidebarHtml = `
      <div class="selection-sidebar-header">
        <h3 class="selection-sidebar-title">Tu Selección</h3>
      </div>
      <div class="selection-detail-item">
        <span class="selection-detail-label">Membresía:</span>
        <span class="selection-detail-val">${htmlEscape(plan.nombre)}</span>
      </div>
      ${selectedOffice ? `
        <div class="selection-detail-item">
          <span class="selection-detail-label">Oficina:</span>
          <span class="selection-detail-val">${htmlEscape(selectedOffice.nombre)}</span>
        </div>
      ` : ''}
      ${(isSharedZonePlan || isOfficeFixedDesk) ? `
        <div class="selection-detail-item">
          <span class="selection-detail-label">Escritorios:</span>
          <span class="selection-detail-val">${activeDesksCount} ${activeDesksCount === 1 ? 'escritorio fijo' : 'escritorios fijos'}</span>
        </div>
      ` : ''}
      <div class="selection-detail-item">
        <span class="selection-detail-label">Vigencia:</span>
        <span class="selection-detail-val">${htmlEscape(monthRangeText)} (${durationMonths} ${durationMonths === 1 ? 'mes' : 'meses'})<small class="selection-capacity-summary">${formatDateLong(startDate)} al ${formatDateLong(endDate)}</small></span>
      </div>
      ${quote.extraDayPassCount > 0 ? `
        <div class="selection-detail-item" style="flex-direction: column; align-items: flex-start;">
          <span class="selection-detail-label">Días adicionales Day Pass (${quote.extraDayPassCount}):</span>
          <div style="font-size: 0.76rem; color: var(--color-neutral-dark); margin-top: 2px;">
            ${htmlEscape(extraDayPassDates.join(', '))}
          </div>
        </div>
      ` : ''}
      ${hoursPerMonth > 0 ? `
        <div class="offer-applied-notice">
          🎟️ <strong>Bolsa de Horas:</strong> ${htmlEscape(hoursCopy)}
        </div>
      ` : ''}
      <div class="selection-price-box">
        <div class="selection-price-line">
          <span>${isPerDesk
            ? `${activeDesksCount} ${activeDesksCount === 1 ? 'escritorio' : 'escritorios'} × $${quote.unitMonthlyPrice.toFixed(0)} × ${durationMonths} ${durationMonths === 1 ? 'mes' : 'meses'}:`
            : `Mensualidad (${durationMonths} × $${quote.monthlyPrice.toFixed(2)}):`}</span>
          <span>$${quote.monthlySubtotal.toFixed(2)}</span>
        </div>
        ${quote.extraDayPassCount > 0 ? `
          <div class="selection-price-line">
            <span>Días adicionales Day Pass (${quote.extraDayPassCount} × $${quote.extraDayPassUnitPrice} · ${htmlEscape(extraMonthsLabel)}):</span>
            <span>$${quote.extraDayPassSubtotal.toFixed(2)}</span>
          </div>
          <div class="selection-price-line" style="font-weight: 600; border-top: 1px dashed var(--color-neutral-border); padding-top: 6px; margin-top: 4px;">
            <span>Subtotal:</span>
            <span>$${quote.subtotal.toFixed(2)}</span>
          </div>
        ` : ''}
        <div class="selection-price-line">
          <span>IVA (${quote.ivaAlicuota}%):</span>
          <span>+$${quote.ivaMonto.toFixed(2)}</span>
        </div>
        <div class="selection-price-line total-line">
          <span>Total USD:</span>
          <span class="selection-price-amount">$${quote.total.toFixed(2)}</span>
        </div>
      </div>
      ${sidebarUnavailableNote ? `<p class="selection-unavailable-note">${htmlEscape(sidebarUnavailableNote)}</p>` : ''}
      <button type="button" class="btn btn-primary selection-cta-btn ${canProceed ? '' : 'is-blocked'}" style="width: 100%; margin-top: 0.5rem;" onclick="window.advanceStep()" ${canProceed ? '' : 'disabled'}>
        ${canProceed ? 'Continuar a cotización →' : htmlEscape(disabledReason)}
      </button>
    `;

    container.innerHTML = `
      <div class="booking-main-card">
        <div class="brand-bar-left" style="margin-bottom: 1.25rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; text-transform: uppercase;">
            Paso 1: Inicio y disponibilidad · ${htmlEscape(plan.nombre)}
          </h2>
          <p style="font-size: 0.875rem; color: var(--color-neutral-muted);">
            Elige tu fecha de inicio, la duración de tu membresía${isOfficePlan ? ' y la oficina' : (isSharedZonePlan ? ' y la cantidad de escritorios' : '')}.
          </p>
        </div>

        <div class="availability-grid-layout">
          <div class="availability-main-col">
            ${officeUnavailableBannerHtml}

            ${hoursPerMonth > 0 ? `
              <div class="daypass-strict-notice">
                🎟️ <strong>Bolsa de Horas de Sala:</strong> ${htmlEscape(hoursCopy)}
              </div>
            ` : ''}

            ${socialEventsBannerHtml}

            ${monthlyCalendarHtml}

            ${flexExtraSectionHtml}

            ${sharedZoneBlockHtml}

            ${officeBlockHtml}
          </div>

          <aside class="selection-sidebar-panel" id="selection-sidebar-panel">
            ${sidebarHtml}
          </aside>
        </div>

        <div class="booking-bottom-back-row">
          <button type="button" class="btn btn-outline" onclick="window.goBackFromAvailability()">
            ${htmlEscape(window.getBackFromAvailabilityLabel())}
          </button>
        </div>
      </div>
    `;

    const mobileVal = document.getElementById('mobile-bottom-total-val');
    const mobileBtn = document.getElementById('mobile-bottom-action-btn');
    if (mobileVal) mobileVal.textContent = `$${quote.total.toFixed(2)}`;
    if (mobileBtn) {
      mobileBtn.disabled = !canProceed;
      mobileBtn.classList.toggle('is-blocked', !canProceed);
      mobileBtn.textContent = canProceed ? 'Continuar a cotización →' : disabledReason;
      mobileBtn.onclick = () => window.advanceStep();
    }

    if (isSharedZonePlan) {
      ensureDeskAvailabilityLoaded('shared_zone', 'espacio-compartido', startDate, endDate);
    } else if (isOfficePlan && selectedOffice) {
      ensureDeskAvailabilityLoaded('office', selectedOffice.id, startDate, endDate);
      ensureUnitRangesLoaded(windowFrom, windowTo);
    } else if (isFreelancerFlex || isFreelancerPro) {
      ensureSocialAreaStatusLoaded(startDate, endDate);
    }
  }

  window.stepBookingDesks = function(delta, maxAllowed) {
    const maxVal = Math.max(Number(maxAllowed) || 1, 1);
    const next = Math.min(Math.max(Number(state.booking.desksCount || 1) + delta, 1), maxVal);
    state.booking.desksCount = next;
    state.booking.peopleCount = next;
    state.booking.sharedZoneSuggestionDismissed = false;
    state.booking.officeDeskSuggestionDismissed = false;
    renderBookingFlow();
  };

  window.switchSharedZoneToTeam6 = function() {
    const startDate = state.booking.selectedDate;
    const endDate = db.computeMonthlyEndDate(startDate, state.booking.durationMonths || 1);
    const avail = db.getCachedDeskAvailability('shared_zone', 'espacio-compartido', startDate, endDate);
    state.booking.selectedPlanId = 'equipo-metrohub-6';
    const nextDesks = Math.min(Math.max(Number(state.booking.desksCount || 5), 1), Math.min(6, Number(avail.available_desks || 6)));
    state.booking.desksCount = nextDesks;
    state.booking.peopleCount = nextDesks;
    state.booking.sharedZoneSuggestionDismissed = false;
    renderBookingFlow();
  };

  window.dismissSharedZoneSuggestion = function() {
    state.booking.sharedZoneSuggestionDismissed = true;
    renderBookingFlow();
  };

  window.dismissOfficeDeskSuggestion = function() {
    state.booking.officeDeskSuggestionDismissed = true;
    renderBookingFlow();
  };

  function ensureMonthlyUnitsLoaded(plan, startDate, durationMonths, endDate) {
    if (!plan || !plan.unit_type || !db.isSupabaseConfigured()) return;
    const fetchKey = `${plan.id}|${startDate}|${endDate}`;

    // Si ya tenemos en caché esta combinación de fechas o ya fue consultada/está en curso, NO volver a pedir ni tocar el DOM
    if (db.hasLoadedOccupiedUnits(startDate, durationMonths)) {
      state.booking.lastMonthlyFetchKey = fetchKey;
      return;
    }
    if (state.booking.isFetchingMonthlyAvailability || state.booking.lastMonthlyFetchKey === fetchKey) {
      return;
    }

    state.booking.isFetchingMonthlyAvailability = true;
    state.booking.lastMonthlyFetchKey = fetchKey;

    db.loadOccupiedUnits(startDate, durationMonths).then(() => {
      state.booking.isFetchingMonthlyAvailability = false;
      const currentStart = state.booking.selectedDate;
      const currentDuration = state.booking.durationMonths || 1;
      const currentEnd = db.computeMonthlyEndDate(currentStart, currentDuration);
      const currentKey = `${state.booking.selectedPlanId}|${currentStart}|${currentEnd}`;

      if (
        state.currentView === 'booking' &&
        state.booking.currentStep === 2 &&
        state.booking.selectedPlanId === plan.id &&
        currentKey === fetchKey
      ) {
        renderBookingFlow();
      }
    }).catch(err => {
      state.booking.isFetchingMonthlyAvailability = false;
      console.warn('No se pudo verificar ocupación mensual en vivo:', err);
    });
  }

  window.selectMonthlyMonth = function(monthKey) {
    const currentMonth = monthKeyFromDate(getCaracasDate());
    const maxMonth = addMonthsToMonthKey(currentMonth, 11);
    if (monthKey < currentMonth || monthKey > maxMonth) return;
    const startMonth = state.booking.monthlyRangeStartMonth;
    const endMonth = state.booking.monthlyRangeEndMonth;
    const isAlreadySelected = monthKey >= startMonth && monthKey <= endMonth;

    if (isAlreadySelected) {
      state.booking.monthlyRangeStartMonth = monthKey;
      state.booking.monthlyRangeEndMonth = monthKey;
    } else if (monthKey > startMonth) {
      state.booking.monthlyRangeEndMonth = monthKey;
    } else {
      state.booking.monthlyRangeStartMonth = monthKey;
      state.booking.monthlyRangeEndMonth = monthKey;
    }

    state.booking.monthlyStartDay = monthKey === currentMonth
      ? Number(getInitialDate().slice(-2))
      : 1;
    state.booking.durationMonths = monthDistance(
      state.booking.monthlyRangeStartMonth,
      state.booking.monthlyRangeEndMonth
    ) + 1;
    updateMonthlySelectedDate();
    state.booking.lastMonthlyFetchKey = '';
    state.booking.lastDeskFetchKey = '';
    state.booking.lastSocialFetchKey = '';
    renderBookingFlow();
  };

  window.resetMonthlyRange = function() {
    initializeMonthlyRange(true);
    state.booking.selectedUnitId = null;
    state.booking.lastMonthlyFetchKey = '';
    state.booking.lastDeskFetchKey = '';
    state.booking.lastSocialFetchKey = '';
    renderBookingFlow();
  };

  window.setMonthlyStartDay = function(day) {
    const options = getMonthlyStartDayOptions(state.booking.monthlyRangeStartMonth);
    const parsed = Number.parseInt(day, 10);
    if (!options.includes(parsed)) return;
    state.booking.monthlyStartDay = parsed;
    updateMonthlySelectedDate();
    state.booking.lastMonthlyFetchKey = '';
    state.booking.lastDeskFetchKey = '';
    state.booking.lastSocialFetchKey = '';
    renderBookingFlow();
  };

  window.selectMonthlyUnit = function(unitId) {
    state.booking.selectedUnitId = unitId;
    state.booking.lastDeskFetchKey = '';
    const bounds = db.getPlanPeopleBounds(state.booking.selectedPlanId, unitId, state.booking.desksCount);
    state.booking.peopleCount = Math.min(Math.max(state.booking.peopleCount || bounds.defaultVal || bounds.min, bounds.min), bounds.max);
    renderBookingFlow();
  };

  // --- DAY PASS HANDLERS ---
  function renderDayPassDateStrip(currentDateStr, socialStatus = null) {
    const minDate = getCaracasDate();
    const maxDate = addOneYear(minDate);
    const monthKey = state.booking.dayPassCalendarMonth || currentDateStr.slice(0, 7);
    const [year, month] = monthKey.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    const mondayOffset = (firstDay.getDay() + 6) % 7;
    const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const currentMonthLabel = `${monthNames[month - 1]} ${year}`;
    const minMonth = minDate.slice(0, 7);
    const maxMonth = maxDate.slice(0, 7);
    const socialDays = (socialStatus && socialStatus.days) || {};
    let calendarCells = '';

    const cellCount = 42;
    const occupiedCells = mondayOffset + daysInMonth;
    for (let index = 0; index < mondayOffset; index++) {
      calendarCells += '<span class="daypass-calendar-empty" aria-hidden="true"></span>';
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isPast = dateKey < minDate;
      const isOutOfRange = isPast || dateKey > maxDate;
      const isSelected = !isOutOfRange && state.booking.dayPassDates.includes(dateKey);
      const isBusinessOpen = db.isBusinessDayOpen(dateKey);
      const dayInfo = isOutOfRange ? null : (socialDays[dateKey] || null);
      const isFullCapacity = !isOutOfRange && Boolean(dayInfo && dayInfo.is_full_for_individuals);
      const dayEvents = (!isOutOfRange && dayInfo && Array.isArray(dayInfo.events)) ? dayInfo.events : [];
      const hasEvent = !isOutOfRange && dayEvents.length > 0;
      const isOpen = !isOutOfRange && isBusinessOpen && !isFullCapacity;
      const subContent = isOutOfRange
        ? ''
        : (!isBusinessOpen
          ? '<small>Cerrado</small>'
          : (isFullCapacity
            ? '<small>Sin cupo</small>'
            : (isSelected ? '<small>Incluido</small>' : '')));
      calendarCells += `
        <button type="button"
          class="daypass-calendar-day ${isPast ? 'is-past-day' : ''} ${isSelected ? 'is-selected' : ''} ${!isOpen ? 'is-closed' : ''} ${isFullCapacity ? 'is-full-capacity' : ''} ${hasEvent ? 'has-social-event' : ''}"
          ${isOpen ? `onclick="window.toggleDayPassDate('${dateKey}')"` : 'disabled'}
          aria-label="${dateKey}${isSelected ? ', seleccionado' : ''}${isFullCapacity ? ', sin cupo disponible' : (!isOutOfRange && !isBusinessOpen ? ', cerrado' : '')}${hasEvent ? ', con evento programado en Área Social' : ''}">
          <span>${day}</span>
          ${hasEvent ? '<span class="calendar-event-badge">Evento</span>' : ''}
          ${subContent}
        </button>
      `;
    }
    for (let index = occupiedCells; index < cellCount; index++) {
      calendarCells += '<span class="daypass-calendar-empty" aria-hidden="true"></span>';
    }

    return `
      <div class="date-strip-container daypass-calendar calendar-card">
        <div class="date-strip-header">
          <div class="date-strip-title">📅 Selecciona tus días · ${currentMonthLabel}</div>
          <div class="calendar-nav-controls">
            <button type="button" class="date-strip-nav-btn" onclick="window.shiftDayPassMonth(-1)" title="Mes anterior" ${monthKey <= minMonth ? 'disabled' : ''}>‹</button>
            <button type="button" class="date-strip-nav-btn" onclick="window.shiftDayPassMonth(1)" title="Mes siguiente" ${monthKey >= maxMonth ? 'disabled' : ''}>›</button>
          </div>
        </div>
        <div class="daypass-calendar-weekdays">
          ${weekDays.map(day => `<span>${day}</span>`).join('')}
        </div>
        <div class="daypass-calendar-grid">
          ${calendarCells}
        </div>
      </div>
    `;
  }

  window.toggleDayPassDate = function(dateStr) {
    if (!db.isBusinessDayOpen(dateStr)) return;
    const list = state.booking.dayPassDates;
    const idx = list.indexOf(dateStr);
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(dateStr);
      list.sort();
    }
    state.booking.selectedDate = dateStr;
    state.booking.dayPassCalendarMonth = dateStr.slice(0, 7);
    state.booking.dayPassComparisonDismissed = false;
    renderBookingFlow();
  };

  window.shiftDayPassMonth = function(offset) {
    const [year, month] = state.booking.dayPassCalendarMonth.split('-').map(Number);
    const target = new Date(year, month - 1 + offset, 1);
    const targetKey = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}`;
    const minMonth = getCaracasDate().slice(0, 7);
    const maxMonth = addOneYear(getCaracasDate()).slice(0, 7);
    if (targetKey < minMonth || targetKey > maxMonth) return;
    state.booking.dayPassCalendarMonth = targetKey;
    state.booking.lastSocialFetchKey = '';
    renderBookingFlow();
  };

  window.clearDayPassDates = function() {
    state.booking.dayPassDates = [];
    state.booking.dayPassComparisonDismissed = false;
    renderBookingFlow();
  };

  function ensureExtraRoomOccupancyLoaded(fromDate, toDate) {
    if (!fromDate || !toDate || !db.isSupabaseConfigured()) return;
    const fetchKey = `extra|${fromDate}|${toDate}`;
    if (Object.prototype.hasOwnProperty.call(state.booking.extraRoomOccupancyCache, fetchKey)) {
      state.booking.lastExtraRoomFetchKey = fetchKey;
      return;
    }
    if (state.booking.isFetchingExtraRoom || state.booking.lastExtraRoomFetchKey === fetchKey) return;
    state.booking.isFetchingExtraRoom = true;
    state.booking.lastExtraRoomFetchKey = fetchKey;

    db.fetchOccupiedSlots(null, fromDate, toDate).then(rows => {
      const map = { beijing: {}, londres: {}, tokio: {}, berlin: {} };
      (rows || []).forEach(row => {
        if (!row || !row.space_id || !map[row.space_id] || !row.slot_date) return;
        const dateKey = String(row.slot_date).slice(0, 10);
        if (!map[row.space_id][dateKey]) map[row.space_id][dateKey] = [];
        if (Array.isArray(row.occupied_hours)) {
          row.occupied_hours.forEach(h => {
            const num = Number(h);
            if (!Number.isNaN(num) && !map[row.space_id][dateKey].includes(num)) {
              map[row.space_id][dateKey].push(num);
            }
          });
        }
      });
      Object.keys(map).forEach(sid => {
        Object.keys(map[sid]).forEach(dk => {
          map[sid][dk].sort((a, b) => a - b);
          db.remoteOccupancy[`${sid}:${dk}`] = map[sid][dk];
        });
      });
      state.booking.extraRoomOccupancyCache[fetchKey] = map;
      state.booking.isFetchingExtraRoom = false;
      if (state.currentView === 'booking' && state.booking.currentStep === 2 && state.booking.extraRoom.enabled) {
        renderBookingFlow();
      }
    }).catch(err => {
      state.booking.isFetchingExtraRoom = false;
      console.warn('No se pudo cargar ocupación mensual de salas adicionales:', err);
    });
  }

  function getExtraRoomOccupiedHours(spaceId, dateStr, windowKey) {
    if (!spaceId || !dateStr) return [];
    const cached = windowKey && state.booking.extraRoomOccupancyCache[windowKey];
    if (cached && cached[spaceId]) {
      return cached[spaceId][dateStr] || [];
    }
    return db.getOccupiedSlots(spaceId, dateStr) || [];
  }

  function getExtraRoomDayStats(spaceId, dateStr, windowKey) {
    if (!dateStr || !db.isBusinessDayOpen(dateStr)) {
      return { open: false, total: 0, occupied: [], free: 0, status: 'closed' };
    }
    const dayOfWeek = new Date(`${dateStr}T12:00:00`).getDay();
    const hoursForDay = db.getBusinessHours().find(h => h.day === dayOfWeek);
    if (!hoursForDay || !hoursForDay.abierto) {
      return { open: false, total: 0, occupied: [], free: 0, status: 'closed' };
    }
    const startH = Number(hoursForDay.open || 8);
    const endH = Number(hoursForDay.close || 20);
    const total = Math.max(endH - startH, 0);
    const rawOcc = getExtraRoomOccupiedHours(spaceId, dateStr, windowKey);
    const occupied = [...new Set(rawOcc.filter(h => h >= startH && h < endH))].sort((a, b) => a - b);
    const free = Math.max(total - occupied.length, 0);
    const status = occupied.length === 0 ? 'free' : (free === 0 ? 'full' : 'partial');
    return { open: true, startH, endH, total, occupied, free, status };
  }

  function formatOccupiedHourRanges(hours) {
    if (!hours || !hours.length) return '';
    const sorted = [...new Set(hours)].sort((a, b) => a - b);
    const ranges = [];
    let s = sorted[0];
    let p = sorted[0];
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] === p + 1) {
        p = sorted[i];
      } else {
        ranges.push([s, p + 1]);
        s = sorted[i];
        p = sorted[i];
      }
    }
    ranges.push([s, p + 1]);
    const labels = ranges.map(([a, b]) => `de ${String(a).padStart(2, '0')}:00 a ${String(b).padStart(2, '0')}:00`);
    if (labels.length === 1) return labels[0];
    return `${labels.slice(0, -1).join(', ')} y ${labels[labels.length - 1]}`;
  }

  function findNextOpenDayWithFreeRoomHours(spaceId, fromDate, windowKey) {
    const maxDate = addOneYear(getCaracasDate());
    let cursor = addDaysToIso(fromDate, 1);
    for (let i = 0; i < 31 && cursor <= maxDate; i++) {
      const st = getExtraRoomDayStats(spaceId, cursor, windowKey);
      if (st.open && st.free > 0) return cursor;
      cursor = addDaysToIso(cursor, 1);
    }
    return null;
  }

  function getExtraRoomMinHourlyRate(space) {
    if (!space) return 10;
    const rules = db.getPricingRules().filter(r => r.space_id === space.id && r.activo !== false && !r.requiere_asesor);
    let min = Infinity;
    rules.forEach(r => {
      if (r.tarifa_desde_umbral != null && Number(r.tarifa_desde_umbral) > 0) min = Math.min(min, Number(r.tarifa_desde_umbral));
      if (r.tarifa_1h != null && Number(r.tarifa_1h) > 0) min = Math.min(min, Number(r.tarifa_1h));
    });
    if (Number.isFinite(min)) return min;
    return Number(space.tarifa_hora || space.precio_hora || 15);
  }

  function formatShortDayChipLabel(dateStr) {
    const d = new Date(`${dateStr}T12:00:00`);
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return `${days[d.getDay()]} ${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]}`;
  }

  window.openExtraRoomPhotosLightbox = function(spaceId) {
    const sp = db.getSpace(spaceId);
    if (!sp) return;
    const photos = getSpacePhotos(sp);
    if (!photos.length) return;
    const cap = `Máx. ${sp.capacidad_max || sp.cap_maxima || 15} pers.`;
    const items = photos.map((src, i) => ({
      src,
      title: photos.length > 1 ? `${sp.nombre} · Foto ${i + 1}` : sp.nombre,
      spaceName: sp.nombre,
      description: sp.descripcion || '',
      capacity: cap,
      categoryLabel: 'Salas de Reuniones',
      navType: null,
      navId: null
    }));
    state.lightbox = { open: true, items, index: 0 };
    renderLightboxModal();
  };

  window.toggleExtraRoomCalendar = function() {
    state.booking.extraRoom.calendarOpen = !state.booking.extraRoom.calendarOpen;
    renderBookingFlow();
  };

  window.stepExtraRoomCalendarMonth = function(delta) {
    const todayMonth = getCaracasDate().slice(0, 7);
    const maxMonth = addOneYear(getCaracasDate()).slice(0, 7);
    const next = addMonthsToMonthKey(state.booking.extraRoom.calendarMonth || todayMonth, delta);
    if (next < todayMonth || next > maxMonth) return;
    state.booking.extraRoom.calendarMonth = next;
    state.booking.lastExtraRoomFetchKey = '';
    renderBookingFlow();
  };

  function renderExtraRoomMiniCalendar(spaceId, selectedDate, calendarMonth, windowKey) {
    const minDate = getCaracasDate();
    const maxDate = addOneYear(minDate);
    const minMonth = minDate.slice(0, 7);
    const maxMonth = maxDate.slice(0, 7);
    const [year, month] = calendarMonth.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    const mondayOffset = (firstDay.getDay() + 6) % 7;
    const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const daysMap = state.booking.extraRoom.daysMap || {};

    let cells = '';
    for (let i = 0; i < 42; i++) {
      const dayNum = i - mondayOffset + 1;
      if (dayNum < 1 || dayNum > daysInMonth) {
        cells += '<div class="er-cal-cell is-empty" aria-hidden="true"></div>';
        continue;
      }
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      const isPastDate = dateStr < minDate;
      const isOutOfRange = isPastDate || dateStr > maxDate;
      const isOpen = db.isBusinessDayOpen(dateStr);
      const isSel = !isOutOfRange && dateStr === selectedDate;
      const hasPickedHours = !isOutOfRange && Array.isArray(daysMap[dateStr]) && daysMap[dateStr].length > 0;
      const stats = (!isOutOfRange && isOpen) ? getExtraRoomDayStats(spaceId, dateStr, windowKey) : { status: 'closed', free: 0, occupied: [] };

      let cls = 'er-cal-cell';
      let micro = '';
      if (isOutOfRange) {
        cls += isPastDate ? ' is-closed is-past-day' : ' is-closed';
        micro = '';
      } else if (!isOpen) {
        cls += ' is-closed';
        micro = 'Cerrado';
      } else if (stats.status === 'full') {
        cls += ' is-full';
        micro = 'Llena';
      } else if (stats.status === 'partial') {
        cls += ' is-partial';
        micro = 'Parcial';
      } else {
        cls += ' is-free';
      }
      if (isSel) cls += ' is-selected';
      if (hasPickedHours) cls += ' has-hours';

      const disabledAttr = (isOutOfRange || !isOpen) ? 'disabled' : '';
      const tip = (!isOutOfRange && stats.occupied && stats.occupied.length)
        ? ` title="Ocupada ${formatOccupiedHourRanges(stats.occupied)}"`
        : '';

      cells += `
        <button type="button" class="${cls}" ${disabledAttr}${tip}
          onclick="window.changeExtraRoomDate('${dateStr}')"
          aria-label="${dateStr}${micro ? ': ' + micro : ''}" aria-pressed="${isSel}">
          <span class="er-cal-day">${dayNum}</span>
          ${micro ? `<span class="er-cal-micro">${micro}</span>` : (hasPickedHours ? `<span class="er-cal-micro is-picked">${daysMap[dateStr].length}h</span>` : '')}
        </button>
      `;
    }

    return `
      <div class="er-mini-calendar">
        <div class="er-cal-head">
          <button type="button" class="btn btn-outline btn-sm" onclick="window.stepExtraRoomCalendarMonth(-1)" ${calendarMonth <= minMonth ? 'disabled' : ''} aria-label="Mes anterior">‹</button>
          <strong>${monthNames[month - 1]} ${year}</strong>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.stepExtraRoomCalendarMonth(1)" ${calendarMonth >= maxMonth ? 'disabled' : ''} aria-label="Mes siguiente">›</button>
        </div>
        <div class="er-cal-weekdays">${weekDays.map(w => `<span>${w}</span>`).join('')}</div>
        <div class="er-cal-grid">${cells}</div>
        <div class="monthly-calendar-legend" aria-label="Leyenda de disponibilidad de sala">
          <span><i class="leg-dot is-free"></i>Disponible</span>
          <span><i class="leg-dot is-partial"></i>Parcialmente ocupada</span>
          <span><i class="leg-dot is-full"></i>Ocupada</span>
          <span><i class="leg-dot is-selected"></i>Seleccionada</span>
        </div>
      </div>
    `;
  }

  function renderDayPassExtraRoomBox(extra, eligibleExtraSpaces, extraSpace, windowKey) {
    const activeDate = extra.selectedDate;
    const selectedStats = getExtraRoomDayStats(extra.spaceId, activeDate, windowKey);
    const dayPassSorted = (state.booking.dayPassDates || []).slice().sort();
    const quickDates = dayPassSorted.includes(activeDate)
      ? dayPassSorted
      : (activeDate ? [activeDate, ...dayPassSorted].sort() : dayPassSorted);
    const showCal = Boolean(extra.calendarOpen || quickDates.length === 0);

    // Tarjetas visuales de salas
    const roomCardsHtml = `
      <div class="physical-units-grid extra-room-cards-grid">
        ${eligibleExtraSpaces.map(sp => {
          const isSel = sp.id === extra.spaceId;
          const thumb = getSpacePhotos(sp)[0];
          const minRate = getExtraRoomMinHourlyRate(sp);
          const maxCap = sp.capacidad_max || sp.cap_maxima || 15;
          const st = getExtraRoomDayStats(sp.id, activeDate, windowKey);
          const pillCls = st.status === 'full' ? 'is-busy' : (st.status === 'partial' ? 'is-partial' : 'is-free');
          const pillText = st.status === 'full'
            ? 'Ocupada'
            : (st.status === 'partial' ? `Parcial · ${st.free}h libres` : 'Libre');
          return `
            <div role="button" tabindex="0"
              class="unit-slot-card unit-visual-card ${st.status === 'full' ? 'is-busy-card' : 'is-available'} ${isSel ? 'is-selected' : ''}"
              onclick="window.changeExtraRoomSpace('${htmlEscape(sp.id)}')"
              onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.changeExtraRoomSpace('${htmlEscape(sp.id)}');}">
              <img class="unit-card-thumb" src="${htmlEscape(thumb)}" alt="${htmlEscape(sp.nombre)}" loading="lazy" />
              <div class="unit-card-content">
                <div class="unit-card-top-row">
                  <span class="unit-slot-name">${htmlEscape(sp.nombre)}</span>
                  <span class="unit-avail-pill ${pillCls}">${pillText}</span>
                </div>
                <span class="unit-card-price">Desde $${minRate}/h + IVA · Máx. ${maxCap} pers.</span>
                <div class="unit-card-bottom-row">
                  <span class="unit-slot-meta">${isSel ? 'Sala activa' : 'Tarifa regular por hora'}</span>
                  <button type="button" class="unit-card-photos-link" onclick="event.stopPropagation(); window.openExtraRoomPhotosLightbox('${htmlEscape(sp.id)}')">Ver fotos</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    // Chips rápidos de fecha + botón calendario del mes
    const dateChipsHtml = `
      <div class="er-date-selector">
        <div class="er-date-header">
          <span class="form-label" style="margin:0;">Fecha de uso de ${htmlEscape(extraSpace ? extraSpace.nombre : 'la sala')}</span>
          <button type="button" class="er-cal-toggle-btn" onclick="window.toggleExtraRoomCalendar()">
            ${showCal && quickDates.length > 0 ? 'Ocultar calendario del mes' : 'Ver calendario del mes'}
          </button>
        </div>
        ${quickDates.length ? `
          <div class="er-date-chips" role="tablist" aria-label="Días disponibles para sala adicional">
            ${quickDates.map(d => {
              const st = getExtraRoomDayStats(extra.spaceId, d, windowKey);
              const isAct = d === activeDate;
              const pickedCount = (extra.daysMap[d] || []).length;
              const dotCls = st.status === 'full' ? 'is-full' : (st.status === 'partial' ? 'is-partial' : 'is-free');
              return `
                <button type="button" class="er-date-chip ${isAct ? 'is-active' : ''}" role="tab" aria-selected="${isAct}"
                  onclick="window.changeExtraRoomDate('${d}')">
                  <i class="er-dot ${dotCls}" aria-hidden="true"></i>
                  <span>${htmlEscape(formatShortDayChipLabel(d))}</span>
                  ${pickedCount > 0 ? `<em class="er-chip-hrs">${pickedCount}h</em>` : ''}
                </button>
              `;
            }).join('')}
          </div>
        ` : ''}
        ${showCal ? renderExtraRoomMiniCalendar(extra.spaceId, activeDate, extra.calendarMonth, windowKey) : ''}
      </div>
    `;

    // Aviso posicional de ocupación (parcial o total)
    let occupancyNoticeHtml = '';
    if (selectedStats.status === 'full' && extraSpace) {
      const nextFreeDay = findNextOpenDayWithFreeRoomHours(extra.spaceId, activeDate, windowKey);
      const otherFreeRooms = eligibleExtraSpaces.filter(sp => sp.id !== extra.spaceId && getExtraRoomDayStats(sp.id, activeDate, windowKey).free > 0);
      occupancyNoticeHtml = `
        <div class="office-unavail-banner" role="alert" style="margin-bottom:0.75rem;">
          <div class="office-unavail-head">
            <span class="office-unavail-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
                <line x1="9.5" y1="14.5" x2="14.5" y2="19.5"></line>
                <line x1="14.5" y1="14.5" x2="9.5" y2="19.5"></line>
              </svg>
            </span>
            <div class="office-unavail-copy">
              <strong>${htmlEscape(extraSpace.nombre)} está completamente ocupada el ${formatIsoSlash(activeDate)}</strong>
              <p>${nextFreeDay ? `Próximo día hábil con cupo: ${htmlEscape(formatDateLong(nextFreeDay))}.` : 'Elige otra fecha en el calendario o prueba con otra sala disponible.'}</p>
            </div>
          </div>
          ${(nextFreeDay || otherFreeRooms.length) ? `
            <div class="office-unavail-actions">
              ${nextFreeDay ? `
                <button type="button" class="btn-unavail-quick" onclick="window.changeExtraRoomDate('${nextFreeDay}')">
                  Usar el ${htmlEscape(formatShortDayChipLabel(nextFreeDay))} →
                </button>
              ` : ''}
              ${otherFreeRooms.length ? `
                <div class="unavail-alt-offices">
                  <span>Salas libres el ${formatIsoShort(activeDate)}:</span>
                  <div class="unavail-alt-chips">
                    ${otherFreeRooms.map(sp => `
                      <button type="button" class="unavail-alt-chip" onclick="window.changeExtraRoomSpace('${htmlEscape(sp.id)}')">
                        ${htmlEscape(sp.nombre)} · Desde $${getExtraRoomMinHourlyRate(sp)}/h
                      </button>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>
      `;
    } else if (selectedStats.status === 'partial' && extraSpace) {
      occupancyNoticeHtml = `
        <div class="er-partial-notice" role="status">
          <strong>Horario ocupado:</strong> ${htmlEscape(extraSpace.nombre)} ya está reservada ${htmlEscape(formatOccupiedHourRanges(selectedStats.occupied))} el ${formatIsoSlash(activeDate)}.
        </div>
      `;
    }

    return `
      <div class="daypass-extra-room-box">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
          <strong style="font-size: 0.95rem;">Alquiler adicional de sala aparte (tarifa regular por hora)</strong>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.toggleDayPassExtraRoom(false)">Quitar sala adicional</button>
        </div>
        ${roomCardsHtml}
        ${dateChipsHtml}
        ${occupancyNoticeHtml}
        ${renderExtraRoomHourBlocks(extra.spaceId, activeDate, extra.daysMap[activeDate] || [], windowKey)}
      </div>
    `;
  }

  window.toggleDayPassExtraRoom = function(enabled) {
    state.booking.extraRoom.enabled = enabled;
    if (!enabled) {
      state.booking.extraRoom.daysMap = {};
      state.booking.extraRoom.calendarOpen = false;
    } else {
      const targetDate = state.booking.dayPassDates[0] || state.booking.selectedDate;
      state.booking.extraRoom.selectedDate = targetDate;
      state.booking.extraRoom.calendarMonth = (targetDate || getCaracasDate()).slice(0, 7);
    }
    renderBookingFlow();
  };

  window.changeExtraRoomSpace = function(spaceId) {
    state.booking.extraRoom.spaceId = spaceId;
    state.booking.extraRoom.daysMap = {};
    renderBookingFlow();
  };

  window.changeExtraRoomDate = function(dateStr) {
    if (!dateStr || !db.isBusinessDayOpen(dateStr)) {
      return;
    }
    state.booking.extraRoom.selectedDate = dateStr;
    state.booking.extraRoom.calendarMonth = dateStr.slice(0, 7);
    renderBookingFlow();
  };

  function renderUnifiedHourSlots({ dateStr, startHour, endHour, occupiedHours = [], selectedHours = [], onToggleFnName }) {
    const todayStr = getCaracasDate();
    const currentHour = getCaracasCurrentHour();
    const checkSvg = '<svg class="hour-slot-check" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';

    const buildSlotBtn = (h) => {
      const startTime = `${String(h).padStart(2, '0')}:00`;
      const endTime = `${String(h + 1).padStart(2, '0')}:00`;
      const rangeText = `${startTime} – ${endTime}`;
      const isPastHour = dateStr < todayStr || (dateStr === todayStr && h < currentHour);
      const isOcc = occupiedHours.includes(h);
      const isSel = !isPastHour && !isOcc && selectedHours.includes(h);

      if (isOcc) {
        return `<button type="button" class="hour-slot is-occupied" disabled title="Horario ocupado" aria-label="${rangeText} ocupado">${rangeText}</button>`;
      }
      if (isPastHour) {
        return `<button type="button" class="hour-slot is-past" disabled title="Horario pasado" aria-label="${rangeText} pasado">${rangeText}</button>`;
      }
      if (isSel) {
        return `<button type="button" class="hour-slot is-selected" onclick="window.${onToggleFnName}(${h})" aria-pressed="true" aria-label="${rangeText} seleccionado">${checkSvg}<span>${rangeText}</span></button>`;
      }
      return `<button type="button" class="hour-slot is-available" onclick="window.${onToggleFnName}(${h})" aria-pressed="false" aria-label="${rangeText} disponible">${rangeText}</button>`;
    };

    const allHours = [];
    for (let h = startHour; h < endHour; h++) {
      allHours.push(h);
    }
    const morningHours = allHours.filter(h => h < 12);
    const afternoonHours = allHours.filter(h => h >= 12);
    const showGroupLabels = morningHours.length > 0 && afternoonHours.length > 0;

    const groupsHtml = showGroupLabels
      ? `
        <div class="hour-group">
          <div class="hour-group-label">MAÑANA</div>
          <div class="hour-slots-grid">${morningHours.map(buildSlotBtn).join('')}</div>
        </div>
        <div class="hour-group">
          <div class="hour-group-label">TARDE / NOCHE</div>
          <div class="hour-slots-grid">${afternoonHours.map(buildSlotBtn).join('')}</div>
        </div>
      `
      : `<div class="hour-slots-grid">${allHours.map(buildSlotBtn).join('')}</div>`;

    return `
      <div class="hour-slots-wrapper">
        <div class="hour-slots-legend" aria-label="Leyenda de estados horarios">
          <span class="hour-legend-item"><i class="hour-legend-swatch is-available" aria-hidden="true"></i>Disponible</span>
          <span class="hour-legend-item"><i class="hour-legend-swatch is-selected" aria-hidden="true"></i>Seleccionada</span>
          <span class="hour-legend-item"><i class="hour-legend-swatch is-occupied" aria-hidden="true"></i>Ocupada</span>
        </div>
        ${groupsHtml}
      </div>
    `;
  }

  function renderExtraRoomHourBlocks(spaceId, dateStr, selectedHours, windowKey = null) {
    const occupied = getExtraRoomOccupiedHours(spaceId, dateStr, windowKey);
    if (!db.isBusinessDayOpen(dateStr)) {
      return `<div class="closed-day-message" role="status">Cerrado los domingos · Elige lunes a sábado.</div>`;
    }
    const dayOfWeek = new Date(`${dateStr}T12:00:00`).getDay();
    const hoursForDay = db.getBusinessHours().find(hour => hour.day === dayOfWeek) || { open: 8, close: 21 };
    return renderUnifiedHourSlots({
      dateStr,
      startHour: hoursForDay.open,
      endHour: hoursForDay.close,
      occupiedHours: occupied,
      selectedHours,
      onToggleFnName: 'toggleExtraRoomHour'
    });
  }

  window.toggleExtraRoomHour = function(hour) {
    const d = state.booking.extraRoom.selectedDate;
    if (!db.isBusinessDayOpen(d)) return;
    if (!state.booking.extraRoom.daysMap[d]) state.booking.extraRoom.daysMap[d] = [];
    const hrs = state.booking.extraRoom.daysMap[d];
    const idx = hrs.indexOf(hour);
    if (idx >= 0) {
      hrs.splice(idx, 1);
      if (!hrs.length) delete state.booking.extraRoom.daysMap[d];
    } else {
      hrs.push(hour);
      hrs.sort((a, b) => a - b);
    }
    renderBookingFlow();
  };

  function getRoomRatePillText(spaceId) {
    if (spaceId === 'gran-salon') {
      const tier = db.getMetropolisTier(state.booking.metropolisTier || 'hasta_25');
      if (!tier || tier.requiere_asesor) return `${tier ? tier.shortLabel : 'Más de 30 pers.'}: Cotización personalizada con asesor`;
      return `${tier.shortLabel}: Lun–Vie $${tier.lun_vie.tarifa_1h}/h (1h), $${tier.lun_vie.tarifa_desde_umbral}/h (desde ${tier.lun_vie.horas_umbral}h) · Sáb $${tier.sabado.tarifa_1h}/h (1h), $${tier.sabado.tarifa_desde_umbral}/h (desde ${tier.sabado.horas_umbral}h) + IVA`;
    }
    const rules = db.getPricingRules().filter(r => r.space_id === spaceId && r.activo !== false);
    const hasStandardRate = rules.some(r => (r.tipo_dia === 'lun_vie' || r.tipo_dia === 'sabado') && !r.requiere_asesor && r.tarifa_1h != null);
    if (!hasStandardRate) return 'Tarifa a confirmar con asesor';
    const rates = getSpaceRateSummary(spaceId);
    return `${rates.weekday} · ${rates.saturday}`;
  }

  // --- CALENDARIO MENSUAL FIJO (42 CELDAS) PARA SALAS Y METRÓPOLIS ---
  function renderRoomMonthlyCalendar(activeDateStr) {
    const minDate = getCaracasDate();
    const maxDate = addOneYear(minDate);
    const minMonth = minDate.slice(0, 7);
    const maxMonth = maxDate.slice(0, 7);
    let monthKey = state.booking.roomCalendarMonth || activeDateStr.slice(0, 7);
    if (monthKey < minMonth) monthKey = minMonth;
    if (monthKey > maxMonth) monthKey = maxMonth;
    state.booking.roomCalendarMonth = monthKey;

    const [year, month] = monthKey.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    const mondayOffset = (firstDay.getDay() + 6) % 7;
    const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const currentMonthLabel = formatMonthLabel(monthKey);
    const daysMap = state.booking.daysMap || {};

    let calendarCells = '';
    const cellCount = 42;
    const occupiedCells = mondayOffset + daysInMonth;
    for (let index = 0; index < mondayOffset; index++) {
      calendarCells += '<span class="daypass-calendar-empty" aria-hidden="true"></span>';
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isPast = dateKey < minDate;
      const isPastOrFuture = isPast || dateKey > maxDate;
      const isBusinessOpen = db.isBusinessDayOpen(dateKey);
      const isOpen = !isPastOrFuture && isBusinessOpen;
      const isActive = !isPastOrFuture && dateKey === activeDateStr;
      const selectedHours = !isPastOrFuture && Array.isArray(daysMap[dateKey]) ? daysMap[dateKey] : [];
      const hasHours = selectedHours.length > 0;

      const subContent = isPastOrFuture
        ? ''
        : (!isBusinessOpen
          ? '<small>Cerrado</small>'
          : (hasHours
            ? `<span class="calendar-hours-badge">${selectedHours.length}h</span>`
            : (isActive ? '<small>Activo</small>' : '')));

      calendarCells += `
        <button type="button"
          class="daypass-calendar-day ${isPast ? 'is-past-day' : ''} ${isActive ? 'is-active-day' : ''} ${hasHours ? 'has-selected-hours' : ''} ${!isOpen ? 'is-closed' : ''}"
          ${isOpen ? `onclick="window.selectRoomCalendarDate('${dateKey}')"` : 'disabled'}
          aria-pressed="${isActive}"
          aria-label="${dateKey}${hasHours ? `, ${selectedHours.length} horas seleccionadas` : ''}${!isOpen ? ', cerrado' : ''}">
          <span>${day}</span>
          ${subContent}
        </button>
      `;
    }
    for (let index = occupiedCells; index < cellCount; index++) {
      calendarCells += '<span class="daypass-calendar-empty" aria-hidden="true"></span>';
    }

    return `
      <div class="date-strip-container daypass-calendar calendar-card">
        <div class="date-strip-header">
          <div class="date-strip-title">📅 ${currentMonthLabel}</div>
          <div class="calendar-nav-controls">
            <button type="button" class="date-strip-nav-btn" onclick="window.shiftRoomCalendarMonth(-1)" title="Mes anterior" ${monthKey <= minMonth ? 'disabled' : ''}>‹</button>
            <button type="button" class="date-strip-nav-btn" onclick="window.shiftRoomCalendarMonth(1)" title="Mes siguiente" ${monthKey >= maxMonth ? 'disabled' : ''}>›</button>
          </div>
        </div>
        <div class="daypass-calendar-weekdays">
          ${weekDays.map(day => `<span>${day}</span>`).join('')}
        </div>
        <div class="daypass-calendar-grid">
          ${calendarCells}
        </div>
      </div>
    `;
  }

  window.selectRoomCalendarDate = function(dateStr) {
    if (dateStr < getCaracasDate() || dateStr > addOneYear(getCaracasDate()) || !db.isBusinessDayOpen(dateStr)) return;
    state.booking.selectedDate = dateStr;
    state.booking.roomCalendarMonth = dateStr.slice(0, 7);
    renderBookingFlow();
  };

  window.shiftRoomCalendarMonth = function(offset) {
    const baseMonth = state.booking.roomCalendarMonth || state.booking.selectedDate.slice(0, 7);
    const [year, month] = baseMonth.split('-').map(Number);
    const target = new Date(year, month - 1 + offset, 1);
    const targetKey = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}`;
    const minMonth = getCaracasDate().slice(0, 7);
    const maxMonth = addOneYear(getCaracasDate()).slice(0, 7);
    if (targetKey < minMonth || targetKey > maxMonth) return;
    state.booking.roomCalendarMonth = targetKey;
    renderBookingFlow();
  };

  function renderHourBlocks(spaceId, dateStr, selectedHours) {
    const occupied = db.getOccupiedSlots(spaceId, dateStr);
    const tipoDia = db.getTipoDia(dateStr);
    if (!db.isBusinessDayOpen(dateStr)) {
      const closedLabel = tipoDia === 'domingo_feriado' ? 'Cerrado los domingos' : 'Cerrado';
      return `<div class="closed-day-message" role="status">${closedLabel} · No se pueden seleccionar horas.</div>`;
    }
    const dayOfWeek = new Date(`${dateStr}T12:00:00`).getDay();
    const hoursForDay = db.getBusinessHours().find(hour => hour.day === dayOfWeek) || { open: 8, close: 21 };
    return renderUnifiedHourSlots({
      dateStr,
      startHour: hoursForDay.open,
      endHour: hoursForDay.close,
      occupiedHours: occupied,
      selectedHours,
      onToggleFnName: 'toggleHourBlock'
    });
  }

  window.toggleHourBlock = function(hour) {
    const d = state.booking.selectedDate;
    if (!db.isBusinessDayOpen(d)) return;
    if (!state.booking.daysMap[d]) state.booking.daysMap[d] = [];

    const hours = state.booking.daysMap[d];
    const idx = hours.indexOf(hour);

    if (idx >= 0) {
      hours.splice(idx, 1);
      if (hours.length === 0) delete state.booking.daysMap[d];
    } else {
      hours.push(hour);
      hours.sort((a, b) => a - b);
    }
    renderBookingFlow();
  };

  function getActiveCreditOptions() {
    const credit = state.booking.activeCredit;
    const base = {
      metropolisTier: state.booking.metropolisTier || 'hasta_25',
      peopleCount: state.booking.peopleCount || null
    };
    if (!credit) return base;
    return {
      ...base,
      credit,
      availableCreditHours: Math.max((credit.hours_total || 0) - (credit.hours_used || 0), 0)
    };
  }

  function renderSelectionSidebar(space) {
    const quote = db.calculateReservationQuote(space.id, state.booking.daysMap, getActiveCreditOptions());
    const b = state.booking;

    const daysKeys = Object.keys(b.daysMap).sort();
    let datesSummaryHtml = '';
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

    let offerCallouts = '';
    if (quote.creditHoursApplied > 0) {
      offerCallouts += `
        <div class="flat-rate-notice">
          🎟️ <strong>Bolsa de Horas:</strong> ${quote.creditHoursApplied} h cubiertas a $0.00${quote.excessHours > 0 ? ` · ${quote.excessHours} h excedentes a tarifa regular` : ''}.
        </div>
      `;
    }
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

    const maxCapSidebar = space.capacidad_max || space.cap_maxima || 1;
    const currentPeople = Math.min(b.peopleCount || 1, maxCapSidebar);
    b.peopleCount = currentPeople;
    const hasHours = daysKeys.some(d => (b.daysMap[d] || []).length > 0);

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
            <span>Subtotal horas a pagar:</span>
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
        <span class="selection-detail-val">${htmlEscape(space.nombre)}${space.id === 'gran-salon' ? ` · ${htmlEscape(db.getMetropolisTier(b.metropolisTier).shortLabel)}` : ''}<small class="selection-capacity-summary">${formatSpaceCapacity(space)}</small></span>
      </div>

      <div class="selection-detail-item" style="flex-direction: column; align-items: flex-start;">
        <span class="selection-detail-label">Fechas y horas:</span>
        <div style="font-size: 0.75rem; color: var(--color-neutral-dark); margin-top: 2px;">
          ${datesSummaryHtml}
        </div>
      </div>

      <div class="selection-detail-item" style="align-items: center;">
        <span class="selection-detail-label">Personas (Máx. ${space.capacidad_max || space.cap_maxima}):</span>
        <div class="persons-stepper-control">
          <button class="btn-person-step" onclick="window.stepPeople(-1)" aria-label="Reducir personas">-</button>
          <span class="persons-count-num" id="persons-count-num">${b.peopleCount}</span>
          <button class="btn-person-step" onclick="window.stepPeople(1)" aria-label="Aumentar personas">+</button>
        </div>
      </div>

      ${offerCallouts}

      ${priceDisplay}

      <button class="btn btn-primary" style="width: 100%; margin-top: 0.5rem;" onclick="window.advanceStep()" ${hasHours ? '' : 'disabled'}>
        ${hasHours ? 'Continuar a cotización →' : 'Elige al menos 1 hora'}
      </button>
    `;
  }

  window.stepPeople = function(delta) {
    const space = db.getSpace(state.booking.selectedSpaceId);
    if (!space) return;
    let next = (state.booking.peopleCount || 1) + delta;
    if (next < 1) next = 1;
    const maxCapacity = space.capacidad_max || space.cap_maxima;
    if (next > maxCapacity) {
      alert(`La capacidad máxima publicada de ${space.nombre} es de ${maxCapacity} personas.`);
      next = maxCapacity;
    }
    state.booking.peopleCount = next;
    if (space.id === 'gran-salon') {
      state.booking.metropolisTier = next > 30 ? 'mas_30' : (next > 25 ? 'hasta_30' : 'hasta_25');
    }
    renderBookingFlow();
  };

  function renderMobileBottomBar(space) {
    const quote = db.calculateReservationQuote(space.id, state.booking.daysMap, getActiveCreditOptions());
    const mobileVal = document.getElementById('mobile-bottom-total-val');
    const mobileBtn = document.getElementById('mobile-bottom-action-btn');
    const hasHours = Object.values(state.booking.daysMap || {}).some(h => h && h.length);

    if (mobileVal) {
      mobileVal.textContent = quote.requiresAdvisor ? 'A cotizar' : `$${quote.total.toFixed(2)}`;
    }
    if (mobileBtn) {
      mobileBtn.disabled = !hasHours;
      mobileBtn.textContent = hasHours ? 'Continuar a cotización →' : 'Elige 1 hora';
      mobileBtn.onclick = () => window.advanceStep();
    }
  }

  window.openRoomSwitcherModal = function() {
    const credit = state.booking.activeCredit;
    const spaces = db.getSpaces(true).filter(s =>
      OFFICIAL_SPACE_IDS.includes(s.id) && (!credit || (credit.eligible_space_ids || []).includes(s.id))
    );
    const currentId = state.booking.selectedSpaceId;

    const listHtml = spaces.map(s => `
      <div class="picker-card ${s.id === currentId ? 'is-selected' : ''}" style="margin-bottom: 0.5rem; cursor: pointer;" onclick="window.switchRoomTo('${s.id}')">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <strong style="font-size: 1rem;">${htmlEscape(s.id === 'area-social' ? `${s.nombre} (Eventos por hora)` : s.nombre)}</strong>
          <span class="badge badge-neutral">Máx. ${s.capacidad_max || s.cap_maxima}p</span>
        </div>
        <p class="selection-capacity-summary">${formatSpaceCapacity(s)}</p>
        <p style="font-size: 0.75rem; color: var(--color-neutral-muted); margin-top: 2px;">${htmlEscape(s.descripcion)}</p>
      </div>
    `).join('');

    const modalHtml = `
      <div class="modal-overlay active" id="room-switcher-modal">
        <div class="modal-box">
          <div class="modal-header">
            <h3 class="modal-title">Seleccionar otra sala</h3>
            <button class="btn-outline btn-sm" onclick="window.closeRoomSwitcherModal()">✕</button>
          </div>
          <div class="modal-body">${listHtml}</div>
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
    state.booking.bookingMode = 'hourly';
    state.booking.rentalType = 'hour';
    state.booking.isSocialEvent = (spaceId === 'area-social');
    state.booking.lastRoomFetchKey = '';
    const sp = db.getSpace(spaceId);
    if (sp) {
      const maxCap = sp.capacidad_max || sp.cap_maxima || 1;
      state.booking.peopleCount = Math.min(Math.max(state.booking.peopleCount || 2, 1), maxCap);
    }
    window.closeRoomSwitcherModal();
    renderBookingFlow();
  };

  // --- PASO 3: COTIZACIÓN ---
  function renderStep3(container) {
    if (state.booking.selectedPlanId) {
      renderPlanQuote(container);
      return;
    }
    const space = db.getSpace(state.booking.selectedSpaceId);
    const quote = db.calculateReservationQuote(space.id, state.booking.daysMap, getActiveCreditOptions());
    const b = state.booking;
    const metroTier = space.id === 'gran-salon' ? db.getMetropolisTier(b.metropolisTier, b.peopleCount) : null;
    const spaceDisplayLabel = metroTier ? `${space.nombre} (${metroTier.label})` : space.nombre;

    let rowsHtml = '';
    if (quote.requiresAdvisor) {
      rowsHtml = `
        <tr>
          <td><strong>Espacio solicitado</strong></td>
          <td>${htmlEscape(spaceDisplayLabel)} (${b.peopleCount} personas) · ${formatSpaceCapacity(space)}</td>
        </tr>
        <tr>
          <td><strong>Horas contratadas</strong></td>
          <td>${quote.totalHours} horas</td>
        </tr>
        <tr class="total-row">
          <td>Total a facturar</td>
          <td><span class="total-amount-display" style="font-size: 1.25rem; color: var(--color-primary-dark);">Cotización personalizada con asesor</span></td>
        </tr>
      `;
    } else {
      let breakdownRows = '';
      if (quote.creditHoursApplied > 0) {
        breakdownRows += `
          <tr class="highlight-offer">
            <td><strong>🎟️ Bolsa de horas abonadas aplicadas (${quote.creditHoursApplied} h)</strong></td>
            <td><strong>$0.00</strong></td>
          </tr>
        `;
      }
      quote.daysBreakdown.forEach(day => {
        if (day.billableHours === 0) {
          breakdownRows += `
            <tr>
              <td>Horas ${day.date} (${day.creditCoveredHours} h cubiertas con bolsa)</td>
              <td>$0.00</td>
            </tr>
          `;
          return;
        }
        const labelCount = day.creditCoveredHours > 0
          ? `${day.billableHours} h excedentes × $${day.ratePerHour}/h (de ${day.hoursCount} h totales)`
          : `${day.hoursCount} h × $${day.ratePerHour}/h`;
        breakdownRows += `
          <tr>
            <td>Horas ${day.date} (${labelCount})</td>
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
          <td>${htmlEscape(spaceDisplayLabel)} (Asistentes: ${b.peopleCount} personas) · ${formatSpaceCapacity(space)}</td>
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
            Paso 2: Desglose Oficial de Cotización
          </h2>
          <p style="font-size: 0.875rem; color: var(--color-neutral-muted);">
            Tarifas transparentes según la normativa de METRO-HUB. Con desglose detallado de IVA.
          </p>
        </div>

        <div class="quote-breakdown-card">
          <table class="quote-lines-table">
            <tbody>${rowsHtml}</tbody>
          </table>

          <div class="quote-iva-badge">
            <span>ℹ️</span>
            <span>
              <strong>Desglose fiscal:</strong> Alícuota de IVA del ${quote.ivaAlicuota}% calculada sobre el subtotal neto. Pagadero en divisas o Bolívares a la tasa oficial del BCV del día de facturación.
            </span>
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

  function renderPlanQuote(container) {
    const plan = db.getPlan(state.booking.selectedPlanId);
    if (!plan) throw new Error('No se encontró el plan seleccionado.');

    if (plan.tipo === 'por_dia') {
      const extra = state.booking.extraRoom;
      const quote = db.calculateDayPassQuote(state.booking.dayPassDates, extra.enabled ? extra : null);
      const extraSpace = extra.enabled ? db.getSpace(extra.spaceId) : null;
      const extraHours = Object.values(extra.daysMap || {}).reduce((s, h) => s + (h ? h.length : 0), 0);

      container.innerHTML = `
        <div class="booking-main-card">
          <div class="brand-bar-left" style="margin-bottom: 1.5rem;">
            <h2 class="section-title">Paso 2: Cotización Day Pass</h2>
            <p class="section-subtitle">Área Social (puestos flexibles) · ${quote.daysCount} ${quote.daysCount === 1 ? 'día' : 'días'}</p>
          </div>
          <div class="quote-breakdown-card">
            <table class="quote-lines-table"><tbody>
              <tr><td><strong>Modalidad</strong></td><td>${extra.enabled && extraHours > 0 ? 'Day Pass – Área Social + alquiler adicional de sala' : 'Day Pass – Área Social (no incluye salas de reuniones)'}</td></tr>
              <tr><td><strong>Días seleccionados</strong></td><td>${htmlEscape(state.booking.dayPassDates.slice().sort().join(', '))}</td></tr>
              <tr><td>Day Pass (${quote.daysCount} × $${quote.unitPrice.toFixed(2)})</td><td>$${quote.dayPassSubtotal.toFixed(2)} USD</td></tr>
              ${extra.enabled && extraHours > 0 ? (
                (quote.extraRoomQuote && Array.isArray(quote.extraRoomQuote.daysBreakdown) && quote.extraRoomQuote.daysBreakdown.length)
                  ? quote.extraRoomQuote.daysBreakdown.map(d => `
                      <tr>
                        <td>Alquiler adicional: ${htmlEscape(extraSpace.nombre)} (${formatIsoShort(d.date)} · ${d.hoursCount}h: ${d.hours.map(h => `${String(h).padStart(2, '0')}:00`).join(', ')}${d.flatRateApplied ? ' · Tarifa plana' : (d.offerApplied ? ' · Tarifa reducida' : '')})</td>
                        <td>+$${Number(d.daySubtotal || 0).toFixed(2)} USD</td>
                      </tr>
                    `).join('')
                  : `<tr><td>Alquiler adicional aparte: ${htmlEscape(extraSpace.nombre)} (${extraHours} h)</td><td>+$${quote.extraRoomSubtotal.toFixed(2)} USD</td></tr>`
              ) : ''}
              <tr><td><strong>Subtotal</strong></td><td><strong>$${quote.subtotal.toFixed(2)} USD</strong></td></tr>
              <tr><td>IVA (${quote.ivaAlicuota}%)</td><td>+$${quote.ivaMonto.toFixed(2)} USD</td></tr>
              <tr class="total-row"><td>Total USD</td><td><span class="total-amount-display">$${quote.total.toFixed(2)} USD</span></td></tr>
            </tbody></table>
            <div class="quote-iva-badge">El Day Pass no incluye salas. Si agregaste una sala aparte, se cotiza a tarifa regular por hora.</div>
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
              <button class="btn btn-outline" onclick="window.goToStep(2)">← Modificar fechas</button>
              <button class="btn btn-primary btn-lg" onclick="window.advanceStep()">Continuar a tus datos ${getIcon('arrow-right', 18)}</button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    const durationMonths = state.booking.durationMonths || 1;
    const endDate = db.computeMonthlyEndDate(state.booking.selectedDate, durationMonths);
    const isFreelancerFlex = plan.id === 'freelancer-flex';
    const isSharedDeskIndividual = plan.id === 'espacio-compartido-fijo';
    const isSharedTeam6 = plan.id === 'equipo-metrohub-6';
    const isOfficeFixedDesk = plan.id === 'escritorio-fijo-oficina-privada';
    const isPerDesk = isSharedDeskIndividual || isOfficeFixedDesk;
    const activeDesksCount = Math.max(Number(state.booking.desksCount || 1), 1);
    const extraDayPassDates = isFreelancerFlex ? (state.booking.flexExtraDayPassDates || []).slice().sort() : [];
    const unit = state.booking.selectedUnitId ? db.getPhysicalUnit(state.booking.selectedUnitId) : null;
    const quote = db.calculateMonthlyPlanQuote(plan.id, durationMonths, extraDayPassDates, {
      desksCount: activeDesksCount,
      unitId: unit ? unit.id : null
    });
    const hoursPerMonth = isPerDesk
      ? Number(plan.horas_sala_mes || 0) * activeDesksCount
      : Number(plan.horas_sala_mes || 0);
    const totalCredited = hoursPerMonth * durationMonths;
    const hoursCopy = hoursPerMonth > 0
      ? (durationMonths === 1
        ? `Incluye ${hoursPerMonth} ${hoursPerMonth === 1 ? 'hora' : 'horas'} de sala abonadas para canjear en Sala Beijing o Sala Londres.`
        : `Incluye ${totalCredited} horas de sala acumuladas (${hoursPerMonth}h/mes × ${durationMonths} meses) válidas hasta ${formatDateLong(endDate)} en Sala Beijing o Sala Londres.`)
      : '';
    const startMonth = state.booking.monthlyRangeStartMonth;
    const endMonth = state.booking.monthlyRangeEndMonth;
    const monthRangeText = startMonth === endMonth
      ? formatMonthLabel(startMonth)
      : `${formatMonthLabel(startMonth)} – ${formatMonthLabel(endMonth)}`;
    const extraMonthsLabel = formatExtraDayPassMonthsLabel(extraDayPassDates);
    const depositAmount = getRefundableDepositAmount(state.booking);
    const depositHtml = renderRefundableDepositBlock(depositAmount);

    container.innerHTML = `
      <div class="booking-main-card">
        <div class="brand-bar-left" style="margin-bottom: 1.5rem;">
          <h2 class="section-title">Paso 2: Cotización de Membresía</h2>
          <p class="section-subtitle">${htmlEscape(plan.nombre)} · ${formatDateRange(state.booking.selectedDate, endDate)}</p>
        </div>
        <div class="quote-breakdown-card">
          <div class="quote-summary-group">
            <table class="quote-lines-table"><tbody>
              <tr><td><strong>Frecuencia</strong></td><td>${htmlEscape(plan.frecuencia)}</td></tr>
              <tr><td><strong>Espacio</strong></td><td>${htmlEscape(plan.espacio)}</td></tr>
              ${unit ? `<tr><td><strong>Oficina asignada</strong></td><td>${htmlEscape(unit.nombre)}</td></tr>` : ''}
              ${(isPerDesk || isSharedTeam6) ? `<tr><td><strong>Escritorios reservados</strong></td><td>${activeDesksCount} ${activeDesksCount === 1 ? 'escritorio fijo' : 'escritorios fijos'}</td></tr>` : ''}
              <tr><td><strong>Duración</strong></td><td>${durationMonths} ${durationMonths === 1 ? 'mes' : 'meses'} (${formatDateRange(state.booking.selectedDate, endDate)})</td></tr>
              ${quote.extraDayPassCount > 0 ? `<tr><td><strong>Días adicionales Day Pass (${quote.extraDayPassCount})</strong></td><td>${htmlEscape(extraDayPassDates.join(', '))}</td></tr>` : ''}
              ${hoursPerMonth > 0 ? `<tr><td><strong>Bolsa de horas de sala incluidas</strong></td><td>${totalCredited} horas acumuladas (${hoursPerMonth}h/mes × ${durationMonths} meses · Sala Beijing y Sala Londres · válidas hasta ${formatDateLong(endDate)}) — Incluido ($0.00)</td></tr>` : ''}
              <tr><td>${isPerDesk
                ? `${activeDesksCount} ${activeDesksCount === 1 ? 'escritorio' : 'escritorios'} × $${quote.unitMonthlyPrice.toFixed(2)} × ${durationMonths} ${durationMonths === 1 ? 'mes' : 'meses'}`
                : (isFreelancerFlex ? `Freelancer Flex (${durationMonths} ${durationMonths === 1 ? 'mes' : 'meses'} · ${htmlEscape(monthRangeText)})` : `Mensualidad (${durationMonths} × $${quote.monthlyPrice.toFixed(2)})`)}</td><td>$${quote.monthlySubtotal.toFixed(2)} USD</td></tr>
              ${quote.extraDayPassCount > 0 ? `<tr><td>Días adicionales Day Pass (${quote.extraDayPassCount} × $${quote.extraDayPassUnitPrice} · ${htmlEscape(extraMonthsLabel)})</td><td>$${quote.extraDayPassSubtotal.toFixed(2)} USD</td></tr>` : ''}
              <tr style="border-top: 2px solid var(--color-neutral-border);"><td><strong>Subtotal</strong></td><td><strong>$${quote.subtotal.toFixed(2)} USD</strong></td></tr>
              <tr><td>IVA (${quote.ivaAlicuota}%)</td><td>+$${quote.ivaMonto.toFixed(2)} USD</td></tr>
              <tr class="total-row"><td>Total USD</td><td><span class="total-amount-display">$${quote.total.toFixed(2)} USD</span></td></tr>
            </tbody></table>
            ${depositHtml}
          </div>
          ${hoursCopy ? `<div class="quote-iva-badge">🎟️ ${htmlEscape(hoursCopy)}</div>` : ''}
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
            <button class="btn btn-outline" onclick="window.goToStep(2)">← Modificar fecha o modalidad</button>
            <button class="btn btn-primary btn-lg" onclick="window.advanceStep()">Continuar a tus datos ${getIcon('arrow-right', 18)}</button>
          </div>
        </div>
      </div>
    `;
  }

  // --- PASO 4: DATOS DEL CLIENTE (AUTENTICADO CON SUPABASE) ---
  function renderStep4(container) {
    const cust = state.booking.customer;
    const space = db.getSpace(state.booking.selectedSpaceId);
    const plan = state.booking.selectedPlanId ? db.getPlan(state.booking.selectedPlanId) : null;
    const planBounds = plan ? db.getPlanPeopleBounds(plan.id, state.booking.selectedUnitId, state.booking.desksCount) : { min: 1, max: 1, defaultVal: 1 };
    const maxPeople = space
      ? Number(space.capacidad_max || space.cap_maxima || 1)
      : planBounds.max;
    const minPeople = space ? 1 : planBounds.min;
    const isDeskBasedPlan = plan && ['espacio-compartido-fijo', 'escritorio-fijo-oficina-privada', 'equipo-metrohub-6'].includes(plan.id);
    if (isDeskBasedPlan && (!state.booking.peopleCount || state.booking.peopleCount < minPeople || state.booking.peopleCount > maxPeople)) {
      state.booking.peopleCount = planBounds.defaultVal || maxPeople;
    } else {
      state.booking.peopleCount = Math.min(Math.max(state.booking.peopleCount || planBounds.defaultVal || minPeople, minPeople), maxPeople);
    }

    const isAuthenticated = Boolean(state.session && state.session.user);
    if (isAuthenticated) {
      prefillCustomerFromProfile();
    }

    const defaultName = (state.profile && (state.profile.full_name || state.profile.nombre)) || cust.nombre || '';
    const defaultEmail = (state.profile && state.profile.email) || (state.session && state.session.user && state.session.user.email) || cust.email || '';
    const defaultPhone = (state.profile && (state.profile.phone || state.profile.telefono)) || cust.telefono || '';
    const rawDoc = (state.profile && (state.profile.document_id || state.profile.cedula)) || cust.cedula || '';
    const savedDocument = String(rawDoc).match(/^([VEJ])-(\d+)$/);
    const documentPrefix = savedDocument ? savedDocument[1] : 'V';
    const documentDigits = savedDocument ? savedDocument[2] : '';

    const authGateHtml = !isAuthenticated ? `
      <div class="auth-step-banner">
        <div>
          <strong class="auth-step-banner-title">Inicia sesión o crea tu cuenta para enviar tu solicitud</strong>
          <p class="auth-step-banner-text">
            Tu cotización está guardada. Al autenticarte completaremos tus datos automáticamente y podrás hacer seguimiento y canjear horas de sala en <strong>Mis Reservas</strong>.
          </p>
        </div>
        <div class="auth-step-banner-actions">
          <button type="button" class="btn btn-primary" onclick="window.openAuthModal('login')">Iniciar sesión</button>
          <button type="button" class="btn btn-outline" onclick="window.openAuthModal('register')">Crear cuenta</button>
        </div>
      </div>
    ` : `
      <div class="credit-booking-banner" style="margin-bottom: 1.25rem;">
        <span>Conectado como <strong>${htmlEscape(defaultName || defaultEmail)}</strong> (${htmlEscape(defaultEmail)})</span>
      </div>
    `;

    const documentFieldHtml = `
      <div class="form-group">
        <label class="form-label" for="inp-doc-digits">Cédula / RIF</label>
        <div class="document-composite">
          <select id="inp-doc-prefix" aria-label="Tipo de documento">
            ${['V', 'E', 'J'].map(prefix => `<option value="${prefix}" ${prefix === documentPrefix ? 'selected' : ''}>${prefix}-</option>`).join('')}
          </select>
          <input id="inp-doc-digits" type="text" inputmode="numeric" maxlength="9" placeholder="12345678" value="${htmlEscape(documentDigits)}" required />
        </div>
        <span class="field-error-msg" id="err-docid"></span>
      </div>
    `;

    container.innerHTML = `
      <div class="booking-main-card">
        <div class="brand-bar-left" style="margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; text-transform: uppercase;">Paso 3: Confirma tus datos</h2>
          <p style="font-size: 0.875rem; color: var(--color-neutral-muted);">
            Verifica tus datos para emitir el código de solicitud MH-XXXX y vincularlo a tu cuenta METRO-HUB.
          </p>
          ${space ? `<p class="selection-capacity-summary">${formatSpaceCapacity(space)}</p>` : ''}
        </div>
        ${authGateHtml}
        <form onsubmit="window.handleAuthenticatedBookingSubmit(event)">
          <div class="form-grid two-cols" style="margin-bottom: 1rem;">
            <div class="form-group">
              <label class="form-label" for="inp-fullname">Nombre completo</label>
              <input class="form-control" id="inp-fullname" value="${htmlEscape(defaultName)}" minlength="2" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="inp-email">Correo electrónico</label>
              <input class="form-control" id="inp-email" type="email" value="${htmlEscape(defaultEmail)}" ${isAuthenticated ? 'readonly' : ''} required />
            </div>
          </div>
          <div class="form-grid two-cols" style="margin-bottom: 1rem;">
            <div class="form-group">
              <label class="form-label" for="inp-phone">Teléfono (WhatsApp)</label>
              <input class="form-control" id="inp-phone" type="tel" inputmode="tel" maxlength="13" placeholder="+584242838757" value="${htmlEscape(defaultPhone)}" required />
              <span class="field-counter" id="phone-counter">${defaultPhone.length}/13</span>
              <span class="field-error-msg" id="err-phone"></span>
            </div>
            ${documentFieldHtml}
          </div>
          <div class="form-group" style="margin-bottom: 1rem;">
            <label class="form-label" for="inp-people">Personas ${maxPeople > 1 ? `(1 a ${maxPeople})` : ''}</label>
            <input class="form-control" id="inp-people" type="number" min="${minPeople}" max="${maxPeople}" value="${state.booking.peopleCount}" required />
            <span class="field-error-msg" id="err-people"></span>
          </div>
          <div class="form-group" style="margin-top: 1rem;">
            <label class="form-label" for="inp-comments">Comentarios o requerimientos adicionales</label>
            <textarea class="form-control" id="inp-comments" rows="3" maxlength="500">${htmlEscape(cust.comments)}</textarea>
          </div>
          <label style="display: flex; align-items: flex-start; gap: 0.6rem; margin-top: 1.5rem; font-size: 0.85rem;">
            <input type="checkbox" id="inp-terms" required />
            <span>Acepto los <a href="#" onclick="window.openTermsModal(); return false;" style="text-decoration: underline; color: var(--color-primary-dark);">Términos y Condiciones</a> de METRO-HUB.</span>
          </label>
          <p class="field-error-msg" id="booking-submit-error" aria-live="polite"></p>
          <div style="display: flex; justify-content: space-between; gap: 1rem; margin-top: 1.5rem; flex-wrap: wrap;">
            <button type="button" class="btn btn-outline" onclick="window.goToStep(3)">← Volver a cotización</button>
            <button type="submit" class="btn btn-primary btn-lg" id="booking-submit-button">
              ${isAuthenticated ? 'Confirmar solicitud' : 'Iniciar sesión y enviar'}
            </button>
          </div>
        </form>
      </div>
    `;
    initializeCustomerFieldValidation();
  }

  function isValidDocumentId(prefix, digits) {
    if (prefix === 'J') return /^\d{8,9}$/.test(digits);
    return /^[VE]$/.test(prefix) && /^\d{6,9}$/.test(digits);
  }

  function initializeCustomerFieldValidation() {
    const phone = document.getElementById('inp-phone');
    const phoneCounter = document.getElementById('phone-counter');
    const phoneError = document.getElementById('err-phone');
    const documentPrefix = document.getElementById('inp-doc-prefix');
    const documentDigits = document.getElementById('inp-doc-digits');
    const documentError = document.getElementById('err-docid');

    if (phone) {
      const sanitizePhone = () => {
        const sanitized = phone.value.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
        phone.value = sanitized.slice(0, 13);
        if (phoneCounter) phoneCounter.textContent = `${phone.value.length}/13`;
        const valid = phone.value.length >= 10 && phone.value.length <= 13;
        if (phone.value && !valid) {
          setError(phone, phoneError, 'El teléfono debe tener entre 10 y 13 caracteres.');
        } else {
          clearError(phone, phoneError);
          phone.classList.remove('is-valid');
        }
      };
      phone.addEventListener('input', sanitizePhone);
      phone.addEventListener('paste', event => {
        event.preventDefault();
        const pasted = event.clipboardData ? event.clipboardData.getData('text') : '';
        const start = phone.selectionStart || 0;
        const end = phone.selectionEnd || start;
        phone.setRangeText(pasted, start, end, 'end');
        sanitizePhone();
      });
      sanitizePhone();
    }

    if (documentPrefix && documentDigits) {
      const normalizeDocument = () => {
        documentDigits.value = documentDigits.value.replace(/\D/g, '').slice(0, 9);
        const digits = documentDigits.value;
        const valid = isValidDocumentId(documentPrefix.value, digits);
        if (digits && !valid) {
          setError(documentDigits, documentError, documentPrefix.value === 'J'
            ? 'El RIF jurídico debe tener entre 8 y 9 dígitos.'
            : 'V- y E- deben tener entre 6 y 9 dígitos.');
        } else {
          clearError(documentDigits, documentError);
        }
      };
      documentDigits.addEventListener('input', normalizeDocument);
      documentDigits.addEventListener('blur', normalizeDocument);
      documentPrefix.addEventListener('change', normalizeDocument);
      normalizeDocument();
    }
  }

  window.validatePeople = function(inp) {
    const space = db.getSpace(state.booking.selectedSpaceId);
    const plan = state.booking.selectedPlanId ? db.getPlan(state.booking.selectedPlanId) : null;
    const val = parseInt(inp.value, 10);
    const err = document.getElementById('err-people');
    const planBounds = plan ? db.getPlanPeopleBounds(plan.id, state.booking.selectedUnitId, state.booking.desksCount) : { min: 1, max: 1 };
    const minPeople = space ? 1 : planBounds.min;
    const maxPeople = space ? Number(space.capacidad_max || space.cap_maxima || 1) : planBounds.max;
    if (isNaN(val) || val < minPeople) {
      setError(inp, err, `Debes ingresar al menos ${minPeople} persona(s).`);
      return false;
    }
    if (val > maxPeople) {
      setError(inp, err, `La cantidad de personas no puede exceder ${maxPeople}.`);
      return false;
    }
    clearError(inp, err);
    state.booking.peopleCount = val;
    if (space && space.id === 'gran-salon') {
      state.booking.metropolisTier = val > 30 ? 'mas_30' : (val > 25 ? 'hasta_30' : 'hasta_25');
    }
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

  window.handleAuthenticatedBookingSubmit = async function(e) {
    e.preventDefault();
    const errorEl = document.getElementById('booking-submit-error');
    if (!state.session || !state.session.user) {
      openAuthModal('login');
      return;
    }

    const inpDocPrefix = document.getElementById('inp-doc-prefix');
    const inpDocDigits = document.getElementById('inp-doc-digits');
    const inpPhone = document.getElementById('inp-phone');
    const inpPeople = document.getElementById('inp-people');
    const inpTerms = document.getElementById('inp-terms');
    const docId = `${inpDocPrefix.value}-${inpDocDigits.value.trim()}`;
    const validDocId = isValidDocumentId(inpDocPrefix.value, inpDocDigits.value.trim());
    const v5 = window.validatePeople(inpPeople);
    const submitButton = document.getElementById('booking-submit-button');

    const nombre = (document.getElementById('inp-fullname').value || '').trim();
    const email = ((state.session && state.session.user && state.session.user.email) || document.getElementById('inp-email').value || '').trim().toLowerCase();
    const telefono = (inpPhone ? inpPhone.value : '').trim();
    state.booking.customer.nombre = nombre;
    state.booking.customer.email = email;
    state.booking.customer.telefono = telefono;
    state.booking.customer.cedula = docId;

    const validPhone = telefono.length >= 10 && telefono.length <= 13;

    if (!validDocId || !validPhone || !v5 || !inpTerms.checked || !nombre || !email) {
      errorEl.textContent = !validDocId
        ? 'Ingresa V-/E- con 6 a 9 dígitos o J- con 8 a 9 dígitos.'
        : (!validPhone
          ? 'El teléfono debe tener entre 10 y 13 caracteres.'
          : (!v5 ? 'Verifica el número de personas.' : 'Completa todos tus datos y acepta los términos.'));
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Guardando reserva...';
    errorEl.textContent = '';

    const plan = state.booking.selectedPlanId ? db.getPlan(state.booking.selectedPlanId) : null;
    const extra = state.booking.extraRoom;
    const isPerDeskSubmit = plan && ['espacio-compartido-fijo', 'escritorio-fijo-oficina-privada'].includes(plan.id);
    const isOfficeSubmit = plan && ['oficinas-privadas', 'escritorio-fijo-oficina-privada', 'equipo-metrohub-4'].includes(plan.id);
    const activeDesksSubmit = Math.max(Number(state.booking.desksCount || 1), 1);
    const hoursPerMonthSubmit = plan && plan.tipo === 'mensual'
      ? (isPerDeskSubmit ? Number(plan.horas_sala_mes || 0) * activeDesksSubmit : Number(plan.horas_sala_mes || 0))
      : 0;
    const payload = {
      tipo: plan ? (plan.tipo === 'por_dia' ? 'day' : 'month') : 'hour',
      plan_id: plan ? plan.id : null,
      unit_id: isOfficeSubmit ? state.booking.selectedUnitId : null,
      desks_count: activeDesksSubmit,
      full_office: Boolean(plan && plan.id === 'oficinas-privadas'),
      office_modality: isOfficeSubmit ? (state.booking.officeModality || 'full') : null,
      duracion_meses: plan && plan.tipo === 'mensual' ? state.booking.durationMonths : 1,
      meses: plan && plan.tipo === 'mensual' ? state.booking.durationMonths : 1,
      horas_sala_mes: hoursPerMonthSubmit,
      horas_sala_totales: hoursPerMonthSubmit * (plan && plan.tipo === 'mensual' ? state.booking.durationMonths : 1),
      horas_sala_disponibles: hoursPerMonthSubmit * (plan && plan.tipo === 'mensual' ? state.booking.durationMonths : 1),
      dayPassDates: plan && plan.tipo === 'por_dia' ? state.booking.dayPassDates : null,
      extraDayPassDates: plan && plan.id === 'freelancer-flex' ? (state.booking.flexExtraDayPassDates || []) : [],
      extraRoom: plan && plan.tipo === 'por_dia' && extra.enabled ? extra : null,
      fecha_inicio: state.booking.selectedDate,
      space_id: plan ? null : state.booking.selectedSpaceId,
      metropolis_tier: (!plan && state.booking.selectedSpaceId === 'gran-salon') ? state.booking.metropolisTier : null,
      daysMap: state.booking.daysMap,
      credit: null,
      personas: state.booking.peopleCount,
      cliente_nombre: nombre,
      cliente_email: email,
      cliente_telefono: telefono,
      cliente_cedula: docId,
      cliente_tipo: 'individual',
      comentarios: document.getElementById('inp-comments').value
    };

    try {
      const result = await db.createReservation(payload);
      if (result.error) throw new Error(result.error);
      state.booking.confirmedReservation = result.reservation;
      state.booking.activeCredit = null;
      state.booking.currentStep = 5;
      renderBookingFlow();
    } catch (error) {
      errorEl.textContent = translateAuthError(error);
      submitButton.disabled = false;
      submitButton.textContent = 'Confirmar solicitud';
    }
  };

  // --- PASO 5: CONFIRMACIÓN ---
  function renderStep5(container) {
    const res = state.booking.confirmedReservation;
    if (!res) {
      navigateTo('home', 'section-spaces');
      return;
    }
    const reservedSpace = res.space_id ? db.getSpace(res.space_id) : null;
    const reservedPlan = res.plan_id ? db.getPlan(res.plan_id) : null;
    const reservationMonths = Number(res.meses || res.duracion_meses || 1);
    const reservationHoursPerMonth = Number(res.horas_sala_mes || (reservedPlan && reservedPlan.horas_sala_mes) || 0);
    const reservationTotalHours = Number(res.horas_sala_totales || reservationHoursPerMonth * reservationMonths);
    const reservationAvailableHours = Number(res.horas_sala_disponibles ?? reservationTotalHours);
    const depositAmount = getRefundableDepositAmount(res);
    const depositHtml = renderRefundableDepositBlock(depositAmount, { confirmation: true });

    const phoneWhatsapp = '584242838757';
    const msg = encodeURIComponent(
      `¡Hola METRO-HUB! Acabo de registrar mi reserva con código ${res.codigo}.\n` +
      `• Espacio / Plan: ${res.space_name}${res.unit_name ? ` (${res.unit_name})` : ''}\n` +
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
          <span class="confirmation-code-val">${htmlEscape(res.codigo)}</span>
        </div>

        <div>
          <span class="advisor-status-badge">
            ⏳ Pendiente de confirmación por un asesor
          </span>
        </div>

        ${reservedPlan && reservedPlan.tipo === 'mensual' && reservationHoursPerMonth > 0 ? `
          <div class="quote-iva-badge" style="max-width: 540px; margin: 0 auto 1.25rem; text-align: left;">
            🎟️ <strong>Bolsa de Horas de Sala:</strong> <strong>${reservationTotalHours} horas acumuladas</strong> (${reservationHoursPerMonth}h/mes × ${reservationMonths} meses), disponibles: ${reservationAvailableHours} h (${htmlEscape(res.cliente_email)}).
          </div>
        ` : ''}

        <div style="background-color: var(--color-neutral-bg); border-radius: var(--radius-lg); padding: 1.5rem; max-width: 540px; margin: ${depositAmount > 0 ? '0 auto' : '0 auto 2rem'}; text-align: left; border: 1px solid var(--color-neutral-border);">
          <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--color-neutral-border-subtle); padding-bottom: 0.5rem; margin-bottom: 0.75rem;">
            <strong>Espacio / Plan:</strong>
            <span>${htmlEscape(res.space_name)}${res.unit_name ? ` · ${htmlEscape(res.unit_name)}` : ''} (${res.personas} pers.)${reservedSpace ? `<br><small>${formatSpaceCapacity(reservedSpace)}</small>` : ''}</span>
          </div>
          <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--color-neutral-border-subtle); padding-bottom: 0.5rem; margin-bottom: 0.75rem;">
            <strong>Cliente:</strong>
            <span>${htmlEscape(res.cliente_nombre)} (${htmlEscape(res.cliente_email)})</span>
          </div>
          <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--color-neutral-border-subtle); padding-bottom: 0.5rem; margin-bottom: 0.75rem;">
            <strong>Teléfono:</strong>
            <span>${htmlEscape(res.cliente_telefono)}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <strong>Total estimado (con IVA 16%):</strong>
            <span style="font-weight: 800; color: var(--color-neutral-dark);">$${res.total.toFixed(2)} USD</span>
          </div>
          ${reservedPlan && reservedPlan.tipo === 'mensual' ? `
            <div style="display:flex; justify-content:space-between; border-top:1px solid var(--color-neutral-border-subtle); padding-top:.75rem; margin-top:.75rem;">
              <strong>Vigencia:</strong>
              <span>${htmlEscape(formatReservationDate(res.fecha_inicio))} al ${htmlEscape(formatReservationDate(res.fecha_fin))} (${reservationMonths} ${reservationMonths === 1 ? 'mes' : 'meses'})</span>
            </div>
          ` : ''}
          ${Array.isArray(res.extra_daypass_dates) && res.extra_daypass_dates.length ? `
            <div style="display:flex; justify-content:space-between; gap:1rem; border-top:1px solid var(--color-neutral-border-subtle); padding-top:.75rem; margin-top:.75rem;">
              <strong>Días adicionales Day Pass (${res.extra_daypass_dates.length}):</strong>
              <span style="text-align:right;">${htmlEscape(res.extra_daypass_dates.join(', '))}</span>
            </div>
          ` : ''}
        </div>
        ${depositHtml}

        <div style="display: flex; justify-content: center; flex-wrap: wrap; gap: 1rem; margin-top: 1.5rem;">
          <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-lg">
            ${getIcon('whatsapp', 20)} Hablar con un asesor por WhatsApp
          </a>
          <button class="btn btn-outline btn-lg" onclick="window.print()">
            ${getIcon('printer', 18)} Imprimir Comprobante
          </button>
        </div>

        <div style="margin-top: 2.5rem; display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap;">
          <button class="btn btn-outline btn-sm" onclick="window.openMyReservationsWithCode('${htmlEscape(res.codigo)}','${htmlEscape(res.cliente_email)}')">
            Consultar en Mis Reservas
          </button>
          <button class="btn btn-outline btn-sm" onclick="navigateTo('landing')">
            Volver al inicio
          </button>
        </div>
      </div>
    `;
  }

  window.openMyReservationsWithCode = async function(codigo, email) {
    state.reservationsLookup.codigo = codigo || '';
    state.reservationsLookup.email = email || '';
    navigateTo('reservations');
    if (codigo && email) {
      await performReservationLookup(codigo, email);
    }
  };

  window.goToStep = function(stepNum) {
    if (stepNum <= 1) {
      window.goBackFromAvailability();
      return;
    }
    if (stepNum === 5 && !state.booking.confirmedReservation) {
      return;
    }
    state.booking.currentStep = stepNum;
    renderBookingFlow();
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  window.advanceStep = function() {
    const step = state.booking.currentStep;
    if (step === 1 && !state.booking.selectedSpaceId && !state.booking.selectedPlanId) {
      return;
    }
    if (step === 2) {
      if (state.booking.selectedPlanId) {
        const plan = db.getPlan(state.booking.selectedPlanId);
        if (plan && plan.tipo === 'por_dia' && !state.booking.dayPassDates.length) {
          alert('Selecciona al menos 1 día para tu Day Pass.');
          return;
        }
        if (plan && ['espacio-compartido-fijo', 'equipo-metrohub-6'].includes(plan.id)) {
          const startDate = state.booking.selectedDate;
          const endDate = db.computeMonthlyEndDate(startDate, state.booking.durationMonths || 1);
          const avail = db.getCachedDeskAvailability('shared_zone', 'espacio-compartido', startDate, endDate);
          if (!avail || avail.available_desks <= 0 || state.booking.desksCount > avail.available_desks) {
            alert(`Solo quedan ${avail ? avail.available_desks : 0} escritorio(s) disponible(s) en la Zona Compartida para estas fechas.`);
            return;
          }
        } else if (plan && ['oficinas-privadas', 'escritorio-fijo-oficina-privada', 'equipo-metrohub-4'].includes(plan.id)) {
          const startDate = state.booking.selectedDate;
          const endDate = db.computeMonthlyEndDate(startDate, state.booking.durationMonths || 1);
          if (!state.booking.selectedUnitId) {
            alert('Selecciona una oficina disponible antes de continuar.');
            return;
          }
          const avail = db.getCachedDeskAvailability('office', state.booking.selectedUnitId, startDate, endDate);
          if (plan.id === 'escritorio-fijo-oficina-privada') {
            if (!avail || avail.available_desks <= 0 || state.booking.desksCount > avail.available_desks) {
              alert(`Solo quedan ${avail ? avail.available_desks : 0} escritorio(s) disponible(s) en esta oficina.`);
              return;
            }
          } else if (!avail || !avail.full_office_available) {
            alert('La oficina seleccionada no está disponible completa en estas fechas.');
            return;
          }
        }
      } else {
        const hasHours = Object.values(state.booking.daysMap || {}).some(h => h && h.length);
        if (!hasHours) {
          alert('Selecciona al menos una hora disponible.');
          return;
        }
      }
    }
    if (step < 5) {
      window.goToStep(step + 1);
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

  // --- VISTA MIS RESERVAS (CONSULTA POR CÓDIGO + CORREO + BOLSA DE HORAS) ---
  async function performReservationLookup(codigo, email) {
    state.reservationsLookup.codigo = codigo;
    state.reservationsLookup.email = email;
    state.reservationsLookup.searched = true;
    state.reservationsLookup.error = '';
    try {
      const res = await db.lookupReservationByCode(codigo, email);
      state.reservationsLookup.result = res;
      if (!res.found) {
        state.reservationsLookup.error = 'No encontramos ninguna reserva con ese código y correo.';
      }
    } catch (error) {
      state.reservationsLookup.error = translateAuthError(error);
    }
    renderReservations();
  }

  window.handleReservationLookupSubmit = async function(event) {
    event.preventDefault();
    const codigo = document.getElementById('lookup-code').value.trim().toUpperCase();
    const email = document.getElementById('lookup-email').value.trim().toLowerCase();
    await performReservationLookup(codigo, email);
  };

  function getReservationTypeLabel(type) {
    if (type === 'canje_horas') return 'Canje de horas';
    if (type === 'mensual') return 'Membresía mensual';
    return 'Alquiler puntual';
  }

  function formatWalletDate(dateStr) {
    if (!dateStr) return '—';
    const clean = String(dateStr).slice(0, 10);
    const parts = clean.split('-');
    if (parts.length !== 3) return clean;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function formatHourRange(h) {
    const num = Number(h);
    return `${String(num).padStart(2, '0')}:00–${String(num + 1).padStart(2, '0')}:00`;
  }

  function formatHoursRangesList(hoursArr) {
    if (!Array.isArray(hoursArr) || !hoursArr.length) return '';
    return hoursArr.slice().sort((a, b) => Number(a) - Number(b)).map(formatHourRange).join(' · ');
  }

  function formatRedemptionScheduleLines(r) {
    const daysMap = r && r.days_map && typeof r.days_map === 'object' ? r.days_map : {};
    const entries = Object.entries(daysMap)
      .filter(([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && Array.isArray(v) && v.length)
      .sort(([a], [b]) => a.localeCompare(b));
    if (!entries.length) {
      const dateLabel = r.start_date === r.end_date
        ? formatWalletDate(r.start_date)
        : `${formatWalletDate(r.start_date)} al ${formatWalletDate(r.end_date)}`;
      return [`<span>${htmlEscape(dateLabel)}</span>`];
    }
    return entries.map(([dateKey, slots]) =>
      `<span class="reservation-schedule-line"><strong>${htmlEscape(formatWalletDate(dateKey))}:</strong> ${htmlEscape(formatHoursRangesList(slots))}</span>`
    );
  }

  function getTotalRedemptionHours(r) {
    if (Number(r.hours_count) > 0) return Number(r.hours_count);
    const daysMap = r && r.days_map && typeof r.days_map === 'object' ? r.days_map : {};
    return Object.entries(daysMap)
      .filter(([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && Array.isArray(v))
      .reduce((sum, [, v]) => sum + v.length, 0);
  }

  async function renderReservations() {
    const container = document.getElementById('reservations-content-area');
    if (!container) return;

    if (!state.session || !state.session.user) {
      container.innerHTML = `
        <div class="booking-container" style="max-width: var(--max-width-container); margin: 0 auto;">
          <div class="booking-main-card" style="text-align: center; padding: 2.5rem 1.5rem;">
            <h2 class="section-title" style="margin-bottom: 0.5rem;">Mis Reservas y Bolsa de Horas</h2>
            <p class="section-subtitle" style="margin-bottom: 1.5rem;">
              Inicia sesión o crea tu cuenta METRO-HUB para consultar tus solicitudes, ver tu Bolsa de Horas de Sala y canjear horas al instante.
            </p>
            <div style="display:flex; justify-content:center; gap:0.75rem; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary btn-lg" onclick="window.openAuthModal('login', 'reservations')">Iniciar sesión</button>
              <button type="button" class="btn btn-outline btn-lg" onclick="window.openAuthModal('register', 'reservations')">Crear cuenta</button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="booking-container" style="max-width: var(--max-width-container); margin: 0 auto;">
        <div class="booking-main-card"><p>Cargando tus reservas y tu Bolsa de Horas...</p></div>
      </div>
    `;

    let wallets = [];
    let reservations = [];
    let loadError = '';
    try {
      [wallets, reservations] = await Promise.all([
        db.getMyHourWallets(),
        db.getMyReservations()
      ]);
    } catch (error) {
      loadError = translateAuthError(error);
    }

    const today = getCaracasDate();
    const activeWallets = (wallets || []).filter(w =>
      w.status === 'activa' && (Number(w.total_hours) - Number(w.used_hours)) > 0 && String(w.valid_until) >= today
    );

    state._cachedWallets = wallets || [];

    const walletsSectionHtml = activeWallets.length ? `
      <div class="wallet-cards-grid">
        ${activeWallets.map(w => {
          const totalHours = Math.max(Number(w.total_hours) || 0, 1);
          const usedHours = Math.max(Number(w.used_hours) || 0, 0);
          const remainingHours = Math.max(totalHours - usedHours, 0);
          const porcentajeRestante = Math.max(0, Math.min(100, (remainingHours / totalHours) * 100));
          const eligibleList = getEligibleWalletSpaceIds(w);
          const eligibleNames = eligibleList.map(id => {
            const s = db.getSpace(id);
            return s ? s.nombre.replace(/^Sala\s+/i, '') : id;
          }).join(', ');

          return `
            <article class="credit-wallet-card wallet-live-card">
              <div class="wallet-live-info">
                <div class="wallet-live-header">
                  <span class="badge badge-primary">${htmlEscape(w.plan_name || 'Membresía METRO-HUB')}</span>
                  <span class="wallet-live-validity">Vigencia: ${htmlEscape(formatWalletDate(w.valid_from))} al ${htmlEscape(formatWalletDate(w.valid_until))}</span>
                </div>
                <div class="wallet-hours-summary-row">
                  <div class="credit-wallet-title">${remainingHours} de ${totalHours} horas disponibles</div>
                  <span class="wallet-used-subtext">${usedHours}h canjeadas</span>
                </div>
                <div class="wallet-progress-track" role="progressbar" aria-valuenow="${remainingHours}" aria-valuemin="0" aria-valuemax="${totalHours}" aria-label="${remainingHours} de ${totalHours} horas disponibles">
                  <div class="wallet-progress-fill" style="width: ${porcentajeRestante.toFixed(1)}%;"></div>
                </div>
                <p class="credit-wallet-meta">
                  Salas elegibles: <strong>${htmlEscape(eligibleNames)}</strong>
                </p>
              </div>
              <button type="button" class="btn btn-primary btn-lg" onclick="window.openWalletRedeemModal('${htmlEscape(w.id)}')">
                Reservar sala con mis horas
              </button>
            </article>
          `;
        }).join('')}
      </div>
    ` : `
      <div class="wallet-empty-state">
        <strong>Aún no tienes horas de sala confirmadas</strong>
        <p>Cuando nuestro equipo confirme tu membresía mensual, tus horas de sala abonadas aparecerán automáticamente aquí para canjearlas a costo $0.</p>
      </div>
    `;

    const reservationsHtml = reservations.length ? `
      <div class="user-reservations-list">
        ${reservations.map(r => {
          const isCanje = r.reservation_type === 'canje_horas';
          const redeemedHours = isCanje ? getTotalRedemptionHours(r) : 0;
          const scheduleLines = formatRedemptionScheduleLines(r);
          const parentOriginBadge = isCanje && r.parent_reservation_code
            ? `<span class="badge badge-origin">Bolsa de ${htmlEscape(r.parent_reservation_code)}</span>`
            : '';

          return `
            <article class="user-reservation-card ${isCanje ? 'is-canje-card' : ''}">
              <div class="user-reservation-main">
                <div class="user-reservation-badges">
                  <span class="badge ${isCanje ? 'badge-canje-code' : 'badge-neutral'}">${htmlEscape(r.code || r.codigo)}</span>
                  <span class="badge-status ${htmlEscape(r.status || r.estado)}">${htmlEscape(reservationStatusLabel(r.status || r.estado))}</span>
                  <span class="badge badge-outline-subtle">${htmlEscape(getReservationTypeLabel(r.reservation_type))}</span>
                  ${parentOriginBadge}
                </div>
                <h3>${htmlEscape(r.space_name)}${r.unit_name ? ` · ${htmlEscape(r.unit_name)}` : ''}</h3>
                <div class="user-reservation-schedule">${scheduleLines.join('')}</div>
                ${r.included_room_hours > 0 ? `<p class="user-reservation-extra"><strong>Bolsa incluida:</strong> ${r.included_room_hours}h de sala al confirmar</p>` : ''}
                ${r.admin_notes ? `<p class="user-reservation-extra"><strong>Nota del equipo:</strong> ${htmlEscape(r.admin_notes)}</p>` : ''}
              </div>
              <div class="user-reservation-amount">
                ${isCanje ? `
                  <div class="canje-hours-hero">${redeemedHours || 1} ${(redeemedHours || 1) === 1 ? 'hora' : 'horas'}</div>
                  <div class="canje-hours-subtext">Canje de bolsa · $0.00 USD</div>
                ` : `
                  <strong class="reservation-price-hero">$${Number(r.total || 0).toFixed(2)} USD</strong>
                `}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    ` : `
      <div class="wallet-empty-state" style="margin-top:1rem;">
        <strong>No tienes solicitudes registradas aún</strong>
        <p>Explora nuestros espacios y planes para crear tu primera reserva en METRO-HUB.</p>
        <button type="button" class="btn btn-primary btn-sm" style="margin-top:0.75rem;" onclick="navigateTo('home', 'section-spaces')">Explorar espacios</button>
      </div>
    `;

    container.innerHTML = `
      <div class="booking-container" style="max-width: var(--max-width-container); margin: 0 auto;">
        <div class="booking-main-card">
          <div class="brand-bar-left" style="margin-bottom: 1.5rem;">
            <h2 class="section-title">Mis Reservas</h2>
            <p class="section-subtitle">Gestiona tu Bolsa de Horas de Sala y consulta el historial completo de tus solicitudes.</p>
          </div>

          ${loadError ? `<p class="auth-error" style="margin-bottom:1rem;">${htmlEscape(loadError)}</p>` : ''}
          ${state.walletSuccessNotice ? `<div class="credit-booking-banner" style="margin-bottom:1.25rem;">${htmlEscape(state.walletSuccessNotice)}</div>` : ''}

          <section class="reservations-section-block">
            <h3 class="reservations-subsection-title">Mi Bolsa de Horas de Sala</h3>
            ${walletsSectionHtml}
          </section>

          <section class="reservations-section-block" style="margin-top: 2rem;">
            <h3 class="reservations-subsection-title">Historial de Solicitudes y Reservas</h3>
            ${reservationsHtml}
          </section>
        </div>
      </div>
    `;
    state.walletSuccessNotice = '';
  }

  // --- MODAL REDISEÑADO DE CANJE MULTI-DÍA DE HORAS DE SALA (CALENDARIO FIJO 7x6) ---
  function getWalletFirstValidDate(wallet) {
    const today = getCaracasDate();
    const minDate = wallet.valid_from > today ? wallet.valid_from : today;
    const maxDate = wallet.valid_until;
    const cur = new Date(`${minDate}T12:00:00`);
    for (let i = 0; i <= 366; i++) {
      const key = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
      if (key > maxDate) break;
      if (db.isBusinessDayOpen(key)) return key;
      cur.setDate(cur.getDate() + 1);
    }
    return minDate;
  }

  function getWalletTotalSelectedHours(wr) {
    const map = (wr && wr.selectionsByDate) || {};
    return Object.values(map).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
  }

  function getEligibleWalletSpaceIds(wallet) {
    const dbEligible = db.getSpaces(true)
      .filter(s => s.elegible_bolsa_horas === true)
      .map(s => s.id);
    const allowed = dbEligible.length ? dbEligible : ['beijing', 'londres'];
    if (wallet && Array.isArray(wallet.eligible_spaces) && wallet.eligible_spaces.length) {
      const intersection = wallet.eligible_spaces.filter(id => allowed.includes(id));
      if (intersection.length) return intersection;
    }
    return allowed;
  }

  window.openWalletRedeemModal = async function(walletId) {
    const wallet = (state._cachedWallets || []).find(w => w.id === walletId);
    if (!wallet) return;
    const eligible = getEligibleWalletSpaceIds(wallet);
    const initialDate = getWalletFirstValidDate(wallet);

    state.walletRedeem = {
      wallet,
      spaceId: eligible[0],
      selectedDate: initialDate,
      calendarMonth: initialDate.slice(0, 7),
      selectionsByDate: {},
      occupiedByDate: {},
      loadingSlots: true,
      submitting: false,
      error: ''
    };

    const old = document.getElementById('wallet-redeem-modal');
    if (old) old.remove();
    document.body.insertAdjacentHTML('beforeend', `
      <div class="modal-overlay active" id="wallet-redeem-modal" role="dialog" aria-modal="true" aria-labelledby="wallet-redeem-title">
        <div class="modal-box wallet-redeem-modal-box">
          <div class="modal-header">
            <h2 class="modal-title" id="wallet-redeem-title">Reservar sala con mis horas ($0 USD)</h2>
            <button type="button" class="btn-outline btn-sm" onclick="window.closeWalletRedeemModal()" aria-label="Cerrar">✕</button>
          </div>
          <div class="modal-body" id="wallet-redeem-body"></div>
        </div>
      </div>
    `);

    renderWalletRedeemModalBody();
    await loadWalletRedeemSlots();
  };

  window.closeWalletRedeemModal = function() {
    const modal = document.getElementById('wallet-redeem-modal');
    if (modal) modal.remove();
  };

  async function loadWalletRedeemSlots() {
    const wr = state.walletRedeem;
    if (!wr || !wr.wallet || !wr.spaceId || !wr.selectedDate) return;
    const cacheKey = `${wr.spaceId}:${wr.selectedDate}`;
    wr.loadingSlots = true;
    wr.error = '';
    renderWalletRedeemModalBody();
    try {
      const occupied = await db.loadOccupiedSlots(wr.spaceId, wr.selectedDate);
      wr.occupiedByDate[cacheKey] = occupied;
    } catch (error) {
      wr.occupiedByDate[cacheKey] = [];
      wr.error = translateAuthError(error);
    } finally {
      wr.loadingSlots = false;
      renderWalletRedeemModalBody();
    }
  }

  window.selectWalletRedeemSpace = async function(spaceId) {
    const wr = state.walletRedeem;
    if (!wr || wr.spaceId === spaceId) return;
    wr.spaceId = spaceId;
    wr.selectionsByDate = {};
    wr.error = '';
    await loadWalletRedeemSlots();
  };

  window.shiftWalletCalendarMonth = function(offset) {
    const wr = state.walletRedeem;
    if (!wr || !wr.wallet) return;
    const today = getCaracasDate();
    const minDate = wr.wallet.valid_from > today ? wr.wallet.valid_from : today;
    const minMonth = minDate.slice(0, 7);
    const maxMonth = String(wr.wallet.valid_until).slice(0, 7);
    const targetMonth = addMonthsToMonthKey(wr.calendarMonth, offset);
    if (targetMonth < minMonth || targetMonth > maxMonth) return;
    wr.calendarMonth = targetMonth;
    renderWalletRedeemModalBody();
  };

  window.selectWalletCalendarDate = async function(dateStr) {
    const wr = state.walletRedeem;
    if (!wr || !wr.wallet) return;
    const today = getCaracasDate();
    const minDate = wr.wallet.valid_from > today ? wr.wallet.valid_from : today;
    if (dateStr < minDate || dateStr > wr.wallet.valid_until || !db.isBusinessDayOpen(dateStr)) return;
    // Conserva intactas las horas ya marcadas en otros días (selección multi-día persistente)
    wr.selectedDate = dateStr;
    wr.calendarMonth = dateStr.slice(0, 7);
    wr.error = '';
    await loadWalletRedeemSlots();
  };

  window.toggleWalletRedeemHour = function(hour) {
    const wr = state.walletRedeem;
    if (!wr || !wr.wallet || !wr.selectedDate) return;
    const remaining = Math.max(Number(wr.wallet.total_hours) - Number(wr.wallet.used_hours), 0);
    const dateKey = wr.selectedDate;
    const current = Array.isArray(wr.selectionsByDate[dateKey]) ? wr.selectionsByDate[dateKey].slice() : [];
    const idx = current.indexOf(hour);
    wr.error = '';

    if (idx >= 0) {
      current.splice(idx, 1);
      if (current.length) wr.selectionsByDate[dateKey] = current;
      else delete wr.selectionsByDate[dateKey];
    } else {
      const totalSelected = getWalletTotalSelectedHours(wr);
      if (totalSelected >= remaining) {
        wr.error = `Has alcanzado el límite de tu bolsa (${remaining} ${remaining === 1 ? 'hora disponible' : 'horas disponibles'}). Desmarca algún bloque si deseas elegir otro.`;
        renderWalletRedeemModalBody();
        return;
      }
      current.push(hour);
      current.sort((a, b) => a - b);
      wr.selectionsByDate[dateKey] = current;
    }
    renderWalletRedeemModalBody();
  };

  window.clearWalletRedeemSelection = function() {
    const wr = state.walletRedeem;
    if (!wr) return;
    wr.selectionsByDate = {};
    wr.error = '';
    renderWalletRedeemModalBody();
  };

  window.confirmWalletRedemption = async function() {
    const wr = state.walletRedeem;
    if (!wr || !wr.wallet || wr.submitting) return;
    const entries = Object.entries(wr.selectionsByDate || {})
      .filter(([, slots]) => Array.isArray(slots) && slots.length > 0)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, slots]) => ({ date, slots }));

    const totalHours = entries.reduce((sum, e) => sum + e.slots.length, 0);
    if (!entries.length || totalHours <= 0) {
      wr.error = 'Selecciona al menos 1 bloque horario disponible en el calendario.';
      renderWalletRedeemModalBody();
      return;
    }

    wr.submitting = true;
    wr.error = '';
    renderWalletRedeemModalBody();
    try {
      const result = await db.redeemRoomHoursBatch(wr.wallet.id, wr.spaceId, entries);
      const code = result.reservation ? result.reservation.code : '';
      const space = db.getSpace(wr.spaceId);
      const daysCount = entries.length;
      state.walletSuccessNotice = `¡Canje confirmado! Código ${code} · ${space ? space.nombre : wr.spaceId} (${totalHours} ${totalHours === 1 ? 'hora' : 'horas'} en ${daysCount} ${daysCount === 1 ? 'día' : 'días'}) · $0.00 USD.`;
      window.closeWalletRedeemModal();
      await renderReservations();
    } catch (error) {
      wr.error = translateAuthError(error);
      wr.submitting = false;
      renderWalletRedeemModalBody();
    }
  };

  function renderWalletRedeemCalendar7x6(wr) {
    const today = getCaracasDate();
    const minDate = wr.wallet.valid_from > today ? wr.wallet.valid_from : today;
    const maxDate = wr.wallet.valid_until;
    const minMonth = minDate.slice(0, 7);
    const maxMonth = maxDate.slice(0, 7);
    const monthKey = wr.calendarMonth || minMonth;
    const [year, month] = monthKey.split('-').map(Number);
    const firstWeekday = (new Date(year, month - 1, 1).getDay() + 6) % 7; // Lun=0
    const daysInMonth = new Date(year, month, 0).getDate();
    const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const totalCells = 42; // 7x6 exacto

    let cellsHtml = '';
    for (let i = 0; i < firstWeekday; i++) {
      cellsHtml += '<span class="daypass-calendar-empty" aria-hidden="true"></span>';
    }
    const todayCaracas = getCaracasDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isPast = dateKey < todayCaracas;
      const inRange = !isPast && dateKey >= minDate && dateKey <= maxDate;
      const isBusinessOpen = db.isBusinessDayOpen(dateKey);
      const open = inRange && isBusinessOpen;
      const active = inRange && wr.selectedDate === dateKey;
      const dayHours = inRange && Array.isArray(wr.selectionsByDate[dateKey]) ? wr.selectionsByDate[dateKey] : [];
      const hasHours = dayHours.length > 0;
      const subContent = !inRange
        ? ''
        : (!isBusinessOpen
          ? '<small>Cerrado</small>'
          : (hasHours
            ? `<span class="calendar-hours-badge">${dayHours.length}h</span>`
            : (active ? '<small>Activo</small>' : '')));

      cellsHtml += `
        <button type="button"
          class="daypass-calendar-day ${isPast ? 'is-past-day' : ''} ${active ? 'is-active-day' : ''} ${hasHours ? 'has-selected-hours' : ''} ${!open ? 'is-closed' : ''}"
          ${open ? `onclick="window.selectWalletCalendarDate('${dateKey}')"` : 'disabled'}
          aria-pressed="${active}">
          <span>${day}</span>
          ${subContent}
        </button>
      `;
    }
    for (let i = firstWeekday + daysInMonth; i < totalCells; i++) {
      cellsHtml += '<span class="daypass-calendar-empty" aria-hidden="true"></span>';
    }

    return `
      <div class="date-strip-container daypass-calendar calendar-card">
        <div class="date-strip-header">
          <div class="date-strip-title">📅 ${formatMonthLabel(monthKey)}</div>
          <div class="calendar-nav-controls">
            <button type="button" class="date-strip-nav-btn" onclick="window.shiftWalletCalendarMonth(-1)" ${monthKey <= minMonth ? 'disabled' : ''}>‹</button>
            <button type="button" class="date-strip-nav-btn" onclick="window.shiftWalletCalendarMonth(1)" ${monthKey >= maxMonth ? 'disabled' : ''}>›</button>
          </div>
        </div>
        <div class="daypass-calendar-weekdays">
          ${weekDays.map(d => `<span>${d}</span>`).join('')}
        </div>
        <div class="daypass-calendar-grid">
          ${cellsHtml}
        </div>
      </div>
    `;
  }

  function renderWalletRedeemModalBody() {
    const body = document.getElementById('wallet-redeem-body');
    const wr = state.walletRedeem;
    if (!body || !wr || !wr.wallet) return;

    const w = wr.wallet;
    const remaining = Math.max(Number(w.total_hours) - Number(w.used_hours), 0);
    const totalSelected = getWalletTotalSelectedHours(wr);
    const eligible = getEligibleWalletSpaceIds(w);
    if (!eligible.includes(wr.spaceId)) {
      wr.spaceId = eligible[0] || 'beijing';
    }

    const cacheKey = `${wr.spaceId}:${wr.selectedDate}`;
    const occupiedHours = wr.occupiedByDate[cacheKey] || [];
    const activeDayHours = Array.isArray(wr.selectionsByDate[wr.selectedDate]) ? wr.selectionsByDate[wr.selectedDate] : [];

    const dayOfWeek = new Date(`${wr.selectedDate}T12:00:00`).getDay();
    const hoursCfg = db.getBusinessHours().find(h => h.day === dayOfWeek) || { open: 8, close: 21, abierto: true };
    let slotsHtml = '';
    if (wr.loadingSlots) {
      slotsHtml = '<p class="wallet-slots-loading">Consultando disponibilidad en vivo...</p>';
    } else if (!hoursCfg.abierto) {
      slotsHtml = '<div class="closed-day-message">Cerrado los domingos. Elige otra fecha.</div>';
    } else {
      slotsHtml = renderUnifiedHourSlots({
        dateStr: wr.selectedDate,
        startHour: hoursCfg.open,
        endHour: hoursCfg.close,
        occupiedHours,
        selectedHours: activeDayHours,
        onToggleFnName: 'toggleWalletRedeemHour'
      });
    }

    const selectedEntries = Object.entries(wr.selectionsByDate || {})
      .filter(([, slots]) => Array.isArray(slots) && slots.length > 0)
      .sort(([a], [b]) => a.localeCompare(b));

    const summaryHtml = `
      <div class="wallet-selection-summary">
        <div class="wallet-selection-summary-head">
          <strong>Tu selección de canje: ${totalSelected} de ${remaining} ${remaining === 1 ? 'hora seleccionada' : 'horas seleccionadas'}</strong>
          ${totalSelected > 0 ? `<button type="button" class="btn btn-outline btn-sm" onclick="window.clearWalletRedeemSelection()">Limpiar selección</button>` : ''}
        </div>
        ${selectedEntries.length ? `
          <ul class="wallet-selection-list">
            ${selectedEntries.map(([d, slots]) => `
              <li>
                <span class="wallet-sel-date">${htmlEscape(formatWalletDate(d))}</span>
                <span class="wallet-sel-ranges">${htmlEscape(formatHoursRangesList(slots))}</span>
                <span class="wallet-sel-count">${slots.length}h</span>
              </li>
            `).join('')}
          </ul>
        ` : `<p class="wallet-selection-empty">Marca uno o más bloques horarios en cualquier día disponible dentro de tu vigencia.</p>`}
      </div>
    `;

    body.innerHTML = `
      <div class="credit-booking-banner" style="margin-bottom:1.1rem;">
        <span><strong>${htmlEscape(w.plan_name)}</strong> · Saldo: <strong>${remaining}h disponibles</strong> · Vigencia: ${htmlEscape(formatWalletDate(w.valid_from))} al ${htmlEscape(formatWalletDate(w.valid_until))}</span>
      </div>

      <div class="wallet-step-block">
        <div class="wallet-step-title">1. Elige la sala</div>
        <div class="wallet-room-cards">
          ${eligible.map(id => {
            const sp = db.getSpace(id);
            const active = wr.spaceId === id;
            const cap = sp ? (sp.capacidad_max || sp.cap_maxima) : null;
            return `
              <button type="button" class="wallet-room-card ${active ? 'is-selected' : ''}" onclick="window.selectWalletRedeemSpace('${htmlEscape(id)}')" aria-pressed="${active}">
                <strong>${htmlEscape(sp ? sp.nombre : id)}</strong>
                ${cap ? `<span>Hasta ${cap} pers.</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>
        <p class="wallet-restriction-note" style="margin-top:0.55rem;">ℹ️ ${htmlEscape(HOUR_WALLET_NOTE)}</p>
      </div>

      <div class="wallet-step-block">
        <div class="wallet-step-title">2. Selecciona uno o varios días</div>
        ${renderWalletRedeemCalendar7x6(wr)}
      </div>

      <div class="wallet-step-block">
        <div class="wallet-step-title">3. Marca los bloques horarios del día activo <span class="wallet-active-date-pill">${htmlEscape(formatWalletDate(wr.selectedDate))}</span></div>
        ${slotsHtml}
      </div>

      ${summaryHtml}

      ${wr.error ? `<p class="auth-error" style="margin-bottom:0.75rem;">${htmlEscape(wr.error)}</p>` : ''}

      <div class="wallet-redeem-footer">
        <div>
          <strong>Total a pagar: $0.00 USD</strong>
          <div style="font-size:0.78rem; color:var(--color-neutral-muted);">
            Quedarán ${Math.max(remaining - totalSelected, 0)}h disponibles en tu bolsa
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-lg" onclick="window.confirmWalletRedemption()" ${wr.submitting || totalSelected === 0 ? 'disabled' : ''}>
          ${wr.submitting ? 'Confirmando canje...' : `Confirmar canje (${totalSelected} ${totalSelected === 1 ? 'hora' : 'horas'} · $0.00)`}
        </button>
      </div>
    `;
  }

  // --- PANEL DE ADMINISTRACIÓN PRIVADO (#admin) ---
  function isStaffUser() {
    return Boolean(
      state.session &&
      state.profile &&
      (state.profile.role === 'admin' || state.profile.role === 'asesor')
    );
  }

  async function renderAdminPanel() {
    const container = document.getElementById('admin-content-area');
    if (!container) return;

    if (!isStaffUser()) {
      renderAdminLogin(container);
      return;
    }

    container.innerHTML = '<div class="booking-main-card"><p>Cargando panel administrativo desde Supabase...</p></div>';
    try {
      const reservations = state.adminTab === 'reservations' ? await db.adminGetReservations() : [];
      state._adminReservations = reservations;
      renderAdminDashboard(container, reservations);
    } catch (error) {
      container.innerHTML = `<div class="booking-main-card"><p class="auth-error">${htmlEscape(translateAuthError(error))}</p></div>`;
    }
  }

  function renderAdminLogin(container) {
    const isClientSignedIn = Boolean(state.session && state.profile && !isStaffUser());
    const configNotice = !db.isSupabaseConfigured()
      ? `<div class="auth-config-warning">Configura tus credenciales en <code>assets/js/supabase-config.js</code> para acceder al panel administrativo.</div>`
      : '';
    container.innerHTML = `
      <div class="booking-container admin-login-wrap">
        <div class="booking-main-card">
          <div class="brand-bar-left" style="margin-bottom: 1rem;">
            <h2 class="section-title">Panel Administrativo</h2>
            <p class="section-subtitle">Acceso privado exclusivo para administradores y asesores de METRO-HUB.</p>
          </div>
          ${configNotice}
          ${isClientSignedIn ? `
            <div class="auth-denied-box">
              <strong>Acceso denegado</strong>
              <p>La cuenta <strong>${htmlEscape(state.profile.email)}</strong> tiene rol <code>client</code> y no cuenta con permisos administrativos.</p>
              <button type="button" class="btn btn-outline btn-sm" onclick="window.adminLogout()">Cerrar sesión actual</button>
            </div>
          ` : `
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
              <button type="submit" class="btn btn-primary btn-lg" id="admin-login-submit" style="width:100%;">Iniciar sesión</button>
            </form>
          `}
        </div>
      </div>
    `;
  }

  window.handleAdminLogin = async function(event) {
    event.preventDefault();
    const button = document.getElementById('admin-login-submit');
    const errorEl = document.getElementById('admin-login-error');
    button.disabled = true;
    button.textContent = 'Verificando credenciales...';
    errorEl.textContent = '';
    try {
      const result = await db.signInAdmin(
        document.getElementById('admin-login-email').value.trim(),
        document.getElementById('admin-login-pass').value
      );
      state.session = result.session;
      state.profile = result.profile;
      await db.hydrateCatalogFromSupabase();
      syncUserHeader();
      renderAdminPanel();
    } catch (error) {
      errorEl.textContent = translateAuthError(error);
      button.disabled = false;
      button.textContent = 'Iniciar sesión';
    }
  };

  window.setAdminFilterStatus = function(status) {
    state.adminFilterStatus = status;
    const container = document.getElementById('admin-content-area');
    if (container) renderAdminDashboard(container, state._adminReservations || []);
  };

  window.setAdminSearchQuery = function(query) {
    state.adminSearchQuery = String(query || '');
    const container = document.getElementById('admin-content-area');
    if (container) {
      renderAdminDashboard(container, state._adminReservations || []);
      const input = document.getElementById('admin-search-input');
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    }
  };

  window.adminConfirmAndCredit = async function(id) {
    const noteEl = document.getElementById(`admin-note-${id}`);
    const note = noteEl ? noteEl.value.trim() : '';
    try {
      const res = await db.adminConfirmReservation(id, note || null);
      const msg = (res && res.walletCreated && res.wallet)
        ? `Reserva confirmada y ${res.wallet.total_hours}h abonadas a la Bolsa de Horas (${res.wallet.plan_name}).`
        : 'Reserva confirmada correctamente.';
      await renderAdminPanel();
      showAdminToast(msg, 'success');
    } catch (error) {
      showAdminToast(translateAuthError(error), 'error');
    }
  };

  window.adminUpdateStatusWithNote = async function(id, status) {
    const noteEl = document.getElementById(`admin-note-${id}`);
    const note = noteEl ? noteEl.value.trim() : '';
    try {
      await db.adminUpdateReservationStatus(id, status, note);
      await renderAdminPanel();
      showAdminToast(`Reserva actualizada a estado "${reservationStatusLabel(status)}".`, 'success');
    } catch (error) {
      showAdminToast(translateAuthError(error), 'error');
    }
  };

  function renderAdminDashboard(container, reservations) {
    if (state.adminTab === 'salas') {
      container.innerHTML = adminPanelShell(renderAdminSpacesByGroup('salas'), 'salas');
      return;
    }
    if (state.adminTab === 'oficinas') {
      container.innerHTML = adminPanelShell(renderAdminUnits(), 'oficinas');
      return;
    }
    if (state.adminTab === 'compartidas') {
      container.innerHTML = adminPanelShell(renderAdminSpacesByGroup('compartidas'), 'compartidas');
      return;
    }
    if (state.adminTab === 'plans') {
      container.innerHTML = adminPanelShell(renderAdminPlans(), 'plans');
      return;
    }
    if (state.adminTab === 'settings') {
      container.innerHTML = adminPanelShell(renderAdminSettings(), 'settings');
      return;
    }

    const q = (state.adminSearchQuery || '').trim().toLowerCase();
    const filtered = (reservations || []).filter(r => {
      if (state.adminFilterStatus !== 'all' && (r.status || r.estado) !== state.adminFilterStatus) return false;
      if (!q) return true;
      return (
        String(r.code || r.codigo || '').toLowerCase().includes(q) ||
        String(r.cliente_nombre || '').toLowerCase().includes(q) ||
        String(r.cliente_email || '').toLowerCase().includes(q)
      );
    });

    const filterButtons = [
      ['all', 'Todas'],
      ['pendiente', 'Pendiente'],
      ['confirmada', 'Confirmada'],
      ['rechazada', 'Rechazada'],
      ['cancelada', 'Cancelada']
    ];

    const rows = filtered.length ? filtered.map(r => {
      const st = r.status || r.estado;
      const dateStr = r.start_date === r.end_date
        ? formatWalletDate(r.start_date)
        : `${formatWalletDate(r.start_date)} – ${formatWalletDate(r.end_date)}`;
      const confirmLabel = r.included_room_hours > 0
        ? `Confirmar y abonar ${r.included_room_hours}h`
        : 'Confirmar y abonar horas';
      return `
        <tr>
          <td>
            <strong>${htmlEscape(r.code || r.codigo)}</strong><br>
            <small>${htmlEscape(getReservationTypeLabel(r.reservation_type))}</small>
          </td>
          <td><span class="badge-status ${htmlEscape(st)}">${htmlEscape(reservationStatusLabel(st))}</span></td>
          <td>
            <strong>${htmlEscape(r.space_name)}</strong>
            ${r.unit_name ? `<br><small>${htmlEscape(r.unit_name)}</small>` : ''}
            ${r.included_room_hours > 0 ? `<br><small style="color:var(--color-primary-dark);">Incluye ${r.included_room_hours}h de sala</small>` : ''}
          </td>
          <td>
            ${htmlEscape(r.cliente_nombre || '—')}<br>
            <small>${htmlEscape(r.cliente_email || '—')}</small>
            ${r.cliente_telefono ? `<br><small>${htmlEscape(r.cliente_telefono)}</small>` : ''}
          </td>
          <td>${htmlEscape(dateStr)}</td>
          <td><strong>$${Number(r.total || 0).toFixed(2)}</strong></td>
          <td class="admin-actions-cell">
            <input type="text" class="form-control admin-note-input" id="admin-note-${htmlEscape(r.id)}" placeholder="Nota interna..." value="${htmlEscape(r.admin_notes || '')}" />
            <div class="admin-action-buttons">
              ${st !== 'confirmada' ? `<button type="button" class="btn btn-primary btn-sm" onclick="window.adminConfirmAndCredit('${htmlEscape(r.id)}')">${confirmLabel}</button>` : ''}
              ${st !== 'rechazada' ? `<button type="button" class="btn btn-outline btn-sm" onclick="window.adminUpdateStatusWithNote('${htmlEscape(r.id)}', 'rechazada')">Rechazar</button>` : ''}
              ${st !== 'cancelada' ? `<button type="button" class="btn btn-outline btn-sm" onclick="window.adminUpdateStatusWithNote('${htmlEscape(r.id)}', 'cancelada')">Cancelar</button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('') : '<tr><td colspan="7" style="text-align:center; padding:1.5rem;">No hay reservas que coincidan con el filtro actual.</td></tr>';

    container.innerHTML = adminPanelShell(`
      <div class="booking-main-card admin-reservations-table">
        <div class="admin-toolbar">
          <div class="admin-filter-pills" role="group" aria-label="Filtrar por estado">
            ${filterButtons.map(([val, label]) => `
              <button type="button" class="btn btn-sm ${state.adminFilterStatus === val ? 'btn-primary' : 'btn-outline'}" onclick="window.setAdminFilterStatus('${val}')">${label}</button>
            `).join('')}
          </div>
          <input type="search" id="admin-search-input" class="form-control admin-search-input" placeholder="Buscar por código, nombre o correo..." value="${htmlEscape(state.adminSearchQuery)}" oninput="window.setAdminSearchQuery(this.value)" />
        </div>
        <table class="admin-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Estado</th>
              <th>Espacio / Plan</th>
              <th>Cliente</th>
              <th>Fechas</th>
              <th>Total</th>
              <th>Acciones y nota interna</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `, 'reservations');
  }

  function adminPanelShell(content, activeTab) {
    const tabs = [
      ['reservations', 'Reservas'],
      ['salas', 'Salas'],
      ['oficinas', 'Oficinas privadas'],
      ['compartidas', 'Áreas compartidas'],
      ['plans', 'Planes'],
      ['settings', 'Horarios y tarifas']
    ];
    const adminEmail = (state.profile && state.profile.email) || '';
    const adminRole = (state.profile && state.profile.role) || 'admin';
    return `
      <div class="booking-container admin-panel-container" style="max-width: var(--max-width-container); margin: 0 auto;">
        <div class="admin-heading">
          <div>
            <h2 class="section-title">Panel de Administración</h2>
            <p>Sesión: <strong>${htmlEscape(adminEmail)}</strong> (${htmlEscape(adminRole)})</p>
          </div>
          <button type="button" class="btn btn-outline" onclick="window.adminLogout()">Cerrar sesión</button>
        </div>
        <nav class="admin-tabs" aria-label="Secciones de administración">
          ${tabs.map(([id, label]) => `<button type="button" class="admin-tab${activeTab === id ? ' active' : ''}" aria-pressed="${activeTab === id}" onclick="window.setAdminTab('${id}')">${label}</button>`).join('')}
        </nav>
        ${content}
      </div>
    `;
  }

  window.setAdminTab = function(tab) {
    if (!['reservations', 'salas', 'oficinas', 'compartidas', 'plans', 'settings'].includes(tab)) return;
    state.adminTab = tab;
    state.adminCreateKind = null;
    renderAdminPanel();
  };

  window.toggleAdminCreateForm = function(kind) {
    state.adminCreateKind = state.adminCreateKind === kind ? null : kind;
    renderAdminPanel();
  };

  function slugifyAdminId(rawText, prefix = 'item') {
    const slug = String(rawText || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
    return slug || `${prefix}-${Date.now()}`;
  }

  function getAdminAccentMeta(kind, item) {
    if (kind === 'space') {
      const thumb = getSpacePhotos(item, { allowFallback: false })[0] || '';
      if (item.categoria === 'salas') return { cls: 'accent-salas', label: 'Salas de Reuniones', thumb };
      if (item.categoria === 'area-social') return { cls: 'accent-social', label: 'Área Social', thumb };
      if (item.categoria === 'metropolis' || item.categoria === 'eventos') return { cls: 'accent-eventos', label: 'Metrópolis / Eventos', thumb };
      return { cls: 'accent-oficinas', label: 'Coworking', thumb };
    }
    if (kind === 'unit') {
      const thumb = getOfficePhotoSet(item, { allowFallback: false })[0] || '';
      if (item.tipo === 'escritorio_fijo') return { cls: 'accent-social', label: 'Escritorio Fijo', thumb };
      return { cls: 'accent-oficinas', label: 'Oficina Privada Ejecutiva', thumb };
    }
    // plan
    if (!item || !item.id) return { cls: 'accent-salas', label: 'Nuevo Plan', icon: '✦' };
    if (item.unit_type === 'oficina_privada' || item.unit_type === 'oficina_ejecutiva_4' || item.unit_type === 'oficina_ejecutiva_6_8') {
      return { cls: 'accent-oficinas', label: 'Oficinas Privadas', icon: '🏢' };
    }
    if (item.unit_type === 'escritorio_fijo') {
      return { cls: 'accent-social', label: 'Escritorios Fijos', icon: '🪑' };
    }
    if (item.tipo === 'por_dia') {
      return { cls: 'accent-social', label: 'Por Día / Área Social', icon: '☀️' };
    }
    return { cls: 'accent-salas', label: 'Membresía Freelancer', icon: '⚡' };
  }

  window.dismissAdminToast = function() {
    clearTimeout(window._mhAdminToastTimer);
    clearTimeout(window._mhAdminToastRemoveTimer);
    const el = document.getElementById('admin-live-toast');
    if (!el) return;
    el.classList.remove('is-visible');
    el.classList.add('is-leaving');
    window._mhAdminToastRemoveTimer = setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 220);
  };

  function showAdminToast(message, type = 'success', duration = 4500) {
    if (!message) return;
    const resolvedType = type === true
      ? 'error'
      : (type === false || !type ? 'success' : String(type));
    const variant = ['success', 'error', 'info'].includes(resolvedType) ? resolvedType : 'success';

    clearTimeout(window._mhAdminToastTimer);
    clearTimeout(window._mhAdminToastRemoveTimer);
    const old = document.getElementById('admin-live-toast');
    if (old) old.remove();

    const iconSvg = variant === 'error'
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
      : (variant === 'info'
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="8.5 12.5 11 15 16 9.5"/></svg>');

    document.body.insertAdjacentHTML('beforeend', `
      <div id="admin-live-toast" class="admin-live-toast is-${variant}" role="${variant === 'error' ? 'alert' : 'status'}" aria-live="polite">
        <span class="admin-toast-icon">${iconSvg}</span>
        <span class="admin-toast-msg">${htmlEscape(message)}</span>
        <button type="button" class="admin-toast-close" aria-label="Cerrar aviso" onclick="window.dismissAdminToast()">×</button>
      </div>
    `);

    const toastEl = document.getElementById('admin-live-toast');
    if (toastEl) {
      requestAnimationFrame(() => toastEl.classList.add('is-visible'));
    }
    window._mhAdminToastTimer = setTimeout(() => {
      window.dismissAdminToast();
    }, Number(duration) > 0 ? Number(duration) : 4500);
  }

  function renderAdminCoverStrip(kind, entityId, photos) {
    const uniquePhotos = [...new Set((photos || []).filter(Boolean))];
    const activeCover = uniquePhotos[0] || '';
    const uploadKey = `${kind}:${entityId}`;
    const isUploading = state.adminUploadingKey === uploadKey;
    const inputId = `admin-upload-${kind}-${entityId}`.replace(/[^a-zA-Z0-9-_]/g, '_');

    return `
      <div class="admin-cover-manager">
        <div class="admin-cover-manager-head">
          <div>
            <strong>Galería y foto de portada</strong>
            <span style="margin-left:0.5rem;">${uniquePhotos.length} ${uniquePhotos.length === 1 ? 'imagen' : 'imágenes'}</span>
          </div>
          <label class="admin-upload-label ${isUploading ? 'is-uploading' : ''}" for="${inputId}">
            <span>${isUploading ? '⏳ Subiendo...' : '+ Subir fotos desde tu PC'}</span>
            <input id="${inputId}" type="file" accept="image/*" multiple hidden ${isUploading ? 'disabled' : ''} onchange="window.adminUploadPhotos(event, '${htmlEscape(kind)}', '${htmlEscape(entityId)}')" />
          </label>
        </div>
        ${uniquePhotos.length ? `
          <div class="admin-cover-strip" role="list" aria-label="Selector de foto de portada">
            ${uniquePhotos.map((src, idx) => {
              const isCurrent = src === activeCover && idx === 0;
              return `
                <div class="admin-cover-thumb-card ${isCurrent ? 'is-current-cover' : ''}" role="listitem">
                  <img src="${htmlEscape(src)}" alt="Miniatura ${idx + 1}" loading="lazy" />
                  <div class="admin-cover-thumb-actions">
                    ${isCurrent
                      ? '<span class="admin-cover-current-badge">Portada actual</span>'
                      : `<button type="button" class="btn btn-outline btn-xs admin-cover-set-btn" data-kind="${htmlEscape(kind)}" data-entity-id="${htmlEscape(entityId)}" data-photo-url="${htmlEscape(src)}" onclick="window.adminSetCoverImage(this.dataset.kind, this.dataset.entityId, this.dataset.photoUrl)">Poner como portada</button>`}
                    <button type="button" class="admin-cover-remove-btn" data-kind="${htmlEscape(kind)}" data-entity-id="${htmlEscape(entityId)}" data-photo-index="${idx}" data-photo-url="${htmlEscape(src)}" onclick="window.adminRemovePhoto(this.dataset.kind, this.dataset.entityId, this.dataset.photoUrl, Number(this.dataset.photoIndex))">× Quitar</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : '<p class="admin-card-subtitle" style="margin:0;">Sin fotos cargadas todavía. Usa "+ Subir fotos desde tu PC" para agregar imágenes.</p>'}
      </div>
    `;
  }

  window.adminUploadPhotos = async function(event, kind, id) {
    const files = event.target && event.target.files ? Array.from(event.target.files) : [];
    if (!files.length) return;
    const uploadKey = `${kind}:${id}`;
    state.adminUploadingKey = uploadKey;
    renderAdminPanel();
    try {
      const res = await db.uploadMediaFilesToStorage(kind, id, files);
      state.adminUploadingKey = '';
      renderSpacesCatalog(state.homeSpaceFilter || 'all');
      renderGalleryView();
      if (state.spaceDetailType) renderSpaceDetailView();
      await renderAdminPanel();
      showAdminToast(`${res.uploadedUrls.length} ${res.uploadedUrls.length === 1 ? 'foto subida' : 'fotos subidas'} y guardada(s) en vivo.`);
    } catch (error) {
      state.adminUploadingKey = '';
      await renderAdminPanel();
      showAdminToast(translateAuthError(error), true);
    }
  };

  window.adminRemovePhoto = async function(kind, id, photoUrl, photoIndex = -1) {
    if (!window.confirm('¿Quitar esta fotografía de la galería de este espacio?')) return;
    try {
      await db.removeMediaPhotoRemote(kind, id, photoUrl, photoIndex);
      renderSpacesCatalog(state.homeSpaceFilter || 'all');
      renderGalleryView();
      if (state.spaceDetailType) renderSpaceDetailView();
      await renderAdminPanel();
      showAdminToast('Fotografía eliminada y galería actualizada en vivo.');
    } catch (error) {
      console.error('[METRO-HUB] Error en adminRemovePhoto:', error);
      showAdminToast(translateAuthError(error), true);
    }
  };

  window.adminSetCoverImage = async function(kind, id, coverUrl) {
    try {
      if (kind === 'space') {
        await db.setSpaceCoverImageRemote(id, coverUrl);
      } else {
        await db.setUnitCoverImageRemote(id, coverUrl);
      }
      renderSpacesCatalog(state.homeSpaceFilter || 'all');
      renderGalleryView();
      if (state.spaceDetailType) renderSpaceDetailView();
      await renderAdminPanel();
      showAdminToast('Portada actualizada y sincronizada en vivo.');
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  async function refreshLiveCatalogAndFrontend(noticeText = '') {
    db.remoteDeskAvailability = {};
    db.remoteSocialCalendar = {};
    await db.hydrateCatalogFromSupabase();
    // Recalcular páginas de los carruseles al cambiar breakpoint (resize con debounce)
  if (typeof window.addEventListener === 'function') {
    let lastPlansPerPage = getPlansPerPage();
    let lastEditorialPerPage = getEditorialPerPage();
    let resizeDebounce = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeDebounce);
      resizeDebounce = setTimeout(() => {
        const nextPlans = getPlansPerPage();
        const nextEd = getEditorialPerPage();
        if (nextPlans !== lastPlansPerPage) {
          lastPlansPerPage = nextPlans;
          renderPlansCatalog(state.homePlanFilter || 'all', false);
        }
        if (nextEd !== lastEditorialPerPage) {
          lastEditorialPerPage = nextEd;
          renderEditorialRoomsShowcase(state.editorialRoomsFilter || 'all', false);
          if (state.currentView === 'space-detail' && state.spaceDetailType === 'office-catalog') {
            renderSpaceDetailView();
          }
        }
      }, 160);
    }, { passive: true });
  }

  renderBusinessHoursSummary();
    renderSpacesCatalog(state.homeSpaceFilter || 'all');
    renderPlansCatalog(state.homePlanFilter || 'all');
    renderGalleryView();
    if (state.spaceDetailType) renderSpaceDetailView();
    if (noticeText) {
      showAdminToast(noticeText, 'success');
    }
  }

  function renderAdminUnits() {
    const units = getOfficialOfficeUnits(false);
    const typeLabels = {
      oficina_privada: 'Oficina Privada',
      oficina_ejecutiva_4: 'Oficina Ejecutiva (4 pers.)',
      oficina_ejecutiva_6_8: 'Oficina Ejecutiva (6–8 pers.)'
    };
    const createFormHtml = state.adminCreateKind === 'oficina' ? `
      <form class="admin-editor-form admin-styled-card accent-oficinas admin-create-card" onsubmit="window.adminCreatePhysicalUnit(event)">
        <div class="admin-card-header">
          <div class="admin-card-icon accent-oficinas" aria-hidden="true">🏢</div>
          <div class="admin-card-header-meta">
            <div class="admin-card-title-row"><h4>Nueva Oficina Privada</h4></div>
            <small class="admin-card-subtitle">Crea una nueva oficina privada en Supabase; luego podrás subir sus fotos locales.</small>
          </div>
        </div>
        <div class="admin-editor-grid">
          <label>Nombre<input class="form-control" name="nombre" placeholder="Ej. Oficina 12" required /></label>
          <label>ID único (opcional)<input class="form-control" name="id" pattern="[a-z0-9-]*" placeholder="ej. oficina-12" /></label>
          <label>Precio mensual oficial (USD + IVA)<input class="form-control" type="number" min="0" step="1" name="monthly_price" value="850" required /></label>
          <label>Escritorios físicos (0 = solo completa)<input class="form-control" type="number" min="0" max="20" name="total_desks" value="0" required /></label>
          <label>Cap. mín.<input class="form-control" type="number" min="1" name="capacidad_min" value="1" required /></label>
          <label>Cap. máx.<input class="form-control" type="number" min="1" name="capacidad_max" value="4" required /></label>
          <label class="admin-editor-wide">Descripción<input class="form-control" name="descripcion" value="Oficina privada cerrada con acceso L–S, 50 impresiones, 10h de sala y branding." required /></label>
          <label class="admin-editor-check"><input type="checkbox" name="supports_fixed_desk" /> Permite Escritorio Fijo ($200/mes)</label>
          <label class="admin-editor-check"><input type="checkbox" name="supports_team_4_plan" /> Permite Plan Equipo 4p ($780/mes)</label>
          <label class="admin-editor-check"><input type="checkbox" name="activo" checked /> Disponible para reserva</label>
        </div>
        <div class="admin-card-actions-bar">
          <button type="submit" class="btn btn-primary btn-sm">Crear oficina en Supabase</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.toggleAdminCreateForm(null)">Cancelar</button>
        </div>
      </form>
    ` : '';

    return `
      <div class="booking-main-card admin-editor-card">
        <div class="admin-section-toolbar">
          <div>
            <h3>Oficinas privadas (${units.length})</h3>
            <p>Crea, edita o elimina oficinas privadas, sus precios mensuales oficiales, escritorios físicos y fotos locales.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.toggleAdminCreateForm('oficina')">+ Agregar oficina</button>
        </div>
        ${createFormHtml}
        <div class="admin-editor-surface">
          <div class="admin-editor-list">
            ${units.map(unit => {
              const meta = getAdminAccentMeta('unit', unit);
              const photos = getOfficePhotoSet(unit, { allowFallback: false });
              return `
                <form class="admin-editor-form admin-styled-card ${meta.cls}" onsubmit="window.adminSavePhysicalUnit(event, '${htmlEscape(unit.id)}')">
                  <div class="admin-card-header">
                    ${meta.thumb
                      ? `<img src="${htmlEscape(meta.thumb)}" alt="${htmlEscape(unit.nombre)}" class="admin-card-thumb" loading="lazy" />`
                      : `<div class="admin-card-icon ${meta.cls}" aria-hidden="true">🏢</div>`}
                    <div class="admin-card-header-meta">
                      <div class="admin-card-title-row">
                        <h4>${htmlEscape(unit.nombre)}</h4>
                        <span class="admin-cat-pill ${meta.cls}">$${Number(unit.monthly_price || 550).toLocaleString('en-US')}/mes</span>
                        <span class="admin-active-pill ${unit.activo ? 'is-on' : 'is-off'}">${unit.activo ? 'Activo' : 'Inactivo'}</span>
                      </div>
                      <small class="admin-card-subtitle">${unit.supports_fixed_desk ? `Modalidad mixta · ${Number(unit.total_desks || 4)} escritorios físicos` : 'Alquiler de oficina completa'} · ID: ${htmlEscape(unit.id)}</small>
                    </div>
                  </div>
                  ${renderAdminCoverStrip('unit', unit.id, photos)}
                  <div class="admin-editor-grid">
                    <label>Nombre<input class="form-control" name="nombre" value="${htmlEscape(unit.nombre)}" required /></label>
                    <label>Precio mensual oficial (USD + IVA)<input class="form-control" type="number" min="0" step="1" name="monthly_price" value="${htmlEscape(unit.monthly_price != null ? unit.monthly_price : 550)}" required /></label>
                    <label>Escritorios físicos (0 = solo completa)<input class="form-control" type="number" min="0" max="20" name="total_desks" value="${htmlEscape(unit.total_desks != null ? unit.total_desks : 0)}" required /></label>
                    <label>Tipo<select class="form-control" name="tipo">
                      ${Object.entries(typeLabels).map(([val, lbl]) => `<option value="${val}" ${unit.tipo === val ? 'selected' : ''}>${htmlEscape(lbl)}</option>`).join('')}
                    </select></label>
                    <label>Cap. mín.<input class="form-control" type="number" min="1" name="capacidad_min" value="${htmlEscape(unit.capacidad_min)}" required /></label>
                    <label>Cap. máx.<input class="form-control" type="number" min="1" name="capacidad_max" value="${htmlEscape(unit.capacidad_max)}" required /></label>
                    <label class="admin-editor-wide">Descripción<input class="form-control" name="descripcion" value="${htmlEscape(unit.descripcion || '')}" /></label>
                    <label class="admin-editor-check"><input type="checkbox" name="supports_fixed_desk" ${unit.supports_fixed_desk ? 'checked' : ''} /> Permite Escritorio Fijo ($200/mes)</label>
                    <label class="admin-editor-check"><input type="checkbox" name="supports_team_4_plan" ${unit.supports_team_4_plan ? 'checked' : ''} /> Permite Plan Equipo 4p ($780/mes)</label>
                    <label class="admin-editor-check"><input type="checkbox" name="activo" ${unit.activo ? 'checked' : ''} /> Disponible para reserva</label>
                  </div>
                  <div class="admin-card-actions-bar">
                    <button type="submit" class="btn btn-primary btn-sm">Guardar ${htmlEscape(unit.nombre)}</button>
                    <button type="button" class="btn btn-sm btn-danger-subtle" onclick="window.adminDeletePhysicalUnit('${htmlEscape(unit.id)}', '${htmlEscape(unit.nombre)}')">Eliminar oficina</button>
                  </div>
                </form>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  window.adminCreatePhysicalUnit = async function(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const nombre = form.elements.nombre.value.trim();
    const id = (form.elements.id.value || '').trim() || slugifyAdminId(nombre, 'oficina');
    const created = {
      id,
      nombre,
      tipo: 'oficina_privada',
      plan_id: 'oficinas-privadas',
      monthly_price: Number(form.elements.monthly_price.value || 550),
      total_desks: Number(form.elements.total_desks.value || 0),
      supports_fixed_desk: Boolean(form.elements.supports_fixed_desk.checked),
      supports_team_4_plan: Boolean(form.elements.supports_team_4_plan.checked),
      capacidad_min: Number(form.elements.capacidad_min.value || 1),
      capacidad_max: Number(form.elements.capacidad_max.value || 4),
      descripcion: form.elements.descripcion.value.trim(),
      cover_image: 'assets/img/espacios/oficina-5/img-4228.jpg',
      gallery_images: ['assets/img/espacios/oficina-5/img-4228.jpg'],
      fotos: ['assets/img/espacios/oficina-5/img-4228.jpg'],
      activo: form.elements.activo.checked
    };
    try {
      await db.savePhysicalUnitRemote(created);
      db.savePhysicalUnit(created, (state.profile && state.profile.email) || 'admin');
      state.adminCreateKind = null;
      await refreshLiveCatalogAndFrontend(`Oficina "${created.nombre}" creada en Supabase.`);
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  window.adminDeletePhysicalUnit = async function(unitId, unitName) {
    if (!window.confirm(`¿Eliminar permanentemente "${unitName}" de Supabase? Esta acción no se puede deshacer.`)) return;
    try {
      await db.deletePhysicalUnitRemote(unitId);
      await refreshLiveCatalogAndFrontend(`Oficina "${unitName}" eliminada permanentemente.`);
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  window.adminSavePhysicalUnit = async function(event, unitId) {
    event.preventDefault();
    const form = event.currentTarget;
    const existing = db.getPhysicalUnit(unitId) || { id: unitId };
    const tipo = form.elements.tipo.value;
    const updated = {
      ...existing,
      nombre: form.elements.nombre.value.trim(),
      tipo,
      plan_id: 'oficinas-privadas',
      monthly_price: Number(form.elements.monthly_price.value || 550),
      total_desks: Number(form.elements.total_desks.value || 0),
      supports_fixed_desk: Boolean(form.elements.supports_fixed_desk.checked),
      supports_team_4_plan: Boolean(form.elements.supports_team_4_plan.checked),
      capacidad_min: Number(form.elements.capacidad_min.value),
      capacidad_max: Number(form.elements.capacidad_max.value),
      descripcion: form.elements.descripcion.value.trim(),
      activo: form.elements.activo.checked
    };
    try {
      await db.savePhysicalUnitRemote(updated);
      db.savePhysicalUnit(updated, (state.profile && state.profile.email) || 'admin');
      await refreshLiveCatalogAndFrontend(`Oficina "${updated.nombre}" guardada ($${updated.monthly_price}/mes · ${updated.total_desks} escritorios).`);
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  function renderAdminSpacesByGroup(group) {
    const isSalas = group === 'salas';
    const allSpaces = db.getSpaces(false);
    const spaces = allSpaces.filter(s => isSalas
      ? s.categoria === 'salas'
      : s.categoria !== 'salas'
    );
    const createKey = isSalas ? 'sala' : 'compartida';
    const defaultCat = isSalas ? 'salas' : 'coworking';
    const createFormHtml = state.adminCreateKind === createKey ? `
      <form class="admin-editor-form admin-styled-card ${isSalas ? 'accent-salas' : 'accent-social'} admin-create-card" onsubmit="window.adminCreateSpace(event, '${createKey}')">
        <div class="admin-card-header">
          <div class="admin-card-icon ${isSalas ? 'accent-salas' : 'accent-social'}" aria-hidden="true">${isSalas ? '🏛️' : '✨'}</div>
          <div class="admin-card-header-meta">
            <div class="admin-card-title-row"><h4>${isSalas ? 'Nueva Sala de Reuniones' : 'Nueva Área Compartida / Eventos'}</h4></div>
            <small class="admin-card-subtitle">Se creará en Supabase; luego podrás subir sus fotos locales y configurar tarifas.</small>
          </div>
        </div>
        <div class="admin-editor-grid">
          <label>Nombre<input class="form-control" name="nombre" placeholder="${isSalas ? 'Ej. Sala Madrid' : 'Ej. Terraza Coworking'}" required /></label>
          <label>ID único (opcional)<input class="form-control" name="id" pattern="[a-z0-9-]*" placeholder="${isSalas ? 'ej. madrid' : 'ej. terraza'}" /></label>
          <label>Capacidad máxima<input class="form-control" type="number" min="1" name="capacidad_max" value="${isSalas ? '10' : '25'}" required /></label>
          <label>Escritorios físicos (si aplica)<input class="form-control" type="number" min="0" max="50" name="total_desks" value="0" /></label>
          <label>Mesas<input class="form-control" name="capacidad_mesa" placeholder="Ej. 1 mesa ejecutiva" /></label>
          <label>Sillas<input class="form-control" name="capacidad_sillas" placeholder="Ej. 10 sillas" /></label>
          <label>Categoría<select class="form-control" name="categoria">
            ${[['salas', 'Salas de Reuniones'], ['area-social', 'Área Social'], ['coworking', 'Zona Compartida / Coworking'], ['metropolis', 'Metrópolis / Eventos']].map(([val, lbl]) => `<option value="${val}" ${defaultCat === val ? 'selected' : ''}>${lbl}</option>`).join('')}
          </select></label>
          <label class="admin-editor-wide">Equipamiento (separado por comas)<textarea class="form-control" name="equipamiento" rows="2">Wi-Fi ilimitado, Hidratación, Aire acondicionado</textarea></label>
          <label class="admin-editor-wide">Descripción<textarea class="form-control" name="descripcion" rows="2" required></textarea></label>
          <label class="admin-editor-check"><input type="checkbox" name="elegible_bolsa_horas" /> Elegible para Bolsa de Horas</label>
          <label class="admin-editor-check"><input type="checkbox" name="activo" checked /> Publicado y reservable</label>
        </div>
        <div class="admin-card-actions-bar">
          <button type="submit" class="btn btn-primary btn-sm">Crear en Supabase</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.toggleAdminCreateForm(null)">Cancelar</button>
        </div>
      </form>
    ` : '';

    return `
      <div class="booking-main-card admin-editor-card">
        <div class="admin-section-toolbar">
          <div>
            <h3>${isSalas ? `Salas de reuniones (${spaces.length})` : `Áreas compartidas y eventos (${spaces.length})`}</h3>
            <p>${isSalas
              ? 'Gestiona Sala Beijing, Sala Londres, Sala Tokio, Sala Berlín o crea nuevas salas con sus fotos locales y elegibilidad de Bolsa de Horas.'
              : 'Gestiona Área Social, Zona Compartida (escritorios fijos), Metrópolis o crea nuevas áreas compartidas con sus fotos locales.'}</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.toggleAdminCreateForm('${createKey}')">${isSalas ? '+ Agregar sala' : '+ Agregar área'}</button>
        </div>
        ${createFormHtml}
        <div class="admin-editor-surface">
          <div class="admin-editor-list">
            ${spaces.map(space => {
              const meta = getAdminAccentMeta('space', space);
              const photos = getSpacePhotos(space, { allowFallback: false });
              return `
                <form class="admin-editor-form admin-styled-card ${meta.cls}" onsubmit="window.adminSaveSpace(event, '${htmlEscape(space.id)}')">
                  <div class="admin-card-header">
                    ${meta.thumb
                      ? `<img src="${htmlEscape(meta.thumb)}" alt="${htmlEscape(space.nombre)}" class="admin-card-thumb" loading="lazy" />`
                      : `<div class="admin-card-icon ${meta.cls}" aria-hidden="true">🏛️</div>`}
                    <div class="admin-card-header-meta">
                      <div class="admin-card-title-row">
                        <h4>${htmlEscape(space.nombre)}</h4>
                        <span class="admin-cat-pill ${meta.cls}">${htmlEscape(meta.label)}</span>
                        <span class="admin-active-pill ${space.activo ? 'is-on' : 'is-off'}">${space.activo ? 'Activo' : 'Inactivo'}</span>
                      </div>
                      <small class="admin-card-subtitle">Máx. ${htmlEscape(space.capacidad_max || space.cap_maxima)} pers.${Number(space.total_desks) > 0 ? ` · ${space.total_desks} escritorios fijos` : ''} · ID: ${htmlEscape(space.id)}</small>
                    </div>
                  </div>
                  ${renderAdminCoverStrip('space', space.id, photos)}
                  <div class="admin-editor-grid">
                    <label>Nombre<input class="form-control" name="nombre" value="${htmlEscape(space.nombre)}" required /></label>
                    <label>Capacidad máxima<input class="form-control" type="number" min="1" name="capacidad_max" value="${htmlEscape(space.capacidad_max || space.cap_maxima)}" required /></label>
                    <label>Escritorios físicos (si aplica)<input class="form-control" type="number" min="0" max="50" name="total_desks" value="${htmlEscape(space.total_desks != null ? space.total_desks : 0)}" /></label>
                    <label>Mesas<input class="form-control" name="capacidad_mesa" value="${htmlEscape(space.capacidad_mesa || space.cap_mesa || '')}" /></label>
                    <label>Sillas<input class="form-control" name="capacidad_sillas" value="${htmlEscape(space.capacidad_sillas || space.cap_sillas || '')}" /></label>
                    <label>Categoría<select class="form-control" name="categoria">${[['salas', 'Salas'], ['area-social', 'Área Social'], ['coworking', 'Zona Compartida / Coworking'], ['metropolis', 'Metrópolis / Eventos']].map(([value, label]) => `<option value="${value}" ${space.categoria === value ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
                    <label class="admin-editor-wide">Equipamiento (separado por comas)<textarea class="form-control" name="equipamiento" rows="2">${htmlEscape((space.equipamiento || space.incluye || []).join(', '))}</textarea></label>
                    <label class="admin-editor-wide">Descripción<textarea class="form-control" name="descripcion" rows="2" required>${htmlEscape(space.descripcion || '')}</textarea></label>
                    <label class="admin-editor-check"><input type="checkbox" name="elegible_bolsa_horas" ${space.elegible_bolsa_horas ? 'checked' : ''} /> Elegible para Bolsa de Horas</label>
                    <label class="admin-editor-check"><input type="checkbox" name="activo" ${space.activo ? 'checked' : ''} /> Publicado y reservable</label>
                  </div>
                  <div class="admin-card-actions-bar">
                    <button type="submit" class="btn btn-primary btn-sm">Guardar ${htmlEscape(space.nombre)}</button>
                    <button type="button" class="btn btn-sm btn-danger-subtle" onclick="window.adminDeleteSpace('${htmlEscape(space.id)}', '${htmlEscape(space.nombre)}')">${isSalas ? 'Eliminar sala' : 'Eliminar área'}</button>
                  </div>
                </form>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  window.adminCreateSpace = async function(event, createKey) {
    event.preventDefault();
    const form = event.currentTarget;
    const nombre = form.elements.nombre.value.trim();
    const id = (form.elements.id.value || '').trim() || slugifyAdminId(nombre, createKey);
    const categoria = form.elements.categoria.value;
    const created = {
      id,
      slug: id,
      nombre,
      tipo: categoria === 'salas' ? 'sala' : (categoria === 'metropolis' ? 'conferencia' : 'coworking'),
      categoria,
      capacidad_max: Number(form.elements.capacidad_max.value || 10),
      total_desks: Number(form.elements.total_desks.value || 0),
      capacidad_mesa: form.elements.capacidad_mesa.value.trim() || null,
      capacidad_sillas: form.elements.capacidad_sillas.value.trim() || null,
      equipamiento: form.elements.equipamiento.value.split(',').map(v => v.trim()).filter(Boolean),
      descripcion: form.elements.descripcion.value.trim(),
      elegible_bolsa_horas: Boolean(form.elements.elegible_bolsa_horas.checked),
      cover_image: null,
      gallery_images: [],
      fotos: [],
      activo: form.elements.activo.checked
    };
    try {
      await db.saveSpaceRemote(created);
      db.saveSpace(created, (state.profile && state.profile.email) || 'admin');
      state.adminCreateKind = null;
      await refreshLiveCatalogAndFrontend(`"${created.nombre}" creado en Supabase.`);
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  window.adminDeleteSpace = async function(spaceId, spaceName) {
    if (!window.confirm(`¿Eliminar permanentemente "${spaceName}" de Supabase? Esta acción no se puede deshacer.`)) return;
    try {
      await db.deleteSpaceRemote(spaceId);
      await refreshLiveCatalogAndFrontend(`"${spaceName}" eliminado permanentemente.`);
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  window.adminSaveSpace = async function(event, spaceId) {
    event.preventDefault();
    const form = event.currentTarget;
    const existing = db.getSpace(spaceId);
    const updated = {
      ...existing,
      nombre: form.elements.nombre.value.trim(),
      capacidad_max: Number(form.elements.capacidad_max.value),
      total_desks: Number(form.elements.total_desks.value || 0),
      capacidad_mesa: form.elements.capacidad_mesa.value.trim() || null,
      capacidad_sillas: form.elements.capacidad_sillas.value.trim() || null,
      categoria: form.elements.categoria.value,
      equipamiento: form.elements.equipamiento.value.split(',').map(value => value.trim()).filter(Boolean),
      descripcion: form.elements.descripcion.value.trim(),
      elegible_bolsa_horas: Boolean(form.elements.elegible_bolsa_horas.checked),
      activo: form.elements.activo.checked
    };
    try {
      await db.saveSpaceRemote(updated);
      db.saveSpace(updated, (state.profile && state.profile.email) || 'admin');
      await refreshLiveCatalogAndFrontend(`Espacio "${updated.nombre}" actualizado en vivo.`);
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  function renderAdminPlanForm(plan) {
    const isNew = !plan;
    const values = plan || {
      id: '', nombre: '', tipo: 'mensual', precio: '', frecuencia: '', espacio: '',
      horas_sala: '', horas_sala_mes: 0, badge: '', descripcion: '', beneficios: [], activo: true
    };
    const meta = getAdminAccentMeta('plan', plan);
    return `
      <form class="admin-editor-form admin-plan-form admin-styled-card ${meta.cls}" onsubmit="window.adminSavePlan(event)">
        <div class="admin-card-header">
          <div class="admin-card-icon ${meta.cls}" aria-hidden="true">${meta.icon}</div>
          <div class="admin-card-header-meta">
            <div class="admin-card-title-row">
              <h4>${isNew ? 'Crear nuevo plan' : htmlEscape(values.nombre)}</h4>
              <span class="admin-cat-pill ${meta.cls}">${htmlEscape(meta.label)}</span>
              ${isNew ? '' : `<span class="admin-active-pill ${values.activo ? 'is-on' : 'is-off'}">${values.activo ? 'Activo' : 'Inactivo'}</span>`}
            </div>
            <small class="admin-card-subtitle">${isNew ? 'Completa los campos para agregar un plan comercial' : `ID: ${htmlEscape(values.id)} · $${Number(values.precio || 0).toFixed(2)} USD ${htmlEscape(values.precio_periodo || '')} · ${Number(values.horas_sala_mes || 0)}h de sala/mes`}</small>
          </div>
        </div>
        <input type="hidden" name="original_id" value="${htmlEscape(values.id)}" />
        ${isNew ? '' : `<input type="hidden" name="id" value="${htmlEscape(values.id)}" />`}
        <div class="admin-editor-grid">
          ${isNew ? `<label>ID único<input class="form-control" name="id" value="" pattern="[a-z0-9-]+" placeholder="ej. plan-corporativo" required /></label>` : ''}
          <label>Nombre<input class="form-control" name="nombre" value="${htmlEscape(values.nombre)}" required /></label>
          <label>Tipo<select class="form-control" name="tipo"><option value="por_dia" ${values.tipo === 'por_dia' ? 'selected' : ''}>Por día</option><option value="mensual" ${values.tipo === 'mensual' ? 'selected' : ''}>Mensual</option></select></label>
          <label>Precio USD<input class="form-control" type="number" min="0" step="0.01" name="precio" value="${htmlEscape(values.precio)}" required /></label>
          <label>Frecuencia<input class="form-control" name="frecuencia" value="${htmlEscape(values.frecuencia)}" required /></label>
          <label>Espacio incluido<input class="form-control" name="espacio" value="${htmlEscape(values.espacio)}" required /></label>
          <label>Texto horas de sala<input class="form-control" name="horas_sala" value="${htmlEscape(values.horas_sala)}" required /></label>
          <label>Horas abonadas/mes (num)<input class="form-control" type="number" min="0" name="horas_sala_mes" value="${htmlEscape(values.horas_sala_mes != null ? values.horas_sala_mes : 0)}" required /></label>
          <label>Etiqueta<input class="form-control" name="badge" value="${htmlEscape(values.badge || '')}" /></label>
          <label class="admin-editor-wide">Descripción<textarea class="form-control" name="descripcion" rows="2" required>${htmlEscape(values.descripcion || '')}</textarea></label>
          <label class="admin-editor-wide">Beneficios (separados por comas)<textarea class="form-control" name="beneficios" rows="2">${htmlEscape((values.beneficios || values.benefits || []).join(', '))}</textarea></label>
          <label class="admin-editor-check"><input type="checkbox" name="activo" ${values.activo ? 'checked' : ''} /> Disponible para reserva</label>
        </div>
        <div class="admin-card-actions-bar">
          <button type="submit" class="btn btn-primary btn-sm">${isNew ? 'Crear plan en Supabase' : 'Guardar cambios'}</button>
          ${isNew
            ? `<button type="button" class="btn btn-outline btn-sm" onclick="window.toggleAdminCreateForm(null)">Cancelar</button>`
            : `<button type="button" class="btn btn-sm btn-danger-subtle" onclick="window.adminDeletePlan('${htmlEscape(values.id)}', '${htmlEscape(values.nombre)}')">Eliminar plan</button>`}
        </div>
      </form>
    `;
  }

  function renderAdminPlans() {
    const plans = db.getPlans(false);
    return `
      <div class="booking-main-card admin-editor-card">
        <div class="admin-section-toolbar">
          <div>
            <h3>Planes y membresías (${plans.length})</h3>
            <p>Los precios se expresan en USD (+IVA 16%). Crea, edita o elimina planes directamente en Supabase.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.toggleAdminCreateForm('plan')">+ Nuevo plan</button>
        </div>
        ${state.adminCreateKind === 'plan' ? `<div style="margin-bottom:1.25rem;">${renderAdminPlanForm(null)}</div>` : ''}
        <div class="admin-editor-surface">
          <div class="admin-editor-list">${plans.map(renderAdminPlanForm).join('')}</div>
        </div>
      </div>
    `;
  }

  window.adminSavePlan = async function(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const id = form.elements.id.value.trim();
    const plan = {
      ...(form.elements.original_id.value ? db.getPlan(form.elements.original_id.value) : {}),
      id,
      nombre: form.elements.nombre.value.trim(),
      tipo: form.elements.tipo.value,
      precio: Number(form.elements.precio.value),
      precio_periodo: form.elements.tipo.value === 'por_dia' ? 'por día' : 'por mes',
      frecuencia: form.elements.frecuencia.value.trim(),
      espacio: form.elements.espacio.value.trim(),
      horas_sala: form.elements.horas_sala.value.trim(),
      horas_sala_mes: Number(form.elements.horas_sala_mes.value || 0),
      badge: form.elements.badge.value.trim(),
      descripcion: form.elements.descripcion.value.trim(),
      beneficios: form.elements.beneficios.value.split(',').map(value => value.trim()).filter(Boolean),
      activo: form.elements.activo.checked
    };
    try {
      await db.savePlanRemote(plan);
      db.savePlan(plan, (state.profile && state.profile.email) || 'admin');
      state.adminCreateKind = null;
      await refreshLiveCatalogAndFrontend(`Plan "${plan.nombre}" guardado y sincronizado en vivo.`);
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  window.adminDeletePlan = async function(planId, planName) {
    if (!window.confirm(`¿Eliminar permanentemente el plan "${planName}" de Supabase? Esta acción no se puede deshacer.`)) return;
    try {
      await db.deletePlanRemote(planId);
      await refreshLiveCatalogAndFrontend(`Plan "${planName}" eliminado permanentemente.`);
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  window.adminDeactivatePlan = window.adminDeletePlan;

  function renderAdminSettings() {
    const hours = db.getBusinessHours();
    const sundayHour = hours.find(h => h.day === 0);
    const isSundayOpen = Boolean(sundayHour && sundayHour.abierto);
    const rules = db.getPricingRules();
    const spaces = db.getSpaces(false);
    const eligibleIds = db.getEligibleCreditSpaceIds();
    const ruleLabels = { lun_vie: 'Lunes a viernes', sabado: 'Sábados', domingo_feriado: 'Domingos', feriado: 'Feriados' };

    const rulesHtml = spaces.map(space => {
      const meta = getAdminAccentMeta('space', space);
      const allSpaceRules = rules.filter(rule => rule.space_id === space.id);
      const visibleRules = isSundayOpen
        ? allSpaceRules
        : allSpaceRules.filter(rule => rule.tipo_dia !== 'domingo_feriado');
      const hasHiddenSundayRule = !isSundayOpen && allSpaceRules.some(rule => rule.tipo_dia === 'domingo_feriado');
      return `
        <section class="admin-settings-space admin-styled-card ${meta.cls}">
          <div class="admin-card-header">
            <img src="${htmlEscape(meta.thumb)}" alt="${htmlEscape(space.nombre)}" class="admin-card-thumb" loading="lazy" />
            <div class="admin-card-header-meta">
              <div class="admin-card-title-row">
                <h4>${htmlEscape(space.nombre)}</h4>
                <span class="admin-cat-pill ${meta.cls}">${htmlEscape(meta.label)}</span>
                <span class="admin-active-pill ${space.activo ? 'is-on' : 'is-off'}">${space.activo ? 'Activo' : 'Inactivo'}</span>
              </div>
              <small class="admin-card-subtitle">${visibleRules.length ? `${visibleRules.length} reglas de tarifa por día` : 'Comercializado por planes (sin tarifa por hora)'}</small>
            </div>
          </div>
          <div class="admin-settings-rows">
            ${visibleRules.length ? visibleRules.map(rule => `
              <form class="admin-price-form admin-setting-row" onsubmit="window.adminSavePricingRule(event, '${htmlEscape(space.id)}', '${htmlEscape(rule.tipo_dia)}')">
                <div class="admin-price-day-title">${ruleLabels[rule.tipo_dia] || htmlEscape(rule.tipo_dia)}</div>
                <div class="admin-price-fields-grid">
                  <label>1.ª hora<input class="form-control" type="number" min="0" step="0.01" name="tarifa_1h" value="${rule.tarifa_1h == null ? '' : htmlEscape(rule.tarifa_1h)}" /></label>
                  <label>Umbral N<input class="form-control" type="number" min="1" name="horas_umbral" value="${rule.horas_umbral == null ? '' : htmlEscape(rule.horas_umbral)}" /></label>
                  <label>Desde N horas<input class="form-control" type="number" min="0" step="0.01" name="tarifa_desde_umbral" value="${rule.tarifa_desde_umbral == null ? '' : htmlEscape(rule.tarifa_desde_umbral)}" /></label>
                  <label>Tarifa plana USD<input class="form-control" type="number" min="0" step="0.01" name="tarifa_plana" value="${rule.tarifa_plana == null ? '' : htmlEscape(rule.tarifa_plana)}" /></label>
                </div>
                <div class="admin-price-footer-row">
                  <div class="admin-price-checks">
                    <label class="admin-editor-check"><input type="checkbox" name="requiere_asesor" ${rule.requiere_asesor ? 'checked' : ''} /> Confirmar con asesor</label>
                    <label class="admin-editor-check"><input type="checkbox" name="activo" ${rule.activo ? 'checked' : ''} /> Activa</label>
                  </div>
                  <button type="submit" class="btn btn-primary btn-sm">Guardar tarifa</button>
                </div>
              </form>
            `).join('') : '<p class="admin-card-subtitle" style="margin:0;">Este espacio se reserva mediante Day Pass y Membresías en la pestaña Planes.</p>'}
            ${hasHiddenSundayRule ? '<p class="admin-sunday-closed-note">ℹ️ Domingos cerrados en Horarios de atención. Si habilitas los domingos arriba, podrás editar su tarifa aquí.</p>' : ''}
          </div>
        </section>
      `;
    }).join('');

    return `
      <div class="booking-main-card admin-editor-card">
        <h3>Horarios, tarifas, feriados y Bolsa de Horas</h3>
        <p>Configura los horarios operativos, tarifas por día, feriados y salas elegibles sincronizados en vivo.</p>
        <div class="admin-editor-surface">
          <div class="admin-editor-list">
            <section class="admin-settings-space admin-styled-card accent-salas">
              <div class="admin-card-header">
                <div class="admin-card-icon accent-salas" aria-hidden="true">🎟️</div>
                <div class="admin-card-header-meta">
                  <div class="admin-card-title-row">
                    <h4>Salas elegibles para Bolsa de Horas de Membresías</h4>
                    <span class="admin-cat-pill accent-salas">Bolsa de Horas</span>
                    <span class="admin-active-pill is-on">${eligibleIds.length} activas</span>
                  </div>
                  <small class="admin-card-subtitle">Por defecto incluye únicamente Sala Beijing y Sala Londres (excluye Tokio, Berlín, Área Social y Metrópolis).</small>
                </div>
              </div>
              <form class="admin-setting-row" onsubmit="window.adminSaveEligibleCreditSpaces(event)" style="display:flex; flex-wrap:wrap; gap:1rem; align-items:center; justify-content:space-between;">
                <div style="display:flex; flex-wrap:wrap; gap:1rem; align-items:center;">
                  ${spaces.filter(sp => sp.id !== 'espacio-compartido').map(sp => `
                    <label class="admin-editor-check">
                      <input type="checkbox" name="eligible_spaces" value="${htmlEscape(sp.id)}" ${eligibleIds.includes(sp.id) ? 'checked' : ''} />
                      ${htmlEscape(sp.nombre)}
                    </label>
                  `).join('')}
                </div>
                <button type="submit" class="btn btn-primary btn-sm">Guardar salas elegibles</button>
              </form>
            </section>

            <section class="admin-settings-space admin-styled-card accent-social">
              <div class="admin-card-header">
                <div class="admin-card-icon accent-social" aria-hidden="true">👥</div>
                <div class="admin-card-header-meta">
                  <div class="admin-card-title-row">
                    <h4>Tope diario de reservas individuales en Área Social</h4>
                    <span class="admin-cat-pill accent-social">Aforo Coworking</span>
                    <span class="admin-active-pill is-on">Límite actual: ${db.getSocialDailyIndividualLimit()}</span>
                  </div>
                  <small class="admin-card-subtitle">El día se bloquea para Day Pass / Freelancers solo cuando las reservas individuales superen este límite (&gt; ${db.getSocialDailyIndividualLimit()}).</small>
                </div>
              </div>
              <form class="admin-setting-row" onsubmit="window.adminSaveSocialDailyLimit(event)" style="display:flex; flex-wrap:wrap; gap:1rem; align-items:flex-end; justify-content:space-between;">
                <label style="min-width:220px;">Límite diario de reservas individuales
                  <input class="form-control" type="number" min="1" max="200" name="social_daily_individual_limit" value="${htmlEscape(db.getSocialDailyIndividualLimit())}" required />
                </label>
                <button type="submit" class="btn btn-primary btn-sm">Guardar límite diario</button>
              </form>
            </section>

            <section class="admin-settings-space admin-styled-card accent-oficinas">
              <div class="admin-card-header">
                <div class="admin-card-icon accent-oficinas" aria-hidden="true">🕒</div>
                <div class="admin-card-header-meta">
                  <div class="admin-card-title-row">
                    <h4>Horario de atención</h4>
                    <span class="admin-cat-pill accent-oficinas">Operación semanal</span>
                    <span class="admin-active-pill is-on">${hours.filter(h => h.abierto).length} días abiertos</span>
                  </div>
                  <small class="admin-card-subtitle">Define qué días están abiertos al público y su horario de apertura y cierre (America/Caracas).</small>
                </div>
              </div>
              <div class="admin-settings-rows">
                ${hours.map(hour => `
                  <form class="admin-hours-form admin-setting-row" onsubmit="window.adminSaveBusinessHour(event, ${hour.day})">
                    <strong class="admin-hours-day-name">${htmlEscape(hour.name)}</strong>
                    <div class="admin-hours-inputs-group">
                      <label>Desde (0–23h)<input class="form-control" type="number" min="0" max="23" name="open" value="${htmlEscape(hour.open)}" required /></label>
                      <label>Hasta (1–24h)<input class="form-control" type="number" min="1" max="24" name="close" value="${htmlEscape(hour.close)}" required /></label>
                    </div>
                    <div class="admin-hours-actions-group">
                      <label class="admin-editor-check"><input type="checkbox" name="abierto" ${hour.abierto ? 'checked' : ''} /> Abierto al público</label>
                      <button type="submit" class="btn btn-primary btn-sm">Guardar horario</button>
                    </div>
                  </form>
                `).join('')}
              </div>
            </section>

            <div class="admin-settings-rules">
              ${rulesHtml}
            </div>

            <section class="admin-holidays admin-styled-card accent-eventos">
              <div class="admin-card-header">
                <div class="admin-card-icon accent-eventos" aria-hidden="true">📅</div>
                <div class="admin-card-header-meta">
                  <div class="admin-card-title-row">
                    <h4>Días feriados y bloqueos especiales</h4>
                    <span class="admin-cat-pill accent-eventos">Calendario</span>
                    <span class="admin-active-pill is-on">${db.getHolidays().length} registrados</span>
                  </div>
                  <small class="admin-card-subtitle">Los domingos permanecen cerrados por defecto. Agrega o elimina feriados nacionales.</small>
                </div>
              </div>
              <form class="admin-holiday-add-form admin-setting-row" onsubmit="window.adminSaveHoliday(event)">
                <label>Fecha<input class="form-control" type="date" name="fecha" required /></label>
                <label>Descripción<input class="form-control" name="descripcion" placeholder="Ej. Feriado nacional" required /></label>
                <button type="submit" class="btn btn-primary btn-sm">Agregar feriado</button>
              </form>
              <ul class="admin-holidays-list">${db.getHolidays().map(date => `<li class="admin-setting-row"><span><strong>${htmlEscape(date)}</strong></span> <button type="button" class="btn btn-outline btn-sm" onclick="window.adminDeleteHoliday('${htmlEscape(date)}')">Eliminar</button></li>`).join('')}</ul>
            </section>
          </div>
        </div>
      </div>
    `;
  }

  window.adminSaveSocialDailyLimit = async function(event) {
    event.preventDefault();
    const limitVal = Number(event.currentTarget.elements.social_daily_individual_limit.value || 20);
    try {
      await db.saveSocialDailyLimitRemote(limitVal);
      await refreshLiveCatalogAndFrontend(`Tope diario de Área Social actualizado a ${limitVal} reservas.`);
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  window.adminSaveEligibleCreditSpaces = async function(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const checked = Array.from(form.querySelectorAll('input[name="eligible_spaces"]:checked')).map(el => el.value);
    try {
      await db.saveEligibleCreditSpacesRemote(checked);
      db.saveEligibleCreditSpaceIds(checked, (state.profile && state.profile.email) || 'admin');
      await refreshLiveCatalogAndFrontend('Salas elegibles actualizadas en vivo.');
      await renderAdminPanel();
    } catch (error) {
      alert(translateAuthError(error));
    }
  };

  window.adminSavePricingRule = async function(event, spaceId, dayType) {
    event.preventDefault();
    const form = event.currentTarget;
    const numberOrNull = name => form.elements[name].value === '' ? null : Number(form.elements[name].value);
    const rule = {
      ...(db.getPricingRules().find(item => item.space_id === spaceId && item.tipo_dia === dayType) || {}),
      space_id: spaceId,
      tipo_dia: dayType,
      tarifa_1h: numberOrNull('tarifa_1h'),
      horas_umbral: numberOrNull('horas_umbral'),
      tarifa_desde_umbral: numberOrNull('tarifa_desde_umbral'),
      tarifa_plana: numberOrNull('tarifa_plana'),
      requiere_asesor: form.elements.requiere_asesor.checked,
      activo: form.elements.activo.checked
    };
    try {
      await db.savePricingRuleRemote(rule);
      db.savePricingRule(rule, (state.profile && state.profile.email) || 'admin');
      await refreshLiveCatalogAndFrontend('Tarifa guardada y sincronizada en vivo.');
      await renderAdminPanel();
    } catch (error) {
      alert(translateAuthError(error));
    }
  };

  window.adminSaveBusinessHour = async function(event, day) {
    event.preventDefault();
    const form = event.currentTarget;
    const current = db.getBusinessHours().find(hour => hour.day === day);
    const hour = {
      ...current,
      open: Number(form.elements.open.value),
      close: Number(form.elements.close.value),
      abierto: Boolean(form.elements.abierto.checked)
    };
    if (hour.close <= hour.open) {
      alert('La hora de cierre debe ser posterior a la hora de apertura.');
      return;
    }
    try {
      await db.saveBusinessHourRemote(hour);
      db.updateBusinessHour(day, hour, (state.profile && state.profile.email) || 'admin');
      await refreshLiveCatalogAndFrontend('Horario de atención guardado en vivo.');
      await renderAdminPanel();
    } catch (error) {
      alert(translateAuthError(error));
    }
  };

  window.adminSaveHoliday = async function(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const holiday = {
      fecha: form.elements.fecha.value,
      descripcion: form.elements.descripcion.value.trim(),
      activo: true
    };
    try {
      await db.saveHolidayRemote(holiday);
      db.saveHoliday(holiday.fecha, holiday.descripcion, (state.profile && state.profile.email) || 'admin');
      await refreshLiveCatalogAndFrontend('Feriado agregado en vivo.');
      await renderAdminPanel();
    } catch (error) {
      alert(translateAuthError(error));
    }
  };

  window.adminDeleteHoliday = async function(date) {
    try {
      await db.deleteHolidayRemote(date);
      db.removeHoliday(date, (state.profile && state.profile.email) || 'admin');
      await refreshLiveCatalogAndFrontend('Feriado eliminado en vivo.');
      await renderAdminPanel();
    } catch (error) {
      alert(translateAuthError(error));
    }
  };

  window.adminSetStatus = async function(id, status) {
    try {
      const res = await db.updateReservationStatusRemote(id, status, (state.profile && state.profile.email) || 'admin');
      await renderAdminPanel();
      if (res && res.creditCreated) {
        showAdminToast(`Membresía ${res.creditCreated.reservation_code} confirmada: se abonaron ${res.creditCreated.hours_total} horas de sala a ${res.creditCreated.client_email}.`, 'success');
      } else {
        showAdminToast(`Reserva actualizada a estado "${reservationStatusLabel(status)}".`, 'success');
      }
    } catch (error) {
      showAdminToast(translateAuthError(error), 'error');
      await renderAdminPanel();
    }
  };

  window.adminLogout = async function() {
    try {
      await db.signOut();
      state.session = null;
      state.profile = null;
      state.localAdminUnlocked = false;
      syncUserHeader();
      navigateTo('home');
    } catch (error) {
      alert(translateAuthError(error));
    }
  };

  // --- MODAL DE TÉRMINOS Y CONDICIONES ---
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
              METRO-HUB Coworking Space C.A. · Av. Pedro Eraso, Las Mercedes, Centro Comercial Paseo Las Mercedes, Piso 2, Local 154, Caracas - Venezuela.
            </p>
            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">1. Naturaleza de la reserva</h4>
            <p>La solicitud generada por el usuario constituye una <strong>PRE-RESERVA</strong>. La reserva adquiere carácter definitivo únicamente cuando un asesor formaliza la confirmación.</p>
            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">2. Tarifas y pagos</h4>
            <p>Los precios publicados se cotizan en dólares de los Estados Unidos de América (USD) con desglose de Impuesto al Valor Agregado (IVA) a la alícuota vigente del 16%.</p>
            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">3. Horario y capacidad</h4>
            <p>Lun–Vie: 8:00 am – 9:00 pm · Sábados: 9:00 am – 8:00 pm · Domingos: Cerrado. Capacidades máximas estrictas por espacio.</p>
            <h4 style="font-size: 0.95rem; font-weight: 700; margin-top: 1rem;">4. Depósito en Garantía (Oficinas Privadas y Escritorios Fijos)</h4>
            <p>Para el alquiler de Oficinas Privadas (en cualquiera de sus modalidades) y Escritorios Fijos en Zona Compartida, el cliente deberá entregar al momento de formalizar el alquiler un depósito en garantía equivalente a un (1) mes del canon base del espacio contratado (monto no sujeto a IVA). Este depósito resguarda el buen uso de las instalaciones, mobiliario y equipamiento asignado, y será reembolsado íntegramente al finalizar el período de alquiler previa inspección que confirme que el espacio se entrega en condiciones óptimas y sin deterioros atribuibles a mal uso.</p>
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
    const inquiry = {
      name: String(form.get('name') || '').trim(),
      email: String(form.get('email') || '').trim().toLowerCase(),
      message: String(form.get('message') || '').trim(),
      created_at: new Date().toISOString()
    };
    if (!inquiry.name || !inquiry.email || !inquiry.message) {
      document.getElementById('contact-form-status').textContent = 'Completa todos los campos antes de enviar.';
      return;
    }
    const stored = JSON.parse(localStorage.getItem('metrohub_contact_inquiries') || '[]');
    stored.push(inquiry);
    localStorage.setItem('metrohub_contact_inquiries', JSON.stringify(stored));
    document.getElementById('contact-form-status').innerHTML =
      `Mensaje guardado correctamente para <strong>info@metrohubs.net</strong>.<br>` +
      `Gracias, ${htmlEscape(inquiry.name)}. Recibimos tu consulta de ${htmlEscape(inquiry.email)}.`;
    document.getElementById('copy-contact-email').hidden = false;
    contactForm.reset();
  });

  const copyContactEmail = document.getElementById('copy-contact-email');
  if (copyContactEmail) copyContactEmail.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('info@metrohubs.net');
      document.getElementById('contact-form-status').textContent = 'Correo copiado: info@metrohubs.net';
    } catch {
      document.getElementById('contact-form-status').textContent = 'No se pudo copiar automáticamente. Usa info@metrohubs.net.';
    }
  });

  function navigateFromHash() {
    const hashRoutes = {
      '#inicio': 'home',
      '#galeria': 'gallery',
      '#ubicacion': 'location',
      '#contacto': 'contact',
      '#espacio': 'space-detail',
      '#admin': 'admin'
    };
    const hash = window.location.hash;
    const detailMatch = hash.match(/^#espacio\/(space|office-catalog|office-detail|fixed-desks)\/?([^/]*)?$/);
    if (detailMatch) {
      const [, type, id] = detailMatch;
      if (type === 'office-catalog' && state.currentView !== 'space-detail') {
      state.officeCatalogFilter = 'all';
      state.officeCatalogPage = 0;
    }
    state.spaceDetailType = type;
      state.selectedDetailSpaceId = type === 'space' ? decodeURIComponent(id) : null;
      state.selectedOfficeUnitId = type === 'office-detail' ? decodeURIComponent(id) : null;
      renderSpaceDetailView();
      navigateTo('space-detail', null, false);
      return;
    }
    const route = hashRoutes[hash] || 'home';
    if (route === 'space-detail' && !state.spaceDetailType) {
      navigateTo('home', null, false);
      return;
    }
    navigateTo(route, null, false);
  }
  window.addEventListener('hashchange', navigateFromHash);

  document.querySelectorAll('[data-editorial-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      window.setEditorialRoomsFilter(btn.dataset.editorialFilter);
    });
  });

  // Transición sutil del Header al hacer scroll (preservando área de seguridad del logo)
  const siteHeaderEl = document.getElementById('site-header');
  if (siteHeaderEl && typeof window.addEventListener === 'function') {
    const syncHeaderScroll = () => {
      const y = typeof window.scrollY === 'number' ? window.scrollY : 0;
      siteHeaderEl.classList.toggle('is-scrolled', y > 24);
    };
    window.addEventListener('scroll', syncHeaderScroll, { passive: true });
    syncHeaderScroll();
  }

  // Recalcular páginas de los carruseles al cambiar breakpoint (resize con debounce)
  if (typeof window.addEventListener === 'function') {
    let lastPlansPerPage = getPlansPerPage();
    let lastEditorialPerPage = getEditorialPerPage();
    let resizeDebounce = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeDebounce);
      resizeDebounce = setTimeout(() => {
        const nextPlans = getPlansPerPage();
        const nextEd = getEditorialPerPage();
        if (nextPlans !== lastPlansPerPage) {
          lastPlansPerPage = nextPlans;
          renderPlansCatalog(state.homePlanFilter || 'all', false);
        }
        if (nextEd !== lastEditorialPerPage) {
          lastEditorialPerPage = nextEd;
          renderEditorialRoomsShowcase(state.editorialRoomsFilter || 'all', false);
          if (state.currentView === 'space-detail' && state.spaceDetailType === 'office-catalog') {
            renderSpaceDetailView();
          }
        }
      }, 160);
    }, { passive: true });
  }

  renderBusinessHoursSummary();
  renderSpacesCatalog('all');
  renderExperienceSection();
  renderPlansCatalog('all');
  renderGalleryView();
  observeRevealElements();
  navigateFromHash();

  (async function restoreSessionAndRoute() {
    try {
      const hydrated = await db.hydrateCatalogFromSupabase();
      if (hydrated) {
        // Recalcular páginas de los carruseles al cambiar breakpoint (resize con debounce)
  if (typeof window.addEventListener === 'function') {
    let lastPlansPerPage = getPlansPerPage();
    let lastEditorialPerPage = getEditorialPerPage();
    let resizeDebounce = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeDebounce);
      resizeDebounce = setTimeout(() => {
        const nextPlans = getPlansPerPage();
        const nextEd = getEditorialPerPage();
        if (nextPlans !== lastPlansPerPage) {
          lastPlansPerPage = nextPlans;
          renderPlansCatalog(state.homePlanFilter || 'all', false);
        }
        if (nextEd !== lastEditorialPerPage) {
          lastEditorialPerPage = nextEd;
          renderEditorialRoomsShowcase(state.editorialRoomsFilter || 'all', false);
          if (state.currentView === 'space-detail' && state.spaceDetailType === 'office-catalog') {
            renderSpaceDetailView();
          }
        }
      }, 160);
    }, { passive: true });
  }

  renderBusinessHoursSummary();
        renderSpacesCatalog(state.homeSpaceFilter || 'all');
        renderPlansCatalog(state.homePlanFilter || 'all');
        renderGalleryView();
        if (state.currentView === 'space-detail') renderSpaceDetailView();
        if (state.currentView === 'booking' && state.booking.currentStep <= 3) renderBookingFlow();
      }
      state.session = await db.getSession();
      if (state.session && state.session.user) {
        state.profile = await db.getProfile(state.session.user.id, state.session.user);
        prefillCustomerFromProfile();
      }
      syncUserHeader();
      if (state.currentView === 'reservations') renderReservations();
      if (state.currentView === 'admin') renderAdminPanel();
    } catch (error) {
      console.error('No se pudo restaurar la sesión de METRO-HUB:', error);
    }

    db.onAuthStateChange(async (event, session) => {
      if (event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') {
        const prevUid = state.session && state.session.user ? state.session.user.id : null;
        const nextUid = session && session.user ? session.user.id : null;
        state.session = session || null;
        if (prevUid === nextUid) {
          syncUserHeader();
          return;
        }
      }

      const prevUserId = state.session && state.session.user ? state.session.user.id : null;
      const nextUserId = session && session.user ? session.user.id : null;
      state.session = session || null;

      if (session && session.user) {
        if (!state.profile || state.profile.id !== nextUserId || event === 'USER_UPDATED') {
          try {
            state.profile = await db.getProfile(session.user.id, session.user);
            prefillCustomerFromProfile();
          } catch {
            state.profile = db.normalizeProfile(null, session.user);
          }
        }
      } else {
        state.profile = null;
      }

      syncUserHeader();
      if (prevUserId !== nextUserId || event === 'SIGNED_OUT') {
        if (state.currentView === 'reservations') renderReservations();
        if (state.currentView === 'admin') renderAdminPanel();
      }
    });
  })();
});
