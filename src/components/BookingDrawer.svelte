<script lang="ts">
  import { parseDate, type DateValue } from '@internationalized/date';
  import {
    buildInquiryMailto,
    buildLocalsearchDeepLink,
    formatNextSlotLabel,
    formatSelectedDateHeading,
    getZurichDateRange,
    pickDefaultService,
    type BookingAvailabilityResponse,
    type BookingService,
  } from '../lib/booking';
  import {
    bookingStore,
    ensureCatalog,
    ensureSummary,
    loadAvailability,
  } from '../lib/booking-client.svelte';
  import { DEFAULT_LOCALE, getUiStrings, LOCALE_HTML_LANG, type SiteLocale } from '../lib/i18n';
  import { bookingDrawer } from '../lib/ui.svelte.js';
  import Drawer from './Drawer.svelte';
  import { Calendar } from './ui/calendar';

  let {
    bookingUrl,
    contactEmail = 'marenacutz@gmail.com',
    inquiryServiceIds = [],
    inquiryServiceNames = [],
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
    inquiryServiceIds?: string[];
    inquiryServiceNames?: string[];
    barberAccents?: Record<string, 'orange' | 'tangerine' | 'teal' | 'pink'>;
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

  const ui = $derived(getUiStrings(locale));
  const calendarLocale = $derived(LOCALE_HTML_LANG[locale] ?? 'de-CH');

  let policyAccepted = $state(false);
  let selectedStaffId = $state<string | null>(null);
  let selectedServiceId = $state<string | null>(null);
  let availability = $state<BookingAvailabilityResponse | null>(null);
  let availabilityLoading = $state(false);
  let availabilityError = $state(false);

  let calendarValue = $state<DateValue | undefined>(undefined);
  let calendarPlaceholder = $state<DateValue | undefined>(undefined);
  let selectedTime = $state<string | null>(null);
  let pendingPreferredDate = $state<string | null>(null);
  let availabilitySeq = 0;
  let wasDrawerOpen = false;

  const dateRange = $derived(getZurichDateRange());
  const minCalendarDate = $derived(parseDate(dateRange.startDate));
  const maxCalendarDate = $derived(parseDate(dateRange.endDate));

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

  const availableDates = $derived(new Set(Object.keys(availability?.days ?? {})));
  const selectedIsoDate = $derived(calendarValue ? calendarValue.toString() : null);
  const daySlots = $derived(
    selectedIsoDate && availability?.days[selectedIsoDate] ? availability.days[selectedIsoDate] : []
  );

  const isInquiryEligible = $derived.by(() => {
    if (!selectedService) return false;
    if (inquiryServiceIds.includes(selectedService.id)) return true;
    const normalized = selectedService.name.trim().toLowerCase();
    return inquiryServiceNames.some((n) => n.trim().toLowerCase() === normalized);
  });

  const showInquiryCta = $derived(
    !availabilityLoading &&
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
      fallbackUrl: bookingUrl,
    })
  );

  const selectedSummaryText = $derived.by(() => {
    if (!selectedIsoDate) return ui.booking.pickTimePrompt;
    const dateLabel = formatNextSlotLabel(selectedIsoDate, selectedTime ?? '', locale);
    return selectedService ? `${selectedService.name} · ${dateLabel}` : dateLabel;
  });

  function formatDurationShort(minutes: number): string {
    if (minutes < 60) return `${minutes} min`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
  }

  function resolveChairAccent(
    slugHint: string,
    displayName: string
  ): 'orange' | 'tangerine' | 'teal' | 'pink' {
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

  function onServiceChange(e: Event) {
    const target = e.currentTarget as HTMLSelectElement;
    selectedServiceId = target.value;
    selectedTime = null;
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
      policyAccepted = false;

      const requestedSlug = bookingDrawer.barberSlug?.trim().toLowerCase() ?? null;
      const requestedServiceId = bookingDrawer.serviceId ?? null;
      const requestedServiceName = bookingDrawer.serviceName ?? null;
      pendingPreferredDate = bookingDrawer.date ?? null;

      void ensureSummary(locale);
      void ensureCatalog(locale).then((catalog) => {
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
          const parsed = parseDate(pendingPreferredDate);
          calendarValue = parsed;
          calendarPlaceholder = parsed;
          selectedTime = availability.days[pendingPreferredDate]?.[0]?.time ?? null;
          pendingPreferredDate = null;
        }
      });
    }
  });

  // Preload/refresh availability whenever selected staff + service change while drawer is open.
  $effect(() => {
    if (!bookingDrawer.open || !selectedStaff?.id || !selectedService?.id) return;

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
          const parsed = parseDate(preferred);
          calendarValue = parsed;
          calendarPlaceholder = parsed;
          selectedTime = res.days[preferred]?.[0]?.time ?? null;
        } else {
          calendarValue = undefined;
          calendarPlaceholder = minCalendarDate;
          selectedTime = null;
        }
      })
      .catch(() => {
        if (seq !== availabilitySeq) return;
        availability = null;
        availabilityError = true;
        calendarValue = undefined;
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
  title={policyAccepted ? ui.booking.calendarDrawerTitle : drawerTitle}
  {closeAria}
  maxWidthClass={policyAccepted ? 'max-w-2xl' : 'max-w-lg'}
>
  {#if !policyAccepted}
    <!-- Step 1: Termin-Richtlinien (Kalender lädt still im Hintergrund) -->
    <div class="space-y-4">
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

      <div class="pt-2 flex flex-col gap-2.5">
        <button
          type="button"
          onclick={() => (policyAccepted = true)}
          class="btn-arch-primary w-full justify-between"
          data-testid="booking-accept-policies"
        >
          <span>{ctaLabel}</span>
          <span aria-hidden="true">→</span>
        </button>

        <button
          type="button"
          onclick={() => (bookingDrawer.open = false)}
          class="btn-arch-secondary w-full justify-center"
        >
          {cancelLabel}
        </button>
      </div>
    </div>
  {:else}
    <!-- Step 2: Interaktiver Kalender & Uhrzeiten -->
    <div class="space-y-4">
      {#if bookingStore.catalogError || availabilityError}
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
            <button
              type="button"
              onclick={() => (policyAccepted = false)}
              class="font-mono-num text-[10px] uppercase tracking-[0.1em] text-on-surface-variant underline underline-offset-4 hover:text-on-surface shrink-0 cursor-pointer"
            >
              {ui.booking.backToPoliciesLabel}
            </button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {#each staffList as member (member.id)}
              {@const active = selectedStaff?.id === member.id}
              {@const chairAccent = resolveChairAccent(member.slugHint, member.displayName)}
              {@const chairSquareClass = getChairSquareClass(member.slugHint, member.displayName)}
              {@const memberSummary = bookingStore.summary?.barbers.find(
                (b) => b.staffId === member.id
              )}
              <button
                type="button"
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
              </button>
            {/each}
          </div>
        </div>

        <!-- Service selector -->
        {#if serviceList.length > 0}
          <div class="space-y-2">
            <label
              for="booking-service-select"
              class="text-studio-kicker block text-on-surface-variant"
            >
              {ui.booking.serviceLabel}
            </label>
            <select
              id="booking-service-select"
              value={selectedService?.id ?? ''}
              onchange={onServiceChange}
              class="w-full rounded-none border border-outline-variant bg-surface-subtle px-3.5 py-2.5 font-mono-num text-xs text-on-surface outline-none focus:border-accent"
            >
              {#each groupedServices as group (group.categoryName)}
                <optgroup label={group.categoryName}>
                  {#each group.items as svc (svc.id)}
                    <option value={svc.id}>
                      {svc.name} — {formatDurationShort(svc.duration)} · {Math.round(svc.price)}
                      {svc.currency}
                    </option>
                  {/each}
                </optgroup>
              {/each}
            </select>
          </div>
        {/if}

        <!-- Live stats strip for selected Barber + Service -->
        <div
          class="flex flex-wrap items-center justify-between gap-2 border border-outline-variant bg-surface-subtle/40 px-3.5 py-2.5"
        >
          {#if availabilityLoading}
            <span
              class="font-mono-num text-[11px] uppercase tracking-[0.08em] text-on-surface-variant"
            >
              {ui.booking.loadingLabel}
            </span>
          {:else if availability}
            <span
              class="inline-flex items-center gap-2 font-mono-num text-[11px] uppercase tracking-[0.08em]"
            >
              <span
                class="h-2 w-2 shrink-0 {availability.totalSlots > 0
                  ? 'bg-status-open'
                  : 'bg-outline'}"
                aria-hidden="true"
              ></span>
              <span class="font-semibold text-on-surface">
                {availability.totalSlots > 0
                  ? ui.booking.slotsCount(availability.totalSlots)
                  : ui.booking.noSlots}
              </span>
            </span>
            {#if availability.nextSlot}
              <span
                class="font-mono-num text-[11px] uppercase tracking-[0.08em] text-on-surface-variant"
              >
                {ui.booking.nextSlotPrefix}:
                <span class="font-semibold text-accent">
                  {formatNextSlotLabel(
                    availability.nextSlot.date,
                    availability.nextSlot.time,
                    locale
                  )}
                </span>
              </span>
            {/if}
          {/if}
        </div>

        <!-- shadcn-svelte Calendar + Time slots -->
        <div class="grid gap-4 md:grid-cols-[minmax(0,280px)_1fr]">
          <div class="space-y-2">
            <span class="text-studio-kicker block text-on-surface-variant">
              {ui.booking.dateLabel}
            </span>
            <Calendar
              bind:value={calendarValue}
              bind:placeholder={calendarPlaceholder}
              locale={calendarLocale}
              {availableDates}
              minValue={minCalendarDate}
              maxValue={maxCalendarDate}
              loading={availabilityLoading}
              calendarLabel={ui.booking.dateLabel}
            />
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
              {:else if showInquiryCta}
                <div class="flex h-full flex-col justify-between gap-4 py-2">
                  <div class="space-y-2">
                    <p
                      class="font-mono-num text-[11px] uppercase tracking-[0.08em] text-on-surface font-semibold"
                    >
                      {ui.booking.noSlots}
                    </p>
                    <p class="text-xs leading-relaxed text-on-surface-variant">
                      {ui.booking.inquiryHint}
                    </p>
                  </div>
                  <a
                    href={inquiryMailtoUrl}
                    class="btn-arch-secondary w-full justify-between !py-2.5 !px-3.5 !text-[11px]"
                    data-testid="booking-inquiry-cta"
                  >
                    <span>{ui.booking.inquiryButtonLabel}</span>
                    <span aria-hidden="true">✉</span>
                  </a>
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
                      <button
                        type="button"
                        onclick={() => (selectedTime = slot.time)}
                        aria-pressed={isSlotActive}
                        class="rounded-none border px-2.5 py-2 font-mono-num text-xs font-medium tabular-nums transition-colors cursor-pointer {isSlotActive
                          ? 'border-accent bg-accent text-on-accent font-semibold'
                          : 'border-outline-variant bg-surface text-on-surface hover:border-accent hover:bg-accent-soft/60'}"
                      >
                        {slot.time}
                      </button>
                    {/each}
                  </div>
                {/if}
              {/if}
            </div>
          </div>
        </div>
      {/if}

      <!-- Action Footer -->
      <div class="pt-1 flex flex-col gap-2.5">
        {#if showInquiryCta}
          <a
            href={inquiryMailtoUrl}
            class="btn-arch-primary w-full justify-between"
            data-testid="booking-inquiry-footer-cta"
          >
            <span class="truncate">{ui.booking.inquiryButtonLabel}</span>
            <span aria-hidden="true" class="shrink-0">✉</span>
          </a>
        {:else}
          <a
            href={deepLinkUrl}
            target="_blank"
            rel="noopener noreferrer"
            onclick={() => (bookingDrawer.open = false)}
            class="btn-arch-primary w-full justify-between"
            data-testid="booking-portal-cta"
          >
            <span class="truncate">
              {selectedStaff && selectedService && selectedIsoDate
                ? `${ui.booking.continueAtPortal} (${selectedSummaryText})`
                : ctaLabel}
            </span>
            <span aria-hidden="true" class="shrink-0">↗</span>
          </a>

          {#if selectedIsoDate && selectedStaff && selectedService}
            <p class="font-mono-num text-[10px] leading-relaxed text-on-surface-variant">
              {ui.booking.deepLinkHint}
            </p>
          {/if}
        {/if}

        <button
          type="button"
          onclick={() => (bookingDrawer.open = false)}
          class="btn-arch-secondary w-full justify-center"
        >
          {cancelLabel}
        </button>
      </div>
    </div>
  {/if}
</Drawer>
