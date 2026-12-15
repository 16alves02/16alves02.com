(() => {
  const progress = document.querySelector('.case-reading-progress');
  const fill = progress?.querySelector('span');
  if (!progress || !fill) return;

  let frame = 0;

  const updateLabel = () => {
    progress.setAttribute(
      'aria-label',
      document.documentElement.lang === 'pt-PT' ? 'Progresso de leitura' : 'Reading progress',
    );
  };

  const updateProgress = () => {
    if (frame) window.cancelAnimationFrame(frame);

    frame = window.requestAnimationFrame(() => {
      const scrollableHeight = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const value = scrollableHeight > 0
        ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight))
        : 0;
      const percentage = Math.round(value * 100);

      fill.style.transform = `scaleX(${value})`;
      progress.setAttribute('aria-valuenow', String(percentage));
      progress.setAttribute('aria-valuetext', `${percentage}%`);
      frame = 0;
    });
  };

  updateLabel();
  new MutationObserver(updateLabel).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });

  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  window.addEventListener('pageshow', updateProgress);
  window.addEventListener('load', updateProgress, { once: true });
  updateProgress();
})();
