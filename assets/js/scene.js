// Страницы-сцены: «Проекты», «Сайд-проекты», «Контакты».
// Наведение на предмет меняет реплику героини (текст в data-say у ссылки), поворачивает
// её голову и оживляет сам предмет картинками из папки hover рядом со scene.webp.
(function () {
  const scene = document.querySelector('.cscene');
  const picture = scene.querySelector('img');
  const spots = [...scene.querySelectorAll('.chot')];

  /* ---- реплика ---- */
  const bubble = scene.querySelector('.cbubble');
  const greeting = bubble.textContent;
  const say = (text) => {
    bubble.textContent = text || greeting;
  };

  /* ---- взгляд: 9 кадров, 4 = прямо ---- */
  const gaze = scene.querySelector('.cgaze');
  const AHEAD = 4;
  let frame = AHEAD;
  function turn(next) {
    if (!gaze || next === frame) return;
    frame = next;
    gaze.style.backgroundPosition = `${(next % 3) * 50}% ${Math.floor(next / 3) * 50}%`;
  }
  function lookAt(x, y) {
    if (!gaze) return;
    const box = gaze.getBoundingClientRect();
    const dx = x - (box.left + box.width * 0.4);
    const dy = y - (box.top + box.height * 0.22);
    const near = box.width * 0.28;
    const column = dx < -near ? 0 : dx > near ? 2 : 1;
    const row = dy < -near * 0.7 ? 0 : dy > near * 0.9 ? 2 : 1;
    turn(row * 3 + column);
  }
  let idle;
  document.addEventListener('pointermove', (e) => {
    lookAt(e.clientX, e.clientY);
    clearTimeout(idle);
    idle = setTimeout(() => turn(AHEAD), 5000);
  });
  document.addEventListener('pointerleave', () => turn(AHEAD));

  /* ---- предметы ---- */
  // Место картинки на сцене в процентах: left, top, width, height.
  // lift: предмет приподнимается. frames: 4 кадра изменения; blink: в конце ещё и мигает.
  const OBJECTS = {
    bank: { box: [1.5, 44.92, 29.49, 33.01], lift: true },
    ai: { box: [33.46, 38.96, 32.49, 22.46], lift: true },
    car: { box: [67.97, 36.91, 29.49, 39.55], lift: true },
    articles: { box: [0, 36, 31, 40], blink: true },
    teach: { box: [74.5, 14, 24.5, 47], blink: true },
    vibe: { box: [23, 62, 57, 32], blink: true },
    phone: { box: [27, 37, 15, 26], blink: true },
    tg: { box: [41.5, 34, 14, 22] },
    behance: { box: [60, 14.5, 18, 24], blink: true },
    dribbble: { box: [57.5, 39, 19, 19], blink: true },
    li: { box: [77, 3, 22, 31], blink: true },
    dsg: { box: [77.5, 38.5, 21, 19], blink: true },
    resume: { box: [60, 62, 25, 37] },
  };
  const FRAMES = 4;
  const folder = (picture.dataset.pixelSrc || picture.getAttribute('src')).replace('scene.webp', 'hover/');

  function layer(className, file, [left, top, width, height]) {
    const img = document.createElement('img');
    img.className = className;
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    img.decoding = 'async';
    img.src = folder + file;
    img.style.cssText = `left:${left}%;top:${top}%;width:${width}%;height:${height}%`;
    return img;
  }

  const shade = document.createElement('div');
  shade.className = 'ldim';
  picture.after(shade);
  let top = shade; // верхняя из уже добавленных картинок

  /** Возвращает функцию, которая включает и выключает картинки предмета. */
  function addObject(key) {
    const { box, lift, blink } = OBJECTS[key];
    const layers = [];
    const plate = lift && layer('lplate', `${key}-bg.webp`, box);
    if (lift) {
      shade.before(plate);
      layers.push(layer('lift', `${key}.webp`, box));
    } else {
      for (let i = 0; i < FRAMES; i++) {
        layers.push(layer('lift lstate lfr', `${key}-${i + 1}.webp`, box));
        layers[i].style.setProperty('--i', i);
      }
      if (blink) {
        const last = layer('lift lstate lfx', `${key}-fx.webp`, box);
        last.style.setProperty('--i', FRAMES);
        layers.push(last);
      }
    }
    top.after(...layers);
    top = layers.at(-1);
    if (plate) layers.push(plate);
    return (on) => {
      layers.forEach((el) => el.classList.toggle('up', on));
      if (lift) shade.classList.toggle('on', on);
    };
  }

  for (const spot of spots) {
    const animate = addObject(spot.dataset.k);
    const on = () => {
      const box = spot.getBoundingClientRect();
      lookAt(box.left + box.width / 2, box.top + box.height / 2);
      say(spot.dataset.say);
      spot.classList.add('on');
      animate(true);
    };
    const off = () => {
      say();
      spot.classList.remove('on');
      animate(false);
    };
    spot.addEventListener('pointerenter', on);
    spot.addEventListener('pointerleave', off);
    spot.addEventListener('focus', on);
    spot.addEventListener('blur', off);
  }
})();
