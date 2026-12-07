<script lang="ts">
  import { Button } from '@ui-sdk/svelte/button';
  import { Checkbox, CheckboxIndicator } from '@ui-sdk/svelte/checkbox';
  import { Field, FieldLabel } from '@ui-sdk/svelte/field';
  import { Input } from '@ui-sdk/svelte/input';
  import { OTPInput, OTPInputGroup, OTPInputSlot } from '@ui-sdk/svelte/otp-input';
  import {
    ANY_BARBER_ID,
    buildAnyBarberServices,
    buildInquiryMailto,
    buildLocalsearchDeepLink,
    formatNextSlotLabel,
    formatSelectedDateHeading,
    getZurichDateRange,
    isValidVcitaLoginContact,
    mergeBarberAvailabilities,
    normalizeVcitaLoginContact,
    type AnyBarberServiceOption,
    type BookingCatalogStaff,
    type BookingFormSchema,
    type BookingService,
    type BookingVerifiedClient,
    type MergedAvailabilityResponse,
    type MergedBookingSlot,
  } from '../lib/booking';
  import {
    bookingStore,
    checkClientRequiresLogin,
    ensureCatalog,
    ensureSummary,
    invalidateBookingCaches,
    loadAvailability,
    loadBookingForm,
    sendOtpCode,
    submitDirectBooking,
    verifyOtpCode,
  } from '../lib/booking-client.svelte';
  import type { ChairAccent, InquiryTargets } from '../lib/cms';
  import { DEFAULT_LOCALE, getUiStrings, LOCALE_HTML_LANG, type SiteLocale } from '../lib/i18n';
  import { bookingDrawer } from '../lib/ui.svelte.js';
  import Drawer from './Drawer.svelte';

  let {
    bookingUrl,
    contactEmail = 'marenacutz@gmail.com',
    inquiryTargetsByBarber = {},
    barberAccents = {},
    barberPhotos = {},
    locale = DEFAULT_LOCALE,
    drawerTitle = 'Wichtige Hinweise zur Terminbuchung',
    paymentNote = '',
    availabilityTitle = 'Termine & Walk-ins',
    availabilityText = '',
    cancellationTitle = 'Terminvereinbarungen',
    cancellationText = '',
    ctaLabel = 'Ich habe verstanden, Termin buchen',
    cancelLabel = 'Abbrechen',
    closeAria = 'Schließen',
  }: {
    bookingUrl: string;
    contactEmail?: string;
    inquiryTargetsByBarber?: Record<string, InquiryTargets>;
    barberAccents?: Record<string, ChairAccent>;
    barberPhotos?: Record<string, string>;
    locale?: SiteLocale;
    drawerTitle?: string;
    paymentNote?: string;
    availabilityTitle?: string;
    availabilityText?: string;
    cancellationTitle?: string;
    cancellationText?: string;
    ctaLabel?: string;
    cancelLabel?: string;
    closeAria?: string;
  } = $props();

  type DrawerStep = 'schedule' | 'policies' | 'details' | 'confirmed';

  interface ServiceDisplayOption {
    key: string;
    primaryServiceId: string;
    name: string;
    categoryName: string;
    categoryPosition: number;
    duration: number;
    minPrice: number;
    maxPrice: number;
    currency: string;
    service?: BookingService;
    anyOption?: AnyBarberServiceOption;
  }

  const ui = $derived(getUiStrings(locale));
  const calendarLocale = $derived(LOCALE_HTML_LANG[locale] ?? 'de-CH');

  let step = $state<DrawerStep>('schedule');
  let initializingCatalog = $state(false);
  let selectedBarberMode = $state<string | null>(null);
  let barberPickerOpen = $state(true);
  let selectedServiceKey = $state<string | null>(null);
  let servicePickerOpen = $state(false);

  let availability = $state<MergedAvailabilityResponse | null>(null);
  let availabilityLoading = $state(false);
  let availabilityError = $state(false);
  let availabilityRefreshNonce = $state(0);

  let calendarValue = $state<string | null>(null);
  let calendarMonth = $state<string | undefined>(undefined);
  let selectedTime = $state<string | null>(null);
  let pendingPreferredDate = $state<string | null>(null);
  let availabilitySeq = 0;
  let openSeq = 0;
  let formSeq = 0;
  let emailCheckSeq = 0;
  let wasDrawerOpen = false;
  let drawerRoot: HTMLDivElement | undefined = $state();
  let calendarSectionEl: HTMLDivElement | undefined = $state();
  let timesSectionEl: HTMLDivElement | undefined = $state();
  let actionFooterEl: HTMLDivElement | undefined = $state();
  let calendarModulePromise = $state<Promise<
    typeof import('./ui/calendar/Calendar.svelte')
  > | null>(null);

  let bookingForm = $state<BookingFormSchema | null>(null);
  let bookingFormServiceId = $state<string | null>(null);
  let formLoading = $state(false);

  let email = $state('');
  let firstName = $state('');
  let lastName = $state('');
  let phone = $state('');
  let optIn = $state(false);

  let checkedEmail = $state<string | null>(null);
  let checkingClient = $state(false);
  let returningLoginOpen = $state(false);
  let otpContactInput = $state('');
  let otpSubmittedContact = $state('');
  let otpRequired = $state(false);
  let otpStage = $state<'idle' | 'code'>('idle');
  let otpSentMethod = $state<'sms' | 'email' | null>(null);
  let otpMaskedTarget = $state('');
  let otpSending = $state(false);
  let otpCode = $state('');
  let otpVerifying = $state(false);
  let otpError = $state('');
  let otpResendCount = $state(0);
  let verifiedToken = $state<string | null>(null);
  let verifiedClient = $state<BookingVerifiedClient | null>(null);

  let submittingBooking = $state(false);
  let bookingErrorCode = $state<string | null>(null);
  let bookingErrorMessage = $state('');
  let confirmedBooking = $state<{
    bookingId: string;
    state: string;
    startTime: string;
    email: string;
  } | null>(null);

  const dateRange = $derived.by(() => {
    void bookingDrawer.open;
    return getZurichDateRange();
  });
  const minCalendarDate = $derived(dateRange.startDate);
  const maxCalendarDate = $derived(dateRange.endDate);

  const staffList = $derived(bookingStore.catalog?.staff ?? []);
  const isAnyBarberMode = $derived(selectedBarberMode === ANY_BARBER_ID);
  const selectedCatalogStaff = $derived(
    selectedBarberMode && selectedBarberMode !== ANY_BARBER_ID
      ? (staffList.find((s) => s.id === selectedBarberMode) ?? null)
      : null
  );

  const anyBarberServices = $derived.by(() => buildAnyBarberServices(staffList));

  const availableServiceOptions = $derived.by<ServiceDisplayOption[]>(() => {
    if (isAnyBarberMode) {
      return anyBarberServices.map((opt) => ({
        key: opt.key,
        primaryServiceId: opt.matches[0]?.service.id ?? opt.key,
        name: opt.name,
        categoryName: opt.categoryName,
        categoryPosition: opt.categoryPosition,
        duration: opt.duration,
        minPrice: opt.minPrice,
        maxPrice: opt.maxPrice,
        currency: opt.currency,
        anyOption: opt,
      }));
    }
    if (selectedCatalogStaff) {
      return selectedCatalogStaff.services.map((svc) => ({
        key: svc.id,
        primaryServiceId: svc.id,
        name: svc.name,
        categoryName: svc.categoryName || ui.booking.serviceLabel,
        categoryPosition: svc.categoryPosition,
        duration: svc.duration,
        minPrice: svc.price,
        maxPrice: svc.price,
        currency: svc.currency,
        service: svc,
      }));
    }
    return [];
  });

  const selectedServiceOption = $derived(
    selectedServiceKey
      ? (availableServiceOptions.find((opt) => opt.key === selectedServiceKey) ?? null)
      : null
  );

  const groupedServices = $derived.by(() => {
    const groups: Array<{ categoryName: string; items: ServiceDisplayOption[] }> = [];
    for (const svc of availableServiceOptions) {
      const cat = svc.categoryName || ui.booking.serviceLabel;
      const existing = groups.find((g) => g.categoryName === cat);
      if (existing) {
        existing.items.push(svc);
      } else {
        groups.push({ categoryName: cat, items: [svc] });
      }
    }
    return groups;
  });

  const availableDates = $derived(new Set(Object.keys(availability?.days ?? {})));
  const selectedIsoDate = $derived(calendarValue);
  const daySlots = $derived<MergedBookingSlot[]>(
    selectedIsoDate && availability?.days[selectedIsoDate] ? availability.days[selectedIsoDate] : []
  );
  const selectedSlot = $derived<MergedBookingSlot | null>(
    daySlots.find((s) => s.time === selectedTime) ?? null
  );

  // Concrete staff & service bound to the chosen slot (essential in "any barber" mode)
  const resolvedStaff = $derived.by<BookingCatalogStaff | null>(() => {
    if (selectedCatalogStaff) return selectedCatalogStaff;
    if (selectedSlot) {
      const slotStaff = staffList.find((s) => s.id === selectedSlot.staffId);
      if (slotStaff) return slotStaff;
    }
    return selectedServiceOption?.anyOption?.matches[0]?.staff ?? staffList[0] ?? null;
  });

  const resolvedService = $derived.by<BookingService | null>(() => {
    if (selectedServiceOption?.service) return selectedServiceOption.service;
    const anyOpt = selectedServiceOption?.anyOption;
    if (!anyOpt) return null;
    if (selectedSlot) {
      const matchForSlot = anyOpt.matches.find((m) => m.staff.id === selectedSlot.staffId);
      if (matchForSlot) return matchForSlot.service;
    }
    return anyOpt.matches[0]?.service ?? null;
  });

  const isInquiryEligible = $derived.by(() => {
    if (!selectedServiceOption) return false;
    const candidates = selectedServiceOption.anyOption
      ? selectedServiceOption.anyOption.matches
      : selectedCatalogStaff && selectedServiceOption.service
        ? [{ staff: selectedCatalogStaff, service: selectedServiceOption.service }]
        : [];
    return candidates.some(({ staff, service }) => {
      const targets = inquiryTargetsByBarber[staff.slugHint.trim().toLowerCase()];
      if (!targets) return false;
      if (targets.ids.includes(service.id)) return true;
      const normalized = service.name.trim().toLowerCase();
      return targets.names.some((n) => n.trim().toLowerCase() === normalized);
    });
  });

  const showInquiryCta = $derived(
    !availabilityLoading &&
      !availabilityError &&
      !barberPickerOpen &&
      !servicePickerOpen &&
      Boolean(selectedServiceOption) &&
      Boolean(availability) &&
      availability?.totalSlots === 0 &&
      isInquiryEligible
  );

  const inquiryMailtoUrl = $derived(
    buildInquiryMailto({
      email: contactEmail,
      barberName: isAnyBarberMode
        ? ui.booking.anyBarberTitle
        : (resolvedStaff?.displayName ?? null),
      serviceName: selectedServiceOption?.name ?? resolvedService?.name ?? null,
      locale,
    })
  );

  const deepLinkUrl = $derived(
    buildLocalsearchDeepLink({
      staffId:
        isAnyBarberMode && !selectedSlot
          ? null
          : (selectedSlot?.staffId ?? selectedCatalogStaff?.id ?? null),
      serviceId: selectedSlot?.serviceId ?? resolvedService?.id ?? null,
      date: selectedIsoDate,
      ...(step === 'details'
        ? {
            firstName,
            lastName,
            email,
            phone,
          }
        : {}),
      fallbackUrl: bookingUrl,
    })
  );

  const selectedDateTimeText = $derived.by(() => {
    if (!selectedIsoDate) return '';
    return formatNextSlotLabel(selectedIsoDate, selectedTime ?? '', locale);
  });

  const drawerTitleText = $derived.by(() => {
    switch (step) {
      case 'policies':
        return drawerTitle;
      case 'details':
        return ui.booking.detailsDrawerTitle;
      case 'confirmed':
        return ui.booking.confirmedDrawerTitle;
      default:
        return ui.booking.calendarDrawerTitle;
    }
  });

  const drawerMaxWidth = $derived(step === 'schedule' ? 'max-w-2xl' : 'max-w-lg');
  const isFormUnsupported = $derived(Boolean(bookingForm && !bookingForm.supported));
  const showOtpPanel = $derived(!verifiedToken && (otpRequired || returningLoginOpen));
  const isOtpBlocked = $derived(otpRequired && !verifiedToken);

  function formatDurationShort(minutes: number): string {
    if (minutes < 60) return `${minutes} min`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
  }

  function formatOptionPrice(opt: ServiceDisplayOption): string {
    const min = Math.round(opt.minPrice);
    const max = Math.round(opt.maxPrice);
    if (min < max) {
      return `${ui.booking.priceFromPrefix}${min} ${opt.currency}`;
    }
    return `${min} ${opt.currency}`;
  }

  function resolveBarberPhoto(slugHint: string, remotePhotoUrl: string | null): string | null {
    const key = slugHint.trim().toLowerCase();
    return barberPhotos[key] || remotePhotoUrl || null;
  }

  function resolveChairAccent(slugHint: string, displayName: string): ChairAccent {
    const key = slugHint.trim().toLowerCase();
    const explicit = barberAccents[key];
    if (explicit) return explicit;
    const lower = `${key} ${displayName.toLowerCase()}`;
    if (lower.includes('eros')) return 'orange';
    if (lower.includes('pink')) return 'pink';
    return 'teal';
  }

  function getChairSquareClass(slugHint: string, displayName: string): string {
    const accent = resolveChairAccent(slugHint, displayName);
    if (accent === 'teal') return 'bg-chair-teal';
    if (accent === 'pink') return 'bg-chair-pink';
    return 'bg-chair-orange';
  }

  function focusDialogStep() {
    requestAnimationFrame(() => {
      const dialog = drawerRoot?.closest('[role="dialog"]') as HTMLElement | null;
      const focusTarget =
        dialog?.querySelector<HTMLElement>('input, button, select, a[href]') ?? dialog;
      focusTarget?.focus();
    });
  }

  function scrollDrawerTop() {
    const scroller = drawerRoot?.closest<HTMLElement>('[data-drawer-scroll]');
    if (!scroller) return;
    scroller.scrollTo({ top: 0, behavior: 'auto' });
  }

  function scrollCalendarAndTimesIntoView() {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const scroller = drawerRoot?.closest<HTMLElement>('[data-drawer-scroll]');
        if (!scroller || !calendarSectionEl) return;
        const scrollerRect = scroller.getBoundingClientRect();
        const calRect = calendarSectionEl.getBoundingClientRect();
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        let desired = scroller.scrollTop + (calRect.top - scrollerRect.top) - 8;

        if (timesSectionEl) {
          const timesRect = timesSectionEl.getBoundingClientRect();
          const projectedTimesBottom = timesRect.bottom - (desired - scroller.scrollTop);
          if (projectedTimesBottom > scrollerRect.bottom - 8) {
            desired += Math.min(calRect.top - scrollerRect.top - 8, 28);
          }
        }

        const clamped = Math.max(0, Math.min(desired, maxScroll));
        scroller.scrollTo({
          top: clamped,
          behavior: reduced ? 'auto' : 'smooth',
        });
      });
    });
  }

  function selectTimeSlot(time: string) {
    selectedTime = time;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const scroller = drawerRoot?.closest<HTMLElement>('[data-drawer-scroll]');
        if (!scroller || !actionFooterEl) return;
        const scrollerRect = scroller.getBoundingClientRect();
        const footerRect = actionFooterEl.getBoundingClientRect();
        const overflowBottom = footerRect.bottom - scrollerRect.bottom;
        if (overflowBottom <= -8) return;

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        const stepDown = Math.max(overflowBottom + 12, 48);
        const desired = scroller.scrollTop + stepDown;
        scroller.scrollTo({
          top: Math.max(0, Math.min(desired, maxScroll)),
          behavior: reduced ? 'auto' : 'smooth',
        });
      });
    });
  }

  function openPolicies() {
    step = 'policies';
    focusDialogStep();
  }

  function acceptPolicies() {
    step = 'schedule';
    focusDialogStep();
  }

  function ensureFormLoadedForService(serviceId: string) {
    if (bookingForm && bookingFormServiceId === serviceId) return;
    const seq = ++formSeq;
    formLoading = true;
    void loadBookingForm(serviceId, locale)
      .then((schema) => {
        if (seq !== formSeq) return;
        bookingForm = schema;
        bookingFormServiceId = serviceId;
      })
      .catch(() => {
        if (seq !== formSeq) return;
        bookingForm = null;
        bookingFormServiceId = null;
      })
      .finally(() => {
        if (seq === formSeq) {
          formLoading = false;
        }
      });
  }

  function goToDetails() {
    if (!resolvedStaff || !resolvedService || !selectedSlot) return;
    bookingErrorCode = null;
    bookingErrorMessage = '';
    step = 'details';
    ensureFormLoadedForService(selectedSlot.serviceId || resolvedService.id);
    focusDialogStep();
  }

  function backToSchedule() {
    bookingErrorCode = null;
    bookingErrorMessage = '';
    step = 'schedule';
    focusDialogStep();
  }

  function pickAnotherTimeAfterConflict() {
    invalidateBookingCaches();
    availabilityRefreshNonce += 1;
    bookingErrorCode = null;
    bookingErrorMessage = '';
    step = 'schedule';
    focusDialogStep();
  }

  function resolveExactService(
    services: readonly BookingService[],
    preferredId: string | null,
    preferredName: string | null
  ): BookingService | undefined {
    if (preferredId) {
      const byId = services.find((s) => s.id === preferredId);
      if (byId) return byId;
    }
    if (preferredName) {
      const normalized = preferredName.trim().toLowerCase();
      const byName = services.find((s) => s.name.trim().toLowerCase() === normalized);
      if (byName) return byName;
    }
    return undefined;
  }

  function chooseBarberMode(mode: string) {
    selectedBarberMode = mode;
    barberPickerOpen = false;
    selectedServiceKey = null;
    servicePickerOpen = true;
    availability = null;
    availabilityError = false;
    calendarValue = null;
    selectedTime = null;
    requestAnimationFrame(scrollDrawerTop);
  }

  function reopenBarberPicker() {
    barberPickerOpen = true;
    servicePickerOpen = false;
    requestAnimationFrame(scrollDrawerTop);
  }

  function chooseService(key: string) {
    selectedServiceKey = key;
    servicePickerOpen = false;
    selectedTime = null;
    calendarModulePromise ??= import('./ui/calendar/Calendar.svelte');
    requestAnimationFrame(scrollDrawerTop);
  }

  function reopenServicePicker() {
    barberPickerOpen = false;
    servicePickerOpen = true;
  }

  function handleCalendarDateSelect(_isoDate: string) {
    scrollCalendarAndTimesIntoView();
  }

  function resetOtpState() {
    returningLoginOpen = false;
    otpContactInput = '';
    otpSubmittedContact = '';
    otpRequired = false;
    otpStage = 'idle';
    otpSentMethod = null;
    otpMaskedTarget = '';
    otpSending = false;
    otpCode = '';
    otpVerifying = false;
    otpError = '';
    otpResendCount = 0;
    verifiedToken = null;
    verifiedClient = null;
    checkedEmail = null;
  }

  function toggleReturningLogin() {
    returningLoginOpen = !returningLoginOpen;
    otpError = '';
    if (returningLoginOpen) {
      if (!otpContactInput.trim()) {
        otpContactInput = email.trim() || phone.trim();
      }
    } else if (!otpRequired) {
      otpStage = 'idle';
      otpCode = '';
      otpSubmittedContact = '';
    }
  }

  function onEmailInput(e: Event) {
    const nextValue = (e.currentTarget as HTMLInputElement).value;
    email = nextValue;
    const normalized = nextValue.trim().toLowerCase();
    if (
      checkedEmail !== normalized ||
      (verifiedToken && verifiedClient?.email.toLowerCase() !== normalized)
    ) {
      resetOtpState();
    }
  }

  async function ensureClientChecked(): Promise<void> {
    const trimmed = email.trim();
    const normalized = trimmed.toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return;
    if (checkedEmail === normalized) return;

    const seq = ++emailCheckSeq;
    checkingClient = true;
    try {
      const res = await checkClientRequiresLogin(trimmed, locale);
      if (seq !== emailCheckSeq) return;
      checkedEmail = normalized;
      otpRequired = res.requireLogin;
      if (res.requireLogin) {
        if (!otpContactInput.trim()) {
          otpContactInput = trimmed;
        }
      } else {
        otpStage = 'idle';
        otpError = '';
      }
    } catch {
      // Do not block typing or fallback submission if pre-check fails.
    } finally {
      if (seq === emailCheckSeq) {
        checkingClient = false;
      }
    }
  }

  async function handleSendOtp(byEmail: boolean) {
    if (otpSending) return;
    const rawContact =
      otpStage === 'code' && otpSubmittedContact
        ? otpSubmittedContact
        : otpContactInput.trim() || email.trim();
    const normalized = normalizeVcitaLoginContact(rawContact);
    if (!isValidVcitaLoginContact(normalized)) {
      otpError = ui.booking.otpInvalidContactError;
      return;
    }

    otpSending = true;
    otpError = '';
    try {
      const res = await sendOtpCode(normalized, byEmail, locale);
      if (res.ok) {
        otpSubmittedContact = normalized;
        otpStage = 'code';
        otpSentMethod = res.sent;
        otpMaskedTarget = res.maskedTarget;
        otpCode = '';
        if (byEmail) {
          otpResendCount += 1;
        }
      } else if (res.errorCode === 'MULTIPLE_CLIENTS') {
        otpError = ui.booking.otpMultipleClientsError;
      } else if (res.errorCode === 'NOT_FOUND') {
        otpError = ui.booking.otpNotFoundError;
      } else {
        otpError = ui.booking.otpGenericError;
      }
    } catch {
      otpError = ui.booking.otpGenericError;
    } finally {
      otpSending = false;
    }
  }

  async function handleVerifyOtp() {
    const trimmedCode = otpCode.trim();
    if (otpVerifying) return;
    if (!/^\d{6}$/.test(trimmedCode)) {
      otpError = ui.booking.otpInvalidError;
      return;
    }

    const targetContact =
      otpSubmittedContact || normalizeVcitaLoginContact(otpContactInput.trim() || email.trim());
    if (!isValidVcitaLoginContact(targetContact)) {
      otpError = ui.booking.otpInvalidContactError;
      return;
    }

    otpVerifying = true;
    otpError = '';
    try {
      const res = await verifyOtpCode(targetContact, trimmedCode, locale);
      if (res.ok) {
        verifiedToken = res.token;
        verifiedClient = res.client;
        returningLoginOpen = false;
        otpError = '';
        if (res.client) {
          if (res.client.email) {
            email = res.client.email;
            checkedEmail = res.client.email.toLowerCase();
          }
          if (!firstName.trim() && res.client.firstName) {
            firstName = res.client.firstName;
          }
          if (!lastName.trim() && res.client.lastName) {
            lastName = res.client.lastName;
          }
          if (!phone.trim() && res.client.phone) {
            phone = res.client.phone;
          }
        }
      } else if (res.errorCode === 'EXPIRED_CODE') {
        otpError = ui.booking.otpExpiredError;
      } else if (res.errorCode === 'INVALID_CODE') {
        otpError = ui.booking.otpInvalidError;
      } else {
        otpError = ui.booking.otpGenericError;
      }
    } catch {
      otpError = ui.booking.otpGenericError;
    } finally {
      otpVerifying = false;
    }
  }

  async function handleBookingSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (!resolvedStaff || !resolvedService || !selectedSlot || submittingBooking) return;

    const trimmedEmail = email.trim();
    if (!verifiedToken) {
      await ensureClientChecked();
      if (otpRequired && !verifiedToken) {
        return;
      }
    }

    submittingBooking = true;
    bookingErrorCode = null;
    bookingErrorMessage = '';

    try {
      const res = await submitDirectBooking({
        staffId: selectedSlot.staffId || resolvedStaff.id,
        serviceId: selectedSlot.serviceId || resolvedService.id,
        startTime: selectedSlot.startTime,
        locale,
        approvalMode: resolvedService.approvalMode,
        clientToken: verifiedToken ?? undefined,
        clientId: verifiedClient?.id ?? undefined,
        contact: {
          email: trimmedEmail,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
          optIn,
        },
      });

      if (res.ok) {
        confirmedBooking = {
          bookingId: res.bookingId,
          state: res.state,
          startTime: res.startTime,
          email: res.email,
        };
        step = 'confirmed';
        invalidateBookingCaches();
        void ensureSummary(locale);
        focusDialogStep();
        return;
      }

      bookingErrorCode = res.errorCode;
      switch (res.errorCode) {
        case 'TIMESLOT_UNAVAILABLE':
          bookingErrorMessage = ui.booking.slotUnavailableError;
          break;
        case 'ALREADY_REGISTERED':
          bookingErrorMessage = ui.booking.alreadyRegisteredError;
          break;
        case 'BOOKING_LIMIT_EXCEEDED':
          bookingErrorMessage = ui.booking.bookingLimitError;
          break;
        case 'UNSUPPORTED_FORM':
          bookingErrorMessage = ui.booking.unsupportedFormNotice;
          break;
        case 'AUTH_REQUIRED':
          otpRequired = true;
          verifiedToken = null;
          verifiedClient = null;
          otpStage = 'idle';
          otpSubmittedContact = '';
          if (!otpContactInput.trim()) {
            otpContactInput = trimmedEmail;
          }
          bookingErrorMessage = ui.booking.otpNoticeBody;
          break;
        default:
          bookingErrorMessage = ui.booking.bookingGenericError;
          break;
      }
    } catch {
      bookingErrorCode = 'UPSTREAM_ERROR';
      bookingErrorMessage = ui.booking.bookingGenericError;
    } finally {
      submittingBooking = false;
    }
  }

  // On each fresh open: enter progressive barber -> service -> calendar flow directly.
  $effect(() => {
    const isOpen = bookingDrawer.open;
    if (!isOpen) {
      wasDrawerOpen = false;
      return;
    }

    if (!wasDrawerOpen) {
      wasDrawerOpen = true;
      step = 'schedule';
      calendarModulePromise ??= import('./ui/calendar/Calendar.svelte');
      bookingErrorCode = null;
      bookingErrorMessage = '';
      confirmedBooking = null;
      submittingBooking = false;
      otpError = '';
      if (!verifiedToken) {
        returningLoginOpen = false;
        otpStage = 'idle';
        otpCode = '';
        otpSubmittedContact = '';
      }

      const requestedSlug = bookingDrawer.barberSlug?.trim().toLowerCase() ?? null;
      const requestedServiceId = bookingDrawer.serviceId ?? null;
      const requestedServiceName = bookingDrawer.serviceName ?? null;
      pendingPreferredDate = bookingDrawer.date ?? null;

      selectedBarberMode = null;
      barberPickerOpen = true;
      selectedServiceKey = null;
      servicePickerOpen = false;
      availability = null;
      availabilityError = false;
      calendarValue = null;
      selectedTime = null;

      initializingCatalog = true;
      const currentOpenSeq = ++openSeq;

      void ensureSummary(locale);
      void ensureCatalog(locale)
        .then((catalog) => {
          if (currentOpenSeq !== openSeq || !bookingDrawer.open) return;
          if (!catalog || catalog.staff.length === 0) return;

          const matchedStaff = requestedSlug
            ? catalog.staff.find((s) => s.slugHint === requestedSlug)
            : undefined;

          if (requestedSlug === ANY_BARBER_ID && (requestedServiceId || requestedServiceName)) {
            const anyOptions = buildAnyBarberServices(catalog.staff);
            const normalizedName = requestedServiceName?.trim().toLowerCase() ?? null;
            const matchedAny =
              (requestedServiceId
                ? anyOptions.find((opt) =>
                    opt.matches.some((m) => m.service.id === requestedServiceId)
                  )
                : undefined) ??
              (normalizedName ? anyOptions.find((opt) => opt.key === normalizedName) : undefined);

            if (matchedAny) {
              selectedBarberMode = ANY_BARBER_ID;
              barberPickerOpen = false;
              selectedServiceKey = matchedAny.key;
              servicePickerOpen = false;
            } else {
              selectedBarberMode = ANY_BARBER_ID;
              barberPickerOpen = false;
              selectedServiceKey = null;
              servicePickerOpen = true;
            }
          } else if (matchedStaff) {
            selectedBarberMode = matchedStaff.id;
            barberPickerOpen = false;

            const exactSvc = resolveExactService(
              matchedStaff.services,
              requestedServiceId,
              requestedServiceName
            );
            if (exactSvc) {
              selectedServiceKey = exactSvc.id;
              servicePickerOpen = false;
            } else {
              selectedServiceKey = null;
              servicePickerOpen = true;
            }
          } else {
            selectedBarberMode = null;
            barberPickerOpen = true;
            selectedServiceKey = null;
            servicePickerOpen = false;
          }
        })
        .finally(() => {
          if (currentOpenSeq === openSeq) {
            initializingCatalog = false;
          }
        });
    }
  });

  // Preload/refresh availability whenever concrete barber(s) + service are chosen and collapsed.
  $effect(() => {
    void availabilityRefreshNonce;
    if (
      !bookingDrawer.open ||
      initializingCatalog ||
      barberPickerOpen ||
      servicePickerOpen ||
      !selectedBarberMode ||
      !selectedServiceOption
    ) {
      return;
    }

    const seq = ++availabilitySeq;
    availabilityLoading = true;
    availabilityError = false;

    const loadPromise: Promise<MergedAvailabilityResponse> = selectedServiceOption.anyOption
      ? (() => {
          const matches = selectedServiceOption.anyOption.matches;
          return Promise.allSettled(
            matches.map(async (m) => ({
              staff: m.staff,
              service: m.service,
              availability: await loadAvailability(m.staff.id, m.service.id, locale, dateRange),
            }))
          ).then((results) => {
            const fulfilled = results
              .filter(
                (
                  r
                ): r is PromiseFulfilledResult<{
                  staff: BookingCatalogStaff;
                  service: BookingService;
                  availability: Awaited<ReturnType<typeof loadAvailability>>;
                }> => r.status === 'fulfilled'
              )
              .map((r) => r.value);

            if (fulfilled.length === 0 && matches.length > 0) {
              throw new Error('All availability requests failed');
            }
            return mergeBarberAvailabilities(fulfilled);
          });
        })()
      : (() => {
          const staff = selectedCatalogStaff;
          const service = selectedServiceOption.service;
          if (!staff || !service) {
            return Promise.resolve<MergedAvailabilityResponse>({
              totalSlots: 0,
              nextSlot: null,
              days: {},
            });
          }
          return loadAvailability(staff.id, service.id, locale, dateRange).then((res) =>
            mergeBarberAvailabilities([{ staff, service, availability: res }])
          );
        })();

    void loadPromise
      .then((res) => {
        if (seq !== availabilitySeq) return;
        availability = res;
        availabilityError = false;

        const keys = Object.keys(res.days);
        const preferred =
          pendingPreferredDate && keys.includes(pendingPreferredDate)
            ? pendingPreferredDate
            : res.nextSlot?.date;
        pendingPreferredDate = null;

        if (preferred) {
          calendarValue = preferred;
          calendarMonth = preferred.slice(0, 7);
          selectedTime = res.days[preferred]?.[0]?.time ?? null;
        } else {
          calendarValue = null;
          calendarMonth = minCalendarDate.slice(0, 7);
          selectedTime = null;
        }
      })
      .catch(() => {
        if (seq !== availabilitySeq) return;
        availability = null;
        availabilityError = true;
        calendarValue = null;
        selectedTime = null;
      })
      .finally(() => {
        if (seq === availabilitySeq) {
          availabilityLoading = false;
        }
      });
  });

  // Keep selectedTime aligned when user clicks another date in the calendar.
  $effect(() => {
    if (daySlots.length === 0) {
      selectedTime = null;
      return;
    }
    if (!selectedTime || !daySlots.some((s) => s.time === selectedTime)) {
      selectedTime = daySlots[0].time;
    }
  });
