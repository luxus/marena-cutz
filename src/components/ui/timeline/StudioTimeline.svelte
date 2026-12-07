<script lang="ts">
  import {
    Timeline,
    TimelineConnector,
    TimelineDescription,
    TimelineItem,
    TimelineMarker,
    TimelineTime,
    TimelineTitle,
  } from '@ui-sdk/svelte/timeline';

  export interface TimelineMilestone {
    period: string;
    title: string;
    description: string;
    accent: 'teal' | 'pink' | 'orange';
  }

  let {
    eyebrow = 'Timeline',
    heading = 'Wie alles begann',
    items = [],
  }: {
    eyebrow?: string;
    heading?: string;
    items: TimelineMilestone[];
  } = $props();

  function accentBgClass(accent: TimelineMilestone['accent']): string {
    if (accent === 'teal') return 'bg-chair-teal';
    if (accent === 'pink') return 'bg-chair-pink';
    return 'bg-chair-orange';
  }
</script>

<div class="border border-outline-variant bg-surface p-6 md:p-8" data-testid="studio-timeline">
  <div class="border-b border-outline-variant pb-4">
    <p class="text-studio-kicker text-accent">{eyebrow}</p>
    <h3 class="mt-1 font-display text-2xl font-bold uppercase tracking-tight text-on-surface">
      {heading}
    </h3>
  </div>

  <Timeline aria-label={heading} class="relative mt-6 space-y-6">
    {#each items as item, idx (item.period + idx)}
      <TimelineItem
        class="relative pl-7 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
      >
        <TimelineMarker
          class="absolute left-0 top-1.5 z-10 h-[11px] w-[11px] border border-surface {accentBgClass(
            item.accent
          )}"
        />
        {#if idx < items.length - 1}
          <TimelineConnector class="absolute left-[5px] top-4 -bottom-6 w-px bg-outline-variant" />
        {/if}
        <TimelineTime
          class="font-mono-num block text-[11px] font-semibold uppercase tracking-[0.12em] text-accent"
        >
          {item.period}
        </TimelineTime>
        <TimelineTitle
          class="mt-1 font-display text-lg font-bold uppercase tracking-tight text-on-surface"
        >
          {item.title}
        </TimelineTitle>
        <TimelineDescription class="mt-1 text-sm leading-relaxed text-on-surface-variant">
          {item.description}
        </TimelineDescription>
      </TimelineItem>
    {/each}
  </Timeline>
</div>
