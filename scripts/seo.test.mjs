import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const finalizeScript = resolve('scripts/finalize-seo.mjs');
const source = readFileSync('src/index.html', 'utf8');

const run = ({ url, context }) => {
  const root = mkdtempSync(join(tmpdir(), 'cs-seo-'));
  const target = join(root, 'dist/cruza-sabedorias/browser');
  mkdirSync(target, { recursive: true });
  writeFileSync(join(target, 'index.html'), source);
  const env = { ...process.env };
  delete env.PUBLIC_SITE_URL;
  delete env.CONTEXT;
  if (url !== undefined) env.PUBLIC_SITE_URL = url;
  if (context !== undefined) env.CONTEXT = context;
  const result = spawnSync(process.execPath, [finalizeScript], { cwd: root, env, encoding: 'utf8' });
  const read = filename => readFileSync(join(target, filename), 'utf8');
  return { root, target, result, read };
};

test('local index allows Lighthouse to assess indexing', () => {
  assert.match(source, /<meta name="robots" content="index,follow">/);
  assert.match(source, /<meta name="description" content="[^"]+">/);
  assert.match(source, /<title>[^<]+<\/title>/);
});

test('unconfigured deployment is non-indexable and has no canonical or sitemap', () => {
  const fixture = run({});
  try {
    assert.equal(fixture.result.status, 0, fixture.result.stderr);
    assert.match(fixture.read('index.html'), /name="robots" content="noindex,nofollow"/);
    assert.doesNotMatch(fixture.read('index.html'), /rel="canonical"/);
    assert.match(fixture.read('robots.txt'), /Disallow: \/\n/);
  } finally { rmSync(fixture.root, { recursive: true, force: true }); }
});

test('official HTTPS production deploy has canonical, sitemap, social previews and service schema', () => {
  const fixture = run({ url: 'https://www.example.org', context: 'production' });
  try {
    assert.equal(fixture.result.status, 0, fixture.result.stderr);
    const html = fixture.read('index.html');
    assert.match(html, /name="robots" content="index,follow"/);
    assert.match(html, /rel="canonical" href="https:\/\/www\.example\.org\/"/);
    assert.match(html, /property="og:image" content="https:\/\/www\.example\.org\/brand-social\.png"/);
    assert.match(html, /name="twitter:image" content="https:\/\/www\.example\.org\/brand-social\.png"/);
    assert.match(fixture.read('robots.txt'), /Sitemap: https:\/\/www\.example\.org\/sitemap\.xml/);
    assert.match(fixture.read('sitemap.xml'), /<loc>https:\/\/www\.example\.org\/<\/loc>/);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)?.[1]);
    const organization = schema['@graph'].find(item => item['@type'] === 'AccountingService');
    assert.equal(organization.logo, 'https://www.example.org/cruza-sabedorias-symbol-footer.png');
    assert.equal(organization.hasOfferCatalog.itemListElement.length, 6);
    const website = schema['@graph'].find(item => item['@type'] === 'WebSite');
    assert.equal(website.name, 'Cruza Sabedorias');
    assert.equal(website.publisher['@id'], organization['@id']);
    assert.equal(schema['@graph'].find(item => item['@type'] === 'WebPage').mainEntity['@id'], organization['@id']);
  } finally { rmSync(fixture.root, { recursive: true, force: true }); }
});

test('preview remains noindex even with production domain variable configured', () => {
  const fixture = run({ url: 'https://www.example.org', context: 'deploy-preview' });
  try {
    assert.equal(fixture.result.status, 0, fixture.result.stderr);
    assert.match(fixture.read('index.html'), /name="robots" content="noindex,nofollow"/);
    assert.doesNotMatch(fixture.read('index.html'), /rel="canonical"/);
    assert.match(fixture.read('robots.txt'), /Disallow: \/\n/);
  } finally { rmSync(fixture.root, { recursive: true, force: true }); }
});

test('rejects URLs with paths, query parameters or unencrypted HTTP', () => {
  for (const url of ['http://www.example.org', 'https://www.example.org/subdir', 'https://www.example.org/?x=1']) {
    const fixture = run({ url, context: 'production' });
    try {
      assert.notEqual(fixture.result.status, 0, url);
      assert.match(fixture.result.stderr, /PUBLIC_SITE_URL/);
    } finally { rmSync(fixture.root, { recursive: true, force: true }); }
  }
});


test('repeated finalization replaces generated metadata and clears it in preview', () => {
  const fixture = run({ url: 'https://first.example.org', context: 'production' });
  const rerun = (url, context) => spawnSync(process.execPath, [finalizeScript], {
    cwd: fixture.root, env: { ...process.env, PUBLIC_SITE_URL: url, CONTEXT: context }, encoding: 'utf8',
  });
  try {
    assert.equal(fixture.result.status, 0, fixture.result.stderr);
    const next = rerun('https://second.example.org', 'production');
    assert.equal(next.status, 0, next.stderr);
    const html = fixture.read('index.html');
    assert.equal([...html.matchAll(/rel="canonical"/g)].length, 1);
    assert.equal([...html.matchAll(/application\/ld\+json/g)].length, 1);
    assert.doesNotMatch(html, /first\.example\.org/);
    assert.match(html, /rel="canonical" href="https:\/\/second\.example\.org\/"/);
    const preview = rerun('https://second.example.org', 'deploy-preview');
    assert.equal(preview.status, 0, preview.stderr);
    assert.doesNotMatch(fixture.read('index.html'), /canonical|application\/ld\+json|second\.example\.org/);
    assert.match(fixture.read('index.html'), /name="robots" content="noindex,nofollow"/);
    assert.equal(existsSync(join(fixture.target, 'sitemap.xml')), false);
  } finally { rmSync(fixture.root, { recursive: true, force: true }); }
});

test('branch deploy remains non-indexable', () => {
  const fixture = run({ url: 'https://example.org', context: 'branch-deploy' });
  try {
    assert.equal(fixture.result.status, 0, fixture.result.stderr);
    assert.match(fixture.read('index.html'), /name="robots" content="noindex,nofollow"/);
    assert.equal(existsSync(join(fixture.target, 'sitemap.xml')), false);
  } finally { rmSync(fixture.root, { recursive: true, force: true }); }
});

test('official brand assets exist and PNG dimensions match declared metadata', () => {
  for (const [file, width, height] of [['favicon.png', 256, 256], ['apple-touch-icon.png', 180, 180], ['brand-social.png', 1200, 630], ['cruza-sabedorias-symbol-footer.png', 600, 600]]) {
    const png = readFileSync(join('public', file));
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16), width);
    assert.equal(png.readUInt32BE(20), height);
  }
  assert.match(source, /rel="icon" type="image\/png" sizes="256x256" href="\/favicon.png"/);
  const ico = readFileSync('public/favicon.ico');
  assert.equal(ico.readUInt16LE(2), 1);
  assert.ok(ico.readUInt16LE(4) >= 3);
});

test('unknown URLs return a real 404 without overriding existing static files', () => {
  const rules = readFileSync('public/_redirects', 'utf8');
  assert.match(rules, /^\/\*\s+\/404\.html\s+404\s*$/m);
  assert.doesNotMatch(rules, /200|404!/);
  const page = readFileSync('public/404.html', 'utf8');
  assert.match(page, /name="robots" content="noindex,follow"/);
  assert.match(page, /href="\/">Voltar à página inicial/);
  assert.match(readFileSync('public/netlify-forms.html', 'utf8'), /name="robots" content="noindex,nofollow"/);
});
