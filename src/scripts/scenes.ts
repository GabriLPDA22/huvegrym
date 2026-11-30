/**
 * Escenas ligadas al scroll y vuelo de la mariposa.
 *
 * Sin librerías. Un único bucle (rAF bajo demanda) que:
 *  1. Escribe el progreso de cada escena visible en variables CSS. El CSS de cada
 *     sección deriva de ellas sus transform/opacity (los resuelve la GPU).
 *       --sp  progreso del tramo fijado (sticky): 0 al fijarse → 1 al soltarse
 *       --se  entrada: 0 con el borde superior abajo del todo → 1 arriba del todo
 *       --sv  recorrido completo: 0 al asomar → 1 al salir por arriba
 *  2. Mueve el dibujo del logo (capa fija) por una curva continua que pasa por
 *     las «perchas» repartidas por la página.
 *
 * Las secciones fijadas son `position: sticky` (CSS): el layout no depende de este
 * script. Solo se leen rectángulos (getBoundingClientRect) y se escriben estilos en
 * fases separadas, sin forzar layouts intermedios.
 *
 * Perchas: <i class="perch" data-perch="r s"> (rotación en grados y escala).
 *   data-perch-t   en una escena fijada ([data-pin]), progreso de llegada (0–1)
 *   data-perch-vy  si no, altura del viewport (0–1) a la que se llega (0.42)
 *   data-perch-o   opacidad (0 para hacerla aparecer o desaparecer)
 *   data-perch-face  1 mira a la derecha, -1 a la izquierda
 */

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface Perch {
  el: HTMLElement;
  at: number;
  /** Posición en pantalla al llegar */
  x: number;
  y: number;
  r: number;
  s: number;
  o: number;
  face: number;
}

interface Scene {
  el: HTMLElement;
  sp: string;
  se: string;
  sv: string;
}

const fmt = (v: number) => v.toFixed(4);

