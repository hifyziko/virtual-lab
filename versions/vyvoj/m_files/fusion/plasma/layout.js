(() => {
  'use strict';
  const root = document.documentElement;
  const width = 1360;
  const plasmaHeight = 820;
  const inset = 8;

  function fit() {
    const viewportWidth = root.clientWidth || innerWidth;
    const height = document.body?.dataset.fusionPage === 'fu07-plazma' ? plasmaHeight : 820;
    const widthScale = (viewportWidth - 2 * inset) / width;
    const heightScale = (innerHeight - 2 * inset) / height;
    const scale = Math.max(.01, Math.min(widthScale, heightScale));

    root.style.setProperty('--plasma-width', width + 'px');
    root.style.setProperty('--plasma-height', height + 'px');
    root.style.setProperty('--fusion-fit', String(scale));
  }

  fit();
  addEventListener('load', fit);
  addEventListener('resize', fit);
  document.addEventListener('fullscreenchange', fit);
})();
