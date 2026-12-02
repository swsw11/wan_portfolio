import { readFile, writeFile, mkdir, cp, access } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { profile, projects } from '../src/config.mjs';
import { artwork } from '../src/artwork.mjs';
import { markdown, sections, escapeHtml as e } from './markdown.mjs';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');
const wave = '<svg viewBox="0 0 40 16" fill="none" aria-hidden="true"><path d="M2 8C14-2 25 20 38 8" stroke="currentColor" stroke-width="1.8"/></svg>';
const arrow = '<span aria-hidden="true">↗</span>';
const href = p => `/projects/${p.slug}/`;

function shell(title, description, body, detail = false) {
  return `<!doctype html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#ffffff"><title>${e(title)}</title><meta name="description" content="${e(description)}"><meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/style.css"><script src="/clock.js" defer></script><script src="/app.js" defer></script></head><body class="${detail ? 'detail-page' : 'home-page'}"><a class="skip-link" href="#main">본문으로 건너뛰기</a><nav class="navigation" aria-label="주요 메뉴">${[['about','About'],['experience','Experience'],['works','Works'],['contact','Contact']].map(([id,label])=>`<a href="${detail?'/':''}#${id}" data-section="${id}"${!detail&&id==='about'?' aria-current="location"':''}>${wave}<span>${label}</span></a>`).join('')}</nav><div class="clock">Now is <time id="local-time" aria-label="방문자 현재 시간">—</time> in <details class="location-control"><summary id="local-place" title="시간 및 위치 설정">Local time</summary><div class="location-panel"><p id="location-source">기기 시간대 기준입니다.</p><p class="location-notice">현재 도시를 표시하려면 위치를 연결해 주세요. 연결하면 이 탭에서 위치 좌표를 BigDataCloud에 전송해 도시를 확인합니다.</p><a class="location-provider" href="https://www.bigdatacloud.com/docs/article/why-is-reverse-geocoding-api-free" target="_blank" rel="noopener noreferrer">위치 서비스 안내 ↗</a><div class="location-actions"><button id="connect-location" type="button">현재 위치 연결</button><button id="disconnect-location" type="button" hidden>연결 해제</button></div><p id="location-status" role="status" aria-live="polite"></p></div></details></div><div class="axis" aria-hidden="true"><i id="scroll-dot"></i></div>${body}<div class="copy-status" role="status" aria-live="polite"></div></body></html>`;
}

function footer() {
 return `<footer id="contact" class="contact-section" data-nav="contact"><div class="contact-top"><p>Contact</p><span>LET’S CONNECT</span></div><div class="contact-grid"><a class="footer-name" href="/#about" aria-label="김서완, 처음으로">${e(profile.firstName)}<br><span>${e(profile.lastName)}</span></a><div class="contact-message"><span class="availability"><i></i> Open to opportunities</span><h2>함께 고민하고,<br>더 나은 답을 만듭니다.</h2><p>AI 서비스 기획, 데이터 프로젝트, AI 교육 기획·운영 분야의 인턴십 기회를 찾고 있습니다.</p><a class="contact-link" href="mailto:${e(profile.email)}">${e(profile.email)} ${arrow}</a><button class="copy-email" type="button" data-email="${e(profile.email)}">이메일 주소 복사 <span aria-hidden="true">⧉</span></button><a class="contact-link" href="${e(profile.linkedin)}">LinkedIn 프로필 ${arrow}</a></div></div><div class="footer-bottom"><span>© 2026 ${e(profile.name)}</span><span>Business × AI × Data</span><a href="#main">Back to top ↑</a></div></footer>`;
}

function heading(title, subtitle, count='') {
 return `<header class="section-header"><div><h2>${title}</h2><p>+ ${subtitle}</p></div>${count?`<span class="section-count">${count}</span>`:''}</header>`;
}

