// Light/dark toggle. The initial theme is set inline in <head> before first paint.
const root = document.documentElement;
document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) =>
  btn.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }),
);