export function initScenes() {
  const sceneEls = [...document.querySelectorAll<HTMLElement>('[data-scene]')];
  const flight = document.querySelector<HTMLElement>('[data-flight]');
  if (!sceneEls.length && !flight) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let vw = innerWidth;
  let vh = innerHeight;
  let raf = 0;
  let last = 0;

  // ---------------------------------------------------------------- Escenas
  const active = new Set<Scene>();
  const scenes = new Map<Element, Scene>();
  sceneEls.forEach((el) => scenes.set(el, { el, sp: '', se: '', sv: '' }));

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const scene = scenes.get(e.target);
        if (!scene) continue;
        if (e.isIntersecting) active.add(scene);
        else active.delete(scene);
      }
      request();
    },
    // Se activan con media pantalla de antelación: el primer valor ya está
    // escrito cuando la escena asoma (sin un fotograma en su estado final).
    { rootMargin: '50% 0px 50% 0px' },
  );
  sceneEls.forEach((el) => io.observe(el));

  const updateScenes = () => {
    // Fase de lectura
    const rects = [...active].map((s) => s.el.getBoundingClientRect());
    // Fase de escritura
    let i = 0;
    for (const s of active) {
      const r = rects[i++]!;
      const pin = r.height - vh;
      const sp = fmt(pin > 0 ? clamp01(-r.top / pin) : r.top <= 0 ? 1 : 0);
      const se = fmt(clamp01((vh - r.top) / vh));
      const sv = fmt(clamp01((vh - r.top) / (r.height + vh)));
      if (sp !== s.sp) s.el.style.setProperty('--sp', (s.sp = sp));
      if (se !== s.se) s.el.style.setProperty('--se', (s.se = se));
      if (sv !== s.sv) s.el.style.setProperty('--sv', (s.sv = sv));
    }
  };

  // ---------------------------------------------------------------- Mariposa
  // Trayectoria: UNA curva continua (Catmull-Rom centrípeta) que pasa por todas
  // las perchas, en coordenadas de pantalla, parametrizada por el scroll. Sin
  // paradas ni tramos independientes: un solo trazo. Cada percha aporta el punto
  // de la pantalla donde está su marca en el momento de llegar.
  const body = flight?.querySelector<HTMLElement>('[data-flight-body]');
  const turn = flight?.querySelector<HTMLElement>('[data-flight-turn]');
  const wings = flight?.querySelector<HTMLElement>('[data-flight-wings]');
  const markers = [...document.querySelectorAll<HTMLElement>('[data-perch]')];
  let perches: Perch[] = [];
  let flap: Animation | undefined;
  let flapRate = 0;
  let ready = false;
  // Scroll suavizado: con la rueda del ratón el scroll llega a saltos; la curva
  // se evalúa en este valor para que el trazo sea continuo.
  let sm = 0;
  const cur = { x: 0, y: 0, r: 0, s: 1, o: 0, face: -1, faceTarget: -1 };
  let placed = false;

  // Medidas de cada percha relativas a su sección. Las secciones con
  // content-visibility vuelven a «dormirse» al salir de pantalla, así que cada
  // percha se mide una vez, cuando su sección se acerca (ver perchIO), y se
  // guarda. Así nunca se fuerza el layout de toda la página de golpe.
  interface Rel {
    off: number; // distancia desde el inicio de la sección (llegada o marca)
    x: number;
    y: number | null; // null: percha normal (llega a la altura vy de la pantalla)
    hidden: boolean;
  }
  const cache = new Map<HTMLElement, Rel>();
  // Contenedores con content-visibility: auto (ver global.css)
  const SKIPPABLE = '.page-home main > section, .ribbon';
  const canCheck = 'checkVisibility' in Element.prototype;
  const secOf = (el: HTMLElement) => el.closest<HTMLElement>(SKIPPABLE);
  const isSkipped = (el: HTMLElement) =>
    canCheck && !!secOf(el) && !el.checkVisibility({ contentVisibilityAuto: true });

  const measureOne = (el: HTMLElement, sy: number) => {
    const sec = secOf(el);
    // Una sección dormida no tiene layout (sus perchas medirían 0): se despierta
    // solo durante la medida. Es una sección, no la página, y ocurre mientras
    // aún está a una o dos pantallas de distancia.
    const asleep = !!sec && isSkipped(el);
    if (asleep) sec.style.contentVisibility = 'visible';
    try {
      measureRaw(el, sec, sy);
    } finally {
      if (asleep) sec.style.contentVisibility = '';
    }
  };

  const measureRaw = (el: HTMLElement, sec: HTMLElement | null, sy: number) => {
    const base = sec ? sec.getBoundingClientRect().top + sy : 0;
    if (el.getClientRects().length === 0) {
      cache.set(el, { off: 0, x: 0, y: null, hidden: true }); // oculta en este tamaño
      return;
    }
    const mr = el.getBoundingClientRect();
    const pin = el.closest<HTMLElement>('[data-pin]');
    const t = el.dataset.perchT;
    if (pin && t !== undefined && isPinned(pin)) {
      // Escena fijada: la marca no se mueve mientras dura la fijación
      const pr = pin.getBoundingClientRect();
      const st = pin.querySelector<HTMLElement>('[data-sticky]')!.getBoundingClientRect();
      cache.set(el, { off: pr.top + sy + (pr.height - vh) * Number(t) - base, x: mr.left, y: mr.top - st.top, hidden: false });
    } else {
      cache.set(el, { off: mr.top + sy - base, x: mr.left, y: null, hidden: false });
    }
  };

  const measure = () => {
    vw = innerWidth;
    vh = innerHeight;
    if (!ready) return;
    const sy = scrollY;
    const max = document.documentElement.scrollHeight - vh;
    perches = markers
      .map((el): Perch | null => {
        const [r = 0, s = 1] = (el.dataset.perch ?? '').split(' ').map(Number);
        const t = el.dataset.perchT;
        const vy = Number(el.dataset.perchVy ?? 0.42);
        const sec = secOf(el);
        // Fuera de las secciones (footer) la posición depende de todo lo de
        // arriba: se mide siempre (no está en content-visibility, es barato)
        if (!sec) cache.delete(el);
        let rel = cache.get(el);
        if (!rel && !isSkipped(el)) {
          measureOne(el, sy);
          rel = cache.get(el);
        }
        const secRect = sec?.getBoundingClientRect();
        const base = secRect ? secRect.top + sy : 0;
        let at: number;
        let x: number;
        let y: number;
        if (rel) {
          if (rel.hidden) return null;
          at = rel.y === null ? base + rel.off - vh * vy : base + rel.off;
          at = Math.min(Math.max(at, 0), max);
          x = rel.x;
          y = rel.y ?? base + rel.off - at;
        } else {
          // Aún sin medir: estimación con la caja de la sección
          at = base + (secRect?.height ?? 0) * (t !== undefined ? Number(t) : 0.4) - vh * vy;
          at = Math.min(Math.max(at, 0), max);
          x = vw * 0.6;
          y = vh * vy;
        }
        return { el, at, x, y, r, s, o: Number(el.dataset.perchO ?? 1), face: Number(el.dataset.perchFace ?? 0) };
      })
      .filter((p): p is Perch => p !== null)
      .sort((a, b) => a.at - b.at);
    request();
  };

  // Mide las perchas de una sección cuando está a menos de dos pantallas
  const perchIO = new IntersectionObserver(
    (entries) => {
      if (!ready) return;
      let changed = false;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        for (const el of markers) {
          if (secOf(el) === e.target && !cache.has(el)) {
            measureOne(el, scrollY);
            changed = true;
          }
        }
      }
      if (changed) measure();
    },
    { rootMargin: '200% 0px 200% 0px' },
  );
  const observePerches = () => {
    perchIO.disconnect();
    new Set(markers.map(secOf).filter((x): x is HTMLElement => !!x)).forEach((sec) => perchIO.observe(sec));
  };

  const isPinned = (pin: HTMLElement) => {
    const sticky = pin.querySelector<HTMLElement>('[data-sticky]');
    return !!sticky && getComputedStyle(sticky).position === 'sticky';
  };

  /** Punto de la curva en el tramo i (entre perchas i e i+1), u ∈ [0,1]. */
  const point = (i: number, u: number): [number, number] => {
    const n = perches.length;
    const P = (k: number): [number, number] => {
      // Extremos reflejados para que la curva empiece y acabe sin tirones
      if (k < 0) {
        const a = perches[0]!;
        const b = perches[Math.min(1, n - 1)]!;
        return [2 * a.x - b.x, 2 * a.y - b.y];
      }
      if (k >= n) {
        const a = perches[n - 1]!;
        const b = perches[Math.max(n - 2, 0)]!;
        return [2 * a.x - b.x, 2 * a.y - b.y];
      }
      return [perches[k]!.x, perches[k]!.y];
    };
    const p0 = P(i - 1);
    const p1 = P(i);
    const p2 = P(i + 1);
    const p3 = P(i + 2);
    // Catmull-Rom centrípeta (alfa 0,5): sin bucles ni picos entre puntos cercanos
    const d = (a: [number, number], b: [number, number]) =>
      Math.max(Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])), 1e-3);
    const t0 = 0;
    const t1 = t0 + d(p0, p1);
    const t2 = t1 + d(p1, p2);
    const t3 = t2 + d(p2, p3);
    const t = t1 + (t2 - t1) * u;
    const mix = (a: [number, number], b: [number, number], ta: number, tb: number): [number, number] => {
      const k = (t - ta) / (tb - ta);
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    };
    const a1 = mix(p0, p1, t0, t1);
    const a2 = mix(p1, p2, t1, t2);
    const a3 = mix(p2, p3, t2, t3);
    const b1 = mix(a1, a2, t0, t2);
    const b2 = mix(a2, a3, t1, t3);
    return mix(b1, b2, t1, t2);
  };

  const updateFlight = (dt: number) => {
    if (!ready || !body || !turn || perches.length === 0) return false;
    const target = scrollY;
    if (!placed) sm = target;
    sm += (target - sm) * (1 - Math.exp(-dt / 110));
    if (Math.abs(target - sm) < 0.3) sm = target;

    const n = perches.length;
    let i = perches.findIndex((p) => p.at > sm) - 1;
    if (i === -2) i = n - 1; // pasada la última
    let u: number;
    if (i < 0) {
      i = 0;
      u = 0;
    } else if (i >= n - 1) {
      i = Math.max(n - 2, 0);
      u = n > 1 ? 1 : 0;
    } else {
      u = (sm - perches[i]!.at) / (perches[i + 1]!.at - perches[i]!.at);
    }
    const a = perches[i]!;
    const b = perches[Math.min(i + 1, n - 1)]!;
    const [tx, ty] = n > 1 ? point(i, u) : [a.x, a.y];
    // Dirección del trazo (diferencia finita sobre la misma curva)
    const [nx, ny] = n > 1 ? point(i, Math.min(u + 0.02, 1)) : [tx, ty];
    const [px, py] = n > 1 ? point(i, Math.max(u - 0.02, 0)) : [tx, ty];
    const vx = nx - px;
    const vy = ny - py;
    const speed = Math.hypot(vx, vy);

    // Mira hacia donde avanza; con histéresis para no girar por nada
    if (speed > 2 && Math.abs(vx) > speed * 0.3) cur.faceTarget = Math.sign(vx);
    else if (!placed && (a.face || b.face)) cur.faceTarget = a.face || b.face;

    const kp = 1 - Math.exp(-dt / 60);
    const kf = 1 - Math.exp(-dt / 240);
    if (!placed) {
      Object.assign(cur, { x: tx, y: ty, s: lerp(a.s, b.s, u), o: lerp(a.o, b.o, u), face: cur.faceTarget });
      placed = true;
    }
    const prevX = cur.x;
    const prevY = cur.y;
    cur.x += (tx - cur.x) * kp;
    cur.y += (ty - cur.y) * kp;
    cur.face += (cur.faceTarget - cur.face) * kf;
    // Se inclina al subir o bajar, sin pasarse
    const climb = speed > 2 ? -vy / speed : 0;
    const tilt = climb * 16 * -cur.face;
    cur.r += (lerp(a.r, b.r, u) + tilt - cur.r) * kp;
    cur.s += (lerp(a.s, b.s, u) - cur.s) * kp;
    cur.o += (lerp(a.o, b.o, u) - cur.o) * kp;

    body.style.transform = `translate3d(${cur.x.toFixed(1)}px,${cur.y.toFixed(1)}px,0) rotate(${cur.r.toFixed(2)}deg) scale(${cur.s.toFixed(3)})`;
    body.style.opacity = cur.o.toFixed(3);
    turn.style.transform = `rotateY(${(((cur.face + 1) / 2) * 180).toFixed(1)}deg)`;

    // Aleteo según la velocidad real en pantalla. updatePlaybackRate no reinicia
    // la animación (sin saltos) y la animación corre en el compositor.
    const moved = Math.hypot(cur.x - prevX, cur.y - prevY) / Math.max(dt, 1);
    const rate = moved > 0.12 ? 1 : moved < 0.04 ? 0.22 : flapRate || 0.22;
    if (flap && rate !== flapRate) {
      flapRate = rate;
      flap.updatePlaybackRate(rate);
    }

    return (
      sm !== target ||
      Math.abs(tx - cur.x) > 0.3 ||
      Math.abs(ty - cur.y) > 0.3 ||
      Math.abs(cur.faceTarget - cur.face) > 0.01 ||
      Math.abs(lerp(a.o, b.o, u) - cur.o) > 0.005
    );
  };

  // ---------------------------------------------------------------- Bucle
  const frame = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(now - last, 64) : 16;
    last = now;
    updateScenes();
    if (updateFlight(dt)) request();
    else last = 0;
  };

  function request() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  addEventListener('scroll', request, { passive: true });
  let resizeT = 0;
  addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = window.setTimeout(() => {
      // Cambia la geometría: las medidas guardadas ya no valen
      if (innerWidth !== vw || innerHeight !== vh) {
        cache.clear();
        if (ready) observePerches();
      }
      measure();
    }, 120);
  });

  // Accesibilidad: en las pistas horizontales, al llegar con el teclado a un
  // elemento de un panel que está fuera de pantalla, se desplaza la página hasta
  // ese panel.
  document.addEventListener('focusin', (e) => {
    const panel = (e.target as Element).closest<HTMLElement>('[data-panel]');
    const pin = panel?.closest<HTMLElement>('[data-pin]');
    if (!panel || !pin || !isPinned(pin)) return;
    const panels = [...pin.querySelectorAll('[data-panel]')];
    const idx = panels.indexOf(panel);
    const r = pin.getBoundingClientRect();
    const target = r.top + scrollY + ((r.height - vh) * idx) / Math.max(panels.length - 1, 1);
    if (Math.abs(target - scrollY) > 4) scrollTo({ top: target, behavior: 'instant' });
  });

  request();

  // La mariposa se activa tras la carga: no compite con el LCP ni con el hilo
  // principal durante el arranque.
  if (!flight || !body || !wings) return;
  const start = () => {
    const imgs = flight.querySelectorAll<HTMLImageElement>('img[data-srcset]');
    imgs.forEach((img) => {
      img.sizes = img.dataset.sizes ?? '';
      img.srcset = img.dataset.srcset ?? '';
    });
    const first = imgs[0];
    const go = () => {
      ready = true;
      flap = wings.animate(
        [
          { transform: 'rotate3d(0.875, 0.484, 0, -4deg)' },
          { transform: 'rotate3d(0.875, 0.484, 0, 18deg)' },
          { transform: 'rotate3d(0.875, 0.484, 0, -4deg)' },
        ],
        // Batido corto y suave: el dibujo se mueve sin deformarse
        { duration: 520, iterations: Infinity, easing: 'ease-in-out' },
      );
      flapRate = 1;
      flight.classList.add('is-ready');
      measure();
      observePerches();
      // Las secciones con content-visibility y las imágenes diferidas cambian la
      // altura del documento: se recalculan las llegadas (sin volver a medir).
      new ResizeObserver(() => {
        clearTimeout(resizeT);
        resizeT = window.setTimeout(measure, 120);
      }).observe(document.body);
    };
    if (first && !first.complete) first.addEventListener('load', go, { once: true });
    else go();
  };
  const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
  const afterLoad = () => idle(start, { timeout: 2500 });
  if (document.readyState === 'complete') afterLoad();
  else addEventListener('load', afterLoad, { once: true });
}
