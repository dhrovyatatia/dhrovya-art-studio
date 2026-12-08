/* Artist page: open the spread each time the page is shown */
(() => {
  const root = document.getElementById('v-artist'); if (!root) return;
  const show = () => { if (location.hash !== '#artist') { root.classList.remove('in'); return; } requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('in'))); };
  addEventListener('hashchange', show); show();
})();