export async function build() {
  const source = await readFile(join(root,'content/portfolio.md'), 'utf8');
  const parsed = sections(source);
  const get = title => { const part=parsed.entries.find(s=>s.title===title); if(!part) throw new Error(`Missing content section: ${title}`); return part.body; };
  const projectSections = sections(get('주요 프로젝트'),3).entries;
  if(projectSections.length !== projects.length) throw new Error('Project count does not match src/config.mjs.');
  for (const key of ['portrait','resume']) {
    if(profile[key]) {
      if(!/^\/[\w./-]+$/.test(profile[key]) || profile[key].includes('..')) throw new Error(`Invalid ${key} asset path`);
      await access(join(root,'public',profile[key]));
    }
  }
  await mkdir(out,{recursive:true});
  await cp(join(root,'public'),out,{recursive:true});
  await cp(join(root,'src/style.css'),join(out,'style.css'));
  await cp(join(root,'src/app.js'),join(out,'app.js'));
  await cp(join(root,'src/clock.js'),join(out,'clock.js'));

  const intro = parsed.intro.split(/\r?\n\r?\n/).filter(Boolean);
  const introduction = intro.find(x=>x.startsWith('경영학과'));
  const tagline = intro.find(x=>x.startsWith('> ')).slice(2);
  const strengths = sections(get('경험으로 보여주는 강점'),3).entries;
  const strengthMeta = [
    { symbol: 'build', mark: '{&nbsp;}', label: 'Re:Sense AI · 팀장 · 기획·개발 총괄 · 2026', result: projects.find(project => project.slug === 'resense-ai').awardSummary },
    { symbol: 'marketing', mark: '↗', label: '골목상권 마케터즈 · 2025', result: '부산경제진흥원장상 · 홍보 기획·영상 제작' },
    { symbol: 'strategy', mark: '↗', label: '창업경진대회 · EATGO · 2025', result: `${projects.find(project => project.slug === 'eatgo').award} · EATGO 팀장` },
    { symbol: 'research', mark: '<span></span><span></span><span></span>', label: '항만혁신 국민제안 · 2026', result: '항만혁신 국민제안 공모전 대상' },
    { symbol: 'build', mark: '{&nbsp;}', label: 'BUILDING & LEARNING', result: '웹사이트 제작 · 데이터 수집·분석·전처리' },
  ];
  const identity = profile.portrait ? `<img class="portrait" src="${e(profile.portrait)}" alt="김서완 프로필 사진" width="280" height="310">` : `<div class="identity-art" aria-label="김서완의 타이포그래피 프로필 카드"><span class="identity-top">BUSINESS × AI × DATA</span><span class="identity-initial">S<span>.</span></span><span class="identity-bottom">김서완<span>PORTFOLIO / 2026</span></span></div>`;
  const main = `<main id="main"><section id="about" class="hero" data-nav="about"><div class="hero-name"><p class="hero-kicker">김서완 · Portfolio</p><h1><span>${e(profile.firstName)}</span><span>${e(profile.lastName)}</span></h1></div><div class="hero-right"><figure class="profile-card">${identity}<figcaption><i></i> Open for internship</figcaption></figure><div class="hero-intro"><h2>${e(tagline)}</h2><p>${e(introduction)}</p><div class="tags"><span>AI 에이전트 개발</span><span>AI 서비스 기획</span><span>데이터 분석</span></div><div class="hero-actions"><a href="#works">프로젝트 보기 ${arrow}</a><a href="#contact">연락하기 ${arrow}</a>${profile.resume?`<a href="${e(profile.resume)}" download>이력서 다운로드 ↓</a>`:''}</div></div></div><a class="scroll-cue" href="#experience">SCROLL TO EXPLORE <span>↓</span></a></section><section id="experience" class="experience section" data-nav="experience">${heading('Experience','Selected <em>Practice & Results</em>','01 / 04')}<div class="experience-rows">${strengths.map((s,i)=>`<article class="experience-row"><div class="experience-left"><span class="line-marker">0${i+1}</span><div class="strength-symbol ${strengthMeta[i].symbol}" aria-hidden="true">${strengthMeta[i].mark}</div><span class="eyebrow">${e(strengthMeta[i].label)}</span><h3>${e(s.title)}</h3></div><div class="experience-right"><span class="red-index">#${i+1}</span>${markdown(s.body)}<p class="result"><span>As a result:</span> ${e(strengthMeta[i].result)}</p></div></article>`).join('')}</div><details class="about-detail disclosure"><summary><span>조금 더 자세한 소개</span><span>About me <i aria-hidden="true">+</i></span></summary><div class="prose">${markdown(get('About'))}</div></details></section><section id="works" class="works section" data-nav="works">${heading('Works','Selected <em>Projects</em>','02 / 04')}<div class="project-list">${projects.map((p,i)=>`<a class="project-card" href="${href(p)}" aria-label="${e(p.shortTitle)} · ${e(p.label)} 상세 보기"><div class="project-visual">${artwork(p.theme)}<span class="project-open" aria-hidden="true">↗</span></div><div class="project-description"><span class="project-number">0${i+1} / SELECTED WORK</span><div>${p.award?`<p class="project-award">${e(p.awardSummary ?? p.award)}</p>`:''}<h3>${e(p.shortTitle)}</h3><p class="project-label">${e(p.label)}</p><div class="project-meta"><span>${e(p.category)}</span><span>@${p.year}</span></div><span class="project-read">프로젝트 살펴보기 ${arrow}</span></div></div></a>`).join('')}</div></section><section id="background" class="background section" data-nav="works">${heading('Beyond the work','Learning <em>& Background</em>','03 / 04')}<div class="background-intro"><p>기획의 바탕이 되는 배움과 경험.</p><span>BUSINESS · ACCOUNTING · AI</span></div><div class="background-grid"><div class="background-label"><h3>Awards</h3><span>경험이 남긴 결과</span></div><div class="awards">${markdown(get('수상'))}</div></div><div class="background-grid"><div class="background-label"><h3>Education</h3><span>배움을 실제 결과물로</span></div><div class="prose"><p class="school">부산외국어대학교 <span>3학년 재학</span></p><p>주전공 · 경영학<br>복수전공 · 회계학, AI에이전트개발전공</p><div class="education-facts"><span>GPA <strong>4.40 <small>/ 4.50</small></strong></span><span>졸업 예정 <strong>2028.03</strong></span></div>${markdown(get('교육'))}</div></div><div class="archive-details">${[['Activities','추가 프로젝트와 활동'],['Course projects','교과 프로젝트'],['Tools & learning','활용 도구와 학습 내용'],['Qualifications','자격 및 어학']].map(([en,ko])=>`<details class="disclosure"><summary><span>${en}</span><span>${ko} <i aria-hidden="true">+</i></span></summary><div class="prose">${markdown(get(ko))}</div></details>`).join('')}</div></section></main>${footer()}`;
  await writeFile(join(out,'index.html'),shell('김서완 | Portfolio — Business × AI × Data',tagline,main));

  for (let i=0;i<projects.length;i++) {
    const p=projects[i], content=projectSections[i], next=projects[(i+1)%projects.length];
    const title=content.title.replace(/^\d+\. /,'');
    const body=`<main id="main" class="project-main" data-nav="works"><a href="/#works" class="back-link">← 모든 프로젝트</a><header class="project-header"><span class="eyebrow">0${i+1} / ${e(p.category)} / ${p.year}</span><h1>${e(title)}</h1>${p.award?`<p class="project-award">${e(p.award)}</p>`:''}</header><div class="detail-cover">${artwork(p.theme)}</div><article class="project-body prose">${markdown(content.body.replace(/^#### /gm, '## '))}</article><a class="next-project" href="${href(next)}"><span>다음 프로젝트</span><strong>${e(next.shortTitle)}</strong>${arrow}</a></main>${footer()}`;
    await mkdir(join(out,'projects',p.slug),{recursive:true});
    await writeFile(join(out,'projects',p.slug,'index.html'),shell(`${title} | 김서완 Portfolio`,p.shortTitle,body,true));
  }
  await writeFile(join(out,'404.html'),shell('페이지를 찾을 수 없습니다 | 김서완', '요청하신 페이지를 찾을 수 없습니다.', '<main id="main" class="not-found"><span>404</span><h1>길을 조금 벗어났네요.</h1><a class="back-link" href="/">포트폴리오로 돌아가기 ↗</a></main>',true));
  console.log(`Built: home, ${projects.length} project pages, 404, styles and scripts → dist/`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await build();

