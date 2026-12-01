import assert from 'node:assert/strict';
import test from 'node:test';
import { extractData } from './opggParser.ts';

// Shape of the op.gg markup the regexes target. If op.gg moves, this is what breaks first.
const RANKED_HTML = `
<div>Ladder Rank <span class="text-gray-500">12,345</span></div>
<div><strong class="text-xl">Diamond 2</strong><span class="text-xs">1,024<!--$-->
  LP</span></div>`;

test('reads rank, LP and ladder rank off a ranked summoner page', () => {
  assert.deepEqual(extractData(RANKED_HTML), {
    regionRank: 12345,
    rank: 'Diamond 2',
    lp: 1024,
  });
});

test('falls back to Unranked when the page has no rank block', () => {
  assert.deepEqual(extractData('<div>no rank here</div>'), {
    regionRank: null,
    rank: 'Unranked',
    lp: 0,
  });
});
