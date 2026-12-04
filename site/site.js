const header = document.querySelector('.site-header');
const nav = document.querySelector('.capsule');
const menu = document.querySelector('.menu-toggle');
function setMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
}
menu.addEventListener('click', () => setMenu(!header.classList.contains('open')));
document.addEventListener('click', event => {
  if (!nav.contains(event.target) || event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
const desktop = matchMedia('(min-width: 1200px)');
desktop.addEventListener('change', () => setMenu(false));

const themeButton = document.querySelector('.theme-switch');
function showTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.title = dark ? '라이트 모드로 전환' : '다크 모드로 전환';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#191919' : '#ffffff';
}
showTheme(document.documentElement.dataset.theme === 'dark');
themeButton.addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  showTheme(dark);
  try { localStorage.setItem('seowan-portavia-theme', dark ? 'dark' : 'light'); } catch {}
});

const stage = document.querySelector('.stage');
const mover = document.querySelector('.mover');
const cards = [...document.querySelectorAll('.feature-card')];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let frame = 0;
function updateScroll() {
  frame = 0;
  header.classList.toggle('compact', window.scrollY > 90);
  if (!reduceMotion.matches && cards.length > 1) {
    const nextTops = cards.slice(1).map(card => card.getBoundingClientRect().top);
    const stickyTop = parseFloat(getComputedStyle(cards[0]).top);
    const stride = cards[0].offsetHeight + parseFloat(getComputedStyle(cards[0].parentElement).rowGap);
    for (const [index, top] of nextTops.entries()) {
      const progress = Math.max(0, Math.min(1, 1 - (top - stickyTop) / Math.max(1, stride)));
      cards[index].style.setProperty('--card-scale', String(1 - progress * .18));
    }
  }
  if (!stage || !desktop.matches) return;
  const heroHeight = stage.querySelector('.hero').offsetHeight;
  const progress = Math.max(0, Math.min(-stage.getBoundingClientRect().top / heroHeight, 2));
  const shift = Math.min(progress, 1) * Math.min(345, innerWidth * 0.24);
  const turn = Math.min(progress, 1) * 180 + Math.max(0, progress - 1) * 180;
  mover.style.setProperty('--shift', shift + 'px');
  mover.style.setProperty('--turn', turn + 'deg');
  mover.style.setProperty('--tilt', -Math.sin(progress * Math.PI) * 7 + 'deg');
  mover.style.setProperty('--badge-scale', String(1 - Math.min(progress,1) * .55));
}
function queueScroll() {
  if (!frame) frame = requestAnimationFrame(updateScroll);
}
window.addEventListener('scroll', queueScroll, { passive: true });
window.addEventListener('resize', queueScroll);
window.addEventListener('pageshow', queueScroll);
updateScroll();

const pointer = document.querySelector('.pointer-dot');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
document.addEventListener('pointermove', event => {
  if (!finePointer.matches || reduceMotion.matches || event.pointerType !== 'mouse') return;
  pointer.style.opacity = event.target.closest('input,textarea,select') ? '0' : '.55';
  pointer.style.transform = 'translate(' + (event.clientX - 7) + 'px,' + (event.clientY - 7) + 'px)';
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { pointer.style.opacity='0'; });

for (const form of document.querySelectorAll('form[action^="mailto:"]')) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(form);
    const subject = '[포트폴리오] ' + fields.get('subject') + ' · ' + fields.get('name');
    const body = fields.get('message') + '\n\n' + fields.get('name') + '\n' + fields.get('email');
    form.querySelector('.form-status').textContent = '메일 앱에서 초안을 확인해 주세요. 앱이 열리지 않으면 하단 이메일로 연락하실 수 있습니다.';
    window.location.href = form.action + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
}

if (!reduceMotion.matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('entered');
        reveal.unobserve(entry.target);
      }
    }
  }, {rootMargin: '0px 0px 20px'});
  for (const element of document.querySelectorAll('.section-head, .tile, .award-grid a, .case-body, .timeline article, .process article')) {
    if (element.getBoundingClientRect().top > innerHeight) {
      element.classList.add('entering');
      reveal.observe(element);
    }
  }
  const numbers = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      numbers.unobserve(entry.target);
      const value = entry.target.textContent;
      const precision = (value.split('.')[1] || '').length;
      const start = performance.now();
      function count(now) {
        const progress = Math.min(1, Math.max(0, (now - start) / 650));
        entry.target.textContent = (Number(value) * (1 - (1 - progress) ** 3)).toFixed(precision);
        if (progress < 1) requestAnimationFrame(count);
      }
      requestAnimationFrame(count);
    }
  });
  document.querySelectorAll('.stats dt').forEach(el => numbers.observe(el));
}
