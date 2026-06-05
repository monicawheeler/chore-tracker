const iconModules = import.meta.glob('../assets/images/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});

const CHORE_ICON_URLS = Object.fromEntries(
  Object.entries(iconModules).map(([path, url]) => {
    const name = path.match(/\/([^/]+)\.svg$/)?.[1];
    return [name, url];
  })
);

const ICON_ALIASES = {
  bed: 'ottoman',
  default: 'tidy',
};

const DEFAULT_ICON = CHORE_ICON_URLS.tidy ?? Object.values(CHORE_ICON_URLS)[0];

export function getChoreIconUrl(iconKeyword) {
  const key = (iconKeyword || 'default').toLowerCase();
  const resolved = ICON_ALIASES[key] ?? key;
  return CHORE_ICON_URLS[resolved] ?? DEFAULT_ICON;
}
