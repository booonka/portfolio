// Прототипы внутри кейса нарисованы под фиксированную ширину (data-w × data-h).
// Если места меньше, уменьшаем их целиком, чтобы вёрстка не ломалась.
(function () {
  function fit() {
    document.querySelectorAll('.embox').forEach((box) => {
      const width = Number(box.dataset.w);
      const height = Number(box.dataset.h);
      const frame = box.querySelector('iframe');
      if (!box.clientWidth) return;
      if (box.clientWidth >= width) {
        frame.style.width = '100%';
        frame.style.transform = '';
        box.style.height = `${height}px`;
        return;
      }
      const scale = box.clientWidth / width;
      frame.style.width = `${width}px`;
      frame.style.height = `${height}px`;
      frame.style.transform = `scale(${scale})`;
      frame.style.transformOrigin = '0 0';
      box.style.height = `${Math.round(height * scale)}px`;
    });
  }
  fit();
  addEventListener('resize', fit);
  addEventListener('load', fit);
})();
