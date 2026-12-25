/**
 * The page's sections, in order. David AI is built but not on show: set this
 * to `true` to bring back both the section and its menu link.
 */
export const SHOW_DAVID_AI = false;

const ALL_SECTIONS = [
  { key: 'about', id: 'about-me' },
  { key: 'experience', id: 'experience' },
  { key: 'projects', id: 'projects' },
  { key: 'ai', id: 'david-ai' },
  { key: 'contact', id: 'contact' },
] as const;

export const NAV_ITEMS = ALL_SECTIONS.filter(
  (item) => item.key !== 'ai' || SHOW_DAVID_AI,
);
