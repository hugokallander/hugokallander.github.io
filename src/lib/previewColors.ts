// The same mix applies to every hue in a section. Always start with the original
// swatch so dragging back to zero restores it without rounding drift.
function mix(hex: string, amount: number) {
  const target = amount < 0 ? 0 : 255;
  const channels = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(channel + ((target - channel) * Math.abs(amount)) / 100);
  });
  const [r, g, b] = channels.map((channel) => {
    const v = channel / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return {
    color: amount === 0 ? hex : `rgb(${channels.join(' ')})`,
    light: 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18,
  };
}

const portraits: Record<string, string> = {
  charcoal: '#393731',
  pine: '#244735',
  oxide: '#922c23',
  midnight: '#18394b',
};

export function previewColors() {
  const root = document.documentElement;
  const portrait = document.querySelector<HTMLElement>('.about-portrait-wrap');
  const nav = getComputedStyle(root).getPropertyValue('--nav-tint').trim();
  const entries = [root, ...document.querySelectorAll<HTMLElement>('.post-preview')]
    .map((element) => {
      const key =
        element === root ? '--frieze-color' : element.matches('.project-entry') ? '--project-ink' : '--tint';
      return { element, key, base: element.style.getPropertyValue(key).trim() };
    })
    .filter(({ base }) => /^#[0-9a-f]{6}$/i.test(base));
  const navBase = root.style.getPropertyValue('--frieze-color').trim() || nav;

  return (amount: number, portraitStyle = 'charcoal') => {
    for (const { element, key, base } of entries) {
      const { color, light } = mix(base, amount);
      element.style.setProperty(key, color);
      // Reverse fine marks on pale fills. Small accents on paper stay legible.
      element.style.setProperty('--detail-ink', light ? '#151515' : '');
      element.style.setProperty('--accent-ink', light ? base : '');
    }
    const { color, light } = mix(navBase, amount);
    root.style.setProperty('--nav-tint', color);
    root.style.setProperty('--nav-detail', light ? '#151515' : '');
    root.style.setProperty('--nav-accent', light ? navBase : '');
    if (portrait) {
      const base = portraits[portraitStyle] ?? portraits.charcoal;
      portrait.style.setProperty('--portrait', mix(base, amount).color);
    }
  };
}
