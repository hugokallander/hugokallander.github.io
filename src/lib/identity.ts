export const marks = {
  stamp: 'Stamp',
  diamond: 'Diamond',
  period: 'Full stop',
  fold: 'Fold',
  weave: 'Weave',
  flower: 'Floret',
};
export type Mark = keyof typeof marks;
export const covers = {
  portrait: 'Portrait',
  journal: 'Journal',
  weave: 'Weave',
  stockholm: 'Stockholm',
  cameo: 'Cameo',
  monogram: 'Monogram',
};
export type Cover = keyof typeof covers;
export const identity = {
  mark: 'stamp',
  home: 'monogram',
  projects: 'journal',
  about: 'portrait',
} as const;

export const coverAlt = {
  portrait: 'Hugo Dettner Källander, AI engineer in Stockholm, alongside his black and white portrait.',
  journal: 'Hugo Dettner Källander’s projects, illustrated with blue layers, binders and a clock.',
  weave: 'Hugo Dettner Källander, AI engineer in Stockholm, above a white interlocking weave on blue.',
  cameo: 'Portrait of Hugo Dettner Källander, AI engineer in Stockholm, between two blue flowers.',
  monogram: 'Hugo Dettner Källander, AI engineer in Stockholm, with an oversized blue lowercase h.',
  stockholm: 'Hugo Dettner Källander, AI engineer in Stockholm, with an illustration of City Hall by the water.',
};

// Draw the letter as an outline so tabs need no web font.
const blue = '#2048db';
const h = '<path d="M5 4h8v10c1.7-2 3.5-3 6.3-3 4.1 0 6.2 2.4 6.2 7.1V25l2.5.7V28H18v-2.3l2.3-.7v-6.7c0-2.9-1-4-3-4-2.6 0-4.3 2-4.3 5.3V25l2.4.7V28H5v-2.3l2.7-.7V7L5 6.3Z"/>';
const drawings: Record<Mark, string> = {
  stamp: `<rect width="32" height="32" rx="6" fill="${blue}"/>${h}`,
  diamond: `<path fill="#101010" stroke="white" stroke-width=".55" d="M16 0 32 16 16 32 0 16Z"/><g transform="translate(6.6 5.6) scale(.565)">${h}</g>`,
  period: `<rect width="32" height="32" rx="5" fill="#edf1ff"/><g fill="#101010" transform="translate(-2 1.8) scale(.87)">${h}</g><circle cx="27.3" cy="23" r="3.1" fill="${blue}"/>`,
  fold: `<path fill="${blue}" d="M1 6 10 1v25l-9 5ZM22 6l9-5v25l-9 5Z"/><path fill="#7494ff" d="M10 13l12-7v13l-12 7Z"/>`,
  weave: `<rect width="32" height="32" rx="16" fill="${blue}"/><g transform="rotate(-32 16 16)" stroke="white" fill="none" stroke-width="3.3" stroke-linecap="round"><path d="M6 10c6 0 5 12 10 12s4-12 10-12"/><path stroke="${blue}" stroke-width="6.4" d="M6 22c6 0 5-12 10-12s4 12 10 12"/><path d="M6 22c6 0 5-12 10-12s4 12 10 12"/></g>`,
  flower: `<g fill="${blue}">${Array.from({length:8},(_,i)=>`<ellipse cx="16" cy="7.5" rx="3.35" ry="7.5" transform="rotate(${i*45} 16 16)"/>`).join('')}</g><circle cx="16" cy="16" r="4.3"/>`,
};

export function iconSvg(mark: Mark, touch = false) {
  const tile = mark === 'stamp' || mark === 'weave' ? blue : mark === 'period' ? '#edf1ff' : '#fff';
  const content = touch
    ? `<rect width="32" height="32" fill="${tile}"/><g transform="translate(4 4) scale(.75)">${drawings[mark]}</g>`
    : drawings[mark];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="white">${content}</svg>`;
}
