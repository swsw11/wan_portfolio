# 포트폴리오 실행 및 관리 안내

## 실행

Node.js 22 이상이 필요합니다. 외부 패키지나 API 키는 필요하지 않습니다.

```sh
npm run dev
```

브라우저에서 http://localhost:4173 을 엽니다. 다른 포트가 필요하면 `npm run dev -- --port 4200`을 사용합니다. 콘텐츠와 CSS/JS 수정 후 브라우저를 새로고침하면 반영됩니다. `src/config.mjs`, `src/artwork.mjs`, 빌드 스크립트 수정 후에는 서버를 다시 실행합니다.

```sh
npm run build     # dist/ 정적 사이트 생성
npm run preview   # 실제 빌드 결과 미리보기
npm run check     # 콘텐츠 누락, 페이지, 링크, 자산, 앵커 검사
```

## GitHub에 저장

GitHub에 새 빈 저장소를 만든 뒤 이 폴더에서 실행합니다. 아래 YOUR_ACCOUNT / YOUR_REPOSITORY를 실제 값으로 바꾸세요.

```sh
git init -b main
git add .
git commit -m "Build Seowan portfolio"
git remote add origin https://github.com/YOUR_ACCOUNT/YOUR_REPOSITORY.git
git push -u origin main
```

이미 Git 저장소라면 `git init`과 `git remote add`를 반복하지 않습니다. `dist/`, 로컬 설정, 로그, ZIP은 `.gitignore`에 포함되어 있습니다. 개인 자료를 추가할 때는 Git에 포함할 파일을 확인하세요.

## Vercel에 배포

1. Vercel의 **Add New → Project**에서 GitHub 저장소를 가져옵니다.
2. Framework Preset은 **Other**, Root Directory는 저장소 루트로 설정합니다.
3. **Build Command: `npm run build`**, **Output Directory: `dist`**. `vercel.json`에도 같은 설정이 들어 있습니다.
4. 환경 변수 없이 **Deploy**를 누릅니다.

