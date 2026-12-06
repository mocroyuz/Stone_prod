import { useEffect, useRef, useState } from "react";

export type WarpItem = {
  gradient: { start: string; middle: string; end: string; glow: string; flare: string };
  title: string;
  /** A short line under the title: what the work was. */
  meta?: string;
  href?: string;
};

type Props = {
  items: WarpItem[];
  /** How far the grid bends when the page moves fast, 0 (flat) to 1.5. */
  warp?: number;
  /** Each card's shape, width over height. */
  aspect?: number;
  className?: string;
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const EASE = "cubic-bezier(0.19, 1, 0.22, 1)";

/* Each card is a plane cut into a grid, drawn where its placeholder sits in the page. While the page scrolls, every
   point is pushed out sideways from the centre line of the screen, by its distance from that line and by the square of
   its distance from the screen's vertical middle. So inner edges stay put and outer edges bend: a card near the bottom
   of the screen flares out at its bottom corners, one in the middle curves along its outer edge, one near the top
   flares out at its top corners. Either direction, the same way; at rest it's flat. */
const VERTEX = `#version 300 es
in vec2 a_uv;
uniform vec4 u_rect;   // the card's box in CSS pixels, on screen
uniform vec2 u_view;   // the canvas in CSS pixels
uniform float u_bend;  // 0 at rest, about 1 at a brisk scroll
uniform float u_grow;  // the card's reveal, 0 just arrived to 1 fully in
out vec2 v_uv;

void main() {
  vec2 size = u_rect.zw;
  vec2 mid = u_rect.xy + size * 0.5;
  float cx = u_view.x * 0.5;
  // The reveal: an arriving card is smaller and turned so its outer bottom corner sits lower; it grows and straightens
  // as it comes in. Both pivot on the card's inner bottom corner, so the inner and bottom edges barely move, the outer
  // and top edges do, and the turn swings the inner top corner away from the middle, opening the gap between columns.
  float g = u_grow * u_grow * (3.0 - 2.0 * u_grow);
  // A single column (a card most of the screen wide) has no inner side: it grows from its bottom middle, straight,
  // and from a gentler size, so one wide card doesn't read as a different layout.
  float solo = step(u_view.x * 0.7, size.x);
  float scale = mix(mix(0.71, 0.82, solo), 1.0, g);
  float side = mid.x < cx ? -1.0 : 1.0;
  float a = (1.0 - g) * 0.055 * side * (1.0 - solo);
  vec2 pivot = vec2(-side * 0.5 * (1.0 - solo), 0.5) * size;
  vec2 local = ((a_uv - 0.5) * size - pivot) * scale;
  local = pivot + vec2(local.x * cos(a) - local.y * sin(a), local.x * sin(a) + local.y * cos(a));
  vec2 p = mid + local;
  // The flare, over the whole screen while it scrolls.
  float yc = clamp((p.y - u_view.y * 0.5) / (u_view.y * 0.5), -1.4, 1.4);
  p.x = cx + (p.x - cx) * (1.0 + u_bend * 0.05 * yc * yc);
  vec2 clip = p / u_view * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_uv;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_image;
uniform vec2 u_image_size;
uniform vec4 u_rect;
uniform float u_radius;
uniform float u_hover;
uniform float u_grow;
uniform vec2 u_view;
out vec4 color;

void main() {
  // Rounded corners, in pixels of the card.
  // The frame is drawn smaller while the card is arriving, so its corners are measured at that size.
  float g = u_grow * u_grow * (3.0 - 2.0 * u_grow);
  float solo = step(u_view.x * 0.7, u_rect.z);
  float scale = mix(mix(0.71, 0.82, solo), 1.0, g);
  vec2 size = u_rect.zw * scale;
  vec2 q = abs(v_uv - 0.5) * size - (size * 0.5 - u_radius);
  float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - u_radius;
  float alpha = 1.0 - smoothstep(-0.75, 0.75, dist);
  if (alpha <= 0.0) discard;
  // Cover the card; a hovered picture eases in a touch.
  float box = u_rect.z / u_rect.w;
  float pic = u_image_size.x / u_image_size.y;
  vec2 cover = pic > box ? vec2(box / pic, 1.0) : vec2(1.0, pic / box);
  // The frame is a mask over the picture: while it's small the picture inside is larger, and it settles back as the
  // frame grows, so the card opens onto the picture rather than shrinking it.
  // Keep the gradient aligned with the card while it scales in. This prevents the inner edge
  // of right-column cards from sampling a darker strip of the image during the reveal.
  vec2 uv = (v_uv - 0.5) * cover * (1.0 - 0.05 * u_hover) + 0.5;
  // The picture is premultiplied, so its own transparent corners stay transparent instead of turning black.
  color = texture(u_image, uv) * alpha;
}`;

type Card = { tex: WebGLTexture; w: number; h: number; ready: boolean; source: HTMLCanvasElement | null; hover: number; target: number; grow: number; goal: number };

const reducedMotion = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The title, in letters behind a mask: they roll out upward while the page scrolls and roll back up from below,
 *  one after another, once it settles. */
function Roll({ text, shown }: { text: string; shown: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const first = useRef(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = [...el.children] as HTMLSpanElement[];
    // Already set on the first render, and always with reduced motion.
    if (first.current || reducedMotion()) {
      first.current = false;
      spans.forEach((s) => Object.assign(s.style, { transition: "none", transform: shown || reducedMotion() ? "none" : "translateY(-110%)" }));
      return;
    }
    if (!shown) {
      spans.forEach((s, i) => Object.assign(s.style, { transition: `transform 420ms cubic-bezier(0.55, 0, 0.75, 0) ${i * 10}ms`, transform: "translateY(-110%)" }));
      return;
    }
    spans.forEach((s) => Object.assign(s.style, { transition: "none", transform: "translateY(110%)" }));
    void el.offsetWidth;
    const raf = requestAnimationFrame(() =>
      spans.forEach((s, i) => Object.assign(s.style, { transition: `transform 900ms ${EASE} ${i * 24}ms`, transform: "none" })),
    );
    return () => cancelAnimationFrame(raf);
  }, [shown, text]);
  return (
    <span className="relative inline-block overflow-hidden pb-[0.14em] align-top" style={{ marginBottom: "-0.14em" }}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true">
        {[...text].map((ch, i) => (
          <span key={i} className="inline-block whitespace-pre will-change-transform">
            {ch}
          </span>
        ))}
      </span>
    </span>
  );
}

/** The line under the title: a short run of scrambled characters while the page scrolls, typed back out in full
 *  once it settles. */
function Scramble({ text, shown }: { text: string; shown: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const first = useRef(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (first.current || reducedMotion()) {
      first.current = false;
      el.textContent = text;
      return;
    }
    const glyphs = "ABCDEFGHJKLMNOPRSTUVWXYZ0123456789+*#&/()";
    const noise = (n: number) => Array.from({ length: n }, () => glyphs[Math.floor(Math.random() * glyphs.length)]).join("");
    const start = performance.now();
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      if (now - last > 50) {
        last = now;
        if (!shown) {
          // Scrolling: a few flickering characters stand in for the line.
          el.textContent = text.slice(0, 2) + noise(Math.min(text.length - 2, 3 + Math.floor(Math.random() * 4)));
        } else {
          // Settled: the real line types in left to right behind a short run of noise.
          const done = clamp(Math.floor((now - start - 60) / 16), 0, text.length);
          el.textContent = text.slice(0, done) + noise(Math.min(4, text.length - done));
          if (done === text.length) return;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [shown, text]);
  return (
    <span aria-label={text}>
      <span ref={ref} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

/**
 * A two-column grid of projects drawn in WebGL. Scroll and the cards' outer edges bend with the speed, flaring out
 * near the top and bottom of the screen, then it all settles flat when you stop. While the page moves the titles roll away and
 * the lines under them flicker; once it settles the titles roll back up letter by letter and the lines type in. A
 * hovered card shows an arrow before its title.
 */
export function WarpGrid({ items, warp = 1, aspect = 3 / 2, className = "" }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [gl, setGl] = useState(true);
  // Whether the page has settled: titles and lines show when it has, and give way to the scroll while it moves.
  const [settled, setSettled] = useState(true);
  const settings = useRef({ warp });
  useEffect(() => {
    settings.current = { warp };
  });

  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!ctx) {
      setGl(false);
      return;
    }
    const g = ctx;
    const shaders: WebGLShader[] = [];
    const shader = (type: number, src: string) => {
      const s = g.createShader(type)!;
      g.shaderSource(s, src);
      g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.warn("WarpGrid shader:", g.getShaderInfoLog(s));
      shaders.push(s);
      return s;
    };
    const program = g.createProgram()!;
    g.attachShader(program, shader(g.VERTEX_SHADER, VERTEX));
    g.attachShader(program, shader(g.FRAGMENT_SHADER, FRAGMENT));
    g.linkProgram(program);
    if (!g.getProgramParameter(program, g.LINK_STATUS)) {
      setGl(false);
      return;
    }
    g.useProgram(program);
    const COLS = 24;
    const ROWS = 18;
    const pts: number[] = [];
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const [x0, x1, y0, y1] = [i / COLS, (i + 1) / COLS, j / ROWS, (j + 1) / ROWS];
        pts.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
      }
    const buffer = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buffer);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array(pts), g.STATIC_DRAW);
    const at = g.getAttribLocation(program, "a_uv");
    g.enableVertexAttribArray(at);
    g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
    const count = pts.length / 2;
    const u = Object.fromEntries(["u_rect", "u_view", "u_bend", "u_image_size", "u_radius", "u_hover", "u_grow"].map((n) => [n, g.getUniformLocation(program, n)]));
    g.enable(g.BLEND);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);

    const slots = [...list.current!.querySelectorAll<HTMLElement>("[data-picture]")];
    const links = [...list.current!.querySelectorAll<HTMLElement>("[data-card]")];
    // Pictures still loading when this unmounts (or React mounts it twice in development) must not land in
    // another mount's textures.
    let live = true;
    const cards: Card[] = items.map((it) => {
      const tex = g.createTexture()!;
      g.bindTexture(g.TEXTURE_2D, tex);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));

      // Build a lightweight gradient texture locally; no illustration files or network image requests are needed.
      const source = document.createElement("canvas");
      source.width = 640;
      source.height = 420;
      const paint = source.getContext("2d");
      if (paint) {
        // Keep the inner/left edge vivid; the darker tone now begins toward the centre instead of forming a dark strip at the edge.
        const base = paint.createLinearGradient(0, 0, source.width, 0);
        base.addColorStop(0, it.gradient.middle);
        base.addColorStop(0.55, it.gradient.start);
        base.addColorStop(1, it.gradient.end);
        paint.fillStyle = base;
        paint.fillRect(0, 0, source.width, source.height);

        const glow = paint.createRadialGradient(155, 95, 0, 155, 95, 430);
        glow.addColorStop(0, it.gradient.glow);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        paint.fillStyle = glow;
        paint.fillRect(0, 0, source.width, source.height);

        const flare = paint.createRadialGradient(565, 365, 0, 565, 365, 330);
        flare.addColorStop(0, it.gradient.flare);
        flare.addColorStop(1, "rgba(0,0,0,0)");
        paint.fillStyle = flare;
        paint.fillRect(0, 0, source.width, source.height);

      }

      return {
        tex,
        w: source.width,
        h: source.height,
        ready: false,
        source,
        hover: 0,
        target: 0,
        grow: -1,
        goal: 0,
      };
    });

    // A hovered card eases its picture in.
    const offs = links.map((el, i) => {
      const enter = () => {
        cards[i].target = 1;
        wake();
      };
      const leave = () => {
        cards[i].target = 0;
        wake();
      };
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointerleave", leave);
      el.addEventListener("focusin", enter);
      el.addEventListener("focusout", leave);
      return () => {
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointerleave", leave);
        el.removeEventListener("focusin", enter);
        el.removeEventListener("focusout", leave);
      };
    });

    // At most one picture a frame goes to the GPU, nearest the screen first, and only for cards within a screen of
    // it. Once it's there, the picture in the page steps aside for the plane.
    const upload = (y: number) => {
      let pick = -1;
      let best = Infinity;
      cards.forEach((c, i) => {
        if (c.ready || !c.source || !boxes[i]) return;
        const top = boxes[i].y - y;
        const d = top + boxes[i].h < 0 ? -(top + boxes[i].h) : Math.max(0, top - vh);
        if (d < vh && d < best) {
          best = d;
          pick = i;
        }
      });
      if (pick < 0) return false;
      const c = cards[pick];
      const source = c.source!;
      g.bindTexture(g.TEXTURE_2D, c.tex);
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, source);
      g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      // The DOM gradient is only a loading / WebGL fallback. Once the texture is uploaded,
      // let the animated WebGL card be the single visible surface; keeping both layers
      // creates a darker offset strip along the card's inner edge during its reveal.
      slots[pick].style.backgroundImage = "none";
      Object.assign(c, { w: source.width, h: source.height, ready: true, source: null });
      redraw = true;
      return true;
    };

    // Each placeholder's box, measured on the page (not the screen) once, and again whenever the layout changes, so
    // no frame has to read layout.
    let boxes: { x: number; y: number; w: number; h: number }[] = [];
    let vw = 0;
    let vh = 0;
    let redraw = true;
    const measure = () => {
      const sy = window.scrollY;
      boxes = slots.map((el) => {
        const b = el.getBoundingClientRect();
        return { x: b.left, y: b.top + sy, w: b.width, h: b.height };
      });
      vw = window.innerWidth;
      vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(vw * dpr);
      cv.height = Math.round(vh * dpr);
      g.viewport(0, 0, cv.width, cv.height);
      redraw = true;
    };
    measure();
    const ro = new ResizeObserver(() => {
      measure();
      wake();
    });
    ro.observe(list.current!);
    addEventListener("resize", measure);

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastY = window.scrollY;
    let drawnY = NaN;
    let speed = 0;
    let frame = 0;
    let calm = true;
    let calmSince = 0;
    let lastT = performance.now();
    // Runs only while the grid is on screen, and only while something moves: the page scrolling, the bend settling
    // or a hover easing. Scroll, the pointer, a picture arriving or a resize wakes it.
    const watched = list.current!;
    let running = false;
    let onScreen = true;
    const wake = () => {
      if (running || !onScreen) return;
      running = true;
      lastY = window.scrollY;
      // A fresh clock, so the first frame after a rest doesn't jump.
      lastT = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        wake();
      },
      { rootMargin: "100px" },
    );
    watch.observe(watched);
    addEventListener("scroll", wake, { passive: true });

    const tick = () => {
      if (!onScreen) {
        running = false;
        return;
      }
      const y = window.scrollY;
      // Pixels per frame, eased toward; a brisk scroll bends it fully, a flick can't fold it.
      const raw = reduced ? 0 : clamp(Math.abs(y - lastY) / 34, 0, 1.2);
      lastY = y;
      speed += (raw - speed) * 0.12;
      let moving = speed > 0.001;
      // A picture went up this frame: keep going while more near the screen are waiting.
      if (upload(y)) moving = true;
      // The reveal's clock, also used by the hover.
      const dtr = Math.min(0.05, (performance.now() - lastT) / 1000);
      lastT = performance.now();
      // A hovered picture eases in slowly, about 0.8s to settle.
      const ease = 1 - Math.exp(-dtr * 5);
      for (const c of cards) {
        c.hover += (c.target - c.hover) * ease;
        if (Math.abs(c.target - c.hover) > 0.002) moving = true;
      }
      // The reveal. A card off the screen resets small; one on it aims for how far it has come in from the edge it
      // entered by (either, so it works scrolling up too) and never shrinks back while it stays on screen. It follows
      // that aim with a lag, so a fast scroll carries cards past before they finish growing and a slow one lets them.
      const follow = 1 - Math.exp(-dtr * 4.5);
      boxes.forEach((b, i) => {
        const c = cards[i];
        const top = b.y - y;
        const seen = top < vh && top + b.h > 0;
        const reach = reduced ? 1 : clamp(Math.min(vh - top, top + b.h) / (vh * 0.55), 0, 1);
        if (!seen) {
          c.goal = 0;
          c.grow = reduced ? 1 : 0;
          return;
        }
        // Cards already on screen when the page opens (even part cut off, as after a reload that restores the scroll)
        // start full size, without growing in.
        if (c.grow < 0) c.goal = c.grow = 1;
        // Once the page has settled, every card on screen finishes growing.
        c.goal = Math.max(c.goal, calm ? 1 : reach);
        c.grow += (c.goal - c.grow) * follow;
        if (Math.abs(c.goal - c.grow) > 0.002) moving = true;
      });
      // The text gives way once the page is clearly moving, and comes back once it has been calm for a moment.
      if (!reduced) {
        if (speed > 0.12) {
          calmSince = 0;
          if (calm) setSettled((calm = false));
        } else if (!calm && speed < 0.04) {
          calmSince ||= performance.now();
          if (performance.now() - calmSince > 140 || !moving) setSettled((calm = true));
          else moving = true;
        }
      }
      if (moving || redraw || y !== drawnY) {
        redraw = false;
        drawnY = y;
        g.clearColor(0, 0, 0, 0);
        g.clear(g.COLOR_BUFFER_BIT);
        g.uniform2f(u.u_view, vw, vh);
        g.uniform1f(u.u_bend, speed * settings.current.warp);
        boxes.forEach((b, i) => {
          const top = b.y - y;
          if (top + b.h < -200 || top > vh + 200 || !cards[i].ready) return;
          const c = cards[i];
          g.bindTexture(g.TEXTURE_2D, c.tex);
          g.uniform4f(u.u_rect, b.x, top, b.w, b.h);
          g.uniform2f(u.u_image_size, c.w, c.h);
          g.uniform1f(u.u_hover, reduced ? 0 : c.hover);
          g.uniform1f(u.u_grow, Math.max(0, c.grow));
          g.uniform1f(u.u_radius, Math.min(16, b.w * 0.03));
          g.drawArrays(g.TRIANGLES, 0, count);
        });
      }
      if (moving) frame = requestAnimationFrame(tick);
      else running = false;
    };
    wake();
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      watch.disconnect();
      ro.disconnect();
      removeEventListener("scroll", wake);
      removeEventListener("resize", measure);
      offs.forEach((off) => off());
      cards.forEach((c) => g.deleteTexture(c.tex));
      g.deleteBuffer(buffer);
      g.deleteProgram(program);
      shaders.forEach((s) => g.deleteShader(s));
    };
  }, [items]);

  return (
    <div className={`relative ${className}`}>
      <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none fixed inset-0 z-0 size-full ${gl ? "" : "hidden"}`} />
      <ul ref={list} className="relative z-10 grid grid-cols-1 gap-x-[clamp(0.75rem,1.6vw,1.5rem)] gap-y-[clamp(2.5rem,7vw,6rem)] sm:grid-cols-2">
        {items.map((it, i) => {
          const body = (
            <>
              <div
                data-picture
                className="relative w-full overflow-hidden rounded-[16px]"
                style={{
                  aspectRatio: aspect,
                  backgroundImage: `radial-gradient(ellipse 67.2% 102.4% at 24.2% 22.6%, ${it.gradient.glow} 0%, transparent 100%), radial-gradient(ellipse 51.6% 78.6% at 88.3% 86.9%, ${it.gradient.flare} 0%, transparent 100%), linear-gradient(90deg, ${it.gradient.middle} 0%, ${it.gradient.start} 55%, ${it.gradient.end} 100%)`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[16px]"
                >
                  <span className="absolute left-[-45%] top-[69%] h-[26%] w-[40%] rotate-[8deg] bg-gradient-to-r from-transparent via-white/75 to-transparent opacity-0 blur-[3px] transition-[transform,opacity] duration-[1000ms] ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-[400%] group-hover:opacity-100 motion-reduce:transition-none" />
                </span>
                <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-start p-5 text-white sm:p-7 lg:p-8">
                  <p className="relative text-[clamp(1.45rem,2.25vw,2.1rem)] leading-[1.08] font-semibold tracking-[-0.035em]">
                    {/* The arrow slides in before the title on hover and pushes it across. */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      className="absolute top-1/2 left-0 h-[0.8em] w-[0.8em] -translate-x-2 -translate-y-1/2 opacity-0 transition-[opacity,translate] duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                    >
                      <path d="M2 10h15M11 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" />
                    </svg>
                    <span className="inline-block transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[1.15em] group-focus-visible:translate-x-[1.15em]">
                      <Roll text={it.title} shown={settled} />
                    </span>
                  </p>
                  {it.meta && (
                    <p className="mt-3 max-w-[58ch] text-[clamp(1rem,1.25vw,1.2rem)] leading-[1.48] text-white/90">
                      <Scramble text={it.meta} shown={settled} />
                    </p>
                  )}
                </div>
              </div>
            </>
          );
          return (
            <li key={it.title + i}>
              {it.href ? (
                <a data-card href={it.href} className="group block cursor-pointer rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current">
                  {body}
                </a>
              ) : (
                <div data-card className="group cursor-pointer">
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default WarpGrid;