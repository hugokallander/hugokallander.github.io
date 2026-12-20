export const defaultPhoto = '13b-Transparent.png';

const hoverStyles = {
  ink: 'Frieze ink',
  wash: 'Ink wash',
  print: 'Reverse print',
  rays: 'Pen strokes',
} as const;

export const options = {
  tabEdge: ['Selected tab', { subtle: 'Light ink', straight: 'Straight', rough: 'Original' }],
  postFont: ['Title font', {
    geist: 'Geist', fraunces: 'Fraunces', literata: 'Literata', bricolage: 'Bricolage Grotesque',
    oswald: 'Oswald', caveat: 'Caveat', varela: 'Varela Round',
  }],
  postFade: ['Cover fade', {
    none: 'None', shade: 'Ink gradient', halo: 'Vignette', paper: 'Paper wash',
    ghost: 'Faded artwork', mist: 'Soft edge',
  }],
  cardBorder: ['Card border', {
    none: 'None', line: 'Fine ink', double: 'Double rule', inset: 'Inset keyline', rough: 'Hand-drawn',
  }],
  cardCorner: ['Card corners', {
    square: 'Square', round: 'Soft round', wide: 'Wide round', cut: 'Clipped', scoop: 'Scooped', torn: 'Torn paper',
  }],
  inlineLinks: ['In-text links', {
    inherit: 'Match navigation', wash: 'Ink wash', print: 'Reverse ink', dots: 'Dotted', bracket: 'Brackets', pen: 'Pencil line',
  }],
  cutout: ['Silhouette', {
    none: 'None', ink: 'Ink trace', gap: 'Paper margin', double: 'Double line',
    shadow: 'Offset print', stipple: 'Stippled halo',
  }],
  postColumns: ['Columns', { one: 'One', two: 'Two' }],
  postStyle: ['Post style', { classic: 'Plain ink', band: 'Title in frieze', cover: 'Illustrated cover' }],
  postCue: ['Post hover', {
    arrow: 'Broad nib', hover: 'Nib on hover', ...hoverStyles, margin: 'Margin arrow', read: 'Read on',
    fold: 'Folded corner', plain: 'Plain',
  }],
  postFrame: ['Post frame', {
    off: 'None', tint: 'Joined', animated: 'Joined · animated',
  }],
  projectCue: ['Project hover', {
    plain: 'Icon only', grow: 'Enlarge title', hover: 'Reveal arrow', ink: 'Tint title',
    darken: 'Black band & frame', reveal: 'Color band & frame',
    wash: hoverStyles.wash, print: hoverStyles.print, rays: hoverStyles.rays,
  }],
  contact: ['Contact', { sentence: 'Original sentence', note: 'Handwritten note', compact: 'Links below bio', header: 'Header only' }],
  links: [
    'Links',
    {
      animated: 'Frieze ink · animated',
      instant: 'Frieze ink · instant',
      underline: 'Underline',
      pale: 'Pale fill',
      black: 'Black ink',
    },
  ],
  dates: ['Feed dates', { off: 'Hidden', full: 'Full month' }],
  photoCorners: ['Corners', {
    square: 'Square', round: 'Rounded', cut: 'Clipped', scoop: 'Scooped', arch: 'Arch', oval: 'Oval',
  }],
  photoEdge: ['Edge', {
    clean: 'Clean', ink: 'Ink outline', double: 'Double rule', torn: 'Torn paper',
    stamp: 'Postage stamp', fade: 'Stipple fade',
    deckle: 'Deckled paper', rip: 'Ragged tear', fleck: 'Dry ink',
    screen: 'Halftone fade', dust: 'Scattered ink', brush: 'Dry brush',
  }],
  dotStyle: ['Dot style', {
    none: 'Original photo', matrix: 'Dot matrix', halftone: 'Newsprint',
    square: 'Square dots', stipple: 'Stipple', bayer: 'Ordered dither', diffuse: 'Error diffusion',
  }],
  grayscale: ['Grayscale', { off: 'Off', on: 'On' }],
  photoGrain: ['Film grain', { off: 'Off', on: 'On' }],
  portrait: [
    'Portrait',
    {
      charcoal: 'Charcoal',
      pine: 'Pine band',
      oxide: 'Oxide circle',
      midnight: 'Midnight arch',
      plain: 'Paper',
    },
  ],
  frame: ['Frame', { joined: 'Joined', inset: 'Inset', hover: 'On hover', band: 'Band only' }],
  copy: ['Descriptions', { short: 'Short', full: 'Original' }],
  motion: ['Motion', { on: 'Hover or focus', off: 'Still' }],
  safecolab: ['Safe Colab', { single: 'F1 · Single rim', double: 'F · Double rim' }],
  pantheon: ['PantheonOS', { colonnade: 'A · Colonnade', oculus: 'B · Oculus', arcade: 'C · Arcade' }],
  weaviate: ['Weaviate', { nearest: 'A · Neighbors', radius: 'B · Radius' }],
  ptex: ['Ptex', { during: 'B1 · During turn', early: 'B2 · Before turn' }],
  hypha: ['Hypha', { three: '3 loops', four: '4 loops' }],
} as const;

export const ranges = [
  { group: 'Writing', name: 'titleScale', label: 'Title size', min: 75, max: 145, value: 100, step: 5 },
  { group: 'Writing', name: 'fadeStrength', label: 'Fade strength', min: 0, max: 100, value: 55, step: 1 },
  { group: 'About', name: 'outlineWidth', label: 'Outline weight', min: 0.5, max: 4, value: 1.5, step: 0.25 },
  { group: 'Site', name: 'grain', label: 'Grain opacity', min: 0, max: 100, value: 83, step: 1 },
  { group: 'Site', name: 'density', label: 'Grain density', min: 0, max: 200, value: 100, step: 5 },
  { group: 'About', name: 'cornerSize', label: 'Corner size', min: 2, max: 48, value: 18, step: 1 },
  { group: 'About', name: 'dotSize', label: 'Dot spacing', min: 1, max: 6, value: 2, step: 0.25 },
  { group: 'About', name: 'grainStrength', label: 'Film grain strength', min: 0, max: 100, value: 45, step: 1 },
  ...['Writing', 'Projects', 'About'].map((group) => ({
    group,
    name: group.toLowerCase() + 'Intensity',
    label: 'Color intensity',
    min: -80,
    max: 80,
    value: 0,
    step: 1,
  })),
  { group: 'Projects', name: 'height', label: 'Row spacing', min: 10, max: 22, value: 16, step: 1 },
  { group: 'Projects', name: 'offset', label: 'Bottom row', min: -16, max: 16, value: -8, step: 1 },
  { group: 'Projects', name: 'duration', label: 'Duration', min: 800, max: 3000, value: 1500, step: 100 },
];
