// Shared motion kit for the /lab drafts. Every effect is registered inside
// gsap.matchMedia so reduced motion gets the finished state, never a half-hidden page.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);
export { gsap, ScrollTrigger, SplitText };

export const motionOK = '(prefers-reduced-motion: no-preference)';
export const finePointer = '(hover: hover) and (pointer: fine)';
export const mm = gsap.matchMedia();

/** Smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync. */
export function smoothScroll(offset = -40) {
  mm.add(motionOK, () => {
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
      a.addEventListener('click', (e) => { e.preventDefault(); lenis.scrollTo(a.getAttribute('href')!, { offset }); }));
    return () => { gsap.ticker.remove(raf); lenis.destroy(); };
  });
}

/** Word-by-word masked rise. Arabic is split by words and lines only: splitting
 *  letters would break the joins. */
export function revealWords(selector: string, opts: { scroll?: boolean; delay?: number; stagger?: number; vars?: gsap.TweenVars } = {}) {
  mm.add(motionOK, () => {
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      SplitText.create(el, {
        type: 'words,lines', mask: 'lines', autoSplit: true,
        onSplit: (self) => {
          gsap.set(el, { visibility: 'visible' });
          return gsap.from(self.words, {
            yPercent: 115, opacity: 0, duration: 1.1, ease: 'expo.out',
            stagger: opts.stagger ?? 0.06, delay: opts.delay ?? 0, ...opts.vars,
            scrollTrigger: opts.scroll ? { trigger: el, start: 'top 85%' } : undefined,
          });
        },
      });
    });
  });
}

/** Words light up from dim to full as the paragraph scrolls through. */
export function scrubWords(selector: string) {
  mm.add(motionOK, () => {
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      const { words } = SplitText.create(el, { type: 'words' });
      gsap.fromTo(words, { opacity: 0.14 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
      });
    });
  });
}

/** Infinite marquee whose speed and skew follow scroll velocity. */
export function marquee(track: HTMLElement, seconds = 30, reverse = false) {
  mm.add(motionOK, () => {
    const dir = reverse ? -1 : 1;
    const loop = gsap.to(track, { xPercent: 50 * dir, duration: seconds, ease: 'none', repeat: -1 });
    const skew = gsap.quickTo(track, 'skewX', { duration: 0.4 });
    let v = 0;
    const st = ScrollTrigger.create({ onUpdate: (s) => { v = gsap.utils.clamp(-3000, 3000, s.getVelocity()); } });
    const tick = () => { v *= 0.9; loop.timeScale(1 + Math.abs(v) / 400); skew(v / -400); };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); st.kill(); loop.kill(); };
  });
}

/** Fade-and-rise for blocks as they enter. */
export function rise(selector: string, stagger = 0.08) {
  mm.add(motionOK, () => {
    ScrollTrigger.batch(selector, {
      start: 'top 88%',
      onEnter: (els) => gsap.from(els, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger }),
      once: true,
    });
  });
}

/** Buttons lean toward the pointer, then spring back. */
export function magnetic(selector: string, strength = 0.35) {
  mm.add(`${motionOK} and ${finePointer}`, () => {
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * strength);
        y((e.clientY - r.top - r.height / 2) * strength);
      });
      el.addEventListener('pointerleave', () => { x(0); y(0); });
    });
  });
}

/** A follower cursor that grows and shows a word over [data-cursor] elements. */
export function cursor(el: HTMLElement) {
  mm.add(`${motionOK} and ${finePointer}`, () => {
    document.documentElement.classList.add('lab-cursor');
    const label = el.querySelector<HTMLElement>('[data-label]');
    const x = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
    const move = (e: PointerEvent) => {
      x(e.clientX); y(e.clientY);
      const t = (e.target as Element).closest<HTMLElement>('[data-cursor]');
      const hot = (e.target as Element).closest('a, button');
      el.classList.toggle('is-label', Boolean(t));
      el.classList.toggle('is-hot', !t && Boolean(hot));
      if (label) label.textContent = t?.dataset.cursor ?? '';
    };
    const down = () => gsap.to(el, { scale: 0.8, duration: 0.15 });
    const up = () => gsap.to(el, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.5)' });
    addEventListener('pointermove', move);
    addEventListener('pointerdown', down);
    addEventListener('pointerup', up);
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerdown', down); removeEventListener('pointerup', up); document.documentElement.classList.remove('lab-cursor'); };
  });
}

/** Cards tilt in 3D toward the pointer, with a moving glare. */
export function tilt(selector: string, max = 8) {
  mm.add(`${motionOK} and ${finePointer}`, () => {
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      gsap.set(el, { transformPerspective: 900 });
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        ry((px - 0.5) * max * 2); rx((0.5 - py) * max * 2);
        el.style.setProperty('--gx', `${px * 100}%`); el.style.setProperty('--gy', `${py * 100}%`);
      });
      el.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  });
}

/** Numbers count up from zero when they scroll in. Reads the target from the text. */
export function countUp(selector: string) {
  mm.add(motionOK, () => {
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      const end = Number(el.dataset.to);
      const obj = { v: 0 };
      gsap.to(obj, { v: end, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' },
        onUpdate: () => { el.textContent = Math.round(obj.v).toLocaleString('ar-SA'); } });
    });
  });
}
