(() => {
  const slider = document.querySelector('.hero-carousel');
  if (!slider) return;
  const slides = [...slider.querySelectorAll('.hero-slide')];
  const count = slider.querySelector('.hero-slider-count');
  const pause = slider.querySelector('[data-hero-pause]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, timer, paused = motion.matches;
  const show = index => {
    current = (index + slides.length) % slides.length;
    slider.closest('.hero').dataset.slide = String(current + 1);
    slides.forEach((slide, i) => { slide.hidden = i !== current; });
    count.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  };
  const stop = () => clearInterval(timer);
  const start = () => { stop(); if (!paused && !motion.matches && !document.hidden) timer = setInterval(() => show(current + 1), 4000); };
  slider.querySelector('[data-hero-prev]').addEventListener('click', () => { show(current - 1); start(); });
  slider.querySelector('[data-hero-next]').addEventListener('click', () => { show(current + 1); start(); });
  pause.addEventListener('click', () => { paused = !paused; pause.textContent = paused ? '▶' : '❚❚'; pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow'); pause.setAttribute('aria-pressed', String(paused)); start(); });
  document.addEventListener('visibilitychange', start);
  motion.addEventListener('change', () => { if (motion.matches) { paused = true; pause.textContent = '▶'; pause.setAttribute('aria-label', 'Play slideshow'); pause.setAttribute('aria-pressed', 'true'); } start(); });
  if (paused) { pause.textContent = '▶'; pause.setAttribute('aria-label', 'Play slideshow'); pause.setAttribute('aria-pressed', 'true'); }
  show(0); start();
})();
