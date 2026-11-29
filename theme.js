// Light or dark: follows the device until the visitor picks one; the choice stays in this browser only.
(function () {
  var root = document.documentElement;
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  var stored = null;
  try { stored = localStorage.getItem('theme'); } catch (e) {}
  if (stored === 'light' || stored === 'dark') root.dataset.theme = stored;

  function current() { return root.dataset.theme || (media.matches ? 'dark' : 'light'); }

  function apply() {
    var dark = current() === 'dark';
    document.querySelectorAll('img[data-dark]').forEach(function (img) {
      if (!img.dataset.light) img.dataset.light = img.getAttribute('src');
      var want = dark ? img.dataset.dark : img.dataset.light;
      if (img.getAttribute('src') !== want) img.setAttribute('src', want);
    });
    var btn = document.querySelector('.theme-toggle');
    if (btn) btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }

  media.addEventListener('change', function () { if (!root.dataset.theme) apply(); });

  document.addEventListener('DOMContentLoaded', function () {
    apply();
    var btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    btn.hidden = false;
    btn.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
      apply();
    });
  });
})();
