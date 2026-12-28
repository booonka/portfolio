// Подключается первым в <head> каждой страницы.
// 1. Запоминает язык. 2. На телефоне открывает обычную версию вместо игровой
//    (адрес берётся из data-phone) и не даёт загрузить тяжёлые картинки и прототипы.
// 3. На страницах с меню поверх рисунка сообщает стилям высоту меню: --navh.
(function () {
  const root = document.documentElement;
  const { kind, phone } = document.currentScript.dataset;
  const isTouchPhone =
    matchMedia('(hover:none) and (pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600;
  const isPhone = isTouchPhone || matchMedia('(max-width:560px)').matches;

  try {
    localStorage.setItem('site-lang', root.lang === 'en' ? 'en' : 'ru');
  } catch {
    // хранилище недоступно: язык просто не запомнится
  }

  if (kind === 'game') {
    if (isPhone && phone) {
      location.replace(phone);
      return;
    }
    const measureMenu = () => {
      const menu = document.querySelector('.secnav');
      if (menu) root.style.setProperty('--navh', Math.ceil(menu.getBoundingClientRect().bottom) + 'px');
    };
    document.addEventListener('DOMContentLoaded', measureMenu);
    addEventListener('load', measureMenu);
    addEventListener('resize', measureMenu);
  }

  if (!isPhone) return;
  root.classList.add('is-phone');
  if (!isTouchPhone) return;

  const MEDIA = 'iframe[src],img[src],video,source[src]';
  const strip = (el) => {
    if (el.tagName === 'VIDEO') {
      el.preload = 'none';
      return;
    }
    el.removeAttribute('src');
    el.removeAttribute('srcset');
  };
  new MutationObserver((changes) => {
    for (const { addedNodes } of changes) {
      for (const node of addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.matches(MEDIA)) strip(node);
        node.querySelectorAll(MEDIA).forEach(strip);
      }
    }
  }).observe(root, { childList: true, subtree: true });
})();
