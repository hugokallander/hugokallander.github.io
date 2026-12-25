// Speculation is optional. Actual navigation and project selection are always
// native links or immediate state changes, even when a request fails.
function canPrepare() {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  return navigator.onLine && !document.hidden && !connection?.saveData && !connection?.effectiveType?.endsWith('2g');
}

// Hold just the most likely next image, including while its decode is pending.
let nextPrint: HTMLImageElement | undefined;
export function preparePrint(row: HTMLElement) {
  if (!canPrepare() || !row.dataset.project || !row.getClientRects().length) return;
  if (row.querySelector('[data-embedded]')) return;
  const src = `/prints/${row.dataset.project}.svg`;
  if (nextPrint?.getAttribute('src') === src) return;
  const image = new Image();
  nextPrint = image;
  image.fetchPriority = 'low';
  image.src = src;
  image.decode().then(() => {
    if (image === nextPrint && row.tagName === 'LI') row.setAttribute('data-prepared','');
  }).catch(() => {
    if (image === nextPrint) nextPrint = undefined;
  });
}

export function prepareOnIntent() {
  const pages = new Set<string>();
  const selector = 'a[href="/projects/"],a[href="/about/"],a[href="/"],li[data-project],label[data-project]';
  let hover: ReturnType<typeof setTimeout>;
  function prepare(target: HTMLElement) {
    if (!canPrepare()) return;
    if (!(target instanceof HTMLAnchorElement)) {
      if (!target.querySelector('[aria-expanded="true"],:checked')) preparePrint(target);
      return;
    }
    if (pages.has(target.href)) return;
    pages.add(target.href);
    const hint = document.createElement('link');
    if (hint.relList.supports('prefetch')) {
      hint.rel = 'prefetch';
      hint.href = target.href;
      document.head.append(hint);
    } else {
      // Only local, static journal pages are eligible.
      void fetch(target.href, { priority:'low' }).catch(() => pages.delete(target.href));
    }
  }
  for (const target of document.querySelectorAll<HTMLElement>(selector)) {
    target.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') hover = setTimeout(() => prepare(target), 80);
    });
    target.addEventListener('pointerleave', () => clearTimeout(hover));
    target.addEventListener('focusin', () => prepare(target));
    target.addEventListener('pointerdown', () => prepare(target), { passive:true });
  }
}
