import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build, root } from './build.mjs';
import { projects } from '../src/config.mjs';
import { sections, markdown } from './markdown.mjs';

await build();
const output = join(root, 'dist');
async function filesUnder(directory) {
  const all = [];
  for (const entry of await readdir(directory,{withFileTypes:true})) {
    const full = join(directory,entry.name);
    if(entry.isDirectory()) all.push(...await filesUnder(full)); else all.push(full);
  }
  return all;
}
const files = await filesUnder(output);
const pages = files.filter(file=>file.endsWith('.html'));
assert.equal(pages.length, 7, 'Home, five project pages, and 404 must be built.');
for(const file of pages) {
  const html = await readFile(file,'utf8');
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1, `${file}: exactly one h1`);
  assert.match(html, /<html lang="ko">/);
  assert.ok(!html.includes('undefined'), `${file}: missing content`);
  assert.ok(!html.includes('웹사이트 제작 시 적용할 콘텐츠 메모'), 'Editorial comments must not be published.');
  assert.ok(!/[A-Z]:\\Users\\/.test(html), 'Local file paths must not be published.');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
  assert.equal(new Set(ids).size, ids.length, `${file}: duplicate IDs`);
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const url=match[1];
    if(/^(https:|mailto:|data:)/.test(url)) continue;
    const [path,hash] = url.split('#');
    let target=path ? resolve(output,'.'+path) : file;
    if(path.endsWith('/')) target=join(target,'index.html');
    await access(target);
    if(hash) assert.ok((await readFile(target,'utf8')).includes(`id="${hash}"`), `Missing anchor ${url} in ${file}`);
  }
}
// Verify complete source sections survive rendering, including collapsed content.
const source = await readFile(join(root,'content/portfolio.md'),'utf8');
const content = sections(source);
const home = await readFile(join(output,'index.html'),'utf8');
for (const title of ['About','추가 프로젝트와 활동','교과 프로젝트','활용 도구와 학습 내용','교육','수상','자격 및 어학']) {
  assert.ok(home.includes(markdown(content.entries.find(section=>section.title===title).body)), `Missing source section: ${title}`);
}
const projectsSource = sections(content.entries.find(section=>section.title==='주요 프로젝트').body,3).entries;
for (let i=0;i<projects.length;i++) {
  const html=await readFile(join(output,'projects',projects[i].slug,'index.html'),'utf8');
  assert.ok(html.includes(markdown(projectsSource[i].body.replace(/^#### /gm, '## '))), `Incomplete project: ${projects[i].slug}`);
}
assert.ok((await readFile(join(output,'projects/busan-port/index.html'),'utf8')).includes('실제 정책 도입 성과와는 구분'));
assert.ok((await readFile(join(output,'projects/job-data/index.html'),'utf8')).includes('개인 담당 범위는 데이터 수집·분석·전처리'));
assert.ok((await readFile(join(output,'projects/eatgo/index.html'),'utf8')).includes('기획안에 포함된 기능'));
console.log(`PASS: ${pages.length} pages, internal links/assets/anchors, all source sections, project attribution, and publication boundaries.`);

