// Toprise is on the App Store in Australia, the UK and the US only.
// Guess the visitor's country from the device's time zone, read here in the browser and never sent anywhere.
// That way the badge opens the right store even behind a VPN, and elsewhere we say it isn't available yet.
// If the time zone tells us nothing (UTC, or a browser that hides it), keep the plain link and let Apple decide.
(function () {
  var APP = 'toprise-decision-matrix/id6840506808';
  var US = /^(US\/|Pacific\/Honolulu$|America\/(New_York|Detroit|Chicago|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Menominee|Indianapolis|Fort_Wayne|Louisville|Indiana\/|Kentucky\/|North_Dakota\/))/;

  function country() {
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (!tz || /^(UTC|Etc\/|GMT)/.test(tz)) return null;
    if (/^Australia\//.test(tz)) return 'au';
    if (/^Europe\/(London|Belfast)$|^GB/.test(tz)) return 'gb';
    if (US.test(tz)) return 'us';
    return 'elsewhere';
  }

  document.addEventListener('DOMContentLoaded', function () {
    var c = country();
    if (!c) return;
    var shown = false;
    document.querySelectorAll('.get-app').forEach(function (p) {
      var link = p.querySelector('.store-badge');
      var note = p.nextElementSibling;
      if (c === 'elsewhere') {
        p.hidden = true;
        if (note && note.classList.contains('not-in-store')) note.hidden = false;
        shown = true;
      } else if (link) {
        link.href = 'https://apps.apple.com/' + c + '/app/' + APP;
      }
    });
    // Count how often the note appears, in Umami (no cookies). The time zone itself is not sent.
    if (shown) {
      var track = function () { if (window.umami) window.umami.track('Not available note shown'); };
      if (window.umami) track(); else window.addEventListener('load', track);
    }
  });
})();
