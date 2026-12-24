export const marks = {
  ink: 'Lowercase',
  capital: 'Uppercase',
  stamp: 'Stamp',
  diamond: 'Diamond',
  period: 'Full stop',
  fold: 'Fold',
  weave: 'Weave',
  flower: 'Floret',
};
export type Mark = keyof typeof marks;
export const covers = {
  spread: 'Home · Weave',
  portfolio: 'Projects · Triptych',
  triptych: 'Home · Triptych',
  portrait: 'About · Portrait',
  journal: 'Journal',
  weave: 'Weave',
  stockholm: 'Stockholm',
  cameo: 'Cameo',
  monogram: 'Monogram',
};
export type Cover = keyof typeof covers;
export const identity = {
  mark: 'capital',
  home: 'triptych',
  projects: 'portfolio',
  about: 'portrait',
} as const;

export const coverAlt = {
  spread: 'Hugo Dettner Källander (夏雨果), AI engineer in Stockholm. Two blue strands weave across the page.',
  portfolio: 'Projects by Hugo Dettner Källander. Blue prints of cells, a medical cross between sound waves and a barcode, and an eclipse.',
  triptych: 'Hugo Dettner Källander (夏雨果), AI engineer in Stockholm. Three blue prints of cells, a medical cross between sound waves and a barcode, and an eclipse.',
  portrait: 'Hugo Dettner Källander (夏雨果), AI engineer in Stockholm, alongside his black and white portrait.',
  journal: 'Hugo Dettner Källander, AI engineer in Stockholm, with blue illustrations of layers, binders and a clock.',
  weave: 'Hugo Dettner Källander, AI engineer in Stockholm, above a white interlocking weave on blue.',
  cameo: 'Portrait of Hugo Dettner Källander, AI engineer in Stockholm, between two blue flowers.',
  monogram: 'Hugo Dettner Källander, AI engineer in Stockholm, with an oversized blue lowercase h.',
  stockholm: 'Hugo Dettner Källander, AI engineer in Stockholm, with an illustration of City Hall by the water.',
};

// Draw the letter as an outline so tabs need no web font.
const blue = '#2048db';
// Offset the blue impression by a single pixel at 16px. Keep the two
// stems and the serifs on the pixel grid at small browser-tab sizes.
const initial = '<path d="M4 4V2.5L12 2v12c1.6-2.2 3.5-3.3 6.4-3.3 4 0 5.6 2.35 5.6 6.45V24c0 1.6.4 2 2 2v2H16v-2c1.55 0 2-.4 2-2v-6.75c0-2.35-.8-3.45-2.5-3.45-2.25 0-3.5 2-3.5 5.2v5c0 1.6.45 2 2 2v2H4v-2c1.6 0 2-.4 2-2V6c0-1.6-.4-2-2-2Z"/>';
// Noto Serif Variable, weight 510, from the same font file as the journal headings.
const capital = '<path d="M2.71 28V26.47H3.39Q4.09 26.47 4.65 26.29Q5.22 26.11 5.55 25.62Q5.88 25.12 5.88 24.19V7.72Q5.88 6.79 5.53 6.31Q5.17 5.84 4.6 5.68Q4.02 5.53 3.33 5.53H2.71V4H12.94V5.53H12.35Q11.68 5.53 11.1 5.7Q10.53 5.87 10.2 6.35Q9.88 6.82 9.88 7.8V14.57H20.12V7.82Q20.12 6.83 19.79 6.35Q19.46 5.87 18.9 5.7Q18.33 5.53 17.61 5.53H17.06V4H27.29V5.53H26.61Q25.93 5.53 25.36 5.7Q24.78 5.87 24.45 6.35Q24.12 6.83 24.12 7.82V24.31Q24.12 25.2 24.46 25.67Q24.81 26.15 25.38 26.31Q25.94 26.47 26.61 26.47H27.29V28H17.06V26.47H17.62Q18.33 26.47 18.9 26.29Q19.46 26.11 19.79 25.61Q20.12 25.1 20.12 24.15V16.36H9.88V24.19Q9.88 25.12 10.2 25.62Q10.53 26.11 11.1 26.29Q11.68 26.47 12.35 26.47H12.94V28Z"/>';
const paper = '#fbfbfb';
const hanzi = '#edf1ff';
// A slightly broken impression of the same outline. Use the paper as the
// highlight so that the ink stays solid at the smallest tab sizes.
const printedH = `<rect width="32" height="32" rx="4" fill="${paper}"/>
<defs>
  <g id="H">${capital}</g>
  <filter id="ink" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="2.85" numOctaves="3" seed="7" result="noise"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale=".46" xChannelSelector="R" yChannelSelector="G" result="type"/>
    <feColorMatrix in="noise" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.45 0 0 0 -.785"/>
    <feComposite in2="type" operator="atop"/>
  </filter>
</defs>
<use href="#H" x="2" y="2" fill="${hanzi}"/><use href="#H" fill="#000" filter="url(#ink)"/>`;
const impression = (letter: string) => `<rect width="32" height="32" rx="4" fill="#edf1ff"/><g transform="translate(2 2)" fill="${blue}">${letter}</g><g fill="#0b0b0b">${letter}</g>`;
const h = '<path d="M5 4h8v10c1.7-2 3.5-3 6.3-3 4.1 0 6.2 2.4 6.2 7.1V25l2.5.7V28H18v-2.3l2.3-.7v-6.7c0-2.9-1-4-3-4-2.6 0-4.3 2-4.3 5.3V25l2.4.7V28H5v-2.3l2.7-.7V7L5 6.3Z"/>';
const drawings: Record<Mark, string> = {
  ink: impression(initial),
  capital: printedH,
  stamp: `<rect width="32" height="32" rx="6" fill="${blue}"/>${h}`,
  diamond: `<path fill="#101010" stroke="white" stroke-width=".55" d="M16 0 32 16 16 32 0 16Z"/><g transform="translate(6.6 5.6) scale(.565)">${h}</g>`,
  period: `<rect width="32" height="32" rx="5" fill="#edf1ff"/><g fill="#101010" transform="translate(-2 1.8) scale(.87)">${h}</g><circle cx="27.3" cy="23" r="3.1" fill="${blue}"/>`,
  fold: `<path fill="${blue}" d="M1 6 10 1v25l-9 5ZM22 6l9-5v25l-9 5Z"/><path fill="#7494ff" d="M10 13l12-7v13l-12 7Z"/>`,
  weave: `<rect width="32" height="32" rx="16" fill="${blue}"/><g transform="rotate(-32 16 16)" stroke="white" fill="none" stroke-width="3.3" stroke-linecap="round"><path d="M6 10c6 0 5 12 10 12s4-12 10-12"/><path stroke="${blue}" stroke-width="6.4" d="M6 22c6 0 5-12 10-12s4 12 10 12"/><path d="M6 22c6 0 5-12 10-12s4 12 10 12"/></g>`,
  flower: `<g fill="${blue}">${Array.from({length:8},(_,i)=>`<ellipse cx="16" cy="7.5" rx="3.35" ry="7.5" transform="rotate(${i*45} 16 16)"/>`).join('')}</g><circle cx="16" cy="16" r="4.3"/>`,
};

export function iconSvg(mark: Mark, touch = false) {
  const tile = mark === 'capital' ? paper : mark === 'stamp' || mark === 'weave' ? blue : ['period','ink'].includes(mark) ? '#edf1ff' : '#fff';
  const content = touch
    ? `<rect width="32" height="32" fill="${tile}"/><g transform="translate(4 4) scale(.75)">${drawings[mark]}</g>`
    : drawings[mark];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="white">${content}</svg>`;
}