</script>

<Drawer
  bind:open={bookingDrawer.open}
  title={drawerTitleText}
  {closeAria}
  maxWidthClass={drawerMaxWidth}
  fullScreenMobile={true}
>
  {#if step === 'policies'}
    <!-- Hinweise & Konditionen -->
    <div bind:this={drawerRoot} class="flex flex-1 flex-col gap-4 pb-[env(safe-area-inset-bottom)]">
      {#if paymentNote}
        <div class="flex items-center gap-3 border border-accent/40 bg-accent-soft px-4 py-3.5">
          <span class="h-2 w-2 bg-accent shrink-0" aria-hidden="true"></span>
          <p class="text-sm font-semibold text-on-surface">
            {paymentNote}
          </p>
        </div>
      {/if}

      {#if availabilityText}
        <div class="border border-outline-variant bg-surface-subtle/60 p-4 space-y-1.5">
          <p class="text-studio-kicker text-on-surface">{availabilityTitle}</p>
          <p class="text-sm text-on-surface-variant leading-relaxed">{availabilityText}</p>
        </div>
      {/if}

      {#if cancellationText}
        <div class="border border-outline-variant bg-surface-subtle/60 p-4 space-y-1.5">
          <p class="text-studio-kicker text-on-surface">{cancellationTitle}</p>
          <p class="text-sm text-on-surface-variant leading-relaxed">{cancellationText}</p>
        </div>
      {/if}

      <div class="mt-auto pt-2 flex flex-col gap-2.5">
        <Button
          onclick={acceptPolicies}
          class="btn-arch-primary w-full justify-between"
          data-testid="booking-accept-policies"
        >
          <span>{ctaLabel}</span>
          <span aria-hidden="true">→</span>
        </Button>

        <Button
          onclick={() => (bookingDrawer.open = false)}
          class="btn-arch-secondary w-full justify-center"
        >
          {cancelLabel}
        </Button>
      </div>
    </div>
  {:else if step === 'schedule'}
    <!-- Progressiver Ablauf: Barber -> Service -> Kalender & Zeiten -->
    <div
      bind:this={drawerRoot}
      class="flex flex-1 flex-col gap-3.5 pb-[env(safe-area-inset-bottom)]"
    >
      {#if paymentNote || availabilityText || cancellationText}
        <div class="flex items-center justify-between gap-3 border-b border-outline-variant pb-2.5">
          <div class="flex items-center gap-2 min-w-0">
            <span class="h-1.5 w-1.5 bg-accent shrink-0" aria-hidden="true"></span>
            <p class="truncate text-sm font-medium text-on-surface-variant">
              {paymentNote || ui.booking.cashOnlyReminder}
            </p>
          </div>
          <Button
            onclick={openPolicies}
            data-testid="booking-open-policies"
            class="shrink-0 text-sm font-medium text-accent underline underline-offset-4 hover:text-on-surface cursor-pointer"
          >
            {ui.booking.backToPoliciesLabel}
          </Button>
        </div>
      {/if}

      {#if bookingStore.catalogError}
        <div class="border border-error/50 bg-surface-subtle p-4 space-y-3">
          <p class="text-sm text-on-surface">{ui.booking.loadErrorLabel}</p>
        </div>
      {:else if bookingStore.catalogLoading && staffList.length === 0}
        <div class="border border-outline-variant bg-surface-subtle/40 p-6 text-center">
          <p class="text-sm font-medium text-on-surface-variant">
            {ui.booking.loadingLabel}
          </p>
        </div>
      {:else if staffList.length > 0}
        <!-- 1. Barber Auswahl oder eingeklappte Zusammenfassung -->
        {#if barberPickerOpen || !selectedBarberMode}
          <div class="space-y-3" data-testid="booking-barber-picker">
            <p class="text-studio-kicker text-on-surface-variant">
              {ui.booking.chooseBarberTitle}
            </p>

            {#if staffList.length > 1}
              {@const anyActive = selectedBarberMode === ANY_BARBER_ID}
              <Button
                onclick={() => chooseBarberMode(ANY_BARBER_ID)}
                aria-pressed={anyActive}
                data-testid="drawer-barber-any"
                class="flex w-full items-center justify-between gap-3 rounded-none border px-4 py-3.5 text-left transition-colors cursor-pointer {anyActive
                  ? 'border-accent bg-accent-soft/65 text-on-surface'
                  : 'border-outline-variant bg-surface-subtle/50 text-on-surface hover:border-on-surface'}"
              >
                <span class="flex items-center gap-3.5 min-w-0">
                  <span
                    class="grid h-11 w-11 shrink-0 place-items-center border border-outline-variant bg-surface text-accent"
                    aria-hidden="true"
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.75"
                      stroke-linecap="square"
                    >
                      <circle cx="9" cy="8" r="3" />
                      <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" />
                      <circle cx="17" cy="9" r="2.5" />
                      <path d="M16.5 14c2.4.4 4.5 2 4.5 5" />
                    </svg>
                  </span>
                  <span class="min-w-0">
                    <span class="block font-display text-base font-semibold text-on-surface">
                      {ui.booking.anyBarberTitle}
                    </span>
                    <span class="block text-sm text-on-surface-variant">
                      {ui.booking.anyBarberSubtitle}
                    </span>
                  </span>
                </span>

                <span class="flex items-center gap-2.5 shrink-0">
                  {#if bookingStore.summary?.nextSlot}
                    <span class="hidden sm:inline text-sm font-medium text-accent tabular-nums">
                      {formatNextSlotLabel(
                        bookingStore.summary.nextSlot.date,
                        bookingStore.summary.nextSlot.time,
                        locale
                      )}
                    </span>
                  {/if}
                  {#if anyActive}
                    <span class="text-base font-bold text-accent" aria-hidden="true">✓</span>
                  {/if}
                </span>
              </Button>
            {/if}

            <div class="grid gap-2.5 {staffList.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}">
              {#each staffList as member (member.id)}
                {@const active = selectedBarberMode === member.id}
                {@const chairAccent = resolveChairAccent(member.slugHint, member.displayName)}
                {@const chairSquareClass = getChairSquareClass(member.slugHint, member.displayName)}
                {@const photoUrl = resolveBarberPhoto(member.slugHint, member.photoUrl)}
                {@const memberSummary = bookingStore.summary?.barbers.find(
                  (b) => b.staffId === member.id
                )}
                <Button
                  onclick={() => chooseBarberMode(member.id)}
                  aria-pressed={active}
                  data-testid={`drawer-barber-${member.slugHint}`}
                  class="flex flex-col items-center gap-2.5 rounded-none border p-3.5 text-center transition-colors cursor-pointer {active
                    ? 'border-accent bg-accent-soft/65 text-on-surface'
                    : 'border-outline-variant bg-surface-subtle/40 text-on-surface hover:border-on-surface'}"
                >
                  {#if photoUrl}
                    <div
                      class="h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden border border-outline-variant bg-surface"
                    >
                      <img
                        src={photoUrl}
                        alt={member.displayName}
                        class="h-full w-full object-cover object-top"
                      />
                    </div>
                  {:else}
                    <div
                      class="grid h-20 w-20 sm:h-24 sm:w-24 shrink-0 place-items-center border border-outline-variant bg-surface font-display text-lg font-semibold text-on-surface-variant"
                    >
                      {member.displayName.slice(0, 2)}
                    </div>
                  {/if}

                  <div class="w-full min-w-0 space-y-1">
                    <div class="flex items-center justify-center gap-2 min-w-0">
                      <span
                        class="h-2 w-2 shrink-0 {chairSquareClass}"
                        data-chair-accent={chairAccent}
                        aria-hidden="true"
                      ></span>
                      <span class="truncate font-display text-sm font-semibold text-on-surface">
                        {member.displayName}
                      </span>
                    </div>

                    {#if memberSummary}
                      <p class="truncate text-xs font-medium text-on-surface-variant tabular-nums">
                        {#if memberSummary.nextSlot}
                          {ui.booking.nextSlotShort}:
                          <span class="font-semibold text-accent">
                            {formatNextSlotLabel(
                              memberSummary.nextSlot.date,
                              memberSummary.nextSlot.time,
                              locale
                            )}
                          </span>
                        {:else}
                          {ui.booking.noSlots}
                        {/if}
                      </p>
                    {/if}
                  </div>
                </Button>
              {/each}
            </div>
          </div>
        {:else}
          <!-- Eingeklappte Barber-Zeile: Klick kehrt zur Barber-Auswahl zurück -->
          <Button
            onclick={reopenBarberPicker}
            data-testid="drawer-selected-barber"
            class="flex w-full items-center justify-between gap-3 rounded-none border border-outline-variant bg-surface-subtle/50 px-3.5 py-2.5 text-left transition-colors hover:border-on-surface cursor-pointer"
          >
            <span class="flex items-center gap-3 min-w-0">
              {#if isAnyBarberMode}
                <span
                  class="grid h-9 w-9 shrink-0 place-items-center border border-outline-variant bg-surface text-accent"
                  aria-hidden="true"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.75"
                    stroke-linecap="square"
                  >
                    <circle cx="9" cy="8" r="3" />
                    <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" />
                    <circle cx="17" cy="9" r="2.5" />
                    <path d="M16.5 14c2.4.4 4.5 2 4.5 5" />
                  </svg>
                </span>
                <span class="min-w-0">
                  <span class="block truncate font-display text-sm font-semibold text-on-surface">
                    {ui.booking.anyBarberTitle}
                  </span>
                  <span class="block truncate text-xs text-on-surface-variant">
                    {ui.booking.anyBarberSubtitle}
                  </span>
                </span>
              {:else if selectedCatalogStaff}
                {@const chairAccent = resolveChairAccent(
                  selectedCatalogStaff.slugHint,
                  selectedCatalogStaff.displayName
                )}
                {@const chairSquareClass = getChairSquareClass(
                  selectedCatalogStaff.slugHint,
                  selectedCatalogStaff.displayName
                )}
                {@const photoUrl = resolveBarberPhoto(
                  selectedCatalogStaff.slugHint,
                  selectedCatalogStaff.photoUrl
                )}
                {#if photoUrl}
                  <img
                    src={photoUrl}
                    alt={selectedCatalogStaff.displayName}
                    class="h-9 w-9 shrink-0 border border-outline-variant object-cover object-top"
                  />
                {/if}
                <span class="flex items-center gap-2 min-w-0">
                  <span
                    class="h-2.5 w-2.5 shrink-0 {chairSquareClass}"
                    data-chair-accent={chairAccent}
                    aria-hidden="true"
                  ></span>
                  <span class="truncate font-display text-sm font-semibold text-on-surface">
                    {selectedCatalogStaff.displayName}
                  </span>
                </span>
              {/if}
            </span>

            <span class="flex items-center gap-1.5 shrink-0 text-sm font-medium text-accent">
              <span>{ui.booking.changeSlotLabel}</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </span>
          </Button>
        {/if}

        <!-- 2. Service Liste (kein Dropdown!) oder eingeklappte Service-Zeile -->
        {#if !barberPickerOpen && selectedBarberMode}
          {#if servicePickerOpen || !selectedServiceOption}
            <div class="space-y-3" data-testid="booking-service-picker">
              <p class="text-studio-kicker text-on-surface-variant">
                {ui.booking.chooseServiceTitle}
              </p>

              <div class="space-y-3">
                {#each groupedServices as group (group.categoryName)}
                  <div class="space-y-1.5">
                    <p class="text-xs font-medium text-on-surface-variant">
                      {group.categoryName}
                    </p>
                    <div class="divide-y divide-outline-variant border border-outline-variant">
                      {#each group.items as item (item.key)}
                        {@const active = selectedServiceKey === item.key}
                        <Button
                          onclick={() => chooseService(item.key)}
                          aria-pressed={active}
                          data-testid="drawer-service-option"
                          data-service-key={item.key}
                          data-service-id={item.primaryServiceId}
                          data-service-name={item.name}
                          class="flex w-full items-center justify-between gap-3 rounded-none px-3.5 py-3 text-left transition-colors cursor-pointer {active
                            ? 'bg-accent-soft/65 text-on-surface'
                            : 'bg-surface text-on-surface hover:bg-surface-subtle/80'}"
                        >
                          <span class="min-w-0">
                            <span class="block text-sm font-medium text-on-surface">
                              {item.name}
                            </span>
                            <span class="block text-xs text-on-surface-variant tabular-nums">
                              {formatDurationShort(item.duration)}
                            </span>
                          </span>
                          <span class="flex items-center gap-2.5 shrink-0">
                            <span class="text-sm font-semibold text-on-surface tabular-nums">
                              {formatOptionPrice(item)}
                            </span>
                            {#if active}
                              <span class="text-sm font-bold text-accent" aria-hidden="true">
                                ✓
                              </span>
                            {/if}
                          </span>
                        </Button>
                      {/each}
                    </div>
                  </div>
                {/each}
              </div>
            </div>
          {:else}
            <Button
              onclick={reopenServicePicker}
              data-testid="drawer-selected-service"
              class="flex w-full items-center justify-between gap-3 rounded-none border border-outline-variant bg-surface-subtle/50 px-3.5 py-2.5 text-left transition-colors hover:border-on-surface cursor-pointer"
            >
              <span class="min-w-0">
                <span class="block truncate font-display text-sm font-semibold text-on-surface">
                  {selectedServiceOption.name}
                </span>
                <span class="block truncate text-xs text-on-surface-variant tabular-nums">
                  {formatDurationShort(selectedServiceOption.duration)} · {formatOptionPrice(
                    selectedServiceOption
                  )}
                </span>
              </span>

              <span class="flex items-center gap-1.5 shrink-0 text-sm font-medium text-accent">
                <span>{ui.booking.changeSlotLabel}</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </Button>
          {/if}
        {/if}

        <!-- 3. Kalender & Zeiten (sobald Barber + Service ausgewählt & eingeklappt sind) -->
        {#if !barberPickerOpen && !servicePickerOpen && selectedBarberMode && selectedServiceOption}
          <div class="grid gap-3.5 md:grid-cols-[minmax(0,280px)_1fr]">
            <div
              bind:this={calendarSectionEl}
              data-testid="booking-calendar-section"
              class="space-y-1.5"
            >
              <span class="text-studio-kicker block text-on-surface-variant">
                {ui.booking.dateLabel}
              </span>
              {#if calendarModulePromise}
                {#await calendarModulePromise}
                  <div class="border border-outline-variant bg-surface-subtle/40 p-6 text-center">
                    <p class="text-xs font-medium text-on-surface-variant">
                      {ui.booking.loadingLabel}
                    </p>
                  </div>
                {:then mod}
                  {@const CalendarView = mod.default}
                  <CalendarView
                    bind:value={calendarValue}
                    bind:month={calendarMonth}
                    locale={calendarLocale}
                    {availableDates}
                    minValue={minCalendarDate}
                    maxValue={maxCalendarDate}
                    loading={availabilityLoading}
                    calendarLabel={ui.booking.dateLabel}
                    prevLabel={ui.booking.prevMonthLabel}
                    nextLabel={ui.booking.nextMonthLabel}
                    onDateSelect={handleCalendarDateSelect}
                  />
                {/await}
              {/if}
            </div>

            <div
              bind:this={timesSectionEl}
              data-testid="booking-times-section"
              class="flex flex-col space-y-1.5"
            >
              <span class="text-studio-kicker block text-on-surface-variant">
                {ui.booking.timesLabel}
              </span>

              <div class="flex-1 border border-outline-variant bg-surface-subtle/40 p-3 sm:p-4">
                {#if availabilityLoading}
                  <p class="text-xs font-medium text-on-surface-variant py-6 text-center">
                    {ui.booking.loadingLabel}
                  </p>
                {:else if availabilityError}
                  <div class="border border-error/50 bg-surface p-3.5 text-xs text-on-surface">
                    {ui.booking.loadErrorLabel}
                  </div>
                {:else if showInquiryCta}
                  <div class="space-y-2 py-2">
                    <p class="text-xs font-semibold text-on-surface">
                      {ui.booking.noSlots}
                    </p>
                    <p class="text-xs leading-relaxed text-on-surface-variant">
                      {ui.booking.inquiryHint}
                    </p>
                  </div>
                {:else if !selectedIsoDate}
                  <p class="text-xs text-on-surface-variant py-6 text-center">
                    {availability && availability.totalSlots === 0
                      ? ui.booking.noSlots
                      : ui.booking.pickTimePrompt}
                  </p>
                {:else}
                  <div
                    class="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-outline-variant"
                  >
                    <p class="font-display text-sm font-semibold text-on-surface">
                      {formatSelectedDateHeading(selectedIsoDate, locale)}
                    </p>
                    {#if isAnyBarberMode && selectedSlot}
                      {@const slotSquareClass = getChairSquareClass(
                        selectedSlot.staffSlugHint,
                        selectedSlot.staffDisplayName
                      )}
                      <span
                        class="flex items-center gap-1.5 shrink-0 text-xs font-medium text-on-surface-variant"
                      >
                        <span class="h-2 w-2 shrink-0 {slotSquareClass}" aria-hidden="true"></span>
                        <span>{selectedSlot.staffDisplayName}</span>
                      </span>
                    {/if}
                  </div>

                  {#if daySlots.length === 0}
                    <p class="text-xs text-on-surface-variant py-4">
                      {ui.booking.noTimesForDate}
                    </p>
                  {:else}
                    <div class="grid grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-0.5">
                      {#each daySlots as slot (slot.startTime)}
                        {@const isSlotActive = selectedTime === slot.time}
                        <Button
                          onclick={() => selectTimeSlot(slot.time)}
                          aria-pressed={isSlotActive}
                          class="rounded-none border px-2.5 py-2 text-xs font-medium tabular-nums transition-colors cursor-pointer {isSlotActive
                            ? 'border-accent bg-accent text-on-accent font-semibold'
                            : 'border-outline-variant bg-surface text-on-surface hover:border-accent hover:bg-accent-soft/60'}"
                        >
                          {slot.time}
                        </Button>
                      {/each}
                    </div>
                  {/if}
                {/if}
              </div>
            </div>
          </div>
        {/if}
      {/if}

      <!-- Action Footer -->
      <div bind:this={actionFooterEl} class="mt-auto pt-2 flex flex-col gap-2.5">
        {#if showInquiryCta}
          <a
            href={inquiryMailtoUrl}
            class="btn-arch-primary w-full justify-between"
            data-testid="booking-inquiry-cta"
          >
            <span class="truncate">{ui.booking.inquiryButtonLabel}</span>
            <span aria-hidden="true" class="shrink-0">✉</span>
          </a>
        {:else if !barberPickerOpen && !servicePickerOpen && resolvedStaff && resolvedService && selectedSlot}
          <Button
            onclick={goToDetails}
            class="group flex w-full flex-col overflow-hidden rounded-none border border-accent bg-surface text-left transition-colors hover:border-on-surface cursor-pointer"
            data-testid="booking-continue-checkout"
          >
            <span
              class="flex w-full items-center justify-between gap-3 bg-accent px-5 py-3 text-sm font-semibold text-on-accent transition-colors group-hover:bg-primary group-hover:text-on-primary"
            >
              <span class="truncate">{ui.booking.continueToDetails}</span>
              <span
                aria-hidden="true"
                class="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </span>

            <span
              class="flex w-full items-center justify-between gap-2 border-t border-outline-variant bg-surface/95 px-5 py-2 text-xs leading-snug"
            >
              <span class="flex items-center gap-2 min-w-0">
                <span
                  class="h-2 w-2 shrink-0 {getChairSquareClass(
                    resolvedStaff.slugHint,
                    resolvedStaff.displayName
                  )}"
                  aria-hidden="true"
                ></span>
                <span class="truncate font-semibold text-on-surface">
                  {isAnyBarberMode
                    ? `${resolvedStaff.displayName} · ${resolvedService.name}`
                    : resolvedService.name}
                </span>
              </span>
              <span class="shrink-0 font-semibold text-accent tabular-nums">
                {selectedDateTimeText}
              </span>
            </span>
          </Button>

          <a
            href={deepLinkUrl}
            target="_blank"
            rel="noopener noreferrer"
            onclick={() => (bookingDrawer.open = false)}
            class="btn-arch-secondary w-full justify-between"
            data-testid="booking-portal-cta"
          >
            <span class="truncate">{ui.booking.continueAtPortalBackup}</span>
            <span aria-hidden="true" class="shrink-0">↗</span>
          </a>
        {:else if !barberPickerOpen && !servicePickerOpen && resolvedStaff && selectedServiceOption}
          <a
            href={deepLinkUrl}
            target="_blank"
            rel="noopener noreferrer"
            onclick={() => (bookingDrawer.open = false)}
            class="group flex w-full flex-col overflow-hidden rounded-none border border-accent bg-surface text-left transition-colors hover:border-on-surface"
            data-testid="booking-portal-cta"
          >
            <span
              class="flex w-full items-center justify-between gap-3 bg-accent px-5 py-3 text-sm font-semibold text-on-accent transition-colors group-hover:bg-primary group-hover:text-on-primary"
            >
              <span class="truncate">{ui.booking.continueAtPortal}</span>
              <span
                aria-hidden="true"
                class="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </span>
          </a>
        {/if}

        <Button
          onclick={() => (bookingDrawer.open = false)}
          class="btn-arch-secondary w-full justify-center"
        >
          {cancelLabel}
        </Button>
      </div>
    </div>
  {:else if step === 'details'}
    <!-- Step 3: Kontaktdaten, optionaler OTP-Login & direkte Buchung -->
    <div bind:this={drawerRoot} class="flex flex-1 flex-col gap-4 pb-[env(safe-area-inset-bottom)]">
      {#if resolvedStaff && resolvedService && selectedSlot}
        <div
          class="flex items-center justify-between gap-3 border border-outline-variant bg-surface-subtle/60 px-3.5 py-3"
        >
          <div class="min-w-0 space-y-0.5">
            <div class="flex items-center gap-2 min-w-0">
              <span
                class="h-2 w-2 shrink-0 {getChairSquareClass(
                  resolvedStaff.slugHint,
                  resolvedStaff.displayName
                )}"
                aria-hidden="true"
              ></span>
              <span class="truncate font-display text-xs font-semibold text-on-surface">
                {resolvedStaff.displayName} · {resolvedService.name}
              </span>
            </div>
            <p class="pl-4 text-xs text-on-surface-variant tabular-nums">
              <span class="font-semibold text-accent">{selectedDateTimeText}</span>
              <span>
                · {formatDurationShort(resolvedService.duration)} · {Math.round(
                  resolvedService.price
                )}
                {resolvedService.currency}
              </span>
            </p>
          </div>

          <Button
            onclick={backToSchedule}
            data-testid="booking-back-to-schedule"
            class="text-xs font-medium text-on-surface-variant underline underline-offset-4 hover:text-on-surface shrink-0 cursor-pointer"
          >
            {ui.booking.changeSlotLabel}
          </Button>
        </div>
      {/if}

      {#if formLoading && !bookingForm}
        <div class="border border-outline-variant bg-surface-subtle/40 p-4 text-center">
          <p class="text-xs font-medium text-on-surface-variant">
            {ui.booking.loadingLabel}
          </p>
        </div>
      {/if}

      {#if isFormUnsupported}
        <div class="border border-accent/50 bg-accent-soft/50 p-4 space-y-3">
          <p class="text-xs leading-relaxed text-on-surface">
            {ui.booking.unsupportedFormNotice}
          </p>
          <a
            href={deepLinkUrl}
            target="_blank"
            rel="noopener noreferrer"
            onclick={() => (bookingDrawer.open = false)}
            class="btn-arch-primary w-full justify-between"
            data-testid="booking-fallback-portal-cta"
          >
            <span class="truncate">{ui.booking.fallbackPortalCta}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      {:else}
        {#if verifiedToken}
          <div
            data-testid="booking-otp-verified"
            class="flex items-center justify-between gap-3 border border-chair-teal/60 bg-surface-subtle/70 px-3.5 py-2.5"
          >
            <div class="flex items-center gap-2 min-w-0">
              <span class="h-2 w-2 bg-chair-teal shrink-0" aria-hidden="true"></span>
              <span class="truncate text-xs font-medium text-chair-teal">
                {ui.booking.otpVerifiedAs(verifiedClient?.email || email || otpSubmittedContact)}
              </span>
            </div>
            <Button
              onclick={resetOtpState}
              data-testid="booking-otp-logout"
              class="text-xs text-on-surface-variant underline underline-offset-4 hover:text-on-surface shrink-0 cursor-pointer"
            >
              {ui.booking.otpLogoutLabel}
            </Button>
          </div>
        {:else if !otpRequired}
          <div
            data-testid="booking-returning-toggle-bar"
            class="flex items-center justify-between gap-3 border border-outline-variant bg-surface-subtle/40 px-3.5 py-2.5"
          >
            <div class="min-w-0">
              <p class="text-studio-kicker text-on-surface">{ui.booking.returningCustomerTitle}</p>
              <p class="text-xs text-on-surface-variant leading-snug">
                {ui.booking.returningCustomerHint}
              </p>
            </div>
            <Button
              onclick={toggleReturningLogin}
              data-testid="booking-returning-toggle"
              class="btn-arch-secondary shrink-0 px-3 py-1.5 text-xs"
            >
              {returningLoginOpen
                ? ui.booking.returningCustomerCloseLabel
                : ui.booking.returningCustomerOpenLabel}
            </Button>
          </div>
        {/if}

        {#if showOtpPanel}
          <div
            data-testid="booking-otp-panel"
            class="border border-accent/50 bg-surface-subtle/80 p-3.5 space-y-3"
          >
            <div class="space-y-1">
              <p class="text-studio-kicker text-accent">{ui.booking.otpNoticeTitle}</p>
              <p class="text-xs leading-relaxed text-on-surface-variant">
                {otpRequired ? ui.booking.otpNoticeBody : ui.booking.returningCustomerHint}
              </p>
            </div>

            {#if otpStage === 'idle'}
              <div class="space-y-2.5">
                <Field class="space-y-1.5">
                  <FieldLabel
                    for="booking-otp-contact"
                    class="text-studio-kicker block text-on-surface-variant"
                  >
                    {ui.booking.otpContactLabel}
                  </FieldLabel>
                  <Input
                    id="booking-otp-contact"
                    data-testid="booking-otp-contact"
                    type="text"
                    autocomplete="username"
                    placeholder={ui.booking.otpContactPlaceholder}
                    bind:value={otpContactInput}
                    onkeydown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handleSendOtp(false);
                      }
                    }}
                    class="w-full rounded-none border border-outline-variant bg-surface px-3.5 py-2 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                  />
                </Field>

                <div class="flex flex-col sm:flex-row gap-2">
                  <Button
                    disabled={otpSending}
                    onclick={() => void handleSendOtp(false)}
                    data-testid="booking-otp-send-sms"
                    class="btn-arch-primary flex-1 justify-center disabled:opacity-50"
                  >
                    {otpSending ? ui.booking.otpSendingLabel : ui.booking.otpSendSmsLabel}
                  </Button>
                  <Button
                    disabled={otpSending}
                    onclick={() => void handleSendOtp(true)}
                    data-testid="booking-otp-send-email"
                    class="btn-arch-secondary flex-1 justify-center disabled:opacity-50"
                  >
                    {ui.booking.otpSendEmailLabel}
                  </Button>
                </div>
              </div>
            {:else}
              <div class="space-y-2.5">
                <p class="text-xs font-medium text-on-surface">
                  {otpSentMethod === 'sms'
                    ? ui.booking.otpCodeSentSms(otpMaskedTarget)
                    : ui.booking.otpCodeSentEmail(otpMaskedTarget)}
                </p>

                <Field class="space-y-1.5">
                  <FieldLabel
                    for="booking-otp-code"
                    class="text-studio-kicker block text-on-surface-variant"
                  >
                    {ui.booking.otpCodeLabel}
                  </FieldLabel>
                  <div class="flex flex-wrap items-center gap-2">
                    <OTPInput
                      id="booking-otp-code"
                      maxLength={6}
                      inputMode="numeric"
                      bind:value={otpCode}
                      onValueChange={(next) => {
                        const digits = next.replace(/\D/g, '');
                        if (digits !== next) otpCode = digits;
                      }}
                      onkeydown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void handleVerifyOtp();
                        }
                      }}
                      class="relative inline-flex items-center"
                    >
                      <OTPInputGroup class="flex">
                        {#each [0, 1, 2, 3, 4, 5] as index (index)}
                          <OTPInputSlot
                            {index}
                            class="grid h-9 w-8 place-items-center border border-outline-variant border-r-0 last:border-r bg-surface text-sm font-semibold tabular-nums text-on-surface data-[active]:z-10 data-[active]:border-accent data-[active]:ring-1 data-[active]:ring-accent"
                          />
                        {/each}
                      </OTPInputGroup>
                    </OTPInput>
                    <Button
                      disabled={otpVerifying}
                      onclick={() => void handleVerifyOtp()}
                      data-testid="booking-otp-verify"
                      class="btn-arch-primary flex-1 justify-center disabled:opacity-50"
                    >
                      {otpVerifying ? ui.booking.otpVerifyingLabel : ui.booking.otpVerifyLabel}
                    </Button>
                  </div>
                </Field>

                <div class="flex flex-wrap items-center justify-between gap-2">
                  {#if otpResendCount < 3}
                    <Button
                      disabled={otpSending}
                      onclick={() => void handleSendOtp(true)}
                      data-testid="booking-otp-resend-email"
                      class="text-xs text-on-surface-variant underline underline-offset-4 hover:text-on-surface cursor-pointer disabled:opacity-50"
                    >
                      {ui.booking.otpResendEmailLabel}
                    </Button>
                  {/if}
                  <Button
                    onclick={() => {
                      otpStage = 'idle';
                      otpCode = '';
                      otpError = '';
                    }}
                    data-testid="booking-otp-change-contact"
                    class="text-xs text-on-surface-variant underline underline-offset-4 hover:text-on-surface cursor-pointer"
                  >
                    {ui.booking.otpChangeContactLabel}
                  </Button>
                </div>
              </div>
            {/if}

            {#if otpError}
              <p data-testid="booking-otp-error" class="text-xs text-error leading-snug">
                {otpError}
              </p>
            {/if}
          </div>
        {/if}

        <form
          onsubmit={handleBookingSubmit}
          class="flex flex-1 flex-col gap-3.5"
          data-testid="booking-details-form"
        >
          <!-- Email -->
          <Field class="space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <FieldLabel
                for="booking-input-email"
                class="text-studio-kicker text-on-surface-variant"
              >
                {bookingForm?.fields.email?.label || ui.booking.emailLabel} *
              </FieldLabel>
              {#if checkingClient}
                <span class="text-xs text-on-surface-variant">…</span>
              {/if}
            </div>
            <Input
              id="booking-input-email"
              data-testid="booking-input-email"
              type="email"
              required
              autocomplete="email"
              value={email}
              oninput={onEmailInput}
              onblur={() => void ensureClientChecked()}
              class="w-full rounded-none border border-outline-variant bg-surface-subtle px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            />
          </Field>

          <!-- First name + Last name -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field class="space-y-1.5">
              <FieldLabel
                for="booking-input-firstname"
                class="text-studio-kicker block text-on-surface-variant"
              >
                {bookingForm?.fields.firstname?.label || ui.booking.firstNameLabel} *
              </FieldLabel>
              <Input
                id="booking-input-firstname"
                data-testid="booking-input-firstname"
                type="text"
                required
                maxlength={100}
                autocomplete="given-name"
                bind:value={firstName}
                class="w-full rounded-none border border-outline-variant bg-surface-subtle px-3.5 py-2.5 text-sm text-on-surface focus:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              />
            </Field>

            <Field class="space-y-1.5">
              <FieldLabel
                for="booking-input-lastname"
                class="text-studio-kicker block text-on-surface-variant"
              >
                {bookingForm?.fields.lastname?.label || ui.booking.lastNameLabel} *
              </FieldLabel>
              <Input
                id="booking-input-lastname"
                data-testid="booking-input-lastname"
                type="text"
                required
                maxlength={100}
                autocomplete="family-name"
                bind:value={lastName}
                class="w-full rounded-none border border-outline-variant bg-surface-subtle px-3.5 py-2.5 text-sm text-on-surface focus:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              />
            </Field>
          </div>

          <!-- Phone -->
          <Field class="space-y-1.5">
            <FieldLabel
              for="booking-input-phone"
              class="text-studio-kicker block text-on-surface-variant"
            >
              {bookingForm?.fields.phone?.label || ui.booking.phoneLabel}
              {#if bookingForm?.fields.phone?.required}*{/if}
            </FieldLabel>
            <Input
              id="booking-input-phone"
              data-testid="booking-input-phone"
              type="tel"
              required={Boolean(bookingForm?.fields.phone?.required)}
              maxlength={40}
              autocomplete="tel"
              placeholder={ui.booking.phoneOptionalHint}
              bind:value={phone}
              class="w-full rounded-none border border-outline-variant bg-surface-subtle px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            />
          </Field>

          <!-- Optional marketing opt-in -->
          {#if bookingForm?.fields.optIn}
            <label class="flex items-start gap-2.5 cursor-pointer pt-0.5">
              <Checkbox
                bind:checked={optIn}
                class="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-none border border-outline-variant bg-surface-subtle data-[checked]:border-accent data-[checked]:bg-accent data-[checked]:text-on-accent"
              >
                <CheckboxIndicator class="text-[11px] font-bold leading-none" aria-hidden="true">
                  ✓
                </CheckboxIndicator>
              </Checkbox>
              <span class="text-xs leading-snug text-on-surface-variant">
                {bookingForm.fields.optIn.label || ui.booking.marketingOptInLabel}
              </span>
            </label>
          {/if}

          <p
            class="text-xs font-medium text-on-surface-variant border-l-2 border-accent pl-3 py-0.5"
          >
            {ui.booking.cashOnlyReminder}
          </p>

          <!-- Submit error + backup path -->
          {#if bookingErrorMessage}
            <div
              data-testid="booking-submit-error"
              class="border border-error/60 bg-surface-subtle p-3.5 space-y-2.5"
            >
              <p class="text-xs leading-relaxed text-on-surface">{bookingErrorMessage}</p>

              {#if bookingErrorCode === 'TIMESLOT_UNAVAILABLE'}
                <Button
                  onclick={pickAnotherTimeAfterConflict}
                  data-testid="booking-pick-another-time"
                  class="btn-arch-primary w-full justify-center"
                >
                  {ui.booking.pickAnotherTimeLabel}
                </Button>
              {:else if bookingErrorCode !== 'AUTH_REQUIRED'}
                <a
                  href={deepLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onclick={() => (bookingDrawer.open = false)}
                  data-testid="booking-fallback-portal-cta"
                  class="btn-arch-primary w-full justify-between"
                >
                  <span class="truncate">{ui.booking.fallbackPortalCta}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              {/if}
            </div>
          {/if}

          <!-- Action Footer -->
          <div class="mt-auto pt-2 flex flex-col gap-2.5">
            <Button
              type="submit"
              disabled={submittingBooking || isOtpBlocked}
              data-testid="booking-submit-btn"
              class="btn-arch-primary w-full justify-between disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>
                {submittingBooking
                  ? ui.booking.submittingBookingLabel
                  : ui.booking.submitBookingLabel}
              </span>
              <span aria-hidden="true">→</span>
            </Button>

            <a
              href={deepLinkUrl}
              target="_blank"
              rel="noopener noreferrer"
              onclick={() => (bookingDrawer.open = false)}
              data-testid="booking-portal-cta"
              class="btn-arch-secondary w-full justify-between"
            >
              <span class="truncate">{ui.booking.backupPortalInlineLabel}</span>
              <span aria-hidden="true" class="shrink-0">↗</span>
            </a>

            <Button
              onclick={() => (bookingDrawer.open = false)}
              class="btn-arch-secondary w-full justify-center"
            >
              {cancelLabel}
            </Button>
          </div>
        </form>
      {/if}
    </div>
  {:else}
    <!-- Step 4: Buchung bestätigt -->
    <div
      bind:this={drawerRoot}
      data-testid="booking-confirmation"
      class="flex flex-1 flex-col gap-4 pb-[env(safe-area-inset-bottom)]"
    >
      <div class="border border-chair-teal/60 bg-surface-subtle/70 p-4 space-y-3">
        <div class="flex items-center gap-2.5">
          <span class="h-2.5 w-2.5 bg-chair-teal shrink-0" aria-hidden="true"></span>
          <h3 class="font-display text-base font-bold text-on-surface">
            {confirmedBooking?.state === 'pending' || confirmedBooking?.state === 'requested'
              ? ui.booking.confirmedPendingHeading
              : ui.booking.confirmedHeading}
          </h3>
        </div>

        {#if resolvedStaff && resolvedService}
          <div class="border-t border-outline-variant pt-3 space-y-1.5 text-sm">
            <p class="font-semibold text-on-surface">
              {resolvedStaff.displayName} · {resolvedService.name}
            </p>
            <p class="text-xs text-accent font-semibold tabular-nums">
              {selectedDateTimeText}
            </p>
            <p class="text-xs text-on-surface-variant tabular-nums">
              {formatDurationShort(resolvedService.duration)} · {Math.round(resolvedService.price)}
              {resolvedService.currency}
            </p>
          </div>
        {/if}
      </div>

      {#if confirmedBooking?.email}
        <p class="text-sm leading-relaxed text-on-surface">
          {ui.booking.confirmedEmailNote(confirmedBooking.email)}
        </p>
      {/if}

      <div class="border border-outline-variant bg-surface-subtle/40 p-4 space-y-1.5">
        <p class="text-xs font-semibold text-on-surface">
          {ui.booking.confirmedCashNote}
        </p>
        <p class="text-xs text-on-surface-variant">
          {ui.booking.confirmedAddressNote}
        </p>
      </div>

      <div class="mt-auto pt-2">
        <Button
          onclick={() => (bookingDrawer.open = false)}
          data-testid="booking-done-btn"
          class="btn-arch-primary w-full justify-center"
        >
          {ui.booking.doneLabel}
        </Button>
      </div>
    </div>
  {/if}
</Drawer>
