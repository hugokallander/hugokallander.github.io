// The visitor layout and the comparison controls start from the same choices.
export const journalDefaults = {
  serif: 'charter',
  archive: 'mosaic',
  mosaic: 'focus',
  focus: 'index-plain',
  hoverlinks: 'underline',
  wording: 'technical',
  divider: '',
  cue: '',
} as const;

export const journalImages = {
  images: 'relief',
  dots: 'magazine',
  'portrait-photo': 'selfie',
  agents24: 'phases', // Used when switching to the flat alternatives.
} as const;
