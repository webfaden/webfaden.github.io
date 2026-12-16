const root = document.documentElement;
const toggle = document.querySelector('#theme');
const preference = matchMedia('(prefers-color-scheme: dark)');
function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#171716' : '#faf9f6';
  toggle.setAttribute('aria-pressed', String(dark));
}
let customTheme;
try { customTheme = localStorage.getItem('theme'); } catch {}
setTheme(customTheme ? customTheme === 'dark' : preference.matches);
preference.addEventListener('change', () => {
  if (!customTheme) setTheme(preference.matches);
});
toggle.addEventListener('click', () => {
  setTheme(root.dataset.theme !== 'dark');
  customTheme = root.dataset.theme;
  try { localStorage.setItem('theme', customTheme); } catch {}
});
toggle.hidden = false;
