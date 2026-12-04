"""저장소의 콘텐츠로 포트폴리오 HTML을 생성합니다."""
from html import escape
from pathlib import Path
import json
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
data = json.loads((ROOT / "content/projects.json").read_text(encoding="utf-8"))
items = [SimpleNamespace(**item) for item in data["projects"]]
projects = items[:4]
notes = items[4:]
email = escape(data["email"])
linkedin = escape(data["linkedin"])
covers = {"resense-ai": "logo_resense_ai.png", "eatgo": "eatgo-photo.webp",
          "busan-port": "port-photo.webp", "job-data": "data-photo.webp"}
titles = {"resense-ai": "Re:Sense AI", "eatgo": "EATGO", "busan-port": "Busan Port", "job-data": "Job Data"}
docs = {"eatgo": "eatgo.pdf", "busan-port": "busan-port-proposal.hwpx", "artbox": "artbox-consumer-behavior.pdf", "dataclear": "dataclear-case-study.pdf"}
skills = [
    ("Service Planning", "수영팔도시장을 찾는 관광객의 언어·결제 문제에서 출발해 잇고의 서비스 구성과 사업모델을 기획했습니다."),
    ("AI Agent Development", "기업의 자원순환 질문을 다루는 에이전트 구조와 화면을 설계했습니다. 데이터와 API를 연결하고 모델 4종의 답변을 비교했습니다."),
    ("Data Analysis", "적정 임금 예측과 다국어 근로조건 진단에 쓰이는 채용공고를 수집하고 분석·전처리했습니다."),
    ("Research & Strategy", "부산항의 시설 안내 80개 페이지를 검토하고 교통약자를 위한 접근성 정보 공개 서식과 단계별 추진안을 제안했습니다."),
]
faq_items = [
    ("경영학과 AI를 한 프로젝트에서 어떻게 활용했나요?", "Re:Sense AI에서는 기업이 재활용 설비 투자비를 언제 회수할 수 있을지에 주목했습니다. 계산에 필요한 값이 빠지면 에이전트가 담당자에게 되묻도록 설계했습니다."),
    ("팀 프로젝트에서 어떤 역할을 맡았나요?", "Re:Sense AI에서는 4인 팀장으로 기획·개발을 총괄했습니다. 잇고에서는 서비스와 사업모델 기획을, 채용공고 분석 프로젝트에서는 데이터 수집·전처리를 맡았습니다."),
    ("개인 작업은 어디서 볼 수 있나요?", "부산항 열린시설 접근성 제안은 자료 조사부터 제안서 작성까지 혼자 맡았습니다. 아래 프로젝트 상세에서 원본 제안서를 볼 수 있습니다."),
    ("이력서를 내려받을 수 있나요?", "현재 학업, 프로젝트 경험, 수상 이력을 담은 PDF를 내려받을 수 있습니다."),
]
hand = '<svg viewBox="0 0 48 48" aria-hidden="true" fill="currentColor"><path d="M14.3 27.8 9 16.4c-1.7-3.6 2-5.2 3.7-2.2l5.4 9.7-4-16c-.8-3.8 3.4-4.8 4.4-1.1l4 14.9-1-17.1c-.2-3.7 4-3.9 4.3-.3l1.4 17.1 2.3-15.2c.6-3.6 4.8-2.9 4.3.7l-2 17 4.9-7.6c2.2-3.1 5.6-.7 3.6 2.5l-4 6.9c-2.9 4.1-2.4 8.9-5.2 12.9-3.7 5.2-10.8 6-15.9 2.3-3.5-2.5-5.6-7.7-7.2-12.4l-2.2-7.2c-1-3.6 2.5-4.6 4-1.7l3.4 6.2z"/></svg>'

def link(text, href, style="button"):
    return f'<a class="{style}" href="{href}">{text}</a>'

def section_head(title, copy="", primary=False):
    tag = "h1" if primary else "h2"
    return f'<div class="section-head"><{tag}>{title}</{tag}>' + (f'<p>{copy}</p>' if copy else "") + '</div>'

def portrait(base, label="김서완 프로필 사진"):
    return f'<span class="portrait"><img src="{base}assets/profile.jpg" alt="{label}" width="413" height="531"></span>'

