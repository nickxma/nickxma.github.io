// Apply the saved palette before paint across pages and project sites.
(() => {
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  let choice;
  try { choice = localStorage.getItem('theme'); } catch { /* Storage is optional. */ }

  function render() {
    const theme = choice === 'dark' || choice === 'light'
      ? choice : preference.matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    const chromeColor = getComputedStyle(document.documentElement).getPropertyValue('--poa-bg').trim();
    if (chromeColor) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', chromeColor);
    document.querySelector('#theme-toggle')?.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  render();
  preference.addEventListener('change', render);
  window.addEventListener('storage', event => {
    if (event.key === 'theme' || event.key === null) {
      choice = event.newValue;
      render();
    }
  });
  window.addEventListener('pageshow', () => {
    try { choice = localStorage.getItem('theme'); } catch { /* Keep the session choice. */ }
    render();
  });
  document.addEventListener('DOMContentLoaded', () => {
    render();
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      choice = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', choice); } catch { /* Apply for this page. */ }
      render();
    });
  });
})();
