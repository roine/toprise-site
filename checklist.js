// The "Add to Toprise" link: the page's full list (JSON in #toprise-list) packed after the #, which browsers
// never send to a server. Packing matches the app's reader (tickd repo, src/webList.ts): base64url of the
// UTF-8 JSON, no padding.
function topriseLink(list) {
  var bytes = new TextEncoder().encode(JSON.stringify(list));
  var binary = '';
  for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return 'https://add.toprise.app/#' + btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

(function () {
  var data = document.querySelector('#toprise-list');
  var button = document.querySelector('[data-add-to-toprise]');
  if (!data || !button) return;
  try { button.href = topriseLink(JSON.parse(data.textContent)); } catch (e) {}
})();

// Tickable checklists: counts per section and overall, ticks saved in this browser only (localStorage), never sent anywhere.
(function () {
  var form = document.querySelector('form.checklist');
  if (!form) return;
  var key = 'checklist:' + (form.dataset.key || location.pathname);
  var boxes = Array.prototype.slice.call(form.querySelectorAll('input[type="checkbox"]'));
  var done = form.querySelector('[data-done]');

  function load() {
    try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; }
  }
  function save() {
    var ticked = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.name; });
    try {
      if (ticked.length) localStorage.setItem(key, JSON.stringify(ticked));
      else localStorage.removeItem(key);
    } catch (e) {}
  }
  function count() {
    var total = 0;
    form.querySelectorAll('.checklist-section').forEach(function (section) {
      var own = section.querySelectorAll('input[type="checkbox"]');
      var n = section.querySelectorAll('input[type="checkbox"]:checked').length;
      total += n;
      var badge = section.querySelector('.section-count');
      if (badge) {
        badge.textContent = n + '/' + own.length;
        badge.classList.toggle('complete', n === own.length);
      }
    });
    if (done) done.textContent = total;
  }

  var saved = load();
  boxes.forEach(function (b) { b.checked = saved.indexOf(b.name) !== -1; });
  form.addEventListener('change', function () { save(); count(); });
  form.addEventListener('reset', function () {
    // The form clears the boxes after this event, so update once it has.
    setTimeout(function () { save(); count(); }, 0);
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  count();
})();