def header(base, active):
    entries = [("Home","index.html"),("About","about/index.html"),("Projects","projects/index.html"),("Blogs","blogs/index.html")]
    anchors = []
    for label, path in entries:
        selected = ' aria-current="page"' if active == label else ''
        anchors.append(f'<a class="nav-link" aria-label="{label}" href="{base}{path}"{selected}><span data-label="{label}">{label}</span></a>')
    contact = "#contact" if active == "Home" else base+"index.html#contact"
    return f'''<a class="skip" href="#main">본문으로 건너뛰기</a><header class="site-header">
<nav class="capsule" aria-label="주 메뉴"><div class="nav-start">
<a class="avatar-link" aria-label="홈으로" href="{base}index.html">{portrait(base,"")}</a>
<button class="menu-toggle" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="main-nav"><i></i><i></i></button></div>
<div class="nav-links" id="main-nav">{''.join(anchors)}{link("Contact",contact,"nav-contact")}</div></nav></header>'''

def footer(base):
    return f'''<footer><div class="wrap footer-links">
<div><small>Email</small><a href="mailto:{email}">{email}</a></div>
<div><small>Résumé</small><a href="{base}assets/seowan-kim-cv.pdf" download>이력서 PDF ↓</a></div>
<div><small>Social</small><a href="{linkedin}">LinkedIn ↗</a></div></div>
<div class="wrap footer-credit"><span>© 김서완</span><span><a href="https://portavia.framer.website/">Design · Portavia</a><a href="{base}assets/photo-credits.txt">사진 출처</a></span></div></footer>
<button class="theme-switch" type="button" aria-label="다크 모드" aria-pressed="false" title="다크 모드 전환"><i></i></button><span class="pointer-dot" aria-hidden="true"></span>'''

def write(path, title, active, content):
    depth = len(Path(path).parts)-1
    base = "../"*depth if depth else "./"
    out = SITE / path
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(f'''<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#ffffff">
<meta name="description" content="부산외국어대학교에서 경영학을 주전공하고 AI에이전트개발을 복수전공하는 김서완의 포트폴리오. 서비스 기획, 데이터 분석, AI 프로젝트를 소개합니다.">
<title>{escape(title)} | 김서완 포트폴리오</title><link rel="icon" href="{base}assets/profile.jpg">
<link rel="preload" href="{base}assets/antonio.ttf" as="font" type="font/ttf" crossorigin>
<script src="{base}theme.js"></script><link rel="stylesheet" href="{base}style.css"><script defer src="{base}site.js"></script></head>
<body>{header(base,active)}<main id="main" tabindex="-1">{content(base)}</main>{footer(base)}</body></html>''',encoding="utf-8")

def accordion(items, group, base):
    rows = []
    for index,(title,body) in enumerate(items,1):
        extra = ""
        if group=="faq" and index==3:
            extra=link("부산항 제안 보기 ↗",base+"projects/busan-port/index.html","inline")
        if group=="faq" and index==4:
            extra=f'<a class="inline" href="{base}assets/seowan-kim-cv.pdf" download>이력서 내려받기 ↓</a>'
        rows.append(f'<details name="{group}"><summary><span>{index}. {title}</span><i aria-hidden="true"></i></summary><div class="answer"><p>{body}</p>{extra}</div></details>')
    return '<div class="accordion">'+''.join(rows)+'</div>'

def stats():
    return '''<dl class="stats"><div><dt>4.40</dt><dd>누적 평점 / 4.50</dd></div><div><dt>5</dt><dd>수상 이력</dd></div><div><dt>3</dt><dd>AI부트캠프 수료 과정</dd></div></dl>'''

