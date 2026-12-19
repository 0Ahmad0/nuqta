// The dot cursor. It lifts off the ن in the hero wordmark and follows the mouse.
// Fine pointers only, never under reduced motion. Writes `transform` only, and the
// rAF loop runs only while the dot is still catching up, so an idle page costs nothing.
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const dot = document.querySelector<HTMLElement>('.cursor');

if (dot && fine.matches && !still.matches) run(dot);

function run(dot: HTMLElement) {
  const label = dot.querySelector<HTMLElement>('.cursor__label')!;
  const eye = document.querySelector<HTMLElement>('[data-eye]');
  const pupil = eye?.firstElementChild as HTMLElement | null;
  const work = document.querySelector<HTMLElement>('[data-peek]');
  const root = document.documentElement;

  const start = eye?.getBoundingClientRect();
  let x = start ? start.left + start.width / 2 : innerWidth / 2;
  let y = start ? start.top + start.height / 2 : innerHeight / 2;
  let tx = x, ty = y, frame = 0, idle = 0, eyeInView = false;

  root.classList.add('has-cursor');
  work?.style.setProperty('--peek', `translate3d(${x}px, ${y}px, 0)`);
  if (eye) new IntersectionObserver(([e]) => { eyeInView = e.isIntersecting; }).observe(eye);
  if (work) new IntersectionObserver(([e]) => { if (e.isIntersecting) work.classList.add('peek-ready'); }, { rootMargin: '400px' }).observe(work);

  const tick = () => {
    x += (tx - x) * 0.2;
    y += (ty - y) * 0.2;
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (work) work.style.setProperty('--peek', `translate3d(${x}px, ${y}px, 0)`);
    if (eyeInView && eye && pupil) look(eye, pupil, tx, ty);
    frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(tick) : 0;
  };

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX;
    ty = e.clientY;
    dot.classList.add('is-on');
    dot.classList.remove('is-idle');
    clearTimeout(idle);
    idle = window.setTimeout(() => dot.classList.add('is-idle'), 1600);

    const target = e.target instanceof Element ? e.target : null;
    const named = target?.closest<HTMLElement>('[data-cursor]');
    const typing = target?.closest('input, textarea, [contenteditable]');
    const pressable = target?.closest('a, button, summary, label');
    label.textContent = named?.dataset.cursor ?? '';
    dot.classList.toggle('is-label', Boolean(named));
    dot.classList.toggle('is-link', !named && Boolean(pressable));
    dot.classList.toggle('is-text', Boolean(typing));
    if (!frame) frame = requestAnimationFrame(tick);
  }, { passive: true });

  addEventListener('pointerdown', () => dot.classList.add('is-down'), { passive: true });
  addEventListener('pointerup', () => dot.classList.remove('is-down'), { passive: true });
  document.addEventListener('pointerleave', () => dot.classList.remove('is-on'));
}

// The wordmark's dot leans toward the pointer, a few pixels at most, like an eye.
function look(eye: HTMLElement, pupil: HTMLElement, px: number, py: number) {
  const r = eye.getBoundingClientRect();
  const dx = px - (r.left + r.width / 2);
  const dy = py - (r.top + r.height / 2);
  const d = Math.hypot(dx, dy) || 1;
  const reach = Math.min(r.width * 0.28, d / 12);
  pupil.style.transform = `translate3d(${(dx / d) * reach}px, ${(dy / d) * reach}px, 0)`;
}
