import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const built = existsSync(new URL('index.html', dist));
const html = built ? readFileSync(new URL('index.html', dist), 'utf8') : '';
const read = path => readFileSync(new URL(path, dist), 'utf8');
const check = (name, fn) => test(name, { skip: !built && 'Run npm run build to validate production SEO' }, fn);

check('built homepage has one canonical, title, description and indexable robots directive', () => {
  assert.equal((html.match(/<title>/g) ?? []).length, 1);
  assert.equal((html.match(/name="description"/g) ?? []).length, 1);
  assert.equal((html.match(/rel="canonical"/g) ?? []).length, 1);
  assert.match(html, /rel="canonical" href="https:\/\/umbrella\.com\.uz\/"/);
  assert.match(html, /name="robots" content="index, follow, max-image-preview:large"/);
  assert.doesNotMatch(html, /noindex|nofollow/i);
  for (const key of ['og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image', 'twitter:image:alt']) {
    assert.equal((html.match(new RegExp(`(?:property|name)="${key}"`, 'g')) ?? []).length, 1, key);
  }
});

check('content is prerendered with one H1, ordered headings, real anchors and image alt text', () => {
  assert.match(html, /<div id="root">(?:<link\b[^>]*>)*<div class="scanlines/);
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  let previous = 0;
  for (const [, level] of html.matchAll(/<h([1-6])\b/g)) {
    assert.ok(Number(level) <= previous + 1, `Heading jumps from H${previous} to H${level}`);
    previous = Number(level);
  }
  for (const section of ['about', 'projects', 'process', 'stack', 'contact']) assert.match(html, new RegExp(`id="${section}"`));
  for (const term of ['web development', 'mobile apps', 'backend development', 'Telegram bots', 'custom software']) assert.ok(html.includes(term), term);
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    assert.match(tag, /alt="[^"]+"/);
    assert.match(tag, /width="\d+"/);
    assert.match(tag, /height="\d+"/);
  }
  assert.match(html, /<form[^>]*name="contact"/);
  assert.match(html, /data-netlify="true"/);
  assert.equal((html.match(/data-netlify="true"/g) ?? []).length, 1, 'Register only the static form so Netlify does not rewrite hydrated markup');
});

check('Organization JSON-LD contains only published identity and contact information', () => {
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  const data = JSON.parse(scripts[0][1]);
  assert.equal(data['@context'], 'https://schema.org');
  assert.equal(data['@type'], 'Organization');
  assert.equal(data.name, 'Umbrella Labs');
  assert.equal(data.url, 'https://umbrella.com.uz/');
  assert.ok(html.includes(`mailto:${data.email}`));
  assert.doesNotMatch(JSON.stringify(data), /AI agent development|AI model development|rating|foundingDate|address|telephone/i);
  assert.equal(data.sameAs, undefined); // Personal contact profile is not an organization identity.
});

check('sitemap and robots expose only the canonical public page', () => {
  const sitemap = read('sitemap.xml');
  assert.match(sitemap, /xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9"/);
  assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]), ['https://umbrella.com.uz/']);
  const robots = read('robots.txt');
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/umbrella\.com\.uz\/sitemap.xml/);
  assert.doesNotMatch(robots, /Disallow: \/\s*$/m);
});

check('social image and favicon exist and image dimensions match metadata', () => {
  const image = readFileSync(new URL('logo-display.png', dist));
  assert.equal(image.readUInt32BE(16), 280);
  assert.equal(image.readUInt32BE(20), 280);
  assert.match(html, /og:image" content="https:\/\/umbrella\.com\.uz\/logo-display.png"/);
  assert.ok(existsSync(new URL('favicon.png', dist)));
  for (const [, path] of html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)) assert.ok(existsSync(new URL(`.${path}`, dist)), path);
});

check('error page is excluded from indexing and hosting does not use an SPA fallback', () => {
  assert.match(read('404.html'), /name="robots" content="noindex, follow"/);
  const config = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8');
  for (const origin of ['http://umbrella.com.uz', 'http://www.umbrella.com.uz', 'https://www.umbrella.com.uz']) assert.ok(config.includes(`from = "${origin}/*"`));
  assert.match(config, /to = "\/404.html"\s+status = 404/);
  assert.doesNotMatch(config, /to = "\/index.html"/);
});
