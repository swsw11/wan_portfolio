import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const site = fileURLToPath(new URL('../site/', import.meta.url));
async function htmlPages(directory) {
  const pages = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) pages.push(...await htmlPages(path));
    else if (entry.name.endsWith('.html')) pages.push(path);
  }
  return pages;
}

const pages = await htmlPages(site);
assert.equal(pages.length, 10, '홈, 소개, 목록 두 곳, 프로젝트 네 개, 사례 기록 두 개');
const ids = new Map();
const links = [];
for (const file of pages) {
  const html = await readFile(file, 'utf8');
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, file);
  assert.ok(html.includes('<html lang="ko">'), file);
  assert.doesNotMatch(html, /인턴십 구직 중|resense-photo\.webp|file:\/\/|\/Volumes\/T9\//, file);
  const anchors = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  ids.set(file, new Set(anchors));
  assert.equal(ids.get(file).size, anchors.length, file);
  for (const [, href] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const url = new URL(href, pathToFileURL(file));
    if (url.protocol === 'file:') links.push({ file, href, url });
  }
}

for (const { file, href, url } of links) {
  const target = fileURLToPath(url);
  const message = relative(site, file) + ' → ' + href;
  assert.ok(!relative(site, target).startsWith('..' + sep), message);
  assert.ok((await stat(target)).isFile(), message);
  if (url.hash) assert.ok(ids.get(target)?.has(decodeURIComponent(url.hash.slice(1))), message);
}
console.log(`검증 완료 · 페이지 ${pages.length}개 · 내부 참조 ${links.length}개`);
