// Главная страница игровой версии: вступление в комнате и карта, по которой ходит героиня.
// Тексты лежат в самой странице, в блоке <script id="journey-text">.
(function () {
  const T = JSON.parse(document.getElementById('journey-text').textContent);
  const IMG = '../../assets/img/journey/';
  const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const $ = (id) => document.getElementById(id);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  /* ================= ДАННЫЕ КАРТЫ ================= */
  // Все координаты в единицах карты: рисунок занимает 1659 × 948.
  const MAP_W = 1659;
  const MAP_H = 948;

  // board: табличка с названием (центр и размер), pin: остриё метки,
  // area: область клика, hover: место картинки, которая подпрыгивает при наведении,
  // stand: узел дороги, где останавливается героиня, act: её поза по прибытии.
  const PLACES = {
    about: {
      href: 'about',
      stand: 'home',
      act: 0,
      board: [482.8, 827.3, 62.6, 30.2],
      pin: [482.3, 795.2],
      area: [154.1, 610.3, 284.4, 213.3],
      hover: [123.1, 611.3, 324, 235.5],
    },
    resume: {
      href: 'experience',
      stand: 'resume',
      act: 2,
      board: [496.8, 187.9, 64.8, 30.2],
      pin: [495.3, 163.6],
      area: [201.5, 11.9, 260.7, 213.3],
      hover: [172.8, 15.1, 300.3, 205.2],
    },
    projects: {
      href: 'projects',
      stand: 'projects',
      act: 3,
      board: [977.5, 593, 62.6, 28.1],
      pin: [977.6, 559.4],
      area: [545.1, 284.4, 474, 296.2],
      hover: [544.4, 295.9, 483.9, 287.3],
    },
    side: {
      href: 'side-quests',
      stand: 'side',
      act: 1,
      board: [1363.1, 203.1, 60.5, 25.9],
      pin: [1360.4, 175.5],
      area: [1007.2, 5.9, 367.4, 231.1],
      hover: [1045.5, 0, 380.2, 248.4],
    },
    contacts: {
      href: 'contact',
      stand: 'contacts',
      act: 0,
      board: [1362, 668.6, 62.6, 28.1],
      pin: [1360.4, 641.2],
      area: [1303.5, 379.2, 183.7, 248.9],
      hover: [1220.5, 380.2, 308.9, 259.2],
    },
  };
  const KEYS = Object.keys(PLACES);

  // Дорога: точки и отрезки между ними.
  // prettier-ignore
  const NODES = {
    home: [376.8, 835.4], h1: [408.8, 871], h2: [468.1, 898.2], h3: [539.2, 891.1], h4: [622.1, 862.7],
    cj: [711, 829.5], b1: [663.6, 784.5], b2: [580.6, 746.6], b3: [503.6, 711], a1: [509.6, 663.6],
    a2: [474, 616.2], a3: [420.7, 586.6], a4: [402.9, 545.1], a5: [420.7, 503.6], a6: [468.1, 468.1],
    a7: [468.1, 432.5], a8: [414.8, 397], a9: [391.1, 367.4], a10: [432.5, 343.7], a11: [474, 314],
    a12: [474, 272.6], a13: [432.5, 246.5], resume: [373.3, 227.5], c1: [746.6, 805.8], c2: [788, 758.4],
    J2: [811.7, 711], y1: [788, 663.6], projects: [758.4, 610.3], d1: [865.1, 684.9], d2: [948, 670.7],
    d3: [1019.1, 687.3], d4: [1090.2, 716.9], d5: [1173.2, 718.1], d6: [1244.2, 693.2], d7: [1297.6, 651.8],
    contacts: [1350.9, 618.6], e1: [900.6, 622.1], e2: [1042.8, 622.1], e3: [1054.7, 533.2], e4: [1036.9, 462.2],
    e5: [989.5, 414.8], e6: [1013.2, 355.5], e7: [1042.8, 310.5], e8: [1102, 286.8], e9: [1173.2, 274.9],
    e10: [1238.3, 267.8], e11: [1285.7, 242.9], side: [1309.4, 227.5],
  };
  // prettier-ignore
  const ROADS = [
    ['home', 'h1'], ['h1', 'h2'], ['h2', 'h3'], ['h3', 'h4'], ['h4', 'cj'], ['cj', 'b1'],
    ['b1', 'b2'], ['b2', 'b3'], ['b3', 'a1'], ['a1', 'a2'], ['a2', 'a3'], ['a3', 'a4'],
    ['a4', 'a5'], ['a5', 'a6'], ['a6', 'a7'], ['a7', 'a8'], ['a8', 'a9'], ['a9', 'a10'],
    ['a10', 'a11'], ['a11', 'a12'], ['a12', 'a13'], ['a13', 'resume'], ['cj', 'c1'], ['c1', 'c2'],
    ['c2', 'J2'], ['J2', 'y1'], ['y1', 'projects'], ['J2', 'd1'], ['d1', 'd2'], ['d2', 'd3'],
    ['d3', 'd4'], ['d4', 'd5'], ['d5', 'd6'], ['d6', 'd7'], ['d7', 'contacts'], ['projects', 'e1'],
    ['e1', 'e2'], ['e2', 'e3'], ['e3', 'e4'], ['e4', 'e5'], ['e5', 'e6'], ['e6', 'e7'],
    ['e7', 'e8'], ['e8', 'e9'], ['e9', 'e10'], ['e10', 'e11'], ['e11', 'side'],
  ];

  // Листы кадров: размер кадра, сетка и масштаб на карте.
  const HERO = { w: 168 * 0.55, h: 235 * 0.55, cols: 4, rows: 5 };
  const CAT = { w: 235 * 0.3, h: 246 * 0.3, cols: 4, rows: 4 };

  const hrefOf = (key) => `../${PLACES[key].href}/index.html`;

  /* ================= ВСТУПЛЕНИЕ ================= */
  const intro = $('intro');
  const map = $('map');
  const bubble = $('bubble');
  const text = $('txt');
  const greet = $('greet');
  const controls = $('ui');
  const poses = { ready: $('p-ready'), empty: $('p-empty') };
  const STEPS = [
    { greet: true, speed: 22 },
    { pose: 'ready', speed: 17 },
  ];
  let step = 0;
  let typing = null;

  $('who').append(T.who, el('small', '', T.role));

  function setPose(name) {
    for (const key in poses) poses[key].classList.toggle('on', key === name);
  }
  function button(label, onClick) {
    const node = el('button', 'btn', label);
    node.onclick = (e) => {
      e.stopPropagation();
      onClick();
    };
    return node;
  }
  function stopTyping() {
    clearInterval(typing);
    typing = null;
  }
  function finishTyping() {
    stopTyping();
    text.textContent = T.lines[step];
  }
  function restartAnimation(node) {
    node.style.animation = 'none';
    void node.offsetWidth;
    node.style.animation = '';
  }
  function showStep() {
    const isLast = step === STEPS.length - 1;
    const line = T.lines[step];
    setPose(STEPS[step].pose);
    greet.hidden = !STEPS[step].greet;
    greet.textContent = T.greet;
    controls.innerHTML = '';
    restartAnimation(bubble);
    if (reducedMotion) {
      text.textContent = line;
    } else {
      let shown = 0;
      stopTyping();
      text.textContent = '';
      typing = setInterval(() => {
        shown++;
        text.textContent = line.slice(0, shown);
        text.append(el('span', 'caret'));
        if (shown >= line.length) finishTyping();
      }, STEPS[step].speed);
    }
    if (isLast) {
      controls.append(button(T.go, goToMap));
    } else {
      const dots = el('span', 'dots');
      STEPS.forEach((_, i) => dots.append(el('b', i === step ? 'on' : '')));
      controls.append(button(`${T.next} ▶`, advance), dots);
    }
  }
  function advance() {
    if (typing) return finishTyping();
    if (step === STEPS.length - 1) return goToMap();
    step++;
    showStep();
  }
  function skipIntro() {
    stopTyping();
    openMap(false);
  }
  function goToMap() {
    stopTyping();
    if (reducedMotion) return openMap(false);
    setPose('empty');
    intro.classList.add('leave');
    setTimeout(() => openMap(true), 150);
  }
  bubble.addEventListener('click', advance);
  document.addEventListener('keydown', (e) => {
    if (!map.hidden) return;
    if (e.key === 'Escape') {
      skipIntro();
    } else if (['Enter', ' ', 'ArrowRight'].includes(e.key)) {
      if (['A', 'BUTTON'].includes(document.activeElement?.tagName)) return;
      e.preventDefault();
      advance();
    }
  });

  /* ================= МЕНЮ ================= */
  // Одно и то же меню стоит и на карте, и во вступлении.
  (function buildMenu() {
    const nav = $('nav');
    const link = (className, label, href) => {
      const a = el('a', className, label);
      a.href = href;
      nav.append(a);
      return a;
    };
    const brand = el('div', 'brand', T.brand);
    brand.append(el('small', '', T.role));
    nav.append(brand);
    link('cur', T.toMap, '#map').setAttribute('aria-current', 'page');
    KEYS.forEach((key) => link('', T.places[key].name, hrefOf(key)));
    link('mode', T.classic, '../classic/index.html');
    link('', T.other.toUpperCase(), `../../${T.other}/journey/index.html#map`).setAttribute(
      'hreflang',
      T.other,
    );

    const copy = nav.cloneNode(true);
    copy.id = 'nav0';
    copy.setAttribute('aria-label', T.title);
    const toMap = copy.querySelector('.cur');
    toMap.removeAttribute('aria-current');
    toMap.onclick = (e) => {
      e.preventDefault();
      skipIntro();
    };
    intro.append(copy);
  })();

  /* ================= КАРТА ================= */
  const mapbox = $('mapbox');
  const heroEl = $('hero');
  const catEl = $('cat');
  const hint = $('hint');
  const message = $('mb');
  let unit = 1; // сколько пикселей экрана в одной единице карты
  let camera = 0;

  hint.textContent = T.hint;

  const layers = {};
  for (const key of KEYS) {
    const picture = (className, file) => {
      const img = el('img', className);
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      img.src = `${IMG}hover/${file}.webp`;
      $('buildings').append(img);
      return img;
    };
    const plate = picture('jplate', `${key}-bg`);
    const building = picture('jlift', key);

    const sign = el('div', 'sign');
    sign.innerHTML = T.places[key].sign;
    $('signs').append(sign);

    const pin = el('div', 'pin');
    const pinImg = el('img');
    pinImg.src = `${IMG}pin-idle.png`;
    pinImg.alt = '';
    pin.append(pinImg);
    $('pins').append(pin);

    const spot = el('button', 'hs');
    spot.setAttribute('aria-label', `${T.places[key].name} — ${T.places[key].about}`);
    const highlight = (on) => {
      [plate, building, sign].forEach((node) => node.classList.toggle('on', on));
      pinImg.src = `${IMG}${on ? 'pin-hover' : 'pin-idle'}.png`;
    };
    spot.onmouseenter = spot.onfocus = () => highlight(true);
    spot.onmouseleave = spot.onblur = () => highlight(false);
    spot.onclick = () => goTo(key);
    $('hots').append(spot);

    layers[key] = { plate, building, sign, pin, spot };
  }

  const viewWidth = () => map.clientWidth || innerWidth;
  const viewHeight = () => map.clientHeight || innerHeight;

  function place(node, [x, y, w, h]) {
    Object.assign(node.style, {
      left: `${x * unit}px`,
      top: `${y * unit}px`,
      width: `${w * unit}px`,
      height: `${h * unit}px`,
    });
  }

  /** Подбирает размер текста, чтобы название уместилось на табличке. */
  function fitSign(sign, [, , w, h]) {
    const size = 10.8 * unit;
    sign.style.fontSize = `${size}px`;
    const range = document.createRange();
    range.selectNodeContents(sign);
    const box = range.getBoundingClientRect();
    const ratio = Math.min(1, (w * unit * 0.95) / box.width, (h * unit * 0.92) / box.height);
    if (ratio < 1) sign.style.fontSize = `${size * ratio}px`;
  }

  function layout() {
    const vw = viewWidth();
    const vh = viewHeight();
    const isPortrait = vw / vh < 0.85;
    // Карта закрывает всё окно, но не крупнее, чем нужно, чтобы были видны все места.
    const cover = Math.max(vw / MAP_W, vh / MAP_H);
    const contain = Math.min(vw / 1370, vh / 740);
    unit = isPortrait ? Math.min(vw / 520, (vh * 0.85) / MAP_H) : Math.min(cover, contain);

    mapbox.style.width = `${MAP_W * unit}px`;
    mapbox.style.height = `${MAP_H * unit}px`;
    mapbox.style.setProperty('--u', `${unit}px`);
    moveCamera(true);

    for (const key of KEYS) {
      const { board, pin, area, hover } = PLACES[key];
      const layer = layers[key];
      place(layer.spot, area);
      place(layer.sign, board);
      fitSign(layer.sign, board);
      place(layer.plate, hover);
      place(layer.building, hover);
      layer.pin.style.left = `${pin[0] * unit}px`;
      layer.pin.style.top = `${pin[1] * unit}px`;
      layer.pin.style.width = `${46 * unit}px`;
    }
    for (const [node, sheet] of [
      [heroEl, HERO],
      [catEl, CAT],
    ]) {
      node.style.width = `${sheet.w * unit}px`;
      node.style.height = `${sheet.h * unit}px`;
      node.style.backgroundSize = `${sheet.cols * sheet.w * unit}px ${sheet.rows * sheet.h * unit}px`;
    }
    draw();
    if (!message.hidden) placeMessage();
  }
  addEventListener('resize', () => {
    if (!map.hidden) layout();
  });

  /* ---- героиня и кошка ---- */
  const hero = { x: NODES.home[0], y: NODES.home[1], dir: 'down', mode: 'idle', frame: 0, act: 0 };
  const cat = { x: hero.x - 60, y: hero.y + 12, dir: 'right', mode: 'sit', frame: 0, idle: 0 };
  const WALK_ROW = { down: 0, up: 1, right: 2, left: 2 };

  function drawActor(node, sheet, actor, row, col) {
    const w = sheet.w * unit;
    const h = sheet.h * unit;
    const mirrored = actor.mode === 'walk' && actor.dir === 'left';
    node.style.backgroundPosition = `-${col * w}px -${row * h}px`;
    node.style.transform = `translate(${actor.x * unit - w / 2}px,${actor.y * unit - h}px)${mirrored ? ' scaleX(-1)' : ''}`;
    node.style.zIndex = Math.round(actor.y);
  }
  function draw() {
    if (hero.mode === 'walk') drawActor(heroEl, HERO, hero, WALK_ROW[hero.dir], hero.frame % 4);
    else if (hero.mode === 'act') drawActor(heroEl, HERO, hero, 4, hero.act);
    else drawActor(heroEl, HERO, hero, 3, hero.frame % 4);

    if (cat.mode === 'walk') drawActor(catEl, CAT, cat, WALK_ROW[cat.dir], cat.frame % 4);
    else drawActor(catEl, CAT, cat, 3, { sit: 0, tail: 1, stretch: 2, sleep: 3 }[cat.mode]);
  }
  function direction(dx, dy) {
    if (Math.abs(dx) > Math.abs(dy) * 1.1) return dx > 0 ? 'right' : 'left';
    return dy > 0 ? 'down' : 'up';
  }

  /* ---- маршрут ---- */
  const neighbours = {};
  for (const [a, b] of ROADS) {
    (neighbours[a] ??= []).push(b);
    (neighbours[b] ??= []).push(a);
  }
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  /** Кратчайший путь по дорогам (алгоритм Дейкстры). */
  function route(from, to) {
    const best = { [from]: 0 };
    const previous = {};
    const queue = [from];
    while (queue.length) {
      queue.sort((a, b) => best[a] - best[b]);
      const node = queue.shift();
      if (node === to) break;
      for (const next of neighbours[node]) {
        const length = best[node] + distance(NODES[node], NODES[next]);
        if (best[next] === undefined || length < best[next]) {
          best[next] = length;
          previous[next] = node;
          queue.push(next);
        }
      }
    }
    const path = [to];
    while (path[0] !== from) path.unshift(previous[path[0]]);
    return path;
  }
  function nearestNode() {
    const here = [hero.x, hero.y];
    return Object.keys(NODES).reduce((a, b) => (distance(NODES[b], here) < distance(NODES[a], here) ? b : a));
  }

  const SPEED = reducedMotion ? 900 : 250;
  let walk = null;
  let currentNode = 'home';
  let trail = [];

  function goTo(key) {
    message.hidden = true;
    hint.style.opacity = 0;
    const target = PLACES[key].stand;
    const path = route(walk ? nearestNode() : currentNode, target).map((name) => NODES[name]);
    const points = [[hero.x, hero.y], ...path];
    if (points.length > 2 && distance(points[0], points[1]) < 3) points.splice(1, 1);
    walk = { points, next: 1, key, target };
    hero.mode = 'walk';
  }
  function arrive() {
    const { key, target } = walk;
    walk = null;
    currentNode = target;
    Object.assign(hero, { mode: 'act', act: PLACES[key].act, dir: 'down' });
    showMessage(T.places[key].about, hrefOf(key));
  }

  /* ---- реплика на карте ---- */
  function showMessage(line, href) {
    message.hidden = false;
    message.innerHTML = '';
    message.append(el('p', '', line));
    if (href) {
      const row = el('div', 'row');
      const open = el('a', 'btn', `${T.open} →`);
      open.href = href;
      row.append(open);
      message.append(row);
      setTimeout(() => open.focus({ preventScroll: true }), 50);
    }
    const close = el('button', 'x');
    close.type = 'button';
    close.setAttribute('aria-label', T.close);
    close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    close.onclick = () => {
      message.hidden = true;
    };
    message.append(close);
    restartAnimation(message);
    placeMessage();
  }
  function placeMessage() {
    const w = message.offsetWidth;
    const vw = viewWidth();
    const heroX = hero.x * unit;
    const heroY = hero.y * unit;
    const viewLeft = Math.max(0, mapbox.clientWidth / 2 - vw / 2 - camera);
    const viewRight = Math.min(mapbox.clientWidth, viewLeft + vw);
    const left = Math.max(viewLeft + 8, Math.min(viewRight - w - 8, heroX - w / 2));
    const above = heroY - HERO.h * unit - message.offsetHeight - 18;
    const below = above < 56;
    message.style.left = `${left}px`;
    message.style.top = `${below ? heroY + 14 : above}px`;
    message.style.setProperty('--tx', `${heroX - left}px`);
    message.classList.toggle('below', below);
  }

  /** Если карта шире окна, она плавно едет за героиней. */
  function moveCamera(snap) {
    const limit = Math.max(0, (MAP_W * unit - viewWidth()) / 2);
    const target = limit <= 1 ? 0 : Math.max(-limit, Math.min(limit, (MAP_W / 2 - hero.x) * unit));
    const before = camera;
    camera = snap ? target : camera + (target - camera) * 0.12;
    if (Math.abs(target - camera) < 0.4) camera = target;
    if (camera === before && !snap) return;
    mapbox.style.setProperty('--cx', `${camera}px`);
    if (!message.hidden && message.offsetWidth) placeMessage();
  }

  /* ---- движение ---- */
  let last = 0;
  let heroTime = 0;
  let catTime = 0;

  function moveHero(dt) {
    heroTime += dt;
    if (!walk) {
      if (heroTime > 0.34) {
        heroTime = 0;
        if (hero.mode === 'idle') hero.frame++;
      }
      return;
    }
    const [x, y] = walk.points[walk.next];
    const dx = x - hero.x;
    const dy = y - hero.y;
    const left = Math.hypot(dx, dy);
    const stride = SPEED * dt;
    if (left <= stride) {
      hero.x = x;
      hero.y = y;
      walk.next++;
      if (walk.next >= walk.points.length) arrive();
    } else {
      hero.x += (dx / left) * stride;
      hero.y += (dy / left) * stride;
      hero.dir = direction(dx, dy);
    }
    trail.push([hero.x, hero.y]);
    if (trail.length > 4000) trail.splice(0, 500);
    if (heroTime > 0.11) {
      heroTime = 0;
      hero.frame++;
    }
  }

  /** Кошка идёт по следу героини чуть позади, а на стоянке занимается своими делами. */
  function moveCat(dt) {
    let target = [hero.x - 55, hero.y + 10];
    if (trail.length > 1) {
      const gap = walk ? 62 : 50;
      let i = trail.length - 1;
      for (let passed = 0; i > 0 && passed < gap; i--) passed += distance(trail[i], trail[i - 1]);
      target = trail[i];
    }
    const dx = target[0] - cat.x;
    const dy = target[1] - cat.y;
    const left = Math.hypot(dx, dy);
    catTime += dt;
    if (left > 3) {
      const stride = Math.min(left, SPEED * 1.05 * dt);
      cat.x += (dx / left) * stride;
      cat.y += (dy / left) * stride;
      cat.mode = 'walk';
      cat.dir = direction(dx, dy);
      cat.idle = 0;
      if (catTime > 0.12) {
        catTime = 0;
        cat.frame++;
      }
      return;
    }
    cat.idle += dt;
    if (cat.idle > 9) cat.mode = 'sleep';
    else if (Math.floor(cat.idle * 10) % 38 > 32) cat.mode = 'tail';
    else if (cat.idle > 5 && cat.idle < 6.2) cat.mode = 'stretch';
    else cat.mode = 'sit';
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (map.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    moveHero(dt);
    moveCat(dt);
    draw();
    moveCamera(false);
  }
  requestAnimationFrame(tick);

  /* ---- вход на карту ---- */
  function openMap(slide) {
    map.hidden = false;
    map.classList.add('show');
    Object.assign(hero, { mode: 'act', act: 0 });
    layout();
    const arrived = () => {
      intro.hidden = true;
      showMessage(T.start);
    };
    if (!slide) return arrived();
    map.classList.add('slidein');
    void map.offsetWidth;
    map.classList.add('sliding');
    intro.classList.add('slide');
    setTimeout(() => {
      map.classList.remove('slidein', 'sliding');
      arrived();
    }, 800);
  }

  if (location.hash === '#map') openMap(false);
  else showStep();
})();
