try {
  if (localStorage.getItem('seowan-portavia-theme') === 'dark') {
    document.documentElement.dataset.theme = 'dark';
  }
} catch { /* 로컬 저장소를 사용할 수 없는 환경에서는 기본 밝은 테마로 연다. */ }
