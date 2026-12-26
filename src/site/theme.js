/* Light or dark. The site follows the visitor's device until they press the button in the header; then it keeps
   their choice on this device. data-theme on <html> is what the design tokens read. */

export const THEME_KEY = 'sb-theme';
/* The browser's own bar around the page: --color-surface of each theme. */
export const BAR = { light: '#ffffff', dark: '#0f1f36' };

/* Runs in <head>, before anything is drawn, so a dark page never flashes white. */
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem('${THEME_KEY}')}catch(e){}
if(t!=='light'&&t!=='dark')t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
document.documentElement.setAttribute('data-theme',t)})()`;

let memory = null; // the choice, when the browser refuses storage
const listeners = new Set();

function chosen() {
  try {
    const t = window.localStorage.getItem(THEME_KEY);
    return t === 'light' || t === 'dark' ? t : memory;
  } catch {
    return memory;
  }
}
const deviceDark = () => window.matchMedia('(prefers-color-scheme: dark)');

export const currentTheme = () => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

/* Put the right theme on the page. Also called after each page change, as Next writes the theme-color tags again. */
export function applyTheme() {
  const theme = chosen() || (deviceDark().matches ? 'dark' : 'light');
  if (document.documentElement.getAttribute('data-theme') !== theme) document.documentElement.setAttribute('data-theme', theme);
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', BAR[theme]));
  listeners.forEach((l) => l());
}

export function chooseTheme(theme) {
  memory = theme;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* private mode: the choice lasts as long as the page does */
  }
  applyTheme();
}

/* Follow the device, and a choice made in another tab. */
export function watchTheme() {
  const device = deviceDark();
  const onStorage = (e) => {
    if (e.key === THEME_KEY || e.key === null) applyTheme();
  };
  device.addEventListener?.('change', applyTheme);
  window.addEventListener('storage', onStorage);
  return () => {
    device.removeEventListener?.('change', applyTheme);
    window.removeEventListener('storage', onStorage);
  };
}

export function subscribeTheme(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
