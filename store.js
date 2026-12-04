// Toprise is on the App Store in Australia, Canada, the UK and the US only (STORES below).
// Guess the visitor's country from the device's time zone, read here in the browser and never sent anywhere.
// That way the badge opens the right store even behind a VPN, and elsewhere we say it isn't available yet.
// If the time zone tells us nothing (UTC, or a browser that hides it), keep the plain link and let Apple decide.
// On pages made for one country (<html data-region>), the same guess offers that visitor their own country's page.
// It never redirects: the visitor chooses, and can dismiss the offer for good.
(function () {
  var APP = 'toprise-decision-matrix/id6840506808';
  var STORES = ['au', 'ca', 'gb', 'us'];
  var NAMES = { au: 'Australia', gb: 'the UK', us: 'the US', ca: 'Canada' };
  var LANGS = { au: 'en-AU', gb: 'en-GB', us: 'en-US', ca: 'en-CA' };
  var US = /^(US\/|Pacific\/Honolulu$|America\/(New_York|Detroit|Chicago|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Menominee|Indianapolis|Fort_Wayne|Louisville|Indiana\/|Kentucky\/|North_Dakota\/))/;
  var CA = /^(Canada\/|America\/(Toronto|Montreal|Vancouver|Edmonton|Calgary|Winnipeg|Regina|Swift_Current|Halifax|Glace_Bay|Moncton|Goose_Bay|St_Johns|Whitehorse|Dawson|Dawson_Creek|Fort_Nelson|Creston|Yellowknife|Inuvik|Cambridge_Bay|Rankin_Inlet|Resolute|Iqaluit|Pangnirtung|Atikokan|Coral_Harbour|Thunder_Bay|Nipigon|Rainy_River|Blanc-Sablon)$)/;
  var DISMISSED = 'region-offer-dismissed';

  function country() {
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (!tz || /^(UTC|Etc\/|GMT)/.test(tz)) return null;
    if (/^Australia\//.test(tz)) return 'au';
    if (/^Europe\/(London|Belfast)$|^GB/.test(tz)) return 'gb';
    if (US.test(tz)) return 'us';
    if (CA.test(tz)) return 'ca';
    return 'elsewhere';
  }

  function track(name) {
    var send = function () { if (window.umami) window.umami.track(name); };
    if (window.umami) send(); else window.addEventListener('load', send);
  }

  function badges(c) {
    var inStore = STORES.indexOf(c) !== -1;
    var shown = false;
    document.querySelectorAll('.get-app').forEach(function (p) {
      var link = p.querySelector('.store-badge');
      var note = p.nextElementSibling;
      if (!inStore) {
        p.hidden = true;
        if (note && note.classList.contains('not-in-store')) note.hidden = false;
        shown = true;
      } else if (link) {
        link.href = 'https://apps.apple.com/' + c + '/app/' + APP;
      }
    });
    // Count how often the note appears, in Umami (no cookies). The time zone itself is not sent.
    if (shown) track('Not available note shown');
  }

  function offerOwnPage(c) {
    var here = document.documentElement.dataset.region;
    if (!here || !LANGS[c] || c === here) return;
    try { if (localStorage.getItem(DISMISSED)) return; } catch (e) {}
    var alt = document.querySelector('link[rel="alternate"][hreflang="' + LANGS[c] + '"]');
    var main = document.querySelector('main');
    if (!alt || !main) return;

    var bar = document.createElement('p');
    bar.className = 'region-offer';
    var text = document.createElement('span');
    text.textContent = 'Looks like you’re in ' + NAMES[c] + '. ';
    var link = document.createElement('a');
    link.href = new URL(alt.href).pathname;
    link.textContent = 'See the checklist for ' + NAMES[c];
    link.setAttribute('data-umami-event', 'Region offer followed');
    text.appendChild(link);
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'region-offer-close';
    close.setAttribute('aria-label', 'Dismiss');
    close.textContent = '×';
    close.addEventListener('click', function () {
      try { localStorage.setItem(DISMISSED, '1'); } catch (e) {}
      bar.remove();
    });
    bar.appendChild(text);
    bar.appendChild(close);
    main.insertBefore(bar, main.firstChild);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var c = country();
    if (!c) return;
    badges(c);
    offerOwnPage(c);
  });
})();
