/**
 * METRO-HUB - Controlador Principal de la Aplicación
 * Arquitectura comercial: Áreas primero -> Planes después.
 * Modalidad A (Alquiler puntual: Day Pass + Salas por hora) vs Modalidad B (Membresías mensuales).
 * Disponibilidad mensual de unidades físicas y Bolsa de Horas de Sala Abonadas.
 */

document.addEventListener('DOMContentLoaded', () => {
  const db = window.metroHubDB;
  const i18n = window.METROHUB_I18N;
  const t = (key, vars) => (i18n ? i18n.t(key, vars) : key);
  const isEn = () => Boolean(i18n && i18n.isEn());
  const trSpace = (spaceOrName, id) => (i18n ? i18n.translateSpaceName(spaceOrName, id) : String((spaceOrName && spaceOrName.nombre) || spaceOrName || ''));
  const trSpaceDesc = (spaceOrId, fallbackRaw = '') => (i18n ? i18n.translateSpaceDescription(spaceOrId, fallbackRaw) : String((spaceOrId && spaceOrId.descripcion) || fallbackRaw || ''));
  const trSpaceSub = (spaceOrId) => (i18n ? i18n.translateSpaceSubtitle(spaceOrId) : '');
  const trUnitDesc = (unit) => (i18n ? i18n.translateUnitDescription(unit) : String((unit && unit.descripcion) || ''));
  const trPlan = (planOrName, id) => (i18n ? i18n.translatePlanName(planOrName, id) : String((planOrName && planOrName.nombre) || planOrName || ''));
  const trPlanDesc = (plan) => (i18n ? i18n.translatePlanDescription(plan) : String((plan && plan.descripcion) || ''));
  const trPlanBenefit = (text) => (i18n ? i18n.translatePlanBenefit(text) : String(text == null ? '' : text));
  const trAmenity = (text) => (i18n ? i18n.translateAmenity(text) : String(text == null ? '' : text));
  const trCat = (text) => (i18n ? i18n.translateCategory(text) : String(text == null ? '' : text));
  const trStatus = (status) => (i18n ? i18n.translateStatus(status) : String(status == null ? '' : status));
  const trDb = (text) => (i18n ? i18n.translateDbText(text) : String(text == null ? '' : text));
  const trGalleryCaption = (item) => (i18n ? i18n.translateGalleryCaption(item) : item);

  const state = {
    currentView: 'home',
    session: null,
    profile: null,
    localAdminUnlocked: false,
    adminTab: 'reservations',
    adminCreateKind: null,
    adminUploadingKey: '',
    adminExpanded: { oficinas: null, salas: null, compartidas: null, plans: null, rates: '' },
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
    legalReturnContext: null,
    _appInitialized: false,
    pendingAfterAuth: null,
    authMode: 'login',
    authEmail: '',
    authSuccessMsg: '',
    adminFilterStatus: 'all',
    adminFilterSpace: 'all',
    adminSearchQuery: '',
    _sessionRestored: false,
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
      lockedStartDate: null,
      hasUserPickedStart: false,
      monthlySelectionCleared: false,
      insufficientGapMonthKey: null,
      occupiedClickMonthKey: null,
      extensionRejectNotice: null,
      monthlyCalendarYearManual: false,
      monthlyCalendarYear: Number(getCaracasDate().slice(0, 4)),
      deskFetchRequestId: 0,
      dayPassDates: [],
      dayPassCalendarMonth: getCaracasDate().slice(0, 7),
      dayPassComparisonDismissed: false,
      dismissedDayPassSuggestionTier: null,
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
    const mName = i18n ? i18n.getMonthName(month - 1, false) : ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][month - 1];
    return `${mName} ${year}`;
  }

  function formatDateLong(dateKey) {
    if (!dateKey) return '';
    if (i18n && isEn()) {
      const [year, month, day] = dateKey.split('-').map(Number);
      return `${i18n.getMonthName(month - 1, false)} ${day}, ${year}`;
    }
    const [year, month, day] = dateKey.split('-').map(Number);
    const mName = i18n ? i18n.getMonthName(month - 1, false) : ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][month - 1];
    return `${day} de ${mName} de ${year}`;
  }

  function formatDateRange(startDate, endDate) {
    const crossesYear = startDate.slice(0, 4) !== endDate.slice(0, 4);
    const format = dateKey => {
      const [year, month, day] = dateKey.split('-');
      return `${day}/${month}${crossesYear || year !== getCaracasDate().slice(0, 4) ? `/${year}` : ''}`;
    };
    return t('booking.date_range_to', { start: format(startDate), end: format(endDate) });
  }

  function getMonthlyHoursCopy(plan, months, startDate, endDate) {
    const hoursPerMonth = Number(plan.horas_sala_mes || 0);
    const totalHours = hoursPerMonth * months;
    if (!hoursPerMonth) return null;
    if (months === 1) {
      return t('booking.m.hours_copy_1m', {
        hours: hoursPerMonth,
        unit: hoursPerMonth === 1 ? t('booking.side.hour_singular') : t('booking.side.hour_plural')
      });
    }
    return t('booking.m.hours_copy_multi', {
      total: totalHours,
      perMonth: hoursPerMonth,
      months,
      range: formatDateRange(startDate, endDate)
    });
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

  function computeMonthlyEffectiveEndDate(startDateStr, durationMonths = 1) {
    if (!startDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(startDateStr)) return startDateStr || null;
    const months = Math.max(Number(durationMonths) || 1, 1);
    const day = Number(startDateStr.slice(8, 10)) || 1;
    if (day === 1) {
      const endMonthKey = addMonthsToMonthKey(startDateStr.slice(0, 7), months - 1);
      return getMonthDateBounds(endMonthKey).lastDay;
    }
    return db.computeMonthlyEndDate(startDateStr, months);
  }

  function updateMonthlySelectedDate() {
    const monthKey = state.booking.monthlyRangeStartMonth;
    if (!monthKey || Number(state.booking.durationMonths) === 0) {
      state.booking.selectedDate = null;
      return;
    }
    if (state.booking.lockedStartDate && state.booking.lockedStartDate.slice(0, 7) === monthKey) {
      state.booking.monthlyStartDay = Number(state.booking.lockedStartDate.slice(8, 10)) || 1;
      state.booking.selectedDate = state.booking.lockedStartDate;
      return;
    }
    const availableDays = getMonthlyStartDayOptions(monthKey);
    const preferredDay = state.booking.monthlyStartDay;
    const day = availableDays.includes(preferredDay) ? preferredDay : (availableDays[0] || 1);
    state.booking.monthlyStartDay = day;
    state.booking.selectedDate = `${monthKey}-${String(day).padStart(2, '0')}`;
  }

  function initializeMonthlyRange(reset = false) {
    const currentMonth = monthKeyFromDate(getCaracasDate());
    if (reset) {
      state.booking.monthlyRangeStartMonth = currentMonth;
      state.booking.monthlyRangeEndMonth = currentMonth;
      state.booking.monthlyStartDay = Number(getInitialDate().slice(-2));
      state.booking.lockedStartDate = null;
      state.booking.hasUserPickedStart = false;
      state.booking.monthlySelectionCleared = false;
      state.booking.insufficientGapMonthKey = null;
      state.booking.occupiedClickMonthKey = null;
      state.booking.extensionRejectNotice = null;
      state.booking.monthlyCalendarYearManual = false;
      state.booking.monthlyCalendarYear = Number(currentMonth.slice(0, 4));
      state.booking.durationMonths = 1;
      updateMonthlySelectedDate();
      return;
    }
    if (state.booking.monthlySelectionCleared || !state.booking.monthlyRangeStartMonth || Number(state.booking.durationMonths) === 0) {
      if (!state.booking.monthlyCalendarYear) {
        state.booking.monthlyCalendarYear = Number(currentMonth.slice(0, 4));
      }
      state.booking.monthlyRangeStartMonth = null;
      state.booking.monthlyRangeEndMonth = null;
      state.booking.durationMonths = 0;
      state.booking.selectedDate = null;
      return;
    }
    if (!state.booking.monthlyRangeEndMonth) {
      state.booking.monthlyRangeEndMonth = state.booking.monthlyRangeStartMonth;
    }
    if (!state.booking.monthlyCalendarYear) {
      state.booking.monthlyCalendarYear = Number(state.booking.monthlyRangeStartMonth.slice(0, 4));
    }
    state.booking.durationMonths = monthDistance(
      state.booking.monthlyRangeStartMonth,
      state.booking.monthlyRangeEndMonth
    ) + 1;
    updateMonthlySelectedDate();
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

  function captureLegalReturnContext() {
    if (state.currentView === 'terms' || state.currentView === 'privacy') return;
    if (state.currentView === 'booking' && state.booking.currentStep === 4) {
      captureBookingStep4FormState();
    }
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const subState = {
      homeSpaceFilter: state.homeSpaceFilter,
      homePlanFilter: state.homePlanFilter,
      galleryFilter: state.galleryFilter,
      editorialRoomsFilter: state.editorialRoomsFilter,
      officeCatalogFilter: state.officeCatalogFilter,
      officeCatalogPage: state.officeCatalogPage,
      spaceDetailType: state.spaceDetailType,
      selectedDetailSpaceId: state.selectedDetailSpaceId,
      selectedOfficeUnitId: state.selectedOfficeUnitId,
      detailReturnView: state.detailReturnView,
      returnTo: state.returnTo ? { ...state.returnTo } : null,
      pendingPlanContext: state.pendingPlanContext ? { ...state.pendingPlanContext } : null
    };
    const bookingSnapshot = state.currentView === 'booking' ? {
      step: state.booking.currentStep,
      selectedSpaceId: state.booking.selectedSpaceId,
      selectedPlanId: state.booking.selectedPlanId,
      selectedUnitId: state.booking.selectedUnitId,
      durationMonths: state.booking.durationMonths,
      desksCount: state.booking.desksCount,
      selectedDate: state.booking.selectedDate,
      peopleCount: state.booking.peopleCount,
      termsAccepted: Boolean(state.booking.termsAccepted),
      customer: { ...state.booking.customer }
    } : null;

    state.legalReturnContext = {
      view: state.currentView || 'home',
      scrollY,
      subState,
      bookingSnapshot
    };
  }

  function syncLegalBackButtons() {
    const ctx = state.legalReturnContext;
    let key = 'legal.back_home';
    if (ctx) {
      if (ctx.view === 'booking') {
        key = 'legal.back_booking';
      } else if (ctx.view !== 'home' || Number(ctx.scrollY || 0) > 20) {
        key = 'legal.back_previous';
      }
    }
    document.querySelectorAll('[data-legal-back]').forEach(el => {
      el.textContent = t(key);
    });
  }

  function returnFromLegalView(options = {}) {
    const fromPopstate = Boolean(options && options.fromPopstate);
    const ctx = state.legalReturnContext;
    state.legalReturnContext = null;

    if (!ctx || !ctx.view) {
      navigateTo('home', null, !fromPopstate);
      return;
    }

    if (ctx.subState) {
      const s = ctx.subState;
      state.homeSpaceFilter = s.homeSpaceFilter;
      state.homePlanFilter = s.homePlanFilter;
      state.galleryFilter = s.galleryFilter;
      state.editorialRoomsFilter = s.editorialRoomsFilter;
      state.officeCatalogFilter = s.officeCatalogFilter;
      state.officeCatalogPage = s.officeCatalogPage;
      state.spaceDetailType = s.spaceDetailType;
      state.selectedDetailSpaceId = s.selectedDetailSpaceId;
      state.selectedOfficeUnitId = s.selectedOfficeUnitId;
      state.detailReturnView = s.detailReturnView;
      state.returnTo = s.returnTo ? { ...s.returnTo } : state.returnTo;
      state.pendingPlanContext = s.pendingPlanContext ? { ...s.pendingPlanContext } : null;
    }

    if (ctx.view === 'booking' && ctx.bookingSnapshot) {
      state.booking.currentStep = ctx.bookingSnapshot.step;
      state.booking.termsAccepted = Boolean(ctx.bookingSnapshot.termsAccepted);
      if (ctx.bookingSnapshot.customer) {
        state.booking.customer = { ...state.booking.customer, ...ctx.bookingSnapshot.customer };
      }
    }

    navigateTo(ctx.view, null, true);

    const targetScrollY = Number(ctx.scrollY || 0);
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: targetScrollY, behavior: 'auto' });
      });
    } else {
      window.scrollTo(0, targetScrollY);
    }
  }
  window.returnFromLegalView = returnFromLegalView;

  // --- ENRUTAMIENTO Y VISTAS ---
  function navigateTo(viewName, scrollIntoSectionId = null, updateHash = true) {
    const aliases = { landing: 'home', spaces: 'home', planes: 'home', contacto: 'contact' };
    const route = aliases[viewName] || viewName;
    const isLegalRoute = route === 'terms' || route === 'privacy';
    const wasLegalView = state.currentView === 'terms' || state.currentView === 'privacy';

    if (isLegalRoute) {
      if (state._appInitialized && !wasLegalView) {
        captureLegalReturnContext();
      }
    } else if (wasLegalView) {
      state.legalReturnContext = null;
    }

    state.currentView = route;
    if (route !== 'space-detail' && route !== 'booking' && !isLegalRoute) {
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

    if (isLegalRoute) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      syncLegalBackButtons();
    } else if (scrollIntoSectionId && route === 'home') {
      setTimeout(() => {
        const element = document.getElementById(scrollIntoSectionId);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const hashByRoute = { home: 'inicio', gallery: 'galeria', location: 'ubicacion', contact: 'contacto', terms: 'terminos', privacy: 'privacidad', 'space-detail': 'espacio' };
    if (updateHash) {
      const hash = route === 'admin' ? 'admin' : (hashByRoute[route] || '');
      const targetUrl = hash ? `#${hash}` : window.location.pathname;
      if (isLegalRoute && !wasLegalView && state._appInitialized) {
        window.history.pushState(null, '', targetUrl);
      } else {
        window.history.replaceState(null, '', targetUrl);
      }
    }
    document.body.dataset.view = route;
    const isStitchSpaceHero = route === 'space-detail' && (
      state.spaceDetailType === 'office-catalog' ||
      state.spaceDetailType === 'fixed-desks' ||
      (state.spaceDetailType === 'space' && state.selectedDetailSpaceId === 'area-social')
    );
    const spaceDetailSection = document.getElementById('view-space-detail');
    if (spaceDetailSection) {
      spaceDetailSection.classList.toggle('is-stitch-hero-view', isStitchSpaceHero);
    }
    document.body.classList.toggle('has-hero-header', route === 'home' || route === 'gallery' || route === 'location' || route === 'booking' || route === 'reservations' || isStitchSpaceHero);
    document.body.classList.toggle('is-admin-mode', route === 'admin' && isStaffUser());
    if (typeof window.__syncHeaderScroll === 'function') {
      window.__syncHeaderScroll();
    }
    document.querySelectorAll('[data-nav]').forEach(link => {
      const target = aliases[link.getAttribute('data-nav')] || link.getAttribute('data-nav');
      const hasSection = link.hasAttribute('data-section');
      link.classList.toggle('active', !hasSection && target === route);
    });
    closeMobileDrawer();
    initSlidingFilterBars(document, true);
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => initSlidingFilterBars(document, true));
    }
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
    const adminBtnEl = document.getElementById('header-profile-admin');
    const staff = isStaffUser();
    if (profileMenu) profileMenu.hidden = !isSignedIn;
    if (initialsEl) initialsEl.textContent = getUserInitials(fullName, email);
    if (fullnameEl) fullnameEl.textContent = fullName || t('nav.profile_default_name');
    if (emailEl) emailEl.textContent = email;
    if (adminBtnEl) adminBtnEl.hidden = !staff;
    if (!isSignedIn) closeProfileDropdown();

    const mobileUserWrap = document.getElementById('mobile-drawer-user');
    const mobileUserName = document.getElementById('mobile-drawer-user-name');
    const mobileAdminLink = document.getElementById('mobile-drawer-admin');
    if (mobileUserWrap) {
      mobileUserWrap.hidden = !isSignedIn;
      mobileUserWrap.style.display = isSignedIn ? 'flex' : 'none';
    }
    if (mobileUserName) mobileUserName.textContent = displayName;
    if (mobileAdminLink) mobileAdminLink.hidden = !staff;
    document.body.classList.toggle('is-admin-mode', state.currentView === 'admin' && staff);
  }

  const profileTrigger = document.getElementById('header-profile-trigger');
  const profileDropdown = document.getElementById('header-profile-dropdown');
  const profileReservationsBtn = document.getElementById('header-profile-reservations');
  const profileAdminBtn = document.getElementById('header-profile-admin');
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
  if (profileAdminBtn) {
    profileAdminBtn.addEventListener('click', () => {
      closeProfileDropdown();
      navigateTo('admin');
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
      <div class="modal-overlay active auth-stitch-overlay" id="user-auth-modal" role="dialog" aria-modal="true" aria-labelledby="user-auth-title" onclick="if(event.target===this) window.closeAuthModal()">
        <div class="modal-box auth-modal-box auth-stitch-dialog">
          <button type="button" class="auth-stitch-close" onclick="window.closeAuthModal()" aria-label="${htmlEscape(t('auth.close_aria'))}">×</button>
          <div class="auth-stitch-brand">
            <span id="user-auth-title" class="auth-stitch-wordmark">METRO-HUB</span>
          </div>
          <div class="modal-body auth-stitch-body" id="user-auth-content"></div>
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

  window.toggleAuthPasswordVisibility = function() {
    const input = document.getElementById('auth-password');
    const btn = document.getElementById('auth-pw-toggle');
    if (!input || !btn) return;
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    btn.setAttribute('aria-label', isPassword ? t('auth.hide_pw') : t('auth.show_pw'));
    btn.classList.toggle('is-visible', isPassword);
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
          setError(phone, phoneError, t('booking.s4.err_phone'));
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
          setError(docDigits, docError, (docPrefix.value === 'J' || docPrefix.value === 'G')
            ? t('booking.s4.err_rif')
            : t('booking.s4.err_cedula'));
        } else {
          clearError(docDigits, docError);
          docDigits.classList.remove('is-valid');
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
    const draft = state._authDraft || {};
    const configNotice = !db.isSupabaseConfigured()
      ? `<div class="auth-config-warning">${t('auth.config_warn_html')}</div>`
      : '';
    const successHtml = state.authSuccessMsg
      ? `<div class="credit-booking-banner" style="margin-bottom:0.85rem;">${htmlEscape(state.authSuccessMsg)}</div>`
      : '';
    const eyeIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
    const docPrefVal = draft.docPrefix || 'V';

    container.innerHTML = `
      <div class="auth-stitch-tabs" role="tablist" aria-label="${htmlEscape(t('auth.tabs_aria'))}">
        <button type="button" role="tab" aria-selected="${!registering}" class="auth-stitch-tab ${registering ? '' : 'active'}" onclick="window.setAuthMode('login')">${htmlEscape(t('auth.tab_login'))}</button>
        <button type="button" role="tab" aria-selected="${registering}" class="auth-stitch-tab ${registering ? 'active' : ''}" onclick="window.setAuthMode('register')">${htmlEscape(t('auth.tab_register'))}</button>
      </div>
      ${configNotice}
      ${successHtml}
      <form class="auth-stitch-form" onsubmit="window.handleAuthSubmit(event)" novalidate>
        ${registering ? `
          <div class="form-group">
            <label class="form-label" for="auth-name">${htmlEscape(t('auth.label_name'))}</label>
            <input class="form-control" id="auth-name" autocomplete="name" placeholder="${htmlEscape(t('auth.placeholder_name'))}" value="${htmlEscape(draft.name || '')}" required minlength="2" />
          </div>
          <div class="form-group">
            <label class="form-label" for="auth-email">${htmlEscape(t('auth.label_email'))}</label>
            <input class="form-control" id="auth-email" type="email" autocomplete="email" placeholder="${htmlEscape(t('auth.placeholder_email'))}" required value="${htmlEscape(draft.email != null ? draft.email : state.authEmail)}" />
          </div>
          <div class="form-group">
            <div class="form-label-row">
              <label class="form-label" for="auth-phone">${htmlEscape(t('auth.label_phone'))}</label>
              <span class="field-counter" id="auth-phone-counter">${(draft.phone || '').length}/13</span>
            </div>
            <input class="form-control" id="auth-phone" type="tel" inputmode="tel" maxlength="13" placeholder="+584242838757" value="${htmlEscape(draft.phone || '')}" required />
            <span class="field-error-msg" id="auth-err-phone"></span>
          </div>
          <div class="form-group">
            <label class="form-label" for="auth-doc-digits">${htmlEscape(t('auth.label_doc'))}</label>
            <div class="document-composite">
              <select id="auth-doc-prefix" aria-label="${htmlEscape(t('booking.s4.doc_type_aria'))}">
                <option value="V" ${docPrefVal === 'V' ? 'selected' : ''}>V-</option>
                <option value="E" ${docPrefVal === 'E' ? 'selected' : ''}>E-</option>
                <option value="J" ${docPrefVal === 'J' ? 'selected' : ''}>J-</option>
                <option value="G" ${docPrefVal === 'G' ? 'selected' : ''}>G-</option>
              </select>
              <input id="auth-doc-digits" type="text" inputmode="numeric" maxlength="9" placeholder="12345678" value="${htmlEscape(draft.docDigits || '')}" required />
            </div>
            <span class="field-error-msg" id="auth-err-doc"></span>
          </div>
          <div class="form-group">
            <div class="form-label-row">
              <label class="form-label" for="auth-password">${htmlEscape(t('auth.label_pw'))}</label>
              <span class="field-counter">${htmlEscape(t('auth.min_6_chars'))}</span>
            </div>
            <div class="auth-pw-wrap">
              <input class="form-control" id="auth-password" type="password" autocomplete="new-password" minlength="6" placeholder="••••••" value="${htmlEscape(draft.password || '')}" required />
              <button type="button" id="auth-pw-toggle" class="auth-pw-toggle" onclick="window.toggleAuthPasswordVisibility()" aria-label="${htmlEscape(t('auth.show_pw'))}">${eyeIcon}</button>
            </div>
          </div>
        ` : `
          <div class="form-group">
            <label class="form-label" for="auth-email">${htmlEscape(t('auth.label_email'))}</label>
            <input class="form-control" id="auth-email" type="email" autocomplete="email" placeholder="${htmlEscape(t('auth.placeholder_email'))}" required value="${htmlEscape(draft.email != null ? draft.email : state.authEmail)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="auth-password">${htmlEscape(t('auth.label_pw'))}</label>
            <div class="auth-pw-wrap">
              <input class="form-control" id="auth-password" type="password" autocomplete="current-password" minlength="6" placeholder="••••••" value="${htmlEscape(draft.password || '')}" required />
              <button type="button" id="auth-pw-toggle" class="auth-pw-toggle" onclick="window.toggleAuthPasswordVisibility()" aria-label="${htmlEscape(t('auth.show_pw'))}">${eyeIcon}</button>
            </div>
          </div>
        `}
        <p class="auth-error" id="auth-error" aria-live="polite"></p>
        <button class="btn btn-primary btn-lg auth-stitch-submit" type="submit" id="auth-submit">
          ${htmlEscape(registering ? t('auth.submit_register') : t('auth.submit_login'))}
        </button>
      </form>
      <p class="auth-stitch-switch">
        ${registering ? t('auth.switch_to_login_html') : t('auth.switch_to_reg_html')}
      </p>
    `;

    state._authDraft = null;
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
      errorEl.textContent = t('auth.err_email');
      return;
    }
    if (password.length < 6) {
      errorEl.textContent = t('auth.err_pw');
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
        errorEl.textContent = t('auth.err_name');
        return;
      }
      if (phone.length < 10 || phone.length > 13) {
        errorEl.textContent = t('booking.s4.err_phone');
        return;
      }
      if (!isValidDocumentId(docPrefix, docDigits)) {
        errorEl.textContent = (docPrefix === 'J' || docPrefix === 'G')
          ? t('booking.s4.err_rif')
          : t('booking.s4.err_cedula');
        return;
      }
      documentId = `${docPrefix}-${docDigits}`;
    }

    button.disabled = true;
    button.textContent = registering ? t('auth.creating') : t('auth.signing_in');

    try {
      if (registering) {
        const res = await db.signUp({ email, password, full_name: fullName, phone, document_id: documentId });
        if (res.requiresEmailConfirmation) {
          state.authMode = 'login';
          state.authSuccessMsg = t('auth.created_confirm_email');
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

      if (isStaffUser()) {
        await db.hydrateCatalogFromSupabase().catch(() => {});
      }

      prefillCustomerFromProfile();
      syncUserHeader();
      window.closeAuthModal();

      const next = state.pendingAfterAuth;
      state.pendingAfterAuth = null;
      if (next === 'admin') {
        if (isStaffUser()) navigateTo('admin');
        else navigateTo('home');
      } else if (next) {
        navigateTo(next);
      } else if (state.currentView === 'admin') {
        if (isStaffUser()) renderAdminPanel();
        else navigateTo('home');
      } else if (state.currentView === 'booking' && state.booking.currentStep === 4) {
        renderBookingFlow();
      } else if (state.currentView === 'reservations') {
        renderReservations();
      }
    } catch (error) {
      errorEl.textContent = translateAuthError(error);
      button.disabled = false;
      button.textContent = registering ? t('auth.submit_register') : t('auth.submit_login');
    }
  };

  function translateAuthError(error) {
    return trDb(db.translateError(error));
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
      if (target === 'gallery') {
        state.galleryFilter = 'all';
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
      const nextFilter = button.dataset.planType;
      const changed = nextFilter !== state.homePlanFilter;
      state.homePlanFilter = nextFilter;
      setPlansFilterButtons(nextFilter, true);
      renderPlansCatalog(nextFilter, changed);
    });
  });

  // --- HELPERS DE FORMATO Y HORARIOS ---
  function formatSpaceCapacity(space) {
    const details = [];
    const maxCapacity = space.capacidad_max || space.cap_maxima;
    const tableCapacity = space.capacidad_mesa || space.cap_mesa;
    const chairCapacity = space.capacidad_sillas || space.cap_sillas;
    if (maxCapacity) details.push(htmlEscape(t('home.rooms.max_ppl', { max: maxCapacity })));
    if (tableCapacity) details.push(`${htmlEscape(trAmenity(tableCapacity))}`);
    if (chairCapacity) details.push(`${htmlEscape(trAmenity(chairCapacity))}`);
    return details.join(' · ');
  }

  function formatEquipmentLine(space) {
    const equipment = (space.equipamiento || space.incluye || [])
      .filter(item => !/^\d.*(?:mesa|sillas)/i.test(item))
      .map(item => trAmenity(item.replace('Wi-Fi ilimitado', 'Wi-Fi').replace('Video beam/pantalla', 'Pantalla/Video beam')));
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
      : t('hours.closed');
    const weekdays = [1, 2, 3, 4, 5].map(getDay);
    const sameWeekdaySchedule = weekdays.every(hour =>
      hour && weekdays[0] && hour.abierto === weekdays[0].abierto &&
      hour.open === weekdays[0].open && hour.close === weekdays[0].close
    );
    const weekdayText = sameWeekdaySchedule
      ? `${t('hours.weekdays_short')}: ${formatRange(weekdays[0])}`
      : weekdays.map((hour, index) => `${t(`hours.day_${index + 1}`)}: ${formatRange(hour)}`).join(' · ');
    const saturdayText = `${t('hours.saturdays')}: ${formatRange(getDay(6))}`;
    const sundayText = `${t('hours.sundays')}: ${formatRange(getDay(0))}`;
    return `${weekdayText} · ${saturdayText} · ${sundayText} ${t('hours.holidays_note')}`;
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
      : t('hours.closed');

    const mon = getDay(1);
    const sat = getDay(6);
    const sun = getDay(0);

    const weekdaysHoursEl = document.getElementById('stat-weekdays-hours');
    const saturdayHoursEl = document.getElementById('stat-saturday-hours');
    const sundayStatusEl = document.getElementById('stat-sunday-status');

    if (weekdaysHoursEl) weekdaysHoursEl.textContent = mon ? formatRange(mon) : '8:00 am – 9:00 pm';
    if (saturdayHoursEl) saturdayHoursEl.textContent = `${t('home.exp.sat_prefix')} · ${sat ? formatRange(sat) : '9:00 am – 8:00 pm'}`;
    if (sundayStatusEl) sundayStatusEl.textContent = sun && sun.abierto ? `${t('home.exp.sun_prefix')} · ${formatRange(sun)}` : t('home.exp.sundays_closed');

    const socialSpace = db.getSpace('area-social');
    const salonSpace = db.getSpace('gran-salon');
    const execRoomsCount = db.getSpaces(true).filter(s => s.categoria === 'salas').length || 4;
    const socialCapVal = socialSpace ? (socialSpace.capacidad_max || socialSpace.cap_maxima || 25) : 25;
    const salonCapVal = salonSpace ? (salonSpace.capacidad_max || salonSpace.cap_maxima || 190) : 190;

    const metricRoomsWrap = document.getElementById('metric-rooms-wrap');
    const metricSocialWrap = document.getElementById('metric-social-wrap');
    const metricSalonWrap = document.getElementById('metric-salon-wrap');
    if (metricRoomsWrap) {
      metricRoomsWrap.innerHTML = t('home.exp.metric_rooms_html', { count: htmlEscape(execRoomsCount) });
    } else {
      const roomsCountEl = document.getElementById('stat-rooms-count');
      if (roomsCountEl) roomsCountEl.textContent = String(execRoomsCount);
    }
    if (metricSocialWrap) {
      metricSocialWrap.innerHTML = t('home.exp.metric_social_html', { cap: htmlEscape(socialCapVal) });
    } else {
      const socialCapEl = document.getElementById('stat-social-cap');
      if (socialCapEl) socialCapEl.textContent = String(socialCapVal);
    }
    if (metricSalonWrap) {
      metricSalonWrap.innerHTML = t('home.exp.metric_salon_html', { cap: htmlEscape(salonCapVal) });
    } else {
      const salonCapEl = document.getElementById('stat-salon-cap');
      if (salonCapEl) salonCapEl.textContent = String(salonCapVal);
    }

    const openDaysEl = document.getElementById('stat-open-days');
    if (openDaysEl) {
      const isSunOpen = Boolean(sun && sun.abierto);
      const isSatOpen = Boolean(sat && sat.abierto);
      openDaysEl.textContent = isSunOpen
        ? t('home.exp.open_mon_sun')
        : (isSatOpen ? t('home.exp.open_mon_sat') : t('home.exp.open_mon_fri'));
      openDaysEl.title = summary;
    }

    const footerHoursEl = document.getElementById('footer-live-hours');
    if (footerHoursEl) {
      const weekdayLine = `${t('hours.weekdays_short')}: ${mon ? formatRange(mon) : '8:00 am – 9:00 pm'}`;
      const satLine = sat && sat.abierto ? `${t('hours.saturdays')}: ${formatRange(sat)}` : `${t('hours.saturdays')}: ${t('hours.closed')}`;
      const sunLine = sun && sun.abierto
        ? `<br />${htmlEscape(t('hours.sundays'))}: ${htmlEscape(formatRange(sun))}`
        : `<br />${htmlEscape(t('hours.sundays'))}: ${htmlEscape(t('hours.closed'))}`;
      footerHoursEl.innerHTML = `${htmlEscape(weekdayLine)}<br />${htmlEscape(satLine)}${sunLine}`;
    }

    const weekdayRangeStr = mon ? formatRange(mon) : '8:00 am – 9:00 pm';
    const satRangeStr = sat && sat.abierto ? formatRange(sat) : t('hours.closed');
    const sunRangeStr = sun && sun.abierto ? formatRange(sun) : t('hours.closed_holidays');

    const locWeekEl = document.getElementById('loc-hours-weekdays');
    const locSatEl = document.getElementById('loc-hours-saturday');
    const locSunEl = document.getElementById('loc-hours-sunday');
    if (locWeekEl) locWeekEl.textContent = weekdayRangeStr;
    if (locSatEl) locSatEl.textContent = satRangeStr;
    if (locSunEl) locSunEl.textContent = sunRangeStr;

    const contactHoursEl = document.getElementById('contact-live-hours');
    if (contactHoursEl) {
      const contactSun = sun && sun.abierto ? ` · ${t('home.exp.sun_prefix')} ${formatRange(sun)}` : '';
      contactHoursEl.textContent = `${t('hours.weekdays_short')} ${weekdayRangeStr} · ${t('home.exp.sat_prefix')} ${satRangeStr}${contactSun}`;
    }
  }

  function setPlansFilterButtons(filter, interactive = false) {
    let activeBtn = null;
    document.querySelectorAll('.segmented-btn[data-plan-type]').forEach(button => {
      const active = button.dataset.planType === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
      if (active) activeBtn = button;
    });
    const tabsBar = document.querySelector('#section-plans .plan-profile-tabs');
    if (tabsBar && activeBtn) {
      syncFilterIndicator(tabsBar, activeBtn, !interactive);
    }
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
    if (space.id === 'area-social' || space.id === 'gran-salon') return t('home.rooms.up_to_ppl', { max: maxCapacity });
    return t('home.rooms.max_ppl', { max: maxCapacity });
  }

  function getEditorialPurposeCopy(spaceOrId) {
    return trSpaceSub(spaceOrId);
  }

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

  // --- SISTEMA DE INDICADOR DESLIZANTE Y MICRO-STAGGER PARA FILTROS ---
  const SLIDING_FILTER_BARS = [
    { selector: '#editorial-rooms-filter', itemSelector: '.editorial-tab-btn', variant: 'underline' },
    { selector: '#section-plans .plan-profile-tabs', itemSelector: '.segmented-btn', variant: 'underline' },
    { selector: '#gallery-filter-bar', itemSelector: '.gx-tab', variant: 'underline' },
    { selector: '.office-catalog-tabs', itemSelector: '.office-catalog-tab', variant: 'underline' },
    { selector: '.space-segmented-toggle', itemSelector: '.space-segmented-btn', variant: 'pill' },
    { selector: '#reservations-filter-tabs', itemSelector: '.res-filter-tab', variant: 'underline' }
  ];

  function ensureFilterIndicator(containerEl, variant = 'underline') {
    if (!containerEl) return null;
    const safeVariant = variant === 'pill' ? 'pill' : 'underline';
    containerEl.classList.add('mh-has-indicator', `mh-indicator-${safeVariant}`);
    if (containerEl.dataset) containerEl.dataset.mhIndicatorVariant = safeVariant;

    let indicator = null;
    for (let i = 0; i < containerEl.children.length; i++) {
      if (containerEl.children[i].classList && containerEl.children[i].classList.contains('mh-filter-indicator')) {
        indicator = containerEl.children[i];
        break;
      }
    }
    if (!indicator) {
      indicator = document.createElement('span');
      indicator.className = 'mh-filter-indicator';
      indicator.setAttribute('aria-hidden', 'true');
      if (safeVariant === 'pill' && containerEl.firstChild) {
        containerEl.insertBefore(indicator, containerEl.firstChild);
      } else {
        containerEl.appendChild(indicator);
      }
    }
    return indicator;
  }

  function syncFilterIndicator(containerEl, activeBtn, immediate = false) {
    if (!containerEl || !activeBtn) return;
    const variant = (containerEl.dataset && containerEl.dataset.mhIndicatorVariant)
      || (containerEl.classList.contains('mh-indicator-pill') || containerEl.classList.contains('space-segmented-toggle') ? 'pill' : 'underline');
    const indicator = ensureFilterIndicator(containerEl, variant);
    if (!indicator) return;

    const width = activeBtn.offsetWidth;
    const height = activeBtn.offsetHeight;
    if (!width) {
      indicator.style.opacity = '0';
      return;
    }

    const isDirectParent = activeBtn.offsetParent === containerEl;
    const containerRect = isDirectParent ? null : containerEl.getBoundingClientRect();
    const btnRect = isDirectParent ? null : activeBtn.getBoundingClientRect();
    const left = isDirectParent
      ? activeBtn.offsetLeft
      : (btnRect.left - containerRect.left + containerEl.scrollLeft);
    const top = isDirectParent
      ? activeBtn.offsetTop
      : (btnRect.top - containerRect.top + containerEl.scrollTop);

    const reducedMotion = isReducedMotionPreferred();
    const skipTransition = Boolean(immediate || reducedMotion);

    const applyGeometry = () => {
      if (variant === 'pill') {
        indicator.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        indicator.style.width = `${width}px`;
        indicator.style.height = `${height}px`;
      } else {
        indicator.style.transform = `translate3d(${left}px, 0, 0)`;
        indicator.style.width = `${width}px`;
      }
      indicator.style.opacity = '1';
    };

    if (skipTransition) {
      indicator.classList.add('is-no-transition');
      applyGeometry();
      void indicator.offsetWidth;
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => indicator.classList.remove('is-no-transition'));
      } else {
        indicator.classList.remove('is-no-transition');
      }
    } else {
      indicator.classList.remove('is-no-transition');
      applyGeometry();
    }

    if (!immediate && containerEl.scrollWidth > containerEl.clientWidth + 2 && typeof activeBtn.scrollIntoView === 'function') {
      activeBtn.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest'
      });
    }
  }

  function initSlidingFilterBars(root = document, immediate = true) {
    const scope = root && typeof root.querySelectorAll === 'function' ? root : document;
    SLIDING_FILTER_BARS.forEach(cfg => {
      const bars = [];
      if (scope !== document && typeof scope.matches === 'function' && scope.matches(cfg.selector)) {
        bars.push(scope);
      }
      scope.querySelectorAll(cfg.selector).forEach(el => {
        if (!bars.includes(el)) bars.push(el);
      });
      bars.forEach(bar => {
        ensureFilterIndicator(bar, cfg.variant);
        const activeBtn = bar.querySelector(`${cfg.itemSelector}.active`)
          || bar.querySelector(`${cfg.itemSelector}[aria-selected="true"]`)
          || bar.querySelector(cfg.itemSelector);
        if (activeBtn) {
          syncFilterIndicator(bar, activeBtn, immediate);
        }
      });
    });
  }

  window.syncFilterIndicator = syncFilterIndicator;
  window.initSlidingFilterBars = initSlidingFilterBars;

  function applyFilterStagger(containerOrList, selector = null, opts = {}) {
    if (!containerOrList) return;
    const stepMs = Number.isFinite(opts.stepMs) ? opts.stepMs : 42;
    const maxSteps = Number.isFinite(opts.maxSteps) ? opts.maxSteps : 7;
    const reducedMotion = isReducedMotionPreferred();

    const rawNodes = selector && typeof containerOrList.querySelectorAll === 'function'
      ? Array.from(containerOrList.querySelectorAll(selector))
      : Array.from(containerOrList);
    const items = rawNodes.filter(el => el && !el.hidden);
    if (!items.length) return;

    items.forEach(el => {
      if (el._mhEnterTimer) {
        clearTimeout(el._mhEnterTimer);
        el._mhEnterTimer = null;
      }
      if (el._mhEnterOnEnd) {
        el.removeEventListener('animationend', el._mhEnterOnEnd);
        el._mhEnterOnEnd = null;
      }
      el.classList.remove('mh-filter-enter');
      el.style.removeProperty('--mh-stagger');
    });

    // Un solo reflow para todo el lote si se reutilizan nodos existentes (sin layout thrashing)
    if (opts.retrigger) {
      void items[0].offsetWidth;
    }

    items.forEach((el, idx) => {
      const delay = reducedMotion ? 0 : Math.min(idx, maxSteps) * stepMs;
      el.style.setProperty('--mh-stagger', `${delay}ms`);
      el.classList.add('mh-filter-enter');

      const cleanup = () => {
        if (el._mhEnterTimer) {
          clearTimeout(el._mhEnterTimer);
          el._mhEnterTimer = null;
        }
        if (el._mhEnterOnEnd) {
          el.removeEventListener('animationend', el._mhEnterOnEnd);
          el._mhEnterOnEnd = null;
        }
        el.classList.remove('mh-filter-enter');
        el.style.removeProperty('--mh-stagger');
      };

      const onEnd = (ev) => {
        if (ev && ev.target !== el) return;
        cleanup();
      };
      el._mhEnterOnEnd = onEnd;
      el.addEventListener('animationend', onEnd);
      el._mhEnterTimer = setTimeout(cleanup, (reducedMotion ? 160 : 380) + delay);
    });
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
            aria-label="${htmlEscape(t('carousel.page_aria', { current: i + 1, total: safeTotal }))}"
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
        alt: t('hero.alt_social')
      },
      {
        src: pickHorizontalPhoto(metropolis ? getSpacePhotos(metropolis) : [], 'assets/img/espacios/metropolis/img-4243.jpg'),
        alt: t('hero.alt_metropolis')
      },
      {
        src: pickHorizontalPhoto(sharedZone ? getSpacePhotos(sharedZone) : [], 'assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg'),
        alt: t('hero.alt_shared')
      },
      {
        src: pickHorizontalPhoto(beijing ? getSpacePhotos(beijing) : [], 'assets/img/espacios/sala-beijing/sala-beijing-2.jpg'),
        alt: t('hero.alt_beijing')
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
            aria-label="${htmlEscape(t('hero.slide_aria', { current: idx + 1, total: slides.length }))}"
            onclick="window.goToHeroSlide(${idx})">
          </button>
        `).join('')
        : '';
    }

    startHeroSlideshowTimer();
  }

  window.setEditorialRoomsFilter = function(filter) {
    const nextFilter = ['all', 'salas', 'eventos'].includes(filter) ? filter : 'all';
    const changed = nextFilter !== state.editorialRoomsFilter;
    state.editorialRoomsFilter = nextFilter;
    state.editorialCarousel.pageIndex = 0;
    let activeBtn = null;
    document.querySelectorAll('[data-editorial-filter]').forEach(btn => {
      const active = btn.dataset.editorialFilter === state.editorialRoomsFilter;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
      if (active) activeBtn = btn;
    });
    const filterBar = document.getElementById('editorial-rooms-filter');
    if (filterBar && activeBtn) {
      syncFilterIndicator(filterBar, activeBtn, false);
    }
    renderEditorialRoomsShowcase(state.editorialRoomsFilter, changed);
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

  window.openRoomCardLightbox = function(spaceId) {
    const space = db.getSpace(spaceId);
    if (!space) return;
    const photos = getSpacePhotos(space);
    if (!photos.length) return;
    const isAreaSocial = space.id === 'area-social';
    const displayName = isAreaSocial ? t('home.rooms.social_events_title') : trSpace(space);
    const maxCap = Number(space.capacidad_max || space.cap_maxima || 0);
    const capText = maxCap
      ? (isAreaSocial || space.id === 'gran-salon' ? t('home.rooms.up_to_ppl', { max: maxCap }) : t('home.rooms.max_ppl', { max: maxCap }))
      : '';
    const items = photos.map((src, i) => ({
      src,
      title: photos.length > 1 ? `${displayName} · ${t('gallery.shot_num', { num: i + 1 })}` : displayName,
      spaceName: displayName,
      description: trSpaceDesc(space),
      capacity: capText,
      categoryLabel: trCat(isAreaSocial || space.id === 'gran-salon' ? 'Salas y Eventos' : 'Salas de Reunión'),
      navType: 'space',
      navId: space.id,
      bookingSpaceId: space.id
    }));
    state.lightbox = { open: true, items, index: 0, source: { type: 'room-card', spaceId } };
    renderLightboxModal();
  };

  function renderEditorialRoomsShowcase(filter = state.editorialRoomsFilter || 'all', animate = false) {
    const container = document.getElementById('editorial-rooms-grid');
    if (!container) return;

    state.editorialRoomsFilter = filter;
    const allSpaces = db.getSpaces(true).filter(s => s.id !== 'espacio-compartido');
    const byId = id => allSpaces.find(s => s.id === id);

    // Orden editorial curado: 4 Salas de Reunión + Gran Salón Metrópolis + Área Social (Eventos) + nuevas salas en #admin
    const orderedIds = ['beijing', 'londres', 'tokio', 'berlin', 'gran-salon', 'area-social'];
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

    container.innerHTML = visible.map(({ space, group }) => {
      const photo = getSpacePhotos(space)[0] || 'assets/img/espacios/sala-beijing/sala-beijing-2.jpg';
      const maxCap = Number(space.capacidad_max || space.cap_maxima || 0);
      const isAreaSocial = space.id === 'area-social';
      const isWideEvent = isAreaSocial || space.id === 'gran-salon' || group === 'eventos';
      const displayTitle = isAreaSocial ? t('home.rooms.social_events_title') : trSpace(space);
      const badgeText = maxCap ? (isWideEvent ? t('home.rooms.up_to_ppl', { max: maxCap }) : t('home.rooms.max_ppl', { max: maxCap })) : '';

      return `
        <article class="editorial-room-piece"
          data-room-card
          data-room-category="${htmlEscape(group)}"
          data-space-id="${htmlEscape(space.id)}">
          <div class="editorial-room-media"
            role="button"
            tabindex="0"
            aria-label="${htmlEscape(t('home.rooms.zoom_aria', { title: displayTitle }))}"
            onclick="window.openRoomCardLightbox('${htmlEscape(space.id)}')"
            onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.openRoomCardLightbox('${htmlEscape(space.id)}');}">
            <img src="${htmlEscape(photo)}" alt="${htmlEscape(displayTitle)}" class="editorial-room-img" loading="lazy" />
            ${badgeText ? `<span class="editorial-room-pill">${htmlEscape(badgeText)}</span>` : ''}
          </div>
          <div class="editorial-room-footer">
            <h3 class="editorial-room-name"
              onclick="window.startBookingRoom('${htmlEscape(space.id)}', 'home-rooms')">${htmlEscape(displayTitle)}</h3>
            <button type="button"
              class="editorial-room-cta"
              onclick="window.startBookingRoom('${htmlEscape(space.id)}', 'home-rooms')">
              <span>${htmlEscape(t('home.rooms.cta'))}</span>
              <span class="editorial-cta-arrow" aria-hidden="true">→</span>
            </button>
          </div>
        </article>
      `;
    }).join('');

    observeRevealElements();
    if (animate) {
      applyFilterStagger(container, '.editorial-room-piece');
    } else {
      const filterBar = document.getElementById('editorial-rooms-filter');
      if (filterBar) initSlidingFilterBars(filterBar, true);
    }
  }

  function renderSpacesCatalog(filter = state.homeSpaceFilter || 'all') {
    state.homeSpaceFilter = filter;

    // 1. Renderizar carrusel fotográfico lento del Hero con 4 fotos horizontales curadas
    renderHeroSlideshow();

    // 2. Renderizar las 4 tarjetas fotográficas verticales de "Nuestros espacios"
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
          title: t('home.spaces.card_social'),
          photo: areaSocial ? getSpacePhotos(areaSocial)[0] : 'assets/img/espacios/area-social/img-4241.jpg',
          priceLabel: t('home.spaces.from_day', { price: dayPrice }),
          onclick: "window.openSpaceDetail('space','area-social')"
        },
        {
          id: 'oficinas-privadas',
          title: t('home.spaces.card_offices'),
          photo: officePhoto,
          priceLabel: t('home.spaces.from_month', { price: minOfficePrice }),
          onclick: "window.openSpaceDetail('office-catalog')"
        },
        {
          id: 'escritorios-fijos',
          title: t('home.spaces.card_desks'),
          photo: sharedPhoto,
          priceLabel: t('home.spaces.from_month', { price: deskPrice }),
          onclick: "window.openSpaceDetail('fixed-desks')"
        },
        {
          id: 'salas-y-eventos',
          title: t('home.spaces.card_rooms'),
          photo: roomsPhoto,
          priceLabel: t('home.spaces.from_hour', { price: minRoomRate }),
          onclick: "window.scrollToEditorialRooms()"
        }
      ];

      container.innerHTML = fourAreas.map((area, idx) => `
        <article class="home-area-card reveal-on-scroll"
          style="transition-delay: ${idx * 60}ms;"
          data-area-id="${htmlEscape(area.id)}"
          role="link" tabindex="0"
          onclick="${area.onclick}"
          onkeydown="window.handleCatalogCardKeydown(event)">
          <img src="${htmlEscape(area.photo)}" alt="${htmlEscape(t('home.spaces.img_alt', { title: area.title }))}" class="home-area-img" loading="lazy" />
          <div class="home-area-gradient" aria-hidden="true"></div>
          <div class="home-area-label">
            <div class="home-area-copy">
              <h3 class="home-area-title">${htmlEscape(area.title)}</h3>
              <p class="home-area-price">${htmlEscape(area.priceLabel)}</p>
            </div>
            <span class="home-area-arrow" aria-hidden="true">→</span>
          </div>
        </article>
      `).join('');
    }

    // 3. Renderizar cuadrícula de 2 columnas "Salas de reunión y Gran Salón"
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
  function getExperiencePillars() {
    return [
      {
        id: 'internet',
        num: '01',
        tabLabel: t('home.exp.p1_tab'),
        shortTitle: t('home.exp.p1_title'),
        title: t('home.exp.p1_title'),
        badge: t('home.exp.p1_badge'),
        description: t('home.exp.p1_desc'),
        shortDesc: t('home.exp.p1_short'),
        image: 'assets/img/oficinas%20Metro-Hub/fotos-mejoradas/8a4302cc-6de9-443c-9d18-8478e96a3829.webp',
        imageAlt: t('home.exp.p1_alt'),
        imagePosition: '50% 45%',
        galleryChapter: 'trabajo',
        ctaLabel: t('home.exp.cta_gallery')
      },
      {
        id: 'coffee',
        num: '02',
        tabLabel: t('home.exp.p2_tab'),
        shortTitle: t('home.exp.p2_title'),
        title: t('home.exp.p2_title'),
        badge: t('home.exp.p2_badge'),
        description: t('home.exp.p2_desc'),
        shortDesc: t('home.exp.p2_short'),
        image: 'assets/img/espacios/lobbys-y-recepcion/img-4238.jpg',
        imageAlt: t('home.exp.p2_alt'),
        imagePosition: '50% 30%',
        galleryChapter: 'bienvenida',
        ctaLabel: t('home.exp.cta_gallery')
      },
      {
        id: 'lounge',
        num: '03',
        tabLabel: t('home.exp.p3_tab'),
        shortTitle: t('home.exp.p3_title'),
        title: t('home.exp.p3_title'),
        badge: t('home.exp.p3_badge'),
        description: t('home.exp.p3_desc'),
        shortDesc: t('home.exp.p3_short'),
        image: 'assets/img/oficinas%20Metro-Hub/fotos-mejoradas/70fd1892-0b2e-4e10-a2a6-5445361f83eb.webp',
        imageAlt: t('home.exp.p3_alt'),
        imagePosition: '50% 56%',
        galleryChapter: 'bienvenida',
        ctaLabel: t('home.exp.cta_gallery')
      }
    ];
  }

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
    state._gxStageIndex = 0;
    navigateTo('gallery');
  };

  function setActiveExperiencePillar(index) {
    const pillars = getExperiencePillars();
    const total = pillars.length;
    if (!total) return;
    const safeIndex = ((Number(index) || 0) % total + total) % total;
    state.activeExperienceIndex = safeIndex;
    const root = document.getElementById('svc-showcase');
    if (!root) return;
    root.querySelectorAll('.svc-bento-card').forEach((el, i) => {
      const on = i === safeIndex;
      el.classList.toggle('is-active', on);
    });
  }

  function renderExperienceSection() {
    const root = document.getElementById('svc-showcase');
    if (!root) return;
    const pillars = getExperiencePillars();
    const activeIdx = Math.max(0, Math.min(state.activeExperienceIndex || 0, pillars.length - 1));

    root.innerHTML = pillars.map((p, i) => `
      <article class="svc-bento-card ${i === activeIdx ? 'is-active' : ''}"
        data-i="${i}"
        data-chapter="${htmlEscape(p.galleryChapter)}"
        role="link"
        tabindex="0"
        aria-label="${htmlEscape(p.title)} — ${htmlEscape(p.ctaLabel)}">
        <img src="${htmlEscape(p.image)}"
          alt="${htmlEscape(p.imageAlt)}"
          class="svc-bento-img"
          style="object-position: ${htmlEscape(p.imagePosition || '50% 50%')};"
          loading="${i === 0 ? 'eager' : 'lazy'}"
          decoding="async"
          draggable="false" />
        <div class="svc-bento-scrim" aria-hidden="true"></div>
        <div class="svc-bento-body">
          <span class="svc-bento-num">${htmlEscape(p.num)}</span>
          <h3 class="svc-bento-title">${htmlEscape(p.title)}</h3>
          <p class="svc-bento-desc">${htmlEscape(p.shortDesc)}</p>
        </div>
      </article>
    `).join('');

    const canHover = typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 960px)').matches;
    root.querySelectorAll('.svc-bento-card').forEach((el) => {
      const i = Number(el.dataset.i);
      const chapter = el.dataset.chapter || 'all';
      if (canHover) {
        el.addEventListener('mouseenter', () => setActiveExperiencePillar(i));
      }
      el.addEventListener('focus', () => setActiveExperiencePillar(i));
      el.addEventListener('click', () => {
        setActiveExperiencePillar(i);
        window.openGalleryFromExperience(chapter);
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          window.openGalleryFromExperience(chapter);
        }
      });
    });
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
    const displayTitle = trSpace(title);
    state._activeDetailLightboxItems = safePhotos.map((src, i) => ({
      src,
      title: safePhotos.length > 1 ? `${displayTitle} · ${t('gallery.shot_num', { num: i + 1 })}` : displayTitle,
      spaceName: displayTitle,
      description: trDb((lightboxMeta && lightboxMeta.description) || ''),
      capacity: trDb((lightboxMeta && lightboxMeta.capacity) || ''),
      category: trCat((lightboxMeta && lightboxMeta.category) || ''),
      navType: (lightboxMeta && lightboxMeta.navType) || null,
      navId: (lightboxMeta && lightboxMeta.navId) || null
    }));
    state._activeDetailPhotoIndex = 0;

    return `
      <div class="space-detail-gallery" aria-label="${htmlEscape(t('detail.gallery_aria', { title: displayTitle }))}">
        <div class="space-detail-main-photo" onclick="window.openDetailLightbox()" role="button" tabindex="0" aria-label="${htmlEscape(t('detail.zoom_photo_aria', { title: displayTitle }))}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.openDetailLightbox();}">
          <img id="space-detail-main-image" src="${htmlEscape(safePhotos[0])}" alt="${htmlEscape(displayTitle)}" />
          <span class="space-detail-zoom-hint">${htmlEscape(t('detail.zoom_hint'))}</span>
        </div>
        ${safePhotos.length > 1 ? `
          <div class="space-detail-thumbnails" role="list" aria-label="${htmlEscape(t('detail.thumbs_aria'))}">
            ${safePhotos.map((photo, index) => `
              <button type="button" role="listitem" class="${index === 0 ? 'active' : ''}" onclick="window.selectDetailPhoto('${htmlEscape(photo)}', this, ${index})" aria-label="${htmlEscape(t('detail.thumb_aria', { index: index + 1 }))}">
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
    const socialName = trSpace(areaSocial || 'Área Social', 'area-social');
    const beijingName = trSpace(beijing || 'Sala Beijing', 'beijing');
    const metroName = trSpace(metro || 'Gran Salón Metrópolis', 'gran-salon');
    const ordered = [
      gxItem({
        src: E.ch01LoungeComedor, area: trCat('Bienvenida & Café'), displayTitle: t('gx.stage.lounge_title'),
        title: t('gx.stage.lounge_full'), categoryLabel: trCat('01 · Bienvenida & Café'),
        description: t('gx.stage.lounge_desc'),
        capacity: t('gx.welcome.1.cap'), imagePosition: '50% 56%'
      }),
      gxItem({
        src: E.ch02ColabCabina, area: trCat('Trabajo & Comunidad'), displayTitle: `${socialName} · ${t('gx.stage.colab_suffix')}`,
        title: `${socialName} · ${t('gx.stage.colab_full_suffix')}`, categoryLabel: trCat('02 · Trabajo & Comunidad'),
        spaceName: socialName, capacity: t('home.rooms.up_to_ppl', { max: gxMaxCap(areaSocial, 25) }), navType: 'space', navId: 'area-social',
        description: t('gx.stage.colab_desc')
      }),
      gxItem({
        src: E.ch02ComunidadSocial, area: trCat('Trabajo & Comunidad'), displayTitle: `${socialName} · ${t('gx.stage.community_suffix')}`,
        title: `${socialName} · ${t('gx.stage.community_full_suffix')}`, categoryLabel: trCat('02 · Trabajo & Comunidad'),
        spaceName: socialName, capacity: t('home.rooms.up_to_ppl', { max: gxMaxCap(areaSocial, 25) }), navType: 'space', navId: 'area-social',
        description: t('gx.stage.community_desc')
      }),
      gxItem({
        src: E.ch03OficinaEjecutiva, area: trCat('Oficinas Privadas'), displayTitle: t('gx.stage.offices_title'),
        title: t('gx.stage.offices_full'), categoryLabel: trCat('03 · Oficinas Privadas'),
        spaceName: trSpace('Oficinas Privadas METRO-HUB'), capacity: t('gx.stage.offices_cap', { count: getOfficialOfficeUnits(true).length }),
        navType: 'office-catalog', description: t('gx.stage.offices_desc')
      }),
      gxItem({
        src: E.ch04SalaBeijing, area: trCat('Salas & Eventos'), displayTitle: beijingName,
        title: `${beijingName} · ${t('gx.stage.beijing_full_suffix')}`, categoryLabel: trCat('04 · Salas & Eventos'), spaceName: beijingName,
        capacity: t('home.rooms.max_ppl', { max: gxMaxCap(beijing, 6) }), navType: 'space', navId: 'beijing',
        description: t('gx.stage.beijing_desc')
      }),
      gxItem({
        src: E.ch04MetropolisFormacion, area: trCat('Salas & Eventos'), displayTitle: `${metroName} · ${t('gx.stage.metro_train_suffix')}`,
        title: `${metroName} · ${t('gx.stage.metro_train_full_suffix')}`, categoryLabel: trCat('04 · Salas & Eventos'), spaceName: metroName,
        capacity: t('home.rooms.up_to_ppl', { max: gxMaxCap(metro, 190) }), navType: 'space', navId: 'gran-salon', imagePosition: '50% 56%',
        description: t('gx.stage.metro_train_desc')
      }),
      gxItem({
        src: E.ch04MetropolisEvento, area: trCat('Salas & Eventos'), displayTitle: `${metroName} · ${t('gx.rooms.events_suffix')}`,
        title: `${metroName} · ${t('gx.stage.metro_ev_full_suffix')}`, categoryLabel: trCat('04 · Salas & Eventos'), spaceName: metroName,
        capacity: t('home.rooms.up_to_ppl', { max: gxMaxCap(metro, 190) }), navType: 'space', navId: 'gran-salon',
        description: t('gx.stage.metro_ev_desc')
      })
    ];
    // Sala Metrópolis · Eventos abre el recorrido (01/07); el resto avanza un puesto.
    return [ordered[ordered.length - 1], ...ordered.slice(0, -1)];
  }

  // --- Sección 01: Bienvenida (Filmstrip) ---
  function gxBuildWelcomeItems() {
    const cat = trCat('01 · Bienvenida & Café');
    const areaLabel = t('gallery.tab_welcome');
    const mk = (src, title, description, extra) => gxItem(Object.assign({
      src, title, displayTitle: title, spaceName: title, description, categoryLabel: cat, area: areaLabel
    }, extra || {}));
    return gxUniqueBySrc([
      mk(GALLERY_ENHANCED_PHOTOS.ch01LoungeComedor, t('gx.welcome.1.title'), t('gx.welcome.1.desc'), { capacity: t('gx.welcome.1.cap'), imagePosition: '50% 56%' }),
      mk('assets/img/espacios/lobbys-y-recepcion/img-4245.jpg', t('gx.welcome.2.title'), t('gx.welcome.2.desc'), { capacity: t('gx.welcome.2.cap') }),
      mk('assets/img/espacios/lobbys-y-recepcion/img-4238.jpg', t('gx.welcome.3.title'), t('gx.welcome.3.desc'), { capacity: t('gx.welcome.3.cap') }),
      mk('assets/img/espacios/lobbys-y-recepcion/img-4226.jpg', t('gx.welcome.4.title'), t('gx.welcome.4.desc'), { capacity: t('gx.welcome.4.cap') }),
      mk('assets/img/espacios/lobbys-y-recepcion/img-4237.jpg', t('gx.welcome.5.title'), t('gx.welcome.5.desc')),
      mk('assets/img/espacios/area-social/img-4232.jpg', t('gx.welcome.6.title'), t('gx.welcome.6.desc'), { capacity: t('gx.welcome.6.cap') })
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
    const socialTitles = [0, 1, 2, 3, 4, 5, 6].map(i => t(`gx.work.social_${i}`));
    const fixedTitles = [0, 1, 2, 3, 4].map(i => t(`gx.work.fixed_${i}`));
    const socialName = trSpace(areaSocial || 'Área Social', 'area-social');
    const fixedAreaName = t('home.spaces.card_desks');
    const catLabel = trCat('02 · Trabajo & Comunidad');
    const socialItems = social.map((src, i) => gxItem({
      src,
      displayTitle: socialTitles[i] || `${socialName} · ${t('gallery.view_num', { num: i + 1 })}`,
      title: `${socialName} · ${socialTitles[i] || t('gallery.view_num', { num: i + 1 })}`,
      spaceName: socialName,
      area: socialName,
      categoryLabel: catLabel,
      capacity: t('home.rooms.up_to_ppl', { max: gxMaxCap(areaSocial, 25) }),
      navType: 'space',
      navId: 'area-social',
      description: t('gx.work.social_desc')
    }));
    const fixedItems = fixed.map((src, i) => gxItem({
      src,
      displayTitle: fixedTitles[i] || `${fixedAreaName} · ${t('gallery.view_num', { num: i + 1 })}`,
      title: `${fixedAreaName} · ${fixedTitles[i] || t('gallery.view_num', { num: i + 1 })}`,
      spaceName: fixedAreaName,
      area: fixedAreaName,
      categoryLabel: catLabel,
      capacity: t('gx.work.fixed_cap', { count: fixedCount }),
      navType: 'fixed-desks',
      navId: null,
      description: t('gx.work.fixed_desc')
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
    const catLabel = trCat('03 · Oficinas Privadas');
    return getOfficialOfficeUnits(true).map(unit => {
      const cap = formatOfficeCapacityRange(unit);
      const photos = getOfficePhotoSet(unit).filter(Boolean);
      const unitName = trSpace(unit);
      const items = photos.map((src, i) => gxItem({
        src,
        title: i === 0 ? unitName : `${unitName} · ${t('gallery.view_num', { num: i + 1 })}`,
        displayTitle: unitName,
        spaceName: unitName,
        area: unitName,
        categoryLabel: catLabel,
        capacity: cap,
        navType: 'office-detail',
        navId: unit.id,
        description: `${getOfficeDynamicDescription(unit)}`
      }));
      return { unit, unitName, cap, items };
    }).filter(o => o.items.length);
  }

  // --- Sección 04: Salas & Eventos (Bento Spotlight) ---
  function gxBuildRoomItems() {
    const spaces = { gran: db.getSpace('gran-salon'), beijing: db.getSpace('beijing'), berlin: db.getSpace('berlin'), londres: db.getSpace('londres'), tokio: db.getSpace('tokio') };
    const fallbackKey = { gran: 'gran-salon', beijing: 'beijing', berlin: 'berlin', londres: 'londres', tokio: 'tokio' };
    const photosOf = (k) => spaces[k] ? getSpacePhotos(spaces[k]) : (OFFICIAL_SPACE_PHOTOS[fallbackKey[k]] || []);
    const E = GALLERY_ENHANCED_PHOTOS;
    const catLabel = trCat('04 · Salas & Eventos');
    const mk = (k, src, label, extra) => {
      const sp = spaces[k];
      const isMetro = k === 'gran';
      const max = gxMaxCap(sp, isMetro ? 190 : 15);
      const spName = sp ? trSpace(sp) : label;
      return gxItem(Object.assign({
        src, displayTitle: label, title: label, spaceName: spName,
        area: spName, categoryLabel: catLabel,
        capacity: isMetro ? t('home.rooms.up_to_ppl', { max }) : t('home.rooms.max_ppl', { max }),
        navType: 'space', navId: sp ? sp.id : fallbackKey[k],
        description: sp ? trSpaceDesc(sp) : t('gx.rooms.default_desc')
      }, extra || {}));
    };
    const metroList = mergeSpacePhotosWithEnhanced(photosOf('gran'), [E.ch04MetropolisFormacion, E.ch04MetropolisEvento], ['assets/img/espacios/metropolis/sala-metropolis.jpg']);
    const beijingList = mergeSpacePhotosWithEnhanced(photosOf('beijing'), [E.ch04SalaBeijing], ['assets/img/espacios/sala-beijing/sala-beijing-2.jpg']);
    const nameOf = (k, fb) => spaces[k] ? trSpace(spaces[k]) : trSpace(fb, fallbackKey[k]);
    const londresList = photosOf('londres');
    const londresPick = londresList.find(s => getGalleryPhotoOrientation(s) !== 'vertical') || londresList[0];
    const berlinList = photosOf('berlin');
    const berlinPick = berlinList.find(s => getGalleryPhotoOrientation(s) !== 'vertical') || berlinList[0];
    const tokioList = photosOf('tokio');
    const eventSrc = metroList.find(s => s === E.ch04MetropolisEvento) || metroList[1];
    const out = [
      mk('gran', metroList[0], nameOf('gran', 'Gran Salón Metrópolis'), { imagePosition: '50% 56%' }),
      mk('beijing', beijingList[0], nameOf('beijing', 'Sala Beijing'), { imagePosition: '50% 54%' }),
      eventSrc && mk('gran', eventSrc, `${nameOf('gran', 'Gran Salón Metrópolis')} · ${t('gx.rooms.events_suffix')}`),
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
    state.lightbox = { open: true, items, index: Math.max(0, Math.min(Number(index) || 0, items.length - 1)), source: { type: 'gx', setKey } };
    renderLightboxModal();
  };

  // ---------- Helpers de Bento Editorial Stitch V1 (Galería) ----------
  function gxChapterHeadHtml(chapterNum, title, actionsHtml = '') {
    return `
      <header class="gx-bento-head">
        <div class="gx-bento-head-copy">
          <span class="gx-bento-kicker">${htmlEscape(t('gallery.chapter_kicker', { num: chapterNum }))}</span>
          <h2 class="editorial-section-title">${htmlEscape(title)}</h2>
        </div>
        ${actionsHtml ? `<div class="gx-bento-head-actions">${actionsHtml}</div>` : ''}
      </header>`;
  }

  function gxBentoTileHtml(item, setKey, idx, extraClass = '', opts = {}) {
    if (!item || !item.src) return '';
    const isReservable = Boolean(item.navType) && opts.hideSpaceLink !== true;
    const pillLabel = opts.pillLabel != null ? opts.pillLabel : (item.displayTitle || item.title);
    const pillPosClass = isReservable ? 'is-top' : 'is-bottom';
    return `
      <figure class="gx-bento-tile ${extraClass}"
        role="button"
        tabindex="0"
        aria-label="${htmlEscape(t('gallery.zoom_aria', { title: item.title || pillLabel }))}"
        onclick="window.gxOpenLightbox('${htmlEscape(setKey)}', ${idx})"
        onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.gxOpenLightbox('${htmlEscape(setKey)}', ${idx});}">
        <img src="${htmlEscape(item.src)}" alt="${htmlEscape(item.title || pillLabel)}" class="gx-bento-img" draggable="false" loading="lazy" decoding="async"${gxPosStyle(item)} />
        ${pillLabel ? `<figcaption class="gx-tile-pill ${pillPosClass}">${htmlEscape(pillLabel)}</figcaption>` : ''}
        ${isReservable ? `<button type="button" class="gx-tile-space-btn" onclick="event.stopPropagation(); ${gxNavCall(item)}">${htmlEscape(t('gallery.view_space_btn'))}</button>` : ''}
      </figure>`;
  }

  function gxAsymmetricPairsHtml(entries, setKey) {
    if (!entries.length) return '';
    const chunks = [];
    for (let i = 0; i < entries.length; i += 2) {
      const a = entries[i];
      const b = entries[i + 1];
      const rowIndex = Math.floor(i / 2);
      const firstWide = rowIndex % 2 === 0;
      if (b) {
        chunks.push(
          gxBentoTileHtml(a.item, setKey, a.lightboxIdx, firstWide ? 'gx-span-7 gx-h-med' : 'gx-span-5 gx-h-med', { pillLabel: a.pillLabel }) +
          gxBentoTileHtml(b.item, setKey, b.lightboxIdx, firstWide ? 'gx-span-5 gx-h-med' : 'gx-span-7 gx-h-med', { pillLabel: b.pillLabel })
        );
      } else {
        chunks.push(
          gxBentoTileHtml(a.item, setKey, a.lightboxIdx, 'gx-span-12 gx-h-med', { pillLabel: a.pillLabel })
        );
      }
    }
    return `<div class="gx-bento-grid">${chunks.join('')}</div>`;
  }

  function gxWelcomeBentoHtml(items) {
    if (!items.length) return '';
    const lead = items[0];
    const sideTop = items[1];
    const sideBottom = items[2];
    const featureRight = items[3] || items[items.length - 1];
    const rest = items.slice(4);

    return `
      <div class="gx-bento-grid">
        ${lead ? gxBentoTileHtml(lead, 'bienvenida', 0, 'gx-span-7 gx-h-tall', { hideSpaceLink: true }) : ''}
        ${(sideTop || sideBottom) ? `
          <div class="gx-span-5 gx-bento-stack">
            ${sideTop ? gxBentoTileHtml(sideTop, 'bienvenida', 1, 'gx-h-half', { hideSpaceLink: true }) : ''}
            ${sideBottom ? gxBentoTileHtml(sideBottom, 'bienvenida', 2, 'gx-h-half', { hideSpaceLink: true }) : ''}
          </div>
        ` : ''}
        <div class="gx-span-5 gx-h-med gx-editorial-note-card">
          <span class="gx-bento-kicker">${htmlEscape(t('gallery.note_kicker'))}</span>
          <p class="gx-editorial-note-quote">
            ${htmlEscape(t('gallery.note_quote'))}
          </p>
          <button type="button" class="editorial-inline-link" onclick="window.navigateTo('home', 'section-spaces')">
            <span>${htmlEscape(t('gallery.note_cta'))}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
        ${featureRight ? gxBentoTileHtml(featureRight, 'bienvenida', items[3] ? 3 : items.length - 1, 'gx-span-7 gx-h-med', { hideSpaceLink: true }) : ''}
        ${rest.map((it, rIdx) => gxBentoTileHtml(it, 'bienvenida', 4 + rIdx, rest.length === 1 ? 'gx-span-12 gx-h-sm' : 'gx-span-6 gx-h-sm', { hideSpaceLink: true })).join('')}
      </div>`;
  }

  function gxWorkBentoHtml(items) {
    const visible = items.slice(0, 6).map((item, idx) => ({
      item,
      lightboxIdx: idx,
      pillLabel: item.area === item.displayTitle ? item.displayTitle : `${item.area} · ${item.displayTitle}`
    }));
    return gxAsymmetricPairsHtml(visible, 'trabajo');
  }

  function gxOfficesBentoHtml(officeData) {
    let cursor = 0;
    const entries = officeData.map(o => {
      const startIdx = cursor;
      cursor += o.items.length;
      const lead = o.items[0];
      const uName = o.unitName || trSpace(o.unit);
      return {
        item: lead,
        lightboxIdx: startIdx,
        pillLabel: o.cap ? `${uName} · ${o.cap}` : uName
      };
    });
    return gxAsymmetricPairsHtml(entries, 'oficinas');
  }

  function gxRoomsBentoHtml(items) {
    const entries = items.map((item, idx) => ({
      item,
      lightboxIdx: idx,
      pillLabel: item.capacity ? `${item.displayTitle} · ${item.capacity}` : item.displayTitle
    }));
    return gxAsymmetricPairsHtml(entries, 'salas');
  }

  function gxHeaderOffset() {
    const header = document.querySelector('.site-header');
    return header ? header.offsetHeight : 76;
  }

  function gxApplyGalleryFilter(key, shouldScroll = false, animate = false) {
    const safeKey = ['all', 'bienvenida', 'trabajo', 'oficinas', 'salas'].includes(key) ? key : 'all';
    const prevKey = state.galleryFilter;
    const changed = safeKey !== prevKey;
    state.galleryFilter = safeKey;

    const bar = document.getElementById('gallery-filter-bar');
    let activeBtn = null;
    document.querySelectorAll('#gallery-filter-bar .gx-tab').forEach(btn => {
      const on = btn.dataset.key === safeKey;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', String(on));
      if (on) activeBtn = btn;
    });
    if (bar && activeBtn) {
      syncFilterIndicator(bar, activeBtn, !animate);
    }

    document.querySelectorAll('#gallery-showcase-grid .gx-chapter-section').forEach(sec => {
      const ch = sec.dataset.chapter;
      const visible = safeKey === 'all' || ch === safeKey;
      sec.hidden = !visible;
    });

    if (animate && changed) {
      const grid = document.getElementById('gallery-showcase-grid');
      if (grid) {
        applyFilterStagger(
          grid,
          '.gx-chapter-section:not([hidden]) .gx-bento-head, .gx-chapter-section:not([hidden]) .gx-bento-tile, .gx-chapter-section:not([hidden]) .gx-editorial-note-card',
          { stepMs: 36, maxSteps: 6, retrigger: true }
        );
      }
    }

    if (shouldScroll) {
      const sticky = document.getElementById('gallery-sticky-nav');
      const bodyEl = document.getElementById('gallery-showcase-grid');
      if (bodyEl) {
        const targetTop = bodyEl.getBoundingClientRect().top + window.scrollY - gxHeaderOffset() - (sticky ? sticky.offsetHeight : 56);
        if (window.scrollY > targetTop + 20 || safeKey !== 'all') {
          window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
        }
      }
    }
  }

  function gxScrollToChapter(key, behavior = 'smooth') {
    gxApplyGalleryFilter(key || 'all', behavior === 'smooth', behavior === 'smooth');
  }

  // ---------- Render principal de Galería (Stitch V1 Bento Editorial) ----------
  function renderGalleryView() {
    const filterBar = document.getElementById('gallery-filter-bar');
    const container = document.getElementById('gallery-showcase-grid');
    if (!filterBar || !container) return;

    if (state._gxStage && typeof state._gxStage.destroy === 'function') {
      state._gxStage.destroy();
    }

    const validKeys = ['all', 'bienvenida', 'trabajo', 'oficinas', 'salas'];
    if (!validKeys.includes(state.galleryFilter)) state.galleryFilter = 'all';
    document.documentElement.style.setProperty('--header-height', `${gxHeaderOffset()}px`);

    const welcome = gxBuildWelcomeItems();
    const work = gxBuildWorkItems();
    const offices = gxBuildOfficeData();
    const rooms = gxBuildRoomItems();
    const allOfficeItems = offices.flatMap(o => o.items);
    const allItems = gxUniqueBySrc([...welcome, ...work, ...allOfficeItems, ...rooms]);

    state._gxSets = {
      all: allItems,
      bienvenida: welcome,
      trabajo: work,
      oficinas: allOfficeItems,
      salas: rooms
    };
    offices.forEach((o, i) => { state._gxSets[`off-${i}`] = o.items; });
    state._visibleGalleryItems = allItems;

    // 5 pestañas limpias SIN contadores numéricos
    const tabs = [
      { key: 'all', label: t('gallery.tab_all') },
      { key: 'bienvenida', label: t('gallery.tab_welcome') },
      { key: 'trabajo', label: t('gallery.tab_work') },
      { key: 'oficinas', label: t('gallery.tab_offices') },
      { key: 'salas', label: t('gallery.tab_rooms') }
    ];
    filterBar.innerHTML = tabs.map(tab => `
      <button type="button" class="gx-tab ${state.galleryFilter === tab.key ? 'active' : ''}" data-key="${tab.key}"
        role="tab" aria-selected="${state.galleryFilter === tab.key}" onclick="window.setGalleryFilter('${tab.key}')">
        <span>${htmlEscape(tab.label)}</span>
      </button>`).join('');

    container.innerHTML = `
      <section class="gx-chapter-section" id="gx-sec-bienvenida" data-chapter="bienvenida">
        <div class="container">
          ${gxChapterHeadHtml('01', t('gallery.ch1_title'), `<button type="button" class="editorial-inline-link" onclick="window.openSpaceDetail('space', 'area-social')"><span>${htmlEscape(t('gallery.ch1_cta'))}</span><span aria-hidden="true">→</span></button>`)}
          ${gxWelcomeBentoHtml(welcome)}
        </div>
      </section>

      <section class="gx-chapter-section" id="gx-sec-trabajo" data-chapter="trabajo">
        <div class="container">
          ${gxChapterHeadHtml('02', t('gallery.ch2_title'), `
            <button type="button" class="editorial-inline-link" onclick="window.openSpaceDetail('space', 'area-social')"><span>${htmlEscape(t('gallery.ch2_cta_social'))}</span><span aria-hidden="true">→</span></button>
            <button type="button" class="editorial-inline-link" onclick="window.openSpaceDetail('fixed-desks')"><span>${htmlEscape(t('gallery.ch2_cta_desks'))}</span><span aria-hidden="true">→</span></button>`)}
          ${work.length ? gxWorkBentoHtml(work) : ''}
        </div>
      </section>

      <section class="gx-chapter-section" id="gx-sec-oficinas" data-chapter="oficinas">
        <div class="container">
          ${gxChapterHeadHtml('03', t('gallery.ch3_title'), `<button type="button" class="editorial-inline-link" onclick="window.openSpaceDetail('office-catalog')"><span>${htmlEscape(t('gallery.ch3_cta'))}</span><span aria-hidden="true">→</span></button>`)}
          ${offices.length ? gxOfficesBentoHtml(offices) : ''}
        </div>
      </section>

      <section class="gx-chapter-section" id="gx-sec-salas" data-chapter="salas">
        <div class="container">
          ${gxChapterHeadHtml('04', t('gallery.ch4_title'), `<button type="button" class="editorial-inline-link" onclick="window.navigateTo('home', 'section-editorial-rooms')"><span>${htmlEscape(t('gallery.ch4_cta'))}</span><span aria-hidden="true">→</span></button>`)}
          ${rooms.length ? gxRoomsBentoHtml(rooms) : ''}
        </div>
      </section>`;

    gxApplyGalleryFilter(state.galleryFilter, false, false);
  }

  window.setGalleryFilter = function(catKey) {
    gxApplyGalleryFilter(catKey, true, true);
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

    const current = trGalleryCaption(lb.items[lb.index] || lb.items[0]);
    const isReservable = Boolean(current.navType);
    const chapter = trCat(current.categoryLabel || current.category || '');
    const ctaLabel = isReservable ? t('lbx.cta_reservable') : t('lbx.cta_explore');
    const line = trDb(current.description || current.capacity || '');

    modal.setAttribute('aria-label', current.title || current.spaceName || t('lbx.viewer_aria'));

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
    if (ctaEl) {
      ctaEl.textContent = ctaLabel;
      ctaEl.style.display = current.hideCta ? 'none' : '';
    }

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

    const current = trGalleryCaption(lb.items[lb.index] || lb.items[0]);
    const hasMultiple = lb.items.length > 1;
    const isReservable = Boolean(current.navType);
    const chapter = trCat(current.categoryLabel || current.category || '');
    const ctaLabel = isReservable ? t('lbx.cta_reservable') : t('lbx.cta_explore');
    const line = trDb(current.description || current.capacity || '');

    const filmstripHtml = hasMultiple ? `
      <div class="lbx-strip" id="mh-lightbox-filmstrip" role="listbox" aria-label="${htmlEscape(t('lbx.thumbs_aria'))}">
        ${lb.items.map((item, idx) => `
          <button type="button" class="lbx-thumb ${idx === lb.index ? 'is-active' : ''}" role="option"
            aria-selected="${idx === lb.index}" aria-label="${htmlEscape(t('lbx.thumb_aria', { num: idx + 1, title: item.title || item.spaceName || '' }))}"
            onclick="window.selectLightboxIndex(${idx})">
            <img src="${htmlEscape(item.src)}" alt="" loading="lazy" draggable="false" />
          </button>`).join('')}
      </div>` : '';

    document.body.insertAdjacentHTML('beforeend', `
      <div class="lbx" id="mh-lightbox-modal" role="dialog" aria-modal="true" aria-label="${htmlEscape(current.title || current.spaceName || t('lbx.viewer_aria'))}" onclick="if(event.target===this) window.closeLightbox()">
        <div class="lbx-top">
          <div class="lbx-top-meta">
            <span class="lbx-count">${formatLightboxNum(lb.index + 1)} / ${formatLightboxNum(lb.items.length)}</span>
            <span class="lbx-chapter" ${chapter ? '' : 'style="display:none"'}>${htmlEscape(chapter)}</span>
          </div>
          <button type="button" class="lbx-close" onclick="window.closeLightbox()" aria-label="${htmlEscape(t('lbx.close_aria'))}">×</button>
        </div>
        <div class="lbx-stage" id="mh-lightbox-stage" onclick="if(event.target===this) window.closeLightbox()">
          ${hasMultiple ? `<button type="button" class="lbx-nav prev" onclick="window.stepLightbox(-1)" aria-label="${htmlEscape(t('lbx.prev_aria'))}">‹</button>` : ''}
          <img class="lbx-img" src="${htmlEscape(current.src)}" alt="${htmlEscape(current.title || current.spaceName || '')}" draggable="false" />
          ${hasMultiple ? `<button type="button" class="lbx-nav next" onclick="window.stepLightbox(1)" aria-label="${htmlEscape(t('lbx.next_aria'))}">›</button>` : ''}
        </div>
        <div class="lbx-info">
          <div class="lbx-text">
            <strong>${htmlEscape(current.title || current.spaceName || '')}</strong>
            <span ${line ? '' : 'style="display:none"'}>${htmlEscape(line)}</span>
          </div>
          <button type="button" class="lbx-cta" ${current.hideCta ? 'style="display:none"' : ''} onclick="window.lightboxGoToSpace()">${htmlEscape(ctaLabel)}</button>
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
    state.lightbox = { open: true, items, index: Math.max(0, Math.min(idx, items.length - 1)), source: { type: 'detail-gallery' } };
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
    if (current.bookingSpaceId) {
      window.startBookingRoom(current.bookingSpaceId, 'home-rooms');
    } else if (current.navType) {
      window.openSpaceDetail(current.navType, current.navId);
    } else {
      navigateTo('home', 'section-spaces');
    }
  };

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.getElementById('mh-office-modality-modal')) {
      window.closeOfficeModalityModal();
      return;
    }
    if (!state.lightbox || !state.lightbox.open) return;
    if (event.key === 'Escape') window.closeLightbox();
    else if (event.key === 'ArrowLeft') window.stepLightbox(-1);
    else if (event.key === 'ArrowRight') window.stepLightbox(1);
  });

  function renderMetropolisTierSelector(context = 'detail') {
    const tiers = db.getMetropolisTiers();
    const selectedId = state.booking.metropolisTier || 'hasta_25';
    const ivaPct = db.getSettings().iva_alicuota || 16;
    return `
      <div class="metropolis-tier-box" role="radiogroup" aria-label="${htmlEscape(t('room.metro_aria'))}">
        <div class="metropolis-tier-header">
          <strong>${htmlEscape(t('room.metro_title'))}</strong>
          <span>${htmlEscape(t('detail.iva_short_note', { iva: ivaPct }))}</span>
        </div>
        <div class="metropolis-tier-grid">
          ${tiers.map(tier => {
            const active = tier.id === selectedId;
            const rateLine = tier.requiere_asesor
              ? htmlEscape(t('room.custom_quote'))
              : t('room.metro_rate_html', {
                  wd1: tier.lun_vie.tarifa_1h,
                  wdTh: tier.lun_vie.tarifa_desde_umbral,
                  wdH: tier.lun_vie.horas_umbral,
                  sat1: tier.sabado.tarifa_1h,
                  satTh: tier.sabado.tarifa_desde_umbral,
                  satH: tier.sabado.horas_umbral
                });
            return `
              <button type="button"
                class="metropolis-tier-btn ${active ? 'is-selected' : ''}"
                role="radio"
                aria-checked="${active}"
                onclick="window.selectMetropolisTier('${htmlEscape(tier.id)}', '${htmlEscape(context)}')">
                <div class="metropolis-tier-title">
                  <span>${htmlEscape(trDb(tier.label))}</span>
                  <span class="selection-radio" aria-hidden="true"></span>
                </div>
                <div class="metropolis-tier-rates">${rateLine}</div>
              </button>
            `;
          }).join('')}
        </div>
        <p class="wallet-restriction-note" style="margin-top:0.55rem;">ℹ️ ${htmlEscape(t('detail.hour_wallet_note'))}</p>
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
        ${htmlEscape(t('detail.deposit_inline'))}
        <a href="#" onclick="window.openTermsModal(); return false;">${htmlEscape(t('detail.view_terms'))}</a>
      </p>
    `;
  }

  function renderRefundableDepositBlock(amount, options = {}) {
    if (!amount || amount <= 0) return '';
    const extraClass = options.confirmation ? ' is-confirmation' : '';
    return `
      <div class="refundable-deposit-box${extraClass}" role="note" aria-label="${htmlEscape(t('deposit.aria'))}">
        <div class="refundable-deposit-row">
          <span class="refundable-deposit-label">${htmlEscape(t('deposit.label'))}</span>
          <strong class="refundable-deposit-amount">$${Number(amount).toFixed(2)} USD</strong>
        </div>
        <p class="refundable-deposit-note">
          ${htmlEscape(t('deposit.note'))}
        </p>
      </div>
    `;
  }

  function renderRoomDetail(space) {
    const ivaPct = db.getSettings().iva_alicuota;
    const isMetropolis = space.id === 'gran-salon';
    const spaceName = trSpace(space);
    let rateSummary = '';

    if (isMetropolis) {
      const tier = db.getMetropolisTier(state.booking.metropolisTier || 'hasta_25');
      const tierLabel = trDb(tier.label);
      const tierShort = trDb(tier.shortLabel || tier.label);
      rateSummary = `
        ${renderMetropolisTierSelector('detail')}
        ${tier.requiere_asesor ? `
          <p class="space-detail-rate-note"><strong>${htmlEscape(tierLabel)}:</strong> ${htmlEscape(t('room.custom_quote'))} · ${htmlEscape(t('detail.iva_short_note', { iva: ivaPct }))}</p>
        ` : `
          <div class="space-detail-rate-grid">
            <div><span>${htmlEscape(t('room.weekdays'))} (${htmlEscape(tierShort)})</span><strong>$${Number(tier.lun_vie.tarifa_1h).toFixed(0)}/h (1h)</strong><small>${htmlEscape(t('room.from_hours_rate_iva', { th: tier.lun_vie.horas_umbral, price: Number(tier.lun_vie.tarifa_desde_umbral).toFixed(0) }))}</small></div>
            <div><span>${htmlEscape(t('room.saturdays'))} (${htmlEscape(tierShort)})</span><strong>$${Number(tier.sabado.tarifa_1h).toFixed(0)}/h (1h)</strong><small>${htmlEscape(t('room.from_hours_rate_iva', { th: tier.sabado.horas_umbral, price: Number(tier.sabado.tarifa_desde_umbral).toFixed(0) }))}</small></div>
          </div>
          <p class="space-detail-rate-note">${htmlEscape(t('detail.iva_short_note', { iva: ivaPct }))}</p>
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
        ? `<p class="space-detail-rate-note">${htmlEscape(t('room.custom_quote'))} · ${htmlEscape(t('detail.iva_short_note', { iva: ivaPct }))}</p>`
        : `
          <div class="space-detail-rate-grid">
            <div><span>${htmlEscape(t('room.weekdays'))}</span><strong>${weekdayValid ? `$${Number(weekday.tarifa_1h).toFixed(0)}/h (1h)` : htmlEscape(t('room.confirm_advisor'))}</strong><small>${weekdayValid && weekday.tarifa_desde_umbral != null ? htmlEscape(t('room.from_hours_rate', { th: weekday.horas_umbral, price: Number(weekday.tarifa_desde_umbral).toFixed(0) })) : ''}${weekdayValid && weekday.tarifa_plana ? ` · ${htmlEscape(t('room.flat_rate', { price: Number(weekday.tarifa_plana).toFixed(0) }))}` : ''}</small></div>
            <div><span>${htmlEscape(t('room.saturdays'))}</span><strong>${saturdayValid ? `$${Number(saturday.tarifa_1h).toFixed(0)}/h (1h)` : htmlEscape(t('room.confirm_advisor'))}</strong><small>${saturdayValid && saturday.tarifa_desde_umbral != null ? htmlEscape(t('room.from_hours_rate', { th: saturday.horas_umbral, price: Number(saturday.tarifa_desde_umbral).toFixed(0) })) : ''}${saturdayValid && saturday.tarifa_plana ? ` · ${htmlEscape(t('room.flat_rate', { price: Number(saturday.tarifa_plana).toFixed(0) }))}` : ''}</small></div>
          </div>
          <p class="space-detail-rate-note">${htmlEscape(t('detail.iva_short_note', { iva: ivaPct }))}</p>
        `;
    }

    const maxCap = space.capacidad_max || space.cap_maxima;

    return `
      <div class="space-detail-layout">
        ${renderSpaceGallery(getSpacePhotos(space), spaceName, { capacity: t('home.rooms.max_ppl', { max: maxCap }), category: trCat(isMetropolis ? 'Sala Metrópolis' : 'Salas de Reuniones') })}
        <div class="space-detail-copy">
          <span class="section-tag">${htmlEscape(space.categoria === 'metropolis' || isMetropolis ? t('room.tag_events') : t('room.tag_meeting'))}</span>
          <h1 class="space-detail-title">${htmlEscape(spaceName)}</h1>
          <p class="space-detail-description">${htmlEscape(trSpaceDesc(space))}</p>
          <div class="space-detail-spec-grid">
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('users', 20)}</span><span>${htmlEscape(t('room.spec_max_cap'))}</span><strong>${htmlEscape(t('room.spec_people', { max: maxCap }))}</strong></div>
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('table', 20)}</span><span>${htmlEscape(t('room.spec_tables'))}</span><strong>${htmlEscape(trAmenity(space.capacidad_mesa || space.cap_mesa || t('room.custom_layout')))}</strong></div>
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('chair', 20)}</span><span>${htmlEscape(t('room.spec_chairs'))}</span><strong>${htmlEscape(trAmenity(space.capacidad_sillas || space.cap_sillas || t('room.custom_layout')))}</strong></div>
          </div>
          <div class="space-detail-section">
            <h2>${htmlEscape(t('room.equip_title'))}</h2>
            <div class="space-detail-amenities">${(space.equipamiento || space.incluye || []).map(item => `<span>${getIcon('check', 16)} ${htmlEscape(trAmenity(item))}</span>`).join('')}</div>
          </div>
          <div class="space-detail-section">
            <h2>${htmlEscape(isMetropolis ? t('room.rates_metro_title') : t('room.rates_title'))}</h2>
            ${rateSummary}
            ${space.elegible_bolsa_horas !== true ? `<p class="wallet-restriction-note">ℹ️ ${htmlEscape(t('detail.hour_wallet_note'))}</p>` : ''}
          </div>
          <button type="button" class="btn btn-primary btn-lg space-detail-cta" onclick="window.startBookingRoom('${htmlEscape(space.id)}')">${htmlEscape(t('office_detail.cta'))}</button>
        </div>
      </div>
    `;
  }

  function renderAreaSocialModePanelHtml(space, activeTab) {
    const safeSpace = space || db.getSpace('area-social') || {};
    const plans = db.getPlans(true).filter(p => AREA_SOCIAL_PLAN_IDS.includes(p.id));
    const maxCap = safeSpace.capacidad_max || safeSpace.cap_maxima || 25;
    const eventRules = db.getPricingRules().filter(r => r.space_id === 'area-social' && r.activo !== false);
    const evWeekday = eventRules.find(r => r.tipo_dia === 'lun_vie') || { tarifa_1h: 55, horas_umbral: 3, tarifa_desde_umbral: 40 };
    const evSaturday = eventRules.find(r => r.tipo_dia === 'sabado') || { tarifa_1h: 65, horas_umbral: 3, tarifa_desde_umbral: 55 };

    if (activeTab === 'coworking') {
      return `
        <div class="space-plan-cards-3">
          ${plans.map(plan => {
            const listItems = (plan.beneficios || plan.benefits || []).length
              ? (plan.beneficios || plan.benefits)
              : [plan.frecuencia, plan.espacio, plan.horas_sala].filter(Boolean);
            const isChosen = Boolean(state.pendingPlanContext && state.pendingPlanContext.planId === plan.id);
            return `
              <article class="space-plan-card" role="link" tabindex="0"
                onclick="window.startBookingPlan('${htmlEscape(plan.id)}', 'area-social')"
                onkeydown="window.handleCatalogCardKeydown(event)">
                <div class="space-plan-card-top">
                  <div class="space-plan-card-badges">
                    <span class="space-plan-tag">${htmlEscape(plan.tipo === 'por_dia' ? t('social.tag_day') : t('social.tag_month'))}</span>
                    ${isChosen ? `<span class="space-plan-chosen-pill">${htmlEscape(t('social.chosen_plan'))}</span>` : ''}
                  </div>
                  <h3 class="space-plan-card-name">${htmlEscape(trPlan(plan))}</h3>
                  <p class="space-plan-card-price">
                    <strong>$${Number(plan.precio || 0).toFixed(0)}</strong>
                    <span>${htmlEscape(plan.tipo === 'por_dia' ? t('social.per_day_iva') : t('social.per_month_iva'))}</span>
                  </p>
                  <ul class="space-plan-card-list">
                    ${listItems.map(item => `<li>${getIcon('check', 15)}<span>${htmlEscape(trAmenity(item))}</span></li>`).join('')}
                  </ul>
                </div>
                <div class="space-plan-card-footer">
                  <span class="space-plan-card-cta">${htmlEscape(isChosen ? t('social.cta_check') : t('social.cta_choose'))} <span aria-hidden="true">→</span></span>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `;
    }

    const tablesText = trAmenity(safeSpace.capacidad_mesa || '~10 mesas');
    const chairsText = trAmenity(safeSpace.capacidad_sillas || '28 sillas y 6 muebles');

    return `
      <div class="space-events-card">
        <div class="space-events-card-head">
          <span class="space-showcase-eyebrow">${htmlEscape(t('social.ev_eyebrow'))}</span>
          <h3>${htmlEscape(t('social.ev_title', { max: maxCap }))}</h3>
          <p>${htmlEscape(t('social.ev_desc', { tables: tablesText, chairs: chairsText }))}</p>
        </div>
        <div class="space-events-rates">
          <div class="space-events-rate-box">
            <span class="space-events-rate-day">${htmlEscape(t('social.ev_weekdays'))}</span>
            <strong class="space-events-rate-price">${htmlEscape(t('social.ev_rate_1h', { price: Number(evWeekday.tarifa_1h || 55).toFixed(0) }))}</strong>
            <small>${htmlEscape(t('social.ev_rate_weekday_sub', { th: evWeekday.horas_umbral || 3, price: Number(evWeekday.tarifa_desde_umbral || 40).toFixed(0) }))}</small>
          </div>
          <div class="space-events-rate-box">
            <span class="space-events-rate-day">${htmlEscape(t('social.ev_saturdays'))}</span>
            <strong class="space-events-rate-price">${htmlEscape(t('social.ev_rate_1h', { price: Number(evSaturday.tarifa_1h || 65).toFixed(0) }))}</strong>
            <small>${htmlEscape(t('social.ev_rate_sat_sub', { th: evSaturday.horas_umbral || 3, price: Number(evSaturday.tarifa_desde_umbral || 55).toFixed(0) }))}</small>
          </div>
        </div>
        <p class="space-events-wallet-note">${htmlEscape(t('detail.hour_wallet_note'))}</p>
        <div class="space-events-actions">
          <button type="button" class="btn-hero-pill" onclick="window.startBookingAreaSocialEvent()">
            ${htmlEscape(t('social.ev_cta'))}
          </button>
        </div>
      </div>
    `;
  }

  window.setAreaSocialTab = function(tab) {
    const prevTab = state.booking.areaSocialTab === 'events' ? 'events' : 'coworking';
    const nextTab = tab === 'events' ? 'events' : 'coworking';
    state.booking.areaSocialTab = nextTab;
    if (state.currentView === 'space-detail' && state.selectedDetailSpaceId === 'area-social') {
      const toggleEl = document.querySelector('#view-space-detail .space-segmented-toggle');
      const panelEl = document.getElementById('area-social-mode-panel');
      if (toggleEl && panelEl) {
        let activeBtn = null;
        toggleEl.querySelectorAll('.space-segmented-btn').forEach(btn => {
          const on = btn.dataset.areaSocialTab === nextTab;
          btn.classList.toggle('active', on);
          btn.setAttribute('aria-selected', String(on));
          if (on) activeBtn = btn;
        });
        if (activeBtn) syncFilterIndicator(toggleEl, activeBtn, false);
        if (nextTab !== prevTab) {
          panelEl.innerHTML = renderAreaSocialModePanelHtml(db.getSpace('area-social'), nextTab);
          applyFilterStagger(panelEl, '.space-plan-card, .space-events-card');
        }
        return;
      }
      const prevPhotoIdx = state._activeDetailPhotoIndex || 0;
      renderSpaceDetailView();
      if (prevPhotoIdx > 0) {
        window.selectDetailPhotoByIndex(prevPhotoIdx);
      }
    }
  };

  function renderStitchSpaceHero(title, bgPhoto, extraBottomHtml = '') {
    return `
      <header class="space-hero-banner ${extraBottomHtml ? 'has-included-strip' : ''}">
        <img src="${htmlEscape(bgPhoto)}" alt="" class="space-hero-bg" aria-hidden="true" />
        <div class="space-hero-scrim" aria-hidden="true"></div>
        <div class="space-hero-inner container">
          <div class="space-hero-head">
            <button type="button" class="space-hero-back" onclick="window.openSpaceDetail('spaces')">${getDetailBackLabel()}</button>
            <h1 class="space-hero-title">${htmlEscape(title)}</h1>
          </div>
          ${extraBottomHtml}
        </div>
      </header>
    `;
  }

  function renderStitchSpaceShowcaseGallery(photos, title, lightboxMeta = null) {
    const safePhotos = (photos || []).filter(Boolean);
    const displayTitle = trSpace(title);
    state._activeDetailLightboxItems = safePhotos.map((src, i) => ({
      src,
      title: safePhotos.length > 1 ? `${displayTitle} · ${t('gallery.shot_num', { num: i + 1 })}` : displayTitle,
      spaceName: displayTitle,
      description: trDb((lightboxMeta && lightboxMeta.description) || ''),
      capacity: trDb((lightboxMeta && lightboxMeta.capacity) || ''),
      category: trCat((lightboxMeta && lightboxMeta.category) || ''),
      hideCta: true
    }));
    state._activeDetailPhotoIndex = 0;
    state._activeDetailThumbStart = 0;

    const visibleMax = 5;
    const total = safePhotos.length;
    const showThumbs = total > 1;
    const displayCount = Math.min(total, visibleMax);

    return `
      <div class="space-showcase-gallery" aria-label="${htmlEscape(t('detail.gallery_aria', { title: displayTitle }))}">
        <div class="space-showcase-main-photo" onclick="window.openDetailLightbox()" role="button" tabindex="0"
          aria-label="${htmlEscape(t('detail.zoom_photo_aria', { title: displayTitle }))}"
          onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.openDetailLightbox();}">
          <img id="space-detail-main-image" src="${htmlEscape(safePhotos[0] || '')}" alt="${htmlEscape(displayTitle)}" />
          <span class="space-showcase-zoom-pill">${htmlEscape(t('detail.zoom_pill'))}</span>
        </div>
        ${showThumbs ? `
          <div class="space-showcase-thumbs-bar">
            <div class="space-showcase-thumbs-grid" id="space-showcase-thumbs-grid" style="--thumb-cols: ${displayCount};" role="list" aria-label="${htmlEscape(t('detail.thumbs_aria'))}">
              ${safePhotos.map((photo, index) => `
                <button type="button" role="listitem"
                  class="space-showcase-thumb ${index === 0 ? 'active' : ''}"
                  data-photo-index="${index}"
                  data-photo-src="${htmlEscape(photo)}"
                  ${index >= visibleMax ? 'hidden' : ''}
                  onclick="window.selectDetailPhotoByIndex(${index})"
                  aria-label="${htmlEscape(t('detail.thumb_of_aria', { index: index + 1, total }))}">
                  <img src="${htmlEscape(photo)}" alt="" loading="lazy" />
                </button>
              `).join('')}
            </div>
            <button type="button" class="space-showcase-thumb-next" id="space-showcase-thumb-next"
              onclick="window.stepDetailPhoto(1)" aria-label="${htmlEscape(t('detail.next_photo_aria'))}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }

  window.selectDetailPhotoByIndex = function(index) {
    const items = state._activeDetailLightboxItems || [];
    if (!items.length) return;
    const total = items.length;
    const idx = ((Number(index) || 0) % total + total) % total;
    state._activeDetailPhotoIndex = idx;

    const image = document.getElementById('space-detail-main-image');
    if (image && items[idx] && items[idx].src) {
      image.src = items[idx].src;
    }

    const visibleMax = 5;
    let start = Number(state._activeDetailThumbStart || 0);
    if (total > visibleMax) {
      if (idx < start) start = idx;
      else if (idx >= start + visibleMax) start = idx - visibleMax + 1;
      start = Math.max(0, Math.min(start, total - visibleMax));
    } else {
      start = 0;
    }
    state._activeDetailThumbStart = start;

    document.querySelectorAll('#space-showcase-thumbs-grid .space-showcase-thumb').forEach((btn) => {
      const btnIdx = Number(btn.dataset.photoIndex);
      btn.classList.toggle('active', btnIdx === idx);
      if (total > visibleMax) {
        btn.hidden = btnIdx < start || btnIdx >= start + visibleMax;
      }
    });
  };

  window.stepDetailPhoto = function(delta) {
    const current = Number(state._activeDetailPhotoIndex || 0);
    window.selectDetailPhotoByIndex(current + Number(delta || 1));
  };

  function renderAreaSocialDetail(space) {
    const ivaPct = db.getSettings().iva_alicuota || 16;
    const activeTab = state.booking.areaSocialTab === 'events' ? 'events' : 'coworking';
    const photos = getSpacePhotos(space);
    const maxCap = space.capacidad_max || space.cap_maxima || 25;
    const heroPhoto = GALLERY_ENHANCED_PHOTOS.ch02ComunidadSocial || photos[0] || 'assets/img/espacios/area-social/img-4241.jpg';
    const socialDisplayName = trSpace(space || 'Área Social', 'area-social');

    const specs = [
      {
        label: t('social.spec_cap_label'),
        value: t('social.spec_cap_val', { max: maxCap }),
        icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>'
      },
      {
        label: t('social.spec_tables_label'),
        value: trAmenity(space.capacidad_mesa || space.cap_mesa || '~10 mesas'),
        icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><line x1="3" y1="10" x2="21" y2="10"></line><line x1="10" y1="10" x2="10" y2="19"></line></svg>'
      },
      {
        label: t('social.spec_chairs_label'),
        value: trAmenity(space.capacidad_sillas || space.cap_sillas || '28 sillas y 6 muebles'),
        icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4"></path><path d="M3 12a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4H3v-4z"></path><path d="M5 16v4"></path><path d="M19 16v4"></path></svg>'
      },
      {
        label: t('social.spec_booth_label'),
        value: t('social.spec_booth_val'),
        icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>'
      }
    ];

    return `
      ${renderStitchSpaceHero(t('social.hero_title'), heroPhoto)}

      <section class="space-showcase-section">
        <div class="container">
          <div class="space-showcase-grid">
            <div class="space-showcase-media-col">
              ${renderStitchSpaceShowcaseGallery(photos, socialDisplayName, {
                capacity: t('social.spec_cap_val', { max: maxCap }),
                category: trCat('Área Social')
              })}
            </div>
            <div class="space-showcase-copy-col">
              <span class="space-showcase-eyebrow">${htmlEscape(t('social.eyebrow'))}</span>
              <h2 class="space-showcase-heading">${htmlEscape(t('social.heading'))}</h2>
              <p class="space-showcase-lead">
                ${htmlEscape(t('social.lead', { max: maxCap }))}
              </p>
              <div class="space-specs-2x2" aria-label="${htmlEscape(t('social.specs_aria'))}">
                ${specs.map(spec => `
                  <div class="space-spec-cell">
                    <span class="space-spec-icon">${spec.icon}</span>
                    <div class="space-spec-text">
                      <span class="space-spec-label">${htmlEscape(spec.label)}</span>
                      <strong class="space-spec-value">${htmlEscape(spec.value)}</strong>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="space-modes-section">
        <div class="container">
          <header class="space-modes-header">
            <span class="space-showcase-eyebrow">${htmlEscape(t('social.modes_eyebrow'))}</span>
            <h2 class="space-modes-title">${htmlEscape(t('social.modes_title', { name: socialDisplayName }))}</h2>
          </header>

          <div class="space-segmented-toggle" role="tablist" aria-label="${htmlEscape(t('social.toggle_aria'))}">
            <button type="button" role="tab" aria-selected="${activeTab === 'coworking'}"
              data-area-social-tab="coworking"
              class="space-segmented-btn ${activeTab === 'coworking' ? 'active' : ''}"
              onclick="window.setAreaSocialTab('coworking')">
              ${htmlEscape(t('social.tab_coworking'))}
            </button>
            <button type="button" role="tab" aria-selected="${activeTab === 'events'}"
              data-area-social-tab="events"
              class="space-segmented-btn ${activeTab === 'events' ? 'active' : ''}"
              onclick="window.setAreaSocialTab('events')">
              ${htmlEscape(t('social.tab_events'))}
            </button>
          </div>

          <div id="area-social-mode-panel">
            ${renderAreaSocialModePanelHtml(space, activeTab)}
          </div>

          <p class="space-iva-footnote">${htmlEscape(t('detail.iva_footnote', { iva: ivaPct }))}</p>
        </div>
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
    if (minCap === maxCap) {
      return maxCap === 1 ? t('offices.cap_one') : t('offices.cap_single', { n: maxCap });
    }
    return t('offices.cap_range', { min: minCap, max: maxCap });
  }

  function getOfficeDynamicDescription(unit) {
    return trUnitDesc(unit);
  }

  function getDetailBackLabel() {
    if (state.detailReturnView === 'gallery') return t('detail.back_gallery');
    if (state.detailReturnView === 'home-plans') return t('detail.back_plans');
    return t('detail.back_spaces');
  }

  window.setOfficeCatalogFilter = function(filter) {
    const prevFilter = ['all', 'exclusive', 'flexible'].includes(state.officeCatalogFilter)
      ? state.officeCatalogFilter
      : 'all';
    const nextFilter = ['all', 'exclusive', 'flexible'].includes(filter) ? filter : 'all';
    state.officeCatalogFilter = nextFilter;
    state.officeCatalogPage = 0;
    if (state.currentView === 'space-detail' && state.spaceDetailType === 'office-catalog') {
      const tabsEl = document.querySelector('#view-space-detail .office-catalog-tabs');
      const gridEl = document.getElementById('office-catalog-grid');
      if (tabsEl && gridEl) {
        let activeBtn = null;
        tabsEl.querySelectorAll('.office-catalog-tab').forEach(btn => {
          const on = btn.dataset.officeFilter === nextFilter;
          btn.classList.toggle('active', on);
          btn.setAttribute('aria-selected', String(on));
          if (on) activeBtn = btn;
        });
        if (activeBtn) syncFilterIndicator(tabsEl, activeBtn, false);
        if (nextFilter !== prevFilter) {
          gridEl.innerHTML = renderOfficeCatalogCardsHtml(nextFilter);
          applyFilterStagger(gridEl, '.office-boutique-card');
        }
        return;
      }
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

  window.setOfficeCardPhoto = function(unitId, index) {
    const unit = db.getPhysicalUnit(unitId);
    if (!unit) return;
    const photos = getOfficePhotoSet(unit);
    if (!photos.length) return;
    const safeIdx = ((Number(index) || 0) % photos.length + photos.length) % photos.length;
    if (!state._officeCardSlides) state._officeCardSlides = {};
    state._officeCardSlides[unitId] = safeIdx;

    const card = document.querySelector(`.office-boutique-card[data-unit-id="${unitId}"]`);
    if (!card) return;
    const img = card.querySelector('.office-card-img');
    if (img) img.src = photos[safeIdx];
    card.querySelectorAll('.office-card-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === safeIdx);
      dot.setAttribute('aria-current', i === safeIdx ? 'true' : 'false');
    });
  };

  window.stepOfficeCardPhoto = function(unitId, delta) {
    const current = (state._officeCardSlides && Number(state._officeCardSlides[unitId])) || 0;
    window.setOfficeCardPhoto(unitId, current + Number(delta || 1));
  };

  window.openOfficeCardLightbox = function(unitId) {
    const unit = db.getPhysicalUnit(unitId);
    if (!unit) return;
    const photos = getOfficePhotoSet(unit);
    if (!photos.length) return;
    const currentIdx = (state._officeCardSlides && Number(state._officeCardSlides[unitId])) || 0;
    const capLabel = formatOfficeCapacityRange(unit);
    const unitName = trSpace(unit);
    const items = photos.map((src, i) => ({
      src,
      title: photos.length > 1 ? `${unitName} · ${t('gallery.photo_num', { num: i + 1 })}` : unitName,
      spaceName: unitName,
      description: t('offices.lbx_desc', { cap: capLabel, price: Number(unit.monthly_price || 550).toLocaleString('en-US') }),
      capacity: capLabel,
      category: trCat('Oficinas Privadas'),
      hideCta: true
    }));
    state.lightbox = {
      open: true,
      items,
      index: Math.max(0, Math.min(currentIdx, items.length - 1))
    };
    renderLightboxModal();
  };

  window.closeOfficeModalityModal = function() {
    const existing = document.getElementById('mh-office-modality-modal');
    if (existing) existing.remove();
    state._openOfficeModalityUnitId = null;
  };

  window.selectOfficeModalModality = function(unitId, modality) {
    window.closeOfficeModalityModal();
    window.startBookingOffice(unitId, modality, 'office-catalog');
  };

  window.openOfficeModalityModal = function(unitId) {
    const unit = db.getPhysicalUnit(unitId);
    if (!unit) return;
    window.closeOfficeModalityModal();
    state._openOfficeModalityUnitId = unit.id;

    const deskPlan = db.getPlan('escritorio-fijo-oficina-privada');
    const team4Plan = db.getPlan('equipo-metrohub-4');
    const ivaPct = db.getSettings().iva_alicuota || 16;
    const deskPrice = deskPlan && deskPlan.precio != null ? Number(deskPlan.precio) : 200;
    const team4Price = team4Plan && team4Plan.precio != null ? Number(team4Plan.precio) : 780;
    const unitPrice = Number(unit.monthly_price || 850);
    const totalDesks = Number(unit.total_desks || 4);
    const maxCap = Math.max(Number(unit.capacidad_max || unit.capacidad_min || totalDesks), 1);
    const coverPhoto = getOfficePhotoSet(unit)[0] || '';
    const unitName = trSpace(unit);

    const modalities = [
      {
        key: 'fixed_desk',
        tag: t('offices.mod_desk_tag', { desks: totalDesks }),
        title: t('offices.mod_desk_title'),
        price: `$${deskPrice.toLocaleString('en-US')}`,
        suffix: t('offices.mod_desk_suffix'),
        desc: t('offices.mod_desk_desc'),
        bullets: [
          t('offices.mod_desk_b1'),
          t('offices.mod_desk_b2'),
          t('offices.mod_desk_b3')
        ],
        cta: t('offices.mod_desk_cta')
      },
      {
        key: 'team_4',
        tag: t('offices.mod_team_tag', { desks: totalDesks }),
        title: t('offices.mod_team_title'),
        price: `$${team4Price.toLocaleString('en-US')}`,
        suffix: t('offices.mod_team_suffix'),
        desc: t('offices.mod_team_desc', { desks: totalDesks }),
        bullets: [
          t('offices.mod_team_b1', { desks: totalDesks }),
          t('offices.mod_team_b2'),
          t('offices.mod_team_b3')
        ],
        cta: t('offices.mod_team_cta')
      },
      {
        key: 'full',
        tag: t('offices.mod_full_tag'),
        title: t('offices.mod_full_title'),
        price: `$${unitPrice.toLocaleString('en-US')}`,
        suffix: t('offices.mod_team_suffix'),
        desc: t('offices.mod_full_desc'),
        bullets: [
          t('offices.mod_full_b1'),
          t('offices.mod_full_b2'),
          t('offices.mod_full_b3')
        ],
        cta: t('offices.mod_full_cta')
      }
    ];

    document.body.insertAdjacentHTML('beforeend', `
      <div class="office-modality-backdrop" id="mh-office-modality-modal" role="dialog" aria-modal="true"
        aria-labelledby="office-modality-modal-title"
        onclick="if(event.target===this) window.closeOfficeModalityModal()">
        <div class="office-modality-dialog">
          <div class="office-modality-header">
            <div class="office-modality-title-wrap">
              ${coverPhoto ? `<img src="${htmlEscape(coverPhoto)}" alt="${htmlEscape(unitName)}" class="office-modality-thumb" />` : ''}
              <div>
                <span class="office-modality-eyebrow">${htmlEscape(t('offices.modal_eyebrow', { max: maxCap }))}</span>
                <h2 id="office-modality-modal-title" class="office-modality-title">${htmlEscape(t('offices.modal_title', { name: unitName }))}</h2>
              </div>
            </div>
            <button type="button" class="office-modality-close" onclick="window.closeOfficeModalityModal()" aria-label="${htmlEscape(t('offices.modal_close_aria'))}">×</button>
          </div>
          <div class="office-modality-grid">
            ${modalities.map(mod => `
              <article class="office-modality-card" role="button" tabindex="0"
                onclick="window.selectOfficeModalModality('${htmlEscape(unit.id)}', '${mod.key}')"
                onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.selectOfficeModalModality('${htmlEscape(unit.id)}', '${mod.key}');}">
                <div class="office-modality-card-top">
                  <span class="office-modality-tag">${htmlEscape(mod.tag)}</span>
                  <h3 class="office-modality-name">${htmlEscape(mod.title)}</h3>
                  <p class="office-modality-price"><strong>${htmlEscape(mod.price)}</strong> <span>${htmlEscape(mod.suffix)}</span></p>
                  <p class="office-modality-desc">${htmlEscape(mod.desc)}</p>
                  <ul class="office-modality-bullets">
                    ${mod.bullets.map(b => `<li>${getIcon('check', 14)}<span>${htmlEscape(b)}</span></li>`).join('')}
                  </ul>
                </div>
                <span class="office-modality-cta">${htmlEscape(mod.cta)}</span>
              </article>
            `).join('')}
          </div>
          <p class="office-modality-footnote">
            ${htmlEscape(t('offices.modal_footnote', { iva: ivaPct }))}
          </p>
        </div>
      </div>
    `);
  };

  function getOfficeBoutiqueBullets(unit, isMixed, deskPrice, team4Price) {
    const unitPrice = Number(unit.monthly_price || 550);
    const totalDesks = Number(unit.total_desks || 4);
    const capLabel = formatOfficeCapacityRange(unit);
    const maxCap = Math.max(Number(unit.capacidad_max || unit.capacidad_min || 1), 1);

    if (isMixed) {
      return [
        t('offices.b_mixed_1', { max: maxCap, desks: totalDesks }),
        t('offices.b_mixed_2', { desk: deskPrice.toLocaleString('en-US'), team: team4Price.toLocaleString('en-US'), full: unitPrice.toLocaleString('en-US') }),
        t('offices.b_mixed_3')
      ];
    }

    const specificKeyByUnit = {
      'oficina-privada-1': 'offices.b_excl_hk',
      'oficina-4': 'offices.b_excl_4',
      'oficina-privada-2': 'offices.b_excl_5',
      'oficina-1': 'offices.b_excl_1_main'
    };

    return [
      t('offices.b_excl_1', { cap: capLabel }),
      t(specificKeyByUnit[unit.id] || 'offices.b_excl_default'),
      t('offices.b_excl_3')
    ];
  }

  function renderOfficeCatalogCardsHtml(filter = state.officeCatalogFilter || 'all') {
    const rawUnits = getOfficialOfficeUnits(true);
    const pending = state.pendingPlanContext;
    const isMixedPlanFilter = Boolean(pending && (pending.planId === 'escritorio-fijo-oficina-privada' || pending.planId === 'equipo-metrohub-4'));
    const isFlexibleUnit = (u) => Boolean(u && (u.supports_fixed_desk || u.supports_team_4_plan));

    const orderedUnits = [...rawUnits].sort((a, b) => {
      const ac = isFlexibleUnit(a);
      const bc = isFlexibleUnit(b);
      return ac === bc ? 0 : (ac ? -1 : 1);
    });

    const activeFilter = ['all', 'exclusive', 'flexible'].includes(filter) ? filter : 'all';
    const units = orderedUnits.filter(unit => {
      const flexible = isFlexibleUnit(unit);
      if (activeFilter === 'exclusive') return !flexible;
      if (activeFilter === 'flexible') return flexible;
      return true;
    });

    const deskPlan = db.getPlan('escritorio-fijo-oficina-privada');
    const team4Plan = db.getPlan('equipo-metrohub-4');
    const deskPrice = deskPlan && deskPlan.precio != null ? Number(deskPlan.precio) : 200;
    const team4Price = team4Plan && team4Plan.precio != null ? Number(team4Plan.precio) : 780;

    return units.map((unit) => {
      const unitPrice = Number(unit.monthly_price || 550);
      const isMixed = isFlexibleUnit(unit);
      const photos = getOfficePhotoSet(unit);
      const activeSlide = (state._officeCardSlides && Number(state._officeCardSlides[unit.id])) || 0;
      const safeSlide = Math.max(0, Math.min(activeSlide, Math.max(photos.length - 1, 0)));
      const currentPhoto = photos[safeSlide] || '';
      const hasCarousel = photos.length > 1;
      const capLabel = formatOfficeCapacityRange(unit);
      const totalDesks = Number(unit.total_desks || 4);
      const unitName = trSpace(unit);
      const priceBadge = isMixed
        ? t('offices.price_from_month', { price: deskPrice.toLocaleString('en-US') })
        : t('offices.price_month', { price: unitPrice.toLocaleString('en-US') });
      const microLabel = isMixed
        ? t('offices.micro_mixed', { desks: totalDesks })
        : t('offices.micro_exclusive', { cap: capLabel.toUpperCase() });
      const bullets = getOfficeBoutiqueBullets(unit, isMixed, deskPrice, team4Price);
      const isOtherOffice = isMixedPlanFilter && !isMixed;

      const footerActionHtml = isMixed
        ? `<button type="button" class="office-card-action-btn" onclick="window.openOfficeModalityModal('${htmlEscape(unit.id)}')">
             <span>${htmlEscape(t('offices.cta_choose_mod'))}</span><span class="office-card-action-arrow" aria-hidden="true">→</span>
           </button>`
        : `<button type="button" class="office-card-action-btn" onclick="window.startBookingOffice('${htmlEscape(unit.id)}', 'full', 'office-catalog')">
             <span>${htmlEscape(t('offices.cta_book'))}</span><span class="office-card-action-arrow" aria-hidden="true">→</span>
           </button>`;

      return `
        <article class="office-boutique-card ${isOtherOffice ? 'is-muted' : ''}" data-unit-id="${htmlEscape(unit.id)}">
          <div class="office-card-media" onclick="window.openOfficeCardLightbox('${htmlEscape(unit.id)}')" role="button" tabindex="0"
            aria-label="${htmlEscape(t('home.rooms.zoom_aria', { title: unitName }))}"
            onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.openOfficeCardLightbox('${htmlEscape(unit.id)}');}">
            ${currentPhoto ? `<img src="${htmlEscape(currentPhoto)}" alt="${htmlEscape(unitName)}" class="office-card-img" loading="lazy" />` : ''}
            <span class="office-card-price-badge">${htmlEscape(priceBadge)}</span>
            ${hasCarousel ? `
              <button type="button" class="office-card-arrow prev"
                onclick="event.stopPropagation(); window.stepOfficeCardPhoto('${htmlEscape(unit.id)}', -1)"
                aria-label="${htmlEscape(t('offices.prev_photo_aria', { name: unitName }))}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
              </button>
              <button type="button" class="office-card-arrow next"
                onclick="event.stopPropagation(); window.stepOfficeCardPhoto('${htmlEscape(unit.id)}', 1)"
                aria-label="${htmlEscape(t('offices.next_photo_aria', { name: unitName }))}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </button>
              <div class="office-card-dots" role="tablist" aria-label="${htmlEscape(t('offices.dots_aria', { name: unitName }))}">
                ${photos.map((_, idx) => `
                  <button type="button" class="office-card-dot ${idx === safeSlide ? 'active' : ''}"
                    aria-label="${htmlEscape(t('detail.thumb_aria', { index: idx + 1 }))}" aria-current="${idx === safeSlide ? 'true' : 'false'}"
                    onclick="event.stopPropagation(); window.setOfficeCardPhoto('${htmlEscape(unit.id)}', ${idx})"></button>
                `).join('')}
              </div>
            ` : ''}
          </div>
          <div class="office-card-body">
            <div class="office-card-head">
              <span class="office-card-micro">${htmlEscape(microLabel)}</span>
              <h2 class="office-card-name">${htmlEscape(unitName)}</h2>
            </div>
            <ul class="office-card-bullets">
              ${bullets.map(b => `<li>${htmlEscape(b)}</li>`).join('')}
            </ul>
            <div class="office-card-footer">
              ${footerActionHtml}
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderOfficeCatalog() {
    const pending = state.pendingPlanContext;
    const isMixedPlanFilter = Boolean(pending && (pending.planId === 'escritorio-fijo-oficina-privada' || pending.planId === 'equipo-metrohub-4'));

    const activeFilter = ['all', 'exclusive', 'flexible'].includes(state.officeCatalogFilter)
      ? state.officeCatalogFilter
      : 'all';

    const ivaPct = db.getSettings().iva_alicuota || 16;
    const heroPhoto = GALLERY_ENHANCED_PHOTOS.ch03OficinaEjecutiva || 'assets/img/espacios/oficina-5/img-4228.jpg';

    const includedItems = [
      { label: t('offices.inc_access'), icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>' },
      { label: t('offices.inc_bio'), icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11a2 2 0 0 1 2 2c0 2.5-.5 5-1.5 7"/><path d="M8.5 19.5A12 12 0 0 0 10 13a2 2 0 0 1 2-2"/><path d="M6 15a6 6 0 0 1 12 0c0 1.8-.3 3.6-.8 5.2"/><path d="M4.5 11.5a8 8 0 0 1 15 0"/><path d="M7.5 6.8a10 10 0 0 1 9 0"/></svg>' },
      { label: t('offices.inc_prints'), icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="6 9 6 3 18 3 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/></svg>' },
      { label: t('offices.inc_hours'), icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' },
      { label: t('offices.inc_branding'), icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.4 4.8 5.3.8-3.85 3.75.9 5.3L12 15.15 7.25 17.65l.9-5.3L4.3 8.6l5.3-.8L12 3z"/></svg>' }
    ];

    const includedStripHtml = `
      <div class="space-hero-included-strip" aria-label="${htmlEscape(t('offices.included_aria'))}">
        <span class="space-hero-included-label">${htmlEscape(t('offices.included_label'))}</span>
        <div class="space-hero-included-list">
          ${includedItems.map(item => `
            <span class="space-hero-included-item">${item.icon}<span>${htmlEscape(item.label)}</span></span>
          `).join('')}
        </div>
      </div>
    `;

    const pendingPlanObj = pending && pending.planId ? db.getPlan(pending.planId) : null;
    const pendingDisplayName = pendingPlanObj ? trPlan(pendingPlanObj) : (pending ? trPlan(pending.planName, pending.planId) : '');
    const planContextBannerHtml = pending && (isMixedPlanFilter || pending.planId === 'oficinas-privadas') ? `
      <div class="office-plan-context-note" role="status">
        <strong>${htmlEscape(t('offices.plan_selected', { name: pendingDisplayName }))}</strong>
        <span>${htmlEscape(isMixedPlanFilter ? t('offices.plan_hint_mixed') : t('offices.plan_hint_full'))}</span>
      </div>
    ` : '';

    return `
      ${renderStitchSpaceHero(t('offices.hero_title'), heroPhoto, includedStripHtml)}

      <div class="office-catalog-filter-bar">
        <div class="container">
          <div class="office-catalog-tabs" role="tablist" aria-label="${htmlEscape(t('offices.tabs_aria'))}">
            <button type="button" role="tab" aria-selected="${activeFilter === 'all'}"
              data-office-filter="all"
              class="office-catalog-tab ${activeFilter === 'all' ? 'active' : ''}"
              onclick="window.setOfficeCatalogFilter('all')">${htmlEscape(t('offices.tab_all'))}</button>
            <button type="button" role="tab" aria-selected="${activeFilter === 'flexible'}"
              data-office-filter="flexible"
              class="office-catalog-tab ${activeFilter === 'flexible' ? 'active' : ''}"
              onclick="window.setOfficeCatalogFilter('flexible')">${htmlEscape(t('offices.tab_flexible'))}</button>
            <button type="button" role="tab" aria-selected="${activeFilter === 'exclusive'}"
              data-office-filter="exclusive"
              class="office-catalog-tab ${activeFilter === 'exclusive' ? 'active' : ''}"
              onclick="window.setOfficeCatalogFilter('exclusive')">${htmlEscape(t('offices.tab_exclusive'))}</button>
          </div>
        </div>
      </div>

      <section class="office-catalog-section">
        <div class="container">
          ${planContextBannerHtml}
          <div class="office-catalog-grid-3x2" id="office-catalog-grid">
            ${renderOfficeCatalogCardsHtml(activeFilter)}
          </div>
          <footer id="oficinas-deposito" class="office-catalog-footnote">
            <p>${htmlEscape(t('detail.deposit_footnote', { iva: ivaPct }))}</p>
            <a href="#" class="office-catalog-terms-cta" onclick="window.openTermsModal(); return false;">${htmlEscape(t('detail.view_terms_full'))}</a>
          </footer>
        </div>
      </section>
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
    const deskPlan = db.getPlan('escritorio-fijo-oficina-privada');
    const team4Plan = db.getPlan('equipo-metrohub-4');
    const ivaPct = db.getSettings().iva_alicuota || 16;
    const capLabel = formatOfficeCapacityRange(unit);
    const descText = getOfficeDynamicDescription(unit);
    const unitPrice = Number(unit.monthly_price || 550);
    const isMixed = Boolean(unit.supports_fixed_desk && unit.supports_team_4_plan);
    const totalDesks = Number(unit.total_desks || 4);
    const unitName = trSpace(unit);

    if (!isMixed) {
      const included = [
        t('office_detail.inc_1'),
        t('office_detail.inc_2'),
        t('office_detail.inc_3'),
        t('office_detail.inc_4'),
        t('office_detail.inc_5'),
        t('office_detail.inc_6')
      ];
      return `
        <div class="detail-view-header">
          <button type="button" class="btn btn-outline btn-sm" onclick="window.openSpaceDetail('office-catalog', null, { preservePlanContext: true })">${htmlEscape(t('detail.back_offices'))}</button>
        </div>
        <div class="space-detail-layout">
          ${renderSpaceGallery(getOfficePhotoSet(unit), unitName, { capacity: capLabel, category: trCat('Oficinas Privadas') })}
          <div class="space-detail-copy">
            <span class="section-tag">${htmlEscape(t('office_detail.excl_tag'))}</span>
            <h1 class="space-detail-title">${htmlEscape(unitName)}</h1>
            <p class="space-detail-description">${htmlEscape(descText)}</p>
            <div class="space-detail-spec-grid">
              <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('users', 20)}</span><span>${htmlEscape(t('office_detail.spec_cap'))}</span><strong>${htmlEscape(capLabel)}</strong></div>
              <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('table', 20)}</span><span>${htmlEscape(t('office_detail.spec_mod'))}</span><strong>${htmlEscape(t('office_detail.spec_mod_full'))}</strong></div>
              <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('chair', 20)}</span><span>${htmlEscape(t('office_detail.spec_rate'))}</span><strong>${htmlEscape(t('office_detail.spec_rate_val', { price: unitPrice.toLocaleString('en-US') }))}</strong></div>
            </div>
            <div class="space-detail-section">
              <h2>${htmlEscape(t('office_detail.benefits_title'))}</h2>
              <div class="space-detail-amenities">${included.map(item => `<span>${getIcon('check', 16)} ${htmlEscape(item)}</span>`).join('')}</div>
              <p class="space-detail-rate-note">${htmlEscape(t('detail.iva_short_note', { iva: ivaPct }))}</p>
              ${renderDepositDetailNoteHtml()}
            </div>
            <button type="button" class="btn btn-primary btn-lg space-detail-cta" onclick="window.startBookingOffice('${htmlEscape(unit.id)}', 'full')">${htmlEscape(t('office_detail.cta'))}</button>
          </div>
        </div>
      `;
    }

    const deskPrice = deskPlan && deskPlan.precio != null ? Number(deskPlan.precio) : 200;
    const team4Price = team4Plan && team4Plan.precio != null ? Number(team4Plan.precio) : 780;

    const options = [
      {
        key: 'fixed_desk',
        tag: t('offices.mod_desk_tag', { desks: totalDesks }),
        title: t('offices.mod_desk_title_long'),
        priceAmount: `$${deskPrice}`,
        priceSuffix: t('offices.mod_desk_suffix_iva'),
        note: t('offices.mod_desk_note'),
        benefits: [
          t('offices.inc_access'),
          t('office_detail.inc_2'),
          t('office_detail.inc_prints_30'),
          t('office_detail.inc_hours_8'),
          t('offices.inc_bio')
        ],
        ctaLabel: t('offices.mod_desk_cta_short')
      },
      {
        key: 'team_4',
        tag: t('offices.mod_team_tag', { desks: 4 }),
        title: t('offices.mod_team_title_long'),
        priceAmount: `$${team4Price}`,
        priceSuffix: t('offices.mod_team_suffix_iva'),
        note: t('offices.mod_team_note', { desks: totalDesks }),
        benefits: [
          t('office_detail.inc_all_desks', { desks: totalDesks }),
          t('office_detail.inc_4p_ls'),
          t('office_detail.inc_hours_7'),
          trAmenity('Branding de la marca'),
          t('office_detail.inc_priority'),
          t('office_detail.inc_wifi_bio')
        ],
        ctaLabel: t('offices.mod_team_cta_short')
      },
      {
        key: 'full',
        tag: t('offices.mod_full_tag'),
        title: t('offices.mod_full_title'),
        priceAmount: `$${unitPrice.toLocaleString('en-US')}`,
        priceSuffix: t('offices.mod_team_suffix_iva'),
        note: t('offices.mod_full_note'),
        benefits: [
          t('office_detail.inc_exclusive'),
          t('offices.inc_access'),
          t('office_detail.inc_3'),
          t('office_detail.inc_hours_10'),
          t('office_detail.inc_6'),
          t('office_detail.inc_wifi_bio')
        ],
        ctaLabel: t('offices.mod_full_cta_short')
      }
    ];

    return `
      <div class="detail-view-header">
        <button type="button" class="btn btn-outline btn-sm" onclick="window.openSpaceDetail('office-catalog')">${htmlEscape(t('detail.back_offices'))}</button>
      </div>
      <div class="space-detail-layout">
        ${renderSpaceGallery(getOfficePhotoSet(unit), unitName, { capacity: capLabel, category: trCat('Oficinas Privadas') })}
        <div class="space-detail-copy">
          <span class="section-tag">${htmlEscape(t('office_detail.mixed_tag', { desks: totalDesks }))}</span>
          <h1 class="space-detail-title">${htmlEscape(unitName)}</h1>
          <p class="space-detail-description">${htmlEscape(descText)}</p>
          <div class="space-detail-spec-grid">
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('users', 20)}</span><span>${htmlEscape(t('office_detail.spec_cap'))}</span><strong>${htmlEscape(capLabel)}</strong></div>
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('table', 20)}</span><span>${htmlEscape(t('office_detail.spec_desks'))}</span><strong>${htmlEscape(t('office_detail.spec_desks_val', { desks: totalDesks }))}</strong></div>
            <div class="space-detail-spec"><span class="space-detail-spec-icon">${getIcon('chair', 20)}</span><span>${htmlEscape(t('office_detail.spec_from'))}</span><strong>${htmlEscape(t('office_detail.spec_from_val', { price: deskPrice }))}</strong></div>
          </div>
          <p class="space-detail-rate-note">${htmlEscape(t('detail.iva_short_note', { iva: ivaPct }))}</p>
        </div>
      </div>

      <section class="office-mixed-options-section">
        <header class="section-header" style="text-align:left; margin-bottom:1.25rem;">
          <span class="section-tag">${htmlEscape(t('office_detail.mixed_sec_tag', { name: unitName.toUpperCase() }))}</span>
          <h2 class="section-title" style="font-size:1.35rem;">${htmlEscape(t('office_detail.mixed_sec_title', { name: unitName }))}</h2>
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
                    ${isChosenOpt ? `<span class="plan-chosen-badge">${htmlEscape(t('social.chosen_plan'))}</span>` : ''}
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
    const ivaPct = db.getSettings().iva_alicuota || 16;
    const photos = sharedZone ? getSpacePhotos(sharedZone) : (OFFICIAL_UNIT_PHOTOS['escritorios-fijos'] || []);
    const totalDesks = getSharedZoneTotalDesks();
    const deskPrice = deskPlan && deskPlan.precio != null ? Number(deskPlan.precio) : 180;
    const team6Price = team6Plan && team6Plan.precio != null ? Number(team6Plan.precio) : 850;
    const heroPhoto = photos[0] || 'assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg';
    const invValue = totalDesks === 1 ? t('desks.spec_inv_one') : t('desks.spec_inv_many', { count: totalDesks });

    const specs = [
      {
        label: t('desks.spec_inv_label'),
        value: invValue,
        icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><line x1="3" y1="10" x2="21" y2="10"></line><line x1="10" y1="10" x2="10" y2="19"></line></svg>'
      },
      {
        label: t('desks.spec_fmt_label'),
        value: t('desks.spec_fmt_val'),
        icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="12" rx="2"></rect><line x1="8" y1="20" x2="16" y2="20"></line><line x1="12" y1="16" x2="12" y2="20"></line></svg>'
      },
      {
        label: t('desks.spec_cap_label'),
        value: t('desks.spec_cap_val', { total: totalDesks }),
        icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>'
      },
      {
        label: t('desks.spec_acc_label'),
        value: t('desks.spec_acc_val'),
        icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 11a2 2 0 0 1 2 2c0 2.5-.5 5-1.5 7"/><path d="M8.5 19.5A12 12 0 0 0 10 13a2 2 0 0 1 2-2"/><path d="M6 15a6 6 0 0 1 12 0c0 1.8-.3 3.6-.8 5.2"/><path d="M4.5 11.5a8 8 0 0 1 15 0"/><path d="M7.5 6.8a10 10 0 0 1 9 0"/></svg>'
      }
    ];

    const isSingleChosen = Boolean(state.pendingPlanContext && state.pendingPlanContext.planId === 'espacio-compartido-fijo');
    const isTeamChosen = Boolean(state.pendingPlanContext && state.pendingPlanContext.planId === 'equipo-metrohub-6');

    return `
      ${renderStitchSpaceHero(t('desks.hero_title'), heroPhoto)}

      <section class="space-showcase-section">
        <div class="container">
          <div class="space-showcase-grid">
            <div class="space-showcase-media-col">
              ${renderStitchSpaceShowcaseGallery(photos, t('home.spaces.card_desks'), {
                capacity: invValue,
                category: trCat('Zona Compartida')
              })}
            </div>
            <div class="space-showcase-copy-col">
              <span class="space-showcase-eyebrow">${htmlEscape(t('desks.eyebrow'))}</span>
              <h2 class="space-showcase-heading">${htmlEscape(t('desks.heading'))}</h2>
              <p class="space-showcase-lead">
                ${htmlEscape(t('desks.lead', { total: totalDesks }))}
              </p>
              <div class="space-specs-2x2" aria-label="${htmlEscape(t('desks.specs_aria'))}">
                ${specs.map(spec => `
                  <div class="space-spec-cell">
                    <span class="space-spec-icon">${spec.icon}</span>
                    <div class="space-spec-text">
                      <span class="space-spec-label">${htmlEscape(spec.label)}</span>
                      <strong class="space-spec-value">${htmlEscape(spec.value)}</strong>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="space-modes-section">
        <div class="container">
          <header class="space-modes-header">
            <span class="space-showcase-eyebrow">${htmlEscape(t('desks.modes_eyebrow'))}</span>
            <h2 class="space-modes-title">${htmlEscape(t('desks.modes_title'))}</h2>
            <p class="space-modes-subtitle">${htmlEscape(t('desks.modes_sub', { total: totalDesks }))}</p>
          </header>

          <div class="space-plan-cards-2">
            <article class="space-plan-card" role="link" tabindex="0"
              onclick="window.startBookingPlan('espacio-compartido-fijo', 'fixed-desks')"
              onkeydown="window.handleCatalogCardKeydown(event)">
              <div class="space-plan-card-top">
                <div class="space-plan-card-badges">
                  <span class="space-plan-tag">${htmlEscape(t('desks.card1_tag', { total: totalDesks }))}</span>
                  ${isSingleChosen ? `<span class="space-plan-chosen-pill">${htmlEscape(t('social.chosen_plan'))}</span>` : ''}
                </div>
                <h3 class="space-plan-card-name">${htmlEscape(t('desks.card1_name'))}</h3>
                <p class="space-plan-card-price">
                  <strong>$${deskPrice.toLocaleString('en-US')}</strong>
                  <span>${htmlEscape(t('desks.card1_suffix'))}</span>
                </p>
                <ul class="space-plan-card-list">
                  <li>${getIcon('check', 15)}<span>${htmlEscape(t('desks.card1_b1'))}</span></li>
                  <li>${getIcon('check', 15)}<span>${htmlEscape(t('desks.card1_b2'))}</span></li>
                  <li>${getIcon('check', 15)}<span>${htmlEscape(t('desks.card1_b3'))}</span></li>
                  <li>${getIcon('check', 15)}<span>${htmlEscape(t('desks.card1_b4', { total: totalDesks }))}</span></li>
                </ul>
              </div>
              <div class="space-plan-card-footer">
                <span class="space-plan-card-cta">${htmlEscape(t('desks.card1_cta'))} <span aria-hidden="true">→</span></span>
              </div>
            </article>

            <article class="space-plan-card" role="link" tabindex="0"
              onclick="window.startBookingPlan('equipo-metrohub-6', 'fixed-desks')"
              onkeydown="window.handleCatalogCardKeydown(event)">
              <div class="space-plan-card-top">
                <div class="space-plan-card-badges">
                  <span class="space-plan-tag">${htmlEscape(t('desks.card2_tag', { total: totalDesks }))}</span>
                  ${isTeamChosen ? `<span class="space-plan-chosen-pill">${htmlEscape(t('social.chosen_plan'))}</span>` : ''}
                </div>
                <h3 class="space-plan-card-name">${htmlEscape(t('desks.card2_name'))}</h3>
                <p class="space-plan-card-price">
                  <strong>$${team6Price.toLocaleString('en-US')}</strong>
                  <span>${htmlEscape(t('desks.card2_suffix'))}</span>
                </p>
                <ul class="space-plan-card-list">
                  <li>${getIcon('check', 15)}<span>${htmlEscape(t('desks.card2_b1', { total: totalDesks }))}</span></li>
                  <li>${getIcon('check', 15)}<span>${htmlEscape(t('desks.card2_b2', { total: totalDesks }))}</span></li>
                  <li>${getIcon('check', 15)}<span>${htmlEscape(t('desks.card2_b3'))}</span></li>
                  <li>${getIcon('check', 15)}<span>${htmlEscape(t('desks.card2_b4'))}</span></li>
                </ul>
              </div>
              <div class="space-plan-card-footer">
                <span class="space-plan-card-cta">${htmlEscape(t('desks.card2_cta'))} <span aria-hidden="true">→</span></span>
              </div>
            </article>
          </div>

          <footer class="office-catalog-footnote">
            <p>${htmlEscape(t('detail.deposit_footnote', { iva: ivaPct }))}</p>
            <a href="#" class="office-catalog-terms-cta" onclick="window.openTermsModal(); return false;">${htmlEscape(t('detail.view_terms_full'))}</a>
          </footer>
        </div>
      </section>
    `;
  }

  function renderSpaceDetailView() {
    const container = document.getElementById('space-detail-content');
    if (!container) return;
    window.closeOfficeModalityModal();
    if (state.spaceDetailType === 'office-catalog') {
      container.innerHTML = renderOfficeCatalog();
    } else if (state.spaceDetailType === 'fixed-desks') {
      container.innerHTML = renderFixedDesksDetail();
    } else if (state.spaceDetailType === 'office-detail') {
      const unit = db.getPhysicalUnit(state.selectedOfficeUnitId);
      container.innerHTML = unit ? renderOfficeDetail(unit) : renderOfficeCatalog();
    } else {
      const space = db.getSpace(state.selectedDetailSpaceId);
      if (space && space.id === 'area-social') {
        container.innerHTML = renderAreaSocialDetail(space);
      } else {
        container.innerHTML = space
          ? `<div class="detail-view-header"><button type="button" class="btn btn-outline btn-sm" onclick="window.openSpaceDetail('spaces')">${htmlEscape(getDetailBackLabel())}</button></div>${renderRoomDetail(space)}`
          : `<div class="detail-view-header"><button class="btn btn-outline" onclick="window.openSpaceDetail('spaces')">${htmlEscape(getDetailBackLabel())}</button><p>${htmlEscape(t('detail.not_found'))}</p></div>`;
      }
    }
    initSlidingFilterBars(container, true);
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

  window.startBookingOffice = function(unitId, modality = 'full', source = 'office-detail') {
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
    state.returnTo = source === 'office-catalog'
      ? { type: 'space-detail', detailType: 'office-catalog', spaceId: null, officeId: null }
      : { type: 'space-detail', detailType: 'office-detail', spaceId: null, officeId: unit.id };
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
    const fromWord = isEn() ? 'from' : 'desde';
    const format = (rule, label) => {
      if (!rule || rule.requiere_asesor || rule.tarifa_1h == null) return `${label}: ${t('room.confirm_advisor')}`;
      const standard = `$${Number(rule.tarifa_1h).toFixed(0)}/h (1h)`;
      const threshold = rule.horas_umbral && rule.tarifa_desde_umbral != null
        ? `, $${Number(rule.tarifa_desde_umbral).toFixed(0)}/h (${fromWord} ${rule.horas_umbral}h)`
        : '';
      const flat = rule.tarifa_plana ? ` · ${t('room.flat_rate', { price: Number(rule.tarifa_plana).toFixed(0) })}` : '';
      return `${label}: ${standard}${threshold}${flat}`;
    };
    return {
      weekday: format(rules.find(rule => rule.space_id === spaceId && rule.tipo_dia === 'lun_vie'), t('hours.weekdays_short')),
      saturday: format(rules.find(rule => rule.space_id === spaceId && rule.tipo_dia === 'sabado'), t('hours.saturdays'))
    };
  }

  function getPlanCardScope(plan) {
    const line1 = [plan.espacio, plan.frecuencia].filter(Boolean).map(trPlanBenefit).join(' · ') || trPlanDesc(plan);
    const line2 = [plan.horas_sala, ...(plan.beneficios || []).slice(0, 2)].filter(Boolean).map(trPlanBenefit).join(' · ');
    return [line1, line2];
  }

  function getPlanShortScopeTag(plan) {
    const tags = {
      daypass: trCat('Área Social'),
      'freelancer-flex': trCat('Área Social'),
      'freelancer-pro': trCat('Área Social'),
      'espacio-compartido-fijo': trCat('Zona Compartida'),
      'escritorio-fijo-oficina-privada': trCat('Oficinas Privadas'),
      'oficinas-privadas': trCat('Oficinas Privadas'),
      'equipo-metrohub-4': isEn() ? 'Team Plan · 4 ppl' : 'Plan Equipo · 4 pers.',
      'equipo-metrohub-6': isEn() ? 'Team Plan · 6 ppl' : 'Plan Equipo · 6 pers.',
      'equipo-metrohub-6-8': isEn() ? 'Team Plan' : 'Plan Equipo'
    };
    return tags[plan.id] || (plan.tipo === 'por_dia' ? trCat('Área Social') : t('booking.q.monthly_membership'));
  }

  window.stepPlansCarousel = function(delta) {
    stepInfiniteCarousel('plans', delta);
  };

  window.goToPlansCarouselPage = function(pageIndex) {
    goToInfiniteCarouselPage('plans', pageIndex);
  };

  function renderPlansCatalog(filter = state.homePlanFilter || 'all', animate = false) {
    const container = document.getElementById('plans-cards-grid');
    if (!container) return;

    state.homePlanFilter = filter;
    const plans = getPlansForFilter(filter);

    container.innerHTML = plans.map(plan => {
      const isRecommended = plan.id === 'espacio-compartido-fijo';
      const isNew = plan.id === 'escritorio-fijo-oficina-privada';
      const hasDesdePrefix = plan.id === 'oficinas-privadas' || plan.precio_prefijo === 'Desde';
      const periodLabel = plan.tipo === 'por_dia' ? t('home.plans.period_day') : t('home.plans.period_month');
      const priceHtml = plan.precio == null
        ? t('home.plans.consult_advisor')
        : `${hasDesdePrefix ? t('home.plans.from_prefix') : ''}$${Number(plan.precio).toFixed(0)} / ${periodLabel}`;
      const benefits = (plan.beneficios || plan.benefits || []).slice(0, 5);
      const badgeLabel = isRecommended ? t('home.plans.badge_popular') : (isNew ? t('home.plans.badge_new') : '');

      return `
        <article class="plan-card landing-plan-card"
          data-plan-card
          data-plan-id="${htmlEscape(plan.id)}"
          role="link"
          tabindex="0"
          onclick="window.openPlanVisualPreview('${htmlEscape(plan.id)}')"
          onkeydown="window.handleCatalogCardKeydown(event)">
          <div class="plan-card-main">
            <header class="plan-card-header">
              ${badgeLabel ? `<span class="plan-inline-badge">${htmlEscape(badgeLabel)}</span>` : ''}
              <h3 class="plan-name">${htmlEscape(trPlan(plan))}</h3>
              <p class="plan-price-block">${htmlEscape(priceHtml)}</p>
            </header>
            <ul class="plan-benefits-list">
              ${benefits.map(benefit => `<li>${getIcon('check', 16)}<span>${htmlEscape(trAmenity(benefit))}</span></li>`).join('')}
            </ul>
          </div>
          <footer class="plan-card-footer-clean">
            <button type="button" class="plan-card-pill-btn" tabindex="-1">
              ${htmlEscape(t('home.plans.cta'))}
            </button>
          </footer>
        </article>
      `;
    }).join('');

    if (animate) {
      applyFilterStagger(container, '.landing-plan-card');
    } else {
      const tabsBar = document.querySelector('#section-plans .plan-profile-tabs');
      if (tabsBar) initSlidingFilterBars(tabsBar, true);
    }
  }

  window.contactPlan = function(planId) {
    const plan = db.getPlan(planId);
    if (!plan) throw new Error(`No se encontró el plan ${planId}.`);
    const message = t('home.plans.wa_inquiry', { plan: trPlan(plan) });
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
    state.booking.dismissedDayPassSuggestionTier = null;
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

  window.startBookingAreaSocialEvent = function(source = 'space-detail') {
    const initDate = getInitialDate();
    state.returnTo = source === 'home-rooms'
      ? { type: 'home-rooms', detailType: null, spaceId: 'area-social', officeId: null }
      : { type: 'space-detail', detailType: 'space', spaceId: 'area-social', officeId: null };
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

  window.startBookingRoom = function(spaceId, source = 'space-detail') {
    if (spaceId === 'area-social') {
      window.startBookingAreaSocialEvent(source);
      return;
    }
    const initDate = getInitialDate();
    state.returnTo = source === 'home-rooms'
      ? { type: 'home-rooms', detailType: null, spaceId, officeId: null }
      : { type: 'space-detail', detailType: 'space', spaceId, officeId: null };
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
    if (ret.type === 'space-detail') return t('booking.back_to_detail');
    if (ret.type === 'home-plans') return t('booking.back_to_plans');
    if (ret.type === 'home-rooms') return t('booking.back_to_rooms');
    return t('booking.back_to_spaces');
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
    if (ret.type === 'home-rooms') {
      navigateTo('home', 'section-editorial-rooms');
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

  function getBookingHeroPhoto() {
    const b = state.booking;
    if (b.selectedPlanId) {
      const plan = db.getPlan(b.selectedPlanId);
      if (b.selectedUnitId) {
        const unit = db.getPhysicalUnit(b.selectedUnitId);
        const unitPhotos = unit ? getOfficePhotoSet(unit) : [];
        if (unitPhotos.length) return unitPhotos[0];
      }
      if (plan && (plan.id === 'espacio-compartido-fijo' || plan.id === 'equipo-metrohub-6')) {
        const shared = db.getSpace('espacio-compartido');
        const p = shared ? getSpacePhotos(shared) : (OFFICIAL_UNIT_PHOTOS['escritorios-fijos'] || []);
        if (p.length) return p[0];
      }
      if (plan && (plan.id === 'daypass' || plan.id === 'freelancer-flex' || plan.id === 'freelancer-pro')) {
        return GALLERY_ENHANCED_PHOTOS.ch02ComunidadSocial || 'assets/img/espacios/area-social/img-4241.jpg';
      }
      return GALLERY_ENHANCED_PHOTOS.ch03OficinaEjecutiva || 'assets/img/espacios/oficina-5/img-4228.jpg';
    }
    if (b.selectedSpaceId) {
      const sp = db.getSpace(b.selectedSpaceId);
      const spPhotos = sp ? getSpacePhotos(sp) : [];
      if (spPhotos.length) return spPhotos[0];
    }
    return GALLERY_ENHANCED_PHOTOS.ch04SalaBeijing || 'assets/img/espacios/sala-beijing/sala-beijing-2.jpg';
  }

  function ensureBookingHeroBanner() {
    const viewBooking = document.getElementById('view-booking');
    if (!viewBooking) return;
    let hero = document.getElementById('booking-hero-banner');
    if (!hero) {
      viewBooking.insertAdjacentHTML('afterbegin', `
        <header class="booking-hero-banner" id="booking-hero-banner">
          <img id="booking-hero-bg" class="booking-hero-bg" src="" alt="" aria-hidden="true" />
          <div class="booking-hero-scrim" aria-hidden="true"></div>
          <div class="booking-hero-inner booking-container">
            <div class="booking-hero-head" id="booking-hero-head">
              <h1 class="booking-hero-title" data-i18n="booking.hero_title">${htmlEscape(t('booking.hero_title'))}</h1>
            </div>
          </div>
        </header>
      `);
      hero = document.getElementById('booking-hero-banner');
    }
    const heroHead = document.getElementById('booking-hero-head');
    const backBtn = document.getElementById('btn-booking-header-back');
    if (heroHead && backBtn && backBtn.parentElement !== heroHead) {
      backBtn.className = 'booking-hero-back';
      backBtn.removeAttribute('style');
      heroHead.insertBefore(backBtn, heroHead.firstChild);
    }
    const bgImg = document.getElementById('booking-hero-bg');
    if (bgImg) {
      const nextSrc = getBookingHeroPhoto();
      if (bgImg.getAttribute('src') !== nextSrc) {
        bgImg.src = nextSrc;
      }
    }
  }

  function renderStepperHeader() {
    ensureBookingHeroBanner();
    const step = state.booking.currentStep;
    const displayStep = Math.max(1, Math.min(4, step - 1));
    const checkSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';

    const stepperList = document.querySelector('#view-booking .stepper-list');
    if (stepperList) {
      stepperList.dataset.activeStep = String(displayStep);
    }

    document.querySelectorAll('#view-booking .stepper-item').forEach((item, index) => {
      const idx = index + 1;
      const isCompleted = idx < displayStep || (displayStep === 4 && idx === 4);
      const isActive = idx === displayStep;
      item.classList.remove('active', 'completed');
      if (isActive) item.classList.add('active');
      if (isCompleted && !isActive) item.classList.add('completed');
      if (displayStep === 4 && idx === 4) item.classList.add('completed');

      const circle = item.querySelector('.stepper-circle');
      if (circle) {
        circle.innerHTML = isCompleted ? checkSvg : String(idx);
      }
    });

    const stepTitles = [t('booking.step_1'), t('booking.step_2'), t('booking.step_3'), t('booking.step_4')];
    const heroTitleEl = document.querySelector('#booking-hero-head .booking-hero-title');
    if (heroTitleEl) heroTitleEl.textContent = t('booking.hero_title');
    const mobileStepNum = document.getElementById('stepper-mobile-step-num');
    const mobileStepTitle = document.getElementById('stepper-mobile-step-title');
    const mobileProgress = document.getElementById('stepper-mobile-progress-fill');
    if (mobileStepNum) mobileStepNum.textContent = t('booking.mobile_step_num', { current: displayStep });
    if (mobileStepTitle) mobileStepTitle.textContent = stepTitles[displayStep - 1];
    if (mobileProgress) mobileProgress.style.width = `${(displayStep / 4) * 100}%`;

    const backBtn = document.getElementById('btn-booking-header-back');
    if (backBtn) {
      if (step <= 2) backBtn.textContent = window.getBackFromAvailabilityLabel();
      else if (step === 3) backBtn.textContent = t('booking.back_to_avail');
      else if (step === 4) backBtn.textContent = t('booking.back_to_quote');
      else backBtn.textContent = t('booking.back_to_home');
    }

    const changeSpaceBtn = document.getElementById('btn-booking-change-space');
    if (changeSpaceBtn) {
      changeSpaceBtn.style.display = 'none';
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
      return t('booking.s1.from_hour', { price: Number(minMetro).toFixed(0) });
    }
    const rules = db.getPricingRules().filter(r => r.space_id === space.id);
    const weekday = rules.find(r => r.tipo_dia === 'lun_vie');
    if (!weekday || weekday.requiere_asesor || weekday.tarifa_1h == null) return t('booking.s1.custom_quote');
    const minRate = weekday.tarifa_desde_umbral != null ? weekday.tarifa_desde_umbral : weekday.tarifa_1h;
    return t('booking.s1.from_hour', { price: Number(minRate).toFixed(0) });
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
          <strong>${htmlEscape(t('booking.s1.credit_title', { avail: creditAvailable, total: credit.hours_total }))}</strong><br>
          <span>${htmlEscape(t('booking.s1.credit_sub'))}</span>
        </div>
        <button type="button" class="btn btn-outline btn-sm" onclick="window.cancelCreditBookingMode()">${htmlEscape(t('booking.s1.credit_cancel'))}</button>
      </div>
    ` : '';

    const visibleSpaces = credit
      ? allSpaces.filter(s => OFFICIAL_SPACE_IDS.includes(s.id) && (credit.eligible_space_ids || []).includes(s.id))
      : allSpaces.filter(s => OFFICIAL_SPACE_IDS.includes(s.id));

    const spaceCardsHtml = visibleSpaces.map(s => {
      const isSelected = !state.booking.selectedPlanId && s.id === state.booking.selectedSpaceId;
      const capText = formatSpaceCapacity(s);
      const equipText = formatEquipmentLine(s);
      const anchorPrice = credit ? t('booking.s1.with_wallet') : getSpaceAnchorPrice(s);
      const sName = trSpace(s);
      const displayTitle = s.id === 'area-social' ? `${sName} ${t('booking.s1.hourly_events_suffix')}` : sName;

      return `
        <div class="picker-card ${isSelected ? 'is-selected' : ''}" role="radio" aria-checked="${isSelected}" tabindex="0"
          onclick="window.selectRoomStep1('${htmlEscape(s.id)}')" onkeydown="window.handleCatalogCardKeydown(event)">
          <div class="picker-card-header-row">
            <h3 class="picker-card-title">${htmlEscape(displayTitle)}</h3>
            <span class="selection-radio" aria-hidden="true"></span>
          </div>
          ${capText ? `<div class="picker-card-cap-row">${capText}</div>` : ''}
          <p class="picker-card-desc-clamp">${htmlEscape(trSpaceDesc(s))}</p>
          <div class="picker-card-equip-line">${htmlEscape(equipText)}</div>
          <div class="picker-card-footer">
            <span class="picker-card-anchor-price">${htmlEscape(anchorPrice)}</span>
            <span class="picker-card-anchor-note">${htmlEscape(t('booking.s1.plus_vat'))}</span>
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
          <h3 class="picker-card-title">${htmlEscape(trPlan(dayPassPlan))}</h3>
          <span class="selection-radio" aria-hidden="true"></span>
        </div>
        <div class="picker-card-cap-row">${htmlEscape(t('booking.s1.daypass_cap'))}</div>
        <p class="picker-card-desc-clamp">${htmlEscape(t('booking.s1.daypass_desc'))}</p>
        <div class="picker-card-equip-line">${htmlEscape(t('booking.s1.daypass_equip'))}</div>
        <div class="picker-card-footer">
          <span class="picker-card-anchor-price">${htmlEscape(t('booking.s1.per_day', { price: Number(dayPassPlan.precio).toFixed(0) }))}</span>
          <span class="picker-card-anchor-note">${htmlEscape(t('booking.s1.plus_vat'))}</span>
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
            <h3 class="picker-card-title">${htmlEscape(trPlan(plan))}</h3>
            ${isRecommended ? `<span class="plan-inline-badge">${htmlEscape(t('home.plans.badge_recommended'))}</span>` : ''}
            <span class="selection-radio" aria-hidden="true"></span>
          </div>
          <div class="picker-card-cap-row">${htmlEscape(trAmenity(plan.frecuencia))}</div>
          <p class="picker-card-desc-clamp">${htmlEscape(scope[0])}</p>
          <div class="picker-card-equip-line">${htmlEscape(trAmenity(plan.horas_sala))}</div>
          <div class="picker-card-footer">
            <span class="picker-card-anchor-price">${htmlEscape(t('booking.s1.per_month', { price: Number(plan.precio).toFixed(0) }))}</span>
            <span class="picker-card-anchor-note">${htmlEscape(t('booking.s1.plus_vat'))}</span>
          </div>
        </div>
      `;
    }).join('');

    const hasSelection = Boolean(state.booking.selectedSpaceId || state.booking.selectedPlanId);

    container.innerHTML = `
      <div class="booking-main-card">
        <div class="brand-bar-left" style="margin-bottom: 1.25rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; text-transform: uppercase;">
            ${htmlEscape(t('booking.s1.title'))}
          </h2>
          <p style="font-size: 0.875rem; color: var(--color-neutral-muted);">
            ${htmlEscape(t('booking.s1.subtitle'))}
          </p>
        </div>

        ${creditBanner}

        <div class="booking-modality-section" style="margin-top: 0;">
          <div class="booking-modality-header">
            <h3 class="booking-modality-title">${htmlEscape(credit ? t('booking.s1.mod_a_credit') : t('booking.s1.mod_a_regular'))}</h3>
            <span class="booking-modality-sub">${htmlEscape(credit ? t('booking.s1.mod_a_sub_credit') : t('booking.s1.mod_a_sub_regular'))}</span>
          </div>
          <div class="plan-picker-grid" role="radiogroup" aria-label="${htmlEscape(t('booking.s1.mod_a_regular'))}">
            ${dayPassCardHtml}
            ${spaceCardsHtml}
          </div>
        </div>

        ${!credit ? `
          <div class="booking-modality-section">
            <div class="booking-modality-header">
              <h3 class="booking-modality-title">${htmlEscape(t('booking.s1.mod_b_title'))}</h3>
              <span class="booking-modality-sub">${htmlEscape(t('booking.s1.mod_b_sub'))}</span>
            </div>
            <div class="plan-picker-grid" role="radiogroup" aria-label="${htmlEscape(t('booking.s1.mod_b_title'))}">
              ${monthlyCardsHtml}
            </div>
          </div>
        ` : ''}

        <div style="margin-top: 2rem; display: flex; justify-content: flex-end;">
          <button class="btn btn-primary btn-lg" onclick="window.advanceStep()" ${hasSelection ? '' : 'disabled'}>
            ${hasSelection ? `${htmlEscape(t('booking.s1.continue'))} ${getIcon('arrow-right', 18)}` : htmlEscape(t('booking.s1.pick_prompt'))}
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
    state.booking.dismissedDayPassSuggestionTier = null;
    const sp = db.getSpace(spaceId);
    if (sp) {
      state.booking.peopleCount = Math.min(Math.max(state.booking.peopleCount || (spaceId === 'area-social' ? 15 : 2), 1), sp.capacidad_max || sp.cap_maxima);
    }
    renderBookingFlow();
  };

  const DAYPASS_RECO_TIER_RANK = { flex: 1, pro_upgrade: 2, pro_savings: 3 };

  function evaluateDayPassRecommendation(dayPassDates, ivaAlicuotaOverride = null) {
    const dates = Array.isArray(dayPassDates) ? dayPassDates : [];
    if (!dates.length) return null;

    const dayPassPlan = db.getPlan('daypass');
    const flexPlan = db.getPlan('freelancer-flex');
    const proPlan = db.getPlan('freelancer-pro');
    const dayPassPrice = Number((dayPassPlan && dayPassPlan.precio != null) ? dayPassPlan.precio : 10);
    const flexPrice = Number((flexPlan && flexPlan.precio != null) ? flexPlan.precio : 100);
    const proPrice = Number((proPlan && proPlan.precio != null) ? proPlan.precio : 160);
    const ivaAlicuota = Number(ivaAlicuotaOverride != null ? ivaAlicuotaOverride : 16);
    const ivaRate = ivaAlicuota / 100;

    const flexTotalWithIva = Math.round(flexPrice * (1 + ivaRate) * 100) / 100;
    const proTotalWithIva = Math.round(proPrice * (1 + ivaRate) * 100) / 100;

    const countsByMonth = dates.reduce((groups, dateKey) => {
      const monthKey = String(dateKey || '').slice(0, 7);
      if (monthKey.length === 7) groups[monthKey] = (groups[monthKey] || 0) + 1;
      return groups;
    }, {});

    const qualifying = Object.entries(countsByMonth)
      .map(([monthKey, days]) => {
        const dayPassMonthTotal = Math.round(days * dayPassPrice * (1 + ivaRate) * 100) / 100;
        return { monthKey, days, dayPassMonthTotal };
      })
      .filter(entry => entry.dayPassMonthTotal > flexTotalWithIva)
      .sort((a, b) => (b.days - a.days) || a.monthKey.localeCompare(b.monthKey));

    if (!qualifying.length) return null;

    const best = qualifying[0];
    const monthLabel = formatMonthLabel(best.monthKey);
    let tier = 'flex';
    if (best.days >= 16 || best.dayPassMonthTotal >= proTotalWithIva) {
      tier = 'pro_savings';
    } else if (best.days >= 13) {
      tier = 'pro_upgrade';
    }

    const savingsVsFlex = Math.max(0, Math.round((best.dayPassMonthTotal - flexTotalWithIva) * 100) / 100);
    const diffToPro = Math.max(0, Math.round((proTotalWithIva - best.dayPassMonthTotal) * 100) / 100);
    const savingsVsPro = Math.max(0, Math.round((best.dayPassMonthTotal - proTotalWithIva) * 100) / 100);

    return {
      tier,
      tierRank: DAYPASS_RECO_TIER_RANK[tier] || 1,
      monthKey: best.monthKey,
      monthLabel,
      days: best.days,
      dayPassPrice,
      flexPrice,
      proPrice,
      ivaAlicuota,
      dayPassMonthTotal: best.dayPassMonthTotal,
      flexTotalWithIva,
      proTotalWithIva,
      savingsVsFlex,
      diffToPro,
      savingsVsPro
    };
  }

  function buildDayPassRecommendationHtml(reco) {
    if (!reco) return '';
    const dismissedRank = DAYPASS_RECO_TIER_RANK[state.booking.dismissedDayPassSuggestionTier] || 0;
    if (reco.tierRank <= dismissedRank) return '';

    if (reco.tier === 'flex') {
      return `
        <div class="plan-comparison-alert daypass-reco-alert" role="status" data-reco-tier="flex">
          <strong>${htmlEscape(t('booking.dp.reco_flex_title', { month: reco.monthLabel }))}</strong>
          <p>${htmlEscape(t('booking.dp.reco_flex_body', {
            days: reco.days,
            month: reco.monthLabel,
            dpTotal: reco.dayPassMonthTotal.toFixed(2),
            flexTotal: reco.flexTotalWithIva.toFixed(2),
            savings: reco.savingsVsFlex.toFixed(2)
          }))}</p>
          <div class="plan-comparison-actions">
            <button type="button" class="btn btn-primary" onclick="window.changeDayPassToPlan('freelancer-flex', '${reco.monthKey}')">${htmlEscape(t('booking.dp.reco_flex_cta', { price: reco.flexPrice }))}</button>
            <button type="button" class="btn btn-outline" onclick="window.dismissDayPassComparison('flex')">${htmlEscape(t('booking.dp.reco_keep_dp'))}</button>
          </div>
        </div>
      `;
    }

    if (reco.tier === 'pro_upgrade') {
      return `
        <div class="plan-comparison-alert daypass-reco-alert" role="status" data-reco-tier="pro_upgrade">
          <strong>${htmlEscape(t('booking.dp.reco_pro_up_title', { days: reco.days, month: reco.monthLabel }))}</strong>
          <p>${htmlEscape(t('booking.dp.reco_pro_up_body', {
            days: reco.days,
            month: reco.monthLabel,
            dpTotal: reco.dayPassMonthTotal.toFixed(2),
            diff: reco.diffToPro.toFixed(2),
            proTotal: reco.proTotalWithIva.toFixed(2),
            flexTotal: reco.flexTotalWithIva.toFixed(2)
          }))}</p>
          <div class="plan-comparison-actions">
            <button type="button" class="btn btn-primary" onclick="window.changeDayPassToPlan('freelancer-pro', '${reco.monthKey}')">${htmlEscape(t('booking.dp.reco_pro_cta', { price: reco.proPrice }))}</button>
            <button type="button" class="btn btn-outline" onclick="window.changeDayPassToPlan('freelancer-flex', '${reco.monthKey}')">${htmlEscape(t('booking.dp.reco_flex_12_cta'))}</button>
            <button type="button" class="daypass-reco-dismiss-link" onclick="window.dismissDayPassComparison('pro_upgrade')">${htmlEscape(t('booking.dp.reco_keep_dp'))}</button>
          </div>
        </div>
      `;
    }

    const savingsPhrase = reco.savingsVsPro > 0
      ? t('booking.dp.reco_pro_sav_phrase_pos', { savings: reco.savingsVsPro.toFixed(2) })
      : t('booking.dp.reco_pro_sav_phrase_eq', { days: reco.days });
    return `
      <div class="plan-comparison-alert daypass-reco-alert" role="status" data-reco-tier="pro_savings">
        <strong>${htmlEscape(t('booking.dp.reco_pro_sav_title', { month: reco.monthLabel }))}</strong>
        <p>${htmlEscape(t('booking.dp.reco_pro_sav_body', {
          days: reco.days,
          month: reco.monthLabel,
          dpTotal: reco.dayPassMonthTotal.toFixed(2),
          proTotal: reco.proTotalWithIva.toFixed(2),
          phrase: savingsPhrase
        }))}</p>
        <div class="plan-comparison-actions">
          <button type="button" class="btn btn-primary" onclick="window.changeDayPassToPlan('freelancer-pro', '${reco.monthKey}')">${htmlEscape(t('booking.dp.reco_pro_cta', { price: reco.proPrice }))}</button>
          <button type="button" class="btn btn-outline" onclick="window.dismissDayPassComparison('pro_savings')">${htmlEscape(t('booking.dp.reco_keep_dp'))}</button>
        </div>
      </div>
    `;
  }

  window.changeDayPassToPlan = function(targetPlanId, primaryMonthKey) {
    const targetPlan = db.getPlan(targetPlanId);
    if (!targetPlan) return;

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

    const currentMonth = monthKeyFromDate(getCaracasDate());
    const startMonth = primaryMonthKey || qualifyingMonths[0] || (currentDates[0] ? currentDates[0].slice(0, 7) : currentMonth);
    let endMonth = startMonth;
    // Incluir meses consecutivos que también superen 10 días (hasta 12 meses continuos)
    let probe = addMonthsToMonthKey(startMonth, 1);
    while (qualifyingMonths.includes(probe) && (monthDistance(startMonth, probe) + 1) <= MONTHLY_MAX_DURATION_MONTHS) {
      endMonth = probe;
      probe = addMonthsToMonthKey(probe, 1);
    }

    // Conservar los días sueltos de otros meses solo cuando el destino es Freelancer Flex
    const preservedExtraDates = targetPlan.id === 'freelancer-flex'
      ? currentDates.filter(d => {
          const mk = d.slice(0, 7);
          return mk < startMonth || mk > endMonth;
        })
      : [];

    state.booking.selectedPlanId = targetPlan.id;
    state.booking.selectedSpaceId = null;
    state.booking.selectedUnitId = null;
    state.booking.rentalType = 'month';
    state.booking.monthlyRangeStartMonth = startMonth;
    state.booking.monthlyRangeEndMonth = endMonth;
    state.booking.monthlyCalendarYear = Number(startMonth.slice(0, 4));
    state.booking.monthlyCalendarYearManual = true;
    state.booking.hasUserPickedStart = true;
    state.booking.monthlySelectionCleared = false;
    state.booking.insufficientGapMonthKey = null;
    state.booking.occupiedClickMonthKey = null;
    state.booking.extensionRejectNotice = null;
    state.booking.extensionRejectMeta = null;
    state.booking.durationMonths = monthDistance(startMonth, endMonth) + 1;
    const firstDateInStartMonth = currentDates.find(d => d.slice(0, 7) === startMonth);
    const validStartDays = getMonthlyStartDayOptions(startMonth);
    const preferredStartDay = firstDateInStartMonth ? Number(firstDateInStartMonth.slice(-2)) : (validStartDays[0] || 1);
    const chosenStartDay = validStartDays.includes(preferredStartDay) ? preferredStartDay : (validStartDays[0] || 1);
    state.booking.monthlyStartDay = chosenStartDay;
    state.booking.lockedStartDate = `${startMonth}-${String(chosenStartDay).padStart(2, '0')}`;
    initializeMonthlyRange(false);

    state.booking.dayPassDates = [];
    state.booking.dayPassComparisonDismissed = false;
    state.booking.dismissedDayPassSuggestionTier = null;
    state.booking.flexExtraDayPassDates = preservedExtraDates;
    state.booking.flexExtraDayPassEnabled = preservedExtraDates.length > 0;
    state.booking.flexExtraCalendarMonth = preservedExtraDates.length
      ? preservedExtraDates[0].slice(0, 7)
      : addMonthsToMonthKey(endMonth, 1);

    renderBookingFlow();
  };

  window.changeDayPassToFreelancerFlex = function(primaryMonthKey) {
    window.changeDayPassToPlan('freelancer-flex', primaryMonthKey);
  };

  window.dismissDayPassComparison = function(tier = null) {
    state.booking.dayPassComparisonDismissed = true;
    if (tier && DAYPASS_RECO_TIER_RANK[tier]) {
      state.booking.dismissedDayPassSuggestionTier = tier;
    } else {
      const activeReco = evaluateDayPassRecommendation(state.booking.dayPassDates);
      state.booking.dismissedDayPassSuggestionTier = activeReco ? activeReco.tier : 'flex';
    }
    const recoSlot = document.getElementById('daypass-recommendation-slot');
    if (recoSlot) {
      recoSlot.dataset.lastHtml = '';
      recoSlot.innerHTML = '';
      const sidebarRecoSlot = document.getElementById('daypass-sidebar-reco-slot');
      if (sidebarRecoSlot) sidebarRecoSlot.innerHTML = '';
      return;
    }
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
      state.booking.dismissedDayPassSuggestionTier = null;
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
    let capPills = `<span class="cap-badge-chip">${getIcon('users', 14)} ${htmlEscape(t('home.rooms.max_ppl', { max: maxCapacity }))}</span>`;
    if (tableCapacity) capPills += `<span class="cap-badge-chip">${getIcon('table', 13)} ${htmlEscape(t('room.spec_tables'))}: ${htmlEscape(trAmenity(tableCapacity))}</span>`;
    if (chairCapacity) capPills += `<span class="cap-badge-chip">${getIcon('chair', 13)} ${htmlEscape(t('room.spec_chairs'))}: ${htmlEscape(trAmenity(chairCapacity))}</span>`;

    const includesShort = (space.equipamiento || space.incluye || []).map(i => `<span>• ${htmlEscape(trAmenity(i))}</span>`).join(' ');

    const credit = state.booking.activeCredit;
    const creditAvailable = credit ? Math.max((credit.hours_total || 0) - (credit.hours_used || 0), 0) : 0;

    const spaceDisplayName = trSpace(space);
    const bannerTitle = space.id === 'area-social' ? t('booking.room.social_events', { name: spaceDisplayName }) : spaceDisplayName;

    const bannerHtml = `
      <div class="room-summary-banner booking-space-strip">
        <div class="booking-space-strip-left">
          <img src="${htmlEscape(getSpacePhotos(space)[0])}" alt="${htmlEscape(bannerTitle)}" class="room-summary-thumb" />
          <div class="room-summary-info">
            <div class="booking-space-strip-title-row">
              <h2 class="room-summary-title">${htmlEscape(bannerTitle)}</h2>
              <span class="room-summary-rate-pill">${htmlEscape(getRoomRatePillText(space.id))}</span>
            </div>
            <p class="booking-space-strip-meta">
              ${htmlEscape(t('booking.room.up_to_ppl', { max: maxCapacity }))} · ${htmlEscape(getBusinessHoursSummary())}
            </p>
          </div>
        </div>
        <button type="button" class="booking-change-space-link" onclick="window.openRoomSwitcherModal()">
          ${htmlEscape(t('booking.change_space'))}
        </button>
      </div>
    `;

    const roomCalendarHtml = renderRoomMonthlyCalendar(selectedDate);
    const hoursGridHtml = renderHourBlocks(space.id, selectedDate, currentDateHours);
    const selectionPanelHtml = renderSelectionSidebar(space, selectedDate);
    const activeDayHoursCount = currentDateHours.length;
    const hasAnySelectedHours = Object.values(state.booking.daysMap || {}).some(hours => hours && hours.length);
    const slotsCountLabel = activeDayHoursCount
      ? (activeDayHoursCount === 1 ? t('booking.room.1_hour_selected') : t('booking.room.n_hours_selected', { count: activeDayHoursCount }))
      : t('booking.room.1h_blocks');

    container.innerHTML = `
      <div class="booking-step-shell">
        ${credit ? `
          <div class="credit-booking-banner">
            <strong>${htmlEscape(t('booking.room.credit_banner', { avail: creditAvailable, total: credit.hours_total }))}</strong>
          </div>
        ` : ''}

        ${bannerHtml}

        <div class="availability-grid-layout">
          <div class="availability-main-col">
            ${space.id === 'gran-salon' ? renderMetropolisTierSelector('booking') : ''}
            ${roomCalendarHtml}

            <div class="booking-surface-card booking-slots-card">
              <div class="booking-slots-card-head">
                <div>
                  <h2 class="booking-card-heading">${htmlEscape(t('booking.room.pick_slots_title'))}</h2>
                  <p class="booking-card-sub">
                    ${htmlEscape(formatDateLong(selectedDate))} · ${htmlEscape(slotsCountLabel)}
                  </p>
                </div>
                <button type="button" class="booking-text-action" onclick="window.clearSelectedHours()" ${hasAnySelectedHours ? '' : 'disabled'}>
                  ${htmlEscape(t('booking.room.clear_all'))}
                </button>
              </div>
              ${hoursGridHtml}
            </div>
          </div>

          <aside class="selection-sidebar-panel" id="selection-sidebar-panel">
            ${selectionPanelHtml}
          </aside>
        </div>

        <div class="booking-bottom-back-row">
          <button type="button" class="booking-back-inline-link" onclick="window.goBackFromAvailability()">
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
        message.textContent = t('booking.room.avail_error', { err: translateAuthError(error) });
        errorContainer.appendChild(message);
      }
    });
  }

  // --- PASO 2 PARA DAY PASS Y MEMBRESÍAS MENSUALES ---
  function renderPlanStep2(container) {
    const plan = db.getPlan(state.booking.selectedPlanId);
    if (!plan) throw new Error('Selecciona un plan vigente antes de continuar.');
    if (plan.tipo === 'por_dia' && !db.isBusinessDayOpen(state.booking.selectedDate)) {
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
    const days = i18n ? i18n.getWeekdayLabels({ mondayFirst: false, long: true }) : ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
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
    if (state.booking.lastDeskFetchKey === fetchKey && state.booking.isFetchingDeskAvailability) return;
    const reqId = ++state.booking.deskFetchRequestId;
    state.booking.isFetchingDeskAvailability = true;
    state.booking.lastDeskFetchKey = fetchKey;
    db.loadDeskAvailability(targetType, targetId, startDate, endDate).then(() => {
      if (reqId !== state.booking.deskFetchRequestId) return;
      state.booking.isFetchingDeskAvailability = false;
      if (state.currentView !== 'booking' || state.booking.currentStep !== 2) return;
      if (targetType === 'office' && state.booking.selectedUnitId !== targetId) return;
      if (document.getElementById('monthly-calendar-grid')) {
        patchMonthlyStep2Dom();
      } else {
        renderBookingFlow();
      }
    }).catch(err => {
      if (reqId === state.booking.deskFetchRequestId) {
        state.booking.isFetchingDeskAvailability = false;
      }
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
        if (document.getElementById('monthly-calendar-grid')) {
          patchMonthlyStep2Dom();
        } else {
          renderBookingFlow();
        }
      }
    }).catch(err => {
      state.booking.isFetchingUnitRanges = false;
      console.warn('No se pudo cargar rangos de oficinas:', err);
    });
  }

  function normalizeEffectiveOccupiedEnd(startIso, endIso) {
    // Las reservas mensuales iniciadas el día 1 guardadas por db.computeMonthlyEndDate
    // terminan el día 1 del mes siguiente (ej. 01/03/2027 -> 01/04/2027 cubre marzo completo: 01/03..31/03).
    if (
      startIso && endIso &&
      startIso.endsWith('-01') &&
      endIso.endsWith('-01') &&
      endIso > startIso
    ) {
      return addDaysToIso(endIso, -1);
    }
    return endIso;
  }

  function mergeDisplayOccupiedRanges(ranges) {
    const list = (ranges || [])
      .filter(r => r && r.start && r.end)
      .map(r => ({
        start: r.start,
        end: normalizeEffectiveOccupiedEnd(r.start, r.end),
        rawEnd: r.rawEnd || r.end
      }))
      .sort((a, b) => a.start.localeCompare(b.start));
    if (!list.length) return [];
    const merged = [{ ...list[0] }];
    for (let i = 1; i < list.length; i++) {
      const cur = merged[merged.length - 1];
      const next = list[i];
      if (next.start <= addDaysToIso(cur.end, 1)) {
        if (next.end > cur.end) cur.end = next.end;
        if (next.rawEnd > cur.rawEnd) cur.rawEnd = next.rawEnd;
      } else {
        merged.push({ ...next });
      }
    }
    return merged;
  }

  function formatMergedRangesEs(ranges) {
    const merged = mergeDisplayOccupiedRanges(ranges);
    if (!merged.length) return '';
    const andConj = t('booking.er.and_conj');
    const parts = merged.map(r => t('booking.m.range_from_to', { start: formatIsoSlash(r.start), end: formatIsoSlash(r.rawEnd || r.end) }));
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return `${parts[0]}${andConj}${parts[1]}`;
    return `${parts.slice(0, -1).join(', ')}${andConj}${parts[parts.length - 1]}`;
  }

  function ensureOfficeRangeDesksLoaded(unitId, ranges) {
    if (!unitId || !Array.isArray(ranges) || !ranges.length || !db.isSupabaseConfigured()) return;
    const seen = new Set();
    ranges.forEach(r => {
      if (!r || !r.start || !r.end) return;
      const effEnd = normalizeEffectiveOccupiedEnd(r.start, r.end);
      const key = `${r.start}:${effEnd}`;
      if (seen.has(key)) return;
      seen.add(key);
      if (db.hasLoadedDeskAvailability('office', unitId, r.start, effEnd)) return;
      db.loadDeskAvailability('office', unitId, r.start, effEnd).then(() => {
        if (state.currentView === 'booking' && state.booking.currentStep === 2) {
          if (document.getElementById('monthly-calendar-grid')) {
            patchMonthlyStep2Dom();
          }
        }
      }).catch(() => {});
    });
  }

  function computeUnitAvailabilityEntry(unit, allUnitRanges, startDate, endDate, planId) {
    const lblFree = t('booking.m.status_available');
    const lblBusy = t('booking.m.status_occupied');
    const lblPartial = t('booking.m.status_partial');
    if (!unit) return { status: 'free', label: lblFree, isBusy: false, fullOfficeAvailable: true, overlaps: [], deskAvail: null, hasRealDesk: false };
    const isFixedDesk = planId === 'escritorio-fijo-oficina-privada';
    const totalD = Math.max(Number(unit.total_desks || 1), 1);
    const overlaps = getOverlappingUnitRanges((allUnitRanges && allUnitRanges[unit.id]) || [], startDate, endDate);

    if (isFixedDesk) {
      if (overlaps.length === 0) {
        const freeDesk = {
          target_type: 'office',
          target_id: unit.id,
          total_desks: totalD,
          occupied_desks: 0,
          available_desks: totalD,
          full_office_available: true
        };
        return { status: 'free', label: lblFree, isBusy: false, fullOfficeAvailable: true, overlaps, deskAvail: freeDesk, hasRealDesk: true };
      }

      // Calcular escritorios disponibles reales sobre los rangos solapados (sin falsos positivos de borde)
      const rangeAvails = [];
      let allRangesLoaded = true;
      overlaps.forEach(r => {
        const effEnd = normalizeEffectiveOccupiedEnd(r.start, r.end);
        if (db.hasLoadedDeskAvailability('office', unit.id, r.start, effEnd)) {
          rangeAvails.push(db.getCachedDeskAvailability('office', unit.id, r.start, effEnd));
        } else {
          allRangesLoaded = false;
        }
      });

      if (allRangesLoaded && rangeAvails.length > 0) {
        const minAvail = Math.min(...rangeAvails.map(a => Math.max(Number(a.available_desks || 0), 0)));
        const occD = Math.min(Math.max(totalD - minAvail, 0), totalD);
        const deskAvail = {
          target_type: 'office',
          target_id: unit.id,
          total_desks: totalD,
          occupied_desks: occD,
          available_desks: minAvail,
          full_office_available: occD === 0
        };
        if (minAvail <= 0) {
          return { status: 'busy', label: lblBusy, isBusy: true, fullOfficeAvailable: false, overlaps, deskAvail, hasRealDesk: true };
        }
        if (occD > 0) {
          return { status: 'partial', label: lblPartial, isBusy: false, fullOfficeAvailable: false, overlaps, deskAvail, hasRealDesk: true };
        }
        return { status: 'free', label: lblFree, isBusy: false, fullOfficeAvailable: true, overlaps, deskAvail, hasRealDesk: true };
      }

      const hasDirectDesk = db.hasLoadedDeskAvailability('office', unit.id, startDate, endDate);
      if (hasDirectDesk) {
        const deskAvail = db.getCachedDeskAvailability('office', unit.id, startDate, endDate);
        const availD = Number(deskAvail.available_desks || 0);
        const occD = Number(deskAvail.occupied_desks || 0);
        if (availD <= 0) {
          return { status: 'busy', label: lblBusy, isBusy: true, fullOfficeAvailable: false, overlaps, deskAvail, hasRealDesk: true };
        }
        if (occD > 0) {
          return { status: 'partial', label: lblPartial, isBusy: false, fullOfficeAvailable: false, overlaps, deskAvail, hasRealDesk: true };
        }
        return { status: 'free', label: lblFree, isBusy: false, fullOfficeAvailable: true, overlaps, deskAvail, hasRealDesk: true };
      }

      // Modo local sin Supabase: sumar escritorios desde reservas locales
      if (!db.isSupabaseConfigured()) {
        const localOcc = computeLocalOfficeOccupiedDesks(unit, startDate, endDate);
        const availD = Math.max(totalD - localOcc, 0);
        const deskAvail = {
          target_type: 'office',
          target_id: unit.id,
          total_desks: totalD,
          occupied_desks: localOcc,
          available_desks: availD,
          full_office_available: localOcc === 0
        };
        if (availD <= 0) return { status: 'busy', label: lblBusy, isBusy: true, fullOfficeAvailable: false, overlaps, deskAvail, hasRealDesk: true };
        if (localOcc > 0) return { status: 'partial', label: lblPartial, isBusy: false, fullOfficeAvailable: false, overlaps, deskAvail, hasRealDesk: true };
        return { status: 'free', label: lblFree, isBusy: false, fullOfficeAvailable: true, overlaps, deskAvail, hasRealDesk: true };
      }

      // Mientras llega el RPC por rango: conservador (0 libres) para jamás sombrear fechas ocupadas
      const conservativeDesk = {
        target_type: 'office',
        target_id: unit.id,
        total_desks: totalD,
        occupied_desks: totalD,
        available_desks: 0,
        full_office_available: false
      };
      return { status: 'busy', label: lblBusy, isBusy: true, fullOfficeAvailable: false, overlaps, deskAvail: conservativeDesk, hasRealDesk: false };
    }

    // Oficina completa o Plan Equipo 4p: única fuente de verdad (rangos reales 12m + RPC real si ya respondió, jamás fallback optimista)
    const hasRealDesk = overlaps.length > 0 && db.hasLoadedDeskAvailability('office', unit.id, startDate, endDate);
    const deskAvail = hasRealDesk ? db.getCachedDeskAvailability('office', unit.id, startDate, endDate) : null;
    const isBusy = overlaps.length > 0 || (hasRealDesk && deskAvail && !deskAvail.full_office_available);
    return {
      status: isBusy ? 'busy' : 'free',
      label: isBusy ? lblBusy : lblFree,
      isBusy,
      fullOfficeAvailable: !isBusy,
      overlaps,
      deskAvail,
      hasRealDesk
    };
  }

  function computeLocalOfficeOccupiedDesks(unit, startDate, endDate) {
    if (!unit) return 0;
    const totalD = Math.max(Number(unit.total_desks || 1), 1);
    let occ = 0;
    db.getReservations()
      .filter(r => r && r.unit_id === unit.id && ['pendiente', 'confirmada'].includes(r.estado || r.status))
      .forEach(r => {
        const s = String(r.start_date || r.fecha_inicio || '').slice(0, 10);
        const rawE = String(r.end_date || r.fecha_fin || '').slice(0, 10);
        if (!s || !rawE) return;
        const e = normalizeEffectiveOccupiedEnd(s, rawE);
        if (s <= endDate && e >= startDate) {
          const isFull = Boolean(r.full_office) || ['oficinas-privadas', 'equipo-4', 'equipo-metrohub-4'].includes(r.plan_id);
          occ += isFull ? totalD : Math.max(Number(r.desks_count || 1), 1);
        }
      });
    return Math.min(occ, totalD);
  }

  function buildUnitAvailabilityMap(eligibleOffices, allUnitRanges, startDate, endDate, planId) {
    const map = {};
    (eligibleOffices || []).forEach(u => {
      map[u.id] = computeUnitAvailabilityEntry(u, allUnitRanges, startDate, endDate, planId);
    });
    return map;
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
    return (unitRanges || []).filter(r => {
      if (!r || !r.start || !r.end) return false;
      const effEnd = normalizeEffectiveOccupiedEnd(r.start, r.end);
      return r.start <= endDate && effEnd >= startDate;
    });
  }

  const MONTHLY_CAL_NAMES_ES = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  const MONTHLY_CAL_SHORT_ES = [
    'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
    'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
  ];
  const MONTHLY_NAV_YEAR_HORIZON = 5;
  const MONTHLY_MAX_DURATION_MONTHS = 12;

  function getMonthlyYearBounds(todayIso = getCaracasDate()) {
    const currentMonth = monthKeyFromDate(todayIso);
    const minYear = Number(currentMonth.slice(0, 4));
    const maxYear = minYear + MONTHLY_NAV_YEAR_HORIZON;
    const maxMonth = `${maxYear}-12`;
    const windowFrom = `${currentMonth}-01`;
    const windowTo = `${maxYear + 1}-12-31`;
    return { currentMonth, minYear, maxYear, maxMonth, windowFrom, windowTo };
  }

  // =========================================================================
  // MOTOR CENTRALIZADO Y PURO DE DISPONIBILIDAD (CALENDARIO + AVISOS + CTAs)
  // =========================================================================
  const sharedZonePrefetchedYears = new Set();

  function normalizeSharedZoneDeskAvail(rawAvail) {
    const catalogTotal = Math.max(Number(getSharedZoneTotalDesks() || 6), 1);
    const rawTotal = rawAvail ? Number(rawAvail.total_desks || 0) : 0;
    const effectiveTotal = rawTotal > 0 ? rawTotal : catalogTotal;
    const occupied = rawAvail ? Math.max(Number(rawAvail.occupied_desks || 0), 0) : 0;
    const available = (rawTotal > 0 && rawAvail && rawAvail.available_desks != null)
      ? Math.max(Number(rawAvail.available_desks), 0)
      : Math.max(effectiveTotal - occupied, 0);
    return {
      target_type: 'shared_zone',
      target_id: 'espacio-compartido',
      total_desks: effectiveTotal,
      occupied_desks: Math.min(occupied, effectiveTotal),
      available_desks: Math.min(available, effectiveTotal),
      full_office_available: occupied === 0 && effectiveTotal > 0
    };
  }

  function ensureSharedZoneMonthDesksLoaded(activeYear, currentMonth, maxMonth) {
    if (!db.isSupabaseConfigured() || !activeYear) return;
    const yrKey = String(activeYear);
    if (sharedZonePrefetchedYears.has(yrKey)) return;
    const todayIso = getCaracasDate();
    const promises = [];
    for (let mNum = 1; mNum <= 12; mNum++) {
      const mk = `${activeYear}-${String(mNum).padStart(2, '0')}`;
      if (mk < currentMonth || mk > maxMonth) continue;
      const bounds = getMonthDateBounds(mk);
      const mStart = mk === currentMonth && todayIso > bounds.firstDay ? todayIso : bounds.firstDay;
      const mEnd = bounds.lastDay;
      if (!db.hasLoadedDeskAvailability('shared_zone', 'espacio-compartido', mStart, mEnd)) {
        promises.push(db.loadDeskAvailability('shared_zone', 'espacio-compartido', mStart, mEnd));
      }
    }
    sharedZonePrefetchedYears.add(yrKey);
    if (!promises.length) return;
    Promise.allSettled(promises).then(() => {
      if (
        state.currentView === 'booking' &&
        state.booking.currentStep === 2 &&
        ['espacio-compartido-fijo', 'equipo-metrohub-6'].includes(state.booking.selectedPlanId)
      ) {
        if (document.getElementById('monthly-calendar-grid')) {
          patchMonthlyStep2Dom();
        }
      }
    });
  }

  function buildActiveAvailabilityContext(plan, opts = {}) {
    const todayIso = getCaracasDate();
    const { currentMonth, minYear, maxYear, maxMonth, windowFrom, windowTo } = getMonthlyYearBounds(todayIso);
    const planId = plan ? plan.id : state.booking.selectedPlanId;

    const isSharedDeskIndividual = planId === 'espacio-compartido-fijo';
    const isSharedTeam6 = planId === 'equipo-metrohub-6';
    const isSharedZonePlan = isSharedDeskIndividual || isSharedTeam6;
    const isOfficeFixedDesk = planId === 'escritorio-fijo-oficina-privada';
    const isOfficeTeam4 = planId === 'equipo-metrohub-4';
    const isFullOfficePlan = planId === 'oficinas-privadas';
    const isOfficePlan = isOfficeFixedDesk || isOfficeTeam4 || isFullOfficePlan;

    const unitId = opts.unitId !== undefined ? opts.unitId : state.booking.selectedUnitId;
    const unit = (isOfficePlan && unitId) ? db.getPhysicalUnit(unitId) : null;
    const allUnitRanges = isOfficePlan ? db.getCachedUnitOccupiedRanges(windowFrom, windowTo) : {};
    const rawUnitRanges = (isOfficePlan && unit) ? (allUnitRanges[unit.id] || []) : [];
    const effectiveRanges = rawUnitRanges
      .filter(r => r && r.start && r.end)
      .map(r => ({
        start: r.start,
        end: normalizeEffectiveOccupiedEnd(r.start, r.end),
        rawEnd: r.end
      }))
      .sort((a, b) => a.start.localeCompare(b.start));

    const totalDesks = isOfficePlan && unit
      ? Math.max(Number(unit.total_desks || 1), 1)
      : (isSharedZonePlan ? Math.max(Number(getSharedZoneTotalDesks() || 6), 1) : 1);

    const requestedDesks = (isOfficeFixedDesk || isSharedDeskIndividual)
      ? Math.max(Number(opts.desksCount != null ? opts.desksCount : (state.booking.desksCount || 1)), 1)
      : (isSharedTeam6 ? Math.max(Number(opts.desksCount != null ? opts.desksCount : (state.booking.desksCount || 6)), 1) : totalDesks);

    const rangesLoaded = isOfficePlan ? db.hasLoadedUnitOccupiedRanges(windowFrom, windowTo) : true;
    const enforceOccupancy = Boolean((isOfficePlan && unit) || isSharedZonePlan);
    const selectedStartDate = opts.selectedStartDate || state.booking.selectedDate || null;
    const selectedEndDate = opts.selectedEndDate || (selectedStartDate && Number(state.booking.durationMonths) > 0
      ? computeMonthlyEffectiveEndDate(selectedStartDate, Number(state.booking.durationMonths) || 1)
      : null);

    return {
      todayIso, currentMonth, minYear, maxYear, maxMonth, windowFrom, windowTo, planId,
      isSharedDeskIndividual, isSharedTeam6, isSharedZonePlan,
      isOfficeFixedDesk, isOfficeTeam4, isFullOfficePlan, isOfficePlan,
      unit, unitId: unit ? unit.id : null, allUnitRanges, rawUnitRanges,
      effectiveRanges, totalDesks, requestedDesks, rangesLoaded, enforceOccupancy,
      selectedStartDate, selectedEndDate
    };
  }

  function freeDesksOnDate(dateStr, ctx) {
    if (!ctx || !dateStr) return 0;
    if (ctx.isFullOfficePlan || ctx.isOfficeTeam4) {
      const busy = ctx.effectiveRanges.some(r => dateStr >= r.start && dateStr <= r.end);
      return busy ? 0 : ctx.totalDesks;
    }
    if (ctx.isOfficeFixedDesk && ctx.unit) {
      const covering = ctx.effectiveRanges.filter(r => dateStr >= r.start && dateStr <= r.end);
      if (!covering.length) return ctx.totalDesks;
      // Evaluar disponibilidad de escritorios real sobre cada rango que cubre dateStr
      let minFree = ctx.totalDesks;
      let allLoaded = true;
      for (let i = 0; i < covering.length; i++) {
        const r = covering[i];
        if (db.hasLoadedDeskAvailability('office', ctx.unit.id, r.start, r.end)) {
          const d = db.getCachedDeskAvailability('office', ctx.unit.id, r.start, r.end);
          minFree = Math.min(minFree, Math.max(Number(d.available_desks || 0), 0));
        } else {
          allLoaded = false;
        }
      }
      if (allLoaded) return minFree;
      if (!db.isSupabaseConfigured()) {
        const occ = computeLocalOfficeOccupiedDesks(ctx.unit, dateStr, dateStr);
        return Math.max(ctx.totalDesks - occ, 0);
      }
      // Mientras responde get_desk_availability por rango, asumir ocupado (0 libres) para jamás sombrear fechas ocupadas
      return 0;
    }
    if (ctx.isSharedZonePlan) {
      if (!db.isSupabaseConfigured()) {
        let occ = 0;
        db.getReservations()
          .filter(r => r && ['pendiente', 'confirmada'].includes(r.estado || r.status) &&
            ['espacio-compartido', 'espacio-compartido-fijo', 'equipo-6', 'equipo-metrohub-6'].includes(r.plan_id))
          .forEach(r => {
            const s = String(r.start_date || r.fecha_inicio || '').slice(0, 10);
            const rawE = String(r.end_date || r.fecha_fin || '').slice(0, 10);
            if (!s || !rawE) return;
            const e = normalizeEffectiveOccupiedEnd(s, rawE);
            if (dateStr >= s && dateStr <= e) occ += Math.max(Number(r.desks_count || 1), 1);
          });
        return Math.max(ctx.totalDesks - occ, 0);
      }
      const mk = dateStr.slice(0, 7);
      const mBounds = getMonthDateBounds(mk);
      const mStart = mk === ctx.currentMonth && ctx.todayIso > mBounds.firstDay ? ctx.todayIso : mBounds.firstDay;
      if (db.hasLoadedDeskAvailability('shared_zone', 'espacio-compartido', mStart, mBounds.lastDay)) {
        return normalizeSharedZoneDeskAvail(
          db.getCachedDeskAvailability('shared_zone', 'espacio-compartido', mStart, mBounds.lastDay)
        ).available_desks;
      }
      if (
        ctx.selectedStartDate && ctx.selectedEndDate &&
        dateStr >= ctx.selectedStartDate && dateStr <= ctx.selectedEndDate &&
        db.hasLoadedDeskAvailability('shared_zone', 'espacio-compartido', ctx.selectedStartDate, ctx.selectedEndDate)
      ) {
        return normalizeSharedZoneDeskAvail(
          db.getCachedDeskAvailability('shared_zone', 'espacio-compartido', ctx.selectedStartDate, ctx.selectedEndDate)
        ).available_desks;
      }
      return ctx.totalDesks;
    }
    return ctx.totalDesks;
  }

  function isDateBlockedForActiveContext(dateStr, ctx) {
    if (!dateStr || !ctx) return true;
    if (dateStr < ctx.todayIso) return true;
    if (!ctx.enforceOccupancy) return false;
    if (ctx.isFullOfficePlan || ctx.isOfficeTeam4) {
      return ctx.effectiveRanges.some(r => dateStr >= r.start && dateStr <= r.end);
    }
    if (ctx.isOfficeFixedDesk || ctx.isSharedZonePlan) {
      return freeDesksOnDate(dateStr, ctx) < ctx.requestedDesks;
    }
    return false;
  }

  function findFirstBlockingDateInRange(startDateStr, endDateStr, ctx) {
    if (!startDateStr || !endDateStr || endDateStr < startDateStr || !ctx) return startDateStr || null;
    if (!ctx.enforceOccupancy) return startDateStr < ctx.todayIso ? startDateStr : null;
    let cursor = startDateStr;
    let guard = 0;
    while (cursor <= endDateStr && guard < 420) {
      guard++;
      if (isDateBlockedForActiveContext(cursor, ctx)) return cursor;
      cursor = addDaysToIso(cursor, 1);
    }
    return null;
  }

  function isRangeAvailableForActiveContext(startDateStr, endDateStr, ctx) {
    if (!startDateStr || !endDateStr || endDateStr < startDateStr || !ctx) return false;
    if (startDateStr < ctx.todayIso) return false;
    return findFirstBlockingDateInRange(startDateStr, endDateStr, ctx) === null;
  }

  function getValidMonthlyStartDays(monthKey, ctx) {
    if (!monthKey) return [];
    const openDays = getMonthlyStartDayOptions(monthKey);
    if (!ctx || !ctx.enforceOccupancy) return openDays;
    return openDays.filter(day => {
      const candStart = `${monthKey}-${String(day).padStart(2, '0')}`;
      if (isDateBlockedForActiveContext(candStart, ctx)) return false;
      const candEnd = computeMonthlyEffectiveEndDate(candStart, 1);
      return isRangeAvailableForActiveContext(candStart, candEnd, ctx);
    });
  }

  function evaluateMonthStatus(year, month, ctx) {
    const monthKey = `${year}-${String(month).padStart(2, '0')}`;
    if (!ctx || monthKey < ctx.currentMonth || monthKey > ctx.maxMonth) {
      return { status: 'past_or_out', monthKey, label: '', tooltip: '', monthOverlaps: [] };
    }

    const bounds = getMonthDateBounds(monthKey);
    const mStart = monthKey === ctx.currentMonth && ctx.todayIso > bounds.firstDay ? ctx.todayIso : bounds.firstDay;
    const mEnd = bounds.lastDay;
    const monthOverlaps = ctx.effectiveRanges.filter(r => r.start <= mEnd && r.end >= mStart);

    const freeDatesInMonth = [];
    let blockedDaysCount = 0;
    let firstDayBlocked = false;
    let minFreeDesksInMonth = ctx.totalDesks;
    for (let cursor = mStart; cursor <= mEnd; cursor = addDaysToIso(cursor, 1)) {
      const blocked = isDateBlockedForActiveContext(cursor, ctx);
      if (cursor === mStart) firstDayBlocked = blocked;
      if (ctx.isOfficeFixedDesk || ctx.isSharedZonePlan) {
        const freeToday = freeDesksOnDate(cursor, ctx);
        if (freeToday < minFreeDesksInMonth) minFreeDesksInMonth = freeToday;
      }
      if (blocked) {
        blockedDaysCount++;
      } else {
        freeDatesInMonth.push(cursor);
      }
    }

    const blockedOverlaps = monthOverlaps.filter(r => findFirstBlockingDateInRange(r.start, r.end, ctx) !== null);
    const mergedTooltipText = formatMergedRangesEs(blockedOverlaps);
    const tooltip = mergedTooltipText ? t('booking.m.occ_tooltip', { ranges: mergedTooltipText }) : '';

    if (freeDatesInMonth.length === 0) {
      return {
        status: 'occupied',
        monthKey,
        label: t('booking.m.status_occupied'),
        tooltip,
        monthOverlaps
      };
    }

    // Buscar primera fecha libre en M que permita al menos 1 mes completo continuo (priorizando día hábil abierto)
    let firstBookableOpen = null;
    let firstBookableAny = null;
    for (let i = 0; i < freeDatesInMonth.length; i++) {
      const candStart = freeDatesInMonth[i];
      const candEnd = computeMonthlyEffectiveEndDate(candStart, 1);
      if (isRangeAvailableForActiveContext(candStart, candEnd, ctx)) {
        if (!firstBookableAny) firstBookableAny = candStart;
        if (db.isBusinessDayOpen(candStart)) {
          firstBookableOpen = candStart;
          break;
        }
      }
    }
    const firstBookableDate = firstBookableOpen || firstBookableAny;

    if (!firstBookableDate) {
      // Hay días libres en M, pero NO cabe 1 mes completo continuo → Solo consulta
      const firstFreeDate = freeDatesInMonth[0];
      const maxProbeEnd = computeMonthlyEffectiveEndDate(firstFreeDate, 1);
      let lastFreeDate = firstFreeDate;
      let nextBlockStart = null;
      let cursor = addDaysToIso(firstFreeDate, 1);
      let guard = 0;
      while (cursor <= maxProbeEnd && guard < 40) {
        guard++;
        if (isDateBlockedForActiveContext(cursor, ctx)) {
          nextBlockStart = cursor;
          break;
        }
        lastFreeDate = cursor;
        cursor = addDaysToIso(cursor, 1);
      }
      const freeDaysCount = Math.max(
        1,
        Math.round((Date.parse(`${lastFreeDate}T00:00:00Z`) - Date.parse(`${firstFreeDate}T00:00:00Z`)) / 86400000) + 1
      );
      const shortName = i18n ? i18n.getMonthName(month - 1, true) : (MONTHLY_CAL_SHORT_ES[month - 1] || '');
      const fDay = Number(firstFreeDate.slice(8, 10));
      const lDay = Number(lastFreeDate.slice(8, 10));
      const endShortName = i18n ? i18n.getMonthName(Number(lastFreeDate.slice(5, 7)) - 1, true) : (MONTHLY_CAL_SHORT_ES[Number(lastFreeDate.slice(5, 7)) - 1] || '');
      const gapLabel = lastFreeDate.slice(0, 7) === monthKey
        ? (fDay === lDay
          ? t('booking.m.free_single_day', { day: fDay, month: shortName })
          : t('booking.m.free_range_same', { d1: fDay, d2: lDay, month: shortName }))
        : t('booking.m.free_range_cross', { d1: fDay, m1: shortName, d2: lDay, m2: endShortName });
      const daysWord = freeDaysCount === 1 ? t('booking.m.day_one') : t('booking.m.day_many', { count: freeDaysCount });
      const gapTooltip = nextBlockStart
        ? t('booking.m.gap_tip_booked', { start: formatIsoSlash(firstFreeDate), end: formatIsoSlash(lastFreeDate), days: daysWord, next: formatIsoSlash(nextBlockStart) })
        : t('booking.m.gap_tip_inquiry', { start: formatIsoSlash(firstFreeDate), end: formatIsoSlash(lastFreeDate), days: daysWord });
      return {
        status: 'insufficient_gap',
        monthKey,
        label: gapLabel,
        sublabel: t('booking.m.inquiry_only'),
        tooltip: gapTooltip,
        firstFreeDate,
        lastFreeDate,
        freeDaysCount,
        nextBlockStart,
        monthOverlaps
      };
    }

    if (blockedDaysCount === 0 && (firstBookableDate === mStart || !firstDayBlocked)) {
      const hasPartialDesks = Boolean((ctx.isOfficeFixedDesk || ctx.isSharedZonePlan) && minFreeDesksInMonth < ctx.totalDesks && minFreeDesksInMonth >= ctx.requestedDesks);
      const deskHint = hasPartialDesks
        ? (minFreeDesksInMonth === 1
          ? t('booking.m.desk_hint_one', { total: ctx.totalDesks })
          : t('booking.m.desk_hint_many', { free: minFreeDesksInMonth, total: ctx.totalDesks }))
        : '';
      return {
        status: 'available',
        monthKey,
        label: deskHint || t('booking.m.status_available'),
        deskHint,
        tooltip: hasPartialDesks ? t('booking.m.desk_hint_tip', { hint: deskHint }) : '',
        firstFreeDay: firstBookableDate,
        firstBookableDate,
        monthOverlaps: []
      };
    }

    return {
      status: 'partial',
      monthKey,
      label: firstDayBlocked ? t('booking.m.free_from', { date: formatIsoShort(firstBookableDate) }) : t('booking.m.status_partial_occ'),
      tooltip,
      firstFreeDay: firstBookableDate,
      firstBookableDate,
      monthOverlaps
    };
  }

  function findFirstBookableMonthInHorizon(ctx, fromMonthKey = null) {
    if (!ctx) return null;
    const startMk = fromMonthKey && fromMonthKey > ctx.currentMonth ? fromMonthKey : ctx.currentMonth;
    let cursorMk = startMk;
    let guard = 0;
    while (cursorMk <= ctx.maxMonth && guard < 80) {
      guard++;
      const [y, m] = cursorMk.split('-').map(Number);
      const st = evaluateMonthStatus(y, m, ctx);
      if (st.status === 'available' || st.status === 'partial') {
        return st;
      }
      cursorMk = addMonthsToMonthKey(cursorMk, 1);
    }
    return null;
  }

  function findNextFreeStartDateForContext(ctx, durationMonths, fromIso) {
    if (!ctx || !fromIso || fromIso > ctx.windowTo) return null;
    if (!ctx.enforceOccupancy || !ctx.effectiveRanges.length) return fromIso;
    let candidate = fromIso;
    let guard = 0;
    while (candidate <= ctx.windowTo && guard < 120) {
      guard++;
      if (candidate.slice(0, 7) > ctx.maxMonth) return null;
      const candEnd = computeMonthlyEffectiveEndDate(candidate, durationMonths);
      const blocker = findFirstBlockingDateInRange(candidate, candEnd, ctx);
      if (!blocker) return candidate;
      // Saltar al día siguiente del bloque que cubre blocker
      const covering = ctx.effectiveRanges.filter(r => blocker >= r.start && blocker <= r.end);
      const jumpEnd = covering.length
        ? covering.reduce((acc, r) => (r.end > acc ? r.end : acc), covering[0].end)
        : blocker;
      const nextCand = addDaysToIso(jumpEnd, 1);
      if (nextCand <= candidate) break;
      candidate = nextCand;
    }
    return null;
  }

  window.applyMonthlyQuickStartDate = function(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return;
    const { currentMonth, maxMonth } = getMonthlyYearBounds();
    const targetMonth = isoDate.slice(0, 7);
    if (targetMonth < currentMonth || targetMonth > maxMonth) return;

    const plan = state.booking.selectedPlanId ? db.getPlan(state.booking.selectedPlanId) : null;
    const ctx = buildActiveAvailabilityContext(plan);
    const targetDay = Number(isoDate.slice(8, 10)) || 1;
    let desiredDur = Math.max(Number(state.booking.durationMonths || 1), 1);
    const maxAllowedDur = Math.min(MONTHLY_MAX_DURATION_MONTHS, monthDistance(targetMonth, maxMonth) + 1);
    if (desiredDur > maxAllowedDur) desiredDur = maxAllowedDur;
    // Asegurar que la duración deseada sea 100% libre desde isoDate
    while (desiredDur > 1 && !isRangeAvailableForActiveContext(isoDate, computeMonthlyEffectiveEndDate(isoDate, desiredDur), ctx)) {
      desiredDur--;
    }
    if (!isRangeAvailableForActiveContext(isoDate, computeMonthlyEffectiveEndDate(isoDate, 1), ctx)) {
      return;
    }
    const endMonth = addMonthsToMonthKey(targetMonth, desiredDur - 1);

    state.booking.monthlyRangeStartMonth = targetMonth;
    state.booking.monthlyRangeEndMonth = endMonth;
    state.booking.monthlyStartDay = targetDay;
    state.booking.lockedStartDate = isoDate;
    state.booking.hasUserPickedStart = true;
    state.booking.monthlySelectionCleared = false;
    state.booking.insufficientGapMonthKey = null;
    state.booking.occupiedClickMonthKey = null;
    state.booking.extensionRejectNotice = null;
    state.booking.extensionRejectMeta = null;
    state.booking.monthlyCalendarYear = Number(targetMonth.slice(0, 4));
    state.booking.monthlyCalendarYearManual = true;
    state.booking.durationMonths = desiredDur;
    updateMonthlySelectedDate();
    if (document.getElementById('monthly-calendar-grid')) {
      patchMonthlyStep2Dom();
    } else {
      renderBookingFlow();
    }
  };

  window.openOfficePhotosLightbox = function(unitId) {
    const unit = db.getPhysicalUnit(unitId);
    if (!unit) return;
    const photos = getOfficePhotoSet(unit);
    if (!photos.length) return;
    const cap = formatOfficeCapacityRange(unit);
    const desc = getOfficeDynamicDescription(unit);
    const unitName = trSpace(unit);
    const items = photos.map((src, i) => ({
      src,
      title: photos.length > 1 ? `${unitName} · ${t('gallery.photo_num', { num: i + 1 })}` : unitName,
      spaceName: unitName,
      description: desc,
      capacity: cap,
      categoryLabel: trCat('Oficinas Privadas'),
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
        ${t('booking.social_ev.line_html', {
          date: htmlEscape(formatSocialEventDateEs(ev.dateKey)),
          start: htmlEscape(ev.start),
          end: htmlEscape(ev.end),
          selected: isSelectedDay ? t('booking.social_ev.selected_tag') : ''
        })}
      </li>`;
    }).join('');
    return `
      <div class="social-event-alert-banner" role="status">
        <div class="social-event-alert-title">${htmlEscape(t('booking.social_ev.alert_title'))}</div>
        <ul class="social-event-alert-list">${lines}</ul>
        <p class="social-event-alert-note">${htmlEscape(t('booking.social_ev.note'))}</p>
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
        <button type="button" onclick="window.toggleDayPassDate('${d}')" aria-label="${htmlEscape(t('booking.dp.remove_date_aria', { date: d }))}">×</button>
      </span>
    `).join('');
    const dayPassReco = evaluateDayPassRecommendation(state.booking.dayPassDates, quote.ivaAlicuota);
    if (!dayPassReco) {
      state.booking.dismissedDayPassSuggestionTier = null;
      state.booking.dayPassComparisonDismissed = false;
    }
    const flexComparisonHtml = buildDayPassRecommendationHtml(dayPassReco);
    const showRecoPill = Boolean(flexComparisonHtml && dayPassReco);
    const sidebarRecoPillHtml = showRecoPill ? `
      <div class="sidebar-flex-saving-pill">
        <span>💡 ${htmlEscape(dayPassReco.tier === 'flex'
          ? t('booking.dp.pill_save_flex', { month: dayPassReco.monthLabel })
          : t('booking.dp.pill_upgrade_pro', { month: dayPassReco.monthLabel }))}</span>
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
            ${htmlEscape(t('booking.dp.add_extra_room_btn'))}
          </button>
        </div>
      `;

    const extraBreakdownDays = (extra.enabled && quote.extraRoomQuote && Array.isArray(quote.extraRoomQuote.daysBreakdown))
      ? quote.extraRoomQuote.daysBreakdown
      : [];
    const hasExtraRoomHours = extra.enabled && extraHoursCount > 0;
    const extraSpaceName = extraSpace ? trSpace(extraSpace) : t('booking.side.extra_room');

    const sidebarHtml = `
      <div class="selection-sidebar-header">
        <h3 class="selection-sidebar-title">${htmlEscape(t('booking.side.title'))}</h3>
      </div>
      <div class="selection-detail-item">
        <span class="selection-detail-label">${htmlEscape(t('booking.side.modality'))}</span>
        <span class="selection-detail-val">${htmlEscape(t('booking.side.daypass_social'))}<small class="selection-capacity-summary">${htmlEscape(hasExtraRoomHours ? t('booking.side.daypass_with_room') : t('booking.side.daypass_no_room'))}</small></span>
      </div>
      <div class="selection-detail-item" style="flex-direction: column; align-items: flex-start;">
        <span class="selection-detail-label">${htmlEscape(t('booking.side.selected_days', { count: quote.daysCount }))}</span>
        <div style="font-size: 0.78rem; color: var(--color-neutral-dark); margin-top: 2px;">
          ${htmlEscape(state.booking.dayPassDates.slice().sort().join(', ') || t('booking.side.none_yet'))}
        </div>
      </div>
      ${hasExtraRoomHours && extraSpace ? `
        <div class="selection-detail-item" style="flex-direction: column; align-items: flex-start;">
          <span class="selection-detail-label">${htmlEscape(t('booking.side.extra_room'))}</span>
          <span class="selection-detail-val" style="text-align:left;">
            ${htmlEscape(extraSpaceName)} (${extraHoursCount} ${htmlEscape(extraHoursCount === 1 ? t('booking.side.hour_singular') : t('booking.side.hour_plural'))})
            <small class="selection-capacity-summary">${extraBreakdownDays.map(d => `${formatIsoShort(d.date)} · ${d.hours.map(h => `${String(h).padStart(2, '0')}:00`).join(', ')}`).join(' · ')}</small>
          </span>
        </div>
      ` : ''}
      <div id="daypass-sidebar-reco-slot">${sidebarRecoPillHtml}</div>
      ${selectedDayEvents.length ? `
        <div class="sidebar-social-event-alert">
          <strong>${htmlEscape(t('booking.social_ev.sidebar_title'))}</strong>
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
                  <span>${htmlEscape(extraSpaceName)} (${formatIsoShort(d.date)} · ${d.hoursCount}h${d.flatRateApplied ? htmlEscape(t('booking.side.flat_short')) : (d.offerApplied ? htmlEscape(t('booking.side.disc_short')) : '')}):</span>
                  <span>$${Number(d.daySubtotal || 0).toFixed(2)}</span>
                </div>
              `).join('')
            : `
                <div class="selection-price-line">
                  <span>${htmlEscape(extraSpaceName)} (${extraHoursCount}h):</span>
                  <span>$${quote.extraRoomSubtotal.toFixed(2)}</span>
                </div>
              `
        ) : ''}
        <div class="selection-price-line">
          <span>${htmlEscape(t('booking.side.vat_line', { pct: quote.ivaAlicuota }))}</span>
          <span>+$${quote.ivaMonto.toFixed(2)}</span>
        </div>
        <div class="selection-price-line total-line">
          <span>${htmlEscape(t('booking.side.total_usd'))}</span>
          <span class="selection-price-amount">$${quote.total.toFixed(2)}</span>
        </div>
      </div>
      <button class="btn btn-primary" style="width: 100%; margin-top: 0.5rem;" onclick="window.advanceStep()" ${quote.daysCount ? '' : 'disabled'}>
        ${htmlEscape(quote.daysCount ? t('booking.side.continue_quote') : t('booking.side.pick_1_day'))}
      </button>
    `;

    container.innerHTML = `
      <div class="booking-step-shell">
        <div class="availability-grid-layout">
          <div class="availability-main-col">
            <div id="daypass-social-events-slot">${socialEventsBannerHtml}</div>

            <div class="daypass-strict-notice">
              ${t('booking.dp.strict_notice_html', { limit: db.getSocialDailyIndividualLimit() })}
            </div>

            <div id="daypass-recommendation-slot">${flexComparisonHtml}</div>

            ${renderDayPassDateStrip(state.booking.selectedDate, socialStatus)}

            <div class="booking-surface-card booking-daypass-chips-card">
              <div class="daypass-chips-heading">
                <strong id="daypass-chips-count">${htmlEscape(t('booking.dp.chips_title', { count: state.booking.dayPassDates.length }))}</strong>
                <button type="button" id="daypass-clear-btn" class="booking-text-action" onclick="window.clearDayPassDates()" ${state.booking.dayPassDates.length ? '' : 'disabled'}>${htmlEscape(t('booking.room.clear_all'))}</button>
              </div>
              <div class="daypass-days-chips" id="daypass-days-chips">${dateChips || `<span class="booking-muted-empty">${htmlEscape(t('booking.dp.no_days_empty'))}</span>`}</div>
            </div>

            ${extraRoomSection}
          </div>

          <aside class="selection-sidebar-panel" id="selection-sidebar-panel">
            ${sidebarHtml}
          </aside>
        </div>

        <div class="booking-bottom-back-row">
          <button type="button" class="booking-back-inline-link" onclick="window.goBackFromAvailability()">
            ${htmlEscape(window.getBackFromAvailabilityLabel())}
          </button>
        </div>
      </div>
    `;

    const recoSlotInit = document.getElementById('daypass-recommendation-slot');
    if (recoSlotInit) recoSlotInit.dataset.lastHtml = flexComparisonHtml;
    const socialSlotInit = document.getElementById('daypass-social-events-slot');
    if (socialSlotInit) socialSlotInit.dataset.lastHtml = socialEventsBannerHtml;

    const mobileVal = document.getElementById('mobile-bottom-total-val');
    const mobileBtn = document.getElementById('mobile-bottom-action-btn');
    if (mobileVal) mobileVal.textContent = `$${quote.total.toFixed(2)}`;
    if (mobileBtn) {
      mobileBtn.disabled = !quote.daysCount;
      mobileBtn.textContent = quote.daysCount ? t('booking.side.continue_quote') : t('booking.side.pick_1_day_short');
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
    const weekDays = i18n ? i18n.getWeekdayLabels({ mondayFirst: true }) : ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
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
            aria-label="${htmlEscape(t('booking.flex.covered_aria', { date: dateKey }))}">
            <span>${day}</span>
            <small>${htmlEscape(t('booking.flex.covered_small'))}</small>
          </button>
        `;
      } else {
        const subContent = isPastOrFuture
          ? ''
          : (isOpen
            ? (isSelected ? `<small>${htmlEscape(t('booking.dp.included'))}</small>` : `<small>${htmlEscape(t('booking.dp.add'))}</small>`)
            : `<small>${htmlEscape(t('hours.closed'))}</small>`);
        calendarCells += `
          <button type="button"
            class="daypass-calendar-day ${isPast ? 'is-past-day' : ''} ${isSelected ? 'is-selected' : ''} ${!isOpen ? 'is-closed' : ''}"
            ${isOpen ? `onclick="window.toggleFlexExtraDayPassDate('${dateKey}')"` : 'disabled'}
            aria-label="${dateKey}${isSelected ? htmlEscape(t('booking.flex.extra_inc_aria')) : ''}${!isOpen ? htmlEscape(t('booking.room.cal_closed_aria')) : ''}">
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
          <div class="date-strip-title">${htmlEscape(t('booking.flex.cal_title', { month: currentMonthLabel, covered: isMonthCovered ? t('booking.flex.cal_covered_suffix') : '' }))}</div>
          <div class="calendar-nav-controls">
            <button type="button" class="date-strip-nav-btn" onclick="window.shiftFlexExtraMonth(-1)" title="${htmlEscape(t('booking.room.cal_prev'))}" ${monthKey <= minMonth ? 'disabled' : ''}>‹</button>
            <button type="button" class="date-strip-nav-btn" onclick="window.shiftFlexExtraMonth(1)" title="${htmlEscape(t('booking.room.cal_next'))}" ${monthKey >= maxMonth ? 'disabled' : ''}>›</button>
          </div>
        </div>
        <div class="daypass-calendar-weekdays">
          ${weekDays.map(day => `<span>${htmlEscape(day)}</span>`).join('')}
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

  function getMonthlyAvailableYears(currentMonth, maxMonth) {
    const startY = Number(String(currentMonth).slice(0, 4));
    const endY = Number(String(maxMonth).slice(0, 4));
    const years = [];
    for (let y = startY; y <= endY; y++) years.push(y);
    return years;
  }

  function computeMonthCoverage(monthKey, effectiveStartDate, effectiveEndDate, startMonth) {
    if (!effectiveStartDate || !effectiveEndDate || !startMonth) return null;
    const bounds = getMonthDateBounds(monthKey);
    if (effectiveEndDate < bounds.firstDay || effectiveStartDate > bounds.lastDay) return null;

    const covStart = effectiveStartDate > bounds.firstDay ? effectiveStartDate : bounds.firstDay;
    const covEnd = effectiveEndDate < bounds.lastDay ? effectiveEndDate : bounds.lastDay;
    const sDay = Number(covStart.slice(8, 10));
    const eDay = Number(covEnd.slice(8, 10));
    const daysInMonth = bounds.daysInMonth;
    const monthIdx = Number(monthKey.slice(5, 7)) - 1;
    const shortName = i18n ? i18n.getMonthName(monthIdx, true) : (MONTHLY_CAL_SHORT_ES[monthIdx] || '');
    const effectiveEndMonth = effectiveEndDate.slice(0, 7);

    const covStartPct = ((sDay - 1) / daysInMonth) * 100;
    const covWidthPct = ((eDay - sDay + 1) / daysInMonth) * 100;
    const fmtRange = (a, b) => isEn() ? `${shortName} ${a}–${b}` : `${a}–${b} ${shortName}`;

    if (sDay === 1 && eDay === daysInMonth) {
      const isStart = monthKey === startMonth;
      const isEnd = monthKey === effectiveEndMonth;
      const roleTag = isStart ? t('booking.m.role_start') : (isEnd ? t('booking.m.role_end') : t('booking.m.role_included'));
      const rText = fmtRange(1, daysInMonth);
      return {
        kind: 'full',
        isStart,
        isEnd,
        isOverflow: false,
        roleTag,
        rangeText: rText,
        label: `${roleTag} · ${rText}`,
        covStartPct: 0,
        covWidthPct: 100
      };
    }

    if (sDay > 1 && eDay === daysInMonth) {
      const rText = fmtRange(sDay, daysInMonth);
      const startTag = t('booking.m.role_start');
      return {
        kind: 'partial-start',
        isStart: true,
        isEnd: false,
        isOverflow: false,
        roleTag: startTag,
        rangeText: rText,
        label: `${startTag} · ${rText}`,
        covStartPct,
        covWidthPct
      };
    }

    if (sDay === 1 && eDay < daysInMonth) {
      const untilTxt = t('booking.m.until_day', { day: eDay, month: shortName });
      return {
        kind: 'partial-end',
        isStart: false,
        isEnd: true,
        isOverflow: true,
        roleTag: t('booking.m.role_close'),
        rangeText: untilTxt,
        label: untilTxt,
        covStartPct: 0,
        covWidthPct: (eDay / daysInMonth) * 100
      };
    }

    const rMid = fmtRange(sDay, eDay);
    return {
      kind: 'partial-mid',
      isStart: monthKey === startMonth,
      isEnd: monthKey === effectiveEndMonth,
      isOverflow: false,
      roleTag: t('booking.m.role_partial'),
      rangeText: rMid,
      label: rMid,
      covStartPct,
      covWidthPct
    };
  }

  function buildMonthlyCalendarCellsHtml(
    activeYear,
    availCtx,
    hasSelection,
    startMonth,
    effectiveStartDate,
    effectiveEndDate,
    activeGapMonthKey,
    activeOccMonthKey
  ) {
    const selectionValid = Boolean(
      hasSelection &&
      effectiveStartDate &&
      effectiveEndDate &&
      isRangeAvailableForActiveContext(effectiveStartDate, effectiveEndDate, availCtx)
    );

    return Array.from({ length: 12 }, (_, idx) => {
      const monthName = i18n ? i18n.getMonthName(idx, false) : MONTHLY_CAL_NAMES_ES[idx];
      const monthNum = idx + 1;
      const monthKey = `${activeYear}-${String(monthNum).padStart(2, '0')}`;
      const mStatus = evaluateMonthStatus(activeYear, monthNum, availCtx);
      const rawCov = selectionValid
        ? computeMonthCoverage(monthKey, effectiveStartDate, effectiveEndDate, startMonth)
        : null;

      // 1. Fuera de horizonte [hoy, hoy + 1 año]
      if (mStatus.status === 'past_or_out') {
        if (rawCov && rawCov.isOverflow) {
          return `
            <button type="button" class="month-calendar-cell month-covered-partial-end month-overflow month-disabled-overflow" data-month-key="${monthKey}" disabled
              aria-label="${htmlEscape(monthName)} ${activeYear}: ${htmlEscape(rawCov.label)}" aria-pressed="true">
              <div class="month-cell-top">
                <span class="month-calendar-name">${htmlEscape(monthName)}</span>
              </div>
              <span class="month-calendar-status">${htmlEscape(rawCov.label)}</span>
              <span class="month-cov-track" aria-hidden="true">
                <span class="month-cov-fill" style="--cov-start:${rawCov.covStartPct.toFixed(2)}%; --cov-width:${rawCov.covWidthPct.toFixed(2)}%;"></span>
              </span>
            </button>
          `;
        }
        return `
          <button type="button" class="month-calendar-cell month-disabled" data-month-key="${monthKey}" disabled
            aria-label="${htmlEscape(monthName)} ${activeYear}: ${htmlEscape(t('booking.m.not_available'))}" aria-pressed="false">
            <div class="month-cell-top">
              <span class="month-calendar-name">${htmlEscape(monthName)}</span>
            </div>
          </button>
        `;
      }

      const titleAttr = mStatus.tooltip ? ` title="${htmlEscape(mStatus.tooltip)}"` : '';

      // 2. Mes 100% OCUPADO: estilo fijo e intocable, JAMÁS se pinta en naranja
      if (mStatus.status === 'occupied') {
        const isOccActive = activeOccMonthKey === monthKey;
        const occTxt = t('booking.m.status_occupied');
        return `
          <button type="button" class="month-calendar-cell month-occupied-full ${isOccActive ? 'is-occ-active' : ''}" data-month-key="${monthKey}" onclick="window.selectMonthlyMonth('${monthKey}')"${titleAttr}
            aria-label="${htmlEscape(monthName)} ${activeYear}: ${htmlEscape(occTxt)}" aria-pressed="false">
            <div class="month-cell-top">
              <span class="month-calendar-name">${htmlEscape(monthName)}</span>
              <span class="month-occ-badge">${htmlEscape(occTxt)}</span>
            </div>
          </button>
        `;
      }

      // 3. Mes con días libres insuficientes ("Solo consulta"): JAMÁS se pinta en naranja ni habilita cotización
      if (mStatus.status === 'insufficient_gap') {
        const isGapActive = activeGapMonthKey === monthKey;
        const inqTxt = t('booking.m.inquiry_only');
        return `
          <button type="button" class="month-calendar-cell month-insufficient-gap ${isGapActive ? 'is-gap-active' : ''}" data-month-key="${monthKey}" onclick="window.selectMonthlyMonth('${monthKey}')"${titleAttr}
            aria-label="${htmlEscape(monthName)} ${activeYear}: ${htmlEscape(mStatus.label)}, ${htmlEscape(inqTxt)}" aria-pressed="false">
            <div class="month-cell-top">
              <span class="month-calendar-name">${htmlEscape(monthName)}</span>
              <span class="month-gap-badge">${htmlEscape(inqTxt)}</span>
            </div>
            <span class="month-calendar-status">${htmlEscape(mStatus.label)}</span>
          </button>
        `;
      }

      // 4. Mes disponible o parcial CUBIERTO por una selección 100% válida
      if (rawCov) {
        const kindClass = rawCov.kind === 'full'
          ? `month-covered-full ${rawCov.isStart || rawCov.isEnd ? 'month-start-end' : 'month-intermediate'}`
          : (rawCov.kind === 'partial-start'
            ? 'month-covered-partial-start month-start-end'
            : (rawCov.kind === 'partial-end' ? 'month-covered-partial-end month-overflow' : 'month-covered-partial-mid month-intermediate'));
        const badgeHtml = rawCov.kind === 'full'
          ? `<span class="month-role-badge ${rawCov.isStart ? 'is-start' : (rawCov.isEnd ? 'is-end' : 'is-mid')}">${htmlEscape(rawCov.roleTag)}</span>`
          : '';
        const statusText = rawCov.kind === 'full' ? rawCov.rangeText : rawCov.label;
        return `
          <button type="button" class="month-calendar-cell ${kindClass}" data-month-key="${monthKey}" onclick="window.selectMonthlyMonth('${monthKey}')"${titleAttr}
            aria-label="${htmlEscape(monthName)} ${activeYear}: ${htmlEscape(rawCov.label)}" aria-pressed="true">
            <div class="month-cell-top">
              <span class="month-calendar-name">${htmlEscape(monthName)}</span>
              ${badgeHtml}
            </div>
            <span class="month-calendar-status">${htmlEscape(statusText)}</span>
            <span class="month-cov-track" aria-hidden="true">
              <span class="month-cov-fill" style="--cov-start:${rawCov.covStartPct.toFixed(2)}%; --cov-width:${rawCov.covWidthPct.toFixed(2)}%;"></span>
            </span>
          </button>
        `;
      }

      // 5. Mes disponible o parcial SIN selección encima
      const partialClass = (mStatus.status === 'partial' || mStatus.deskHint) ? 'month-occupied-partial' : '';
      const statusText = mStatus.status === 'partial' ? mStatus.label : (mStatus.deskHint || '');
      return `
        <button type="button" class="month-calendar-cell month-available ${partialClass}" data-month-key="${monthKey}" onclick="window.selectMonthlyMonth('${monthKey}')"${titleAttr}
          aria-label="${htmlEscape(monthName)} ${activeYear}: ${htmlEscape(statusText || t('booking.m.status_available'))}" aria-pressed="false">
          <div class="month-cell-top">
            <span class="month-calendar-name">${htmlEscape(monthName)}</span>
          </div>
          ${statusText ? `<span class="month-calendar-status">${htmlEscape(statusText)}</span>` : ''}
        </button>
      `;
    }).join('');
  }

  function computeMonthlyStep2Model(plan) {
    initializeMonthlyRange(false);

    const isFreelancerFlex = plan.id === 'freelancer-flex';
    const isFreelancerPro = plan.id === 'freelancer-pro';
    const isSharedDeskIndividual = plan.id === 'espacio-compartido-fijo';
    const isSharedTeam6 = plan.id === 'equipo-metrohub-6';
    const isSharedZonePlan = isSharedDeskIndividual || isSharedTeam6;
    const isOfficeFixedDesk = plan.id === 'escritorio-fijo-oficina-privada';
    const isOfficeTeam4 = plan.id === 'equipo-metrohub-4';
    const isFullOfficePlan = plan.id === 'oficinas-privadas';
    const isOfficePlan = isOfficeFixedDesk || isOfficeTeam4 || isFullOfficePlan;

    const todayIso = getCaracasDate();
    const { currentMonth, minYear, maxYear, maxMonth, windowFrom, windowTo } = getMonthlyYearBounds(todayIso);
    const availableYears = getMonthlyAvailableYears(currentMonth, maxMonth);
    const allUnitRanges = isOfficePlan ? db.getCachedUnitOccupiedRanges(windowFrom, windowTo) : {};

    const eligibleOffices = isOfficePlan
      ? getOfficialOfficeUnits(true).filter(u => (isOfficeFixedDesk || isOfficeTeam4) ? (u.supports_fixed_desk && u.supports_team_4_plan) : true)
      : [];
    if (isOfficePlan) {
      if (!state.booking.selectedUnitId || !eligibleOffices.some(u => u.id === state.booking.selectedUnitId)) {
        state.booking.selectedUnitId = eligibleOffices[0] ? eligibleOffices[0].id : null;
      }
    }
    const selectedOffice = isOfficePlan ? eligibleOffices.find(u => u.id === state.booking.selectedUnitId) : null;

    // Contexto único de disponibilidad para el calendario y avisos
    const availCtx = buildActiveAvailabilityContext(plan, {
      unitId: selectedOffice ? selectedOffice.id : null
    });

    // Regla 2A: Prohibido preseleccionar o sombrear fechas no disponibles o aún no verificadas
    const clearMonthlySelectionInState = () => {
      state.booking.monthlyRangeStartMonth = null;
      state.booking.monthlyRangeEndMonth = null;
      state.booking.durationMonths = 0;
      state.booking.hasUserPickedStart = false;
      state.booking.monthlySelectionCleared = true;
      state.booking.lockedStartDate = null;
      state.booking.selectedDate = null;
    };

    if (isOfficePlan && !availCtx.rangesLoaded && !state.booking.hasUserPickedStart) {
      clearMonthlySelectionInState();
    } else if (state.booking.monthlyRangeStartMonth && Number(state.booking.durationMonths) > 0 && state.booking.selectedDate) {
      const candStart = state.booking.selectedDate;
      const candEnd = computeMonthlyEffectiveEndDate(candStart, Number(state.booking.durationMonths) || 1);
      if (!isRangeAvailableForActiveContext(candStart, candEnd, availCtx)) {
        clearMonthlySelectionInState();
      }
    }

    const hasSelection = Boolean(state.booking.monthlyRangeStartMonth && Number(state.booking.durationMonths) > 0 && state.booking.selectedDate);
    const startMonth = hasSelection ? state.booking.monthlyRangeStartMonth : null;
    const endMonth = hasSelection ? state.booking.monthlyRangeEndMonth : null;
    const durationMonths = hasSelection ? Math.max(Number(state.booking.durationMonths) || 1, 1) : 0;
    const startDate = hasSelection ? state.booking.selectedDate : null;
    const endDate = hasSelection ? computeMonthlyEffectiveEndDate(startDate, durationMonths) : null;

    // Primer mes reservable en el horizonte de 12 meses (para salto automático de año y CTA "Ir al próximo mes libre")
    const firstBookableMonth = availCtx.enforceOccupancy
      ? findFirstBookableMonthInHorizon(availCtx)
      : null;

    // Si el año visible no tiene ningún mes reservable y el usuario no forzó el año manualmente, saltar al año del primer mes libre
    if (!availableYears.includes(Number(state.booking.monthlyCalendarYear))) {
      state.booking.monthlyCalendarYear = startMonth ? Number(startMonth.slice(0, 4)) : availableYears[0];
      if (!availableYears.includes(state.booking.monthlyCalendarYear)) {
        state.booking.monthlyCalendarYear = availableYears[0];
      }
    }
    if (availCtx.enforceOccupancy && availCtx.rangesLoaded && !state.booking.monthlyCalendarYearManual && !hasSelection && firstBookableMonth) {
      const curYr = Number(state.booking.monthlyCalendarYear);
      let yearHasBookable = false;
      for (let mNum = 1; mNum <= 12; mNum++) {
        const st = evaluateMonthStatus(curYr, mNum, availCtx);
        if (st.status === 'available' || st.status === 'partial') {
          yearHasBookable = true;
          break;
        }
      }
      if (!yearHasBookable) {
        const nextYr = Number(firstBookableMonth.monthKey.slice(0, 4));
        if (availableYears.includes(nextYr)) {
          state.booking.monthlyCalendarYear = nextYr;
        }
      }
    }
    const activeYear = Number(state.booking.monthlyCalendarYear);

    if (isFreelancerFlex && hasSelection) {
      state.booking.flexExtraDayPassDates = (state.booking.flexExtraDayPassDates || [])
        .filter(d => {
          const mk = d.slice(0, 7);
          return mk < startMonth || mk > endMonth;
        })
        .sort();
    }
    const extraDayPassDates = isFreelancerFlex ? (state.booking.flexExtraDayPassDates || []) : [];

    const refStartDate = startDate || getInitialDate();
    const refEndDate = endDate || computeMonthlyEffectiveEndDate(refStartDate, 1);
    const unitAvailabilityMap = isOfficePlan
      ? buildUnitAvailabilityMap(eligibleOffices, allUnitRanges, refStartDate, refEndDate, plan.id)
      : {};
    const selectedUnitAvail = (isOfficePlan && selectedOffice) ? unitAvailabilityMap[selectedOffice.id] : null;

    let deskAvail = null;
    if (isSharedZonePlan) {
      let rawShared = db.getCachedDeskAvailability('shared_zone', 'espacio-compartido', refStartDate, refEndDate);
      if (hasSelection && !db.hasLoadedDeskAvailability('shared_zone', 'espacio-compartido', refStartDate, refEndDate)) {
        const mBounds = getMonthDateBounds(refStartDate.slice(0, 7));
        const mStart = refStartDate.slice(0, 7) === currentMonth && todayIso > mBounds.firstDay ? todayIso : mBounds.firstDay;
        if (refStartDate === mStart && refEndDate === mBounds.lastDay && db.hasLoadedDeskAvailability('shared_zone', 'espacio-compartido', mStart, mBounds.lastDay)) {
          rawShared = db.getCachedDeskAvailability('shared_zone', 'espacio-compartido', mStart, mBounds.lastDay);
        }
      }
      deskAvail = normalizeSharedZoneDeskAvail(rawShared);
      const maxForPlan = isSharedTeam6
        ? Math.min(6, deskAvail.total_desks, deskAvail.available_desks)
        : Math.min(deskAvail.total_desks, deskAvail.available_desks);
      if (deskAvail.available_desks > 0) {
        state.booking.desksCount = Math.min(Math.max(Number(state.booking.desksCount || 1), 1), Math.max(maxForPlan, 1));
      } else {
        state.booking.desksCount = Math.max(Number(state.booking.desksCount || 1), 1);
      }
    } else if (isOfficePlan && selectedOffice) {
      const totalD = Math.max(Number(selectedOffice.total_desks || 1), 1);
      if (selectedUnitAvail && selectedUnitAvail.deskAvail) {
        deskAvail = {
          ...selectedUnitAvail.deskAvail,
          full_office_available: selectedUnitAvail.fullOfficeAvailable
        };
      } else {
        deskAvail = {
          target_type: 'office',
          target_id: selectedOffice.id,
          total_desks: totalD,
          occupied_desks: selectedUnitAvail && selectedUnitAvail.isBusy ? totalD : 0,
          available_desks: selectedUnitAvail && selectedUnitAvail.isBusy ? 0 : totalD,
          full_office_available: selectedUnitAvail ? selectedUnitAvail.fullOfficeAvailable : true
        };
      }
      if (isOfficeFixedDesk) {
        if (deskAvail.available_desks > 0) {
          state.booking.desksCount = Math.min(Math.max(Number(state.booking.desksCount || 1), 1), deskAvail.available_desks);
        } else {
          state.booking.desksCount = 1;
        }
      } else {
        state.booking.desksCount = Number(selectedOffice.total_desks || 4) || 1;
      }
    } else {
      state.booking.desksCount = 1;
    }

    const activeDesksCount = Math.max(Number(state.booking.desksCount || 1), 1);
    const quote = hasSelection
      ? db.calculateMonthlyPlanQuote(plan.id, durationMonths, extraDayPassDates, {
          desksCount: activeDesksCount,
          unitId: selectedOffice ? selectedOffice.id : null
        })
      : {
          unitMonthlyPrice: Number((selectedOffice && selectedOffice.monthly_price) || plan.precio || 0),
          monthlyPrice: Number((selectedOffice && selectedOffice.monthly_price) || plan.precio || 0),
          monthlySubtotal: 0,
          extraDayPassCount: extraDayPassDates.length,
          extraDayPassUnitPrice: 10,
          extraDayPassSubtotal: 0,
          subtotal: 0,
          ivaAlicuota: 16,
          ivaMonto: 0,
          total: 0
        };

    const isPerDesk = isSharedDeskIndividual || isOfficeFixedDesk;
    const hoursPerMonth = isPerDesk
      ? Number(plan.horas_sala_mes || 0) * activeDesksCount
      : Number(plan.horas_sala_mes || 0);
    const totalCreditedHours = hoursPerMonth * durationMonths;
    const hoursCopy = (hasSelection && hoursPerMonth > 0)
      ? (durationMonths === 1
        ? t('booking.m.hours_copy_1m', {
            hours: hoursPerMonth,
            unit: hoursPerMonth === 1 ? t('booking.side.hour_singular') : t('booking.side.hour_plural')
          })
        : t('booking.m.hours_copy_multi', {
            total: totalCreditedHours,
            perMonth: hoursPerMonth,
            months: durationMonths,
            range: formatDateRange(startDate, endDate)
          }))
      : null;

    const showMonthOccupancy = availCtx.enforceOccupancy;
    const selectedOfficeRanges = availCtx.effectiveRanges;
    const overlappingRanges = (hasSelection && isOfficePlan && selectedOffice)
      ? getOverlappingUnitRanges(availCtx.rawUnitRanges, startDate, endDate)
      : [];
    const searchFromIso = (startDate && startDate > todayIso) ? startDate : todayIso;
    const nextFreeDate = (isOfficePlan && selectedOffice)
      ? findNextFreeStartDateForContext(availCtx, Math.max(durationMonths, 1), searchFromIso)
      : null;

    // Aviso "Solo consulta" al hacer clic en un mes insufficient_gap
    let insufficientGapNotice = null;
    const activeGapMonthKey = state.booking.insufficientGapMonthKey;
    if (showMonthOccupancy && activeGapMonthKey && activeGapMonthKey >= currentMonth && activeGapMonthKey <= maxMonth) {
      const [gy, gm] = activeGapMonthKey.split('-').map(Number);
      const gapOcc = evaluateMonthStatus(gy, gm, availCtx);
      if (gapOcc.status === 'insufficient_gap') {
        const nextSearchFrom = gapOcc.nextBlockStart || addDaysToIso(gapOcc.lastFreeDate, 1);
        const rawNextMonthly = findNextFreeStartDateForContext(availCtx, 1, nextSearchFrom);
        const nextMonthlyFreeDate = (rawNextMonthly && rawNextMonthly.slice(0, 7) <= maxMonth) ? rawNextMonthly : null;
        insufficientGapNotice = {
          monthKey: activeGapMonthKey,
          ...gapOcc,
          nextMonthlyFreeDate
        };
      }
    }

    // Aviso al hacer clic en un mes "Ocupada"
    let occupiedClickNotice = null;
    const activeOccMonthKey = state.booking.occupiedClickMonthKey;
    if (showMonthOccupancy && activeOccMonthKey && activeOccMonthKey >= currentMonth && activeOccMonthKey <= maxMonth) {
      const [oy, om] = activeOccMonthKey.split('-').map(Number);
      const occSt = evaluateMonthStatus(oy, om, availCtx);
      if (occSt.status === 'occupied') {
        const mBounds = getMonthDateBounds(activeOccMonthKey);
        const mCheckStart = activeOccMonthKey === currentMonth && todayIso > mBounds.firstDay ? todayIso : mBounds.firstDay;
        const mAltMap = isOfficePlan
          ? buildUnitAvailabilityMap(eligibleOffices, allUnitRanges, mCheckStart, mBounds.lastDay, plan.id)
          : {};
        const altFreeOffices = eligibleOffices.filter(u => selectedOffice && u.id !== selectedOffice.id && mAltMap[u.id] && !mAltMap[u.id].isBusy);
        occupiedClickNotice = {
          monthKey: activeOccMonthKey,
          monthLabel: formatMonthLabel(activeOccMonthKey),
          ranges: occSt.monthOverlaps.length ? occSt.monthOverlaps : availCtx.effectiveRanges,
          altFreeOffices
        };
      }
    }

    const extMeta = state.booking.extensionRejectMeta || null;
    const extensionRejectNotice = extMeta
      ? (extMeta.kind === 'max12'
        ? t('booking.m.max_12_months_notice')
        : (extMeta.kind === 'switched'
          ? t('booking.m.ext_blocked_switched', { month: formatMonthLabel(extMeta.monthKey), date: formatIsoSlash(extMeta.blocker) })
          : t('booking.m.ext_blocked_kept', { month: formatMonthLabel(extMeta.monthKey), date: formatIsoSlash(extMeta.blocker) })))
      : (state.booking.extensionRejectNotice || null);

    // Aviso informativo no invasivo cuando no hay selección y la oficina tiene rangos realmente bloqueados para la modalidad/escritorios activos
    const blockedDisplayRanges = availCtx.effectiveRanges.filter(r => findFirstBlockingDateInRange(r.start, r.end, availCtx) !== null);
    const initialOccupiedInfo = (!hasSelection && isOfficePlan && selectedOffice && availCtx.rangesLoaded && blockedDisplayRanges.length > 0)
      ? {
          rangesText: formatMergedRangesEs(blockedDisplayRanges),
          firstBookableMonth,
          freeOtherOffices: eligibleOffices.filter(u => u.id !== selectedOffice.id && unitAvailabilityMap[u.id] && !unitAvailabilityMap[u.id].isBusy)
        }
      : null;

    let canProceed = true;
    let disabledReason = t('booking.m.dates_unavailable');
    if (!hasSelection) {
      canProceed = false;
      disabledReason = t('booking.m.pick_1_month');
    } else if (!isRangeAvailableForActiveContext(startDate, endDate, availCtx)) {
      canProceed = false;
      disabledReason = t('booking.m.dates_unavailable');
    } else if (isSharedZonePlan) {
      if (!deskAvail || deskAvail.available_desks < activeDesksCount) {
        canProceed = false;
        disabledReason = t('booking.m.dates_unavailable');
      }
    } else if (isOfficePlan) {
      if (!selectedOffice || !selectedUnitAvail) {
        canProceed = false;
        disabledReason = isEn() ? 'Select an office' : 'Elige una oficina';
      } else if (isOfficeFixedDesk && (!deskAvail || deskAvail.available_desks < activeDesksCount)) {
        canProceed = false;
        disabledReason = t('booking.m.dates_unavailable');
      } else if ((isOfficeTeam4 || isFullOfficePlan) && !selectedUnitAvail.fullOfficeAvailable) {
        canProceed = false;
        disabledReason = t('booking.m.dates_unavailable');
      }
    }

    // Límites para botones compactos - 1 mes / + 1 mes (auto-deshabilitado si +1 choca, llega a 12 meses o excede el horizonte)
    const canDecDuration = hasSelection && durationMonths > 1;
    const nextEndMonth = hasSelection ? addMonthsToMonthKey(startMonth, durationMonths) : null;
    const nextPlusOneEndDate = hasSelection ? computeMonthlyEffectiveEndDate(startDate, durationMonths + 1) : null;
    const nextPlusOneBlocker = (hasSelection && nextPlusOneEndDate)
      ? findFirstBlockingDateInRange(startDate, nextPlusOneEndDate, availCtx)
      : null;
    const nextPlusOneConflict = Boolean(nextPlusOneBlocker);
    const reachedMaxDuration = hasSelection && durationMonths >= MONTHLY_MAX_DURATION_MONTHS;
    const exceedsNavHorizon = Boolean(hasSelection && nextEndMonth && nextEndMonth > maxMonth);
    const canIncDuration = Boolean(hasSelection && !reachedMaxDuration && !exceedsNavHorizon && !nextPlusOneConflict);
    const incDisabledTitle = nextPlusOneConflict
      ? (isEn() ? `Unavailable: booked starting ${formatIsoSlash(nextPlusOneBlocker)}` : `No disponible: reservada desde el ${formatIsoSlash(nextPlusOneBlocker)}`)
      : (reachedMaxDuration
        ? t('booking.m.max_12_months_notice')
        : (exceedsNavHorizon ? (isEn() ? `Calendar limit (${maxYear}) reached` : `Límite del calendario (${maxYear}) alcanzado`) : ''));

    return {
      plan, availCtx, hasSelection, startDate, endDate, durationMonths, startMonth, endMonth,
      isFreelancerFlex, isFreelancerPro, isSharedDeskIndividual, isSharedTeam6, isSharedZonePlan,
      isOfficeFixedDesk, isOfficeTeam4, isFullOfficePlan, isOfficePlan, isPerDesk,
      extraDayPassDates, todayIso, currentMonth, minYear, maxYear, maxMonth, availableYears, activeYear,
      windowFrom, windowTo, allUnitRanges, eligibleOffices, selectedOffice,
      unitAvailabilityMap, selectedUnitAvail, deskAvail, activeDesksCount, quote,
      hoursPerMonth, totalCreditedHours, hoursCopy, selectedOfficeRanges,
      overlappingRanges, nextFreeDate, firstBookableMonth, canProceed, disabledReason,
      showMonthOccupancy, insufficientGapNotice, occupiedClickNotice,
      extensionRejectNotice, initialOccupiedInfo, canDecDuration, canIncDuration, incDisabledTitle
    };
  }

  function buildMonthlyDynamicFragments(m) {
    const {
      plan, availCtx, hasSelection, startDate, endDate, durationMonths, startMonth, activeYear,
      isSharedDeskIndividual, isSharedTeam6, isOfficeFixedDesk, isOfficeTeam4, isFullOfficePlan,
      isOfficePlan, isSharedZonePlan, isPerDesk, extraDayPassDates, eligibleOffices, selectedOffice,
      unitAvailabilityMap, deskAvail, activeDesksCount, quote, hoursPerMonth, hoursCopy,
      overlappingRanges, nextFreeDate, firstBookableMonth, canProceed, disabledReason,
      insufficientGapNotice, occupiedClickNotice, extensionRejectNotice, initialOccupiedInfo,
      canDecDuration, canIncDuration, incDisabledTitle
    } = m;

    let officeDetailCardHtml = '';
    const selectedOfficeName = selectedOffice ? trSpace(selectedOffice) : '';
    if (isOfficePlan && selectedOffice && deskAvail) {
      const totalD = Number(deskAvail.total_desks || selectedOffice.total_desks || 1);
      const availD = Number(deskAvail.available_desks || 0);
      const maxOfficeDesks = Math.min(totalD, availD);
      const fullAvail = Boolean(deskAvail.full_office_available);

      if (isOfficeFixedDesk) {
        const deskUnitPrice = Number(plan.precio || 200);
        const team4Price = Number((db.getPlan('equipo-metrohub-4') || {}).precio || 780);
        const fullOfficePrice = Number(selectedOffice.monthly_price || 850);
        const show4DeskComparison = hasSelection && activeDesksCount >= 4 && !state.booking.officeDeskSuggestionDismissed;
        officeDetailCardHtml = `
          ${show4DeskComparison ? `
            <div class="plan-comparison-alert" role="status">
              <strong>${htmlEscape(t('booking.m.4desk_title', { office: selectedOfficeName, total: activeDesksCount * deskUnitPrice }))}</strong>
              <p>${htmlEscape(t('booking.m.4desk_intro'))}</p>
              <p>${t('booking.m.4desk_opts_html', { team: team4Price, save: (activeDesksCount * deskUnitPrice) - team4Price, full: fullOfficePrice })}</p>
              <div class="plan-comparison-actions">
                <button type="button" class="btn btn-primary btn-sm" onclick="window.startBookingOffice('${htmlEscape(selectedOffice.id)}', 'team_4', 'office-catalog')">${htmlEscape(t('booking.m.4desk_btn_team', { price: team4Price }))}</button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="window.startBookingOffice('${htmlEscape(selectedOffice.id)}', 'full', 'office-catalog')">${htmlEscape(t('booking.m.4desk_btn_full', { price: fullOfficePrice }))}</button>
                <button type="button" class="btn btn-outline btn-sm" onclick="window.dismissOfficeDeskSuggestion()">${htmlEscape(t('booking.m.4desk_btn_keep'))}</button>
              </div>
            </div>
          ` : ''}
          <div class="desk-inventory-card">
            <div class="desk-inventory-header">
              <div>
                <strong>${htmlEscape(t('booking.m.inv_fixed_title', { office: selectedOfficeName }))}</strong>
                <span class="desk-inventory-sub">${htmlEscape(t('booking.m.inv_fixed_sub'))}</span>
              </div>
              <span class="desk-availability-pill ${!hasSelection && availD === 0 ? 'is-empty' : (availD > 0 ? 'is-ok' : 'is-empty')}">
                ${htmlEscape(t('booking.m.inv_avail_desks', { avail: availD, total: totalD }))}
              </span>
            </div>
            ${hasSelection && maxOfficeDesks > 0 ? `
              <div class="desk-stepper-row">
                <div>
                  <strong>${htmlEscape(t('booking.m.inv_qty_in_office', { office: selectedOfficeName }))}</strong>
                  <small style="display:block; color:var(--color-neutral-muted);">${htmlEscape(t('booking.m.inv_qty_sub', { price: deskUnitPrice, hours: 8 * activeDesksCount }))}</small>
                </div>
                <div class="persons-stepper-control desk-stepper-control">
                  <button type="button" class="btn-person-step" onclick="window.stepBookingDesks(-1, ${maxOfficeDesks})" ${activeDesksCount <= 1 ? 'disabled' : ''} aria-label="${htmlEscape(t('booking.m.dec_desks_aria'))}">-</button>
                  <span class="persons-count-num">${activeDesksCount}</span>
                  <button type="button" class="btn-person-step" onclick="window.stepBookingDesks(1, ${maxOfficeDesks})" ${activeDesksCount >= maxOfficeDesks ? 'disabled' : ''} aria-label="${htmlEscape(t('booking.m.inc_desks_aria'))}">+</button>
                </div>
              </div>
            ` : ''}
          </div>
        `;
      } else if (isOfficeTeam4) {
        officeDetailCardHtml = `
          <div class="desk-inventory-card">
            <div class="desk-inventory-header">
              <div>
                <strong>${htmlEscape(t('booking.m.inv_team4_title', { office: selectedOfficeName, price: Number(plan.precio || 780) }))}</strong>
                <span class="desk-inventory-sub">${htmlEscape(t('booking.m.inv_team4_sub', { total: totalD }))}</span>
              </div>
              <span class="desk-availability-pill ${!hasSelection ? 'is-neutral' : (fullAvail ? 'is-ok' : 'is-empty')}">
                ${htmlEscape(!hasSelection ? t('booking.m.select_a_period') : (fullAvail ? t('booking.m.all_desks_free', { total: totalD }) : t('booking.m.only_n_free', { avail: availD, total: totalD })))}
              </span>
            </div>
          </div>
        `;
      } else {
        officeDetailCardHtml = `
          <div class="desk-inventory-card">
            <div class="desk-inventory-header">
              <div>
                <strong>${htmlEscape(t('booking.m.inv_full_title', { office: selectedOfficeName, price: Number(selectedOffice.monthly_price || 550).toLocaleString('en-US') }))}</strong>
                <span class="desk-inventory-sub">${htmlEscape(t('booking.m.inv_full_sub'))}</span>
              </div>
              <span class="desk-availability-pill ${!hasSelection ? 'is-neutral' : (fullAvail ? 'is-ok' : 'is-empty')}">
                ${htmlEscape(!hasSelection ? t('booking.m.select_a_period') : (fullAvail ? t('booking.m.avail_whole_period') : t('booking.m.busy_these_dates')))}
              </span>
            </div>
          </div>
        `;
      }
    }

    // Prioridad única de avisos encima del calendario (sin duplicación ni ruido)
    let officeUnavailableBannerHtml = '';
    let gapNoticeHtml = '';

    if (insufficientGapNotice && selectedOffice) {
      const gap = insufficientGapNotice;
      const daysLabel = gap.freeDaysCount === 1 ? t('booking.m.day_one') : t('booking.m.day_many', { count: gap.freeDaysCount });
      const gapDesc = gap.nextBlockStart
        ? t('booking.m.gap_desc_booked', { start: formatIsoSlash(gap.firstFreeDate), end: formatIsoSlash(gap.lastFreeDate), days: daysLabel, next: formatIsoSlash(gap.nextBlockStart) })
        : t('booking.m.gap_desc_plain', { start: formatIsoSlash(gap.firstFreeDate), end: formatIsoSlash(gap.lastFreeDate), days: daysLabel });
      const waMsg = t('booking.m.gap_wa_msg', { office: selectedOfficeName, start: formatIsoSlash(gap.firstFreeDate), end: formatIsoSlash(gap.lastFreeDate), days: daysLabel });
      const waHref = `https://wa.me/584129524091?text=${encodeURIComponent(waMsg)}`;
      gapNoticeHtml = `
        <div class="monthly-gap-notice" role="status">
          <div class="monthly-gap-notice-head">
            <span class="monthly-gap-notice-icon" aria-hidden="true">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </span>
            <div class="monthly-gap-notice-copy">
              <strong>${htmlEscape(t('booking.m.gap_title', { office: selectedOfficeName }))}</strong>
              <p>${htmlEscape(gapDesc)}</p>
            </div>
          </div>
          <div class="monthly-gap-notice-actions">
            <a class="btn-gap-whatsapp" href="${waHref}" target="_blank" rel="noopener">
              ${getIcon('whatsapp', 15)}
              <span>${htmlEscape(t('booking.m.gap_wa_btn'))}</span>
            </a>
            ${gap.nextMonthlyFreeDate ? `
              <button type="button" class="btn-gap-next-date" onclick="window.applyMonthlyQuickStartDate('${gap.nextMonthlyFreeDate}')">
                ${htmlEscape(t('booking.m.gap_next_btn'))}
              </button>
            ` : ''}
          </div>
        </div>
      `;
    } else if (extensionRejectNotice) {
      gapNoticeHtml = `
        <div class="monthly-extension-notice" role="alert">
          <span class="monthly-extension-notice-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </span>
          <span>${htmlEscape(extensionRejectNotice)}</span>
        </div>
      `;
    } else if (occupiedClickNotice && selectedOffice) {
      const occRangesText = formatMergedRangesEs(occupiedClickNotice.ranges);
      const nextBookLabel = firstBookableMonth ? formatMonthLabel(firstBookableMonth.monthKey) : '';
      const nextBookIso = firstBookableMonth ? firstBookableMonth.firstBookableDate : null;
      officeUnavailableBannerHtml = `
        <div class="office-unavail-banner is-compact-info" role="status">
          <div class="office-unavail-head">
            <span class="office-unavail-icon" aria-hidden="true">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
                <line x1="9.5" y1="14.5" x2="14.5" y2="19.5"></line>
                <line x1="14.5" y1="14.5" x2="9.5" y2="19.5"></line>
              </svg>
            </span>
            <div class="office-unavail-copy">
              <strong>${htmlEscape(t('booking.m.occ_month_unavail', { month: occupiedClickNotice.monthLabel, office: selectedOfficeName }))}</strong>
              <p>${htmlEscape(t('booking.m.occ_ranges_line', { office: selectedOfficeName, ranges: occRangesText }))}</p>
            </div>
          </div>
          ${(nextBookIso || occupiedClickNotice.altFreeOffices.length) ? `
            <div class="office-unavail-actions">
              ${nextBookIso ? `
                <button type="button" class="btn-unavail-quick" onclick="window.applyMonthlyQuickStartDate('${nextBookIso}')">
                  ${htmlEscape(t('booking.m.go_next_free_month', { month: nextBookLabel }))}
                </button>
              ` : ''}
              ${occupiedClickNotice.altFreeOffices.length ? `
                <div class="unavail-alt-offices">
                  <span>${htmlEscape(t('booking.m.also_free_in_month', { month: occupiedClickNotice.monthLabel }))}</span>
                  <div class="unavail-alt-chips">
                    ${occupiedClickNotice.altFreeOffices.map(u => `
                      <button type="button" class="unavail-alt-chip" onclick="window.selectMonthlyUnit('${htmlEscape(u.id)}')">
                        ${htmlEscape(trSpace(u))}${isFullOfficePlan ? ` · $${Number(u.monthly_price || 550).toLocaleString('en-US')}` : ''}
                      </button>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>
      `;
    } else if (initialOccupiedInfo && selectedOffice) {
      const nextBookLabel = initialOccupiedInfo.firstBookableMonth
        ? formatMonthLabel(initialOccupiedInfo.firstBookableMonth.monthKey)
        : '';
      const nextBookIso = initialOccupiedInfo.firstBookableMonth
        ? initialOccupiedInfo.firstBookableMonth.firstBookableDate
        : null;
      officeUnavailableBannerHtml = `
        <div class="monthly-occupied-info-banner" role="status">
          <div class="monthly-occupied-info-head">
            <span class="monthly-occupied-info-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
            </span>
            <p class="monthly-occupied-info-text">
              <strong>${htmlEscape(t('booking.m.occ_ranges_line', { office: selectedOfficeName, ranges: initialOccupiedInfo.rangesText }))}</strong>
            </p>
          </div>
          ${(nextBookIso || initialOccupiedInfo.freeOtherOffices.length) ? `
            <div class="office-unavail-actions">
              ${nextBookIso ? `
                <button type="button" class="btn-unavail-quick" onclick="window.applyMonthlyQuickStartDate('${nextBookIso}')">
                  ${htmlEscape(t('booking.m.go_next_free_month', { month: nextBookLabel }))}
                </button>
              ` : ''}
              ${initialOccupiedInfo.freeOtherOffices.length ? `
                <div class="unavail-alt-offices">
                  <span>${htmlEscape(t('booking.m.also_free_dates'))}</span>
                  <div class="unavail-alt-chips">
                    ${initialOccupiedInfo.freeOtherOffices.map(u => `
                      <button type="button" class="unavail-alt-chip" onclick="window.selectMonthlyUnit('${htmlEscape(u.id)}')">
                        ${htmlEscape(trSpace(u))}${isFullOfficePlan ? ` · $${Number(u.monthly_price || 550).toLocaleString('en-US')}` : ''}
                      </button>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>
      `;
    } else if (hasSelection && isOfficePlan && selectedOffice && !canProceed) {
      const availD = Number((deskAvail && deskAvail.available_desks) || 0);
      const totalD = Number((deskAvail && deskAvail.total_desks) || selectedOffice.total_desks || 1);
      const freeOtherOffices = eligibleOffices.filter(u => u.id !== selectedOffice.id && unitAvailabilityMap[u.id] && !unitAvailabilityMap[u.id].isBusy);
      const rangeDetailText = overlappingRanges.length
        ? t('booking.m.booked_ranges', { ranges: formatMergedRangesEs(overlappingRanges) })
        : (isOfficeFixedDesk
          ? t('booking.m.all_desks_busy', { office: selectedOfficeName })
          : t('booking.m.active_booking_exists'));
      const nextFreeCopy = nextFreeDate
        ? t('booking.m.next_free_date', { date: formatDateLong(nextFreeDate) })
        : '.';
      const bannerTitle = isOfficeFixedDesk
        ? t('booking.m.no_desks_in_office', { office: selectedOfficeName })
        : t('booking.m.office_busy_period', { office: selectedOfficeName });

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
              <p>${htmlEscape(rangeDetailText + nextFreeCopy)}${isOfficeTeam4 && availD > 0 ? htmlEscape(t('booking.m.remaining_ind_desks', { avail: availD, total: totalD })) : ''}</p>
            </div>
          </div>
          ${(nextFreeDate || freeOtherOffices.length || (isOfficeTeam4 && availD > 0)) ? `
            <div class="office-unavail-actions">
              ${nextFreeDate ? `
                <button type="button" class="btn-unavail-quick" onclick="window.applyMonthlyQuickStartDate('${nextFreeDate}')">
                  ${htmlEscape(t('booking.m.start_on_date', { date: formatDateLong(nextFreeDate) }))}
                </button>
              ` : ''}
              ${(isOfficeTeam4 && availD > 0) ? `
                <button type="button" class="btn-unavail-quick is-secondary" onclick="window.startBookingOffice('${htmlEscape(selectedOffice.id)}', 'fixed_desk')">
                  ${htmlEscape(t('booking.m.rent_fixed_desk_btn'))}
                </button>
              ` : ''}
              ${freeOtherOffices.length ? `
                <div class="unavail-alt-offices">
                  <span>${htmlEscape(t('booking.m.also_free_dates'))}</span>
                  <div class="unavail-alt-chips">
                    ${freeOtherOffices.map(u => `
                      <button type="button" class="unavail-alt-chip" onclick="window.selectMonthlyUnit('${htmlEscape(u.id)}')">
                        ${htmlEscape(trSpace(u))}${isFullOfficePlan ? ` · $${Number(u.monthly_price || 550).toLocaleString('en-US')}` : ''}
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

    let crossYearBannerHtml = '';
    if (state.booking.hasUserPickedStart && hasSelection && startMonth) {
      const startYear = Number(startMonth.slice(0, 4));
      if (startYear !== activeYear) {
        const sMonthIdx = Number(startMonth.slice(5, 7)) - 1;
        const startShort = `${i18n ? i18n.getMonthName(sMonthIdx, true) : (MONTHLY_CAL_SHORT_ES[sMonthIdx] || '')} ${startYear}`;
        const hint = activeYear > startYear
          ? t('booking.m.cross_year_extend', { year: activeYear })
          : t('booking.m.cross_year_move', { year: activeYear });
        crossYearBannerHtml = `
          <div class="monthly-cross-year-strip" role="status">
            <span>${t('booking.m.cross_year_active_html', { start: htmlEscape(startShort), hint: htmlEscape(hint) })}</span>
            <button type="button" class="monthly-cross-year-jump" onclick="window.setMonthlyCalendarYear(${startYear})">${htmlEscape(t('booking.m.go_to_year', { year: startYear }))}</button>
          </div>
        `;
      }
    }

    const monthsUnitWord = durationMonths === 1 ? t('booking.side.month_one') : t('booking.side.month_many');
    const selectionStripHtml = hasSelection ? `
      <div class="monthly-selection-strip" role="status" aria-live="polite">
        <span class="monthly-selection-strip-text">
          ${t('booking.m.selected_period_html', { start: htmlEscape(formatIsoSlash(startDate)), end: htmlEscape(formatIsoSlash(endDate)), months: durationMonths, unit: htmlEscape(monthsUnitWord) })}
        </span>
        <div class="monthly-duration-stepper" role="group" aria-label="${htmlEscape(t('booking.m.dur_stepper_aria'))}">
          <button type="button" class="monthly-dur-btn" onclick="window.stepMonthlyDuration(-1)" ${canDecDuration ? '' : 'disabled'} aria-label="${htmlEscape(t('booking.m.dec_1m_aria'))}">${htmlEscape(t('booking.m.minus_1m'))}</button>
          <button type="button" class="monthly-dur-btn" onclick="window.stepMonthlyDuration(1)" ${canIncDuration ? '' : 'disabled'}${incDisabledTitle ? ` title="${htmlEscape(incDisabledTitle)}"` : ''} aria-label="${htmlEscape(t('booking.m.inc_1m_aria'))}">${htmlEscape(t('booking.m.plus_1m'))}</button>
        </div>
      </div>
    ` : `
      <div class="monthly-selection-strip is-empty">
        <span class="monthly-selection-strip-text">${htmlEscape(t('booking.m.empty_strip'))}</span>
      </div>
    `;

    const sidebarUnavailableNote = (!canProceed && hasSelection)
      ? (overlappingRanges.length
        ? t('booking.m.side_occ_from_to', { start: formatIsoSlash(overlappingRanges[0].start), end: formatIsoSlash(overlappingRanges[0].end) })
        : (isOfficePlan && selectedOffice
          ? t('booking.m.side_office_unavail', { office: selectedOfficeName })
          : t('booking.m.side_no_avail')))
      : (!hasSelection
        ? t('booking.m.side_pick_1m_hint')
        : '');

    const extraMonthsLabel = formatExtraDayPassMonthsLabel(extraDayPassDates);
    const depositAmountSidebar = hasSelection ? getRefundableDepositAmount(state.booking) : 0;
    const selectedOfficeThumb = selectedOffice ? (getOfficePhotoSet(selectedOffice)[0] || '') : '';
    const desksWord = activeDesksCount === 1 ? t('booking.side.desk_one') : t('booking.side.desk_many');

    const sidebarHtml = `
      <div class="selection-sidebar-header">
        <h3 class="selection-sidebar-title">${htmlEscape(t('booking.side.title'))}</h3>
      </div>
      ${selectedOffice ? `
        <div class="selection-office-mini">
          ${selectedOfficeThumb ? `<img src="${htmlEscape(selectedOfficeThumb)}" alt="${htmlEscape(selectedOfficeName)}" class="selection-office-mini-thumb" />` : ''}
          <div class="selection-office-mini-copy">
            <strong>${htmlEscape(selectedOfficeName)}${isFullOfficePlan ? htmlEscape(t('booking.side.exclusive_use')) : ''}</strong>
            <span>${htmlEscape(formatOfficeCapacityRange(selectedOffice))}</span>
          </div>
        </div>
      ` : `
        <div class="selection-detail-item">
          <span class="selection-detail-label">${htmlEscape(t('booking.side.membership'))}</span>
          <span class="selection-detail-val">${htmlEscape(trPlan(plan))}</span>
        </div>
      `}
      ${(isSharedZonePlan || isOfficeFixedDesk) ? `
        <div class="selection-detail-item">
          <span class="selection-detail-label">${htmlEscape(t('booking.side.desks_label'))}</span>
          <span class="selection-detail-val">${htmlEscape(activeDesksCount === 1 ? t('booking.side.desk_fixed_one') : t('booking.side.desk_fixed_many', { count: activeDesksCount }))}</span>
        </div>
      ` : ''}
      <div class="selection-period-block">
        <span class="selection-detail-label">${htmlEscape(t('booking.side.exact_period'))}</span>
        <span class="selection-period-chip ${hasSelection ? '' : 'is-empty'}">
          ${hasSelection
            ? `${htmlEscape(formatIsoSlash(startDate))} → ${htmlEscape(formatIsoSlash(endDate))} · ${durationMonths} ${htmlEscape(monthsUnitWord)}`
            : htmlEscape(t('booking.side.no_dates_selected'))}
        </span>
      </div>
      ${quote.extraDayPassCount > 0 ? `
        <div class="selection-detail-item" style="flex-direction: column; align-items: flex-start;">
          <span class="selection-detail-label">${htmlEscape(t('booking.side.extra_daypass_days', { count: quote.extraDayPassCount }))}</span>
          <div style="font-size: 0.76rem; color: var(--color-neutral-dark); margin-top: 2px;">
            ${htmlEscape(extraDayPassDates.join(', '))}
          </div>
        </div>
      ` : ''}
      ${hasSelection && hoursPerMonth > 0 ? `
        <div class="selection-benefit-card">
          <strong>${htmlEscape(t('booking.side.hour_wallet'))}</strong> ${htmlEscape(hoursCopy)}
        </div>
      ` : ''}
      <div class="selection-price-box">
        ${hasSelection ? `
          <div class="selection-price-line">
            <span>${htmlEscape(isPerDesk
              ? `${activeDesksCount} ${desksWord} × $${quote.unitMonthlyPrice.toFixed(0)} × ${durationMonths} ${monthsUnitWord}:`
              : t('booking.side.subtotal_months', { count: durationMonths, unit: monthsUnitWord }))}</span>
            <span>$${quote.monthlySubtotal.toFixed(2)}</span>
          </div>
          ${quote.extraDayPassCount > 0 ? `
            <div class="selection-price-line">
              <span>${htmlEscape(t('booking.side.extra_daypass_days', { count: `${quote.extraDayPassCount} × $${quote.extraDayPassUnitPrice} · ${extraMonthsLabel}` }))}</span>
              <span>$${quote.extraDayPassSubtotal.toFixed(2)}</span>
            </div>
            <div class="selection-price-line" style="font-weight: 600; border-top: 1px dashed var(--color-neutral-border); padding-top: 6px; margin-top: 4px;">
              <span>${htmlEscape(t('booking.side.subtotal'))}</span>
              <span>$${quote.subtotal.toFixed(2)}</span>
            </div>
          ` : ''}
          <div class="selection-price-line">
            <span>${htmlEscape(t('booking.side.vat_line', { pct: quote.ivaAlicuota }))}</span>
            <span>+$${quote.ivaMonto.toFixed(2)}</span>
          </div>
          <div class="selection-price-line total-line">
            <span>${htmlEscape(t('booking.side.total_usd'))}</span>
            <span class="selection-price-amount">$${quote.total.toFixed(2)}</span>
          </div>
        ` : `
          <div class="selection-price-line total-line" style="border-top: none; margin-top: 0; padding-top: 0;">
            <span>${htmlEscape(t('booking.side.total_usd'))}</span>
            <span class="selection-price-amount">$0.00</span>
          </div>
        `}
      </div>
      ${depositAmountSidebar > 0 ? `
        <p class="selection-deposit-note">${htmlEscape(t('booking.side.deposit_note', { amount: depositAmountSidebar.toFixed(2) }))}</p>
      ` : ''}
      ${sidebarUnavailableNote ? `<p class="selection-unavailable-note">${htmlEscape(sidebarUnavailableNote)}</p>` : ''}
      <button type="button" class="btn btn-primary selection-cta-btn ${canProceed ? '' : 'is-blocked'}" style="width: 100%; margin-top: 0.25rem;" onclick="window.advanceStep()" ${canProceed ? '' : 'disabled'}>
        ${canProceed ? htmlEscape(t('booking.side.continue_quote')) : htmlEscape(disabledReason)}
      </button>
    `;

    // --- BLOQUE ZONA COMPARTIDA (DINÁMICO Y SINCRONIZADO EN CADA PARCHE DOM) ---
    let sharedZoneBlockHtml = '';
    if (isSharedZonePlan && deskAvail) {
      const totalD = Math.max(Number(deskAvail.total_desks || getSharedZoneTotalDesks()), 1);
      const occD = Math.max(Number(deskAvail.occupied_desks || 0), 0);
      const availD = Math.max(Number(deskAvail.available_desks || 0), 0);
      const team6Plan = db.getPlan('equipo-metrohub-6');
      const team6Price = team6Plan && team6Plan.precio != null ? Number(team6Plan.precio) : 850;
      const indUnitPrice = Number(plan.precio || 180);

      const showTeam6Suggestion = isSharedDeskIndividual && activeDesksCount >= 5 && (activeDesksCount * indUnitPrice) > team6Price && !state.booking.sharedZoneSuggestionDismissed;
      const suggestionHtml = showTeam6Suggestion ? `
        <div class="plan-comparison-alert" role="status">
          <strong>${htmlEscape(t('booking.m.team6_save_title'))}</strong>
          <p>${t('booking.m.team6_save_p1_html', {
            count: activeDesksCount,
            indTotal: (activeDesksCount * indUnitPrice).toLocaleString('en-US'),
            teamPrice: team6Price,
            save: ((activeDesksCount * indUnitPrice) - team6Price).toLocaleString('en-US')
          })}</p>
          <p>${t('booking.m.team6_save_p2_html')}</p>
          <div class="plan-comparison-actions">
            <button type="button" class="btn btn-primary" onclick="window.switchSharedZoneToTeam6()">${htmlEscape(t('booking.m.team6_btn_switch', { price: team6Price }))}</button>
            <button type="button" class="btn btn-outline" onclick="window.dismissSharedZoneSuggestion()">${htmlEscape(t('booking.m.team6_btn_keep'))}</button>
          </div>
        </div>
      ` : '';

      const team6ShortageHtml = (isSharedTeam6 && availD > 0 && availD < 6) ? `
        <div class="social-event-alert-banner" role="status">
          <div class="social-event-alert-title">${htmlEscape(t('booking.m.shared_partial_title'))}</div>
          <p class="social-event-alert-note" style="margin:0;">${t('booking.m.shared_partial_body_html', { occ: occD, avail: availD })}</p>
        </div>
      ` : '';

      const maxSelectable = isSharedTeam6 ? Math.min(6, totalD, availD) : Math.min(totalD, availD);
      const periodSubText = hasSelection && startDate && endDate
        ? formatDateRange(startDate, endDate)
        : t('booking.m.pick_month_exact_avail');

      sharedZoneBlockHtml = `
        ${suggestionHtml}
        ${team6ShortageHtml}
        <div class="desk-inventory-card">
          <div class="desk-inventory-header">
            <div>
              <strong>${htmlEscape(t('booking.m.shared_inv_title'))}</strong>
              <span class="desk-inventory-sub">${htmlEscape(periodSubText)}</span>
            </div>
            <span class="desk-availability-pill ${availD > 0 ? 'is-ok' : 'is-empty'}">
              ${htmlEscape(t('booking.m.shared_avail_pill', { avail: availD, total: totalD }))}
            </span>
          </div>
          ${availD === 0 ? `
            <div class="auth-denied-box" style="margin-top:0.75rem;">
              <strong>${htmlEscape(t('booking.m.shared_none_title'))}</strong>
              <p style="margin:0.25rem 0 0;">${htmlEscape(t('booking.m.shared_none_body'))}</p>
            </div>
          ` : `
            <div class="desk-stepper-row">
              <div>
                <strong>${htmlEscape(isSharedTeam6 ? t('booking.m.shared_how_many_team') : t('booking.m.shared_how_many_ind'))}</strong>
                <small style="display:block; color:var(--color-neutral-muted);">
                  ${htmlEscape(isSharedTeam6
                    ? t('booking.m.shared_sub_team', { max: maxSelectable })
                    : t('booking.m.shared_sub_ind', { price: indUnitPrice, hours: 4 * activeDesksCount }))}
                </small>
              </div>
              <div class="persons-stepper-control desk-stepper-control">
                <button type="button" class="btn-person-step" onclick="window.stepBookingDesks(-1, ${maxSelectable})" ${activeDesksCount <= 1 ? 'disabled' : ''} aria-label="${htmlEscape(t('booking.m.dec_desks_aria'))}">-</button>
                <span class="persons-count-num">${activeDesksCount}</span>
                <button type="button" class="btn-person-step" onclick="window.stepBookingDesks(1, ${maxSelectable})" ${activeDesksCount >= maxSelectable ? 'disabled' : ''} aria-label="${htmlEscape(t('booking.m.inc_desks_aria'))}">+</button>
              </div>
            </div>
          `}
        </div>
      `;
    }

    const hoursNoticeHtml = (!isOfficePlan && hasSelection && hoursPerMonth > 0)
      ? `<div class="daypass-strict-notice"><strong>${htmlEscape(t('booking.m.hours_wallet_title'))}</strong> ${htmlEscape(hoursCopy)}</div>`
      : '';

    return {
      officeDetailCardHtml,
      sharedZoneBlockHtml,
      hoursNoticeHtml,
      officeUnavailableBannerHtml,
      gapNoticeHtml,
      crossYearBannerHtml,
      selectionStripHtml,
      sidebarHtml
    };
  }

  function patchMonthlyStep2Dom() {
    const plan = state.booking.selectedPlanId ? db.getPlan(state.booking.selectedPlanId) : null;
    const gridEl = document.getElementById('monthly-calendar-grid');
    if (!plan || !gridEl) {
      renderBookingFlow();
      return;
    }

    const m = computeMonthlyStep2Model(plan);
    const {
      officeDetailCardHtml,
      sharedZoneBlockHtml,
      hoursNoticeHtml,
      officeUnavailableBannerHtml,
      gapNoticeHtml,
      crossYearBannerHtml,
      selectionStripHtml,
      sidebarHtml
    } = buildMonthlyDynamicFragments(m);

    // 1. Actualizar navegador de años sin reconstruir la vista
    const prevYearBtn = document.getElementById('monthly-year-nav-prev');
    const yearLabelEl = document.getElementById('monthly-year-nav-label');
    const nextYearBtn = document.getElementById('monthly-year-nav-next');
    if (prevYearBtn) prevYearBtn.disabled = m.activeYear <= m.minYear;
    if (yearLabelEl) yearLabelEl.textContent = String(m.activeYear);
    if (nextYearBtn) nextYearBtn.disabled = m.activeYear >= m.maxYear;

    // 2. Actualizar micro-cinta de cambio de año y tira de resumen + stepper
    const crossYearSlot = document.getElementById('monthly-cross-year-slot');
    if (crossYearSlot && crossYearSlot.dataset.lastHtml !== crossYearBannerHtml) {
      crossYearSlot.dataset.lastHtml = crossYearBannerHtml;
      crossYearSlot.innerHTML = crossYearBannerHtml;
    }
    const stripSlot = document.getElementById('monthly-selection-strip-slot');
    if (stripSlot && stripSlot.dataset.lastHtml !== selectionStripHtml) {
      stripSlot.dataset.lastHtml = selectionStripHtml;
      stripSlot.innerHTML = selectionStripHtml;
    }

    // 3. Actualizar cuadrícula de 12 meses (Enero → Diciembre) con cobertura proporcional solo en fechas disponibles
    gridEl.innerHTML = buildMonthlyCalendarCellsHtml(
      m.activeYear,
      m.availCtx,
      m.hasSelection,
      m.startMonth,
      m.startDate,
      m.endDate,
      m.insufficientGapNotice ? m.insufficientGapNotice.monthKey : null,
      m.occupiedClickNotice ? m.occupiedClickNotice.monthKey : null
    );

    // 4. Actualizar selector de día de inicio (solo fechas válidas; oculto cuando no hay selección)
    const startDayControl = document.getElementById('monthly-start-day-control');
    const daySelect = document.getElementById('monthly-start-day');
    const rangeSpan = document.getElementById('monthly-start-day-range');
    const closedNames = db.getBusinessHours().filter(h => !h.abierto).map(h => {
      const dName = t(`hours.day_${h.day}`);
      return isEn() ? `${dName}s` : `${dName.toLowerCase()}s`;
    });
    if (startDayControl) {
      startDayControl.hidden = !m.hasSelection;
    }
    if (daySelect) {
      if (!m.hasSelection || !m.startMonth) {
        daySelect.disabled = true;
        if (daySelect.dataset.startMonth !== '') {
          daySelect.dataset.startMonth = '';
          daySelect.innerHTML = '<option value="">—</option>';
        }
        daySelect.value = '';
      } else {
        daySelect.disabled = false;
        const startDayOptions = getValidMonthlyStartDays(m.startMonth, m.availCtx).slice();
        const activeDay = Number(state.booking.monthlyStartDay) || 1;
        if (startDayOptions.length && !startDayOptions.includes(activeDay) && !isDateBlockedForActiveContext(`${m.startMonth}-${String(activeDay).padStart(2, '0')}`, m.availCtx)) {
          startDayOptions.push(activeDay);
          startDayOptions.sort((a, b) => a - b);
        }
        const optKey = `${m.startMonth}:${startDayOptions.join(',')}`;
        if (daySelect.dataset.startMonth !== optKey) {
          daySelect.dataset.startMonth = optKey;
          daySelect.innerHTML = startDayOptions.map(day => `<option value="${day}">${day}</option>`).join('');
        }
        daySelect.value = String(startDayOptions.includes(activeDay) ? activeDay : (startDayOptions[0] || ''));
      }
    }
    if (rangeSpan) {
      rangeSpan.textContent = m.hasSelection
        ? `${formatDateRange(m.startDate, m.endDate)}${closedNames.length ? t('booking.m.closed_days_suffix', { days: closedNames.join(', ') }) : ''}`
        : '';
    }

    // 5. Actualizar tarjetas de oficinas desde la única fuente de verdad (unitAvailabilityMap)
    if (m.isOfficePlan) {
      document.querySelectorAll('.unit-slot-card[data-unit-id]').forEach(card => {
        const uid = card.dataset.unitId;
        const entry = m.unitAvailabilityMap[uid];
        if (!entry) return;
        const isSel = Boolean(m.selectedOffice && m.selectedOffice.id === uid);
        card.classList.toggle('is-selected', isSel);
        card.classList.toggle('is-busy-card', entry.isBusy);
        card.classList.toggle('is-available', !entry.isBusy);
        const pill = card.querySelector('.unit-avail-pill');
        if (pill) {
          pill.className = `unit-avail-pill ${entry.status === 'busy' ? 'is-busy' : (entry.status === 'partial' ? 'is-partial' : 'is-free')}`;
          pill.textContent = entry.label;
        }
      });
    }

    // 6. Actualizar banner de conflicto y aviso "Solo consulta" solo si cambió su contenido
    const bannerSlot = document.getElementById('monthly-unavail-banner-slot');
    if (bannerSlot && bannerSlot.dataset.lastHtml !== officeUnavailableBannerHtml) {
      bannerSlot.dataset.lastHtml = officeUnavailableBannerHtml;
      bannerSlot.innerHTML = officeUnavailableBannerHtml;
    }
    const gapSlot = document.getElementById('monthly-gap-banner-slot');
    if (gapSlot && gapSlot.dataset.lastHtml !== gapNoticeHtml) {
      gapSlot.dataset.lastHtml = gapNoticeHtml;
      gapSlot.innerHTML = gapNoticeHtml;
    }

    // 7. Actualizar detalle de oficina y bloque de Zona Compartida
    const detailSlot = document.getElementById('monthly-office-detail-slot');
    if (detailSlot && detailSlot.dataset.lastHtml !== officeDetailCardHtml) {
      detailSlot.dataset.lastHtml = officeDetailCardHtml;
      detailSlot.innerHTML = officeDetailCardHtml;
    }
    const sharedZoneSlot = document.getElementById('monthly-shared-zone-slot');
    if (sharedZoneSlot && sharedZoneSlot.dataset.lastHtml !== sharedZoneBlockHtml) {
      sharedZoneSlot.dataset.lastHtml = sharedZoneBlockHtml;
      sharedZoneSlot.innerHTML = sharedZoneBlockHtml;
    }
    const hoursNoticeSlot = document.getElementById('monthly-hours-notice-slot');
    if (hoursNoticeSlot && hoursNoticeSlot.dataset.lastHtml !== hoursNoticeHtml) {
      hoursNoticeSlot.dataset.lastHtml = hoursNoticeHtml;
      hoursNoticeSlot.innerHTML = hoursNoticeHtml;
    }

    // 8. Actualizar panel derecho TU SELECCIÓN y barra móvil
    const sidebarEl = document.getElementById('selection-sidebar-panel');
    if (sidebarEl) sidebarEl.innerHTML = sidebarHtml;

    const mobileVal = document.getElementById('mobile-bottom-total-val');
    const mobileBtn = document.getElementById('mobile-bottom-action-btn');
    if (mobileVal) mobileVal.textContent = `$${m.quote.total.toFixed(2)}`;
    if (mobileBtn) {
      mobileBtn.disabled = !m.canProceed;
      mobileBtn.classList.toggle('is-blocked', !m.canProceed);
      mobileBtn.textContent = m.canProceed ? t('booking.side.continue_quote') : m.disabledReason;
      mobileBtn.onclick = () => window.advanceStep();
    }

    // 9. Disparar consultas solo si falta caché (sin bucles ni falsos positivos de borde)
    if (m.isSharedZonePlan) {
      ensureSharedZoneMonthDesksLoaded(m.activeYear, m.currentMonth, m.maxMonth);
      if (m.hasSelection) {
        const endYr = m.endDate ? Number(m.endDate.slice(0, 4)) : m.activeYear;
        if (endYr && endYr !== m.activeYear && endYr <= m.maxYear) {
          ensureSharedZoneMonthDesksLoaded(endYr, m.currentMonth, m.maxMonth);
        }
        ensureDeskAvailabilityLoaded('shared_zone', 'espacio-compartido', m.startDate, m.endDate);
      }
    } else if (m.isOfficePlan && m.selectedOffice) {
      ensureUnitRangesLoaded(m.windowFrom, m.windowTo);
      if (m.isOfficeFixedDesk && db.hasLoadedUnitOccupiedRanges(m.windowFrom, m.windowTo)) {
        m.eligibleOffices.forEach(u => {
          ensureOfficeRangeDesksLoaded(u.id, m.allUnitRanges[u.id] || []);
        });
      }
    } else if ((m.isFreelancerFlex || m.isFreelancerPro) && m.hasSelection) {
      ensureSocialAreaStatusLoaded(m.startDate, m.endDate);
    }
  }

  function renderMonthlyPlanStep2(container, plan) {
    const m = computeMonthlyStep2Model(plan);
    const {
      availCtx, hasSelection, startDate, endDate, startMonth, endMonth,
      isFreelancerFlex, isFreelancerPro, isSharedDeskIndividual, isSharedTeam6, isSharedZonePlan,
      isOfficeFixedDesk, isFullOfficePlan, isOfficePlan, extraDayPassDates,
      todayIso, currentMonth, minYear, maxYear, maxMonth, availableYears, activeYear,
      windowFrom, windowTo, allUnitRanges, eligibleOffices, selectedOffice, unitAvailabilityMap,
      deskAvail, activeDesksCount, quote, hoursPerMonth, hoursCopy,
      canProceed, disabledReason, insufficientGapNotice, occupiedClickNotice
    } = m;

    const {
      officeDetailCardHtml,
      sharedZoneBlockHtml,
      hoursNoticeHtml,
      officeUnavailableBannerHtml,
      gapNoticeHtml,
      crossYearBannerHtml,
      selectionStripHtml,
      sidebarHtml
    } = buildMonthlyDynamicFragments(m);

    let socialEventsBannerHtml = '';
    if ((isFreelancerFlex || isFreelancerPro) && hasSelection) {
      const socialStatus = db.getCachedSocialAreaStatus(startDate, endDate);
      socialEventsBannerHtml = renderSocialEventsAlertBanner(socialStatus, []);
    }

    const startDayOptions = hasSelection && startMonth ? getValidMonthlyStartDays(startMonth, availCtx).slice() : [];
    const activeStartDay = Number(state.booking.monthlyStartDay) || 1;
    if (hasSelection && startMonth && startDayOptions.length && !startDayOptions.includes(activeStartDay) && !isDateBlockedForActiveContext(`${startMonth}-${String(activeStartDay).padStart(2, '0')}`, availCtx)) {
      startDayOptions.push(activeStartDay);
      startDayOptions.sort((a, b) => a - b);
    }
    const daySelectOptKey = hasSelection && startMonth ? `${startMonth}:${startDayOptions.join(',')}` : '';
    const closedNames = db.getBusinessHours().filter(h => !h.abierto).map(h => {
      const dName = t(`hours.day_${h.day}`);
      return isEn() ? `${dName}s` : `${dName.toLowerCase()}s`;
    });
    const monthlyCalendarHtml = `
      <div class="monthly-calendar">
        <div class="monthly-calendar-header">
          <div>
            <strong>${htmlEscape(t('booking.m.cal_title'))}</strong>
            <span>${htmlEscape(t('booking.m.cal_sub'))}</span>
          </div>
          <div class="monthly-calendar-header-actions">
            <div class="monthly-year-nav" role="group" aria-label="${htmlEscape(t('booking.m.year_nav_aria'))}">
              <button type="button" id="monthly-year-nav-prev" class="monthly-year-nav-btn" aria-label="${htmlEscape(t('booking.m.prev_year_aria'))}" onclick="window.stepMonthlyCalendarYear(-1)" ${activeYear <= minYear ? 'disabled' : ''}>‹</button>
              <span id="monthly-year-nav-label" class="monthly-year-nav-label" aria-live="polite">${activeYear}</span>
              <button type="button" id="monthly-year-nav-next" class="monthly-year-nav-btn" aria-label="${htmlEscape(t('booking.m.next_year_aria'))}" onclick="window.stepMonthlyCalendarYear(1)" ${activeYear >= maxYear ? 'disabled' : ''}>›</button>
            </div>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.resetMonthlyRange()">${htmlEscape(t('booking.m.reset_btn'))}</button>
          </div>
        </div>
        <div id="monthly-cross-year-slot">${crossYearBannerHtml}</div>
        <div id="monthly-selection-strip-slot">${selectionStripHtml}</div>
        <div class="monthly-calendar-grid" id="monthly-calendar-grid" role="group" aria-label="${htmlEscape(t('booking.m.grid_aria'))}">
          ${buildMonthlyCalendarCellsHtml(
            activeYear,
            availCtx,
            hasSelection,
            startMonth,
            startDate,
            endDate,
            insufficientGapNotice ? insufficientGapNotice.monthKey : null,
            occupiedClickNotice ? occupiedClickNotice.monthKey : null
          )}
        </div>
        <div class="monthly-calendar-legend" aria-label="${htmlEscape(t('booking.m.legend_aria'))}">
          <span><i class="leg-dot is-full-cov"></i>${htmlEscape(t('booking.m.leg_full'))}</span>
          <span><i class="leg-dot is-partial-cov"></i>${htmlEscape(t('booking.m.leg_partial'))}</span>
          <span><i class="leg-dot is-occupied"></i>${htmlEscape(t('booking.m.leg_occupied'))}</span>
          <span><i class="leg-dot is-gap"></i>${htmlEscape(t('booking.m.leg_gap'))}</span>
        </div>
        <div class="monthly-start-day-control" id="monthly-start-day-control" ${hasSelection ? '' : 'hidden'}>
          <label for="monthly-start-day">${htmlEscape(t('booking.m.start_day_label'))}</label>
          <select id="monthly-start-day" class="form-control" data-start-month="${htmlEscape(daySelectOptKey)}" onchange="window.setMonthlyStartDay(this.value)" ${hasSelection ? '' : 'disabled'}>
            ${hasSelection
              ? startDayOptions.map(day => `<option value="${day}" ${day === activeStartDay ? 'selected' : ''}>${day}</option>`).join('')
              : '<option value="">—</option>'}
          </select>
          <span id="monthly-start-day-range">${htmlEscape(hasSelection
            ? `${formatDateRange(startDate, endDate)}${closedNames.length ? t('booking.m.closed_days_suffix', { days: closedNames.join(', ') }) : ''}`
            : '')}</span>
        </div>
      </div>
    `;

    const extraChipsHtml = extraDayPassDates.map(d => `
      <span class="daypass-day-chip">
        ${htmlEscape(d)}
        <button type="button" onclick="window.toggleFlexExtraDayPassDate('${d}')" aria-label="${htmlEscape(t('booking.dp.remove_date_aria', { date: d }))}">×</button>
      </span>
    `).join('');

    const flexExtraPillText = state.booking.flexExtraDayPassEnabled
      ? (extraDayPassDates.length
        ? (extraDayPassDates.length === 1 ? t('booking.m.day_one') : t('booking.m.day_many', { count: extraDayPassDates.length }))
        : t('booking.flex.pill_active'))
      : t('booking.flex.pill_optional');

    const flexExtraSectionHtml = isFreelancerFlex ? `
      <div class="flex-extra-days-box">
        <button type="button" class="flex-extra-days-toggle" aria-expanded="${Boolean(state.booking.flexExtraDayPassEnabled)}" onclick="window.toggleFlexExtraDayPassPanel()">
          <span>${htmlEscape(t('booking.flex.toggle_label'))}</span>
          <span class="flex-extra-days-toggle-pill">${htmlEscape(flexExtraPillText)}</span>
        </button>
        ${state.booking.flexExtraDayPassEnabled ? `
          <div class="flex-extra-days-body">
            ${renderFlexExtraDayPassCalendar(startMonth || currentMonth, endMonth || currentMonth)}
            <div>
              <div class="daypass-chips-heading">
                <strong>${htmlEscape(t('booking.flex.selected_heading', { count: extraDayPassDates.length }))}</strong>
                <button type="button" class="btn btn-outline btn-sm" onclick="window.clearFlexExtraDayPassDates()" ${extraDayPassDates.length ? '' : 'disabled'}>${htmlEscape(t('booking.flex.clear_btn'))}</button>
              </div>
              <div class="daypass-days-chips">${extraChipsHtml || `<span style="font-size:0.78rem; color:var(--color-neutral-muted);">${htmlEscape(t('booking.flex.empty_hint'))}</span>`}</div>
            </div>
          </div>
        ` : ''}
      </div>
    ` : '';

    // --- BLOQUE OFICINAS PRIVADAS (ÚNICA FUENTE DE VERDAD: unitAvailabilityMap) ---
    let officeSelectorCardHtml = '';
    if (isOfficePlan) {
      const rateSuffix = isEn() ? '/mo + VAT' : '/mes + IVA';
      officeSelectorCardHtml = `
        <div class="booking-surface-card office-selector-block">
          <div class="booking-office-selector-head">
            <h2 class="booking-card-heading">${htmlEscape(isFullOfficePlan ? t('booking.m.select_private_office') : t('booking.m.select_mixed_office'))}</h2>
            <span class="booking-card-count">${eligibleOffices.length} ${htmlEscape(eligibleOffices.length === 1 ? t('booking.m.office_one') : t('booking.m.office_many'))}</span>
          </div>
          <div class="physical-units-grid">
            ${eligibleOffices.map(u => {
              const isSelected = selectedOffice && u.id === selectedOffice.id;
              const uPrice = Number(u.monthly_price || 550);
              const uThumb = getOfficePhotoSet(u)[0];
              const uName = trSpace(u);
              const entry = unitAvailabilityMap[u.id] || { status: 'free', label: t('booking.m.status_available'), isBusy: false };
              const pillCls = entry.status === 'busy' ? 'is-busy' : (entry.status === 'partial' ? 'is-partial' : 'is-free');
              const desksNum = Number(u.total_desks || 4);
              return `
                <div role="button" tabindex="0"
                  data-unit-id="${htmlEscape(u.id)}"
                  class="unit-slot-card unit-visual-card ${entry.isBusy ? 'is-busy-card' : 'is-available'} ${isSelected ? 'is-selected' : ''}"
                  onclick="window.selectMonthlyUnit('${htmlEscape(u.id)}')"
                  onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.selectMonthlyUnit('${htmlEscape(u.id)}');}">
                  <img class="unit-card-thumb" src="${htmlEscape(uThumb)}" alt="${htmlEscape(uName)}" loading="lazy" />
                  <div class="unit-card-content">
                    <div class="unit-card-top-row">
                      <span class="unit-slot-name">${htmlEscape(uName)}</span>
                      <span class="unit-avail-pill ${pillCls}">${htmlEscape(entry.label)}</span>
                    </div>
                    <span class="unit-card-price">
                      ${isFullOfficePlan ? `${htmlEscape(formatOfficeCapacityRange(u))} · $${uPrice.toLocaleString('en-US')}${htmlEscape(rateSuffix)}` : htmlEscape(t('booking.side.desk_fixed_many', { count: desksNum }))}
                    </span>
                    <div class="unit-card-bottom-row">
                      <span class="unit-slot-meta">${isFullOfficePlan ? htmlEscape(t('booking.m.exclusive_use')) : htmlEscape(formatOfficeCapacityRange(u))}</span>
                      <button type="button" class="unit-card-photos-link" onclick="event.stopPropagation(); window.openOfficePhotosLightbox('${htmlEscape(u.id)}')">${htmlEscape(t('booking.er.view_photos'))}</button>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="booking-step-shell">
        <div class="availability-grid-layout">
          <div class="availability-main-col">
            ${officeSelectorCardHtml}

            <div id="monthly-unavail-banner-slot">${officeUnavailableBannerHtml}</div>

            <div id="monthly-gap-banner-slot">${gapNoticeHtml}</div>

            ${monthlyCalendarHtml}

            <div id="monthly-office-detail-slot">${officeDetailCardHtml}</div>

            <div id="monthly-shared-zone-slot">${sharedZoneBlockHtml}</div>

            ${socialEventsBannerHtml}

            ${flexExtraSectionHtml}

            <div id="monthly-hours-notice-slot">${hoursNoticeHtml}</div>
          </div>

          <aside class="selection-sidebar-panel" id="selection-sidebar-panel">
            ${sidebarHtml}
          </aside>
        </div>

        <div class="booking-bottom-back-row">
          <button type="button" class="booking-back-inline-link" onclick="window.goBackFromAvailability()">
            ${htmlEscape(window.getBackFromAvailabilityLabel())}
          </button>
        </div>
      </div>
    `;

    const bannerSlot = document.getElementById('monthly-unavail-banner-slot');
    if (bannerSlot) bannerSlot.dataset.lastHtml = officeUnavailableBannerHtml;
    const gapSlot = document.getElementById('monthly-gap-banner-slot');
    if (gapSlot) gapSlot.dataset.lastHtml = gapNoticeHtml;
    const crossYearSlot = document.getElementById('monthly-cross-year-slot');
    if (crossYearSlot) crossYearSlot.dataset.lastHtml = crossYearBannerHtml;
    const stripSlot = document.getElementById('monthly-selection-strip-slot');
    if (stripSlot) stripSlot.dataset.lastHtml = selectionStripHtml;
    const detailSlot = document.getElementById('monthly-office-detail-slot');
    if (detailSlot) detailSlot.dataset.lastHtml = officeDetailCardHtml;
    const sharedZoneSlot = document.getElementById('monthly-shared-zone-slot');
    if (sharedZoneSlot) sharedZoneSlot.dataset.lastHtml = sharedZoneBlockHtml;
    const hoursNoticeSlot = document.getElementById('monthly-hours-notice-slot');
    if (hoursNoticeSlot) hoursNoticeSlot.dataset.lastHtml = hoursNoticeHtml;

    const mobileVal = document.getElementById('mobile-bottom-total-val');
    const mobileBtn = document.getElementById('mobile-bottom-action-btn');
    if (mobileVal) mobileVal.textContent = `$${quote.total.toFixed(2)}`;
    if (mobileBtn) {
      mobileBtn.disabled = !canProceed;
      mobileBtn.classList.toggle('is-blocked', !canProceed);
      mobileBtn.textContent = canProceed ? t('booking.side.continue_quote') : disabledReason;
      mobileBtn.onclick = () => window.advanceStep();
    }

    if (isSharedZonePlan) {
      ensureSharedZoneMonthDesksLoaded(activeYear, currentMonth, maxMonth);
      if (hasSelection) {
        const endYr = endDate ? Number(endDate.slice(0, 4)) : activeYear;
        if (endYr && endYr !== activeYear && endYr <= maxYear) {
          ensureSharedZoneMonthDesksLoaded(endYr, currentMonth, maxMonth);
        }
        ensureDeskAvailabilityLoaded('shared_zone', 'espacio-compartido', startDate, endDate);
      }
    } else if (isOfficePlan && selectedOffice) {
      ensureUnitRangesLoaded(windowFrom, windowTo);
      if (isOfficeFixedDesk && db.hasLoadedUnitOccupiedRanges(windowFrom, windowTo)) {
        eligibleOffices.forEach(u => {
          ensureOfficeRangeDesksLoaded(u.id, allUnitRanges[u.id] || []);
        });
      }
    } else if ((isFreelancerFlex || isFreelancerPro) && hasSelection) {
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
    if (document.getElementById('monthly-calendar-grid')) {
      patchMonthlyStep2Dom();
    } else {
      renderBookingFlow();
    }
  };

  window.switchSharedZoneToTeam6 = function() {
    const refStart = state.booking.selectedDate || getInitialDate();
    const refEnd = computeMonthlyEffectiveEndDate(refStart, state.booking.durationMonths || 1);
    const avail = normalizeSharedZoneDeskAvail(db.getCachedDeskAvailability('shared_zone', 'espacio-compartido', refStart, refEnd));
    state.booking.selectedPlanId = 'equipo-metrohub-6';
    const nextDesks = Math.min(Math.max(Number(state.booking.desksCount || 5), 1), Math.min(6, Number(avail.available_desks || 6)));
    state.booking.desksCount = nextDesks;
    state.booking.peopleCount = nextDesks;
    state.booking.sharedZoneSuggestionDismissed = false;
    renderBookingFlow();
  };

  window.dismissSharedZoneSuggestion = function() {
    state.booking.sharedZoneSuggestionDismissed = true;
    if (document.getElementById('monthly-calendar-grid')) {
      patchMonthlyStep2Dom();
    } else {
      renderBookingFlow();
    }
  };

  window.dismissOfficeDeskSuggestion = function() {
    state.booking.officeDeskSuggestionDismissed = true;
    if (document.getElementById('monthly-calendar-grid')) {
      patchMonthlyStep2Dom();
    } else {
      renderBookingFlow();
    }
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

  window.setMonthlyCalendarYear = function(year) {
    const { minYear, maxYear } = getMonthlyYearBounds();
    const targetYear = Number(year);
    if (!Number.isInteger(targetYear) || targetYear < minYear || targetYear > maxYear || state.booking.monthlyCalendarYear === targetYear) return;
    state.booking.monthlyCalendarYear = targetYear;
    state.booking.monthlyCalendarYearManual = true;
    if (document.getElementById('monthly-calendar-grid')) {
      patchMonthlyStep2Dom();
    } else {
      renderBookingFlow();
    }
  };

  window.stepMonthlyCalendarYear = function(delta) {
    const currentYear = Number(state.booking.monthlyCalendarYear) || getMonthlyYearBounds().minYear;
    window.setMonthlyCalendarYear(currentYear + Number(delta || 0));
  };

  window.selectMonthlyMonth = function(monthKey) {
    const plan = state.booking.selectedPlanId ? db.getPlan(state.booking.selectedPlanId) : null;
    const ctx = buildActiveAvailabilityContext(plan);
    if (monthKey < ctx.currentMonth || monthKey > ctx.maxMonth) return;

    const [yNum, mNum] = monthKey.split('-').map(Number);
    const mStatus = evaluateMonthStatus(yNum, mNum, ctx);
    if (mStatus.status === 'past_or_out') return;

    // 1. Clic en mes OCUPADO → jamás sombrea ni cambia la selección válida; muestra aviso informativo
    if (mStatus.status === 'occupied') {
      state.booking.occupiedClickMonthKey = monthKey;
      state.booking.insufficientGapMonthKey = null;
      state.booking.extensionRejectNotice = null;
      if (document.getElementById('monthly-calendar-grid')) {
        patchMonthlyStep2Dom();
      } else {
        renderBookingFlow();
      }
      return;
    }

    // 2. Clic en mes con días insuficientes ("Solo consulta") → jamás sombrea ni habilita cotización
    if (mStatus.status === 'insufficient_gap') {
      state.booking.insufficientGapMonthKey = monthKey;
      state.booking.occupiedClickMonthKey = null;
      state.booking.extensionRejectNotice = null;
      if (!state.booking.hasUserPickedStart) {
        state.booking.monthlyRangeStartMonth = null;
        state.booking.monthlyRangeEndMonth = null;
        state.booking.durationMonths = 0;
        state.booking.monthlySelectionCleared = true;
        state.booking.lockedStartDate = null;
        state.booking.selectedDate = null;
      }
      if (document.getElementById('monthly-calendar-grid')) {
        patchMonthlyStep2Dom();
      } else {
        renderBookingFlow();
      }
      return;
    }

    state.booking.insufficientGapMonthKey = null;
    state.booking.occupiedClickMonthKey = null;
    state.booking.extensionRejectNotice = null;
    state.booking.extensionRejectMeta = null;

    const applyFreshStart = targetMonth => {
      const validDays = getValidMonthlyStartDays(targetMonth, ctx);
      const chosenDay = validDays.length
        ? validDays[0]
        : (mStatus.firstBookableDate && mStatus.firstBookableDate.slice(0, 7) === targetMonth
          ? Number(mStatus.firstBookableDate.slice(8, 10))
          : (targetMonth === ctx.currentMonth ? Number(getInitialDate().slice(-2)) : 1));
      const chosenIso = `${targetMonth}-${String(chosenDay).padStart(2, '0')}`;
      if (!isRangeAvailableForActiveContext(chosenIso, computeMonthlyEffectiveEndDate(chosenIso, 1), ctx)) {
        return false;
      }
      state.booking.monthlyRangeStartMonth = targetMonth;
      state.booking.monthlyRangeEndMonth = targetMonth;
      state.booking.durationMonths = 1;
      state.booking.hasUserPickedStart = true;
      state.booking.monthlySelectionCleared = false;
      state.booking.monthlyStartDay = chosenDay;
      state.booking.lockedStartDate = chosenDay > 1 || mStatus.status === 'partial' ? chosenIso : null;
      state.booking.selectedDate = chosenIso;
      return true;
    };

    const startMonth = state.booking.monthlyRangeStartMonth;
    const currentDur = Number(state.booking.durationMonths) || 0;

    if (!state.booking.hasUserPickedStart || !startMonth || currentDur === 0) {
      applyFreshStart(monthKey);
    } else if (monthKey === startMonth && currentDur === 1) {
      // Clic en el mismo Inicio con duración 1 → deselecciona por completo
      state.booking.monthlyRangeStartMonth = null;
      state.booking.monthlyRangeEndMonth = null;
      state.booking.durationMonths = 0;
      state.booking.hasUserPickedStart = false;
      state.booking.monthlySelectionCleared = true;
      state.booking.lockedStartDate = null;
      state.booking.selectedDate = null;
    } else if (monthKey === startMonth && currentDur > 1) {
      // Clic en el mismo Inicio con duración > 1 → reduce a 1 mes manteniendo lockedStartDate
      state.booking.monthlyRangeEndMonth = startMonth;
      state.booking.durationMonths = 1;
    } else if (monthKey < startMonth) {
      // Clic en un mes anterior al Inicio → mueve el Inicio a ese mes
      applyFreshStart(monthKey);
    } else {
      // Clic para EXTENDER a un mes posterior: validar tope de 12 meses y rango exacto completo (incluyendo desborde)
      const candDur = monthDistance(startMonth, monthKey) + 1;
      if (candDur > MONTHLY_MAX_DURATION_MONTHS) {
        state.booking.extensionRejectMeta = { kind: 'max12' };
        state.booking.extensionRejectNotice = t('booking.m.max_12_months_notice');
      } else {
        const effStart = state.booking.lockedStartDate || state.booking.selectedDate;
        const candEnd = computeMonthlyEffectiveEndDate(effStart, candDur);
        const blocker = findFirstBlockingDateInRange(effStart, candEnd, ctx);

        if (blocker) {
          const monthLabelLoc = formatMonthLabel(monthKey);
          if (blocker.slice(0, 7) < monthKey) {
            // El mes clickeado está libre después de un bloqueo intermedio → tratar como nuevo Inicio limpio
            applyFreshStart(monthKey);
            state.booking.extensionRejectMeta = { kind: 'switched', monthKey, blocker };
            state.booking.extensionRejectNotice = t('booking.m.ext_blocked_switched', { month: monthLabelLoc, date: formatIsoSlash(blocker) });
          } else {
            // Mantener intacta la selección válida anterior sin pintar meses ocupados
            state.booking.extensionRejectMeta = { kind: 'kept', monthKey, blocker };
            state.booking.extensionRejectNotice = t('booking.m.ext_blocked_kept', { month: monthLabelLoc, date: formatIsoSlash(blocker) });
          }
        } else {
          if (!state.booking.lockedStartDate && effStart) {
            state.booking.lockedStartDate = effStart;
          }
          state.booking.monthlyRangeEndMonth = monthKey;
          state.booking.durationMonths = candDur;
        }
      }
    }

    if (state.booking.monthlyRangeStartMonth && state.booking.durationMonths > 0) {
      updateMonthlySelectedDate();
    }
    state.booking.lastMonthlyFetchKey = '';
    state.booking.lastSocialFetchKey = '';
    if (document.getElementById('monthly-calendar-grid')) {
      patchMonthlyStep2Dom();
    } else {
      renderBookingFlow();
    }
  };

  window.stepMonthlyDuration = function(delta) {
    if (!state.booking.monthlyRangeStartMonth || !state.booking.durationMonths) return;
    const plan = state.booking.selectedPlanId ? db.getPlan(state.booking.selectedPlanId) : null;
    const ctx = buildActiveAvailabilityContext(plan);
    const startMonth = state.booking.monthlyRangeStartMonth;
    const maxDur = Math.min(MONTHLY_MAX_DURATION_MONTHS, monthDistance(startMonth, ctx.maxMonth) + 1);
    const nextDur = Number(state.booking.durationMonths) + Number(delta || 0);
    if (nextDur < 1 || nextDur > maxDur) return;

    const effStart = state.booking.lockedStartDate || state.booking.selectedDate;
    const candEnd = computeMonthlyEffectiveEndDate(effStart, nextDur);
    if (delta > 0 && !isRangeAvailableForActiveContext(effStart, candEnd, ctx)) {
      return;
    }

    state.booking.insufficientGapMonthKey = null;
    state.booking.occupiedClickMonthKey = null;
    state.booking.extensionRejectNotice = null;
    state.booking.extensionRejectMeta = null;
    state.booking.hasUserPickedStart = true;
    if (!state.booking.lockedStartDate && effStart) {
      state.booking.lockedStartDate = effStart;
    }
    state.booking.durationMonths = nextDur;
    state.booking.monthlyRangeEndMonth = addMonthsToMonthKey(startMonth, nextDur - 1);
    updateMonthlySelectedDate();
    if (document.getElementById('monthly-calendar-grid')) {
      patchMonthlyStep2Dom();
    } else {
      renderBookingFlow();
    }
  };

  window.resetMonthlyRange = function() {
    state.booking.monthlyRangeStartMonth = null;
    state.booking.monthlyRangeEndMonth = null;
    state.booking.durationMonths = 0;
    state.booking.hasUserPickedStart = false;
    state.booking.monthlySelectionCleared = true;
    state.booking.lockedStartDate = null;
    state.booking.selectedDate = null;
    state.booking.insufficientGapMonthKey = null;
    state.booking.occupiedClickMonthKey = null;
    state.booking.extensionRejectNotice = null;
    state.booking.extensionRejectMeta = null;
    state.booking.lastMonthlyFetchKey = '';
    state.booking.lastDeskFetchKey = '';
    state.booking.lastSocialFetchKey = '';
    if (document.getElementById('monthly-calendar-grid')) {
      patchMonthlyStep2Dom();
    } else {
      renderBookingFlow();
    }
  };

  window.setMonthlyStartDay = function(day) {
    if (!state.booking.monthlyRangeStartMonth || !state.booking.durationMonths) return;
    const plan = state.booking.selectedPlanId ? db.getPlan(state.booking.selectedPlanId) : null;
    const ctx = buildActiveAvailabilityContext(plan);
    const validDays = getValidMonthlyStartDays(state.booking.monthlyRangeStartMonth, ctx);
    const parsed = Number.parseInt(day, 10);
    if (!Number.isFinite(parsed) || !validDays.includes(parsed)) return;

    const newStartIso = `${state.booking.monthlyRangeStartMonth}-${String(parsed).padStart(2, '0')}`;
    if (!isRangeAvailableForActiveContext(newStartIso, computeMonthlyEffectiveEndDate(newStartIso, 1), ctx)) {
      return;
    }

    // Si la duración actual excede la disponibilidad desde el nuevo día (por desborde), ajustarla sin tocar fechas ocupadas
    let nextDur = Math.max(Number(state.booking.durationMonths || 1), 1);
    while (nextDur > 1 && !isRangeAvailableForActiveContext(newStartIso, computeMonthlyEffectiveEndDate(newStartIso, nextDur), ctx)) {
      nextDur--;
    }

    state.booking.monthlyStartDay = parsed;
    state.booking.lockedStartDate = newStartIso;
    state.booking.selectedDate = newStartIso;
    state.booking.durationMonths = nextDur;
    state.booking.monthlyRangeEndMonth = addMonthsToMonthKey(state.booking.monthlyRangeStartMonth, nextDur - 1);
    state.booking.hasUserPickedStart = true;
    state.booking.insufficientGapMonthKey = null;
    state.booking.occupiedClickMonthKey = null;
    state.booking.extensionRejectNotice = null;
    state.booking.extensionRejectMeta = null;
    updateMonthlySelectedDate();
    state.booking.lastMonthlyFetchKey = '';
    state.booking.lastSocialFetchKey = '';
    if (document.getElementById('monthly-calendar-grid')) {
      patchMonthlyStep2Dom();
    } else {
      renderBookingFlow();
    }
  };

  window.selectMonthlyUnit = function(unitId) {
    if (state.booking.selectedUnitId === unitId) return;
    state.booking.selectedUnitId = unitId;
    state.booking.hasUserPickedStart = false;
    state.booking.lockedStartDate = null;
    state.booking.insufficientGapMonthKey = null;
    state.booking.occupiedClickMonthKey = null;
    state.booking.extensionRejectNotice = null;
    state.booking.extensionRejectMeta = null;
    state.booking.monthlyCalendarYearManual = false;
    state.booking.lastDeskFetchKey = '';
    const bounds = db.getPlanPeopleBounds(state.booking.selectedPlanId, unitId, state.booking.desksCount);
    state.booking.peopleCount = Math.min(Math.max(state.booking.peopleCount || bounds.defaultVal || bounds.min, bounds.min), bounds.max);
    if (document.getElementById('monthly-calendar-grid')) {
      patchMonthlyStep2Dom();
    } else {
      renderBookingFlow();
    }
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
    const weekDays = i18n ? i18n.getWeekdayLabels({ mondayFirst: true }) : ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const currentMonthLabel = formatMonthLabel(monthKey);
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
          ? `<small>${htmlEscape(t('hours.closed'))}</small>`
          : (isFullCapacity
            ? `<small>${htmlEscape(t('booking.dp.no_spots'))}</small>`
            : (isSelected ? `<small>${htmlEscape(t('booking.dp.included'))}</small>` : '')));
      calendarCells += `
        <button type="button"
          class="daypass-calendar-day ${isPast ? 'is-past-day' : ''} ${isSelected ? 'is-selected' : ''} ${!isOpen ? 'is-closed' : ''} ${isFullCapacity ? 'is-full-capacity' : ''} ${hasEvent ? 'has-social-event' : ''}"
          data-daypass-date="${dateKey}"
          ${isOpen ? `onclick="window.toggleDayPassDate('${dateKey}')"` : 'disabled'}
          aria-label="${htmlEscape(`${dateKey}${isSelected ? t('booking.dp.day_selected_aria') : ''}${isFullCapacity ? t('booking.dp.day_full_aria') : (!isOutOfRange && !isBusinessOpen ? t('booking.dp.day_closed_aria') : '')}${hasEvent ? t('booking.dp.day_event_aria') : ''}`)}">
          <span>${day}</span>
          ${hasEvent ? `<span class="calendar-event-badge">${htmlEscape(t('booking.dp.event_badge'))}</span>` : ''}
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
          <div class="date-strip-title">${htmlEscape(t('booking.dp.cal_title', { month: currentMonthLabel }))}</div>
          <div class="calendar-nav-controls">
            <button type="button" class="date-strip-nav-btn" onclick="window.shiftDayPassMonth(-1)" title="${htmlEscape(t('booking.room.cal_prev'))}" ${monthKey <= minMonth ? 'disabled' : ''}>‹</button>
            <button type="button" class="date-strip-nav-btn" onclick="window.shiftDayPassMonth(1)" title="${htmlEscape(t('booking.room.cal_next'))}" ${monthKey >= maxMonth ? 'disabled' : ''}>›</button>
          </div>
        </div>
        <div class="daypass-calendar-weekdays">
          ${weekDays.map(day => `<span>${htmlEscape(day)}</span>`).join('')}
        </div>
        <div class="daypass-calendar-grid">
          ${calendarCells}
        </div>
      </div>
    `;
  }

  function patchDayPassStep2Dom() {
    const recoSlot = document.getElementById('daypass-recommendation-slot');
    const chipsEl = document.getElementById('daypass-days-chips');
    const sidebarEl = document.getElementById('selection-sidebar-panel');
    if (!recoSlot || !chipsEl || !sidebarEl) {
      renderBookingFlow();
      return;
    }

    const extra = state.booking.extraRoom;
    const activeMonthKey = state.booking.dayPassCalendarMonth || (state.booking.selectedDate ? state.booking.selectedDate.slice(0, 7) : getCaracasDate().slice(0, 7));
    const { start: monthStart, end: monthEnd } = getMonthBounds(activeMonthKey);
    const socialStatus = db.getCachedSocialAreaStatus(monthStart, monthEnd);
    const selectedDayEvents = collectSocialEventsList(socialStatus, state.booking.dayPassDates);
    const socialEventsBannerHtml = renderSocialEventsAlertBanner(socialStatus, state.booking.dayPassDates);

    const quote = db.calculateDayPassQuote(
      state.booking.dayPassDates,
      extra.enabled ? extra : null
    );

    const dayPassReco = evaluateDayPassRecommendation(state.booking.dayPassDates, quote.ivaAlicuota);
    if (!dayPassReco) {
      state.booking.dismissedDayPassSuggestionTier = null;
      state.booking.dayPassComparisonDismissed = false;
    }
    const recoHtml = buildDayPassRecommendationHtml(dayPassReco);
    if (recoSlot.dataset.lastHtml !== recoHtml) {
      recoSlot.dataset.lastHtml = recoHtml;
      recoSlot.innerHTML = recoHtml;
    }

    const socialSlot = document.getElementById('daypass-social-events-slot');
    if (socialSlot && socialSlot.dataset.lastHtml !== socialEventsBannerHtml) {
      socialSlot.dataset.lastHtml = socialEventsBannerHtml;
      socialSlot.innerHTML = socialEventsBannerHtml;
    }

    // Actualizar estado seleccionado de las celdas del calendario sin destruirlo
    const includedTag = t('booking.dp.included');
    const selectedSet = new Set(state.booking.dayPassDates);
    document.querySelectorAll('.daypass-calendar-day[data-daypass-date]').forEach(btn => {
      if (btn.disabled) return;
      const dk = btn.dataset.daypassDate;
      const isSel = selectedSet.has(dk);
      btn.classList.toggle('is-selected', isSel);
      const small = btn.querySelector('small');
      if (isSel && !small) {
        const tag = document.createElement('small');
        tag.textContent = includedTag;
        btn.appendChild(tag);
      } else if (!isSel && small && (small.textContent === includedTag || small.textContent === 'Incluido' || small.textContent === 'Included')) {
        small.remove();
      }
    });

    // Actualizar chips
    const countEl = document.getElementById('daypass-chips-count');
    if (countEl) countEl.textContent = t('booking.dp.chips_title', { count: state.booking.dayPassDates.length });
    const clearBtn = document.getElementById('daypass-clear-btn');
    if (clearBtn) clearBtn.disabled = state.booking.dayPassDates.length === 0;
    const dateChips = state.booking.dayPassDates.slice().sort().map(d => `
      <span class="daypass-day-chip">
        ${htmlEscape(d)}
        <button type="button" onclick="window.toggleDayPassDate('${d}')" aria-label="${htmlEscape(t('booking.dp.remove_date_aria', { date: d }))}">×</button>
      </span>
    `).join('');
    chipsEl.innerHTML = dateChips || `<span class="booking-muted-empty">${htmlEscape(t('booking.dp.no_days_empty'))}</span>`;

    // Actualizar panel lateral TU SELECCIÓN y barra móvil
    const eligibleExtraSpaces = db.getSpaces(true).filter(s => ['beijing', 'londres', 'tokio', 'berlin'].includes(s.id));
    const extraSpace = db.getSpace(extra.spaceId) || eligibleExtraSpaces[0];
    const extraSpaceName = extraSpace ? trSpace(extraSpace) : t('booking.side.extra_room').replace(/:$/, '');
    const extraHoursCount = Object.values(extra.daysMap || {}).reduce((s, h) => s + (h ? h.length : 0), 0);
    const extraBreakdownDays = (extra.enabled && quote.extraRoomQuote && Array.isArray(quote.extraRoomQuote.daysBreakdown))
      ? quote.extraRoomQuote.daysBreakdown
      : [];
    const hasExtraRoomHours = extra.enabled && extraHoursCount > 0;
    const sidebarRecoPillHtml = (recoHtml && dayPassReco) ? `
      <div class="sidebar-flex-saving-pill">
        <span>💡 ${htmlEscape(dayPassReco.tier === 'flex'
          ? t('booking.dp.pill_save_flex', { month: dayPassReco.monthLabel })
          : t('booking.dp.pill_upgrade_pro', { month: dayPassReco.monthLabel }))}</span>
      </div>
    ` : '';

    sidebarEl.innerHTML = `
      <div class="selection-sidebar-header">
        <h3 class="selection-sidebar-title">${htmlEscape(t('booking.side.title'))}</h3>
      </div>
      <div class="selection-detail-item">
        <span class="selection-detail-label">${htmlEscape(t('booking.side.modality'))}</span>
        <span class="selection-detail-val">${htmlEscape(t('booking.side.daypass_social'))}<small class="selection-capacity-summary">${htmlEscape(hasExtraRoomHours ? t('booking.side.daypass_with_room') : t('booking.side.daypass_no_room'))}</small></span>
      </div>
      <div class="selection-detail-item" style="flex-direction: column; align-items: flex-start;">
        <span class="selection-detail-label">${htmlEscape(t('booking.side.selected_days', { count: quote.daysCount }))}</span>
        <div style="font-size: 0.78rem; color: var(--color-neutral-dark); margin-top: 2px;">
          ${htmlEscape(state.booking.dayPassDates.slice().sort().join(', ') || t('booking.side.none_yet'))}
        </div>
      </div>
      ${hasExtraRoomHours && extraSpace ? `
        <div class="selection-detail-item" style="flex-direction: column; align-items: flex-start;">
          <span class="selection-detail-label">${htmlEscape(t('booking.side.extra_room'))}</span>
          <span class="selection-detail-val" style="text-align:left;">
            ${htmlEscape(extraSpaceName)} (${extraHoursCount} ${htmlEscape(extraHoursCount === 1 ? t('booking.side.hour_singular') : t('booking.side.hour_plural'))})
            <small class="selection-capacity-summary">${extraBreakdownDays.map(d => `${formatIsoShort(d.date)} · ${d.hours.map(h => `${String(h).padStart(2, '0')}:00`).join(', ')}`).join(' · ')}</small>
          </span>
        </div>
      ` : ''}
      <div id="daypass-sidebar-reco-slot">${sidebarRecoPillHtml}</div>
      ${selectedDayEvents.length ? `
        <div class="sidebar-social-event-alert">
          <strong>${htmlEscape(t('booking.social_ev.sidebar_title'))}</strong>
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
                  <span>${htmlEscape(extraSpaceName)} (${formatIsoShort(d.date)} · ${d.hoursCount}h${htmlEscape(d.flatRateApplied ? t('booking.side.flat_short') : (d.offerApplied ? t('booking.side.disc_short') : ''))}):</span>
                  <span>$${Number(d.daySubtotal || 0).toFixed(2)}</span>
                </div>
              `).join('')
            : `
                <div class="selection-price-line">
                  <span>${htmlEscape(extraSpaceName)} (${extraHoursCount}h):</span>
                  <span>$${quote.extraRoomSubtotal.toFixed(2)}</span>
                </div>
              `
        ) : ''}
        <div class="selection-price-line">
          <span>${htmlEscape(t('booking.side.vat_line', { pct: quote.ivaAlicuota }))}</span>
          <span>+$${quote.ivaMonto.toFixed(2)}</span>
        </div>
        <div class="selection-price-line total-line">
          <span>${htmlEscape(t('booking.side.total_usd'))}</span>
          <span class="selection-price-amount">$${quote.total.toFixed(2)}</span>
        </div>
      </div>
      <button class="btn btn-primary" style="width: 100%; margin-top: 0.5rem;" onclick="window.advanceStep()" ${quote.daysCount ? '' : 'disabled'}>
        ${htmlEscape(quote.daysCount ? t('booking.side.continue_quote') : t('booking.side.pick_1_day'))}
      </button>
    `;

    const mobileVal = document.getElementById('mobile-bottom-total-val');
    const mobileBtn = document.getElementById('mobile-bottom-action-btn');
    if (mobileVal) mobileVal.textContent = `$${quote.total.toFixed(2)}`;
    if (mobileBtn) {
      mobileBtn.disabled = !quote.daysCount;
      mobileBtn.textContent = quote.daysCount ? t('booking.side.continue_quote') : t('booking.side.pick_1_day_short');
      mobileBtn.onclick = () => window.advanceStep();
    }
  }

  window.toggleDayPassDate = function(dateStr) {
    if (!db.isBusinessDayOpen(dateStr)) return;
    const prevMonth = state.booking.dayPassCalendarMonth;
    const list = state.booking.dayPassDates;
    const idx = list.indexOf(dateStr);
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(dateStr);
      list.sort();
    }
    state.booking.selectedDate = dateStr;
    const nextMonth = dateStr.slice(0, 7);
    state.booking.dayPassCalendarMonth = nextMonth;
    if (!evaluateDayPassRecommendation(state.booking.dayPassDates)) {
      state.booking.dismissedDayPassSuggestionTier = null;
      state.booking.dayPassComparisonDismissed = false;
    }
    if (prevMonth === nextMonth && document.getElementById('daypass-recommendation-slot')) {
      patchDayPassStep2Dom();
    } else {
      renderBookingFlow();
    }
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
    state.booking.dismissedDayPassSuggestionTier = null;
    if (document.getElementById('daypass-recommendation-slot')) {
      patchDayPassStep2Dom();
    } else {
      renderBookingFlow();
    }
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
    const labels = ranges.map(([a, b]) => t('booking.er.range_from_to', {
      start: `${String(a).padStart(2, '0')}:00`,
      end: `${String(b).padStart(2, '0')}:00`
    }));
    if (labels.length === 1) return labels[0];
    return `${labels.slice(0, -1).join(', ')}${t('booking.er.and_conj')}${labels[labels.length - 1]}`;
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
    const days = i18n ? i18n.getWeekdayLabels({ mondayFirst: false }) : ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const monthShort = i18n ? i18n.getMonthName(d.getMonth(), true) : ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'][d.getMonth()];
    return `${days[d.getDay()]} ${String(d.getDate()).padStart(2, '0')} ${monthShort}`;
  }

  window.openExtraRoomPhotosLightbox = function(spaceId) {
    const sp = db.getSpace(spaceId);
    if (!sp) return;
    const photos = getSpacePhotos(sp);
    if (!photos.length) return;
    const spName = trSpace(sp);
    const cap = t('home.rooms.max_ppl', { max: sp.capacidad_max || sp.cap_maxima || 15 });
    const items = photos.map((src, i) => ({
      src,
      title: photos.length > 1 ? `${spName} · ${t('gallery.shot_num', { num: i + 1 })}` : spName,
      spaceName: spName,
      description: trSpaceDesc(sp),
      capacity: cap,
      categoryLabel: trCat('Salas de Reuniones'),
      navType: null,
      navId: null
    }));
    state.lightbox = { open: true, items, index: 0, source: { type: 'extra-room', spaceId } };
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
    const weekDays = i18n ? i18n.getWeekdayLabels({ mondayFirst: true }) : ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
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
        micro = t('hours.closed');
      } else if (stats.status === 'full') {
        cls += ' is-full';
        micro = t('booking.er.status_full_fem');
      } else if (stats.status === 'partial') {
        cls += ' is-partial';
        micro = t('booking.er.status_partial');
      } else {
        cls += ' is-free';
      }
      if (isSel) cls += ' is-selected';
      if (hasPickedHours) cls += ' has-hours';

      const disabledAttr = (isOutOfRange || !isOpen) ? 'disabled' : '';
      const tip = (!isOutOfRange && stats.occupied && stats.occupied.length)
        ? ` title="${htmlEscape(t('booking.er.occ_tip', { ranges: formatOccupiedHourRanges(stats.occupied) }))}"`
        : '';

      cells += `
        <button type="button" class="${cls}" ${disabledAttr}${tip}
          onclick="window.changeExtraRoomDate('${dateStr}')"
          aria-label="${htmlEscape(`${dateStr}${micro ? ': ' + micro : ''}`)}" aria-pressed="${isSel}">
          <span class="er-cal-day">${dayNum}</span>
          ${micro ? `<span class="er-cal-micro">${htmlEscape(micro)}</span>` : (hasPickedHours ? `<span class="er-cal-micro is-picked">${daysMap[dateStr].length}h</span>` : '')}
        </button>
      `;
    }

    return `
      <div class="er-mini-calendar">
        <div class="er-cal-head">
          <button type="button" class="btn btn-outline btn-sm" onclick="window.stepExtraRoomCalendarMonth(-1)" ${calendarMonth <= minMonth ? 'disabled' : ''} aria-label="${htmlEscape(t('booking.room.cal_prev'))}">‹</button>
          <strong>${htmlEscape(formatMonthLabel(calendarMonth))}</strong>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.stepExtraRoomCalendarMonth(1)" ${calendarMonth >= maxMonth ? 'disabled' : ''} aria-label="${htmlEscape(t('booking.room.cal_next'))}">›</button>
        </div>
        <div class="er-cal-weekdays">${weekDays.map(w => `<span>${htmlEscape(w)}</span>`).join('')}</div>
        <div class="er-cal-grid">${cells}</div>
        <div class="monthly-calendar-legend" aria-label="${htmlEscape(t('booking.er.legend_aria'))}">
          <span><i class="leg-dot is-free"></i>${htmlEscape(t('booking.er.leg_free'))}</span>
          <span><i class="leg-dot is-partial"></i>${htmlEscape(t('booking.er.leg_partial'))}</span>
          <span><i class="leg-dot is-full"></i>${htmlEscape(t('booking.er.leg_full'))}</span>
          <span><i class="leg-dot is-selected"></i>${htmlEscape(t('booking.er.leg_selected'))}</span>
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
    const extraSpaceDisplayName = extraSpace ? trSpace(extraSpace) : t('booking.er.the_room');

    // Tarjetas visuales de salas
    const roomCardsHtml = `
      <div class="physical-units-grid extra-room-cards-grid">
        ${eligibleExtraSpaces.map(sp => {
          const isSel = sp.id === extra.spaceId;
          const spName = trSpace(sp);
          const thumb = getSpacePhotos(sp)[0];
          const minRate = getExtraRoomMinHourlyRate(sp);
          const maxCap = sp.capacidad_max || sp.cap_maxima || 15;
          const st = getExtraRoomDayStats(sp.id, activeDate, windowKey);
          const pillCls = st.status === 'full' ? 'is-busy' : (st.status === 'partial' ? 'is-partial' : 'is-free');
          const pillText = st.status === 'full'
            ? t('booking.er.status_full')
            : (st.status === 'partial' ? t('booking.er.status_partial_free', { free: st.free }) : t('booking.er.status_free'));
          return `
            <div role="button" tabindex="0"
              class="unit-slot-card unit-visual-card ${st.status === 'full' ? 'is-busy-card' : 'is-available'} ${isSel ? 'is-selected' : ''}"
              onclick="window.changeExtraRoomSpace('${htmlEscape(sp.id)}')"
              onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.changeExtraRoomSpace('${htmlEscape(sp.id)}');}">
              <img class="unit-card-thumb" src="${htmlEscape(thumb)}" alt="${htmlEscape(spName)}" loading="lazy" />
              <div class="unit-card-content">
                <div class="unit-card-top-row">
                  <span class="unit-slot-name">${htmlEscape(spName)}</span>
                  <span class="unit-avail-pill ${pillCls}">${htmlEscape(pillText)}</span>
                </div>
                <span class="unit-card-price">${htmlEscape(t('booking.er.price_cap', { rate: minRate, max: maxCap }))}</span>
                <div class="unit-card-bottom-row">
                  <span class="unit-slot-meta">${htmlEscape(isSel ? t('booking.er.active_room') : t('booking.er.regular_hourly'))}</span>
                  <button type="button" class="unit-card-photos-link" onclick="event.stopPropagation(); window.openExtraRoomPhotosLightbox('${htmlEscape(sp.id)}')">${htmlEscape(t('booking.er.view_photos'))}</button>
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
          <span class="form-label" style="margin:0;">${htmlEscape(t('booking.er.date_of_use', { name: extraSpaceDisplayName }))}</span>
          <button type="button" class="er-cal-toggle-btn" onclick="window.toggleExtraRoomCalendar()">
            ${htmlEscape(showCal && quickDates.length > 0 ? t('booking.er.hide_cal') : t('booking.er.show_cal'))}
          </button>
        </div>
        ${quickDates.length ? `
          <div class="er-date-chips" role="tablist" aria-label="${htmlEscape(t('booking.er.chips_aria'))}">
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
              <strong>${htmlEscape(t('booking.er.full_title', { name: extraSpaceDisplayName, date: formatIsoSlash(activeDate) }))}</strong>
              <p>${htmlEscape(nextFreeDay ? t('booking.er.next_free_day', { date: formatDateLong(nextFreeDay) }) : t('booking.er.pick_other_date'))}</p>
            </div>
          </div>
          ${(nextFreeDay || otherFreeRooms.length) ? `
            <div class="office-unavail-actions">
              ${nextFreeDay ? `
                <button type="button" class="btn-unavail-quick" onclick="window.changeExtraRoomDate('${nextFreeDay}')">
                  ${htmlEscape(t('booking.er.use_date_cta', { date: formatShortDayChipLabel(nextFreeDay) }))}
                </button>
              ` : ''}
              ${otherFreeRooms.length ? `
                <div class="unavail-alt-offices">
                  <span>${htmlEscape(t('booking.er.free_rooms_on', { date: formatIsoShort(activeDate) }))}</span>
                  <div class="unavail-alt-chips">
                    ${otherFreeRooms.map(sp => `
                      <button type="button" class="unavail-alt-chip" onclick="window.changeExtraRoomSpace('${htmlEscape(sp.id)}')">
                        ${htmlEscape(trSpace(sp))} · ${htmlEscape(t('booking.s1.from_hour', { price: getExtraRoomMinHourlyRate(sp) }))}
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
          ${t('booking.er.partial_notice_html', {
            name: htmlEscape(extraSpaceDisplayName),
            ranges: htmlEscape(formatOccupiedHourRanges(selectedStats.occupied)),
            date: htmlEscape(formatIsoSlash(activeDate))
          })}
        </div>
      `;
    }

    return `
      <div class="daypass-extra-room-box">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
          <strong style="font-size: 0.95rem;">${htmlEscape(t('booking.er.box_title'))}</strong>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.toggleDayPassExtraRoom(false)">${htmlEscape(t('booking.er.remove_btn'))}</button>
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
        return `<button type="button" class="hour-slot is-occupied" disabled title="${htmlEscape(t('booking.room.slot_occ_title'))}" aria-label="${htmlEscape(t('booking.room.slot_occ_aria', { range: rangeText }))}"><span class="hour-slot-occ-time">${rangeText}</span><span class="hour-slot-occ-tag">${htmlEscape(t('booking.room.slot_occ_tag'))}</span></button>`;
      }
      if (isPastHour) {
        return `<button type="button" class="hour-slot is-past" disabled title="${htmlEscape(t('booking.room.slot_past_title'))}" aria-label="${htmlEscape(t('booking.room.slot_past_aria', { range: rangeText }))}">${rangeText}</button>`;
      }
      if (isSel) {
        return `<button type="button" class="hour-slot is-selected" onclick="window.${onToggleFnName}(${h})" aria-pressed="true" aria-label="${htmlEscape(t('booking.room.slot_sel_aria', { range: rangeText }))}">${checkSvg}<span>${rangeText}</span></button>`;
      }
      return `<button type="button" class="hour-slot is-available" onclick="window.${onToggleFnName}(${h})" aria-pressed="false" aria-label="${htmlEscape(t('booking.room.slot_avail_aria', { range: rangeText }))}">${rangeText}</button>`;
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
          <div class="hour-group-label">${htmlEscape(t('booking.room.morning'))}</div>
          <div class="hour-slots-grid">${morningHours.map(buildSlotBtn).join('')}</div>
        </div>
        <div class="hour-group">
          <div class="hour-group-label">${htmlEscape(t('booking.room.afternoon'))}</div>
          <div class="hour-slots-grid">${afternoonHours.map(buildSlotBtn).join('')}</div>
        </div>
      `
      : `<div class="hour-slots-grid">${allHours.map(buildSlotBtn).join('')}</div>`;

    return `
      <div class="hour-slots-wrapper">
        <div class="hour-slots-legend" aria-label="${htmlEscape(t('booking.room.legend_aria'))}">
          <span class="hour-legend-item"><i class="hour-legend-swatch is-available" aria-hidden="true"></i>${htmlEscape(t('booking.room.leg_avail'))}</span>
          <span class="hour-legend-item"><i class="hour-legend-swatch is-selected" aria-hidden="true"></i>${htmlEscape(t('booking.room.leg_selected'))}</span>
          <span class="hour-legend-item"><i class="hour-legend-swatch is-occupied" aria-hidden="true"></i>${htmlEscape(t('booking.room.leg_occupied'))}</span>
        </div>
        ${groupsHtml}
      </div>
    `;
  }

  function renderExtraRoomHourBlocks(spaceId, dateStr, selectedHours, windowKey = null) {
    const occupied = getExtraRoomOccupiedHours(spaceId, dateStr, windowKey);
    if (!db.isBusinessDayOpen(dateStr)) {
      return `<div class="closed-day-message" role="status">${htmlEscape(t('booking.room.closed_pick_mon_sat'))}</div>`;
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
      const tierLabel = trDb(tier ? tier.shortLabel : 'Más de 30 pers.');
      if (!tier || tier.requiere_asesor) return `${tierLabel}: ${t('room.custom_quote')}`;
      return t('booking.room.metro_rate_pill', {
        tier: tierLabel,
        wd1: tier.lun_vie.tarifa_1h,
        wdTh: tier.lun_vie.tarifa_desde_umbral,
        wdH: tier.lun_vie.horas_umbral,
        sat1: tier.sabado.tarifa_1h,
        satTh: tier.sabado.tarifa_desde_umbral,
        satH: tier.sabado.horas_umbral
      });
    }
    const rules = db.getPricingRules().filter(r => r.space_id === spaceId && r.activo !== false);
    const hasStandardRate = rules.some(r => (r.tipo_dia === 'lun_vie' || r.tipo_dia === 'sabado') && !r.requiere_asesor && r.tarifa_1h != null);
    if (!hasStandardRate) return t('booking.room.rate_confirm_advisor');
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
    const weekDays = i18n ? i18n.getWeekdayLabels({ mondayFirst: true }) : ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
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
          ? `<small>${htmlEscape(t('hours.closed'))}</small>`
          : (hasHours
            ? `<span class="calendar-hours-badge">${selectedHours.length}h</span>`
            : ''));

      calendarCells += `
        <button type="button"
          class="daypass-calendar-day ${isPast ? 'is-past-day' : ''} ${isActive ? 'is-active-day' : ''} ${hasHours ? 'has-selected-hours' : ''} ${!isOpen ? 'is-closed' : ''}"
          ${isOpen ? `onclick="window.selectRoomCalendarDate('${dateKey}')"` : 'disabled'}
          aria-pressed="${isActive}"
          aria-label="${htmlEscape(`${dateKey}${hasHours ? t('booking.room.cal_hours_aria', { count: selectedHours.length }) : ''}${!isOpen ? t('booking.room.cal_closed_aria') : ''}`)}">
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
          <div class="date-strip-title">${htmlEscape(currentMonthLabel)}</div>
          <div class="calendar-nav-controls">
            <button type="button" class="date-strip-nav-btn" onclick="window.shiftRoomCalendarMonth(-1)" title="${htmlEscape(t('booking.room.cal_prev'))}" ${monthKey <= minMonth ? 'disabled' : ''}>‹</button>
            <button type="button" class="date-strip-nav-btn" onclick="window.shiftRoomCalendarMonth(1)" title="${htmlEscape(t('booking.room.cal_next'))}" ${monthKey >= maxMonth ? 'disabled' : ''}>›</button>
          </div>
        </div>
        <div class="daypass-calendar-weekdays">
          ${weekDays.map(day => `<span>${htmlEscape(day)}</span>`).join('')}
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
      const closedLabel = tipoDia === 'domingo_feriado' ? t('booking.room.closed_sundays') : t('hours.closed');
      return `<div class="closed-day-message" role="status">${htmlEscape(closedLabel)} · ${htmlEscape(t('booking.room.no_hours_selectable'))}</div>`;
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
      datesSummaryHtml = `<span style="color: var(--color-neutral-muted);">${htmlEscape(t('booking.side.no_hours'))}</span>`;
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
          ${t('booking.side.wallet_applied_html', {
            covered: quote.creditHoursApplied,
            excess: quote.excessHours > 0 ? t('booking.side.wallet_excess', { hours: quote.excessHours }) : ''
          })}
        </div>
      `;
    }
    if (quote.daysBreakdown && quote.daysBreakdown.length > 0) {
      quote.daysBreakdown.forEach(day => {
        if (day.offerApplied) {
          offerCallouts += `
            <div class="offer-applied-notice">
              ${t('booking.side.offer_applied_html', { date: htmlEscape(day.date), label: htmlEscape(trDb(day.offerApplied.label)) })}
            </div>
          `;
        }
        if (day.flatRateApplied) {
          offerCallouts += `
            <div class="flat-rate-notice">
              ${t('booking.side.flat_applied_html', { date: htmlEscape(day.date), max: day.flatRateMax, savings: day.flatRateSavings.toFixed(2) })}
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
          ${htmlEscape(t('booking.side.advisor_rate'))}
        </div>
      `;
    } else {
      priceDisplay = `
        <div class="selection-price-box">
          <div class="selection-price-line">
            <span>${htmlEscape(t('booking.side.subtotal_hours'))}</span>
            <span>$${quote.subtotal.toFixed(2)}</span>
          </div>
          <div class="selection-price-line">
            <span>${htmlEscape(t('booking.side.vat_line', { pct: quote.ivaAlicuota }))}</span>
            <span>+$${quote.ivaMonto.toFixed(2)}</span>
          </div>
          ${quote.igtfActivo ? `
            <div class="selection-price-line">
              <span>${htmlEscape(t('booking.side.igtf_line', { pct: quote.igtfPorcentaje }))}</span>
              <span>+$${quote.igtfMonto.toFixed(2)}</span>
            </div>
          ` : ''}
          <div class="selection-price-line total-line">
            <span>${htmlEscape(t('booking.side.total_usd'))}</span>
            <span class="selection-price-amount">$${quote.total.toFixed(2)}</span>
          </div>
        </div>
      `;
    }

    return `
      <div class="selection-sidebar-header">
        <h3 class="selection-sidebar-title">${htmlEscape(t('booking.side.title'))}</h3>
      </div>

      <div class="selection-detail-item">
        <span class="selection-detail-label">${htmlEscape(t('booking.side.space'))}</span>
        <span class="selection-detail-val">${htmlEscape(trSpace(space))}${space.id === 'gran-salon' ? ` · ${htmlEscape(trDb(db.getMetropolisTier(b.metropolisTier).shortLabel))}` : ''}<small class="selection-capacity-summary">${formatSpaceCapacity(space)}</small></span>
      </div>

      <div class="selection-detail-item" style="flex-direction: column; align-items: flex-start;">
        <span class="selection-detail-label">${htmlEscape(t('booking.side.dates_hours'))}</span>
        <div style="font-size: 0.75rem; color: var(--color-neutral-dark); margin-top: 2px;">
          ${datesSummaryHtml}
        </div>
      </div>

      <div class="selection-detail-item" style="align-items: center;">
        <span class="selection-detail-label">${htmlEscape(t('booking.side.people_max', { max: space.capacidad_max || space.cap_maxima }))}</span>
        <div class="persons-stepper-control">
          <button class="btn-person-step" onclick="window.stepPeople(-1)" aria-label="${htmlEscape(t('booking.side.dec_people_aria'))}">-</button>
          <span class="persons-count-num" id="persons-count-num">${b.peopleCount}</span>
          <button class="btn-person-step" onclick="window.stepPeople(1)" aria-label="${htmlEscape(t('booking.side.inc_people_aria'))}">+</button>
        </div>
      </div>

      ${offerCallouts}

      ${priceDisplay}

      <button class="btn btn-primary" style="width: 100%; margin-top: 0.5rem;" onclick="window.advanceStep()" ${hasHours ? '' : 'disabled'}>
        ${htmlEscape(hasHours ? t('booking.side.continue_quote') : t('booking.side.pick_1_hour'))}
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
      alert(t('booking.room.max_cap_alert', { name: trSpace(space), max: maxCapacity }));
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
      mobileVal.textContent = quote.requiresAdvisor ? t('booking.side.to_quote_short') : `$${quote.total.toFixed(2)}`;
    }
    if (mobileBtn) {
      mobileBtn.disabled = !hasHours;
      mobileBtn.textContent = hasHours ? t('booking.side.continue_quote') : t('booking.side.pick_1_hour_short');
      mobileBtn.onclick = () => window.advanceStep();
    }
  }

  window.openRoomSwitcherModal = function() {
    const credit = state.booking.activeCredit;
    const spaces = db.getSpaces(true).filter(s =>
      OFFICIAL_SPACE_IDS.includes(s.id) && (!credit || (credit.eligible_space_ids || []).includes(s.id))
    );
    const currentId = state.booking.selectedSpaceId;

    const listHtml = spaces.map(s => {
      const spName = trSpace(s);
      return `
      <div class="picker-card ${s.id === currentId ? 'is-selected' : ''}" style="margin-bottom: 0.5rem; cursor: pointer;" onclick="window.switchRoomTo('${s.id}')">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <strong style="font-size: 1rem;">${htmlEscape(s.id === 'area-social' ? `${spName} ${t('booking.s1.hourly_events_suffix')}` : spName)}</strong>
          <span class="badge badge-neutral">${htmlEscape(t('home.rooms.max_ppl', { max: s.capacidad_max || s.cap_maxima }))}</span>
        </div>
        <p class="selection-capacity-summary">${formatSpaceCapacity(s)}</p>
        <p style="font-size: 0.75rem; color: var(--color-neutral-muted); margin-top: 2px;">${htmlEscape(trSpaceDesc(s))}</p>
      </div>
    `;
    }).join('');

    const modalHtml = `
      <div class="modal-overlay active" id="room-switcher-modal">
        <div class="modal-box">
          <div class="modal-header">
            <h3 class="modal-title">${htmlEscape(t('booking.room.switcher_title'))}</h3>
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

  function renderBookingProcessAside(ctaLabel, backLabel, backStep = 2) {
    return `
      <aside class="booking-process-aside" aria-label="${htmlEscape(t('booking.aside.aria'))}">
        <span class="booking-process-pill">${htmlEscape(t('booking.aside.pill'))}</span>
        <ol class="booking-process-steps">
          <li>
            <span class="booking-process-num">01</span>
            <div>
              <h3>${htmlEscape(t('booking.aside.s1_title'))}</h3>
              <p>${htmlEscape(t('booking.aside.s1_desc'))}</p>
            </div>
          </li>
          <li>
            <span class="booking-process-num">02</span>
            <div>
              <h3>${htmlEscape(t('booking.aside.s2_title'))}</h3>
              <p>${htmlEscape(t('booking.aside.s2_desc'))}</p>
            </div>
          </li>
          <li>
            <span class="booking-process-num">03</span>
            <div>
              <h3>${htmlEscape(t('booking.aside.s3_title'))}</h3>
              <p>${htmlEscape(t('booking.aside.s3_desc'))}</p>
            </div>
          </li>
        </ol>
        <div class="booking-process-actions">
          <button type="button" class="btn btn-primary booking-full-cta" onclick="window.advanceStep()">
            ${htmlEscape(ctaLabel)}
          </button>
          <button type="button" class="booking-back-center-link" onclick="window.goToStep(${backStep})">
            ${htmlEscape(backLabel)}
          </button>
        </div>
      </aside>
    `;
  }

  // --- PASO 3: COTIZACIÓN (62% / 38% STITCH V1) ---
  function renderStep3(container) {
    if (state.booking.selectedPlanId) {
      renderPlanQuote(container);
      return;
    }
    const space = db.getSpace(state.booking.selectedSpaceId);
    const quote = db.calculateReservationQuote(space.id, state.booking.daysMap, getActiveCreditOptions());
    const b = state.booking;
    const metroTier = space.id === 'gran-salon' ? db.getMetropolisTier(b.metropolisTier, b.peopleCount) : null;
    const spaceName = trSpace(space);
    const spaceDisplayLabel = metroTier ? `${spaceName} (${trDb(metroTier.label)})` : spaceName;
    const spacePhoto = getSpacePhotos(space)[0] || '';
    const hourUnit = (n) => (n === 1 ? t('booking.side.hour_singular') : t('booking.side.hour_plural'));
    const daysEntries = Object.entries(b.daysMap || {})
      .filter(([, hrs]) => Array.isArray(hrs) && hrs.length > 0)
      .sort(([a], [bKey]) => a.localeCompare(bKey));
    const firstDateLabel = daysEntries.length === 1
      ? formatDateLong(daysEntries[0][0])
      : t('booking.q.n_dates_selected', { count: daysEntries.length });
    const scheduleSummary = daysEntries.length === 1
      ? (() => {
          const hrs = daysEntries[0][1].slice().sort((x, y) => x - y);
          const firstH = `${String(hrs[0]).padStart(2, '0')}:00`;
          const lastH = `${String(hrs[hrs.length - 1] + 1).padStart(2, '0')}:00`;
          return `${firstH} – ${lastH} (${hrs.length} ${hourUnit(hrs.length)})`;
        })()
      : t('booking.q.total_hours_summary', { count: quote.totalHours, unit: hourUnit(quote.totalHours) });

    let linesHtml = '';
    if (quote.requiresAdvisor) {
      linesHtml = `
        <div class="quote-line-row">
          <span>${htmlEscape(t('booking.q.requested_hours'))}</span>
          <strong>${quote.totalHours} ${htmlEscape(hourUnit(quote.totalHours))}</strong>
        </div>
        <div class="quote-line-row is-total">
          <span>${htmlEscape(t('booking.q.total_to_bill'))}</span>
          <strong class="quote-total-val" style="font-size: 1.15rem; color: var(--color-primary);">${htmlEscape(t('room.custom_quote'))}</strong>
        </div>
      `;
    } else {
      let breakdownLines = '';
      if (quote.creditHoursApplied > 0) {
        breakdownLines += `
          <div class="quote-line-row is-discount">
            <span>${htmlEscape(t('booking.q.wallet_applied_line', { hours: quote.creditHoursApplied }))}</span>
            <strong>$0.00 USD</strong>
          </div>
        `;
      }
      quote.daysBreakdown.forEach(day => {
        if (day.billableHours === 0) {
          breakdownLines += `
            <div class="quote-line-row">
              <span>${htmlEscape(t('booking.q.covered_by_wallet', { date: formatIsoSlash(day.date), hours: day.creditCoveredHours }))}</span>
              <strong>$0.00 USD</strong>
            </div>
          `;
          return;
        }
        const hasSavings = Boolean(day.offerApplied || day.flatRateApplied);
        const unitRegular = day.billableHours > 0 ? (day.standardCost / day.billableHours) : day.ratePerHour;
        const baseLabel = hasSavings
          ? t('booking.q.base_rate', {
              datePart: quote.daysBreakdown.length > 1 ? ` · ${formatIsoSlash(day.date)}` : '',
              hours: day.billableHours,
              unit: hourUnit(day.billableHours),
              rate: Number(unitRegular).toFixed(2)
            })
          : t('booking.q.hours_on_date', {
              date: formatIsoSlash(day.date),
              hours: day.billableHours,
              rate: Number(day.ratePerHour).toFixed(2)
            });
        breakdownLines += `
          <div class="quote-line-row">
            <span>${htmlEscape(baseLabel)}</span>
            <strong>$${Number(hasSavings ? day.standardCost : day.daySubtotal).toFixed(2)} USD</strong>
          </div>
        `;
        if (day.offerApplied) {
          breakdownLines += `
            <div class="quote-line-row is-discount">
              <span>${htmlEscape(t('booking.q.offer_applied', { label: trDb(day.offerApplied.label) }))}</span>
              <strong>-$${day.offerApplied.savings.toFixed(2)} USD</strong>
            </div>
          `;
        }
        if (day.flatRateApplied) {
          breakdownLines += `
            <div class="quote-line-row is-discount">
              <span>${htmlEscape(t('booking.q.flat_rate_applied', { max: day.flatRateMax }))}</span>
              <strong>-$${day.flatRateSavings.toFixed(2)} USD</strong>
            </div>
          `;
        }
      });

      linesHtml = `
        ${breakdownLines}
        <div class="quote-line-row is-subtotal">
          <span>${htmlEscape(t('booking.q.subtotal'))}</span>
          <strong>$${quote.subtotal.toFixed(2)} USD</strong>
        </div>
        <div class="quote-line-row">
          <span>${htmlEscape(t('booking.q.vat', { pct: quote.ivaAlicuota }))}</span>
          <strong>$${quote.ivaMonto.toFixed(2)} USD</strong>
        </div>
        ${quote.igtfActivo ? `
          <div class="quote-line-row">
            <span>${htmlEscape(t('booking.q.igtf', { pct: quote.igtfPorcentaje }))}</span>
            <strong>$${quote.igtfMonto.toFixed(2)} USD</strong>
          </div>
        ` : ''}
        <div class="quote-line-row is-total">
          <span>${htmlEscape(t('booking.q.estimated_total'))}</span>
          <strong class="quote-total-val">$${quote.total.toFixed(2)} USD</strong>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="booking-step-shell">
        <div class="booking-split-62-38">
          <div class="booking-surface-card booking-quote-card">
            <div class="booking-quote-head">
              <div class="booking-quote-space">
                ${spacePhoto ? `<img src="${htmlEscape(spacePhoto)}" alt="${htmlEscape(spaceDisplayLabel)}" class="booking-quote-thumb" />` : ''}
                <div>
                  <h2 class="booking-card-heading">${htmlEscape(spaceDisplayLabel)}</h2>
                  <p class="booking-card-sub">${htmlEscape(t('booking.q.hourly_rental_sub', { max: space.capacidad_max || space.cap_maxima }))}</p>
                </div>
              </div>
              <button type="button" class="booking-change-space-link" onclick="window.goToStep(2)">${htmlEscape(t('booking.q.edit_avail'))}</button>
            </div>

            <div class="booking-quote-ops-strip">
              <div>
                <span>${htmlEscape(daysEntries.length === 1 ? t('booking.q.label_date') : t('booking.q.label_dates'))}</span>
                <strong>${htmlEscape(firstDateLabel)}</strong>
              </div>
              <div>
                <span>${htmlEscape(t('booking.q.label_schedule'))}</span>
                <strong>${htmlEscape(scheduleSummary)}</strong>
              </div>
              <div>
                <span>${htmlEscape(t('booking.q.label_attendees'))}</span>
                <strong>${b.peopleCount} ${htmlEscape(b.peopleCount === 1 ? t('booking.q.person_one') : t('booking.q.person_many'))}</strong>
              </div>
            </div>

            <div class="booking-quote-lines">
              ${linesHtml}
            </div>

            <div class="booking-quote-info-box">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
              <p>${htmlEscape(t('booking.q.no_online_charge_info'))}</p>
            </div>
          </div>

          ${renderBookingProcessAside(t('booking.q.continue_data'), t('booking.q.back_avail'), 2)}
        </div>
      </div>
    `;
  }

  function renderPlanQuote(container) {
    const plan = db.getPlan(state.booking.selectedPlanId);
    if (!plan) throw new Error(t('booking.q.plan_not_found'));

    if (plan.tipo === 'por_dia') {
      const extra = state.booking.extraRoom;
      const quote = db.calculateDayPassQuote(state.booking.dayPassDates, extra.enabled ? extra : null);
      const extraSpace = extra.enabled ? db.getSpace(extra.spaceId) : null;
      const extraSpaceName = extraSpace ? trSpace(extraSpace) : '';
      const extraHours = Object.values(extra.daysMap || {}).reduce((s, h) => s + (h ? h.length : 0), 0);
      const heroPhoto = GALLERY_ENHANCED_PHOTOS.ch02ComunidadSocial || 'assets/img/espacios/area-social/img-4241.jpg';
      const dayPassTitle = t('booking.side.daypass_social');

      container.innerHTML = `
        <div class="booking-step-shell">
          <div class="booking-split-62-38">
            <div class="booking-surface-card booking-quote-card">
              <div class="booking-quote-head">
                <div class="booking-quote-space">
                  <img src="${htmlEscape(heroPhoto)}" alt="${htmlEscape(dayPassTitle)}" class="booking-quote-thumb" />
                  <div>
                    <h2 class="booking-card-heading">${htmlEscape(dayPassTitle)}</h2>
                    <p class="booking-card-sub">${htmlEscape(extra.enabled && extraHours > 0 ? t('booking.q.dp_sub_with_room') : t('booking.q.dp_sub_no_room'))}</p>
                  </div>
                </div>
                <button type="button" class="booking-change-space-link" onclick="window.goToStep(2)">${htmlEscape(t('booking.q.edit_dates'))}</button>
              </div>

              <div class="booking-quote-ops-strip">
                <div>
                  <span>${htmlEscape(t('booking.q.days_chosen'))}</span>
                  <strong>${quote.daysCount} ${htmlEscape(quote.daysCount === 1 ? t('booking.q.day_word_one') : t('booking.q.day_word_many'))}</strong>
                </div>
                <div style="grid-column: span 2;">
                  <span>${htmlEscape(t('booking.q.label_dates'))}</span>
                  <strong>${htmlEscape(state.booking.dayPassDates.slice().sort().map(formatIsoSlash).join(', '))}</strong>
                </div>
              </div>

              <div class="booking-quote-lines">
                <div class="quote-line-row">
                  <span>Day Pass (${quote.daysCount} × $${quote.unitPrice.toFixed(2)} USD)</span>
                  <strong>$${quote.dayPassSubtotal.toFixed(2)} USD</strong>
                </div>
                ${extra.enabled && extraHours > 0 ? (
                  (quote.extraRoomQuote && Array.isArray(quote.extraRoomQuote.daysBreakdown) && quote.extraRoomQuote.daysBreakdown.length)
                    ? quote.extraRoomQuote.daysBreakdown.map(d => `
                        <div class="quote-line-row">
                          <span>${htmlEscape(t('booking.q.extra_room_line', {
                            name: extraSpaceName,
                            details: `${formatIsoShort(d.date)} · ${d.hoursCount}h${d.flatRateApplied ? t('booking.q.flat_tag') : (d.offerApplied ? t('booking.q.offer_tag') : '')}`
                          }))}</span>
                          <strong>+$${Number(d.daySubtotal || 0).toFixed(2)} USD</strong>
                        </div>
                      `).join('')
                    : `<div class="quote-line-row"><span>${htmlEscape(t('booking.q.extra_room_line', { name: extraSpaceName, details: `${extraHours} h` }))}</span><strong>+$${quote.extraRoomSubtotal.toFixed(2)} USD</strong></div>`
                ) : ''}
                <div class="quote-line-row is-subtotal">
                  <span>${htmlEscape(t('booking.q.subtotal'))}</span>
                  <strong>$${quote.subtotal.toFixed(2)} USD</strong>
                </div>
                <div class="quote-line-row">
                  <span>${htmlEscape(t('booking.q.vat', { pct: quote.ivaAlicuota }))}</span>
                  <strong>$${quote.ivaMonto.toFixed(2)} USD</strong>
                </div>
                <div class="quote-line-row is-total">
                  <span>${htmlEscape(t('booking.q.estimated_total'))}</span>
                  <strong class="quote-total-val">$${quote.total.toFixed(2)} USD</strong>
                </div>
              </div>

              <div class="booking-quote-info-box">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                <p>${htmlEscape(t('booking.q.dp_info_box'))}</p>
              </div>
            </div>

            ${renderBookingProcessAside(t('booking.q.continue_data'), t('booking.q.back_avail'), 2)}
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
    const unitLabel = unit ? trSpace(unit) : '';
    const planLabel = trPlan(plan);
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
        ? t('booking.q.hours_copy_1m', {
            hours: hoursPerMonth,
            unit: hoursPerMonth === 1 ? t('booking.side.hour_singular') : t('booking.side.hour_plural')
          })
        : t('booking.q.hours_copy_multi', {
            total: totalCredited,
            perMonth: hoursPerMonth,
            months: durationMonths,
            endDate: formatDateLong(endDate)
          }))
      : '';
    const startMonth = state.booking.monthlyRangeStartMonth;
    const endMonth = state.booking.monthlyRangeEndMonth;
    const monthRangeText = startMonth === endMonth
      ? formatMonthLabel(startMonth)
      : `${formatMonthLabel(startMonth)} – ${formatMonthLabel(endMonth)}`;
    const extraMonthsLabel = formatExtraDayPassMonthsLabel(extraDayPassDates);
    const depositAmount = getRefundableDepositAmount(state.booking);
    const depositHtml = renderRefundableDepositBlock(depositAmount);
    const thumbPhoto = unit ? (getOfficePhotoSet(unit)[0] || getBookingHeroPhoto()) : getBookingHeroPhoto();
    const monthUnit = durationMonths === 1 ? t('booking.side.month_one') : t('booking.side.month_many');
    const deskUnit = activeDesksCount === 1 ? t('booking.side.desk_one') : t('booking.side.desk_many');
    const deskFixedLabel = activeDesksCount === 1
      ? t('booking.side.desk_fixed_one')
      : t('booking.side.desk_fixed_many', { count: activeDesksCount });

    container.innerHTML = `
      <div class="booking-step-shell">
        <div class="booking-split-62-38">
          <div class="booking-surface-card booking-quote-card">
            <div class="booking-quote-head">
              <div class="booking-quote-space">
                <img src="${htmlEscape(thumbPhoto)}" alt="${htmlEscape(unit ? unitLabel : planLabel)}" class="booking-quote-thumb" />
                <div>
                  <h2 class="booking-card-heading">${htmlEscape(unit ? `${unitLabel} · ${planLabel}` : planLabel)}</h2>
                  <p class="booking-card-sub">${htmlEscape(trAmenity(plan.frecuencia))} · ${htmlEscape(trAmenity(plan.espacio))}</p>
                </div>
              </div>
              <button type="button" class="booking-change-space-link" onclick="window.goToStep(2)">${htmlEscape(t('booking.q.edit_avail'))}</button>
            </div>

            <div class="booking-quote-ops-strip">
              <div>
                <span>${htmlEscape(t('booking.q.validity'))}</span>
                <strong>${htmlEscape(formatIsoSlash(state.booking.selectedDate))} → ${htmlEscape(formatIsoSlash(endDate))}</strong>
              </div>
              <div>
                <span>${htmlEscape(t('booking.q.duration'))}</span>
                <strong>${durationMonths} ${htmlEscape(monthUnit)}</strong>
              </div>
              <div>
                <span>${htmlEscape((isPerDesk || isSharedTeam6) ? t('booking.q.label_desks') : (unit ? t('booking.q.label_office') : t('booking.q.label_modality')))}</span>
                <strong>${htmlEscape((isPerDesk || isSharedTeam6) ? deskFixedLabel : (unit ? unitLabel : t('booking.q.monthly_membership')))}</strong>
              </div>
            </div>

            <div class="booking-quote-lines">
              <div class="quote-line-row">
                <span>${htmlEscape(isPerDesk
                  ? `${activeDesksCount} ${deskUnit} × $${quote.unitMonthlyPrice.toFixed(2)} × ${durationMonths} ${monthUnit}`
                  : (isFreelancerFlex ? `${planLabel} (${durationMonths} ${monthUnit} · ${monthRangeText})` : t('booking.q.monthly_fee', { months: durationMonths, price: quote.monthlyPrice.toFixed(2) })))}</span>
                <strong>$${quote.monthlySubtotal.toFixed(2)} USD</strong>
              </div>
              ${quote.extraDayPassCount > 0 ? `
                <div class="quote-line-row">
                  <span>${htmlEscape(t('booking.q.extra_daypass_line', { count: quote.extraDayPassCount, price: quote.extraDayPassUnitPrice, months: extraMonthsLabel }))}</span>
                  <strong>$${quote.extraDayPassSubtotal.toFixed(2)} USD</strong>
                </div>
              ` : ''}
              ${hoursPerMonth > 0 ? `
                <div class="quote-line-row is-discount">
                  <span>${htmlEscape(t('booking.q.included_room_hours', { hours: totalCredited }))}</span>
                  <strong>${htmlEscape(t('booking.q.included_zero'))}</strong>
                </div>
              ` : ''}
              <div class="quote-line-row is-subtotal">
                <span>${htmlEscape(t('booking.q.subtotal'))}</span>
                <strong>$${quote.subtotal.toFixed(2)} USD</strong>
              </div>
              <div class="quote-line-row">
                <span>${htmlEscape(t('booking.q.vat', { pct: quote.ivaAlicuota }))}</span>
                <strong>$${quote.ivaMonto.toFixed(2)} USD</strong>
              </div>
              <div class="quote-line-row is-total">
                <span>${htmlEscape(t('booking.q.estimated_total'))}</span>
                <strong class="quote-total-val">$${quote.total.toFixed(2)} USD</strong>
              </div>
            </div>

            ${hoursCopy ? `
              <div class="booking-quote-info-box">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                <p><strong>${htmlEscape(t('booking.side.hour_wallet'))}</strong> ${htmlEscape(hoursCopy)}</p>
              </div>
            ` : ''}

            ${depositHtml}
          </div>

          ${renderBookingProcessAside(t('booking.q.continue_data'), t('booking.q.back_avail'), 2)}
        </div>
      </div>
    `;
  }

  function renderStep4SummarySidebar() {
    const b = state.booking;
    const plan = b.selectedPlanId ? db.getPlan(b.selectedPlanId) : null;
    const space = !plan && b.selectedSpaceId ? db.getSpace(b.selectedSpaceId) : null;
    const unit = b.selectedUnitId ? db.getPhysicalUnit(b.selectedUnitId) : null;
    const thumb = getBookingHeroPhoto();

    let title = space
      ? trSpace(space)
      : (unit ? `${trSpace(unit)} · ${plan ? trPlan(plan) : ''}` : (plan ? trPlan(plan) : t('booking.s4.your_booking')));
    let meta = '';
    let subtotal = 0;
    let iva = 0;
    let ivaPct = db.getSettings().iva_alicuota || 16;
    let total = 0;
    let requiresAdvisor = false;

    if (space) {
      const q = db.calculateReservationQuote(space.id, b.daysMap, getActiveCreditOptions());
      requiresAdvisor = Boolean(q.requiresAdvisor);
      subtotal = Number(q.subtotal || 0);
      iva = Number(q.ivaMonto || 0);
      ivaPct = q.ivaAlicuota || ivaPct;
      total = Number(q.total || 0);
      const entries = Object.entries(b.daysMap || {}).filter(([, hrs]) => hrs && hrs.length).sort(([x], [y]) => x.localeCompare(y));
      if (entries.length === 1) {
        const hrs = entries[0][1].slice().sort((x, y) => x - y);
        meta = `${formatIsoSlash(entries[0][0])} · ${String(hrs[0]).padStart(2, '0')}:00–${String(hrs[hrs.length - 1] + 1).padStart(2, '0')}:00 (${hrs.length}h) · ${b.peopleCount} ${t('booking.s4.ppl_short')}`;
      } else {
        meta = `${t('booking.s4.n_dates', { count: entries.length })} · ${q.totalHours || 0}h · ${b.peopleCount} ${t('booking.s4.ppl_short')}`;
      }
    } else if (plan && plan.tipo === 'por_dia') {
      const extra = b.extraRoom;
      const q = db.calculateDayPassQuote(b.dayPassDates, extra && extra.enabled ? extra : null);
      subtotal = Number(q.subtotal || 0);
      iva = Number(q.ivaMonto || 0);
      ivaPct = q.ivaAlicuota || ivaPct;
      total = Number(q.total || 0);
      title = t('booking.side.daypass_social');
      meta = `${q.daysCount} ${q.daysCount === 1 ? t('booking.q.day_word_one') : t('booking.q.day_word_many')} · ${b.peopleCount} ${t('booking.s4.ppl_short')}`;
    } else if (plan) {
      const durationMonths = b.durationMonths || 1;
      const endDate = db.computeMonthlyEndDate(b.selectedDate, durationMonths);
      const extraDates = plan.id === 'freelancer-flex' ? (b.flexExtraDayPassDates || []) : [];
      const q = db.calculateMonthlyPlanQuote(plan.id, durationMonths, extraDates, {
        desksCount: Math.max(Number(b.desksCount || 1), 1),
        unitId: unit ? unit.id : null
      });
      subtotal = Number(q.subtotal || 0);
      iva = Number(q.ivaMonto || 0);
      ivaPct = q.ivaAlicuota || ivaPct;
      total = Number(q.total || 0);
      meta = `${formatIsoSlash(b.selectedDate)} → ${formatIsoSlash(endDate)} (${durationMonths} ${durationMonths === 1 ? t('booking.side.month_one') : t('booking.side.month_many')})`;
    }

    return `
      <aside class="selection-sidebar-panel booking-step4-summary" aria-label="${htmlEscape(t('booking.s4.summary_aria'))}">
        <div class="selection-sidebar-header">
          <h3 class="selection-sidebar-title">${htmlEscape(t('booking.s4.summary_title'))}</h3>
        </div>
        <div class="selection-office-mini">
          ${thumb ? `<img src="${htmlEscape(thumb)}" alt="${htmlEscape(title)}" class="selection-office-mini-thumb" />` : ''}
          <div class="selection-office-mini-copy">
            <strong>${htmlEscape(title)}</strong>
            <span>${htmlEscape(meta)}</span>
          </div>
        </div>
        ${requiresAdvisor ? `
          <div class="selection-price-box">
            <div class="selection-price-line total-line">
              <span>${htmlEscape(t('booking.s4.rate_label'))}</span>
              <span class="selection-price-amount" style="font-size: 0.95rem;">${htmlEscape(t('room.confirm_advisor'))}</span>
            </div>
          </div>
        ` : `
          <div class="selection-price-box">
            <div class="selection-price-line">
              <span>${htmlEscape(t('booking.q.subtotal'))}</span>
              <span>$${subtotal.toFixed(2)} USD</span>
            </div>
            <div class="selection-price-line">
              <span>${htmlEscape(t('booking.q.vat', { pct: ivaPct }))}</span>
              <span>$${iva.toFixed(2)} USD</span>
            </div>
            <div class="selection-price-line total-line">
              <span>${htmlEscape(t('booking.q.total_usd'))}</span>
              <span class="selection-price-amount">$${total.toFixed(2)} USD</span>
            </div>
          </div>
        `}
        <p class="selection-deposit-note">${htmlEscape(t('booking.s4.no_charge_note'))}</p>
      </aside>
    `;
  }

  function captureBookingStep4FormState() {
    const cust = state.booking.customer;
    const inpName = document.getElementById('inp-fullname');
    const inpEmail = document.getElementById('inp-email');
    const inpPhone = document.getElementById('inp-phone');
    const inpDocPrefix = document.getElementById('inp-doc-prefix');
    const inpDocDigits = document.getElementById('inp-doc-digits');
    const inpPeople = document.getElementById('inp-people');
    const inpComments = document.getElementById('inp-comments');
    const inpTerms = document.getElementById('inp-terms');
    if (!inpName && !inpPhone && !inpDocDigits && !inpComments) return;

    cust._edited = true;
    if (inpName) cust.nombre = inpName.value;
    if (inpEmail && !inpEmail.readOnly) cust.email = inpEmail.value;
    if (inpPhone) cust.telefono = inpPhone.value;
    if (inpDocPrefix) cust.docPrefix = inpDocPrefix.value;
    if (inpDocDigits) {
      cust.docDigits = inpDocDigits.value;
      const pref = inpDocPrefix ? inpDocPrefix.value : (cust.docPrefix || 'V');
      cust.cedula = inpDocDigits.value ? `${pref}-${inpDocDigits.value}` : '';
    }
    if (inpComments) cust.comments = inpComments.value;
    if (inpPeople) {
      cust.peopleRaw = inpPeople.value;
      const parsed = parseInt(inpPeople.value, 10);
      if (!isNaN(parsed) && parsed > 0) state.booking.peopleCount = parsed;
    }
    if (inpTerms) state.booking.termsAccepted = Boolean(inpTerms.checked);
  }

  // --- PASO 4: DATOS DEL CLIENTE (62% / 38% STITCH V1 — SIN BORDES VERDES) ---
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
    if (isAuthenticated && !cust._edited) {
      prefillCustomerFromProfile();
    }

    const profileName = (state.profile && (state.profile.full_name || state.profile.nombre)) || '';
    const profileEmail = (state.profile && state.profile.email) || (state.session && state.session.user && state.session.user.email) || '';
    const profilePhone = (state.profile && (state.profile.phone || state.profile.telefono)) || '';
    const profileDoc = (state.profile && (state.profile.document_id || state.profile.cedula)) || '';

    const defaultName = cust._edited ? (cust.nombre || '') : (profileName || cust.nombre || '');
    const defaultEmail = isAuthenticated ? (profileEmail || cust.email || '') : (cust.email || '');
    const defaultPhone = cust._edited ? (cust.telefono || '') : (profilePhone || cust.telefono || '');
    const rawDoc = cust._edited ? (cust.cedula || '') : (profileDoc || cust.cedula || '');
    const savedDocument = String(rawDoc).match(/^([VEJG])-(\d*)$/);
    const documentPrefix = cust.docPrefix || (savedDocument ? savedDocument[1] : 'V');
    const documentDigits = (cust._edited && typeof cust.docDigits === 'string') ? cust.docDigits : (savedDocument ? savedDocument[2] : '');
    const userInitials = getUserInitials(defaultName || profileName, defaultEmail);
    const peopleInputValue = (cust._edited && cust.peopleRaw !== undefined) ? cust.peopleRaw : String(state.booking.peopleCount);
    const termsChecked = Boolean(state.booking.termsAccepted);

    const authGateHtml = !isAuthenticated ? `
      <div class="auth-step-banner booking-session-strip">
        <div>
          <strong class="auth-step-banner-title">${htmlEscape(t('booking.s4.auth_banner_title'))}</strong>
          <p class="auth-step-banner-text">
            ${t('booking.s4.auth_banner_text_html')}
          </p>
        </div>
        <div class="auth-step-banner-actions">
          <button type="button" class="btn btn-primary" onclick="window.openAuthModal('login')">${htmlEscape(t('booking.s4.login_btn'))}</button>
          <button type="button" class="btn btn-outline" onclick="window.openAuthModal('register')">${htmlEscape(t('booking.s4.register_btn'))}</button>
        </div>
      </div>
    ` : `
      <div class="booking-session-pill-bar">
        <span class="booking-session-avatar" aria-hidden="true">${htmlEscape(userInitials)}</span>
        <p>${t('booking.s4.connected_as_html', { user: htmlEscape(defaultName || defaultEmail) })}</p>
      </div>
    `;

    const documentFieldHtml = `
      <div class="form-group">
        <label class="form-label" for="inp-doc-digits">${htmlEscape(t('booking.s4.label_doc'))}</label>
        <div class="document-composite">
          <select id="inp-doc-prefix" aria-label="${htmlEscape(t('booking.s4.doc_type_aria'))}">
            ${['V', 'E', 'J', 'G'].map(prefix => `<option value="${prefix}" ${prefix === documentPrefix ? 'selected' : ''}>${prefix}-</option>`).join('')}
          </select>
          <input id="inp-doc-digits" type="text" inputmode="numeric" maxlength="9" placeholder="12345678" value="${htmlEscape(documentDigits)}" required />
        </div>
        <span class="field-error-msg" id="err-docid"></span>
      </div>
    `;

    container.innerHTML = `
      <div class="booking-step-shell">
        ${authGateHtml}
        <div class="booking-split-62-38">
          <form class="booking-surface-card booking-customer-form" onsubmit="window.handleAuthenticatedBookingSubmit(event)">
            <div class="booking-form-head">
              <h2 class="booking-card-heading">${htmlEscape(t('booking.s4.form_title'))}</h2>
              <p class="booking-card-sub">${htmlEscape(t('booking.s4.form_sub'))}</p>
            </div>

            <div class="form-grid two-cols">
              <div class="form-group form-col-span-2">
                <label class="form-label" for="inp-fullname">${htmlEscape(t('booking.s4.label_fullname'))}</label>
                <input class="form-control" id="inp-fullname" value="${htmlEscape(defaultName)}" minlength="2" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="inp-email">${htmlEscape(t('booking.s4.label_email'))}</label>
                <input class="form-control" id="inp-email" type="email" value="${htmlEscape(defaultEmail)}" ${isAuthenticated ? 'readonly' : ''} required />
              </div>
              <div class="form-group">
                <div class="form-label-row">
                  <label class="form-label" for="inp-phone">${htmlEscape(t('booking.s4.label_phone'))}</label>
                  <span class="field-counter" id="phone-counter">${defaultPhone.length}/13</span>
                </div>
                <input class="form-control" id="inp-phone" type="tel" inputmode="tel" maxlength="13" placeholder="+584242838757" value="${htmlEscape(defaultPhone)}" required />
                <span class="field-error-msg" id="err-phone"></span>
              </div>
              ${documentFieldHtml}
              <div class="form-group">
                <div class="form-label-row">
                  <label class="form-label" for="inp-people">${htmlEscape(t('booking.s4.label_people'))}</label>
                  <span class="field-counter">${htmlEscape(t('booking.s4.max_people', { max: maxPeople, unit: maxPeople === 1 ? t('booking.q.person_one') : t('booking.q.person_many') }))}</span>
                </div>
                <input class="form-control" id="inp-people" type="number" min="${minPeople}" max="${maxPeople}" value="${htmlEscape(peopleInputValue)}" required />
                <span class="field-error-msg" id="err-people"></span>
              </div>
              <div class="form-group form-col-span-2">
                <div class="form-label-row">
                  <label class="form-label" for="inp-comments">${htmlEscape(t('booking.s4.label_comments'))}</label>
                  <span class="field-counter" id="comments-counter">${(cust.comments || '').length}/500</span>
                </div>
                <textarea class="form-control" id="inp-comments" rows="3" maxlength="500" placeholder="${htmlEscape(t('booking.s4.placeholder_comments'))}">${htmlEscape(cust.comments)}</textarea>
              </div>
            </div>

            <label class="booking-legal-box" for="inp-terms">
              <input type="checkbox" id="inp-terms" ${termsChecked ? 'checked' : ''} required />
              <span>${t('booking.s4.terms_html')}</span>
            </label>

            <p class="field-error-msg" id="booking-submit-error" aria-live="polite"></p>

            <div class="booking-form-footer">
              <button type="button" class="booking-back-inline-link" onclick="window.goToStep(3)">${htmlEscape(t('booking.s4.back_quote'))}</button>
              <button type="submit" class="btn btn-primary btn-lg" id="booking-submit-button">
                ${htmlEscape(isAuthenticated ? t('booking.s4.submit_auth') : t('booking.s4.submit_guest'))}
              </button>
            </div>
          </form>

          ${renderStep4SummarySidebar()}
        </div>
      </div>
    `;
    initializeCustomerFieldValidation();
  }

  function isValidDocumentId(prefix, digits) {
    if (prefix === 'J' || prefix === 'G') return /^\d{8,9}$/.test(digits);
    return /^[VE]$/.test(prefix) && /^\d{6,9}$/.test(digits);
  }

  function initializeCustomerFieldValidation() {
    const fullName = document.getElementById('inp-fullname');
    const email = document.getElementById('inp-email');
    const phone = document.getElementById('inp-phone');
    const phoneCounter = document.getElementById('phone-counter');
    const phoneError = document.getElementById('err-phone');
    const documentPrefix = document.getElementById('inp-doc-prefix');
    const documentDigits = document.getElementById('inp-doc-digits');
    const documentError = document.getElementById('err-docid');
    const people = document.getElementById('inp-people');
    const comments = document.getElementById('inp-comments');
    const commentsCounter = document.getElementById('comments-counter');
    const terms = document.getElementById('inp-terms');

    if (fullName) {
      fullName.addEventListener('input', () => {
        state.booking.customer._edited = true;
        state.booking.customer.nombre = fullName.value;
      });
    }

    if (email && !email.readOnly) {
      email.addEventListener('input', () => {
        state.booking.customer._edited = true;
        state.booking.customer.email = email.value;
      });
    }

    if (terms) {
      terms.addEventListener('change', () => {
        state.booking.termsAccepted = Boolean(terms.checked);
      });
    }

    if (people) {
      const handlePeopleInput = () => {
        state.booking.customer._edited = true;
        state.booking.customer.peopleRaw = people.value;
        window.validatePeople(people);
      };
      people.addEventListener('input', handlePeopleInput);
      if (state.booking.customer._edited && state.booking.customer.peopleRaw !== undefined) {
        window.validatePeople(people);
      }
    }

    if (comments && commentsCounter) {
      comments.addEventListener('input', () => {
        state.booking.customer._edited = true;
        state.booking.customer.comments = comments.value;
        commentsCounter.textContent = `${comments.value.length}/500`;
      });
    }

    if (phone) {
      const sanitizePhone = (fromUser = false) => {
        const sanitized = phone.value.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
        phone.value = sanitized.slice(0, 13);
        if (fromUser) {
          state.booking.customer._edited = true;
          state.booking.customer.telefono = phone.value;
        }
        if (phoneCounter) phoneCounter.textContent = `${phone.value.length}/13`;
        const valid = phone.value.length >= 10 && phone.value.length <= 13;
        if (phone.value && !valid) {
          setError(phone, phoneError, t('booking.s4.err_phone'));
        } else {
          clearError(phone, phoneError);
          phone.classList.remove('is-valid');
        }
      };
      phone.addEventListener('input', () => sanitizePhone(true));
      phone.addEventListener('paste', event => {
        event.preventDefault();
        const pasted = event.clipboardData ? event.clipboardData.getData('text') : '';
        const start = phone.selectionStart || 0;
        const end = phone.selectionEnd || start;
        phone.setRangeText(pasted, start, end, 'end');
        sanitizePhone(true);
      });
      sanitizePhone(false);
    }

    if (documentPrefix && documentDigits) {
      const normalizeDocument = (fromUser = false) => {
        documentDigits.value = documentDigits.value.replace(/\D/g, '').slice(0, 9);
        const digits = documentDigits.value;
        if (fromUser) {
          state.booking.customer._edited = true;
          state.booking.customer.docPrefix = documentPrefix.value;
          state.booking.customer.docDigits = digits;
          state.booking.customer.cedula = digits ? `${documentPrefix.value}-${digits}` : '';
        }
        const valid = isValidDocumentId(documentPrefix.value, digits);
        if (digits && !valid) {
          setError(documentDigits, documentError, (documentPrefix.value === 'J' || documentPrefix.value === 'G')
            ? t('booking.s4.err_rif')
            : t('booking.s4.err_cedula'));
        } else {
          clearError(documentDigits, documentError);
        }
      };
      documentDigits.addEventListener('input', () => normalizeDocument(true));
      documentDigits.addEventListener('blur', () => normalizeDocument(true));
      documentPrefix.addEventListener('change', () => normalizeDocument(true));
      normalizeDocument(false);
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
      setError(inp, err, t('booking.s4.err_min_people', { min: minPeople }));
      return false;
    }
    if (val > maxPeople) {
      setError(inp, err, t('booking.s4.err_max_people', { max: maxPeople }));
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
      captureBookingStep4FormState();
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
    const commentsVal = document.getElementById('inp-comments').value;
    state.booking.customer.nombre = nombre;
    state.booking.customer.email = email;
    state.booking.customer.telefono = telefono;
    state.booking.customer.cedula = docId;
    state.booking.customer.docPrefix = inpDocPrefix.value;
    state.booking.customer.docDigits = inpDocDigits.value.trim();
    state.booking.customer.comments = commentsVal;
    state.booking.termsAccepted = Boolean(inpTerms && inpTerms.checked);

    const validPhone = telefono.length >= 10 && telefono.length <= 13;

    if (!validDocId || !validPhone || !v5 || !inpTerms.checked || !nombre || !email) {
      errorEl.textContent = !validDocId
        ? t('booking.s4.err_doc_full')
        : (!validPhone
          ? t('booking.s4.err_phone')
          : (!v5 ? t('booking.s4.err_check_people') : t('booking.s4.err_complete_all')));
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = t('booking.s4.saving');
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
      comentarios: commentsVal
    };

    try {
      const result = await db.createReservation(payload);
      if (result.error) throw new Error(result.error);
      state.booking.confirmedReservation = result.reservation;
      state.booking.activeCredit = null;
      state.booking.termsAccepted = false;
      delete state.booking.customer._edited;
      delete state.booking.customer.peopleRaw;
      state.booking.currentStep = 5;
      renderBookingFlow();
    } catch (error) {
      errorEl.textContent = translateAuthError(error);
      submitButton.disabled = false;
      submitButton.textContent = t('booking.s4.confirm_retry');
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

    const resMetroTier = reservedSpace && reservedSpace.id === 'gran-salon' && res.metropolis_tier
      ? db.getMetropolisTier(res.metropolis_tier, res.personas)
      : null;
    const confirmSpaceTitle = reservedSpace
      ? (resMetroTier ? `${trSpace(reservedSpace)} (${trDb(resMetroTier.label)})` : trSpace(reservedSpace))
      : (reservedPlan
        ? (reservedPlan.tipo === 'por_dia' ? t('booking.side.daypass_social') : trPlan(reservedPlan))
        : trPlan(trSpace(res.space_name || '')));
    const confirmUnitLabel = res.unit_name ? trSpace(res.unit_name) : '';
    const confirmHeadingText = confirmUnitLabel && !confirmSpaceTitle.includes(confirmUnitLabel)
      ? `${confirmSpaceTitle} · ${confirmUnitLabel}`
      : confirmSpaceTitle;
    const confirmWaSpace = confirmUnitLabel && !confirmSpaceTitle.includes(confirmUnitLabel)
      ? `${confirmSpaceTitle} (${confirmUnitLabel})`
      : confirmSpaceTitle;

    const phoneWhatsapp = '584242838757';
    const msg = encodeURIComponent(
      t('booking.s5.wa_msg', {
        code: res.codigo,
        space: confirmWaSpace,
        people: res.personas,
        total: Number(res.total || 0).toFixed(2),
        name: res.cliente_nombre,
        phone: res.cliente_telefono
      })
    );
    const whatsappUrl = `https://wa.me/${phoneWhatsapp}?text=${msg}`;

    const confirmThumb = reservedSpace
      ? (getSpacePhotos(reservedSpace)[0] || getBookingHeroPhoto())
      : getBookingHeroPhoto();
    const confirmScheduleLine = reservedPlan && reservedPlan.tipo === 'mensual'
      ? `${t('booking.date_range_to', { start: formatReservationDate(res.fecha_inicio), end: formatReservationDate(res.fecha_fin) })} (${reservationMonths} ${reservationMonths === 1 ? t('booking.side.month_one') : t('booking.side.month_many')})`
      : `${res.personas} ${res.personas === 1 ? t('booking.q.person_one') : t('booking.q.person_many')}${res.fecha_inicio ? ` · ${formatReservationDate(res.fecha_inicio)}` : ''}`;

    container.innerHTML = `
      <div class="booking-confirm-shell">
        <div class="booking-surface-card booking-confirm-card">
          <div class="booking-confirm-head">
            <div class="booking-confirm-check" aria-hidden="true">
              ${getIcon('check', 28)}
            </div>
            <span class="booking-confirm-eyebrow">${htmlEscape(t('booking.s5.eyebrow'))}</span>
            <h2 class="booking-confirm-title">${htmlEscape(t('booking.s5.title'))}</h2>
            <div class="booking-confirm-pills">
              <span class="booking-confirm-code-pill">${t('booking.s5.code_html', { code: htmlEscape(res.codigo) })}</span>
              <span class="booking-confirm-status-pill">${htmlEscape(t('booking.s5.pending_advisor'))}</span>
            </div>
          </div>

          <div class="booking-confirm-summary">
            <div class="booking-confirm-space-row">
              ${confirmThumb ? `<img src="${htmlEscape(confirmThumb)}" alt="${htmlEscape(confirmHeadingText)}" class="booking-confirm-thumb" />` : ''}
              <div>
                <h3>${htmlEscape(confirmHeadingText)}</h3>
                <p>${htmlEscape(confirmScheduleLine)}</p>
              </div>
            </div>

            <div class="booking-confirm-meta-grid">
              <div>
                <span>${htmlEscape(t('booking.s5.holder'))}</span>
                <strong>${htmlEscape(res.cliente_nombre)} · ${htmlEscape(res.cliente_email)}</strong>
              </div>
              <div>
                <span>${htmlEscape(t('booking.s5.est_total'))}</span>
                <strong>$${Number(res.total || 0).toFixed(2)} USD ${htmlEscape(t('booking.s5.inc_vat'))}</strong>
              </div>
            </div>

            ${Array.isArray(res.extra_daypass_dates) && res.extra_daypass_dates.length ? `
              <div class="booking-confirm-extra-row">
                <span>${htmlEscape(t('booking.s5.extra_dp_days', { count: res.extra_daypass_dates.length }))}</span>
                <strong>${htmlEscape(res.extra_daypass_dates.join(', '))}</strong>
              </div>
            ` : ''}
          </div>

          ${reservedPlan && reservedPlan.tipo === 'mensual' && reservationHoursPerMonth > 0 ? `
            <div class="booking-quote-info-box">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
              <p>${t('booking.s5.wallet_info_html', {
                total: reservationTotalHours,
                perMonth: reservationHoursPerMonth,
                months: reservationMonths,
                avail: reservationAvailableHours
              })}</p>
            </div>
          ` : ''}

          ${depositHtml}

          <div class="booking-confirm-next">
            <h3>${htmlEscape(t('booking.s5.next_title'))}</h3>
            <ol class="booking-confirm-steps-3">
              <li>
                <span class="booking-process-num">01</span>
                <p>${htmlEscape(t('booking.s5.step1'))}</p>
              </li>
              <li>
                <span class="booking-process-num">02</span>
                <p>${htmlEscape(t('booking.s5.step2'))}</p>
              </li>
              <li>
                <span class="booking-process-num">03</span>
                <p>${htmlEscape(t('booking.s5.step3'))}</p>
              </li>
            </ol>
          </div>

          <div class="booking-confirm-actions">
            <div class="booking-confirm-cta-row">
              <button type="button" class="btn btn-primary btn-lg" onclick="window.openMyReservationsWithCode('${htmlEscape(res.codigo)}','${htmlEscape(res.cliente_email)}')">
                ${htmlEscape(t('booking.s5.btn_my_res'))}
              </button>
              <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn-confirm-whatsapp">
                ${getIcon('whatsapp', 18)}
                <span>${htmlEscape(t('booking.s5.btn_whatsapp'))}</span>
              </a>
            </div>
            <div class="booking-confirm-sublinks">
              <button type="button" class="booking-back-inline-link" onclick="window.print()">${htmlEscape(t('booking.s5.btn_print'))}</button>
              <span aria-hidden="true">·</span>
              <button type="button" class="booking-back-inline-link" onclick="navigateTo('landing')">${htmlEscape(t('booking.s5.btn_home'))}</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  window.addEventListener('mh:langchange', () => {
    syncUserHeader();
    renderBusinessHoursSummary();
    renderSpacesCatalog(state.homeSpaceFilter || 'all');
    renderExperienceSection();
    renderPlansCatalog(state.homePlanFilter || 'all');
    renderGalleryView();

    if (state.currentView === 'space-detail') {
      renderSpaceDetailView();
    }

    // Re-render Auth modal in-place preserving typed draft
    const authModal = document.getElementById('user-auth-modal');
    if (authModal) {
      const nameEl = document.getElementById('auth-name');
      const emailEl = document.getElementById('auth-email');
      const phoneEl = document.getElementById('auth-phone');
      const docPrefEl = document.getElementById('auth-doc-prefix');
      const docDigEl = document.getElementById('auth-doc-digits');
      const pwEl = document.getElementById('auth-password');
      state._authDraft = {
        name: nameEl ? nameEl.value : '',
        email: emailEl ? emailEl.value : undefined,
        phone: phoneEl ? phoneEl.value : '',
        docPrefix: docPrefEl ? docPrefEl.value : 'V',
        docDigits: docDigEl ? docDigEl.value : '',
        password: pwEl ? pwEl.value : ''
      };
      const closeBtn = authModal.querySelector('.auth-stitch-close');
      if (closeBtn) closeBtn.setAttribute('aria-label', t('auth.close_aria'));
      renderAuthForm();
    }

    if (state.currentView === 'booking') {
      if (state.booking.currentStep === 4) {
        captureBookingStep4FormState();
      }
      renderBookingFlow();
      if (document.getElementById('room-switcher-modal')) {
        window.openRoomSwitcherModal();
      }
    } else if (state.currentView === 'terms' || state.currentView === 'privacy') {
      syncLegalBackButtons();
    } else if (state.currentView === 'reservations') {
      renderReservationsFromCache();
    } else if (state.currentView === 'admin') {
      if (!isStaffUser()) {
        renderAdminPanel();
      } else {
        const adminContainer = document.getElementById('admin-content-area');
        if (adminContainer) {
          renderAdminDashboard(adminContainer, state._adminReservations || []);
        }
        // Re-render open admin modals in-place preserving any typed notes
        if (document.getElementById('admin-status-confirm-modal') && state._adminStatusModal) {
          const noteEl = document.getElementById('admin-confirm-note-input');
          const typed = noteEl ? noteEl.value : '';
          window.openAdminStatusConfirmModal(state._adminStatusModal.id, state._adminStatusModal.targetStatus, typed);
        } else if (document.getElementById('admin-reservation-detail-modal') && state._adminDetailModalId) {
          const noteEl = document.getElementById(`admin-note-${state._adminDetailModalId}`);
          const typed = noteEl ? noteEl.value : null;
          window.openAdminReservationDetail(state._adminDetailModalId, typed);
        } else if (document.getElementById('admin-manual-booking-modal')) {
          window.openAdminManualBookingModal();
        }
      }
    }

    // Re-render Multi-Day Wallet Redemption Modal in-place without closing or losing selections
    if (document.getElementById('wallet-redeem-modal') && state.walletRedeem && state.walletRedeem.wallet) {
      renderWalletRedeemModalHeader();
      renderWalletRedeemModalBody();
    }

    // Re-render Lightbox in-place preserving current index without closing
    if (state.lightbox && state.lightbox.open && document.getElementById('mh-lightbox-modal')) {
      const prevIdx = state.lightbox.index || 0;
      const srcInfo = state.lightbox.source;
      if (srcInfo && srcInfo.type === 'gx' && state._gxSets && state._gxSets[srcInfo.setKey]) {
        state.lightbox.items = state._gxSets[srcInfo.setKey];
        state.lightbox.index = Math.min(prevIdx, Math.max(state.lightbox.items.length - 1, 0));
        renderLightboxModal();
      } else if (srcInfo && srcInfo.type === 'room-card' && srcInfo.spaceId) {
        window.openRoomCardLightbox(srcInfo.spaceId);
        state.lightbox.index = Math.min(prevIdx, Math.max(state.lightbox.items.length - 1, 0));
        updateLightboxSlide();
      } else if (srcInfo && srcInfo.type === 'extra-room' && srcInfo.spaceId) {
        window.openExtraRoomPhotosLightbox(srcInfo.spaceId);
        state.lightbox.index = Math.min(prevIdx, Math.max(state.lightbox.items.length - 1, 0));
        updateLightboxSlide();
      } else if (srcInfo && srcInfo.type === 'detail-gallery' && Array.isArray(state._activeDetailLightboxItems) && state._activeDetailLightboxItems.length) {
        state.lightbox.items = state._activeDetailLightboxItems;
        state.lightbox.index = Math.min(prevIdx, Math.max(state.lightbox.items.length - 1, 0));
        renderLightboxModal();
      } else {
        renderLightboxModal();
      }
    }
  });

  window.openMyReservationsWithCode = async function(codigo, email) {
    state.reservationsLookup.codigo = codigo || '';
    state.reservationsLookup.email = email || '';
    navigateTo('reservations');
    if (codigo && email) {
      await performReservationLookup(codigo, email);
    }
  };

  window.goToStep = function(stepNum) {
    if (state.booking.currentStep === 4 && stepNum !== 4) {
      captureBookingStep4FormState();
    }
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
          alert(t('booking.alert.pick_1_day'));
          return;
        }
        if (plan && plan.tipo === 'mensual' && (!state.booking.monthlyRangeStartMonth || !state.booking.durationMonths || !state.booking.selectedDate)) {
          alert(t('booking.alert.pick_1_month'));
          return;
        }
        if (plan && ['espacio-compartido-fijo', 'equipo-metrohub-6'].includes(plan.id)) {
          const startDate = state.booking.selectedDate;
          const endDate = computeMonthlyEffectiveEndDate(startDate, state.booking.durationMonths || 1);
          const avail = normalizeSharedZoneDeskAvail(db.getCachedDeskAvailability('shared_zone', 'espacio-compartido', startDate, endDate));
          if (!avail || avail.available_desks <= 0 || state.booking.desksCount > avail.available_desks) {
            alert(t('booking.alert.shared_desks_left', { avail: avail ? avail.available_desks : 0 }));
            return;
          }
        } else if (plan && ['oficinas-privadas', 'escritorio-fijo-oficina-privada', 'equipo-metrohub-4'].includes(plan.id)) {
          const startDate = state.booking.selectedDate;
          const endDate = computeMonthlyEffectiveEndDate(startDate, state.booking.durationMonths || 1);
          if (!state.booking.selectedUnitId) {
            alert(t('booking.alert.pick_office'));
            return;
          }
          const ctx = buildActiveAvailabilityContext(plan, { unitId: state.booking.selectedUnitId });
          if (!isRangeAvailableForActiveContext(startDate, endDate, ctx)) {
            alert(plan.id === 'escritorio-fijo-oficina-privada'
              ? t('booking.alert.no_desks_office')
              : t('booking.alert.office_not_full'));
            return;
          }
          const selectedUnitObj = db.getPhysicalUnit(state.booking.selectedUnitId);
          const unitState = computeUnitAvailabilityEntry(selectedUnitObj, ctx.allUnitRanges, startDate, endDate, plan.id);
          if (plan.id === 'escritorio-fijo-oficina-privada') {
            const avail = unitState.deskAvail;
            if (!avail || avail.available_desks <= 0 || state.booking.desksCount > avail.available_desks) {
              alert(t('booking.alert.office_desks_left', { avail: avail ? avail.available_desks : 0 }));
              return;
            }
          } else if (!unitState.fullOfficeAvailable) {
            alert(t('booking.alert.office_not_full'));
            return;
          }
        }
      } else {
        const hasHours = Object.values(state.booking.daysMap || {}).some(h => h && h.length);
        if (!hasHours) {
          alert(t('booking.alert.pick_1_hour'));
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
    const map = {
      pendiente: 'res.status_pendiente',
      confirmada: 'res.status_confirmada',
      cancelada: 'res.status_cancelada',
      rechazada: 'res.status_rechazada'
    };
    return map[status] ? t(map[status]) : status;
  }

  function formatReservationDate(value) {
    if (!value) return t('booking.date_unavailable');
    if (i18n && typeof i18n.formatDateLocale === 'function') {
      return i18n.formatDateLocale(value, { dateStyle: 'long' });
    }
    return new Intl.DateTimeFormat(isEn() ? 'en-US' : 'es-VE', {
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
        state.reservationsLookup.error = t('res.lookup_not_found');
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
    if (type === 'canje_horas') return t('res.type_canje');
    if (type === 'mensual') return t('res.type_mensual');
    return t('res.type_puntual');
  }

  function formatWalletDate(dateStr) {
    if (!dateStr) return '—';
    const clean = String(dateStr).slice(0, 10);
    if (isEn() && i18n && typeof i18n.formatDateLocale === 'function' && /^\d{4}-\d{2}-\d{2}$/.test(clean)) {
      return i18n.formatDateLocale(clean, { month: 'short', day: 'numeric', year: 'numeric' });
    }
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
        : t('booking.date_range_to', { start: formatWalletDate(r.start_date), end: formatWalletDate(r.end_date) });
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

  window.setReservationsFilter = function(filter) {
    const prevFilter = state.reservationsFilter || 'all';
    const nextFilter = ['all', 'active', 'exchange', 'finished'].includes(filter) ? filter : 'all';
    const changed = nextFilter !== prevFilter;
    state.reservationsFilter = nextFilter;

    const tabsBar = document.getElementById('reservations-filter-tabs');
    let activeBtn = null;
    document.querySelectorAll('#reservations-filter-tabs .res-filter-tab').forEach(btn => {
      const on = btn.dataset.filter === state.reservationsFilter;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', String(on));
      if (on) activeBtn = btn;
    });
    if (tabsBar && activeBtn) {
      syncFilterIndicator(tabsBar, activeBtn, false);
    }

    let visibleCount = 0;
    const visibleCards = [];
    document.querySelectorAll('#reservations-cards-list .res-history-card').forEach(card => {
      const cats = card.dataset.category || '';
      const show = state.reservationsFilter === 'all' || cats.split(' ').includes(state.reservationsFilter);
      card.hidden = !show;
      if (show) {
        visibleCount++;
        visibleCards.push(card);
      }
    });
    const emptyFilter = document.getElementById('reservations-filter-empty');
    if (emptyFilter) emptyFilter.hidden = visibleCount > 0;

    if (changed) {
      if (visibleCards.length) {
        applyFilterStagger(visibleCards, null, { retrigger: true });
      } else if (emptyFilter && !emptyFilter.hidden) {
        applyFilterStagger([emptyFilter], null, { retrigger: true });
      }
    }
  };

  function renderReservationsHeroBanner() {
    const heroPhoto = GALLERY_ENHANCED_PHOTOS.ch02ComunidadSocial || 'assets/img/espacios/area-social/img-4241.jpg';
    return `
      <header class="booking-hero-banner res-hero-banner">
        <img src="${htmlEscape(heroPhoto)}" alt="" class="booking-hero-bg" aria-hidden="true" />
        <div class="booking-hero-scrim" aria-hidden="true"></div>
        <div class="booking-hero-inner res-container">
          <div class="booking-hero-head">
            <button type="button" class="booking-hero-back" onclick="navigateTo('home')">${htmlEscape(t('res.hero_back'))}</button>
            <h1 class="booking-hero-title">${htmlEscape(t('res.hero_title'))}</h1>
          </div>
        </div>
      </header>
    `;
  }

  function renderReservationsMarkup(container, wallets, reservations, loadError = '') {
    const today = getCaracasDate();
    const activeWallets = (wallets || []).filter(w =>
      w.status === 'activa' && (Number(w.total_hours) - Number(w.used_hours)) > 0 && String(w.valid_until) >= today
    );
    const totalAvailableHours = activeWallets.reduce((acc, w) => acc + Math.max(Number(w.total_hours || 0) - Number(w.used_hours || 0), 0), 0);

    const activeFilter = state.reservationsFilter || 'all';

    const walletsSectionHtml = activeWallets.length ? `
      <div class="res-wallets-grid">
        ${activeWallets.map(w => {
          const totalHours = Math.max(Number(w.total_hours) || 0, 1);
          const usedHours = Math.max(Number(w.used_hours) || 0, 0);
          const remainingHours = Math.max(totalHours - usedHours, 0);
          const porcentajeRestante = Math.max(0, Math.min(100, (remainingHours / totalHours) * 100));
          const eligibleList = getEligibleWalletSpaceIds(w);
          const eligibleNames = eligibleList.map(id => {
            const s = db.getSpace(id);
            return s ? trSpace(s) : id;
          }).join(' · ');
          const planTitle = w.plan_name ? trPlan(trSpace(w.plan_name)) : t('res.wallet_default_plan');

          return `
            <article class="res-wallet-card">
              <div class="res-wallet-head">
                <h3>${htmlEscape(planTitle)}</h3>
                <span class="res-wallet-validity">${htmlEscape(t('res.wallet_valid_until', { date: formatWalletDate(w.valid_until) }))}</span>
              </div>
              <div class="res-wallet-metrics">
                <div class="res-wallet-hours-main">
                  <strong>${remainingHours}h</strong>
                  <span>${htmlEscape(t('res.wallet_avail_of', { total: totalHours }))}</span>
                </div>
                <span class="res-wallet-used">${htmlEscape(t('res.wallet_used', { used: usedHours }))}</span>
              </div>
              <div class="res-wallet-progress" role="progressbar" aria-valuenow="${remainingHours}" aria-valuemin="0" aria-valuemax="${totalHours}" aria-label="${htmlEscape(t('res.wallet_progress_aria', { remaining: remainingHours, total: totalHours }))}">
                <div class="res-wallet-progress-fill" style="width: ${porcentajeRestante.toFixed(1)}%;"></div>
              </div>
              <div class="res-wallet-footer">
                <span class="res-wallet-eligible">${htmlEscape(t('res.wallet_valid_in', { rooms: eligibleNames }))}${w.reservation_code ? ` · ${htmlEscape(w.reservation_code)}` : ''}</span>
                <button type="button" class="res-wallet-redeem-btn" onclick="window.openWalletRedeemModal('${htmlEscape(w.id)}')">
                  ${htmlEscape(t('res.wallet_redeem_btn'))}
                </button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    ` : `
      <div class="res-empty-inline">
        <strong>${htmlEscape(t('res.wallets_empty_title'))}</strong>
        <p>${htmlEscape(t('res.wallets_empty_desc'))}</p>
      </div>
    `;

    const buildReservationPills = (r) => {
      const daysMap = r && r.days_map && typeof r.days_map === 'object' ? r.days_map : {};
      const entries = Object.entries(daysMap)
        .filter(([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && Array.isArray(v) && v.length)
        .sort(([a], [b]) => a.localeCompare(b));
      if (!entries.length) {
        const dateLabel = r.start_date === r.end_date
          ? formatWalletDate(r.start_date)
          : `${formatWalletDate(r.start_date)} – ${formatWalletDate(r.end_date)}`;
        return `<span class="res-schedule-date">${htmlEscape(dateLabel)}</span>`;
      }
      return entries.map(([dk, slots]) => `
        <span class="res-schedule-date">${htmlEscape(formatWalletDate(dk))}</span>
        ${slots.slice().sort((a, b) => Number(a) - Number(b)).map(h => `<span class="res-hour-pill">${htmlEscape(formatHourRange(h))}</span>`).join('')}
      `).join('');
    };

    const reservationsHtml = (reservations || []).length ? `
      <div class="res-history-list" id="reservations-cards-list">
        ${reservations.map(r => {
          const st = r.status || r.estado || 'pendiente';
          const isCanje = r.reservation_type === 'canje_horas' || String(r.code || r.codigo || '').startsWith('CH-');
          const redeemedHours = isCanje ? getTotalRedemptionHours(r) : 0;
          const isFinished = st === 'cancelada' || st === 'rechazada' || (r.end_date && String(r.end_date).slice(0, 10) < today);
          const cats = [];
          if (isCanje) cats.push('exchange');
          if (isFinished) cats.push('finished');
          else if (st === 'pendiente' || st === 'confirmada') cats.push('active');
          const statusBorderCls = isCanje
            ? 'is-accent-canje'
            : (st === 'confirmada' ? 'is-accent-confirmed' : (st === 'pendiente' ? 'is-accent-pending' : 'is-accent-finished'));

          const spaceLabel = trPlan(trSpace(r.space_name || ''));
          const unitLabel = r.unit_name ? trSpace(r.unit_name) : '';
          const cardTitle = unitLabel && !spaceLabel.includes(unitLabel)
            ? `${spaceLabel} · ${unitLabel}`
            : spaceLabel;
          const hourUnit = (redeemedHours || 1) === 1 ? t('booking.side.hour_singular') : t('booking.side.hour_plural');

          return `
            <article class="res-history-card ${statusBorderCls}" data-category="${cats.join(' ')}" ${activeFilter !== 'all' && !cats.includes(activeFilter) ? 'hidden' : ''}>
              <div class="res-history-left">
                <div class="res-history-badges">
                  <span class="res-code-pill ${isCanje ? 'is-canje' : ''}">${htmlEscape(r.code || r.codigo)}</span>
                  <span class="res-status-pill is-${htmlEscape(st)}">${htmlEscape(reservationStatusLabel(st))}</span>
                  <span class="res-type-meta">· ${htmlEscape(isCanje && r.parent_reservation_code ? t('res.from_wallet_code', { code: r.parent_reservation_code }) : getReservationTypeLabel(r.reservation_type))}</span>
                </div>
                <h3 class="res-history-title">${htmlEscape(cardTitle)}</h3>
                <div class="res-history-schedule">
                  ${buildReservationPills(r)}
                  ${r.included_room_hours > 0 ? `<span class="res-schedule-date">${htmlEscape(t('res.included_wallet', { hours: r.included_room_hours }))}</span>` : ''}
                </div>
                ${r.admin_notes ? `<p class="res-history-note">${htmlEscape(t('res.team_note', { note: r.admin_notes }))}</p>` : ''}
              </div>
              <div class="res-history-right">
                ${isCanje ? `
                  <strong class="res-amount-hero">${redeemedHours || 1} ${htmlEscape(hourUnit)}</strong>
                  <span class="res-canje-included">${htmlEscape(t('res.canje_included'))}</span>
                ` : `
                  <strong class="res-amount-hero">$${Number(r.total || 0).toFixed(2)} USD</strong>
                  <span class="res-amount-sub">${htmlEscape(t('res.includes_vat'))}</span>
                `}
              </div>
            </article>
          `;
        }).join('')}
      </div>
      <div id="reservations-filter-empty" class="res-empty-inline" hidden>
        <strong>${htmlEscape(t('res.filter_empty_title'))}</strong>
        <p>${htmlEscape(t('res.filter_empty_desc'))}</p>
      </div>
    ` : `
      <div class="res-empty-inline">
        <strong>${htmlEscape(t('res.empty_title'))}</strong>
        <p>${htmlEscape(t('res.empty_desc'))}</p>
        <button type="button" class="btn btn-primary btn-sm" style="margin-top:0.75rem;" onclick="navigateTo('home', 'section-spaces')">${htmlEscape(t('res.explore_spaces_btn'))}</button>
      </div>
    `;

    const filterTabs = [
      ['all', t('res.tab_all')],
      ['active', t('res.tab_active')],
      ['exchange', t('res.tab_exchange')],
      ['finished', t('res.tab_finished')]
    ];

    container.innerHTML = `
      ${renderReservationsHeroBanner()}
      <div class="res-page-body">
        <div class="res-container">
          ${loadError ? `<p class="auth-error" style="margin-bottom:1rem;">${htmlEscape(loadError)}</p>` : ''}
          ${state.walletSuccessNotice ? `<div class="res-success-notice" role="status">${htmlEscape(state.walletSuccessNotice)}</div>` : ''}

          <section class="res-wallets-section" aria-label="${htmlEscape(t('res.wallets_aria'))}">
            <div class="res-wallets-topbar">
              <span class="res-eyebrow">${htmlEscape(t('res.wallets_eyebrow'))}</span>
              <div class="res-wallets-topbar-actions">
                <span class="res-total-hours-pill">${htmlEscape(t('res.total_avail', { count: totalAvailableHours, unit: totalAvailableHours === 1 ? t('booking.side.hour_singular') : t('booking.side.hour_plural') }))}</span>
                <button type="button" class="res-new-booking-pill" onclick="navigateTo('home', 'section-spaces')">${htmlEscape(t('res.new_booking_btn'))}</button>
              </div>
            </div>
            ${walletsSectionHtml}
          </section>

          <section class="res-history-section" aria-label="${htmlEscape(t('res.history_aria'))}">
            <div class="res-filter-tabs" id="reservations-filter-tabs" role="tablist" aria-label="${htmlEscape(t('res.filter_aria'))}">
              ${filterTabs.map(([key, label]) => `
                <button type="button" role="tab" data-filter="${key}" aria-selected="${activeFilter === key}"
                  class="res-filter-tab ${activeFilter === key ? 'active' : ''}"
                  onclick="window.setReservationsFilter('${key}')">${htmlEscape(label)}</button>
              `).join('')}
            </div>
            ${reservationsHtml}
          </section>
        </div>
      </div>
    `;
    const visibleCount = container.querySelectorAll('#reservations-cards-list .res-history-card:not([hidden])').length;
    const emptyFilter = document.getElementById('reservations-filter-empty');
    if (emptyFilter) emptyFilter.hidden = visibleCount > 0;
    initSlidingFilterBars(container, true);
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => initSlidingFilterBars(container, true));
    }
  }

  function renderReservationsFromCache() {
    const container = document.getElementById('reservations-content-area');
    if (!container) return;
    if (!state.session || !state.session.user) {
      renderReservations();
      return;
    }
    if (Array.isArray(state._cachedReservations)) {
      renderReservationsMarkup(container, state._cachedWallets || [], state._cachedReservations, state._reservationsLoadError || '');
    } else {
      renderReservations();
    }
  }

  async function renderReservations() {
    const container = document.getElementById('reservations-content-area');
    if (!container) return;

    if (!state.session || !state.session.user) {
      container.innerHTML = `
        ${renderReservationsHeroBanner()}
        <div class="res-page-body">
          <div class="res-container">
            <div class="res-auth-empty-card">
              <h2>${htmlEscape(t('res.auth_title'))}</h2>
              <p>${htmlEscape(t('res.auth_sub'))}</p>
              <div class="res-auth-empty-actions">
                <button type="button" class="btn btn-primary btn-lg" onclick="window.openAuthModal('login', 'reservations')">${htmlEscape(t('auth.tab_login'))}</button>
                <button type="button" class="btn btn-outline btn-lg" onclick="window.openAuthModal('register', 'reservations')">${htmlEscape(t('auth.tab_register'))}</button>
              </div>
            </div>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      ${renderReservationsHeroBanner()}
      <div class="res-page-body">
        <div class="res-container">
          <div class="res-auth-empty-card"><p>${htmlEscape(t('res.loading'))}</p></div>
        </div>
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

    state._cachedWallets = wallets || [];
    state._cachedReservations = reservations || [];
    state._reservationsLoadError = loadError;

    renderReservationsMarkup(container, state._cachedWallets, state._cachedReservations, loadError);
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
    const strictIds = ['beijing', 'londres'];
    const dbEligible = db.getSpaces(true)
      .filter(s => s.elegible_bolsa_horas === true && strictIds.includes(s.id))
      .map(s => s.id);
    const allowed = dbEligible.length ? dbEligible : strictIds;
    if (wallet && Array.isArray(wallet.eligible_spaces) && wallet.eligible_spaces.length) {
      const intersection = wallet.eligible_spaces.filter(id => allowed.includes(id));
      if (intersection.length) return intersection;
    }
    return allowed;
  }

  function renderWalletRedeemModalHeader() {
    const header = document.getElementById('wallet-redeem-header');
    const wr = state.walletRedeem;
    if (!header || !wr || !wr.wallet) return;
    const wallet = wr.wallet;
    const remaining = Math.max(Number(wallet.total_hours || 0) - Number(wallet.used_hours || 0), 0);
    const planLabel = wallet.plan_name ? trPlan(trSpace(wallet.plan_name)) : t('res.wallet_default_plan');
    header.innerHTML = `
      <div class="wallet-stitch-header-copy">
        <span class="wallet-stitch-pill">${htmlEscape(t('wallet.pill'))}${wallet.reservation_code ? ` · ${htmlEscape(wallet.reservation_code)}` : ''}</span>
        <h2 class="wallet-stitch-title" id="wallet-redeem-title">${htmlEscape(t('wallet.title'))}</h2>
        <p class="wallet-stitch-sub">${htmlEscape(t('wallet.sub', {
          plan: planLabel,
          remaining,
          total: wallet.total_hours,
          date: formatWalletDate(wallet.valid_until)
        }))}</p>
      </div>
      <button type="button" class="auth-stitch-close" onclick="window.closeWalletRedeemModal()" aria-label="${htmlEscape(t('auth.close_aria'))}">×</button>
    `;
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
      <div class="modal-overlay active wallet-stitch-overlay" id="wallet-redeem-modal" role="dialog" aria-modal="true" aria-labelledby="wallet-redeem-title" onclick="if(event.target===this) window.closeWalletRedeemModal()">
        <div class="modal-box wallet-redeem-modal-box wallet-stitch-dialog">
          <div class="wallet-stitch-header" id="wallet-redeem-header"></div>
          <div class="wallet-stitch-body" id="wallet-redeem-body"></div>
        </div>
      </div>
    `);

    renderWalletRedeemModalHeader();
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
        wr.error = t('wallet.err_limit', {
          remaining,
          unit: remaining === 1 ? t('wallet.avail_unit_one') : t('wallet.avail_unit_many')
        });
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
      wr.error = t('wallet.err_pick_slot');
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
      state.walletSuccessNotice = t('wallet.success_notice', {
        code,
        space: space ? trSpace(space) : wr.spaceId,
        hours: totalHours,
        hourUnit: totalHours === 1 ? t('booking.side.hour_singular') : t('booking.side.hour_plural'),
        days: daysCount,
        dayUnit: daysCount === 1 ? t('booking.q.day_word_one') : t('booking.q.day_word_many')
      });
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
    const weekDays = i18n ? i18n.getWeekdayLabels({ mondayFirst: true }) : ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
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
          ? `<small>${htmlEscape(t('wallet.closed'))}</small>`
          : (hasHours
            ? `<span class="calendar-hours-badge">${dayHours.length}h</span>`
            : ''));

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
      <div class="date-strip-container daypass-calendar calendar-card wallet-cal-compact">
        <div class="date-strip-header">
          <div class="date-strip-title">${formatMonthLabel(monthKey)}</div>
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
      slotsHtml = `<p class="wallet-slots-loading">${htmlEscape(t('wallet.loading_slots'))}</p>`;
    } else if (!hoursCfg.abierto) {
      slotsHtml = `<div class="closed-day-message">${htmlEscape(t('wallet.closed_sunday'))}</div>`;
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
    const selectedCountText = remaining === 1
      ? t('wallet.selected_count_one', { selected: totalSelected, remaining })
      : t('wallet.selected_count_many', { selected: totalSelected, remaining });
    const confirmBtnText = wr.submitting
      ? t('wallet.confirming')
      : t('wallet.confirm_btn', {
          count: totalSelected,
          unit: totalSelected === 1 ? t('booking.side.hour_singular') : t('booking.side.hour_plural')
        });

    body.innerHTML = `
      <div class="wallet-stitch-content">
        <div class="wallet-step-block">
          <h3 class="wallet-step-heading">${htmlEscape(t('wallet.step1'))}</h3>
          <div class="wallet-stitch-rooms">
            ${eligible.map(id => {
              const sp = db.getSpace(id);
              const spName = sp ? trSpace(sp) : id;
              const active = wr.spaceId === id;
              const cap = sp ? (sp.capacidad_max || sp.cap_maxima) : (id === 'beijing' ? 6 : 15);
              const thumb = sp ? (getSpacePhotos(sp)[0] || '') : '';
              const capText = id === 'beijing'
                ? t('wallet.room_cap_beijing', { cap })
                : t('wallet.room_cap_londres', { cap });
              return `
                <button type="button" class="wallet-stitch-room-card ${active ? 'is-selected' : ''}" onclick="window.selectWalletRedeemSpace('${htmlEscape(id)}')" aria-pressed="${active}">
                  <div class="wallet-stitch-room-left">
                    ${thumb ? `<img src="${htmlEscape(thumb)}" alt="${htmlEscape(spName)}" class="wallet-stitch-room-thumb" />` : ''}
                    <div>
                      <strong>${htmlEscape(spName)}</strong>
                      <span>${htmlEscape(capText)}</span>
                    </div>
                  </div>
                  <span class="wallet-stitch-room-check" aria-hidden="true">${getIcon('check', 13)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="wallet-stitch-grid-2">
          <div class="wallet-step-block">
            <h3 class="wallet-step-heading">${htmlEscape(t('wallet.step2'))}</h3>
            ${renderWalletRedeemCalendar7x6(wr)}
          </div>
          <div class="wallet-step-block">
            <h3 class="wallet-step-heading">${htmlEscape(t('wallet.step3'))} · <span>${htmlEscape(formatShortDayChipLabel(wr.selectedDate))}</span></h3>
            ${slotsHtml}
          </div>
        </div>

        ${wr.error ? `<p class="auth-error" style="margin:0;">${htmlEscape(wr.error)}</p>` : ''}
      </div>

      <div class="wallet-stitch-footer">
        <div class="wallet-stitch-footer-summary">
          <strong>${htmlEscape(selectedCountText)}</strong>
          ${selectedEntries.map(([d, slots]) => `
            <span class="wallet-stitch-day-chip">${htmlEscape(formatShortDayChipLabel(d))}: ${htmlEscape(formatHoursRangesList(slots))} (${slots.length}h)</span>
          `).join('')}
          ${totalSelected > 0 ? `<button type="button" class="booking-text-action" onclick="window.clearWalletRedeemSelection()">${htmlEscape(t('wallet.clear_btn'))}</button>` : ''}
        </div>
        <button type="button" class="btn btn-primary wallet-stitch-confirm-btn" onclick="window.confirmWalletRedemption()" ${wr.submitting || totalSelected === 0 ? 'disabled' : ''}>
          ${htmlEscape(confirmBtnText)}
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

    if (!state._sessionRestored && !state.session) {
      document.body.classList.remove('is-admin-mode');
      container.innerHTML = `
        <div class="admin-gate-shell">
          <div class="admin-gate-card">
            <span class="admin-gate-eyebrow">${htmlEscape(t('admin.gate.panel_eyebrow'))}</span>
            <h2>${htmlEscape(t('admin.gate.verifying_title'))}</h2>
            <p>${htmlEscape(t('admin.gate.verifying_desc'))}</p>
          </div>
        </div>
      `;
      return;
    }

    if (!state.session) {
      document.body.classList.remove('is-admin-mode');
      container.innerHTML = `
        <div class="admin-gate-shell">
          <div class="admin-gate-card">
            <span class="admin-gate-eyebrow">${htmlEscape(t('admin.gate.panel_eyebrow'))}</span>
            <h2>${htmlEscape(t('admin.gate.login_title'))}</h2>
            <p>${htmlEscape(t('admin.gate.login_desc'))}</p>
            <div class="admin-gate-actions">
              <button type="button" class="btn btn-primary" onclick="window.openAuthModal('login', 'admin')">${htmlEscape(t('admin.gate.enter_btn'))}</button>
              <button type="button" class="btn btn-outline" onclick="window.navigateTo('home')">${htmlEscape(t('admin.gate.back_public'))}</button>
            </div>
          </div>
        </div>
      `;
      if (!document.getElementById('user-auth-modal')) {
        openAuthModal('login', 'admin');
      }
      return;
    }

    if (!isStaffUser()) {
      document.body.classList.remove('is-admin-mode');
      navigateTo('home');
      return;
    }

    document.body.classList.add('is-admin-mode');
    container.innerHTML = adminPanelShell(
      `<div class="admin-loading-card"><p>${htmlEscape(t('admin.loading_live'))}</p></div>`,
      state.adminTab
    );
    try {
      const reservations = state.adminTab === 'reservations' ? await db.adminGetReservations() : (state._adminReservations || []);
      state._adminReservations = reservations;
      renderAdminDashboard(container, reservations);
    } catch (error) {
      container.innerHTML = adminPanelShell(
        `<div class="admin-loading-card"><p class="auth-error">${htmlEscape(translateAuthError(error))}</p></div>`,
        state.adminTab
      );
    }
  }

  window.setAdminFilterStatus = function(status) {
    state.adminFilterStatus = status || 'all';
    const container = document.getElementById('admin-content-area');
    if (container) renderAdminDashboard(container, state._adminReservations || []);
  };

  window.setAdminFilterSpace = function(spaceName) {
    state.adminFilterSpace = spaceName || 'all';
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

  function invalidateAppAvailabilityCaches() {
    if (typeof db.invalidateAvailabilityCache === 'function') {
      db.invalidateAvailabilityCache();
    }
    if (sharedZonePrefetchedYears && typeof sharedZonePrefetchedYears.clear === 'function') {
      sharedZonePrefetchedYears.clear();
    }
    state.booking.lastUnitRangesFetchKey = '';
    state.booking.lastMonthlyFetchKey = '';
    state.booking.lastDeskFetchKey = '';
    state.booking.lastSocialFetchKey = '';
    state.booking.lastRoomFetchKey = '';
    state.booking.lastExtraRoomFetchKey = '';
    state.booking.extraRoomOccupancyCache = {};
  }

  window.adminConfirmAndCredit = async function(id) {
    const existing = (state._adminReservations || []).find(item => String(item.id) === String(id));
    const existingStatus = existing ? (existing.status || existing.estado || 'pendiente') : null;
    if (existingStatus === 'rechazada' || existingStatus === 'cancelada') {
      showAdminToast(t('admin.toast.already_closed_confirm'), 'error');
      return;
    }
    const noteEl = document.getElementById(`admin-note-${id}`);
    const note = noteEl ? noteEl.value.trim() : '';
    window.closeAdminReservationDetail();
    try {
      const res = await db.adminConfirmReservation(id, note || null);
      invalidateAppAvailabilityCaches();
      const msg = (res && res.walletCreated && res.wallet)
        ? t('admin.toast.confirmed_credit', {
            hours: res.wallet.total_hours,
            plan: trPlan(trSpace(res.wallet.plan_name || ''))
          })
        : t('admin.toast.confirmed_ok');
      await renderAdminPanel();
      showAdminToast(msg, 'success');
    } catch (error) {
      showAdminToast(translateAuthError(error), 'error');
    }
  };

  window.closeAdminStatusConfirmModal = function() {
    state._adminStatusModal = null;
    const el = document.getElementById('admin-status-confirm-modal');
    if (el) el.remove();
  };

  window.openAdminStatusConfirmModal = function(id, targetStatus, prefilledNote = null) {
    const r = (state._adminReservations || []).find(item => String(item.id) === String(id));
    if (!r) return;
    const currentStatus = r.status || r.estado || 'pendiente';
    if (currentStatus === 'rechazada' || currentStatus === 'cancelada') {
      showAdminToast(t('admin.toast.already_closed'), 'error');
      return;
    }
    if (targetStatus === 'rechazada' && currentStatus !== 'pendiente') {
      showAdminToast(t('admin.toast.only_reject_pending'), 'error');
      return;
    }
    if (targetStatus === 'cancelada' && currentStatus !== 'confirmada') {
      showAdminToast(t('admin.toast.only_cancel_confirmed'), 'error');
      return;
    }

    const detailNoteEl = document.getElementById(`admin-note-${id}`);
    const initialNote = prefilledNote !== null
      ? prefilledNote
      : (detailNoteEl ? detailNoteEl.value.trim() : (r.admin_notes || ''));

    window.closeAdminReservationDetail();
    window.closeAdminStatusConfirmModal();
    state._adminStatusModal = { id: r.id, targetStatus };

    const code = r.code || r.codigo || '—';
    const isCancel = targetStatus === 'cancelada';
    const hasHoursWallet = Number(r.included_room_hours || 0) > 0;
    const title = isCancel
      ? t('admin.confirm.cancel_title', { code })
      : t('admin.confirm.reject_title', { code });
    const bodyText = isCancel
      ? t('admin.confirm.cancel_body')
      : t('admin.confirm.reject_body');
    const walletWarningHtml = (isCancel && hasHoursWallet)
      ? `<p class="admin-confirm-wallet-note">${htmlEscape(t('admin.confirm.wallet_warn'))}</p>`
      : '';
    const noteLabel = isCancel ? t('admin.confirm.cancel_note_label') : t('admin.confirm.reject_note_label');
    const notePlaceholder = isCancel
      ? t('admin.confirm.cancel_note_ph')
      : t('admin.confirm.reject_note_ph');
    const confirmBtnLabel = isCancel ? t('admin.confirm.cancel_btn') : t('admin.confirm.reject_btn');

    document.body.insertAdjacentHTML('beforeend', `
      <div class="modal-overlay active auth-stitch-overlay" id="admin-status-confirm-modal" onclick="if (event.target === this) window.closeAdminStatusConfirmModal()">
        <div class="admin-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-confirm-title">
          <div class="admin-confirm-head">
            <span class="admin-confirm-badge is-danger">${htmlEscape(t('admin.confirm.badge'))}</span>
            <h3 id="admin-confirm-title">${htmlEscape(title)}</h3>
          </div>
          <div class="admin-confirm-body">
            <p class="admin-confirm-copy">${htmlEscape(bodyText)}</p>
            ${walletWarningHtml}
            <div class="form-group" style="margin-top:0.85rem; margin-bottom:0;">
              <label class="form-label" for="admin-confirm-note-input">${htmlEscape(noteLabel)}</label>
              <input type="text" class="form-control" id="admin-confirm-note-input" placeholder="${htmlEscape(notePlaceholder)}" value="${htmlEscape(initialNote)}" />
            </div>
          </div>
          <div class="admin-confirm-foot">
            <button type="button" class="btn btn-outline btn-sm" onclick="window.closeAdminStatusConfirmModal()">${htmlEscape(t('admin.common.back'))}</button>
            <button type="button" id="admin-confirm-submit-btn" class="admin-confirm-danger-btn" onclick="window.executeAdminStatusChange('${htmlEscape(r.id)}', '${htmlEscape(targetStatus)}')">${htmlEscape(confirmBtnLabel)}</button>
          </div>
        </div>
      </div>
    `);
  };

  window.executeAdminStatusChange = async function(id, targetStatus) {
    const r = (state._adminReservations || []).find(item => String(item.id) === String(id));
    const code = (r && (r.code || r.codigo)) || '—';
    const noteEl = document.getElementById('admin-confirm-note-input');
    const note = noteEl ? noteEl.value.trim() : '';
    const submitBtn = document.getElementById('admin-confirm-submit-btn');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = t('admin.common.processing');
    }
    try {
      await db.adminUpdateReservationStatus(id, targetStatus, note || null);
      invalidateAppAvailabilityCaches();
      window.closeAdminStatusConfirmModal();
      await renderAdminPanel();
      const toastMsg = targetStatus === 'rechazada'
        ? t('admin.toast.rejected_ok', { code })
        : t('admin.toast.cancelled_ok', { code });
      showAdminToast(toastMsg, 'success');
    } catch (error) {
      window.closeAdminStatusConfirmModal();
      showAdminToast(translateAuthError(error), 'error');
    }
  };

  window.adminUpdateStatusWithNote = async function(id, status) {
    if (status === 'rechazada' || status === 'cancelada') {
      window.openAdminStatusConfirmModal(id, status);
      return;
    }
    const noteEl = document.getElementById(`admin-note-${id}`);
    const note = noteEl ? noteEl.value.trim() : '';
    window.closeAdminReservationDetail();
    try {
      await db.adminUpdateReservationStatus(id, status, note);
      invalidateAppAvailabilityCaches();
      await renderAdminPanel();
      showAdminToast(t('admin.toast.status_updated', { status: reservationStatusLabel(status) }), 'success');
    } catch (error) {
      showAdminToast(translateAuthError(error), 'error');
    }
  };

  window.closeAdminReservationDetail = function() {
    state._adminDetailModalId = null;
    const el = document.getElementById('admin-reservation-detail-modal');
    if (el) el.remove();
  };

  window.openAdminReservationDetail = function(id, prefilledNote = null) {
    const r = (state._adminReservations || []).find(item => String(item.id) === String(id));
    if (!r) return;
    window.closeAdminReservationDetail();
    state._adminDetailModalId = r.id;
    const st = r.status || r.estado || 'pendiente';
    const isRedemption = r.reservation_type === 'room_credit_redemption' || r.reservation_type === 'canje_horas' || String(r.code || r.codigo || '').startsWith('CH-');
    const dateStr = r.start_date === r.end_date
      ? formatWalletDate(r.start_date)
      : `${formatWalletDate(r.start_date)} – ${formatWalletDate(r.end_date)}`;
    const confirmLabel = Number(r.included_room_hours || 0) > 0
      ? t('admin.res.btn_confirm_credit_title', { hours: r.included_room_hours })
      : t('admin.res.btn_confirm_title');
    const spaceLabel = trPlan(trSpace(r.space_name || '')) || t('admin.res.space_fallback');
    const unitLabel = r.unit_name ? trSpace(r.unit_name) : '';
    const detailHeading = unitLabel && !spaceLabel.includes(unitLabel) ? `${spaceLabel} · ${unitLabel}` : spaceLabel;
    const hoursCount = Number(r.hours_count || r.hours || 0);
    const hoursUnit = hoursCount === 1 ? t('booking.side.hour_singular') : t('booking.side.hour_plural');
    const noteValue = prefilledNote !== null ? prefilledNote : (r.admin_notes || '');

    document.body.insertAdjacentHTML('beforeend', `
      <div class="modal-overlay active auth-stitch-overlay" id="admin-reservation-detail-modal" onclick="if (event.target === this) window.closeAdminReservationDetail()">
        <div class="admin-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-detail-title">
          <div class="admin-detail-head">
            <div>
              <span class="admin-detail-code">${htmlEscape(r.code || r.codigo || '—')}</span>
              <h3 id="admin-detail-title">${htmlEscape(detailHeading)}</h3>
            </div>
            <button type="button" class="auth-stitch-close" onclick="window.closeAdminReservationDetail()" aria-label="${htmlEscape(t('admin.detail.close_aria'))}">✕</button>
          </div>
          <div class="admin-detail-body">
            <div class="admin-detail-grid">
              <div><span>${htmlEscape(t('admin.detail.status'))}</span><strong><span class="admin-status-pill is-${htmlEscape(isRedemption ? 'canje' : st)}">${htmlEscape(isRedemption ? t('res.type_canje') : reservationStatusLabel(st))}</span></strong></div>
              <div><span>${htmlEscape(t('admin.detail.type'))}</span><strong>${htmlEscape(getReservationTypeLabel(r.reservation_type))}</strong></div>
              <div><span>${htmlEscape(t('admin.detail.client'))}</span><strong>${htmlEscape(r.cliente_nombre || '—')}</strong></div>
              <div><span>${htmlEscape(t('admin.detail.email'))}</span><strong>${htmlEscape(r.cliente_email || '—')}</strong></div>
              <div><span>${htmlEscape(t('admin.detail.phone'))}</span><strong>${htmlEscape(r.cliente_telefono || '—')}</strong></div>
              <div><span>${htmlEscape(t('admin.detail.date_period'))}</span><strong>${htmlEscape(dateStr)}</strong></div>
              <div><span>${htmlEscape(t('admin.detail.subtotal'))}</span><strong>${isRedemption ? htmlEscape(t('admin.detail.included_plan')) : `$${Number(r.subtotal || 0).toFixed(2)} USD`}</strong></div>
              <div><span>${htmlEscape(t('admin.detail.total_vat'))}</span><strong>${isRedemption ? `${hoursCount} ${htmlEscape(hoursUnit)}` : `$${Number(r.total || 0).toFixed(2)} USD`}</strong></div>
            </div>
            ${st === 'pendiente' && Number(r.included_room_hours || 0) > 0 ? `<p class="admin-detail-hours-pill">${t('admin.detail.credit_notice_html', { hours: Number(r.included_room_hours) })}</p>` : ''}
            <div class="form-group" style="margin-top:0.75rem; margin-bottom:0;">
              <label class="form-label" for="admin-note-${htmlEscape(r.id)}">${htmlEscape(t('admin.detail.note_label'))}</label>
              <input type="text" class="form-control" id="admin-note-${htmlEscape(r.id)}" placeholder="${htmlEscape(t('admin.detail.note_ph'))}" value="${htmlEscape(noteValue)}" ${(st === 'rechazada' || st === 'cancelada') ? 'readonly' : ''} />
            </div>
          </div>
          <div class="admin-detail-foot">
            ${st === 'pendiente' ? `<button type="button" class="btn btn-primary btn-sm" onclick="window.adminConfirmAndCredit('${htmlEscape(r.id)}')">${htmlEscape(confirmLabel)}</button>` : ''}
            ${st === 'pendiente' ? `<button type="button" class="btn btn-outline btn-sm" onclick="window.openAdminStatusConfirmModal('${htmlEscape(r.id)}', 'rechazada')">${htmlEscape(t('admin.res.btn_reject'))}</button>` : ''}
            ${st === 'confirmada' ? `<button type="button" class="btn btn-outline btn-sm" onclick="window.openAdminStatusConfirmModal('${htmlEscape(r.id)}', 'cancelada')">${htmlEscape(t('admin.res.btn_cancel'))}</button>` : ''}
            ${st === 'rechazada' ? `<span class="admin-terminal-label">${htmlEscape(t('admin.res.closed_final'))}</span>` : ''}
            ${st === 'cancelada' ? `<span class="admin-terminal-label">${htmlEscape(t('admin.res.cancelled_final'))}</span>` : ''}
            <button type="button" class="btn btn-outline btn-sm" onclick="window.closeAdminReservationDetail()">${htmlEscape(t('admin.common.close'))}</button>
          </div>
        </div>
      </div>
    `);
  };

  window.closeAdminManualBookingModal = function() {
    const el = document.getElementById('admin-manual-booking-modal');
    if (el) el.remove();
  };

  window.openAdminManualBookingModal = function() {
    window.closeAdminManualBookingModal();
    const rooms = db.getSpaces(true).filter(s => s.categoria === 'salas' || s.categoria === 'metropolis' || s.id === 'area-social');
    document.body.insertAdjacentHTML('beforeend', `
      <div class="modal-overlay active auth-stitch-overlay" id="admin-manual-booking-modal" onclick="if (event.target === this) window.closeAdminManualBookingModal()">
        <div class="admin-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-manual-title">
          <div class="admin-detail-head">
            <div>
              <span class="admin-detail-code">${htmlEscape(t('admin.manual.eyebrow'))}</span>
              <h3 id="admin-manual-title">${htmlEscape(t('admin.manual.title'))}</h3>
            </div>
            <button type="button" class="auth-stitch-close" onclick="window.closeAdminManualBookingModal()" aria-label="${htmlEscape(t('admin.common.close'))}">✕</button>
          </div>
          <div class="admin-detail-body">
            <p style="margin:0 0 1rem; font-size:0.84rem; color:#5C5650;">${htmlEscape(t('admin.manual.desc'))}</p>
            <div class="admin-manual-grid">
              ${rooms.map(sp => `
                <button type="button" class="admin-manual-option" onclick="window.closeAdminManualBookingModal(); window.startBookingForSpace('${htmlEscape(sp.id)}')">
                  <strong>${htmlEscape(trSpace(sp))}</strong>
                  <span>${htmlEscape(t('admin.manual.hourly_cta'))}</span>
                </button>
              `).join('')}
              <button type="button" class="admin-manual-option" onclick="window.closeAdminManualBookingModal(); window.openOfficeCatalogView()">
                <strong>${htmlEscape(t('admin.manual.offices_title'))}</strong>
                <span>${htmlEscape(t('admin.manual.monthly_cta'))}</span>
              </button>
              <button type="button" class="admin-manual-option" onclick="window.closeAdminManualBookingModal(); window.openFixedDesksView()">
                <strong>${htmlEscape(t('admin.manual.desks_title'))}</strong>
                <span>${htmlEscape(t('admin.manual.monthly_cta'))}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `);
  };

  window.adminExportReservationsCSV = function() {
    const list = getFilteredAdminReservations(state._adminReservations || []);
    const headers = t('admin.csv.headers').split(',');
    const esc = val => `"${String(val == null ? '' : val).replace(/"/g, '""')}"`;
    const csvRows = [
      headers.map(esc).join(','),
      ...list.map(r => [
        r.code || r.codigo || '',
        reservationStatusLabel(r.status || r.estado),
        getReservationTypeLabel(r.reservation_type),
        r.cliente_nombre || '',
        r.cliente_email || '',
        r.cliente_telefono || '',
        trPlan(trSpace(r.space_name || '')),
        r.unit_name ? trSpace(r.unit_name) : '',
        r.start_date || '',
        r.end_date || '',
        Number(r.subtotal || 0).toFixed(2),
        Number(r.iva || 0).toFixed(2),
        Number(r.total || 0).toFixed(2),
        r.admin_notes || ''
      ].map(esc).join(','))
    ];
    const blob = new Blob(['\uFEFF' + csvRows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `metro-hub-reservas-${getCaracasDate()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showAdminToast(t('admin.toast.csv_exported', {
      count: list.length,
      unit: list.length === 1 ? t('admin.toast.res_word_one') : t('admin.toast.res_word_many')
    }), 'success');
  };

  function getFilteredAdminReservations(reservations) {
    const q = (state.adminSearchQuery || '').trim().toLowerCase();
    return (reservations || []).filter(r => {
      const st = r.status || r.estado || 'pendiente';
      const isRedemption = r.reservation_type === 'room_credit_redemption' || String(r.code || r.codigo || '').startsWith('CH-');
      if (state.adminFilterStatus === 'canje_horas') {
        if (!isRedemption) return false;
      } else if (state.adminFilterStatus !== 'all' && st !== state.adminFilterStatus) {
        return false;
      }
      if (state.adminFilterSpace && state.adminFilterSpace !== 'all') {
        if (String(r.space_name || '') !== state.adminFilterSpace) return false;
      }
      if (!q) return true;
      return (
        String(r.code || r.codigo || '').toLowerCase().includes(q) ||
        String(r.cliente_nombre || '').toLowerCase().includes(q) ||
        String(r.cliente_email || '').toLowerCase().includes(q) ||
        String(r.space_name || '').toLowerCase().includes(q)
      );
    });
  }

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

    const allList = reservations || [];
    const filtered = getFilteredAdminReservations(allList);
    const currentMonthPrefix = getCaracasDate().slice(0, 7);

    const pendingCount = allList.filter(r => (r.status || r.estado) === 'pendiente').length;
    const confirmedMonthCount = allList.filter(r => {
      const st = r.status || r.estado;
      const d = String(r.start_date || r.created_at || '').slice(0, 7);
      return st === 'confirmada' && d === currentMonthPrefix;
    }).length;
    const confirmedAll = allList.filter(r => (r.status || r.estado) === 'confirmada');
    const subtotalSum = confirmedAll.reduce((acc, r) => acc + Number(r.subtotal || 0), 0);
    const ivaSum = confirmedAll.reduce((acc, r) => acc + Number(r.iva || 0), 0);

    const uniqueSpaceNames = [...new Set(allList.map(r => r.space_name).filter(Boolean))].sort();

    const rowsHtml = filtered.length ? filtered.map(r => {
      const st = r.status || r.estado || 'pendiente';
      const isRedemption = r.reservation_type === 'room_credit_redemption' || r.reservation_type === 'canje_horas' || String(r.code || r.codigo || '').startsWith('CH-');
      const statusVariant = isRedemption ? 'canje' : st;
      const statusText = isRedemption ? t('admin.res.badge_canje') : reservationStatusLabel(st);
      const dateStr = r.start_date === r.end_date
        ? formatWalletDate(r.start_date)
        : `${formatWalletDate(r.start_date)} – ${formatWalletDate(r.end_date)}`;
      const slotsMeta = Array.isArray(r.slots) && r.slots.length
        ? ` · ${formatHoursRangesList(r.slots)}`
        : '';
      const spaceLabel = trPlan(trSpace(r.space_name || '')) || t('admin.res.space_fallback');
      const unitLabel = r.unit_name ? trSpace(r.unit_name) : '';
      const spaceLine1 = unitLabel && !spaceLabel.includes(unitLabel) ? `${spaceLabel} · ${unitLabel}` : spaceLabel;
      const hoursVal = Number(r.hours_count || r.hours || (Array.isArray(r.slots) ? r.slots.length : 0) || 0);
      const hourUnit = (hoursVal || 1) === 1 ? t('booking.side.hour_singular') : t('booking.side.hour_plural');
      const totalLine1 = isRedemption
        ? `${hoursVal || 1} ${hourUnit}`
        : `$${Number(r.total || 0).toFixed(2)}`;
      const totalLine2 = isRedemption
        ? t('admin.res.redemption_sub')
        : (Number(r.included_room_hours || 0) > 0
          ? t('admin.res.hours_incl_short', { hours: Number(r.included_room_hours) })
          : t('admin.res.sub_short', { amount: Number(r.subtotal || 0).toFixed(2) }));
      const confirmTitle = Number(r.included_room_hours || 0) > 0
        ? t('admin.res.btn_confirm_credit_title', { hours: r.included_room_hours })
        : t('admin.res.btn_confirm_title');

      return `
        <div class="admin-res-row is-status-${htmlEscape(statusVariant)}" role="row">
          <div class="admin-res-cell admin-col-code" role="cell">
            <strong class="admin-cell-line1">${htmlEscape(r.code || r.codigo || '—')}</strong>
            <span class="admin-cell-line2"><span class="admin-status-pill is-${htmlEscape(statusVariant)}">${htmlEscape(statusText)}</span></span>
          </div>
          <div class="admin-res-cell admin-col-client" role="cell">
            <strong class="admin-cell-line1" title="${htmlEscape(r.cliente_nombre || '—')}">${htmlEscape(r.cliente_nombre || '—')}</strong>
            <span class="admin-cell-line2" title="${htmlEscape(r.cliente_email || '—')}">${htmlEscape(r.cliente_email || '—')}</span>
          </div>
          <div class="admin-res-cell admin-col-space" role="cell">
            <strong class="admin-cell-line1" title="${htmlEscape(spaceLine1)}">${htmlEscape(spaceLine1)}</strong>
            <span class="admin-cell-line2" title="${htmlEscape(dateStr + slotsMeta)}">${htmlEscape(dateStr + slotsMeta)}</span>
          </div>
          <div class="admin-res-cell admin-col-total" role="cell">
            <strong class="admin-cell-line1 ${isRedemption ? 'is-canje-val' : ''}">${htmlEscape(totalLine1)}</strong>
            <span class="admin-cell-line2">${htmlEscape(totalLine2)}</span>
          </div>
          <div class="admin-res-cell admin-col-actions" role="cell">
            <div class="admin-row-actions">
              ${st === 'pendiente' ? `<button type="button" class="admin-act-btn is-confirm" onclick="window.adminConfirmAndCredit('${htmlEscape(r.id)}')" title="${htmlEscape(confirmTitle)}">${htmlEscape(t('admin.res.btn_confirm'))}</button>` : ''}
              ${st === 'pendiente' ? `<button type="button" class="admin-act-btn is-reject" onclick="window.openAdminStatusConfirmModal('${htmlEscape(r.id)}', 'rechazada')" title="${htmlEscape(t('admin.res.btn_reject_title'))}">${htmlEscape(t('admin.res.btn_reject'))}</button>` : ''}
              ${st === 'confirmada' ? `<button type="button" class="admin-act-btn is-reject" onclick="window.openAdminStatusConfirmModal('${htmlEscape(r.id)}', 'cancelada')" title="${htmlEscape(t('admin.res.btn_cancel_title'))}">${htmlEscape(t('admin.res.btn_cancel'))}</button>` : ''}
              ${st === 'rechazada' ? `<span class="admin-terminal-label">${htmlEscape(t('admin.res.closed_final'))}</span>` : ''}
              ${st === 'cancelada' ? `<span class="admin-terminal-label">${htmlEscape(t('admin.res.cancelled_final'))}</span>` : ''}
              <button type="button" class="admin-act-btn is-detail" onclick="window.openAdminReservationDetail('${htmlEscape(r.id)}')" title="${htmlEscape(t('admin.res.btn_detail_title'))}">${htmlEscape(st === 'pendiente' ? t('admin.res.btn_note') : t('admin.res.btn_view'))}</button>
            </div>
          </div>
        </div>
      `;
    }).join('') : `
      <div class="admin-res-empty">${htmlEscape(t('admin.res.empty_filter'))}</div>
    `;

    container.innerHTML = adminPanelShell(`
      <div class="admin-page-head">
        <div>
          <h1 class="admin-page-title">${htmlEscape(t('admin.res.title'))}</h1>
          <p class="admin-page-sub">${htmlEscape(t('admin.res.sub'))}</p>
        </div>
        <div class="admin-page-head-actions">
          <button type="button" class="btn btn-outline btn-sm" onclick="window.adminExportReservationsCSV()">${htmlEscape(t('admin.res.export_csv'))}</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.openAdminManualBookingModal()">${htmlEscape(t('admin.res.manual_btn'))}</button>
        </div>
      </div>

      <div class="admin-kpi-grid">
        <div class="admin-kpi-card is-kpi-pending">
          <span class="admin-kpi-label">${htmlEscape(t('admin.kpi.pending_label'))}</span>
          <strong class="admin-kpi-value">${pendingCount}</strong>
          <span class="admin-kpi-meta">${htmlEscape(t('admin.kpi.pending_meta'))}</span>
        </div>
        <div class="admin-kpi-card is-kpi-confirmed">
          <span class="admin-kpi-label">${htmlEscape(t('admin.kpi.confirmed_label'))}</span>
          <strong class="admin-kpi-value">${confirmedMonthCount}</strong>
          <span class="admin-kpi-meta">${htmlEscape(t('admin.kpi.confirmed_meta', { count: confirmedAll.length }))}</span>
        </div>
        <div class="admin-kpi-card">
          <span class="admin-kpi-label">${htmlEscape(t('admin.kpi.subtotal_label'))}</span>
          <strong class="admin-kpi-value">$${subtotalSum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
          <span class="admin-kpi-meta">${htmlEscape(t('admin.kpi.subtotal_meta'))}</span>
        </div>
        <div class="admin-kpi-card">
          <span class="admin-kpi-label">${htmlEscape(t('admin.kpi.vat_label'))}</span>
          <strong class="admin-kpi-value">$${ivaSum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
          <span class="admin-kpi-meta">${htmlEscape(t('admin.kpi.vat_meta', { total: (subtotalSum + ivaSum).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }))}</span>
        </div>
      </div>

      <div class="admin-table-card">
        <div class="admin-table-toolbar">
          <input type="search" id="admin-search-input" class="form-control admin-search-input" placeholder="${htmlEscape(t('admin.res.search_placeholder'))}" value="${htmlEscape(state.adminSearchQuery)}" oninput="window.setAdminSearchQuery(this.value)" />
          <div class="admin-table-selects">
            <select class="form-control admin-filter-select" aria-label="${htmlEscape(t('admin.res.filter_status_aria'))}" onchange="window.setAdminFilterStatus(this.value)">
              <option value="all" ${state.adminFilterStatus === 'all' ? 'selected' : ''}>${htmlEscape(t('admin.res.all_statuses'))}</option>
              <option value="pendiente" ${state.adminFilterStatus === 'pendiente' ? 'selected' : ''}>${htmlEscape(t('res.status_pendiente'))}</option>
              <option value="confirmada" ${state.adminFilterStatus === 'confirmada' ? 'selected' : ''}>${htmlEscape(t('res.status_confirmada'))}</option>
              <option value="canje_horas" ${state.adminFilterStatus === 'canje_horas' ? 'selected' : ''}>${htmlEscape(t('res.type_canje'))}</option>
              <option value="rechazada" ${state.adminFilterStatus === 'rechazada' ? 'selected' : ''}>${htmlEscape(t('res.status_rechazada'))}</option>
              <option value="cancelada" ${state.adminFilterStatus === 'cancelada' ? 'selected' : ''}>${htmlEscape(t('res.status_cancelada'))}</option>
            </select>
            <select class="form-control admin-filter-select" aria-label="${htmlEscape(t('admin.res.filter_space_aria'))}" onchange="window.setAdminFilterSpace(this.value)">
              <option value="all" ${state.adminFilterSpace === 'all' ? 'selected' : ''}>${htmlEscape(t('admin.res.all_spaces'))}</option>
              ${uniqueSpaceNames.map(spName => `<option value="${htmlEscape(spName)}" ${state.adminFilterSpace === spName ? 'selected' : ''}>${htmlEscape(trPlan(trSpace(spName)))}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="admin-res-table-scroll">
          <div class="admin-res-grid" role="table" aria-label="${htmlEscape(t('admin.res.table_aria'))}">
            <div class="admin-res-header" role="row">
              <div class="admin-res-th admin-col-code" role="columnheader">${htmlEscape(t('admin.res.th_code'))}</div>
              <div class="admin-res-th admin-col-client" role="columnheader">${htmlEscape(t('admin.res.th_client'))}</div>
              <div class="admin-res-th admin-col-space" role="columnheader">${htmlEscape(t('admin.res.th_space'))}</div>
              <div class="admin-res-th admin-col-total" role="columnheader">${htmlEscape(t('admin.res.th_total'))}</div>
              <div class="admin-res-th admin-col-actions" role="columnheader">${htmlEscape(t('admin.res.th_actions'))}</div>
            </div>
            <div class="admin-res-body" role="rowgroup">
              ${rowsHtml}
            </div>
          </div>
        </div>
      </div>
    `, 'reservations');
  }

  function adminPanelShell(content, activeTab) {
    const tabs = [
      ['reservations', t('admin.tab.reservations')],
      ['salas', t('admin.tab.salas')],
      ['oficinas', t('admin.tab.oficinas')],
      ['compartidas', t('admin.tab.compartidas')],
      ['plans', t('admin.tab.plans')],
      ['settings', t('admin.tab.settings')]
    ];
    const adminEmail = (state.profile && state.profile.email) || '';
    const adminRole = ((state.profile && state.profile.role) || 'admin').toUpperCase();
    const langSwitcherHtml = i18n && typeof i18n.renderLangSwitcherHtml === 'function'
      ? i18n.renderLangSwitcherHtml('admin')
      : '';
    return `
      <div class="admin-shell">
        <header class="admin-topbar">
          <div class="admin-topbar-inner">
            <div class="admin-topbar-brand">
              <a href="#inicio" class="admin-topbar-logo" onclick="event.preventDefault(); window.navigateTo('home')">
                <span class="brand-logo-text">METRO<span>-HUB</span></span>
              </a>
              <span class="admin-role-badge">${htmlEscape(adminRole)}</span>
            </div>
            <div class="admin-topbar-right">
              ${langSwitcherHtml}
              <span class="admin-topbar-email">${htmlEscape(adminEmail)}</span>
              <button type="button" class="admin-topbar-link" onclick="window.navigateTo('home')">${htmlEscape(t('admin.topbar.view_public'))}</button>
              <button type="button" class="admin-topbar-logout" onclick="window.adminLogout()">${htmlEscape(t('admin.topbar.logout'))}</button>
            </div>
          </div>
        </header>

        <div class="admin-subnav-wrap">
          <nav class="admin-subnav" aria-label="${htmlEscape(t('admin.subnav.aria'))}">
            ${tabs.map(([id, label]) => `
              <button type="button" class="admin-subnav-tab${activeTab === id ? ' is-active' : ''}" aria-pressed="${activeTab === id}" onclick="window.setAdminTab('${id}')">${htmlEscape(label)}</button>
            `).join('')}
          </nav>
        </div>

        <div class="admin-workspace">
          <div class="admin-workspace-inner">
            ${content}
          </div>
        </div>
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
      if (item.categoria === 'salas') return { cls: 'accent-salas', label: t('admin.cat.salas'), thumb };
      if (item.categoria === 'area-social') return { cls: 'accent-social', label: t('admin.cat.social'), thumb };
      if (item.categoria === 'metropolis' || item.categoria === 'eventos') return { cls: 'accent-eventos', label: t('admin.cat.eventos'), thumb };
      return { cls: 'accent-oficinas', label: t('admin.cat.coworking'), thumb };
    }
    if (kind === 'unit') {
      const thumb = getOfficePhotoSet(item, { allowFallback: false })[0] || '';
      if (item.tipo === 'escritorio_fijo') return { cls: 'accent-social', label: t('admin.cat.fixed_desk'), thumb };
      return { cls: 'accent-oficinas', label: t('admin.cat.exec_office'), thumb };
    }
    // plan
    if (!item || !item.id) return { cls: 'accent-salas', label: t('admin.cat.new_plan'), icon: '✦' };
    if (item.unit_type === 'oficina_privada' || item.unit_type === 'oficina_ejecutiva_4' || item.unit_type === 'oficina_ejecutiva_6_8') {
      return { cls: 'accent-oficinas', label: t('admin.cat.offices'), icon: '🏢' };
    }
    if (item.unit_type === 'escritorio_fijo') {
      return { cls: 'accent-social', label: t('admin.cat.desks'), icon: '🪑' };
    }
    if (item.tipo === 'por_dia') {
      return { cls: 'accent-social', label: t('admin.cat.day_social'), icon: '☀️' };
    }
    return { cls: 'accent-salas', label: t('admin.cat.freelancer'), icon: '⚡' };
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
        <button type="button" class="admin-toast-close" aria-label="${htmlEscape(t('admin.common.close_toast_aria'))}" onclick="window.dismissAdminToast()">×</button>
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

  function adminTrashIcon() {
    return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';
  }

  function adminPhotoIcon() {
    return '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="M21 15l-5-5L5 19"/></svg>';
  }

  function renderAdminSwitch(checked, onClickJs, ariaLabel, showLabel = true) {
    const isOn = Boolean(checked);
    return `
      <div class="adm-switch-wrap">
        <button type="button" role="switch" aria-checked="${isOn}" aria-label="${htmlEscape(ariaLabel)}" class="adm-switch ${isOn ? 'is-on' : ''}" onclick="${onClickJs}">
          <span class="adm-switch-thumb"></span>
        </button>
        ${showLabel ? `<span class="adm-switch-label ${isOn ? 'is-on' : ''}">${htmlEscape(isOn ? t('admin.common.active') : t('admin.common.inactive'))}</span>` : ''}
      </div>
    `;
  }

  window.toggleAdminExpanded = function(group, id) {
    if (!state.adminExpanded) state.adminExpanded = { oficinas: null, salas: null, compartidas: null, plans: null, rates: '' };
    state.adminExpanded[group] = state.adminExpanded[group] === id ? '' : id;
    const container = document.getElementById('admin-content-area');
    if (container) renderAdminDashboard(container, state._adminReservations || []);
  };

  window.adminToggleActive = async function(kind, id) {
    try {
      if (kind === 'unit') {
        const existing = db.getPhysicalUnit(id);
        if (!existing) return;
        const updated = { ...existing, activo: !existing.activo };
        await db.savePhysicalUnitRemote(updated);
        db.savePhysicalUnit(updated, (state.profile && state.profile.email) || 'admin');
        await refreshLiveCatalogAndFrontend(`${trSpace(updated)}: ${updated.activo ? t('admin.common.active') : t('admin.common.inactive')}.`);
      } else if (kind === 'space') {
        const existing = db.getSpace(id);
        if (!existing) return;
        const updated = { ...existing, activo: !existing.activo };
        await db.saveSpaceRemote(updated);
        db.saveSpace(updated, (state.profile && state.profile.email) || 'admin');
        await refreshLiveCatalogAndFrontend(`${trSpace(updated)}: ${updated.activo ? t('admin.common.active') : t('admin.common.inactive')}.`);
      } else if (kind === 'plan') {
        const existing = db.getPlan(id);
        if (!existing) return;
        const updated = { ...existing, activo: !existing.activo };
        await db.savePlanRemote(updated);
        db.savePlan(updated, (state.profile && state.profile.email) || 'admin');
        await refreshLiveCatalogAndFrontend(t('admin.plan.toast_toggle', {
          name: trPlan(updated),
          status: updated.activo ? t('admin.common.active') : t('admin.common.inactive')
        }));
      }
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), 'error');
    }
  };

  function renderAdminCoverStrip(kind, entityId, photos) {
    const uniquePhotos = [...new Set((photos || []).filter(Boolean))];
    const activeCover = uniquePhotos[0] || '';
    const uploadKey = `${kind}:${entityId}`;
    const isUploading = state.adminUploadingKey === uploadKey;
    const inputId = `admin-upload-${kind}-${entityId}`.replace(/[^a-zA-Z0-9-_]/g, '_');

    return `
      <div class="adm-photo-box">
        <div class="adm-photo-head">
          <div class="adm-photo-title">
            ${adminPhotoIcon()}
            <h3>${htmlEscape(t('admin.photo.title'))}</h3>
          </div>
          <label class="adm-upload-pill ${isUploading ? 'is-uploading' : ''}" for="${inputId}">
            <span>${htmlEscape(isUploading ? t('admin.photo.uploading') : t('admin.photo.upload_btn'))}</span>
            <input id="${inputId}" type="file" accept="image/*" multiple hidden ${isUploading ? 'disabled' : ''} onchange="window.adminUploadPhotos(event, '${htmlEscape(kind)}', '${htmlEscape(entityId)}')" />
          </label>
        </div>
        ${uniquePhotos.length ? `
          <div class="adm-photo-grid" role="list" aria-label="${htmlEscape(t('admin.photo.grid_aria'))}">
            ${uniquePhotos.map((src, idx) => {
              const isCurrent = src === activeCover && idx === 0;
              return `
                <div class="adm-photo-tile ${isCurrent ? 'is-cover' : ''}" role="listitem">
                  <img src="${htmlEscape(src)}" alt="${htmlEscape(t('admin.photo.alt', { num: idx + 1 }))}" loading="lazy" />
                  <button type="button" class="adm-photo-remove" aria-label="${htmlEscape(t('admin.photo.remove_aria', { num: idx + 1 }))}" data-kind="${htmlEscape(kind)}" data-entity-id="${htmlEscape(entityId)}" data-photo-index="${idx}" data-photo-url="${htmlEscape(src)}" onclick="window.adminRemovePhoto(this.dataset.kind, this.dataset.entityId, this.dataset.photoUrl, Number(this.dataset.photoIndex))">×</button>
                  <div class="adm-photo-scrim">
                    ${isCurrent
                      ? `<span class="adm-photo-badge-cover">${htmlEscape(t('admin.photo.current_cover'))}</span>`
                      : `<button type="button" class="adm-photo-btn-cover" data-kind="${htmlEscape(kind)}" data-entity-id="${htmlEscape(entityId)}" data-photo-url="${htmlEscape(src)}" onclick="window.adminSetCoverImage(this.dataset.kind, this.dataset.entityId, this.dataset.photoUrl)">${htmlEscape(t('admin.photo.set_cover'))}</button>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `<p class="adm-photo-empty">${htmlEscape(t('admin.photo.empty'))}</p>`}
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
      showAdminToast(t('admin.photo.toast_uploaded', {
        count: res.uploadedUrls.length,
        unit: res.uploadedUrls.length === 1 ? t('admin.photo.unit_one') : t('admin.photo.unit_many')
      }));
    } catch (error) {
      state.adminUploadingKey = '';
      await renderAdminPanel();
      showAdminToast(translateAuthError(error), true);
    }
  };

  window.adminRemovePhoto = async function(kind, id, photoUrl, photoIndex = -1) {
    if (!window.confirm(t('admin.photo.confirm_remove'))) return;
    try {
      await db.removeMediaPhotoRemote(kind, id, photoUrl, photoIndex);
      renderSpacesCatalog(state.homeSpaceFilter || 'all');
      renderGalleryView();
      if (state.spaceDetailType) renderSpaceDetailView();
      await renderAdminPanel();
      showAdminToast(t('admin.photo.toast_removed'));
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
      showAdminToast(t('admin.photo.toast_cover_ok'));
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  async function refreshLiveCatalogAndFrontend(noticeText = '') {
    db.remoteDeskAvailability = {};
    db.remoteSocialCalendar = {};
    await db.hydrateCatalogFromSupabase();
    renderBusinessHoursSummary();
    renderSpacesCatalog(state.homeSpaceFilter || 'all');
    renderExperienceSection();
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
      oficina_privada: t('admin.off.type_priv'),
      oficina_ejecutiva_4: t('admin.off.type_exec4'),
      oficina_ejecutiva_6_8: t('admin.off.type_exec68')
    };
    const expandedId = state.adminExpanded && state.adminExpanded.oficinas !== null
      ? state.adminExpanded.oficinas
      : (units[0] ? units[0].id : '');

    const createFormHtml = state.adminCreateKind === 'oficina' ? `
      <form class="adm-crud-card accent-oficinas" onsubmit="window.adminCreatePhysicalUnit(event)">
        <div class="adm-crud-head">
          <div class="adm-crud-identity">
            <div class="adm-crud-icon accent-oficinas" aria-hidden="true">🏢</div>
            <div>
              <div class="adm-crud-title-row">
                <h2>${htmlEscape(t('admin.off.new_title'))}</h2>
                <span class="adm-cat-pill accent-oficinas">${htmlEscape(t('admin.common.new_record'))}</span>
              </div>
              <p class="adm-crud-sub">${htmlEscape(t('admin.off.new_sub'))}</p>
            </div>
          </div>
          <button type="button" class="adm-btn-outline" onclick="window.toggleAdminCreateForm(null)">${htmlEscape(t('admin.common.cancel'))}</button>
        </div>
        <div class="adm-form-grid">
          <label class="adm-field"><span>${htmlEscape(t('admin.off.f_name'))}</span><input class="adm-input" name="nombre" placeholder="${htmlEscape(t('admin.off.f_name_ph'))}" required /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.off.f_id'))}</span><input class="adm-input" name="id" pattern="[a-z0-9-]*" placeholder="${htmlEscape(t('admin.off.f_id_ph'))}" /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.off.f_price'))}</span><input class="adm-input is-num" type="number" min="0" step="1" name="monthly_price" value="850" required /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.off.f_desks'))}</span><input class="adm-input is-num" type="number" min="0" max="20" name="total_desks" value="0" required /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.off.f_cap_min'))}</span><input class="adm-input is-num" type="number" min="1" name="capacidad_min" value="1" required /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.off.f_cap_max'))}</span><input class="adm-input is-num" type="number" min="1" name="capacidad_max" value="4" required /></label>
          <label class="adm-field is-full"><span>${htmlEscape(t('admin.off.f_desc'))}</span><input class="adm-input" name="descripcion" value="Oficina privada cerrada con acceso L–S, 50 impresiones, 10h de sala y branding." required /></label>
        </div>
        <div class="adm-checks-row">
          <label class="adm-check"><input type="checkbox" name="supports_fixed_desk" /> ${htmlEscape(t('admin.off.chk_fixed'))}</label>
          <label class="adm-check"><input type="checkbox" name="supports_team_4_plan" /> ${htmlEscape(t('admin.off.chk_team4'))}</label>
          <label class="adm-check"><input type="checkbox" name="activo" checked /> ${htmlEscape(t('admin.common.available_for_booking'))}</label>
        </div>
        <div class="adm-crud-foot">
          <button type="submit" class="adm-btn-primary">${htmlEscape(t('admin.off.create_btn'))}</button>
        </div>
      </form>
    ` : '';

    return `
      <div class="adm-section">
        <div class="adm-tab-header">
          <div>
            <h1 class="adm-tab-title">${htmlEscape(t('admin.off.title'))}</h1>
            <p class="adm-tab-sub">${htmlEscape(t('admin.off.sub'))}</p>
          </div>
          <button type="button" class="adm-btn-primary" onclick="window.toggleAdminCreateForm('oficina')">${htmlEscape(t('admin.off.add_btn'))}</button>
        </div>

        ${createFormHtml}

        <div class="adm-cards-stack">
          ${units.map(unit => {
            const meta = getAdminAccentMeta('unit', unit);
            const photos = getOfficePhotoSet(unit, { allowFallback: false });
            const isExpanded = expandedId === unit.id;
            const isFlex = Boolean(unit.supports_fixed_desk);
            const displayName = trSpace(unit);
            const priceFormatted = Number(unit.monthly_price || 550).toLocaleString('en-US');
            const pillText = isFlex ? t('admin.off.pill_flex') : t('admin.off.pill_excl');
            const subText = isFlex
              ? t('admin.off.sub_flex')
              : t('admin.off.sub_excl', { price: priceFormatted, min: unit.capacidad_min, max: unit.capacidad_max });
            const collapsedSub = t('admin.off.collapsed_sub', {
              name: displayName,
              mode: isFlex ? t('admin.off.mode_flex') : t('admin.off.mode_excl'),
              price: priceFormatted,
              min: unit.capacidad_min,
              max: unit.capacidad_max
            });
            const thumbHtml = meta.thumb
              ? `<img src="${htmlEscape(meta.thumb)}" alt="${htmlEscape(displayName)}" class="adm-crud-thumb" loading="lazy" />`
              : `<div class="adm-crud-icon accent-oficinas" aria-hidden="true">🏢</div>`;

            if (!isExpanded) {
              return `
                <article class="adm-crud-card is-collapsed accent-oficinas">
                  <div class="adm-crud-identity">
                    ${thumbHtml}
                    <div>
                      <h2 class="adm-collapsed-title">${htmlEscape(displayName)}</h2>
                      <p class="adm-crud-sub is-num">${htmlEscape(collapsedSub)}</p>
                    </div>
                  </div>
                  <div class="adm-crud-head-actions">
                    ${renderAdminSwitch(unit.activo, `window.adminToggleActive('unit', '${htmlEscape(unit.id)}')`, `${displayName} ${t('admin.common.active')}`)}
                    <button type="button" class="adm-btn-outline" onclick="window.toggleAdminExpanded('oficinas', '${htmlEscape(unit.id)}')">${htmlEscape(t('admin.common.edit'))}</button>
                    <button type="button" class="adm-btn-danger" onclick="window.adminDeletePhysicalUnit('${htmlEscape(unit.id)}', '${htmlEscape(displayName)}')">${adminTrashIcon()}<span>${htmlEscape(t('admin.common.delete'))}</span></button>
                  </div>
                </article>
              `;
            }

            return `
              <form class="adm-crud-card accent-oficinas" onsubmit="window.adminSavePhysicalUnit(event, '${htmlEscape(unit.id)}')">
                <input type="hidden" name="activo" value="${unit.activo ? '1' : ''}" />
                <div class="adm-crud-head">
                  <div class="adm-crud-identity">
                    ${thumbHtml}
                    <div>
                      <div class="adm-crud-title-row">
                        <h2>${htmlEscape(displayName)}</h2>
                        <span class="adm-cat-pill accent-oficinas">${htmlEscape(pillText)}</span>
                      </div>
                      <p class="adm-crud-sub">${htmlEscape(subText)}</p>
                    </div>
                  </div>
                  <div class="adm-crud-head-actions">
                    ${renderAdminSwitch(unit.activo, `window.adminToggleActive('unit', '${htmlEscape(unit.id)}')`, `${displayName} ${t('admin.common.active')}`)}
                    <button type="button" class="adm-btn-outline" onclick="window.toggleAdminExpanded('oficinas', '${htmlEscape(unit.id)}')">${htmlEscape(t('admin.common.collapse'))}</button>
                    <button type="button" class="adm-btn-danger" onclick="window.adminDeletePhysicalUnit('${htmlEscape(unit.id)}', '${htmlEscape(displayName)}')">${adminTrashIcon()}<span>${htmlEscape(t('admin.common.delete'))}</span></button>
                  </div>
                </div>

                <div class="adm-form-grid">
                  <label class="adm-field"><span>${htmlEscape(t('admin.off.f_name'))}</span><input class="adm-input" name="nombre" value="${htmlEscape(unit.nombre)}" required /></label>
                  <label class="adm-field"><span>${htmlEscape(t('admin.off.f_cap_max'))}</span><input class="adm-input is-num" type="number" min="1" name="capacidad_max" value="${htmlEscape(unit.capacidad_max)}" required /></label>
                  <label class="adm-field"><span>${htmlEscape(t('admin.off.f_desks'))}</span><input class="adm-input is-num" type="number" min="0" max="20" name="total_desks" value="${htmlEscape(unit.total_desks != null ? unit.total_desks : 0)}" required /></label>
                  <label class="adm-field"><span>${htmlEscape(t('admin.off.f_price'))}</span><input class="adm-input is-num" type="number" min="0" step="1" name="monthly_price" value="${htmlEscape(unit.monthly_price != null ? unit.monthly_price : 550)}" required /></label>
                  <label class="adm-field"><span>${htmlEscape(t('admin.off.f_cap_min'))}</span><input class="adm-input is-num" type="number" min="1" name="capacidad_min" value="${htmlEscape(unit.capacidad_min)}" required /></label>
                  <label class="adm-field"><span>${htmlEscape(t('admin.off.f_type'))}</span><select class="adm-input" name="tipo">
                    ${Object.entries(typeLabels).map(([val, lbl]) => `<option value="${val}" ${unit.tipo === val ? 'selected' : ''}>${htmlEscape(lbl)}</option>`).join('')}
                  </select></label>
                  <label class="adm-field is-full"><span>${htmlEscape(t('admin.off.f_desc'))}</span><input class="adm-input" name="descripcion" value="${htmlEscape(unit.descripcion || '')}" /></label>
                </div>

                <div class="adm-checks-row">
                  <label class="adm-check"><input type="checkbox" name="supports_fixed_desk" ${unit.supports_fixed_desk ? 'checked' : ''} /> ${htmlEscape(t('admin.off.chk_fixed'))}</label>
                  <label class="adm-check"><input type="checkbox" name="supports_team_4_plan" ${unit.supports_team_4_plan ? 'checked' : ''} /> ${htmlEscape(t('admin.off.chk_team4'))}</label>
                </div>

                ${renderAdminCoverStrip('unit', unit.id, photos)}

                <div class="adm-crud-foot">
                  <button type="submit" class="adm-btn-primary">${htmlEscape(t('admin.common.save_changes'))}</button>
                </div>
              </form>
            `;
          }).join('')}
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
      await refreshLiveCatalogAndFrontend(t('admin.off.toast_created', { name: created.nombre }));
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  window.adminDeletePhysicalUnit = async function(unitId, unitName) {
    if (!window.confirm(t('admin.off.confirm_delete', { name: unitName }))) return;
    try {
      await db.deletePhysicalUnitRemote(unitId);
      await refreshLiveCatalogAndFrontend(t('admin.off.toast_deleted', { name: unitName }));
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
      activo: form.elements.activo.type === 'checkbox' ? Boolean(form.elements.activo.checked) : Boolean(form.elements.activo.value)
    };
    try {
      await db.savePhysicalUnitRemote(updated);
      db.savePhysicalUnit(updated, (state.profile && state.profile.email) || 'admin');
      await refreshLiveCatalogAndFrontend(t('admin.off.toast_saved', {
        name: updated.nombre,
        price: updated.monthly_price,
        desks: updated.total_desks
      }));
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
    const expandedId = state.adminExpanded && state.adminExpanded[group] !== null
      ? state.adminExpanded[group]
      : (spaces[0] ? spaces[0].id : '');
    const catOptions = [
      ['salas', t('admin.cat.salas')],
      ['area-social', t('admin.cat.social')],
      ['coworking', t('admin.cat.coworking_full')],
      ['metropolis', t('admin.cat.eventos')]
    ];

    const createFormHtml = state.adminCreateKind === createKey ? `
      <form class="adm-crud-card ${isSalas ? 'accent-salas' : 'accent-social'}" onsubmit="window.adminCreateSpace(event, '${createKey}')">
        <div class="adm-crud-head">
          <div class="adm-crud-identity">
            <div class="adm-crud-icon ${isSalas ? 'accent-salas' : 'accent-social'}" aria-hidden="true">${isSalas ? '🏛️' : '✨'}</div>
            <div>
              <div class="adm-crud-title-row">
                <h2>${htmlEscape(isSalas ? t('admin.sp.new_sala') : t('admin.sp.new_area'))}</h2>
                <span class="adm-cat-pill ${isSalas ? 'accent-salas' : 'accent-social'}">${htmlEscape(t('admin.common.new_record'))}</span>
              </div>
              <p class="adm-crud-sub">${htmlEscape(t('admin.sp.new_sub'))}</p>
            </div>
          </div>
          <button type="button" class="adm-btn-outline" onclick="window.toggleAdminCreateForm(null)">${htmlEscape(t('admin.common.cancel'))}</button>
        </div>
        <div class="adm-form-grid">
          <label class="adm-field"><span>${htmlEscape(t('admin.off.f_name'))}</span><input class="adm-input" name="nombre" placeholder="${htmlEscape(isSalas ? t('admin.sp.f_name_ph_sala') : t('admin.sp.f_name_ph_area'))}" required /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.off.f_id'))}</span><input class="adm-input" name="id" pattern="[a-z0-9-]*" placeholder="${htmlEscape(isSalas ? t('admin.sp.f_id_ph_sala') : t('admin.sp.f_id_ph_area'))}" /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.sp.f_cap_max_full'))}</span><input class="adm-input is-num" type="number" min="1" name="capacidad_max" value="${isSalas ? '10' : '25'}" required /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.off.f_desks'))}</span><input class="adm-input is-num" type="number" min="0" max="50" name="total_desks" value="0" /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.sp.f_tables'))}</span><input class="adm-input" name="capacidad_mesa" placeholder="${htmlEscape(t('admin.sp.f_tables_ph'))}" /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.sp.f_chairs'))}</span><input class="adm-input" name="capacidad_sillas" placeholder="${htmlEscape(t('admin.sp.f_chairs_ph'))}" /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.sp.f_cat'))}</span><select class="adm-input" name="categoria">
            ${catOptions.map(([val, lbl]) => `<option value="${val}" ${defaultCat === val ? 'selected' : ''}>${htmlEscape(lbl)}</option>`).join('')}
          </select></label>
          <label class="adm-field is-full"><span>${htmlEscape(t('admin.sp.f_equip'))}</span><input class="adm-input" name="equipamiento" value="Wi-Fi ilimitado, Hidratación, Aire acondicionado" /></label>
          <label class="adm-field is-full"><span>${htmlEscape(t('admin.off.f_desc'))}</span><input class="adm-input" name="descripcion" required /></label>
        </div>
        <div class="adm-checks-row">
          <label class="adm-check"><input type="checkbox" name="elegible_bolsa_horas" /> ${htmlEscape(t('admin.sp.chk_wallet'))}</label>
          <label class="adm-check"><input type="checkbox" name="activo" checked /> ${htmlEscape(t('admin.sp.chk_published'))}</label>
        </div>
        <div class="adm-crud-foot">
          <button type="submit" class="adm-btn-primary">${htmlEscape(t('admin.sp.create_btn'))}</button>
        </div>
      </form>
    ` : '';

    return `
      <div class="adm-section">
        <div class="adm-tab-header">
          <div>
            <h1 class="adm-tab-title">${htmlEscape(isSalas ? t('admin.sp.salas_title') : t('admin.sp.comp_title'))}</h1>
            <p class="adm-tab-sub">${htmlEscape(isSalas ? t('admin.sp.salas_sub') : t('admin.sp.comp_sub'))}</p>
          </div>
          <button type="button" class="adm-btn-primary" onclick="window.toggleAdminCreateForm('${createKey}')">${htmlEscape(isSalas ? t('admin.sp.add_sala') : t('admin.sp.add_area'))}</button>
        </div>

        ${createFormHtml}

        <div class="adm-cards-stack">
          ${spaces.map(space => {
            const meta = getAdminAccentMeta('space', space);
            const photos = getSpacePhotos(space, { allowFallback: false });
            const isExpanded = expandedId === space.id;
            const maxCap = space.capacidad_max || space.cap_maxima;
            const displayName = trSpace(space);
            const thumbHtml = meta.thumb
              ? `<img src="${htmlEscape(meta.thumb)}" alt="${htmlEscape(displayName)}" class="adm-crud-thumb" loading="lazy" />`
              : `<div class="adm-crud-icon ${meta.cls}" aria-hidden="true">🏛️</div>`;

            if (!isExpanded) {
              const collapsedMeta = t('admin.sp.collapsed_meta', {
                cat: meta.label,
                max: maxCap,
                desks: Number(space.total_desks) > 0 ? t('admin.sp.meta_desks', { count: space.total_desks }) : '',
                wallet: space.elegible_bolsa_horas ? t('admin.sp.meta_wallet') : ''
              });
              return `
                <article class="adm-crud-card is-collapsed ${meta.cls}">
                  <div class="adm-crud-identity">
                    ${thumbHtml}
                    <div>
                      <h2 class="adm-collapsed-title">${htmlEscape(displayName)}</h2>
                      <p class="adm-crud-sub is-num">${htmlEscape(collapsedMeta)}</p>
                    </div>
                  </div>
                  <div class="adm-crud-head-actions">
                    ${renderAdminSwitch(space.activo, `window.adminToggleActive('space', '${htmlEscape(space.id)}')`, `${displayName} ${t('admin.common.active')}`)}
                    <button type="button" class="adm-btn-outline" onclick="window.toggleAdminExpanded('${group}', '${htmlEscape(space.id)}')">${htmlEscape(t('admin.common.edit'))}</button>
                    <button type="button" class="adm-btn-danger" onclick="window.adminDeleteSpace('${htmlEscape(space.id)}', '${htmlEscape(displayName)}')">${adminTrashIcon()}<span>${htmlEscape(t('admin.common.delete'))}</span></button>
                  </div>
                </article>
              `;
            }

            const expandedMeta = t('admin.sp.expanded_meta', {
              max: maxCap,
              desks: Number(space.total_desks) > 0 ? t('admin.sp.meta_desks_phys', { count: space.total_desks }) : '',
              wallet: space.elegible_bolsa_horas ? t('admin.sp.meta_wallet_full') : ''
            });

            return `
              <form class="adm-crud-card ${meta.cls}" onsubmit="window.adminSaveSpace(event, '${htmlEscape(space.id)}')">
                <input type="hidden" name="activo" value="${space.activo ? '1' : ''}" />
                <div class="adm-crud-head">
                  <div class="adm-crud-identity">
                    ${thumbHtml}
                    <div>
                      <div class="adm-crud-title-row">
                        <h2>${htmlEscape(displayName)}</h2>
                        <span class="adm-cat-pill ${meta.cls}">${htmlEscape(meta.label)}</span>
                      </div>
                      <p class="adm-crud-sub">${htmlEscape(expandedMeta)}</p>
                    </div>
                  </div>
                  <div class="adm-crud-head-actions">
                    ${renderAdminSwitch(space.activo, `window.adminToggleActive('space', '${htmlEscape(space.id)}')`, `${displayName} ${t('admin.common.active')}`)}
                    <button type="button" class="adm-btn-outline" onclick="window.toggleAdminExpanded('${group}', '${htmlEscape(space.id)}')">${htmlEscape(t('admin.common.collapse'))}</button>
                    <button type="button" class="adm-btn-danger" onclick="window.adminDeleteSpace('${htmlEscape(space.id)}', '${htmlEscape(displayName)}')">${adminTrashIcon()}<span>${htmlEscape(t('admin.common.delete'))}</span></button>
                  </div>
                </div>

                <div class="adm-form-grid">
                  <label class="adm-field"><span>${htmlEscape(t('admin.off.f_name'))}</span><input class="adm-input" name="nombre" value="${htmlEscape(space.nombre)}" required /></label>
                  <label class="adm-field"><span>${htmlEscape(t('admin.off.f_cap_max'))}</span><input class="adm-input is-num" type="number" min="1" name="capacidad_max" value="${htmlEscape(maxCap)}" required /></label>
                  <label class="adm-field"><span>${htmlEscape(t('admin.off.f_desks'))}</span><input class="adm-input is-num" type="number" min="0" max="50" name="total_desks" value="${htmlEscape(space.total_desks != null ? space.total_desks : 0)}" /></label>
                  <label class="adm-field"><span>${htmlEscape(t('admin.sp.f_tables'))}</span><input class="adm-input" name="capacidad_mesa" value="${htmlEscape(space.capacidad_mesa || space.cap_mesa || '')}" /></label>
                  <label class="adm-field"><span>${htmlEscape(t('admin.sp.f_chairs'))}</span><input class="adm-input" name="capacidad_sillas" value="${htmlEscape(space.capacidad_sillas || space.cap_sillas || '')}" /></label>
                  <label class="adm-field"><span>${htmlEscape(t('admin.sp.f_cat'))}</span><select class="adm-input" name="categoria">${catOptions.map(([value, label]) => `<option value="${value}" ${space.categoria === value ? 'selected' : ''}>${htmlEscape(label)}</option>`).join('')}</select></label>
                  <label class="adm-field is-full"><span>${htmlEscape(t('admin.sp.f_equip'))}</span><input class="adm-input" name="equipamiento" value="${htmlEscape((space.equipamiento || space.incluye || []).join(', '))}" /></label>
                  <label class="adm-field is-full"><span>${htmlEscape(t('admin.off.f_desc'))}</span><input class="adm-input" name="descripcion" value="${htmlEscape(space.descripcion || '')}" required /></label>
                </div>

                <div class="adm-checks-row">
                  <label class="adm-check"><input type="checkbox" name="elegible_bolsa_horas" ${space.elegible_bolsa_horas ? 'checked' : ''} /> ${htmlEscape(t('admin.sp.chk_wallet_full'))}</label>
                </div>

                ${renderAdminCoverStrip('space', space.id, photos)}

                <div class="adm-crud-foot">
                  <button type="submit" class="adm-btn-primary">${htmlEscape(t('admin.common.save_changes'))}</button>
                </div>
              </form>
            `;
          }).join('')}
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
      await refreshLiveCatalogAndFrontend(t('admin.sp.toast_created', { name: created.nombre }));
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  window.adminDeleteSpace = async function(spaceId, spaceName) {
    if (!window.confirm(t('admin.off.confirm_delete', { name: spaceName }))) return;
    try {
      await db.deleteSpaceRemote(spaceId);
      await refreshLiveCatalogAndFrontend(t('admin.sp.toast_deleted', { name: spaceName }));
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
      activo: form.elements.activo.type === 'checkbox' ? Boolean(form.elements.activo.checked) : Boolean(form.elements.activo.value)
    };
    try {
      await db.saveSpaceRemote(updated);
      db.saveSpace(updated, (state.profile && state.profile.email) || 'admin');
      await refreshLiveCatalogAndFrontend(t('admin.sp.toast_saved', { name: updated.nombre }));
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  function renderAdminPlanForm(plan, isExpanded = true) {
    const isNew = !plan;
    const values = plan || {
      id: '', nombre: '', tipo: 'mensual', precio: '', frecuencia: '', espacio: '',
      horas_sala: '', horas_sala_mes: 0, badge: '', descripcion: '', beneficios: [], activo: true
    };
    const meta = getAdminAccentMeta('plan', plan);
    const displayName = isNew ? t('admin.plan.new_title') : trPlan(values);
    const periodLabel = values.tipo === 'por_dia' ? t('admin.plan.type_day').toLowerCase() : t('admin.plan.type_month').toLowerCase();
    const hoursLabel = t('admin.plan.hours_per_mo', { hours: Number(values.horas_sala_mes || 0) });

    if (!isNew && !isExpanded) {
      return `
        <article class="adm-crud-card is-collapsed ${meta.cls}">
          <div class="adm-crud-identity">
            <div class="adm-crud-icon ${meta.cls}" aria-hidden="true">${meta.icon}</div>
            <div>
              <h2 class="adm-collapsed-title">${htmlEscape(displayName)}</h2>
              <p class="adm-crud-sub is-num">${htmlEscape(meta.label)} · $${Number(values.precio || 0).toFixed(2)} USD (${htmlEscape(periodLabel)}) · ${htmlEscape(hoursLabel)}</p>
            </div>
          </div>
          <div class="adm-crud-head-actions">
            ${renderAdminSwitch(values.activo, `window.adminToggleActive('plan', '${htmlEscape(values.id)}')`, `${displayName} ${t('admin.common.active')}`)}
            <button type="button" class="adm-btn-outline" onclick="window.toggleAdminExpanded('plans', '${htmlEscape(values.id)}')">${htmlEscape(t('admin.common.edit'))}</button>
            <button type="button" class="adm-btn-danger" onclick="window.adminDeletePlan('${htmlEscape(values.id)}', '${htmlEscape(displayName)}')">${adminTrashIcon()}<span>${htmlEscape(t('admin.common.delete'))}</span></button>
          </div>
        </article>
      `;
    }

    return `
      <form class="adm-crud-card ${meta.cls}" onsubmit="window.adminSavePlan(event)">
        <div class="adm-crud-head">
          <div class="adm-crud-identity">
            <div class="adm-crud-icon ${meta.cls}" aria-hidden="true">${meta.icon}</div>
            <div>
              <div class="adm-crud-title-row">
                <h2>${htmlEscape(displayName)}</h2>
                <span class="adm-cat-pill ${meta.cls}">${htmlEscape(meta.label)}</span>
              </div>
              <p class="adm-crud-sub">${isNew ? htmlEscape(t('admin.plan.new_sub')) : `$${Number(values.precio || 0).toFixed(2)} USD (${htmlEscape(periodLabel)}) · ${htmlEscape(hoursLabel)}`}</p>
            </div>
          </div>
          <div class="adm-crud-head-actions">
            ${isNew
              ? `<button type="button" class="adm-btn-outline" onclick="window.toggleAdminCreateForm(null)">${htmlEscape(t('admin.common.cancel'))}</button>`
              : `
                ${renderAdminSwitch(values.activo, `window.adminToggleActive('plan', '${htmlEscape(values.id)}')`, `${displayName} ${t('admin.common.active')}`)}
                <button type="button" class="adm-btn-outline" onclick="window.toggleAdminExpanded('plans', '${htmlEscape(values.id)}')">${htmlEscape(t('admin.common.collapse'))}</button>
                <button type="button" class="adm-btn-danger" onclick="window.adminDeletePlan('${htmlEscape(values.id)}', '${htmlEscape(displayName)}')">${adminTrashIcon()}<span>${htmlEscape(t('admin.common.delete'))}</span></button>
              `}
          </div>
        </div>
        <input type="hidden" name="original_id" value="${htmlEscape(values.id)}" />
        ${isNew ? '' : `<input type="hidden" name="id" value="${htmlEscape(values.id)}" /><input type="hidden" name="activo" value="${values.activo ? '1' : ''}" />`}
        <div class="adm-form-grid">
          ${isNew ? `<label class="adm-field"><span>${htmlEscape(t('admin.plan.f_id'))}</span><input class="adm-input" name="id" value="" pattern="[a-z0-9-]+" placeholder="${htmlEscape(t('admin.plan.f_id_ph'))}" required /></label>` : ''}
          <label class="adm-field"><span>${htmlEscape(t('admin.off.f_name'))}</span><input class="adm-input" name="nombre" value="${htmlEscape(values.nombre)}" required /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.plan.f_type'))}</span><select class="adm-input" name="tipo"><option value="por_dia" ${values.tipo === 'por_dia' ? 'selected' : ''}>${htmlEscape(t('admin.plan.type_day'))}</option><option value="mensual" ${values.tipo === 'mensual' ? 'selected' : ''}>${htmlEscape(t('admin.plan.type_month'))}</option></select></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.plan.f_price'))}</span><input class="adm-input is-num" type="number" min="0" step="0.01" name="precio" value="${htmlEscape(values.precio)}" required /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.plan.f_freq'))}</span><input class="adm-input" name="frecuencia" value="${htmlEscape(values.frecuencia)}" required /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.plan.f_space'))}</span><input class="adm-input" name="espacio" value="${htmlEscape(values.espacio)}" required /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.plan.f_hours_text'))}</span><input class="adm-input" name="horas_sala" value="${htmlEscape(values.horas_sala)}" required /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.plan.f_hours_num'))}</span><input class="adm-input is-num" type="number" min="0" name="horas_sala_mes" value="${htmlEscape(values.horas_sala_mes != null ? values.horas_sala_mes : 0)}" required /></label>
          <label class="adm-field"><span>${htmlEscape(t('admin.plan.f_badge'))}</span><input class="adm-input" name="badge" value="${htmlEscape(values.badge || '')}" /></label>
          <label class="adm-field is-full"><span>${htmlEscape(t('admin.off.f_desc'))}</span><input class="adm-input" name="descripcion" value="${htmlEscape(values.descripcion || '')}" required /></label>
          <label class="adm-field is-full"><span>${htmlEscape(t('admin.plan.f_benefits'))}</span><input class="adm-input" name="beneficios" value="${htmlEscape((values.beneficios || values.benefits || []).join(', '))}" /></label>
        </div>
        ${isNew ? `<div class="adm-checks-row"><label class="adm-check"><input type="checkbox" name="activo" checked /> ${htmlEscape(t('admin.common.available_for_booking'))}</label></div>` : ''}
        <div class="adm-crud-foot">
          <button type="submit" class="adm-btn-primary">${htmlEscape(isNew ? t('admin.plan.create_btn') : t('admin.common.save_changes'))}</button>
        </div>
      </form>
    `;
  }

  function renderAdminPlans() {
    const plans = db.getPlans(false);
    const expandedId = state.adminExpanded && state.adminExpanded.plans !== null
      ? state.adminExpanded.plans
      : (plans[0] ? plans[0].id : '');
    return `
      <div class="adm-section">
        <div class="adm-tab-header">
          <div>
            <h1 class="adm-tab-title">${htmlEscape(t('admin.plan.title'))}</h1>
            <p class="adm-tab-sub">${htmlEscape(t('admin.plan.sub'))}</p>
          </div>
          <button type="button" class="adm-btn-primary" onclick="window.toggleAdminCreateForm('plan')">${htmlEscape(t('admin.plan.add_btn'))}</button>
        </div>
        ${state.adminCreateKind === 'plan' ? renderAdminPlanForm(null, true) : ''}
        <div class="adm-cards-stack">
          ${plans.map(p => renderAdminPlanForm(p, expandedId === p.id)).join('')}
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
      activo: form.elements.activo.type === 'checkbox' ? Boolean(form.elements.activo.checked) : Boolean(form.elements.activo.value)
    };
    try {
      await db.savePlanRemote(plan);
      db.savePlan(plan, (state.profile && state.profile.email) || 'admin');
      state.adminCreateKind = null;
      await refreshLiveCatalogAndFrontend(t('admin.plan.toast_saved', { name: plan.nombre }));
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  window.adminDeletePlan = async function(planId, planName) {
    if (!window.confirm(t('admin.plan.confirm_delete', { name: planName }))) return;
    try {
      await db.deletePlanRemote(planId);
      await refreshLiveCatalogAndFrontend(t('admin.plan.toast_deleted', { name: planName }));
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), true);
    }
  };

  window.adminDeactivatePlan = window.adminDeletePlan;

  function formatHHMM(h) {
    return `${String(Number(h || 0)).padStart(2, '0')}:00`;
  }

  function parseHourInput(raw, fallback) {
    const str = String(raw || '').trim();
    const match = str.match(/^(\d{1,2})/);
    if (!match) return fallback;
    return Math.max(0, Math.min(24, Number(match[1])));
  }

  window.adminToggleDayGroupOpen = async function(groupKey) {
    const hours = db.getBusinessHours();
    const targetDays = groupKey === 'weekdays' ? [1, 2, 3, 4, 5] : (groupKey === 'saturday' ? [6] : [0]);
    const sample = hours.find(h => h.day === targetDays[0]) || { open: 8, close: 21, abierto: false };
    const nextOpen = !sample.abierto;
    try {
      await Promise.all(targetDays.map(dayNum => {
        const cur = hours.find(h => h.day === dayNum) || { day: dayNum, name: '', open: 9, close: 18 };
        const updated = { ...cur, open: cur.open || 9, close: (cur.close > (cur.open || 9) ? cur.close : 18), abierto: nextOpen };
        db.updateBusinessHour(dayNum, updated, (state.profile && state.profile.email) || 'admin');
        return db.saveBusinessHourRemote(updated);
      }));
      await refreshLiveCatalogAndFrontend(t('admin.set.toast_hours_toggled', { status: nextOpen ? t('admin.set.open') : t('admin.set.closed') }));
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), 'error');
    }
  };

  window.adminSaveGroupedHours = async function(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const hours = db.getBusinessHours();
    const wdOpen = parseHourInput(form.elements.wd_open && form.elements.wd_open.value, 8);
    const wdClose = parseHourInput(form.elements.wd_close && form.elements.wd_close.value, 21);
    const satOpen = parseHourInput(form.elements.sat_open && form.elements.sat_open.value, 9);
    const satClose = parseHourInput(form.elements.sat_close && form.elements.sat_close.value, 20);
    const sunOpen = parseHourInput(form.elements.sun_open && form.elements.sun_open.value, 9);
    const sunClose = parseHourInput(form.elements.sun_close && form.elements.sun_close.value, 18);

    const wdCur = hours.find(h => h.day === 1) || { abierto: true };
    const satCur = hours.find(h => h.day === 6) || { abierto: true };
    const sunCur = hours.find(h => h.day === 0) || { abierto: false };

    if ((wdCur.abierto && wdClose <= wdOpen) || (satCur.abierto && satClose <= satOpen) || (sunCur.abierto && sunClose <= sunOpen)) {
      showAdminToast(t('admin.set.err_close_after_open'), 'error');
      return;
    }

    try {
      const updates = [
        ...[1, 2, 3, 4, 5].map(d => ({ ...(hours.find(h => h.day === d) || { day: d }), open: wdOpen, close: wdClose, abierto: Boolean(wdCur.abierto) })),
        { ...(hours.find(h => h.day === 6) || { day: 6 }), open: satOpen, close: satClose, abierto: Boolean(satCur.abierto) },
        { ...(hours.find(h => h.day === 0) || { day: 0 }), open: sunOpen, close: sunClose, abierto: Boolean(sunCur.abierto) }
      ];
      await Promise.all(updates.map(u => {
        db.updateBusinessHour(u.day, u, (state.profile && state.profile.email) || 'admin');
        return db.saveBusinessHourRemote(u);
      }));
      await refreshLiveCatalogAndFrontend(t('admin.set.toast_hours_saved'));
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), 'error');
    }
  };

  window.adminSaveGlobalConfig = async function(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const ivaPct = Number(form.elements.iva_pct.value || 16);
    const lockHours = Number(form.elements.lock_hours.value || 24);
    const socialLimit = Number(form.elements.social_daily_individual_limit.value || 20);
    try {
      await db.saveSocialDailyLimitRemote(socialLimit);
      db.updateSettings({
        iva_alicuota: Math.max(0, ivaPct) / 100,
        horas_bloqueo_temporal: Math.max(1, lockHours),
        social_daily_individual_limit: Math.max(1, socialLimit)
      });
      if (db.supabase) {
        await Promise.allSettled([
          db.supabase.from('settings').upsert({ clave: 'iva', valor: { alicuota: Math.max(0, ivaPct) / 100 } }),
          db.supabase.from('settings').upsert({ clave: 'general', valor: { ...(db.getSettings() || {}), horas_bloqueo_temporal: Math.max(1, lockHours) } })
        ]);
      }
      await refreshLiveCatalogAndFrontend(t('admin.set.toast_config_saved'));
      await renderAdminPanel();
    } catch (error) {
      showAdminToast(translateAuthError(error), 'error');
    }
  };

  function renderAdminSettings() {
    const hours = db.getBusinessHours();
    const monHour = hours.find(h => h.day === 1) || { open: 8, close: 21, abierto: true };
    const satHour = hours.find(h => h.day === 6) || { open: 9, close: 20, abierto: true };
    const sunHour = hours.find(h => h.day === 0) || { open: 9, close: 18, abierto: false };
    const isSundayOpen = Boolean(sunHour && sunHour.abierto);

    const settings = db.getSettings() || {};
    const ivaPct = Math.round((Number(settings.iva_alicuota != null ? settings.iva_alicuota : 0.16)) * 100);
    const lockHours = Number(settings.horas_bloqueo_temporal || 24);
    const socialLimit = Number(db.getSocialDailyIndividualLimit() || 20);

    const rules = db.getPricingRules();
    const spaces = db.getSpaces(false);
    const eligibleIds = db.getEligibleCreditSpaceIds();
    const ruleLabels = {
      lun_vie: t('admin.set.rule_weekdays'),
      sabado: t('admin.set.rule_saturday'),
      domingo_feriado: t('admin.set.rule_sunday'),
      feriado: t('admin.set.rule_holiday')
    };
    const expandedRateId = state.adminExpanded ? state.adminExpanded.rates : '';

    const rulesHtml = spaces.map(space => {
      const meta = getAdminAccentMeta('space', space);
      const displayName = trSpace(space);
      const allSpaceRules = rules.filter(rule => rule.space_id === space.id);
      const visibleRules = isSundayOpen
        ? allSpaceRules
        : allSpaceRules.filter(rule => rule.tipo_dia !== 'domingo_feriado');
      const hasHiddenSundayRule = !isSundayOpen && allSpaceRules.some(rule => rule.tipo_dia === 'domingo_feriado');
      const isExpanded = expandedRateId === space.id;
      const thumbHtml = meta.thumb
        ? `<img src="${htmlEscape(meta.thumb)}" alt="${htmlEscape(displayName)}" class="adm-crud-thumb" loading="lazy" />`
        : `<div class="adm-crud-icon ${meta.cls}" aria-hidden="true">🏛️</div>`;

      if (!isExpanded) {
        return `
          <article class="adm-crud-card is-collapsed ${meta.cls}">
            <div class="adm-crud-identity">
              ${thumbHtml}
              <div>
                <h2 class="adm-collapsed-title">${htmlEscape(displayName)}</h2>
                <p class="adm-crud-sub">${htmlEscape(visibleRules.length ? t('admin.set.rules_count', { count: visibleRules.length }) : t('admin.set.plans_only_sub'))}</p>
              </div>
            </div>
            <div class="adm-crud-head-actions">
              <span class="adm-cat-pill ${meta.cls}">${htmlEscape(meta.label)}</span>
              <button type="button" class="adm-btn-outline" onclick="window.toggleAdminExpanded('rates', '${htmlEscape(space.id)}')">${htmlEscape(t('admin.set.edit_rates'))}</button>
            </div>
          </article>
        `;
      }

      return `
        <section class="adm-crud-card ${meta.cls}">
          <div class="adm-crud-head">
            <div class="adm-crud-identity">
              ${thumbHtml}
              <div>
                <div class="adm-crud-title-row">
                  <h2>${htmlEscape(displayName)}</h2>
                  <span class="adm-cat-pill ${meta.cls}">${htmlEscape(meta.label)}</span>
                </div>
                <p class="adm-crud-sub">${htmlEscape(visibleRules.length ? t('admin.set.rules_count_short', { count: visibleRules.length }) : t('admin.set.plans_only_sub'))}</p>
              </div>
            </div>
            <button type="button" class="adm-btn-outline" onclick="window.toggleAdminExpanded('rates', '${htmlEscape(space.id)}')">${htmlEscape(t('admin.common.collapse'))}</button>
          </div>
          <div class="adm-rates-stack">
            ${visibleRules.length ? visibleRules.map(rule => `
              <form class="adm-rate-row" onsubmit="window.adminSavePricingRule(event, '${htmlEscape(space.id)}', '${htmlEscape(rule.tipo_dia)}')">
                <div class="adm-rate-day">${htmlEscape(ruleLabels[rule.tipo_dia] || rule.tipo_dia)}</div>
                <div class="adm-rate-inputs">
                  <label class="adm-field"><span>${htmlEscape(t('admin.set.f_rate_1h'))}</span><input class="adm-input is-num" type="number" min="0" step="0.01" name="tarifa_1h" value="${rule.tarifa_1h == null ? '' : htmlEscape(rule.tarifa_1h)}" /></label>
                  <label class="adm-field"><span>${htmlEscape(t('admin.set.f_threshold'))}</span><input class="adm-input is-num" type="number" min="1" name="horas_umbral" value="${rule.horas_umbral == null ? '' : htmlEscape(rule.horas_umbral)}" /></label>
                  <label class="adm-field"><span>${htmlEscape(t('admin.set.f_rate_th'))}</span><input class="adm-input is-num" type="number" min="0" step="0.01" name="tarifa_desde_umbral" value="${rule.tarifa_desde_umbral == null ? '' : htmlEscape(rule.tarifa_desde_umbral)}" /></label>
                  <label class="adm-field"><span>${htmlEscape(t('admin.set.f_flat'))}</span><input class="adm-input is-num" type="number" min="0" step="0.01" name="tarifa_plana" value="${rule.tarifa_plana == null ? '' : htmlEscape(rule.tarifa_plana)}" /></label>
                </div>
                <div class="adm-rate-foot">
                  <div class="adm-checks-row">
                    <label class="adm-check"><input type="checkbox" name="requiere_asesor" ${rule.requiere_asesor ? 'checked' : ''} /> ${htmlEscape(t('admin.set.chk_advisor'))}</label>
                    <label class="adm-check"><input type="checkbox" name="activo" ${rule.activo ? 'checked' : ''} /> ${htmlEscape(t('admin.set.chk_active_fem'))}</label>
                  </div>
                  <button type="submit" class="adm-btn-primary is-sm">${htmlEscape(t('admin.set.save_rate'))}</button>
                </div>
              </form>
            `).join('') : `<p class="adm-crud-sub">${htmlEscape(t('admin.set.plans_only_note'))}</p>`}
            ${hasHiddenSundayRule ? `<p class="adm-sunday-note">${htmlEscape(t('admin.set.sunday_hidden_note'))}</p>` : ''}
          </div>
        </section>
      `;
    }).join('');

    return `
      <div class="adm-section">
        <div class="adm-tab-header">
          <div>
            <h1 class="adm-tab-title">${htmlEscape(t('admin.set.title'))}</h1>
            <p class="adm-tab-sub">${htmlEscape(t('admin.set.sub'))}</p>
          </div>
        </div>

        <!-- Panel principal 2 columnas (Stitch V1) -->
        <div class="adm-settings-split">
          <!-- Izquierda: Horarios de atención -->
          <form class="adm-split-col" onsubmit="window.adminSaveGroupedHours(event)">
            <div class="adm-split-col-body">
              <h2 class="adm-split-title">${htmlEscape(t('admin.set.hours_title'))}</h2>
              <div class="adm-hours-list">
                <!-- Lunes a Viernes -->
                <div class="adm-hour-row ${monHour.abierto ? '' : 'is-closed'}">
                  <div class="adm-hour-left">
                    ${renderAdminSwitch(monHour.abierto, "window.adminToggleDayGroupOpen('weekdays')", `${t('admin.set.weekdays')} ${t('admin.common.active')}`, false)}
                    <span class="adm-hour-day">${htmlEscape(t('admin.set.weekdays'))}</span>
                  </div>
                  ${monHour.abierto ? `
                    <div class="adm-hour-range">
                      <input type="text" name="wd_open" value="${formatHHMM(monHour.open)}" aria-label="${htmlEscape(t('admin.set.weekdays'))}" class="adm-time-input" />
                      <span class="adm-hour-sep">${htmlEscape(t('admin.set.to_sep'))}</span>
                      <input type="text" name="wd_close" value="${formatHHMM(monHour.close)}" aria-label="${htmlEscape(t('admin.set.weekdays'))}" class="adm-time-input" />
                    </div>
                  ` : `<span class="adm-closed-pill">${htmlEscape(t('admin.set.closed'))}</span>`}
                </div>

                <!-- Sábado -->
                <div class="adm-hour-row ${satHour.abierto ? '' : 'is-closed'}">
                  <div class="adm-hour-left">
                    ${renderAdminSwitch(satHour.abierto, "window.adminToggleDayGroupOpen('saturday')", `${t('admin.set.saturday')} ${t('admin.common.active')}`, false)}
                    <span class="adm-hour-day">${htmlEscape(t('admin.set.saturday'))}</span>
                  </div>
                  ${satHour.abierto ? `
                    <div class="adm-hour-range">
                      <input type="text" name="sat_open" value="${formatHHMM(satHour.open)}" aria-label="${htmlEscape(t('admin.set.saturday'))}" class="adm-time-input" />
                      <span class="adm-hour-sep">${htmlEscape(t('admin.set.to_sep'))}</span>
                      <input type="text" name="sat_close" value="${formatHHMM(satHour.close)}" aria-label="${htmlEscape(t('admin.set.saturday'))}" class="adm-time-input" />
                    </div>
                  ` : `<span class="adm-closed-pill">${htmlEscape(t('admin.set.closed'))}</span>`}
                </div>

                <!-- Domingo -->
                <div class="adm-hour-row ${sunHour.abierto ? '' : 'is-closed'}">
                  <div class="adm-hour-left">
                    ${renderAdminSwitch(sunHour.abierto, "window.adminToggleDayGroupOpen('sunday')", `${t('admin.set.sunday')} ${t('admin.common.active')}`, false)}
                    <span class="adm-hour-day ${sunHour.abierto ? '' : 'is-muted'}">${htmlEscape(t('admin.set.sunday'))}</span>
                  </div>
                  ${sunHour.abierto ? `
                    <div class="adm-hour-range">
                      <input type="text" name="sun_open" value="${formatHHMM(sunHour.open)}" aria-label="${htmlEscape(t('admin.set.sunday'))}" class="adm-time-input" />
                      <span class="adm-hour-sep">${htmlEscape(t('admin.set.to_sep'))}</span>
                      <input type="text" name="sun_close" value="${formatHHMM(sunHour.close)}" aria-label="${htmlEscape(t('admin.set.sunday'))}" class="adm-time-input" />
                    </div>
                  ` : `<span class="adm-closed-pill">${htmlEscape(t('admin.set.closed'))}</span>`}
                </div>
              </div>
            </div>
            <div class="adm-split-foot">
              <button type="submit" class="adm-btn-primary">${htmlEscape(t('admin.set.save_hours'))}</button>
            </div>
          </form>

          <!-- Derecha: Reglas globales y planes -->
          <form class="adm-split-col" onsubmit="window.adminSaveGlobalConfig(event)">
            <div class="adm-split-col-body">
              <h2 class="adm-split-title">${htmlEscape(t('admin.set.global_title'))}</h2>
              <div class="adm-rules-list">
                <div class="adm-rule-row">
                  <label for="regla-iva">${htmlEscape(t('admin.set.vat_label'))}</label>
                  <input id="regla-iva" name="iva_pct" type="number" min="0" max="50" step="1" value="${htmlEscape(ivaPct)}" class="adm-input adm-rule-input is-num" required />
                </div>
                <div class="adm-rule-row">
                  <label for="regla-bloqueo">${htmlEscape(t('admin.set.lock_label'))}</label>
                  <input id="regla-bloqueo" name="lock_hours" type="number" min="1" max="168" step="1" value="${htmlEscape(lockHours)}" class="adm-input adm-rule-input is-num" required />
                </div>
                <div class="adm-rule-row">
                  <label for="regla-tope">${htmlEscape(t('admin.set.social_limit_label'))}</label>
                  <input id="regla-tope" name="social_daily_individual_limit" type="number" min="1" max="200" step="1" value="${htmlEscape(socialLimit)}" class="adm-input adm-rule-input is-num" required />
                </div>
              </div>
            </div>
            <div class="adm-split-foot">
              <button type="submit" class="adm-btn-primary">${htmlEscape(t('admin.set.save_config'))}</button>
            </div>
          </form>
        </div>

        <!-- Salas elegibles para Bolsa de Horas -->
        <section class="adm-crud-card accent-salas">
          <div class="adm-crud-head">
            <div class="adm-crud-identity">
              <div class="adm-crud-icon accent-salas" aria-hidden="true">🎟️</div>
              <div>
                <div class="adm-crud-title-row">
                  <h2>${htmlEscape(t('admin.set.eligible_title'))}</h2>
                  <span class="adm-cat-pill accent-salas">${htmlEscape(t('admin.set.eligible_count', { count: eligibleIds.length }))}</span>
                </div>
                <p class="adm-crud-sub">${htmlEscape(t('admin.set.eligible_sub'))}</p>
              </div>
            </div>
          </div>
          <form class="adm-inline-form" onsubmit="window.adminSaveEligibleCreditSpaces(event)">
            <div class="adm-checks-row">
              ${spaces.filter(sp => sp.id !== 'espacio-compartido').map(sp => `
                <label class="adm-check">
                  <input type="checkbox" name="eligible_spaces" value="${htmlEscape(sp.id)}" ${eligibleIds.includes(sp.id) ? 'checked' : ''} />
                  ${htmlEscape(trSpace(sp))}
                </label>
              `).join('')}
            </div>
            <button type="submit" class="adm-btn-primary is-sm">${htmlEscape(t('admin.set.save_eligible'))}</button>
          </form>
        </section>

        <!-- Tarifas por espacio (colapsables) -->
        <div class="adm-subblock">
          <h2 class="adm-subblock-title">${htmlEscape(t('admin.set.rates_title'))}</h2>
          <div class="adm-cards-stack">
            ${rulesHtml}
          </div>
        </div>

        <!-- Días feriados y bloqueos especiales -->
        <section class="adm-crud-card accent-eventos">
          <div class="adm-crud-head">
            <div class="adm-crud-identity">
              <div class="adm-crud-icon accent-eventos" aria-hidden="true">📅</div>
              <div>
                <div class="adm-crud-title-row">
                  <h2>${htmlEscape(t('admin.set.holidays_title'))}</h2>
                  <span class="adm-cat-pill accent-eventos">${htmlEscape(t('admin.set.holidays_count', { count: db.getHolidays().length }))}</span>
                </div>
                <p class="adm-crud-sub">${htmlEscape(t('admin.set.holidays_sub'))}</p>
              </div>
            </div>
          </div>
          <form class="adm-holiday-form" onsubmit="window.adminSaveHoliday(event)">
            <label class="adm-field"><span>${htmlEscape(t('admin.set.f_date'))}</span><input class="adm-input" type="date" name="fecha" required /></label>
            <label class="adm-field"><span>${htmlEscape(t('admin.set.f_desc'))}</span><input class="adm-input" name="descripcion" placeholder="${htmlEscape(t('admin.set.f_desc_ph'))}" required /></label>
            <button type="submit" class="adm-btn-primary is-sm">${htmlEscape(t('admin.set.add_holiday'))}</button>
          </form>
          ${db.getHolidays().length ? `
            <div class="adm-holidays-chips">
              ${db.getHolidays().map(date => `
                <span class="adm-holiday-chip">
                  <strong>${htmlEscape(date)}</strong>
                  <button type="button" aria-label="${htmlEscape(t('admin.set.del_holiday_aria', { date }))}" onclick="window.adminDeleteHoliday('${htmlEscape(date)}')">×</button>
                </span>
              `).join('')}
            </div>
          ` : ''}
        </section>
      </div>
    `;
  }

  window.adminSaveSocialDailyLimit = async function(event) {
    event.preventDefault();
    const limitVal = Number(event.currentTarget.elements.social_daily_individual_limit.value || 20);
    try {
      await db.saveSocialDailyLimitRemote(limitVal);
      await refreshLiveCatalogAndFrontend(t('admin.set.toast_social_limit', { limit: limitVal }));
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
      await refreshLiveCatalogAndFrontend(t('admin.set.toast_eligible_saved'));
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
      await refreshLiveCatalogAndFrontend(t('admin.set.toast_rate_saved'));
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
      alert(t('admin.set.err_close_after_open'));
      return;
    }
    try {
      await db.saveBusinessHourRemote(hour);
      db.updateBusinessHour(day, hour, (state.profile && state.profile.email) || 'admin');
      await refreshLiveCatalogAndFrontend(t('admin.set.toast_hour_saved'));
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
      await refreshLiveCatalogAndFrontend(t('admin.set.toast_holiday_added'));
      await renderAdminPanel();
    } catch (error) {
      alert(translateAuthError(error));
    }
  };

  window.adminDeleteHoliday = async function(date) {
    try {
      await db.deleteHolidayRemote(date);
      db.removeHoliday(date, (state.profile && state.profile.email) || 'admin');
      await refreshLiveCatalogAndFrontend(t('admin.set.toast_holiday_deleted'));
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
        showAdminToast(t('admin.toast.membership_confirmed', {
          code: res.creditCreated.reservation_code,
          hours: res.creditCreated.hours_total,
          email: res.creditCreated.client_email
        }), 'success');
      } else {
        showAdminToast(t('admin.toast.status_updated', { status: reservationStatusLabel(status) }), 'success');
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

  // --- VISTA DE TÉRMINOS Y CONDICIONES ---
  window.openTermsModal = function() {
    navigateTo('terms');
  };

  window.closeTermsModal = function() {
    const staleModal = document.getElementById('terms-modal');
    if (staleModal) staleModal.remove();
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
      document.getElementById('contact-form-status').textContent = t('contact.err_incomplete');
      return;
    }
    const stored = JSON.parse(localStorage.getItem('metrohub_contact_inquiries') || '[]');
    stored.push(inquiry);
    localStorage.setItem('metrohub_contact_inquiries', JSON.stringify(stored));
    document.getElementById('contact-form-status').innerHTML =
      t('contact.saved_html', { name: htmlEscape(inquiry.name), email: htmlEscape(inquiry.email) });
    document.getElementById('copy-contact-email').hidden = false;
    contactForm.reset();
  });

  const copyContactEmail = document.getElementById('copy-contact-email');
  if (copyContactEmail) copyContactEmail.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('info@metrohubs.net');
      document.getElementById('contact-form-status').textContent = t('contact.copied');
    } catch {
      document.getElementById('contact-form-status').textContent = t('contact.copy_failed');
    }
  });

  function navigateFromHash() {
    const hashRoutes = {
      '#inicio': 'home',
      '#galeria': 'gallery',
      '#ubicacion': 'location',
      '#contacto': 'contact',
      '#terminos': 'terms',
      '#privacidad': 'privacy',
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
    if ((state.currentView === 'terms' || state.currentView === 'privacy') && route !== 'terms' && route !== 'privacy' && state.legalReturnContext) {
      returnFromLegalView({ fromPopstate: true });
      return;
    }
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

  // Transición suave del Header flotante al hacer scroll
  const siteHeaderEl = document.getElementById('site-header');
  if (siteHeaderEl && typeof window.addEventListener === 'function') {
    const syncHeaderScroll = () => {
      const y = typeof window.scrollY === 'number' ? window.scrollY : 0;
      siteHeaderEl.classList.toggle('is-scrolled', y > 32);
    };
    window.__syncHeaderScroll = syncHeaderScroll;
    window.addEventListener('scroll', syncHeaderScroll, { passive: true });
    syncHeaderScroll();
  }

  // Recalcular catálogo de oficinas al cambiar breakpoint (resize con debounce)
  if (typeof window.addEventListener === 'function') {
    let lastEditorialPerPage = getEditorialPerPage();
    let resizeDebounce = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeDebounce);
      resizeDebounce = setTimeout(() => {
        const nextEd = getEditorialPerPage();
        if (nextEd !== lastEditorialPerPage) {
          lastEditorialPerPage = nextEd;
          if (state.currentView === 'space-detail' && state.spaceDetailType === 'office-catalog') {
            renderSpaceDetailView();
          }
        }
        initSlidingFilterBars(document, true);
      }, 160);
    }, { passive: true });
  }

  if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
    document.fonts.ready.then(() => initSlidingFilterBars(document, true));
  }

  renderBusinessHoursSummary();
  renderSpacesCatalog('all');
  renderExperienceSection();
  renderPlansCatalog('all');
  renderGalleryView();
  observeRevealElements();
  navigateFromHash();
  state._appInitialized = true;
  initSlidingFilterBars(document, true);

  (async function restoreSessionAndRoute() {
    try {
      const hydrated = await db.hydrateCatalogFromSupabase();
      if (hydrated) {
        renderBusinessHoursSummary();
        renderSpacesCatalog(state.homeSpaceFilter || 'all');
        renderExperienceSection();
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
      state._sessionRestored = true;
      if (state.currentView === 'reservations') renderReservations();
      if (state.currentView === 'admin') renderAdminPanel();
    } catch (error) {
      state._sessionRestored = true;
      console.error('No se pudo restaurar la sesión de METRO-HUB:', error);
      if (state.currentView === 'admin') renderAdminPanel();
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
