const navigation = [...document.querySelectorAll('.navigation a[data-section]')];
const dot = document.querySelector('#scroll-dot');
const sections = [...document.querySelectorAll('[data-nav]')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let scheduled = false;
function updateScroll() {
  const height = document.documentElement.scrollHeight - window.innerHeight;
  const progress = height > 0 ? Math.min(1, Math.max(0, window.scrollY / height)) : 0;
  if (dot) dot.style.top = `${12 + progress * 76}vh`;
  const current = sections.filter(section => section.getBoundingClientRect().top <= window.innerHeight * .4).at(-1)?.dataset.nav || (sections.length ? 'about' : 'works');
  navigation.forEach(link => {
    if (link.dataset.section === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  scheduled = false;
}
window.addEventListener('scroll', () => { if (!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); } }, { passive: true });
window.addEventListener('resize', updateScroll);
window.addEventListener('pageshow', updateScroll);
updateScroll();

// Content remains visible without JavaScript; only below-fold items are enhanced.
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); } });
  }, { threshold: .06 });
  document.querySelectorAll('.experience-row, .project-card, .background-grid').forEach(element => {
    if (element.getBoundingClientRect().top > window.innerHeight) {
      element.classList.add('reveal-ready');
      observer.observe(element);
    }
  });
  // Browser find and hash navigation must never strand hidden content.
  window.addEventListener('beforematch', () => document.querySelectorAll('.reveal-ready').forEach(el => el.classList.add('revealed')));
}

let statusTimeout;
document.querySelectorAll('[data-email]').forEach(button => {
  button.addEventListener('click', async () => {
    const status = document.querySelector('.copy-status');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(button.dataset.email);
      status.textContent = '이메일 주소를 복사했습니다.';
    } catch {
      status.textContent = `이메일 주소: ${button.dataset.email} — 주소를 선택해 복사해 주세요.`;
    }
    status.classList.add('visible');
    clearTimeout(statusTimeout);
    statusTimeout = setTimeout(() => status.classList.remove('visible'), 5000);
  });
});
