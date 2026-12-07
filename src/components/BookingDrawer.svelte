<script lang="ts">
  import { Button } from '@ui-sdk/svelte/button';
  import { Checkbox, CheckboxIndicator } from '@ui-sdk/svelte/checkbox';
  import { Field, FieldLabel } from '@ui-sdk/svelte/field';
  import { Input } from '@ui-sdk/svelte/input';
  import { OTPInput, OTPInputGroup, OTPInputSlot } from '@ui-sdk/svelte/otp-input';
  import {
    Select,
    SelectContent,
    SelectGroup,
    SelectGroupLabel,
    SelectItem,
    SelectItemIndicator,
    SelectTrigger,
    SelectValue,
    type ListData,
  } from '@ui-sdk/svelte/select';
  import {
    buildInquiryMailto,
    buildLocalsearchDeepLink,
    formatNextSlotLabel,
    formatSelectedDateHeading,
    getZurichDateRange,
    isValidVcitaLoginContact,
    normalizeVcitaLoginContact,
    pickDefaultService,
    type BookingAvailabilityResponse,
    type BookingFormSchema,
    type BookingService,
    type BookingVerifiedClient,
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
    locale = DEFAULT_LOCALE,
    drawerTitle = 'Wichtige Hinweise zur Terminbuchung',
    paymentNote = '',
    availabilityTitle = 'Termine & Walk-ins',
    availabilityText = '',
    cancellationTitle = 'Terminvereinbarungen',
    cancellationText = '',
    ctaLabel = 'Ich habe verstanden — Termin buchen',
    cancelLabel = 'Abbrechen',
    closeAria = 'Schließen',
  }: {
    bookingUrl: string;
    contactEmail?: string;
    inquiryTargetsByBarber?: Record<string, InquiryTargets>;
    barberAccents?: Record<string, ChairAccent>;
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

  type DrawerStep = 'policies' | 'schedule' | 'details' | 'confirmed';

  const ui = $derived(getUiStrings(locale));
  const calendarLocale = $derived(LOCALE_HTML_LANG[locale] ?? 'de-CH');

  let step = $state<DrawerStep>('policies');
  let initializingCatalog = $state(false);
  let selectedStaffId = $state<string | null>(null);
  let selectedServiceId = $state<string | null>(null);
  let availability = $state<BookingAvailabilityResponse | null>(null);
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
  const selectedStaff = $derived(
    staffList.find((s) => s.id === selectedStaffId) ?? staffList[0] ?? null
  );
  const serviceList = $derived(selectedStaff?.services ?? []);
  const selectedService = $derived(
    serviceList.find((s) => s.id === selectedServiceId) ?? pickDefaultService(serviceList) ?? null
  );

  const groupedServices = $derived.by(() => {
    const groups: Array<{ categoryName: string; items: BookingService[] }> = [];
    for (const svc of serviceList) {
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

  function formatServiceOptionLabel(svc: BookingService): string {
    return `${svc.name} — ${formatDurationShort(svc.duration)} · ${Math.round(svc.price)} ${svc.currency}`;
  }

  const serviceSelectItems = $derived<ListData<string>>(
    groupedServices.map((group) => ({
      type: 'group' as const,
      label: group.categoryName,
      items: group.items.map((svc) => ({
        value: svc.id,
        label: formatServiceOptionLabel(svc),
      })),
    }))
  );

  const availableDates = $derived(new Set(Object.keys(availability?.days ?? {})));
  const selectedIsoDate = $derived(calendarValue);
  const daySlots = $derived(
    selectedIsoDate && availability?.days[selectedIsoDate] ? availability.days[selectedIsoDate] : []
  );
  const selectedSlot = $derived(daySlots.find((s) => s.time === selectedTime) ?? null);

  const isInquiryEligible = $derived.by(() => {
    if (!selectedService || !selectedStaff) return false;
    const barberKey = selectedStaff.slugHint.trim().toLowerCase();
    const targets = inquiryTargetsByBarber[barberKey];
    if (!targets) return false;
    if (targets.ids.includes(selectedService.id)) return true;
    const normalized = selectedService.name.trim().toLowerCase();
    return targets.names.some((n) => n.trim().toLowerCase() === normalized);
  });

  const showInquiryCta = $derived(
    !availabilityLoading &&
      !availabilityError &&
      Boolean(availability) &&
      availability?.totalSlots === 0 &&
      isInquiryEligible
  );

  const inquiryMailtoUrl = $derived(
    buildInquiryMailto({
      email: contactEmail,
      barberName: selectedStaff?.displayName ?? null,
      serviceName: selectedService?.name ?? null,
      locale,
    })
  );

  const deepLinkUrl = $derived(
    buildLocalsearchDeepLink({
      staffId: selectedStaff?.id ?? null,
      serviceId: selectedService?.id ?? null,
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
      case 'schedule':
        return ui.booking.calendarDrawerTitle;
      case 'details':
        return ui.booking.detailsDrawerTitle;
      case 'confirmed':
        return ui.booking.confirmedDrawerTitle;
      default:
        return drawerTitle;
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

  function acceptPolicies() {
    step = 'schedule';
    calendarModulePromise ??= import('./ui/calendar/Calendar.svelte');
    focusDialogStep();
  }

  function backToPolicies() {
    step = 'policies';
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
    if (!selectedStaff || !selectedService || !selectedSlot) return;
    bookingErrorCode = null;
    bookingErrorMessage = '';
    step = 'details';
    ensureFormLoadedForService(selectedService.id);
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

  function resolveInitialService(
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
    return pickDefaultService(services);
  }

  function selectBarber(staffId: string) {
    if (staffId === selectedStaffId) return;
    selectedStaffId = staffId;
    const nextStaff = staffList.find((s) => s.id === staffId);
    const defaultSvc = nextStaff ? pickDefaultService(nextStaff.services) : undefined;
    selectedServiceId = defaultSvc?.id ?? null;
    selectedTime = null;
  }

  function onServiceValueChange(nextId: string | null) {
    if (!nextId) return;
    selectedServiceId = nextId;
    selectedTime = null;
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
    if (!selectedStaff || !selectedService || !selectedSlot || submittingBooking) return;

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
        staffId: selectedStaff.id,
        serviceId: selectedService.id,
        startTime: selectedSlot.startTime,
        locale,
        approvalMode: selectedService.approvalMode,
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

  // On each fresh open: reset to policy gate AND silently preload catalog + availability in background.
  $effect(() => {
    const isOpen = bookingDrawer.open;
    if (!isOpen) {
      wasDrawerOpen = false;
      return;
    }

    if (!wasDrawerOpen) {
      wasDrawerOpen = true;
      step = 'policies';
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
      initializingCatalog = true;
      const currentOpenSeq = ++openSeq;

      const requestedSlug = bookingDrawer.barberSlug?.trim().toLowerCase() ?? null;
      const requestedServiceId = bookingDrawer.serviceId ?? null;
      const requestedServiceName = bookingDrawer.serviceName ?? null;
      pendingPreferredDate = bookingDrawer.date ?? null;

      void ensureSummary(locale);
      void ensureCatalog(locale)
        .then((catalog) => {
          if (currentOpenSeq !== openSeq || !bookingDrawer.open) return;
          if (!catalog || catalog.staff.length === 0) return;

          const matched =
            (requestedSlug ? catalog.staff.find((s) => s.slugHint === requestedSlug) : undefined) ??
            catalog.staff[0];

          selectedStaffId = matched.id;
          const resolvedSvc = resolveInitialService(
            matched.services,
            requestedServiceId,
            requestedServiceName
          );
          selectedServiceId = resolvedSvc?.id ?? null;

          if (
            pendingPreferredDate &&
            availability &&
            availability.staffId === matched.id &&
            availability.serviceId === (resolvedSvc?.id ?? null) &&
            availability.days[pendingPreferredDate]
          ) {
            calendarValue = pendingPreferredDate;
            calendarMonth = pendingPreferredDate.slice(0, 7);
            selectedTime = availability.days[pendingPreferredDate]?.[0]?.time ?? null;
            pendingPreferredDate = null;
          }
        })
        .finally(() => {
          if (currentOpenSeq === openSeq) {
            initializingCatalog = false;
          }
        });
    }
  });

  // Preload/refresh availability whenever selected staff + service change while drawer is open.
  $effect(() => {
    void availabilityRefreshNonce;
    if (!bookingDrawer.open || initializingCatalog || !selectedStaff?.id || !selectedService?.id) {
      return;
    }

    const staffId = selectedStaff.id;
    const serviceId = selectedService.id;
    const seq = ++availabilitySeq;

    availabilityLoading = true;
    availabilityError = false;

    void loadAvailability(staffId, serviceId, locale, dateRange)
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
    <!-- Step 1: Termin-Richtlinien (Kalender lädt still im Hintergrund) -->
    <div bind:this={drawerRoot} class="flex flex-1 flex-col gap-4 pb-[env(safe-area-inset-bottom)]">
      {#if paymentNote}
        <div class="flex items-center gap-3 border border-accent/40 bg-accent-soft px-4 py-3.5">
          <span class="h-2 w-2 bg-accent shrink-0" aria-hidden="true"></span>
          <p
            class="font-mono-num text-xs font-semibold uppercase tracking-[0.06em] text-on-surface"
          >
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
    <!-- Step 2: Interaktiver Kalender & Uhrzeiten -->
    <div bind:this={drawerRoot} class="flex flex-1 flex-col gap-4 pb-[env(safe-area-inset-bottom)]">
      {#if bookingStore.catalogError}
        <div class="border border-error/50 bg-surface-subtle p-4 space-y-3">
          <p class="text-sm text-on-surface">{ui.booking.loadErrorLabel}</p>
        </div>
      {:else if bookingStore.catalogLoading && staffList.length === 0}
        <div class="border border-outline-variant bg-surface-subtle/40 p-6 text-center">
          <p class="font-mono-num text-xs uppercase tracking-[0.1em] text-on-surface-variant">
            {ui.booking.loadingLabel}
          </p>
        </div>
      {:else if staffList.length > 0}
        <!-- Barber selector with next slot on 2nd line -->
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-studio-kicker block text-on-surface-variant">
              {ui.booking.barberLabel}
            </span>
            <Button
              onclick={backToPolicies}
              class="font-mono-num text-[10px] uppercase tracking-[0.1em] text-on-surface-variant underline underline-offset-4 hover:text-on-surface shrink-0 cursor-pointer"
            >
              {ui.booking.backToPoliciesLabel}
            </Button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {#each staffList as member (member.id)}
              {@const active = selectedStaff?.id === member.id}
              {@const chairAccent = resolveChairAccent(member.slugHint, member.displayName)}
              {@const chairSquareClass = getChairSquareClass(member.slugHint, member.displayName)}
              {@const memberSummary = bookingStore.summary?.barbers.find(
                (b) => b.staffId === member.id
              )}
              <Button
                onclick={() => selectBarber(member.id)}
                aria-pressed={active}
                data-testid={`drawer-barber-${member.slugHint}`}
                class="flex flex-col gap-1 rounded-none border px-3.5 py-2.5 text-left transition-colors cursor-pointer {active
                  ? 'border-accent bg-accent-soft/70 text-on-surface'
                  : 'border-outline-variant bg-surface-subtle/50 text-on-surface-variant hover:border-on-surface hover:text-on-surface'}"
              >
                <span class="flex w-full items-center justify-between gap-3">
                  <span class="flex items-center gap-2.5 min-w-0">
                    <span
                      class="h-2.5 w-2.5 shrink-0 {chairSquareClass}"
                      data-chair-accent={chairAccent}
                      aria-hidden="true"
                    ></span>
                    <span
                      class="truncate font-display text-sm font-bold uppercase tracking-tight text-on-surface"
                    >
                      {member.displayName}
                    </span>
                  </span>
                  {#if memberSummary}
                    <span
                      class="font-mono-num shrink-0 text-[10px] uppercase tracking-[0.08em] text-on-surface-variant"
                    >
                      {memberSummary.totalSlots > 10 ? '10+' : memberSummary.totalSlots}
                    </span>
                  {/if}
                </span>

                {#if memberSummary}
                  <span
                    class="font-mono-num pl-4.5 text-[10px] uppercase tracking-[0.06em] text-on-surface-variant truncate"
                  >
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
                  </span>
                {/if}
              </Button>
            {/each}
          </div>
        </div>

        <!-- Service selector (ui-sdk Select) -->
        {#if serviceList.length > 0}
          <Field class="space-y-2">
            <FieldLabel
              for="booking-service-select"
              class="text-studio-kicker block text-on-surface-variant"
            >
              {ui.booking.serviceLabel}
            </FieldLabel>
            <Select
              items={serviceSelectItems}
              value={selectedService?.id ?? null}
              onValueChange={onServiceValueChange}
            >
              <SelectTrigger
                id="booking-service-select"
                class="flex w-full items-center justify-between gap-2 rounded-none border border-outline-variant bg-surface-subtle px-3.5 py-2.5 text-left font-mono-num text-xs text-on-surface focus:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent cursor-pointer"
              >
                <SelectValue class="min-w-0 truncate" />
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                  class="shrink-0 text-on-surface-variant"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </SelectTrigger>
              <SelectContent
                class="z-[120] border border-outline-variant bg-surface p-1 shadow-2xl"
              >
                {#each groupedServices as group (group.categoryName)}
                  <SelectGroup class="py-1">
                    <SelectGroupLabel
                      class="px-2.5 py-1.5 font-mono-num text-[10px] font-semibold uppercase tracking-[0.1em] text-on-surface-variant"
                    >
                      {group.categoryName}
                    </SelectGroupLabel>
                    {#each group.items as svc (svc.id)}
                      <SelectItem
                        value={svc.id}
                        label={formatServiceOptionLabel(svc)}
                        class="flex items-center justify-between gap-2 px-2.5 py-2 font-mono-num text-xs text-on-surface cursor-pointer data-[highlighted]:bg-surface-subtle data-[selected]:bg-accent-soft data-[selected]:text-accent"
                      >
                        <span class="min-w-0 truncate">{formatServiceOptionLabel(svc)}</span>
                        <SelectItemIndicator class="shrink-0 text-accent" aria-hidden="true">
                          ✓
                        </SelectItemIndicator>
                      </SelectItem>
                    {/each}
                  </SelectGroup>
                {/each}
              </SelectContent>
            </Select>
          </Field>
        {/if}

        <!-- ui-sdk Calendar + Time slots -->
        <div class="grid gap-4 md:grid-cols-[minmax(0,280px)_1fr]">
          <div class="space-y-2">
            <span class="text-studio-kicker block text-on-surface-variant">
              {ui.booking.dateLabel}
            </span>
            {#if calendarModulePromise}
              {#await calendarModulePromise}
                <div class="border border-outline-variant bg-surface-subtle/40 p-6 text-center">
                  <p
                    class="font-mono-num text-xs uppercase tracking-[0.08em] text-on-surface-variant"
                  >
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
                />
              {/await}
            {/if}
          </div>

          <div class="flex flex-col space-y-2">
            <span class="text-studio-kicker block text-on-surface-variant">
              {ui.booking.timesLabel}
            </span>

            <div class="flex-1 border border-outline-variant bg-surface-subtle/40 p-3 sm:p-4">
              {#if availabilityLoading}
                <p
                  class="font-mono-num text-xs uppercase tracking-[0.08em] text-on-surface-variant py-6 text-center"
                >
                  {ui.booking.loadingLabel}
                </p>
              {:else if availabilityError}
                <div class="border border-error/50 bg-surface p-3.5 text-xs text-on-surface">
                  {ui.booking.loadErrorLabel}
                </div>
              {:else if showInquiryCta}
                <div class="space-y-2 py-2">
                  <p
                    class="font-mono-num text-[11px] uppercase tracking-[0.08em] text-on-surface font-semibold"
                  >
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
                <p
                  class="font-display text-sm font-bold uppercase tracking-tight text-on-surface pb-3 mb-3 border-b border-outline-variant"
                >
                  {formatSelectedDateHeading(selectedIsoDate, locale)}
                </p>

                {#if daySlots.length === 0}
                  <p class="text-xs text-on-surface-variant py-4">
                    {ui.booking.noTimesForDate}
                  </p>
                {:else}
                  <div class="grid grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-0.5">
                    {#each daySlots as slot (slot.startTime)}
                      {@const isSlotActive = selectedTime === slot.time}
                      <Button
                        onclick={() => (selectedTime = slot.time)}
                        aria-pressed={isSlotActive}
                        class="rounded-none border px-2.5 py-2 font-mono-num text-xs font-medium tabular-nums transition-colors cursor-pointer {isSlotActive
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

      <!-- Action Footer -->
      <div class="mt-auto pt-2 flex flex-col gap-2.5">
        {#if showInquiryCta}
          <a
            href={inquiryMailtoUrl}
            class="btn-arch-primary w-full justify-between"
            data-testid="booking-inquiry-cta"
          >
            <span class="truncate">{ui.booking.inquiryButtonLabel}</span>
            <span aria-hidden="true" class="shrink-0">✉</span>
          </a>
        {:else if selectedStaff && selectedService && selectedSlot}
          <Button
            onclick={goToDetails}
            class="group flex w-full flex-col overflow-hidden rounded-none border border-accent bg-surface text-left transition-colors hover:border-on-surface cursor-pointer"
            data-testid="booking-continue-checkout"
          >
            <span
              class="flex w-full items-center justify-between gap-3 bg-accent px-5 py-3 font-mono-num text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-on-accent transition-colors group-hover:bg-primary group-hover:text-on-primary"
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
              class="flex w-full items-center justify-between gap-2 border-t border-outline-variant bg-surface/95 px-5 py-2 text-[11px] leading-snug"
            >
              <span class="flex items-center gap-2 min-w-0">
                <span
                  class="h-2 w-2 shrink-0 {getChairSquareClass(
                    selectedStaff.slugHint,
                    selectedStaff.displayName
                  )}"
                  aria-hidden="true"
                ></span>
                <span class="truncate font-semibold text-on-surface">{selectedService.name}</span>
              </span>
              <span class="shrink-0 font-mono-num font-semibold text-accent">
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
        {:else}
          <a
            href={deepLinkUrl}
            target="_blank"
            rel="noopener noreferrer"
            onclick={() => (bookingDrawer.open = false)}
            class="group flex w-full flex-col overflow-hidden rounded-none border border-accent bg-surface text-left transition-colors hover:border-on-surface"
            data-testid="booking-portal-cta"
          >
            <span
              class="flex w-full items-center justify-between gap-3 bg-accent px-5 py-3 font-mono-num text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-on-accent transition-colors group-hover:bg-primary group-hover:text-on-primary"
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
      {#if selectedStaff && selectedService && selectedSlot}
        <div
          class="flex items-center justify-between gap-3 border border-outline-variant bg-surface-subtle/60 px-3.5 py-3"
        >
          <div class="min-w-0 space-y-0.5">
            <div class="flex items-center gap-2 min-w-0">
              <span
                class="h-2 w-2 shrink-0 {getChairSquareClass(
                  selectedStaff.slugHint,
                  selectedStaff.displayName
                )}"
                aria-hidden="true"
              ></span>
              <span
                class="truncate font-display text-xs font-bold uppercase tracking-tight text-on-surface"
              >
                {selectedStaff.displayName} · {selectedService.name}
              </span>
            </div>
            <p class="font-mono-num pl-4 text-[11px] text-on-surface-variant">
              <span class="font-semibold text-accent">{selectedDateTimeText}</span>
              <span>
                · {formatDurationShort(selectedService.duration)} · {Math.round(
                  selectedService.price
                )}
                {selectedService.currency}
              </span>
            </p>
          </div>

          <Button
            onclick={backToSchedule}
            data-testid="booking-back-to-schedule"
            class="font-mono-num text-[10px] uppercase tracking-[0.1em] text-on-surface-variant underline underline-offset-4 hover:text-on-surface shrink-0 cursor-pointer"
          >
            {ui.booking.changeSlotLabel}
          </Button>
        </div>
      {/if}

      {#if formLoading && !bookingForm}
        <div class="border border-outline-variant bg-surface-subtle/40 p-4 text-center">
          <p class="font-mono-num text-xs uppercase tracking-[0.08em] text-on-surface-variant">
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
              <span class="truncate font-mono-num text-xs text-chair-teal">
                {ui.booking.otpVerifiedAs(verifiedClient?.email || email || otpSubmittedContact)}
              </span>
            </div>
            <Button
              onclick={resetOtpState}
              data-testid="booking-otp-logout"
              class="font-mono-num text-[10px] uppercase tracking-[0.08em] text-on-surface-variant underline underline-offset-4 hover:text-on-surface shrink-0 cursor-pointer"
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
              class="btn-arch-secondary shrink-0 px-3 py-1.5 text-[11px]"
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
                <p class="font-mono-num text-[11px] text-on-surface">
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
                            class="grid h-9 w-8 place-items-center border border-outline-variant border-r-0 last:border-r bg-surface font-mono-num text-sm font-semibold text-on-surface data-[active]:z-10 data-[active]:border-accent data-[active]:ring-1 data-[active]:ring-accent"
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
                      class="font-mono-num text-[10px] uppercase tracking-[0.08em] text-on-surface-variant underline underline-offset-4 hover:text-on-surface cursor-pointer disabled:opacity-50"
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
                    class="font-mono-num text-[10px] uppercase tracking-[0.08em] text-on-surface-variant underline underline-offset-4 hover:text-on-surface cursor-pointer"
                  >
                    {ui.booking.otpChangeContactLabel}
                  </Button>
                </div>
              </div>
            {/if}

            {#if otpError}
              <p
                data-testid="booking-otp-error"
                class="font-mono-num text-[11px] text-error leading-snug"
              >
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
                <span
                  class="font-mono-num text-[10px] uppercase tracking-[0.08em] text-on-surface-variant"
                >
                  …
                </span>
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
            class="font-mono-num text-[11px] text-on-surface-variant border-l-2 border-accent pl-3 py-0.5"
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
          <h3
            class="font-display text-base font-extrabold uppercase tracking-tight text-on-surface"
          >
            {confirmedBooking?.state === 'pending' || confirmedBooking?.state === 'requested'
              ? ui.booking.confirmedPendingHeading
              : ui.booking.confirmedHeading}
          </h3>
        </div>

        {#if selectedStaff && selectedService}
          <div class="border-t border-outline-variant pt-3 space-y-1.5 text-sm">
            <p class="font-semibold text-on-surface">
              {selectedStaff.displayName} · {selectedService.name}
            </p>
            <p class="font-mono-num text-xs text-accent font-semibold">
              {selectedDateTimeText}
            </p>
            <p class="font-mono-num text-xs text-on-surface-variant">
              {formatDurationShort(selectedService.duration)} · {Math.round(selectedService.price)}
              {selectedService.currency}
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
        <p class="font-mono-num text-xs font-semibold text-on-surface">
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
