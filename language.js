document.addEventListener('DOMContentLoaded', () => {
  const switcher = document.querySelector('.language-switch');
  if (!switcher) return;

  const allowed = new Set([
    '#download',
    '#download-mac',
    '#download-win',
    '#features',
    '#agent',
    '#workflow',
    '#compare',
    '#faq'
  ]);

  const syncHash = () => {
    switcher.hash = allowed.has(location.hash) ? location.hash : '';
  };
  syncHash();
  window.addEventListener('hashchange', syncHash);
});
