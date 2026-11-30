// Reading layout behaviour shared by the essays (progress bar, dark mode, text size, contents).
// Copied from Life When You Win, which keeps its own inline copy next to the narration player.
(() => {
  // Progress bar
  const bar = document.getElementById('progress-bar');
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total = document.body.scrollHeight - window.innerHeight;
    if (total > 0) bar.style.width = (scrolled / total * 100) + '%';
  }, { passive: true });

  // Dark mode toggle
  const toggle = document.getElementById('theme-toggle');
  const darkPreference = window.matchMedia('(prefers-color-scheme: dark)');
  function isDark() {
    const theme = document.documentElement.dataset.theme;
    return theme ? theme === 'dark' : darkPreference.matches;
  }
  function showTheme() {
    toggle.setAttribute('aria-pressed', String(isDark()));
  }
  toggle.addEventListener('click', () => {
    const theme = isDark() ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
    showTheme();
  });
  darkPreference.addEventListener('change', showTheme);
  showTheme();
})();
(() => {
  const sizes = window.innerWidth <= 640 ? [15, 17, 19, 22] : [16, 19, 22, 25];
  const storageKey = 'essay-font-size';
  const container = document.querySelector('.container');
  const smaller = document.getElementById('font-decrease');
  const larger = document.getElementById('font-increase');
  const meter = document.querySelector('.text-size-value');
  const storedIndex = sizes.indexOf(Number(localStorage.getItem(storageKey)));
  let index = storedIndex >= 0 ? storedIndex : 1;

  function renderSize() {
    container.style.setProperty('--essay-font-size', sizes[index] + 'px');
    meter.textContent = Math.round(100 * sizes[index] / sizes[1]) + '%';
    smaller.disabled = index === 0;
    larger.disabled = index === sizes.length - 1;
  }

  function stepSize(delta) {
    index = Math.max(0, Math.min(index + delta, sizes.length - 1));
    localStorage.setItem(storageKey, sizes[index]);
    renderSize();
  }
  smaller.addEventListener('click', () => stepSize(-1));
  larger.addEventListener('click', () => stepSize(1));
  renderSize();
})();

(() => {
  const toc = document.querySelector('.toc');
  const details = toc.querySelector('details');
  const list = toc.querySelector('ol');
  const header = document.querySelector('header');
  const headings = [...document.querySelectorAll('article h2[id]')];
  const wide = window.matchMedia('(min-width: 1180px)');
  let active = null;

  // A page can list its own contents (shorter labels); otherwise build the list from the section headings.
  const preset = [...list.querySelectorAll('a[href^="#"]')];
  if (preset.length) {
    headings.length = 0;
    preset.forEach(link => { const target = document.getElementById(link.hash.slice(1)); if (target) headings.push(target); });
  }
  const links = preset.length ? preset.filter(link => document.getElementById(link.hash.slice(1))) : headings.map(heading => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + heading.id;
    link.textContent = heading.textContent;
    if (heading.id === 'notes') item.className = 'toc-reference';
    item.append(link);
    list.append(item);
    return link;
  });
  if (links.length === 0) return;

  function update() {
    toc.classList.toggle('is-reading', header.getBoundingClientRect().bottom < 0);
    const readingLine = Math.min(180, innerHeight * 0.3);
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const index = atEnd ? headings.length - 1 :
      headings.findLastIndex(heading => heading.getBoundingClientRect().top <= readingLine);
    const current = links[index];
    if (current === active) return;

    active?.removeAttribute('aria-current');
    active = current;
    if (!active) return;
    active.setAttribute('aria-current', 'location');

    if (wide.matches) {
      const bounds = list.getBoundingClientRect();
      const row = active.getBoundingClientRect();
      if (row.top < bounds.top) list.scrollTop += row.top - bounds.top - 4;
      if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom + 4;
    }
  }

  function syncLayout() {
    details.open = wide.matches;
    update();
  }

  list.addEventListener('click', event => {
    if (!wide.matches && event.target.closest('a')) details.open = false;
  });
  wide.addEventListener('change', syncLayout);
  window.addEventListener('scroll', update, {passive: true});
  window.addEventListener('resize', update);
  toc.hidden = false;
  syncLayout();
})();