def stage(base):
    return f'''<div class="stage"><div class="portrait-track" aria-hidden="true"><div class="portrait-pin"><div class="mover">
<div class="flip"><div class="face front">{portrait(base,"")}</div><div class="face back"><img src="{base}assets/{covers['resense-ai']}" alt=""></div></div>
<span class="hello-mark">{hand}<span>Hi</span></span></div></div></div>
<section class="hero" aria-label="김서완 소개"><h1 class="sr-only">김서완 · 경영학과 AI 에이전트 개발</h1><div class="hero-grid">
<div class="hero-left"><div class="hero-word"><span class="name">Seowan Kim</span><span aria-hidden="true">Business</span></div></div>
<div class="mobile-portrait" aria-hidden="true">{portrait(base,"")}<span class="hello-mark">{hand}<span>Hi</span></span></div>
<div class="hero-right"><div class="hero-word"><span aria-hidden="true">AI Agents</span><p>부산외국어대학교<br>경영학 주전공 · AI에이전트개발 복수전공</p></div></div></div></section>
<section class="stage-section"><div class="wrap"><div class="stage-copy">{section_head("Project skills","서비스를 누가 왜 쓸지 조사하고, 운영에 드는 비용과 수익 구조를 살펴봅니다. 프로젝트에 따라 데이터를 분석하거나 AI 에이전트를 설계합니다.")}{accordion(skills,"skills",base)}</div></div></section>
<section class="stage-section"><div class="wrap"><div class="stage-copy">{section_head("About me","소비자 행동과 기업 전략을 공부하며 전통시장 관광 서비스의 사업모델을 기획했습니다. 산업자원 순환 프로젝트에서는 팀원들과 함께 재활용 비용을 계산하는 AI 에이전트를 만들었습니다.")}{stats()}<div class="story-contact"><span>Email</span><a href="mailto:{email}">{email}</a></div>
{link("My Story",base+"about/index.html")}</div></div></section></div>'''

def project_deck(base):
    cards = []
    for p in projects:
        uses_logo = p.slug == "resense-ai"
        card_class = "feature-card logo-cover" if uses_logo else "feature-card"
        title_attr = ' class="sr-only"' if uses_logo else ""
        cards.append(f'''<article class="{card_class}"><a href="{base}projects/{p.slug}/index.html">
<img class="card-photo" src="{base}assets/{covers[p.slug]}" alt="" loading="lazy">
<div class="card-content"><span class="tag">{p.field}</span><h2{title_attr}>{titles[p.slug]}</h2><p>{p.lead}</p></div></a></article>''')
    return '<div class="project-deck">'+''.join(cards)+'</div>'

def tiles(items, base, kind):
    html=[]
    for p in items:
        photo = covers.get(p.slug, p.image + ".webp")
        html.append(f'''<a class="tile" href="{base}{kind}/{p.slug}/index.html"><div class="tile-image"><img loading="lazy" src="{base}assets/{photo}" alt=""></div>
<div class="tile-meta"><span class="tag outline">{p.field}</span><span>{p.year}</span></div><h3>{titles.get(p.slug,p.name)}</h3><p>{p.lead}</p></a>''')
    return '<div class="tile-grid">'+''.join(html)+'</div>'

def awards(base):
    items=[("2026.12.01","부산정보산업진흥원장상","Re:Sense AI · BDIA 페스티벌 AI 프로젝트 경진대회 사회가치상","projects/resense-ai/index.html"),
           ("2026.11.27","참여기업 대표상","Re:Sense AI · AI Bootcamp Innovation Challenger Microsoft 트랙","projects/resense-ai/index.html"),
           ("2026","대상","부산항 열린시설 · 항만혁신 국민제안 공모전","projects/busan-port/index.html"),
           ("2025","최우수상","잇고 · 창업아이디어 경진대회 부산대학교 중국전략연구소 소장상","projects/eatgo/index.html"),
           ("2025","부산경제진흥원장상","낭만골목단 · 대학생 골목상권 마케터즈","about/index.html#experience")]
    return '<div class="award-grid">'+''.join(f'<a href="{base}{path}"><time>{date}</time><h3>{title}</h3><p>{detail}</p></a>' for date,title,detail,path in items)+'</div>'

def contact(base):
    return f'''<section class="block" id="contact"><div class="wrap contact-grid"><div class="contact-portrait">{portrait(base)}<span class="hello-mark">{hand}<span>Hi</span></span></div><div>
{section_head("Contact","프로젝트에 관해 궁금한 점이나 함께 나누고 싶은 이야기가 있다면 연락해 주세요.")}
<form action="mailto:{email}" enctype="text/plain" method="post"><div class="fields"><label>이름<input name="name" autocomplete="name" required placeholder="성함"></label><label>이메일<input name="email" type="email" autocomplete="email" required placeholder="name@example.com"></label></div>
<label>문의 분야<select name="subject" required><option value="">선택해 주세요</option><option>인턴십 제안</option><option>프로젝트 협업</option><option>기타 문의</option></select></label>
<label>메시지<textarea name="message" required rows="4" placeholder="어떤 이야기를 나누고 싶으신가요?"></textarea></label>
<div class="submit-row"><button class="button" type="submit">메일 초안 열기 ↗</button><small>기본 메일 앱에서 보낼 수 있습니다.</small></div>
<p class="form-status" role="status"></p></form></div></div></section>'''