[Git 연동 공식 안내](https://vercel.com/docs/git) · [프로젝트 설정 공식 안내](https://vercel.com/docs/project-configuration)

[GitHub 저장소](https://github.com/swsw11/wan_portfolio)의 `main` 브랜치에 푸시하면 Vercel이 [운영 사이트](https://wan-portfolio-two.vercel.app)를 배포합니다.

## 콘텐츠 수정

- `content/portfolio.md`: 제공된 전체 콘텐츠. 기존 2단계/3단계 제목 구조를 유지해 수정합니다. HTML 주석은 빌드에서 제외됩니다.
- `src/config.mjs`: 이름, 이메일, 프로젝트 경로·짧은 제목, 선택적 사진·이력서 경로.
- `src/style.css`: 색상·크기·배치·반응형 스타일.
- `src/artwork.mjs`: 프로젝트 표지. 근로조건은 공식 팀 연구 포스터, EATGO는 발표자료 3쪽을 사용합니다. 나머지 두 표지는 프로젝트 개요 그래픽입니다.
- `src/app.js`: 현재 섹션 표시, 진행점, 등장 효과, 이메일 복사.
- `src/clock.js`: 방문자 시간대, 초 단위 시계, 선택적 현재 위치 연동.
- `scripts/build.mjs`: 메인과 프로젝트 상세 페이지를 만드는 빌드.
- `public/`: 그대로 배포할 사진·PDF 등의 자산.

원문 마크다운의 표·문단·목록·굵은 글씨·링크를 지원하는 경량 렌더러를 사용합니다. HTML 실행을 허용하지 않습니다. 일반 Markdown 전체 문법을 구현한 파서는 아닙니다.

### 사진과 이력서 추가

사용자가 제공한 증명사진을 `public/profile.jpg`로 적용했습니다. 사진은 원본 비율로 표시합니다. 이력서 PDF는 아직 연결하지 않아 다운로드 버튼을 노출하지 않았으며, 프로젝트 표지는 실제 자료 이미지와 개요 그래픽으로 구성합니다.

사진을 교체하려면 `public/profile.jpg`를 교체하세요. 이력서 다운로드를 추가하려면 `public/resume.pdf`를 넣고 `src/config.mjs`의 `resume` 값을 아래처럼 설정하세요.

```js
portrait: '/profile.jpg',
resume: '/resume.pdf',
```

미설정 값은 `null`로 유지하세요. 없는 파일을 설정하면 빌드가 실패하므로 끊어진 링크로 배포되지 않습니다. 프로젝트의 사진을 쓰려면 `src/artwork.mjs`의 해당 표지를 이미지로 바꾸고 파일을 `public/`에 추가하면 됩니다. `.profile-card .portrait`는 사진을 자르지 않고 원본 비율로 표시합니다.

## 페이지

- `/`: 소개, 강점, 주요 프로젝트, 수상, 교육, 활동, 교과 프로젝트, 도구·학습, 자격·어학, 연락처
- `/projects/busan-port/`: 부산항 접근성 정보 표준공개제
- `/projects/book-reviews/`: 책 평점·리뷰 요약
- `/projects/job-data/`: 채용공고 데이터 프로젝트
- `/projects/eatgo/`: EATGO 서비스 기획
- `/projects/resense-ai/`에서 Microsoft의 산업자원 순환 과제를 다룬 Re:Sense AI 에이전트 데모를 소개합니다.
- `/404.html`: 오류 페이지

주요 콘텐츠와 상세 페이지 이동은 JavaScript 없이도 작동합니다. 모바일에서는 1열로 바뀌며, 큰 표는 표 영역 안에서 스크롤합니다. 운영체제의 동작 줄이기 설정을 존중합니다. 이메일 복사는 HTTPS 또는 localhost에서 사용 가능하며, 권한 오류 시 복사할 주소를 안내합니다. 연락처의 이메일 링크는 기본 메일 앱을 엽니다.

## 콘텐츠 기준

2026년 9월 문서를 기준으로 제작했습니다. 정책 제안과 실제 정책 도입, 개인 데이터 작업과 팀 서비스 구현, 서비스 기획과 구현된 기능을 구분해 원문을 유지했습니다. 문서에 없는 성과 수치나 프로젝트 링크를 추가하지 않았습니다. 제공된 프로젝트 자료 5개는 아래 위치에 연결했습니다. 이력서 PDF는 준비되면 추가할 수 있습니다.

## 확인한 항목

- 메인·프로젝트 상세 5개·404 페이지 생성 및 내부 링크·자산 경로 검사 통과.
- 원문 각 섹션과 프로젝트 본문 누락 검사 통과.
- 브라우저에서 너비 320 / 390 / 768 / 1440px의 페이지 가로 넘침 없음.
- 프로젝트 상세 이동, 교과 프로젝트 펼치기, 이메일 복사 확인.
- 브라우저 경고·오류 없음. 로컬 HTTP에서 정상 페이지 200, 없는 경로 404 확인.


## 연결한 프로젝트 자료

PDF는 새 탭에서 열고, HWPX는 원본 파일을 다운로드합니다. `public/documents/`가 배포 결과와 소스 ZIP에 포함됩니다.

| 위치 | 자료 | 파일 |
| --- | --- | --- |
| 부산항 프로젝트 상세 → 결과 아래 | 공모전 제안서 | `busan-port-proposal.hwpx` |
| EATGO 프로젝트 상세 → 결과 아래 | EATGO 프로젝트 자료 | `eatgo.pdf` |
| Course projects → ARTBOX | 발표자료 | `artbox-consumer-behavior.pdf` |
| Course projects → DataClear | 사례보고서 | `dataclear-case-study.pdf` |
| Course projects → 서진인스텍 | 사례연구 보고서 | `seojin-case-study.pdf` |

첨부 원본은 수정하지 않고 복사했습니다. 링크 문구와 위치는 `content/portfolio.md`에서 수정할 수 있습니다.

## 실시간 시간·위치

상단 시계는 방문자 기기의 시간대를 감지해 매초 갱신합니다. 날짜 변경과 서머타임은 브라우저 Intl API로 처리합니다. 기본 도시명은 시간대의 대표 도시이며 GPS 위치가 아닙니다. 도시명을 누르면 기준을 확인할 수 있습니다.

도시명 → **현재 위치 연결**을 누르고 브라우저 권한을 허용하면, 현재 좌표로 BigDataCloud의 도시 이름과 시간대 정보를 조회합니다. 좌표는 사용자 동의 후 브라우저에서 이 서비스로 직접 전송됩니다. API 키가 필요 없으며, 서비스는 익명 GPS/IP 조합을 지리 정보 품질 개선에 사용합니다. [공식 안내](https://www.bigdatacloud.com/docs/article/why-is-reverse-geocoding-api-free).

위치 연결 중 이동을 감지하고, 조회는 최대 1분에 한 번으로 제한합니다. 정지 시 위치 콜백이 들어오면 15분 이후 재확인합니다. 백그라운드 탭에서는 위치 추적을 중지하고 돌아오면 재개합니다. 이 탭의 연결 동의만 sessionStorage에 보관하며 좌표나 이동 이력을 저장하지 않습니다. **연결 해제**로 중지할 수 있습니다. 권한 거부, 위치 오류, 외부 서비스 실패 시 기기 시간대로 복귀합니다. 실제 위치는 HTTPS 또는 localhost와 위치 권한이 필요하며, 외부 도시 조회 서비스 가용성에 영향을 받습니다.

시계 검증: `npm run check`에 날짜 경계·초 단위 갱신·기기 시간대 변경·권한 거부·서비스 오류·연결 해제·백그라운드 중지 검사를 포함했습니다. 위치 처리 검사는 가상 응답으로 수행했으며, 실제 사용자 좌표를 전송하는 현장 검증은 수행하지 않았습니다.

## 프로젝트 이미지 출처

- `public/images/eatgo-overview.webp`: 제공된 `Eatgo.pdf` 3쪽, 사업 개요 페이지.
- `public/images/job-poster.webp`: [공식 아카이브](https://aibootcamp.bufs.ac.kr/archive/projects/2026-agent-04)의 [4조 연구 포스터](https://aibootcamp.bufs.ac.kr/api/archive-file/27). 팀 산출물이며, 출처는 부산외국어대학교 AI부트캠프사업단입니다.
- 두 이미지는 문서 페이지를 렌더링한 것으로, PDF 원본은 수정하지 않았습니다.

Experience와 Works의 첫 항목은 Re:Sense AI입니다. 그다음 항목은 각각 골목상권 마케터즈와 EATGO입니다. `src/config.mjs`의 프로젝트 순서와 `content/portfolio.md`의 주요 프로젝트 순서를 일치시켜야 합니다.
