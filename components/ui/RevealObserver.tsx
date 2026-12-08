'use client';

import { useEffect } from 'react';

/**
 * Scroll reveal for any element with `data-reveal`: fade + short slide-up, staggered by `--i`.
 * Timing comes from the motion tokens in globals.css (--dur-reveal, --ease-emphasis,
 * --m-distance, --m-stagger).
 *
 * Runs on the Web Animations API instead of toggling classes: it never touches DOM
 * attributes, so it can't cause hydration mismatches on content that streams in
 * after the layout (loading.tsx Suspense).
 * - Without JS, or with prefers-reduced-motion, everything is simply visible.
 * - Elements already on screen are left alone, so nothing above the fold blinks.
 */
export function RevealObserver() {
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || typeof Element.prototype.animate !== 'function') return;

    const root = getComputedStyle(document.documentElement);
    const token = (name: string, fallback: string) => root.getPropertyValue(name).trim() || fallback;
    const toMs = (v: string) => parseFloat(v) * (v.endsWith('ms') ? 1 : 1000);
    const duration = toMs(token('--dur-reveal', '800ms'));
    const stagger = toMs(token('--m-stagger', '70ms'));
    const easing = token('--ease-emphasis', 'ease-out');
    const hiddenFrame: Keyframe = { opacity: 0, transform: `translateY(${token('--m-distance', '24px')})` };

    const seen = new WeakSet<Element>();
    const holds = new Map<Element, Animation>();

    const reveal = (el: Element) => {
      holds.get(el)?.cancel();
      holds.delete(el);
      const i = parseFloat(getComputedStyle(el).getPropertyValue('--i')) || 0;
      el.animate([hiddenFrame, { opacity: 1, transform: 'none' }], {
        duration,
        easing,
        delay: i * stagger,
        fill: 'backwards',
      });
    };

    // Reveal anything that has reached the lower 92% of the viewport, or was scrolled
    // past without being seen (End key, anchor jump), so nothing stays hidden.
    const check = () => {
      const line = window.innerHeight * 0.92;
      holds.forEach((_, el) => {
        if (!el.isConnected) holds.delete(el); // page the visitor has left
        else if (el.getBoundingClientRect().top < line) reveal(el);
      });
    };

    const prepare = (el: Element) => {
      if (seen.has(el)) return;
      seen.add(el);
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) return; // already visible: leave it
      // Hold it hidden until it scrolls into view
      holds.set(el, el.animate([hiddenFrame, hiddenFrame], { duration: 1, fill: 'forwards' }));
    };

    const scan = () => {
      document.querySelectorAll('[data-reveal]').forEach(prepare);
      check();
    };
    scan();

    // Scroll, resize and new content (client navigation, streamed sections): one pass per frame
    let queued = 0;
    let needScan = false;
    const schedule = (withScan: boolean) => {
      needScan ||= withScan;
      if (queued) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        if (needScan) scan();
        else check();
        needScan = false;
      });
    };
    const onScroll = () => schedule(false);
    const mo = new MutationObserver(() => schedule(true));
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    const stop = () => {
      cancelAnimationFrame(queued);
      mo.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      holds.forEach((a) => a.cancel());
      holds.clear();
    };

    // Switching reduced motion on mid-visit shows everything at once
    const onMotionChange = () => motion.matches && stop();
    motion.addEventListener('change', onMotionChange);

    return () => {
      motion.removeEventListener('change', onMotionChange);
      stop();
    };
  }, []);

  return null;
}
