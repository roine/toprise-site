// The film-night example from the app's introduction, playable on the page. Nothing is stored.
(function () {
  var root = document.getElementById('demo');
  if (!root) return;

  var CRITERIA = [
    { id: 'story', name: 'Gripping story', points: 5, must: false },
    { id: 'music', name: 'Memorable music', points: 4, must: false },
    { id: 'everyone', name: 'Suits everyone', points: 3, must: true }
  ];
  var OPTIONS = [
    { id: 'shawshank', name: 'The Shawshank Redemption', states: { story: 'yes', music: 'no', everyone: 'yes' } },
    { id: 'godfather', name: 'The Godfather', states: { story: 'no', music: 'no', everyone: 'yes' } },
    { id: 'darkKnight', name: 'The Dark Knight', states: {} }
  ];
  var MINE = 'darkKnight';
  var MAX = 24;
  var NEXT = { none: 'yes', yes: 'great', great: 'no', no: 'none' };
  var WORDS = { none: 'Not ticked', yes: 'Yes', great: 'Strong yes', no: 'No' };

  var mine = OPTIONS[2];
  var history = [];
  var last = null;

  function score(option) {
    var total = 0, checked = 0, out = false;
    CRITERIA.forEach(function (c) {
      var s = option.states[c.id] || 'none';
      if (s !== 'none') checked += 1;
      if (s === 'yes') total += c.points;
      if (s === 'great') total += c.points * 2;
      if (s === 'no' && c.must) out = true;
    });
    return { score: total, checked: checked, out: out };
  }

  function board() {
    var rows = OPTIONS.map(function (o) { return { option: o, result: score(o) }; });
    rows.sort(function (a, b) {
      if (a.result.out !== b.result.out) return a.result.out ? 1 : -1;
      return b.result.score - a.result.score ||
        b.result.checked - a.result.checked ||
        a.option.name.localeCompare(b.option.name);
    });
    var index = rows.findIndex(function (r) { return r.option.id === MINE; });
    var touched = CRITERIA.some(function (c) { return (mine.states[c.id] || 'none') !== 'none'; });
    var status = !touched ? 'start' : rows[index].result.out ? 'out' : index === 0 ? 'lead' : 'middle';
    return { rows: rows, rank: index + 1, status: status };
  }

  function statusText(b) {
    if (b.status === 'start') return mine.name + ' is last. Tap what fits.';
    if (b.status === 'lead') return 'Your pick leads.';
    if (b.status === 'out') return 'Your pick is out.';
    return 'Your pick is number ' + b.rank + '.';
  }

  var tiles = {};
  var tileBox = root.querySelector('.demo-tiles');
  OPTIONS.forEach(function (o) {
    var el = document.createElement('div');
    el.className = 'tile' + (o.id === MINE ? ' mine' : '');
    el.setAttribute('role', 'listitem');
    el.innerHTML = '<span class="tile-bar"></span><span class="tile-rank"></span>' +
      '<span class="tile-names"><span class="tile-name"></span><span class="tile-tag"></span></span>' +
      '<span class="tile-score"></span>';
    el.querySelector('.tile-name').textContent = o.name;
    tileBox.appendChild(el);
    tiles[o.id] = el;
  });

  var rowBox = root.querySelector('.demo-rows');
  var rowEls = {};
  CRITERIA.forEach(function (c, i) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tick-row' + (i === 0 ? ' invite' : '');
    btn.innerHTML = '<span class="tick-text"><span class="tick-name"></span>' +
      (c.must ? '<span class="must">Must</span>' : '') +
      '<span class="tick-answer"></span></span><span class="tick-points"></span>' +
      '<span class="socket" aria-hidden="true"><svg viewBox="0 0 24 24"><path class="m-yes" d="M5 12.5l4.5 4.5L19 7.5"/>' +
      '<path class="m-great" d="M2 12.5l4 4L14 7.5M10.5 15l1.5 1.5L21 7.5"/><path class="m-no" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></span>';
    btn.querySelector('.tick-name').textContent = c.name;
    btn.addEventListener('click', function () { tap(c); });
    rowBox.appendChild(btn);
    rowEls[c.id] = btn;
  });

  var statusTitle = root.querySelector('.demo-status-title');
  var statusDetail = root.querySelector('.demo-status-detail');
  var undo = root.querySelector('.demo-undo');
  var live = root.querySelector('.demo-live');
  var keyItems = root.querySelectorAll('.demo-key li');

  function answerWord(c, s) {
    return s === 'no' && c.must ? "No, and it's a must" : WORDS[s];
  }

  var wasLeading = false;

  function render(announce) {
    var b = board();
    var mineLeading = false;
    var tileHeight = tileBox.firstChild.offsetHeight || 64;
    b.rows.forEach(function (r, i) {
      var el = tiles[r.option.id];
      var leading = i === 0 && !r.result.out;
      el.style.transform = 'translateY(' + i * (tileHeight + 6) + 'px)';
      el.classList.toggle('leading', leading);
      el.classList.toggle('out', r.result.out);
      el.querySelector('.tile-rank').textContent = String(i + 1);
      var scoreEl = el.querySelector('.tile-score');
      if (scoreEl.textContent !== String(r.result.score) && scoreEl.textContent !== '') {
        scoreEl.classList.remove('pop');
        void scoreEl.offsetWidth;
        scoreEl.classList.add('pop');
      }
      scoreEl.textContent = String(r.result.score);
      if (r.option.id === MINE && leading && !wasLeading) {
        el.classList.remove('sheen');
        void el.offsetWidth;
        el.classList.add('sheen');
      }
      if (r.option.id === MINE) mineLeading = leading;
      el.querySelector('.tile-bar').style.width = Math.round(100 * r.result.score / MAX) + '%';
      var tag = r.result.out ? 'Out' : r.option.id === MINE ? 'Your pick' : '';
      el.querySelector('.tile-tag').textContent = tag;
      el.setAttribute('aria-label', r.result.out
        ? r.option.name + ', out of the running, ' + r.result.score + ' points'
        : r.option.name + ', number ' + (i + 1) + ', ' + r.result.score + ' points');
    });
    tileBox.setAttribute('aria-label', 'Ranking');
    wasLeading = mineLeading;

    CRITERIA.forEach(function (c) {
      var s = mine.states[c.id] || 'none';
      var el = rowEls[c.id];
      el.dataset.state = s;
      el.classList.toggle('must-no', s === 'no' && c.must);
      el.querySelector('.tick-answer').textContent = answerWord(c, s);
      var pts = s === 'great' ? c.points * 2 : s === 'no' ? 0 : c.points;
      el.querySelector('.tick-points').textContent = pts > 0 ? '+' + pts : '0';
      el.setAttribute('aria-label', c.name + (c.must ? ', must-have' : '') + ', ' + c.points + ' points, ' +
        { none: 'not ticked', yes: 'yes', great: 'strong yes, double points', no: 'no' }[s]);
    });

    if (last) {
      var s = mine.states[last.id] || 'none';
      var pts = last.points * (s === 'great' ? 2 : 1);
      var worth = { none: 'Not counted yet.', yes: '+' + pts + ' points.', great: 'Double: +' + pts + ' points.', no: '0 points.' }[s];
      statusTitle.textContent = last.name + ': ' + answerWord(last, s);
      statusTitle.dataset.state = s;
      statusDetail.textContent = worth + (b.status === 'start' ? '' : ' ' + statusText(b));
      statusTitle.hidden = false;
      keyItems.forEach(function (li) { li.classList.toggle('active', li.dataset.state === s); });
    } else {
      statusTitle.hidden = true;
      statusDetail.textContent = statusText(b);
      keyItems.forEach(function (li) { li.classList.remove('active'); });
    }
    undo.hidden = history.length === 0;
    if (announce) live.textContent = (statusTitle.hidden ? '' : statusTitle.textContent + '. ') + statusDetail.textContent;
  }

  function tap(c) {
    history.push({ states: Object.assign({}, mine.states), last: last });
    mine.states[c.id] = NEXT[mine.states[c.id] || 'none'];
    last = c;
    rowBox.querySelector('.invite') && rowBox.querySelector('.invite').classList.remove('invite');
    render(true);
  }

  undo.addEventListener('click', function () {
    var prev = history.pop();
    if (!prev) return;
    mine.states = prev.states;
    last = prev.last;
    render(true);
  });

  render(false);
  // Animate only changes made after the first paint, never the initial layout.
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('ready'); }); });
  window.addEventListener('resize', function () { render(false); });
})();
