<script lang="ts">
  import type { ClassValue } from 'svelte/elements';
  import { motion, useScroll } from 'motion-sv';

  interface ScrollProgressProps {
    class?: ClassValue;
  }

  let { class: className }: ScrollProgressProps = $props();

  const scroll = useScroll();
</script>

<motion.div
  aria-hidden="true"
  data-testid="scroll-progress"
  class={[
    'pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-top-left bg-linear-to-r from-chair-teal via-chair-pink to-chair-orange',
    className,
  ]}
  style={{
    scaleX: scroll.scrollYProgress,
  }}
/>
