// The "Add to Toprise" link must be one the app can read. Packs each page's list with the function
// checklist.js uses, then reads it with the app's own reader (tickd repo, src/webList.ts).
// Run from the repo root: node --experimental-strip-types --test scripts/pack-list.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

const APP_READER = process.env.TICKD_WEBLIST ?? '/Users/jon/projects/tickd/src/webList.ts';

// checklist.js as the browser runs it, on a page with no checklist form.
function pageScript() {
  const context = { document: { querySelector: () => null }, TextEncoder, btoa };
  vm.runInNewContext(readFileSync(new URL('../checklist.js', import.meta.url), 'utf8'), context);
  return context;
}

const lists = JSON.parse(execFileSync('python3', ['-c', `
import importlib.util, json
spec = importlib.util.spec_from_file_location('b', 'scripts/build-checklists.py')
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
print(json.dumps({k: c['app_list'] for k, c in m.COUNTRIES.items() if 'app_list' in c}))
`], { encoding: 'utf8' }));

test('the Australian page has a list', () => {
  assert.equal(lists.au?.id, 'rental-inspection-au');
});

for (const [code, list] of Object.entries(lists)) {
  test(`the app reads the ${code} list from its link`, async () => {
    const { readWebList } = await import(APP_READER);
    const link = pageScript().topriseLink(list);
    assert.match(link, /^https:\/\/add\.toprise\.app\/#[A-Za-z0-9_-]+$/);
    assert.ok(link.length < 8000, `link is ${link.length} characters`);
    const read = readWebList(link.split('#')[1]);
    assert.equal(read.ok, true);
    assert.equal(read.list.name, list.name);
    assert.equal(read.list.items.length, list.items.length);
    assert.deepEqual(read.list.items.map((i) => i.must), list.items.map((i) => i.must === true));
  });
}

test('accents and curly quotes survive the trip', async () => {
  const { readWebList } = await import(APP_READER);
  const odd = { v: 1, id: 'x', name: 'Café ’list', items: [{ section: 'Près', name: 'Lumière', points: 2 }] };
  const read = readWebList(pageScript().topriseLink(odd).split('#')[1]);
  assert.equal(read.ok && read.list.name, 'Café ’list');
  assert.equal(read.list.items[0].section, 'Près');
});
