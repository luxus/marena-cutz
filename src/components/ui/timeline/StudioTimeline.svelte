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
    heading = 'Wie alles begann',
    items = [],
  }: {
    heading?: string;
    items: TimelineMilestone[];
  } = $props();

  function accentBgClass(accent: TimelineMilestone['accent']): string {
    if (accent === 'teal') return 'bg-chair-teal';
    if (accent === 'pink') return 'bg-chair-pink';
    return 'bg-chair-orange';
  }
</script>

<div
  class="border-t border-outline-variant pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10"
  data-testid="studio-timeline"
>
  <div class="border-b border-outline-variant pb-4">
    <h3 class="font-display text-base font-extrabold tracking-[-0.02em] text-on-surface">
      {heading}
    </h3>
  </div>

  <Timeline aria-label={heading} class="relative mt-6 space-y-6">
    {#each items as item, idx (item.period + idx)}
      <TimelineItem
        class="relative pl-7 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
      >
        <TimelineMarker
          class="absolute left-0 top-1.5 z-10 h-[11px] w-[11px] border border-background {accentBgClass(
            item.accent
          )}"
        />
        {#if idx < items.length - 1}
          <TimelineConnector class="absolute left-[5px] top-4 -bottom-6 w-px bg-outline-variant" />
        {/if}
        <TimelineTime class="block text-sm font-semibold tabular-nums text-accent">
          {item.period}
        </TimelineTime>
        <TimelineTitle
          class="mt-1 font-display text-base font-bold tracking-[-0.015em] text-on-surface"
        >
          {item.title}
        </TimelineTitle>
        <TimelineDescription
          class="mt-1 max-w-[65ch] text-base leading-relaxed text-on-surface-variant"
        >
          {item.description}
        </TimelineDescription>
      </TimelineItem>
    {/each}
  </Timeline>
</div>
