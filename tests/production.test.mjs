import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

test('checkout, landing and confirmation are built with usable local links', () => {
  for (const page of ['index.html', 'lp.html', 'checkout.html', 'merci.html', 'products.html']) {
    const url = new URL('../dist/' + page, import.meta.url);
    const html = readFileSync(url, 'utf8');
    assert.match(html, /<title>[^<]+<\/title>/i);
    assert.doesNotMatch(html, /src="\/src\//);
    for (const [, link] of html.matchAll(/href="(\.?\/?[a-z0-9-]+\.html)(?:[?#][^"]*)?"/gi)) {
      assert.ok(!link.startsWith('/'), page + ' should support a site subfolder: ' + link);
      assert.ok(existsSync(new URL(link, url)), page + ' links to missing ' + link);
    }
  }
});