def home(base):
    return stage(base)+f'''<section class="block"><div class="wrap">{section_head("Featured projects","산업자원 순환 AI부터 부산항 접근성까지, 직접 맡은 역할과 결과물을 소개합니다.")}{project_deck(base)}<div class="center">{link("Browse All Projects",base+"projects/index.html")}</div></div></section>
<section class="block soft"><div class="wrap">{section_head("Selected awards","프로젝트를 발표하고 받은 다섯 번의 수상 기록입니다.")}{awards(base)}</div></section>
<section class="block"><div class="wrap faq-grid">{section_head("Frequently asked questions","관심 분야와 프로젝트, 이력서에 대해 자주 묻는 내용을 모았습니다.")}{accordion(faq_items,"faq",base)}</div></section>
<section class="block soft"><div class="wrap">{section_head("Research notes & ideas","수업에서 직접 조사하고 발표한 소비자 행동과 해외시장 진출 사례입니다.")}{tiles(notes,base,"blogs")}<div class="center">{link("Browse All Notes",base+"blogs/index.html")}</div></div></section>'''+contact(base)

def about(base):
    experiences=[("2026","Re:Sense AI","4인 팀장으로 에이전트 구조·화면 설계, 데이터·API 구축, 모델 비교와 본선 발표를 맡았습니다."),
        ("2026","AI Bootcamp","다국어 AI 에이전트 초급·중급·고급 과정을 수료했습니다. 관광지 투어 서비스와 다국어 근로조건 진단 프로젝트에 참여했습니다."),
        ("2026","Book Reviews","여러 서점의 도서 평점과 리뷰 요약을 한곳에서 볼 수 있는 웹사이트를 개인 과제로 제작했습니다."),
        ("2025","EATGO","팀장으로 수영팔도시장의 관광 서비스와 사업모델을 기획하고 발표자료 작성을 이끌었습니다."),
        ("2025","낭만골목단","장림산업용품길을 알리는 골목상권 마케터즈로 홍보 콘텐츠를 기획하고 영상을 제작했습니다.")]
    rows=''.join(f'<article><time>{year}</time><h3>{name}</h3><p>{desc}</p></article>' for year,name,desc in experiences)
    steps=[("Research","사례와 법령에서 근거를 찾습니다","기업이 실제로 묻는 질문을 기준으로 재활용 사례의 적용 조건을 정리했습니다."),
           ("Build","질문을 처리하는 흐름을 설계합니다","필요한 값을 되묻고, 비용을 계산하고, 담당자가 검토서를 승인하는 화면과 API를 구성했습니다."),
           ("Evaluate","같은 질문으로 결과를 비교합니다","개발용 질문 30개로 모델 4종을 비교했습니다. 팀 검증에서는 개발자가 미리 보지 않은 211문항으로 답변을 점검했습니다."),
           ("Present","사용 시나리오로 시연합니다","본선에서는 절삭유 회수에 관한 가상 사업장의 질문을 사용해 조건 입력부터 투자 회수기간 재계산까지 시연했습니다.")]
    process="".join(f'<article><span>{n:02}.</span><div><h3>{label}</h3><strong>{title}</strong><p>{body}</p></div></article>' for n,(label,title,body) in enumerate(steps,1))
    return f'''<section class="wrap about-intro"><div>{section_head("About me",primary=True)}<h3>Seowan Kim</h3><p>부산외국어대학교에서 경영학을 주전공하고 AI에이전트개발과 회계학을 복수전공하는 김서완입니다.</p><p>잇고에서는 수영팔도시장 방문객을 위한 관광 서비스의 수익·비용 구조를 설계했습니다. Re:Sense AI에서는 기업이 재활용 설비의 투자비를 언제 회수할 수 있는지 계산하는 에이전트의 기획과 개발을 이끌었습니다.</p><div class="about-actions">{link("LinkedIn ↗",linkedin,"inline")}<a class="inline" href="{base}assets/seowan-kim-cv.pdf" download>이력서 PDF ↓</a></div></div>{portrait(base)}</section>
<section class="block soft"><div class="wrap faq-grid">{section_head("Project skills")}{accordion(skills,"skills",base)}</div></section>
<section class="block" id="experience"><div class="wrap">{section_head("My experience")}<div class="timeline">{rows}</div></div></section>
<section class="block soft"><div class="wrap">{section_head("Tools & education","부산외국어대학교 경영학 주전공 · 회계학, AI에이전트개발전공 복수전공")}{stats()}<div class="tool-list"><span>Python</span><span>n8n</span><span>Excel</span><span>Cursor</span></div><p>2028년 3월 졸업 예정 · JLPT N2 · TOEIC 700점</p></div></section>
<section class="block"><div class="wrap faq-grid">{section_head("How I work","Re:Sense AI에서 기획부터 검증과 발표까지 맡은 과정입니다.")}<div class="process">{process}</div></div></section>'''+contact(base)

