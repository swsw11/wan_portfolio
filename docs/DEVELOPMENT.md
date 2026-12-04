# 포트폴리오 개발과 배포

공개 주소는 [seowan-kim-portfolio.vercel.app](https://seowan-kim-portfolio.vercel.app/)입니다. GitHub의 `main`을 갱신하면 Vercel이 `npm run build`를 실행하고 `site/`를 배포합니다.

## 로컬에서 확인하기

Node.js 22 이상과 Python 3를 사용합니다. 별도 패키지 설치는 필요하지 않습니다.

```sh
npm run build
npm run dev
```

브라우저에서 [localhost:4173](http://localhost:4173/)을 엽니다. 다른 포트는 `npm run dev -- --port 4200`으로 지정할 수 있습니다. `npm run check`는 공개 페이지와 로컬 링크를 검사합니다.

## 수정할 파일

- `content/projects.json`에는 프로젝트 설명과 공개 연락처가 있습니다.
- `scripts/render.py`에서 공통 메뉴, 소개와 페이지 구성을 수정합니다. 변경 후 `npm run build`를 실행해 생성한 HTML을 함께 커밋합니다.
- `site/style.css`, `site/site.js`, `site/theme.js`와 `site/assets/`는 그대로 배포됩니다.
- 이전 버전 검사 코드는 `npm run check:legacy`로 실행할 수 있습니다.
