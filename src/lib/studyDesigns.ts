export const originalDesigns = {
  graphic: 'Graphic',
  'graphic-rounded': 'Graphic Rounded',
  calm: 'Calm',
  'calm-color': 'Calm + Color',
  ink: 'Ink',
  folio: 'Folio',
  night: 'Night',
  current: 'Current',
  editorial: 'Editorial',
  playful: 'Playful',
};

export const frontDesigns = {
  gallery: 'Gallery',
  index: 'Index',
  journal: 'Journal',
  'journal-blue': 'Journal Blue',
  'journal-bare': 'No nav',
  'journal-corner': 'Corner',
  'journal-corner-work': 'Experience',
  'journal-corner-projects': 'Projects',
  offset: 'Offset',
  studio: 'Studio',
  letter: 'Letter',
};

export const newDesigns = { newsroom: 'Newsroom', ...frontDesigns };
export const studyDesigns = { ...newDesigns, ...originalDesigns };
