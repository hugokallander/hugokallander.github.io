import '../styles/focusAccordion.css';

export function setupFocusAccordion() {
  const index = document.querySelector<HTMLElement>('.f-project-index');
  if (!index) return;
  const front = index.closest<HTMLElement>('.front')!;
  const entries = index.parentElement!.querySelectorAll<HTMLElement>('.f-entries .f-item');
  entries.forEach((card, i) => card.style.setProperty('--row', String(i)));
  const narrow = matchMedia('(max-width:740px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let previous = [...entries].find(card => card.hasAttribute('data-selected'));

  index.addEventListener('change', event => {
    const active = [...entries].find(card => card.hasAttribute('data-selected'))!;
    const closing = previous;
    previous = active;
    const root = document.documentElement;
    if (!narrow.matches || root.dataset.mosaic !== 'focus' || root.dataset.focus !== 'accordion') return;

    cancelAnimationFrame(frame);
    const label = index.querySelector<HTMLElement>('label:has(:checked)')!;
    const duration = reduced.matches || !event.isTrusted ? 0 : 360;
    for (const card of [active, closing]) {
      if (!card || card === closing && closing === active) continue;
      const opening = card === active;
      const animation = card.getAnimations()[0];
      const from = animation ? card.offsetHeight : opening ? 0 : card.scrollHeight;
      animation?.cancel();
      const to = opening ? card.scrollHeight : 0;
      if (duration) card.animate([
        {height:from+'px',visibility:'visible'},
        {height:to+'px',visibility:'visible'},
      ], {duration, easing:'cubic-bezier(.22,.75,.22,1)'});
    }
    if (!event.isTrusted) return;

    // Follow the moving heading while the story above it closes. Only
    // reserve enough space to bring the last few headings to the top.
    const top = label.getBoundingClientRect().top;
    const start = performance.now();
    function align(now:number) {
      const progress = duration ? Math.min(1, Math.max(0, (now-start)/duration)) : 1;
      const y = label.getBoundingClientRect().top;
      front.style.setProperty('--reading-space', (y - front.getBoundingClientRect().top + innerHeight)+'px');
      window.scrollBy({top:y - top*(1-progress)**3, behavior:'instant'});
      if (progress < 1) frame = requestAnimationFrame(align);
    }
    frame = requestAnimationFrame(align);
  });
}
