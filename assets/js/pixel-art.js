// Чёткие пиксели на любом экране: рисунок сначала увеличивается в целое число раз
// без сглаживания, а браузер сглаживает только небольшой остаток.
// Подключается в <head>, чтобы успеть до загрузки картинок.
(function () {
  const PIXEL_ART =
    /assets\/img\/(about\/|.*\/hover\/|.*(scene|gaze|map-base|map-life-[ab]|room-[a-z]+)\.webp)/;
  const cache = new Map();

  function enlarge(src, times, done) {
    const key = `${src}|${times}`;
    if (cache.has(key)) return done(cache.get(key));
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth * times;
      canvas.height = image.naturalHeight * times;
      const context = canvas.getContext('2d');
      context.imageSmoothingEnabled = false;
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        cache.set(key, URL.createObjectURL(blob));
        done(cache.get(key));
      });
    };
    image.src = src;
  }

  /** Во сколько раз увеличить, или 0, если рисунок и так почти в натуральном размере. */
  function timesFor(shownWidth, ownWidth) {
    const factor = (shownWidth * devicePixelRatio) / ownWidth;
    return factor < 1.25 || factor >= 4.5 ? 0 : Math.ceil(factor);
  }

  function fitImage(img) {
    const src = img.dataset.pixelSrc || img.getAttribute('src');
    if (!src || !PIXEL_ART.test(src) || !img.naturalWidth) return;
    const shown = img.getBoundingClientRect().width || img.offsetWidth;
    if (!shown) return;
    const own = Number(img.dataset.pixelWidth) || img.naturalWidth;
    const times = timesFor(shown, own);
    if (!times) {
      if (img.dataset.pixelSrc && img.getAttribute('src') !== src) {
        img.src = src;
        img.style.imageRendering = '';
      }
      return;
    }
    if (Number(img.dataset.pixelTimes) === times) return;
    Object.assign(img.dataset, { pixelSrc: src, pixelWidth: own, pixelTimes: times });
    enlarge(src, times, (url) => {
      if (Number(img.dataset.pixelTimes) !== times) return;
      img.src = url;
      img.style.imageRendering = 'auto';
    });
  }

  /** Героиня, которая следит за курсором: лист 3×3 кадра лежит фоном блока .cgaze. */
  function fitGaze(el) {
    const src =
      el.dataset.pixelSrc || /url\("([^"]+gaze\.webp)"\)/.exec(getComputedStyle(el).backgroundImage)?.[1];
    const shown = el.getBoundingClientRect().width;
    if (!src || !shown) return;
    const sheet = new Image();
    sheet.onload = () => {
      const times = timesFor(shown, sheet.naturalWidth / 3);
      if (!times || Number(el.dataset.pixelTimes) === times) return;
      Object.assign(el.dataset, { pixelSrc: src, pixelTimes: times });
      enlarge(src, times, (url) => {
        el.style.backgroundImage = `url("${url}")`;
        el.style.imageRendering = 'auto';
      });
    };
    sheet.src = src;
  }

  function fitAll() {
    document.querySelectorAll('img').forEach(fitImage);
    document.querySelectorAll('.cgaze').forEach(fitGaze);
  }

  document.addEventListener(
    'load',
    ({ target }) => {
      if (target.tagName === 'IMG' && !target.src.startsWith('blob:')) fitImage(target);
    },
    true,
  );
  addEventListener('load', () => {
    fitAll();
    setTimeout(fitAll, 1600);
  });
  let timer;
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(fitAll, 200);
  });
})();
