// Existing page scripts toggle the menu; these controls make it easy to dismiss.
(() => {
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#nav');
  if (!menu || !nav) return;
  const close = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) close();
    else if (event.target.closest('#nav a')) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) { close(); menu.focus(); }
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 800) close(); });
})();

(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  // Animate individual pieces, keeping long sections and their contents readable.
  const selectors = [
    '.hero > *', '.discovery .issue', '.discovery .discover',
    'main h1', 'main h2', 'main article', '.light h2',
    '.cards > *', '.values > *', '.steps > *',
    '[class*="-card"]', '.footergrid > *'
  ];
  const elements = [...new Set(document.querySelectorAll(selectors.join(',')))];
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px -35px 0px' });

  elements.forEach(element => {
    // A nested reveal would delay its children twice; animate its parent instead.
    if (element.parentElement.closest('.reveal')) return;
    const siblings = [...element.parentElement.children];
    element.style.setProperty('--reveal-delay', `${Math.min(siblings.indexOf(element) % 4, 3) * 75}ms`);
    element.classList.add('reveal');
    observer.observe(element);
  });
  document.documentElement.classList.add('motion-ready');

  // Release the reveal styles after the entrance so hover effects remain active.
  document.addEventListener('animationend', event => {
    if (event.animationName === 'journal-reveal') {
      event.target.classList.remove('reveal', 'is-visible');
    }
  });

  // Keyboard users should never focus an invisible control.
  document.addEventListener('focusin', event => {
    const hidden = event.target.closest('.reveal:not(.is-visible)');
    if (hidden) {
      hidden.classList.add('is-visible');
      observer.unobserve(hidden);
    }
  });
})();
