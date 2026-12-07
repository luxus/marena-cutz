/**
 * Lightweight scroll-reveal module.
 *
 * Usage in Astro static contexts:
 *   import { initScrollReveals } from '../lib/scroll-reveal';
 *   // call after first paint:
 *   requestAnimationFrame(() => requestAnimationFrame(initScrollReveals));
 *
 * All logic is gated by prefers-reduced-motion.
 */

export function initScrollReveals(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const revealEls = Array.from(document.querySelectorAll<HTMLElement>('.scroll-reveal'));
  if (!revealEls.length) return;

  // 1. Post-paint prep for offscreen elements (prevents any flash on initial visible paint)
  revealEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const isInViewport = rect.top < window.innerHeight && rect.bottom > 0;
    if (isInViewport) {
      el.classList.add('in-view');
    } else {
      el.classList.add('reveal-prep');
    }
  });

  // 2. IntersectionObserver with sibling-aware stagger (mirrors prior premium feel exactly)
  const pendingTimeouts = new Set<ReturnType<typeof setTimeout>>();

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const el = entry.target as HTMLElement;
        const parent = el.parentElement;
        const siblings = Array.from(parent ? parent.children : []).filter(
          (c) =>
            c.classList.contains('scroll-reveal') &&
            c.classList.contains('reveal-prep') &&
            !c.classList.contains('in-view')
        );
        const idx = siblings.indexOf(el);
        const delay = idx >= 0 ? Math.min(idx * 65, 180) : 0;

        const tid = setTimeout(() => {
          pendingTimeouts.delete(tid);
          el.classList.remove('reveal-prep');
          el.classList.add('in-view');
          observer.unobserve(el);
        }, delay);
        pendingTimeouts.add(tid);
      });
    },
    {
      threshold: 0.05,
      rootMargin: '0px 0px 40px 0px',
    }
  );

  // Observe only the ones we prepped for reveal
  revealEls.forEach((el) => {
    if (el.classList.contains('reveal-prep')) {
      observer.observe(el);
    }
  });

  // Safety net: reveal elements already in/above the viewport if IntersectionObserver
  // missed them (anchor-link arrivals, rapid scroll, or headless viewport quirks)
  // without prematurely revealing lower sections before the user scrolls there.
  const safetyTid = setTimeout(() => {
    revealEls.forEach((el) => {
      if (el.classList.contains('in-view')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 60) {
        el.classList.remove('reveal-prep');
        el.classList.add('in-view');
        observer.unobserve(el);
      }
    });
  }, 1200);

  // Cleanup on unload (good hygiene)
  window.addEventListener(
    'beforeunload',
    () => {
      clearTimeout(safetyTid);
      observer.disconnect();
      pendingTimeouts.forEach((tid) => clearTimeout(tid));
      pendingTimeouts.clear();
    },
    { once: true }
  );
}

const TRACKED_SECTION_IDS = ['preise', 'barbers', 'cuts', 'standort', 'ueber'] as const;

export function initSectionNavigation(): void {
  const sections = TRACKED_SECTION_IDS.map((id) => document.getElementById(id)).filter(
    (el): el is HTMLElement => Boolean(el)
  );
  if (!sections.length) return;

  const navLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>(
      '#site-header nav a[href*="#"], nav[data-mobile-dock] a[href*="#"]'
    )
  );

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeId = '';

  const setActive = (nextId: string) => {
    if (activeId === nextId) return;
    activeId = nextId;
    for (const link of navLinks) {
      const hashIdx = link.href.indexOf('#');
      const linkHash = hashIdx >= 0 ? link.href.slice(hashIdx + 1) : '';
      const isMatch = Boolean(nextId) && linkHash === nextId;
      if (isMatch) {
        link.dataset.active = 'true';
        link.setAttribute('aria-current', 'location');
      } else {
        delete link.dataset.active;
        link.removeAttribute('aria-current');
      }
    }
  };

  const revealSectionImmediately = (targetEl: HTMLElement) => {
    const scope = targetEl.closest('section') ?? targetEl;
    if (targetEl.classList.contains('scroll-reveal')) {
      targetEl.classList.remove('reveal-prep');
      targetEl.classList.add('in-view');
    }
    const innerReveals = scope.querySelectorAll<HTMLElement>('.scroll-reveal');
    innerReveals.forEach((el) => {
      el.classList.remove('reveal-prep');
      el.classList.add('in-view');
    });
  };

  const triggerArrivePulse = (section: HTMLElement) => {
    if (reducedMotion) return;
    const container = section.firstElementChild as HTMLElement | null;
    if (!container) return;
    container.classList.remove('section-anchor-arrive');
    void container.offsetWidth;
    container.classList.add('section-anchor-arrive');
    container.addEventListener(
      'animationend',
      () => {
        container.classList.remove('section-anchor-arrive');
      },
      { once: true }
    );
  };

  const updateActiveByScroll = () => {
    if (window.scrollY < 160) {
      setActive('');
      return;
    }
    const headerHeight =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) ||
      71;
    const probeY = headerHeight + 36;

    let current = '';
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        current = section.id;
        break;
      }
      if (rect.top <= probeY) {
        current = section.id;
      }
    }
    setActive(current);
  };

  let scrollTicking = false;
  const onScroll = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(() => {
        scrollTicking = false;
        updateActiveByScroll();
      });
    }
  };

  const onAnchorClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest<HTMLAnchorElement>('a[href*="#"]');
    if (!anchor) return;
    let targetUrl: URL;
    try {
      targetUrl = new URL(anchor.href, window.location.href);
    } catch {
      return;
    }
    if (targetUrl.pathname !== window.location.pathname || !targetUrl.hash) return;
    const id = targetUrl.hash.slice(1);
    const section = document.getElementById(id);
    if (!section) return;

    revealSectionImmediately(section);
    if ((TRACKED_SECTION_IDS as readonly string[]).includes(id)) {
      setActive(id);
    }
    triggerArrivePulse(section);
  };

  updateActiveByScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('click', onAnchorClick);

  window.addEventListener(
    'beforeunload',
    () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onAnchorClick);
    },
    { once: true }
  );
}