def project_list(base):
    return f'<section class="inner block"><div class="wrap">{section_head("Featured projects","기업의 AI 과제와 지역의 문제를 다룬 네 가지 프로젝트입니다. 표지를 누르면 맡은 역할과 결과를 볼 수 있습니다.",True)}{project_deck(base)}<div class="more-work">{section_head("More projects","수업에서 수행한 두 가지 사례 분석입니다.")}{tiles(notes,base,"blogs")}</div></div></section>'

def blog_list(base):
    return f'<section class="inner block"><div class="wrap">{section_head("Research notes & ideas","소비자 행동과 경영 전략을 분석한 사례 기록입니다. 각 글에서 원본 발표자료와 보고서를 볼 수 있습니다.",True)}<div class="notes-index">{tiles(notes,base,"blogs")}</div></div></section>'

def detail(base, p, is_note):
    current = notes if is_note else projects
    related = [item for item in current if item!=p]
    more = "blogs" if is_note else "projects"
    attachment=""
    if p.slug in docs:
        ext=Path(docs[p.slug]).suffix[1:].upper()
        attachment=link("원본 자료 보기 · "+ext,base+"assets/"+docs[p.slug])
    elif p.slug=="job-data":
        attachment=link("부산외대 프로젝트 아카이브 ↗","https://aibootcamp.bufs.ac.kr/archive/projects/2026-agent-04")
    awards_text=''.join(f'<li>{s}</li>' for s in p.awards)
    award_info=f'<h3>Awards</h3><ul>{awards_text}</ul>' if awards_text else ""
    return f'''<article class="inner"><header class="narrow case-head"><span class="tag outline">{p.field}</span><h1>{titles.get(p.slug,p.name)}</h1><p>{p.lead}</p>
<dl class="case-facts"><div><dt>Year</dt><dd>{p.year}</dd></div><div><dt>Field</dt><dd>{p.field}</dd></div><div><dt>Role</dt><dd>{p.role}</dd></div></dl></header>
<figure class="wrap document-image"><img src="{base}assets/{p.image}.webp" alt="{p.alt}"><figcaption>{p.alt}</figcaption></figure>
<div class="narrow case-body"><h3>Problem</h3><p>{p.challenge}</p><h3>My work & result</h3><p>{p.result}</p>{award_info}{attachment}</div></article>
<section class="block soft"><div class="wrap">{section_head("More notes" if is_note else "More projects")}{tiles(related,base,more)}<div class="center">{link("All Notes" if is_note else "All Projects",base+more+"/index.html")}</div></div></section>'''

if __name__=="__main__":
    write("index.html","Seowan Kim","Home",home)
    write("about/index.html","About","About",about)
    write("projects/index.html","Projects","Projects",project_list)
    write("blogs/index.html","Research notes","Blogs",blog_list)
    for is_note,items,section,active in [(False,projects,"projects","Projects"),(True,notes,"blogs","Blogs")]:
        for p in items:
            write(f"{section}/{p.slug}/index.html",p.name,active,lambda base: detail(base,p,is_note))
