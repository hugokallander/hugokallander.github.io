import { outline, roughOutline } from './edgePaths';

const svg = 'http://www.w3.org/2000/svg';

// Draw along the actual edge after wrapping, font changes or a column switch.
export function previewCards() {
  const feed = document.querySelector<HTMLElement>('.writing-feed');
  if (!feed) return;
  const cards = feed.querySelectorAll<HTMLElement>('.post-preview');
  let corner = 'square', border = 'none';
  const geometry = new WeakMap<HTMLElement, string>();

  function update(card: HTMLElement) {
    const { width, height } = card.getBoundingClientRect();
    const key = [width, height, corner, border].join(':');
    if (geometry.get(card) === key) return;
    geometry.set(card, key);
    card.querySelector('.card-outline')?.remove();
    card.style.removeProperty('clip-path');
    if (border === 'none' && corner === 'square') return;

    const torn = corner === 'torn';
    const radius = corner === 'wide' ? 28 : corner === 'cut' ? 16 : 10;
    const edge = (inset: number) => {
      const path = outline(width, height, torn ? 'square' : corner, radius, inset + (torn ? 3 : 0));
      return torn || border === 'rough' ? roughOutline(path, torn) : path;
    };
    if (corner !== 'square') card.style.clipPath = 'path("' + edge(0) + '")';
    const layer = document.createElementNS(svg, 'svg');
    layer.classList.add('card-outline');
    layer.setAttribute('aria-hidden', 'true');
    const insets = border === 'double' ? [1.5, 5] : [border === 'inset' ? 8 : 1.5];
    for (const inset of insets) {
      const stroke = document.createElementNS(svg, 'path');
      stroke.setAttribute('d', edge(inset));
      layer.append(stroke);
    }
    card.append(layer);
  }

  const observer = new ResizeObserver(entries => {
    for (const entry of entries) update(entry.target as HTMLElement);
  });
  cards.forEach(card => observer.observe(card));
  return (values: Record<string, string>) => {
    feed.style.setProperty('--title-scale', String(+values.titleScale / 100));
    feed.style.setProperty('--fade', String(+values.fadeStrength / 100));
    corner = values.cardCorner;
    border = values.cardBorder;
    cards.forEach(update);
  };
}
