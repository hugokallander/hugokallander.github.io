export const defaultPhoto = '13b-Transparent.png';

export const options = {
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
