// Resolve the palette before paint on both ends of the reading journey.
(() => {
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  let choice;
  try { choice = localStorage.getItem('theme'); } catch { /* Storage is optional. */ }

  function render() {
    const theme = choice === 'dark' || choice === 'light'
      ? choice : preference.matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.querySelector('#theme-toggle')?.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  render();
  preference.addEventListener('change', render);
  window.addEventListener('pageshow', () => {
    try { choice = localStorage.getItem('theme'); } catch { /* Keep the session choice. */ }
    render();
  });
  document.addEventListener('DOMContentLoaded', () => {
    render();
    document.getElementById('theme-toggle').addEventListener('click', () => {
      choice = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', choice); } catch { /* Apply for this page. */ }
      render();
    });
  });
})();
