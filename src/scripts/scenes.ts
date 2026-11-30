/**
 * Escenas ligadas al scroll y vuelo de la mariposa.
 *
 * Sin librerías. Un único bucle (rAF bajo demanda) que:
 *  1. Escribe el progreso de cada escena visible en variables CSS. El CSS de cada
 *     sección deriva de ellas sus transform/opacity (los resuelve la GPU).
 *       --sp  progreso del tramo fijado (sticky): 0 al fijarse → 1 al soltarse
 *       --se  entrada: 0 con el borde superior abajo del todo → 1 arriba del todo
 *       --sv  recorrido completo: 0 al asomar → 1 al salir por arriba
 *  2. Mueve la mariposa (capa fija) entre «perchas» repartidas por la página.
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
const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

interface Perch {
  el: HTMLElement;
  at: number;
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
  const body = flight?.querySelector<HTMLElement>('[data-flight-body]');
  const turn = flight?.querySelector<HTMLElement>('[data-flight-turn]');
  const wings = flight?.querySelector<HTMLElement>('[data-flight-wings]');
  const markers = [...document.querySelectorAll<HTMLElement>('[data-perch]')];
  let perches: Perch[] = [];
  let flap: Animation | undefined;
  let flapRate = 0;
  let ready = false;
  // Estado suavizado (la mariposa va un pelín por detrás del scroll: vuela, no
  // está pegada a la página)
  const cur = { x: 0, y: 0, r: 0, s: 1, o: 0, face: -1 };
  let placed = false;

  const measure = () => {
    vw = innerWidth;
    vh = innerHeight;
    if (!ready) return;
    const sy = scrollY;
    const max = document.documentElement.scrollHeight - vh;
    perches = markers
      .map((el) => {
        const [r = 0, s = 1] = (el.dataset.perch ?? '').split(' ').map(Number);
        const pin = el.closest<HTMLElement>('[data-pin]');
        const t = el.dataset.perchT;
        const vy = Number(el.dataset.perchVy ?? 0.42);
        let at: number;
        if (isSkipped(el)) {
          // Sección aún sin maquetar (content-visibility): se estima con su caja
          // en vez de forzar su layout. Se afina cuando se renderiza (ver abajo).
          const sec = el.closest<HTMLElement>(SKIPPABLE)!.getBoundingClientRect();
          at = sec.top + sy + sec.height * (t !== undefined ? Number(t) : 0.4) - vh * vy;
        } else if (el.getClientRects().length === 0) {
          return null; // oculta en este tamaño de pantalla
        } else if (pin && t !== undefined && isPinned(pin)) {
          const pr = pin.getBoundingClientRect();
          at = pr.top + sy + (pr.height - vh) * Number(t);
        } else {
          at = el.getBoundingClientRect().top + sy - vh * vy;
        }
        return {
          el,
          at: Math.min(Math.max(at, 0), max),
          r,
          s,
          o: Number(el.dataset.perchO ?? 1),
          face: Number(el.dataset.perchFace ?? 0),
        };
      })
      .filter((p): p is Perch => p !== null)
      .sort((a, b) => a.at - b.at);
    request();
  };

  // Contenedores con content-visibility: auto (ver global.css)
  const SKIPPABLE = '.page-home main > section, .ribbon';
  const canCheck = 'checkVisibility' in Element.prototype;
  const isSkipped = (el: HTMLElement) =>
    canCheck && !!el.closest(SKIPPABLE) && !el.checkVisibility({ contentVisibilityAuto: true });

  const isPinned = (pin: HTMLElement) => {
    const sticky = pin.querySelector<HTMLElement>('[data-sticky]');
    return !!sticky && getComputedStyle(sticky).position === 'sticky';
  };

  const updateFlight = (dt: number) => {
    if (!ready || !body || !turn || perches.length === 0) return false;
    const s = scrollY;
    let i = perches.findIndex((p) => p.at > s) - 1;
    if (i === -2) i = perches.length - 1; // pasada la última
    const a = perches[Math.max(i, 0)]!;
    const b = perches[Math.min(i + 1, perches.length - 1)]!;
    const t = i < 0 || a === b ? (i < 0 ? 0 : 1) : (s - a.at) / (b.at - a.at);
    // Se queda posada al principio y al final de cada tramo; vuela en medio
    const u = a === b ? 0 : smooth(0.16, 0.84, t);
    const flying = Math.sin(Math.PI * u);

    const ra = a.el.getBoundingClientRect();
    const rb = b === a ? ra : b.el.getBoundingClientRect();
    const ax = ra.left;
    const ay = ra.top;
    const bx = rb.left;
    const by = rb.top;
    const dx = bx - ax;
    const dy = by - ay;
    const dist = Math.hypot(dx, dy) || 1;
    // Curva: el punto de control se sale de la recta, alternando de lado
    const side = i % 2 === 0 ? 1 : -1;
    const arc = Math.min(dist * 0.32, vw * 0.3) * side;
    const cx = (ax + bx) / 2 + (-dy / dist) * arc;
    const cy = (ay + by) / 2 + (dx / dist) * arc;
    const k = 1 - u;
    const tx = k * k * ax + 2 * k * u * cx + u * u * bx;
    const ty = k * k * ay + 2 * k * u * cy + u * u * by;
    // Dirección de vuelo (derivada de la curva)
    const vx = 2 * k * (cx - ax) + 2 * u * (bx - cx);
    const vy = 2 * k * (cy - ay) + 2 * u * (by - cy);
    const speed = Math.hypot(vx, vy) || 1;

    const faceTarget =
      flying > 0.08 && Math.abs(vx) > speed * 0.15
        ? Math.sign(vx)
        : (u < 0.5 ? a.face : b.face) || cur.face;
    const climb = -vy / speed; // >0 subiendo
    const kk = 1 - Math.exp(-dt / 70);
    const kf = 1 - Math.exp(-dt / 160);

    if (!placed) {
      Object.assign(cur, { x: tx, y: ty, s: lerp(a.s, b.s, u), o: lerp(a.o, b.o, u), face: faceTarget });
      placed = true;
    }
    cur.x += (tx - cur.x) * kk;
    cur.y += (ty - cur.y) * kk;
    cur.face += (faceTarget - cur.face) * kf;
    const tilt = climb * 24 * flying * -cur.face;
    cur.r += (lerp(a.r, b.r, u) + tilt - cur.r) * kk;
    cur.s += (lerp(a.s, b.s, u) * (1 + 0.08 * flying) - cur.s) * kk;
    cur.o += (lerp(a.o, b.o, u) - cur.o) * kk;

    body.style.transform = `translate3d(${cur.x.toFixed(1)}px,${cur.y.toFixed(1)}px,0) rotate(${cur.r.toFixed(2)}deg) scale(${cur.s.toFixed(3)})`;
    body.style.opacity = cur.o.toFixed(3);
    turn.style.transform = `rotateY(${(((cur.face + 1) / 2) * 180).toFixed(1)}deg)`;

    // Aleteo: rápido en vuelo, lento posada. updatePlaybackRate no reinicia la
    // animación (sin saltos) y la animación corre en el compositor.
    const rate = flying > 0.25 ? 1 : 0.18;
    if (flap && rate !== flapRate) {
      flapRate = rate;
      flap.updatePlaybackRate(rate);
    }

    return (
      Math.abs(tx - cur.x) > 0.3 ||
      Math.abs(ty - cur.y) > 0.3 ||
      Math.abs(faceTarget - cur.face) > 0.01 ||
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
    resizeT = window.setTimeout(measure, 120);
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
      // Las secciones con content-visibility y las imágenes diferidas cambian la
      // altura del documento: se recalculan las perchas.
      const remeasure = () => {
        clearTimeout(resizeT);
        resizeT = window.setTimeout(measure, 120);
      };
      new ResizeObserver(remeasure).observe(document.body);
      // Una sección pasa a renderizarse: ya se puede medir su percha exacta
      document.addEventListener('contentvisibilityautostatechange', remeasure, true);
    };
    if (first && !first.complete) first.addEventListener('load', go, { once: true });
    else go();
  };
  const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
  const afterLoad = () => idle(start, { timeout: 2500 });
  if (document.readyState === 'complete') afterLoad();
  else addEventListener('load', afterLoad, { once: true });
}
