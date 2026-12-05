'use client';

import { useEffect, useRef } from 'react';
import styles from './HeroMorph.module.css';

/**
 * Goo morph: one word melts into the next. The outgoing word blurs out while the
 * incoming one sharpens, and an SVG alpha threshold (on only while melting) fuses the
 * two blurs into one liquid shape. Words at rest keep their normal anti-aliased edges.
 *
 * - Decorative: the parent <h1> carries the real text in aria-label, this is aria-hidden.
 * - Pauses on hover/focus, when off-screen and when the tab is hidden (WCAG 2.2.2).
 * - Click advances to the next word.
 * - prefers-reduced-motion: shows the first word only, no loop.
 */
const MELT = 1050; // ms
const HOLD = 1900; // ms between melts
const START_DELAY = 1700; // let the hero line-mask intro finish first

const ease = (x: number) => x * x * (3 - 2 * x);

function look(el: HTMLElement, f: number) {
  el.style.filter = f >= 1 ? 'none' : `blur(${Math.min(8 / Math.max(f, 0.0001) - 8, 100).toFixed(2)}px)`;
  el.style.opacity = Math.pow(Math.max(f, 0), 0.4).toFixed(3);
}

export function HeroMorph({ words }: { words: string[] }) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const aRef = useRef<HTMLSpanElement>(null);
  const bRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const A = aRef.current;
    const B = bRef.current;
    if (!box || !A || !B || words.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cur = 0;
    let nxt = 0;
    let t = 0;
    let melting = false;
    let hold = START_DELAY;
    let paused = false;
    let visible = true;
    let raf = 0;
    let last = performance.now();

    const go = (i: number) => {
      if (melting || i === cur) return;
      nxt = i;
      t = 0;
      melting = true;
      A.textContent = words[cur];
      B.textContent = words[nxt];
      box.classList.add(styles.melting);
    };

    const frame = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const running = visible && !document.hidden;

      if (melting) {
        t += dt / MELT;
        if (t >= 1) {
          cur = nxt;
          melting = false;
          hold = HOLD;
          A.textContent = words[cur];
          B.textContent = '';
          box.classList.remove(styles.melting);
        }
      } else if (running && !paused && (hold -= dt) <= 0) {
        go((cur + 1) % words.length);
      }

      if (melting) {
        const f = ease(Math.min(Math.max(t, 0), 1));
        look(A, 1 - f);
        look(B, f);
      } else {
        look(A, 1);
        B.style.opacity = '0';
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(box);

    // Pause while the visitor is reading or pointing at the headline
    const heading = box.closest('h1') ?? box;
    const pause = () => (paused = true);
    const resume = () => (paused = false);
    const next = () => go((cur + 1) % words.length);
    heading.addEventListener('pointerenter', pause);
    heading.addEventListener('pointerleave', resume);
    box.addEventListener('click', next);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      heading.removeEventListener('pointerenter', pause);
      heading.removeEventListener('pointerleave', resume);
      box.removeEventListener('click', next);
    };
  }, [words]);

  return (
    <span ref={boxRef} className={styles.morph} aria-hidden="true">
      {/* Sizer keeps the line as wide as the longest word, so nothing reflows */}
      <span className={styles.sizer}>
        {words.reduce((a, b) => (b.length > a.length ? b : a), '')}
      </span>
      <span ref={aRef} className={styles.word}>
        {words[0]}
      </span>
      <span ref={bRef} className={styles.word} style={{ opacity: 0 }} />
      <svg width="0" height="0" className={styles.defs} focusable="false">
        <filter id="hero-melt">
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 255 -140"
          />
        </filter>
      </svg>
    </span>
  );
}
