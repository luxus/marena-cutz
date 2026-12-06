<script lang="ts">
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

  <ol
    class="relative mt-6 space-y-6 before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-outline-variant"
  >
    {#each items as item, idx (item.period + idx)}
      <li class="relative pl-7">
        <span
          class="absolute left-0 top-1.5 h-[11px] w-[11px] border border-surface {accentBgClass(
            item.accent
          )}"
          aria-hidden="true"
        ></span>
        <span
          class="font-mono-num block text-[11px] font-semibold uppercase tracking-[0.12em] text-accent"
        >
          {item.period}
        </span>
        <h4 class="mt-1 font-display text-lg font-bold uppercase tracking-tight text-on-surface">
          {item.title}
        </h4>
        <p class="mt-1 text-sm leading-relaxed text-on-surface-variant">{item.description}</p>
      </li>
    {/each}
  </ol>
</div>
