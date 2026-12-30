import { useEffect, useRef } from 'react';
import './WinterDecor.css';

/* ---------- Snowflake shape (6 arms with small branches) ---------- */
function SnowflakeShape() {
  return (
    <svg viewBox="-50 -50 100 100" fill="none" stroke="currentColor" strokeWidth="4"
      strokeLinecap="round" aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map(a => (
        <g key={a} transform={`rotate(${a})`}>
          <line x1="0" y1="0" x2="0" y2="-44" />
          <line x1="0" y1="-30" x2="-11" y2="-40" />
          <line x1="0" y1="-30" x2="11" y2="-40" />
          <line x1="0" y1="-17" x2="-8" y2="-25" />
          <line x1="0" y1="-17" x2="8" y2="-25" />
        </g>
      ))}
    </svg>
  );
}

/* ---------- Falling snow (fixed values, so nothing re-randomizes) ---------- */
const FLAKES = Array.from({ length: 30 }, (_, i) => {
  const r = (n) => {
    const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    left: Math.round(r(1) * 100),            // % from the left
    size: 3 + Math.round(r(2) * 7),          // px
    duration: 14 + Math.round(r(3) * 16),    // seconds to fall
    delay: -Math.round(r(4) * 30),           // negative = already falling at load
    drift: 20 + Math.round(r(5) * 50),       // sideways sway in px
    blur: r(6) > 0.6 ? 1.5 : 0,              // some flakes are blurred for depth
    opacity: 0.45 + r(7) * 0.5,
    glyph: i % 7 === 0,                      // every 7th is a real snowflake shape
  };
});

export function WinterSnow() {
  const boxRef = useRef(null);

  // The top line of the footer is the "ground": flakes stop falling there.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    let ticking = false;

    const update = () => {
      ticking = false;
      const footer = document.querySelector('.footer');
      const vh = window.innerHeight;
      const floor = footer
        ? Math.min(Math.max(footer.getBoundingClientRect().top - 10, 0), vh)
        : vh;
      box.style.height = `${floor}px`;
    };
    const onChange = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };

    update();
    window.addEventListener('scroll', onChange, { passive: true });
    window.addEventListener('resize', onChange);
    return () => {
      window.removeEventListener('scroll', onChange);
      window.removeEventListener('resize', onChange);
    };
  }, []);

  return (
    <div className="winter-snow" ref={boxRef} aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className={`snow-flake ${f.glyph ? 'snow-flake--glyph' : ''}`}
          style={{
            left: `${f.left}%`,
            width: f.glyph ? f.size * 3 : f.size,
            height: f.glyph ? f.size * 3 : f.size,
            opacity: f.opacity,
            filter: f.blur ? `blur(${f.blur}px)` : undefined,
            animationDuration: `${f.duration}s, ${f.duration / 3}s`,
            animationDelay: `${f.delay}s, ${f.delay}s`,
            '--drift': `${f.drift}px`,
          }}
        >
          {f.glyph && <SnowflakeShape />}
        </span>
      ))}
    </div>
  );
}

/* ---------- Soft icy light line under the navbar ---------- */
export function WinterFrost() {
  return (
    <div className="winter-frost" aria-hidden="true">
      <div className="winter-frost-line" />
      <span className="winter-spark" style={{ left: '12%', animationDelay: '0s' }} />
      <span className="winter-spark" style={{ left: '31%', animationDelay: '1.1s' }} />
      <span className="winter-spark" style={{ left: '53%', animationDelay: '2.2s' }} />
      <span className="winter-spark" style={{ left: '74%', animationDelay: '0.6s' }} />
      <span className="winter-spark" style={{ left: '90%', animationDelay: '1.7s' }} />
    </div>
  );
}

/* ---------- Two glowing snowflakes hanging at the top right ---------- */
export function WinterOrnaments() {
  return (
    <div className="winter-ornaments" aria-hidden="true">
      <div className="winter-hang winter-hang--a">
        <div className="winter-thread" />
        <div className="winter-ornament"><SnowflakeShape /></div>
      </div>
      <div className="winter-hang winter-hang--b">
        <div className="winter-thread" />
        <div className="winter-ornament"><SnowflakeShape /></div>
      </div>
    </div>
  );
}

/* ---------- Interactive snow drift on top of the footer ----------
   You are in control, nothing happens by itself:
   - Move the mouse over the snow: a snowball forms, rolls with the cursor,
     gathers snow and grows. It stays in your "hand" as long as you want.
   - CLICK to put the ball down on the snow. Make as many as you like.
   - Click to put a ball down on top of / next to a smaller or bigger one:
     the smaller ball jumps on top and you get a snowman (face, scarf, beanie).
     Make as many snowmen as you like.
   - Move away from the snow while holding a ball: it drops through the footer.
   - Click a ball or a snowman to smash it back into snow.
   The snow slowly builds back up afterwards. */
export function WinterDrift() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const COL = 4;                 // width of one snow column, px
    const MAX_ITEMS = 10;          // balls + snowmen standing at the same time
    let W = 0, H = 0, G = 220, floorY = 0, N = 0, s = 1;   // G = y of the footer's top line
    let MIN_H = 8, RMAX = 46, RMIN_PLACE = 6;
    let base = [], back = [], h = [];
    let ball = null;               // the snowball in your hand
    let items = [];                // put-down balls and snowmen: { body, head, state, pop }
    let particles = [];
    let raf = 0;
    let visible = false;
    let prev = 0;
    const mouse = { x: 0, inZone: false, over: false };
    const lastPointer = { x: 0, y: 0, has: false };

    const baseHeight = (x) => {
      const t = x / W;
      return 26
        + 9 * Math.sin(t * Math.PI * 2 * 1.3 + 0.6)
        + 6 * Math.sin(t * Math.PI * 2 * 3.1 + 1.9)
        + 3 * Math.sin(t * Math.PI * 2 * 7 + 0.2);
    };

    const heightAt = (x) => {
      const f = Math.min(Math.max(x / COL, 0), N - 1);
      const i = Math.floor(f);
      const j = Math.min(i + 1, N - 1);
      return h[i] + (h[j] - h[i]) * (f - i);
    };

    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);

    const crestPath = (arr) => {
      ctx.moveTo(0, G);
      ctx.lineTo(0, G - arr[0]);
      for (let i = 1; i < N; i += 1) {
        const x0 = (i - 1) * COL;
        const x1 = i * COL;
        ctx.quadraticCurveTo(x0, G - arr[i - 1], (x0 + x1) / 2, G - (arr[i - 1] + arr[i]) / 2);
      }
      ctx.lineTo((N - 1) * COL, G - arr[N - 1]);
      ctx.lineTo((N - 1) * COL, G);
      ctx.closePath();
    };

    const roundRect = (x, y, w, hh, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + hh, r);
      ctx.arcTo(x + w, y + hh, x, y + hh, r);
      ctx.arcTo(x, y + hh, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const drawSnowBall = (x, y, r, alpha, rot, lines) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.shadowColor = 'rgba(150, 200, 255, 0.85)';
      ctx.shadowBlur = 10;
      const bg = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(1, '#d3e7fb');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      if (lines && r > 8) {
        ctx.rotate(rot);
        ctx.strokeStyle = 'rgba(150, 185, 225, 0.45)';
        ctx.lineWidth = 1.2;
        for (let k = 0; k < 3; k += 1) {
          ctx.beginPath();
          ctx.arc(0, 0, r * (0.45 + 0.2 * k), k * 2, k * 2 + 1.6);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    /* a put-down ball, or a snowman: twig arms, body, buttons, head, scarf, face, beanie */
    const drawItem = (it, t) => {
      const b = it.body;
      const hd = it.head;
      const bs = b.r / 68;

      // a lone body is just a plain snowball until a head arrives
      if (!hd) {
        drawSnowBall(b.x, b.y, b.r, it.alpha === undefined ? 1 : it.alpha, 0, false);
        return;
      }

      // twig arms (behind the body), waving softly
      const wave = Math.sin(t / 650 + b.x) * 0.16;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.strokeStyle = '#6b4a2f';
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(2, 5 * bs);
      [1, -1].forEach((sd) => {
        ctx.save();
        ctx.scale(sd, 1);
        ctx.translate(34 * bs, -12 * bs);
        ctx.rotate(sd > 0 ? wave * 1.2 : wave * 0.6);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(38 * bs, -6 * bs, 58 * bs, -38 * bs);
        ctx.moveTo(50 * bs, -26 * bs); ctx.lineTo(64 * bs, -22 * bs);
        ctx.moveTo(55 * bs, -34 * bs); ctx.lineTo(54 * bs, -49 * bs);
        ctx.stroke();
        ctx.restore();
      });
      ctx.restore();

      drawSnowBall(b.x, b.y, b.r, 1, 0, false);
      ctx.fillStyle = '#26334f';
      [-30, -2, 26].forEach((dy) => {
        ctx.beginPath();
        ctx.arc(b.x, b.y + dy * bs, Math.max(1.6, 5 * bs), 0, Math.PI * 2);
        ctx.fill();
      });

      const R = hd.r;
      const k = R / 46;
      const done = it.state === 'done';
      const pop = done ? it.pop : 0;
      const bob = done ? Math.sin(t / 900 + b.x) * 1.2 * k - Math.sin(pop * Math.PI) * 5 * k : 0;
      drawSnowBall(hd.x, hd.y + bob, R, 1, 0, false);
      if (!done || pop <= 0) return;

      ctx.save();
      ctx.translate(hd.x, hd.y + bob);
      ctx.scale(k, k);
      ctx.globalAlpha = Math.min(1, pop * 1.4);

      // scarf (tail first, then the band)
      ctx.fillStyle = '#d1382b';
      roundRect(16, 44, 20, 50, 7); ctx.fill();
      roundRect(-46, 36, 92, 20, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(176, 42, 31, 0.55)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      [-30, -10, 10, 30].forEach((x) => { ctx.moveTo(x, 38); ctx.lineTo(x, 54); });
      ctx.moveTo(21, 56); ctx.lineTo(31, 56);
      ctx.moveTo(21, 66); ctx.lineTo(31, 66);
      ctx.stroke();

      // face
      const blink = (((t + b.x * 7) / 1000) % 5.5) > 5.25 ? 0.1 : 1;
      ctx.fillStyle = '#1e2a44';
      ctx.save();
      ctx.translate(0, 6);
      ctx.scale(1, blink);
      ctx.beginPath(); ctx.arc(-16, 0, 5.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(16, 0, 5.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-17.6, -2, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(14.4, -2, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(255, 159, 168, 0.5)';
      ctx.beginPath(); ctx.arc(-28, 20, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(28, 20, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f6923a';
      ctx.beginPath();
      ctx.moveTo(-4, 13); ctx.quadraticCurveTo(10, 14, 23, 21);
      ctx.quadraticCurveTo(7, 24, -4, 20); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#26334f';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-17, 30); ctx.quadraticCurveTo(0, 43, 17, 30);
      ctx.stroke();

      // beanie drops in from above
      ctx.translate(0, -(1 - pop) * 40);
      ctx.fillStyle = '#d1382b';
      ctx.beginPath();
      ctx.moveTo(-40, -20);
      ctx.bezierCurveTo(-40, -44, -22, -58, 0, -58);
      ctx.bezierCurveTo(22, -58, 40, -44, 40, -20);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#eef5fd';
      roundRect(-43, -28, 86, 18, 9); ctx.fill();
      ctx.strokeStyle = '#cfe0f2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      [-29, -15, -1, 13, 27].forEach((x) => { ctx.moveTo(x, -24); ctx.lineTo(x, -14); });
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, -60, 9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);

      // back layer (softer, for depth)
      ctx.save();
      ctx.beginPath();
      crestPath(back);
      ctx.fillStyle = 'rgba(205, 228, 255, 0.55)';
      ctx.fill();
      ctx.restore();

      // balls and snowmen stand between the two snow layers (their feet are hidden in the snow)
      items.forEach((it) => drawItem(it, t));

      // front layer (bright snow with a soft icy glow)
      ctx.save();
      ctx.shadowColor = 'rgba(130, 180, 240, 0.4)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = -3;
      const g = ctx.createLinearGradient(0, G - 60 * s, 0, G);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.55, '#e8f3ff');
      g.addColorStop(1, '#cfe4fa');
      ctx.beginPath();
      crestPath(h);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();

      // the snowball in your hand
      if (ball) drawSnowBall(ball.x, ball.y, ball.r, ball.alpha, ball.rot, true);

      // snow bits
      particles.forEach((p) => {
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r || 1.6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };

    const updateFloor = () => {
      const rect = canvas.getBoundingClientRect();
      const line = document.querySelector('.footer-bottom');
      const y = line ? line.getBoundingClientRect().top - rect.top : H - 4;
      floorY = Math.min(Math.max(y, G + 24), H - 2);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      if (!W || !H) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      s = W < 600 ? 0.65 : 1;
      G = Math.abs(parseFloat(getComputedStyle(canvas.parentElement).top)) || 220;
      MIN_H = 8 * s;
      RMAX = 46 * s;
      RMIN_PLACE = 6 * s;
      N = Math.ceil(W / COL) + 1;
      base = Array.from({ length: N }, (_, i) => baseHeight(i * COL) * s);
      back = Array.from({ length: N }, (_, i) => (baseHeight(i * COL * 0.8 + 300) + 10) * s);
      h = base.slice();
      ball = null;
      items = [];
      particles = [];
      updateFloor();
      draw(0);
    };

    const releaseBall = () => {
      if (!ball || ball.falling) return;
      ball.falling = true;
      updateFloor();
      ball.vx = (ball.pvx || 0) * 0.6;
      ball.vy = -2.5;                 // a tiny hop, then it drops
      document.body.style.cursor = '';
    };

    const burst = (x, y, count = 9) => {
      for (let k = 0; k < count; k += 1) {
        const a = -Math.PI * (0.15 + Math.random() * 0.7);
        const sp = 1.5 + Math.random() * 2.5;
        particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1 });
      }
    };

    /* a ball or a snowman is destroyed: chunks fly out and sink back into the drift */
    const smash = (it) => {
      const parts = [it.body, it.head].filter(Boolean);
      parts.forEach((pt) => {
        const n = Math.max(5, Math.round(pt.r * 0.7));
        for (let k = 0; k < n; k += 1) {
          const a = Math.random() * Math.PI * 2;
          const sp = 1 + Math.random() * 3.2;
          particles.push({
            x: pt.x + Math.cos(a) * pt.r * 0.6,
            y: pt.y + Math.sin(a) * pt.r * 0.6,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 1.5,
            life: 1,
            r: 2 + Math.random() * 3.5,
            snow: true,
          });
        }
      });
      // the snow lands as a little pile that slowly melts into the drift
      const b = it.body;
      const amp = 5 + b.r * 0.45;
      const width = b.r * 1.15;
      for (let i = 0; i < N; i += 1) {
        const d = (i * COL - b.x) / width;
        h[i] += amp * Math.exp(-d * d);
      }
      items = items.filter((x) => x !== it);
      document.body.style.cursor = '';
    };

    /* click: put the ball in your hand down. If it lands on another ball they
       stack and become a snowman. */
    const placeBall = () => {
      const piece = { x: ball.x, y: ball.y, r: ball.r };
      ball = null;
      document.body.style.cursor = '';

      // is there a lone ball under it? then they stack
      let target = null;
      let best = Infinity;
      items.forEach((it) => {
        if (it.head || it.state !== 'body') return;
        const d = Math.abs(piece.x - it.body.x);
        if (d <= piece.r + it.body.r + 45 * s && d < best) { best = d; target = it; }
      });
      if (target) {
        let body = target.body;
        let head = piece;
        if (piece.r > body.r * 0.9) { body = piece; head = target.body; }   // the bigger one is the body
        head.r = Math.min(Math.max(head.r, body.r * 0.45), body.r * 0.82);
        head.sx = head.x; head.sy = head.y; head.t = 0;
        target.body = body;
        target.head = head;
        target.state = 'flying';
        target.pop = 0;
        return;
      }

      // otherwise it rests on the snow; keep clear of snowmen that are already standing
      items.forEach((it) => {
        if (!it.head) return;
        const need = it.body.r + piece.r + 6;
        const d = piece.x - it.body.x;
        if (Math.abs(d) < need) piece.x = it.body.x + (d >= 0 ? 1 : -1) * need;
      });
      piece.x = Math.min(Math.max(piece.x, piece.r), W - piece.r);
      items.push({ body: piece, head: null, state: 'body', pop: 0 });
      if (items.length > MAX_ITEMS) smash(items[0]);          // too many: the oldest one crumbles
    };

    const hitItem = (lx, ly) => {
      for (let i = items.length - 1; i >= 0; i -= 1) {
        const it = items[i];
        if (it.state === 'flying') continue;
        const b = it.body;
        if (Math.hypot(lx - b.x, ly - b.y) <= b.r + 4) return it;
        if (it.head) {
          const hd = it.head;
          if (Math.hypot(lx - hd.x, ly - (hd.y - hd.r * 0.2)) <= hd.r * 1.35) return it;
        }
      }
      return null;
    };

    const handleMove = (cx, cy) => {
      if (!H) return;
      const rect = canvas.getBoundingClientRect();
      const lx = cx - rect.left;
      const ly = cy - rect.top;
      mouse.x = lx;
      const holding = ball && !ball.falling;
      const over = hitItem(lx, ly);
      mouse.over = !!over;
      const reach = (holding ? 80 : 36) * s;
      const inside = lx >= 0 && lx <= W && ly <= G + 4;
      const near = inside && (holding || !over)
        && Math.abs(ly - (G - heightAt(lx))) < reach;
      mouse.inZone = near;
      let cursor = '';
      if (near) cursor = holding ? 'grabbing' : 'grab';
      if (over && !holding) cursor = 'pointer';
      document.body.style.cursor = cursor;
      if (near && !ball) {
        ball = { x: lx, y: G - heightAt(lx) - 3 * s, r: 3 * s, rot: 0, pvx: 0, vx: 0, vy: 0, alpha: 1, falling: false, dead: false };
        if (!raf && visible) raf = requestAnimationFrame(step);
      }
    };

    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      lastPointer.x = e.clientX;
      lastPointer.y = e.clientY;
      lastPointer.has = true;
      handleMove(e.clientX, e.clientY);
    };

    // scrolling moves the snow under a still mouse: check again
    const onScroll = () => { if (lastPointer.has) handleMove(lastPointer.x, lastPointer.y); };

    const onClick = (e) => {
      if (!H) return;
      const rect = canvas.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      // 1) a ball in your hand: put it down
      const holding = ball && !ball.falling && mouse.inZone;
      if (holding && ball.r >= RMIN_PLACE) {
        e.preventDefault();
        e.stopPropagation();
        placeBall();
        if (!raf && visible) raf = requestAnimationFrame(step);
        return;
      }
      // 2) otherwise clicking a ball or a snowman smashes it
      const it = !holding ? hitItem(lx, ly) : null;
      if (it) {
        e.preventDefault();
        e.stopPropagation();
        smash(it);
        if (!raf && visible) raf = requestAnimationFrame(step);
      }
    };

    const onLeaveWindow = () => { mouse.inZone = false; document.body.style.cursor = ''; };

    function step(now) {
      raf = 0;
      const dt = Math.min((now - (prev || now)) / 16.67, 3);
      prev = now;
      let active = false;

      // snow builds back up (and piles melt) when nobody is rolling a ball
      if (!ball || ball.falling) {
        for (let i = 0; i < N; i += 1) {
          if (h[i] < base[i]) { h[i] = Math.min(base[i], h[i] + 0.12 * dt); active = true; }
          else if (h[i] > base[i]) { h[i] = Math.max(base[i], h[i] - 0.04 * dt); active = true; }
        }
      }

      // put-down balls and snowmen ride on the snow; heads hop onto bodies
      items.forEach((it) => {
        active = true;
        const b = it.body;
        const ty = G - Math.max(heightAt(b.x), MIN_H) - b.r * 0.8;
        b.y += (ty - b.y) * Math.min(1, 0.12 * dt);
        const hd = it.head;
        if (!hd) return;
        if (it.state === 'flying') {
          hd.t = Math.min(1, hd.t + 0.035 * dt);
          const e = ease(hd.t);
          const tyh = b.y - b.r - hd.r * 0.6;
          hd.x = hd.sx + (b.x - hd.sx) * e;
          hd.y = hd.sy + (tyh - hd.sy) * e - Math.sin(Math.PI * hd.t) * 50 * s;
          if (hd.t >= 1) {
            it.state = 'done';
            it.pop = 0;
            burst(b.x, tyh + hd.r * 0.6, 7);
          }
        } else if (it.state === 'done') {
          it.pop = Math.min(1, it.pop + 0.045 * dt);
          hd.x = b.x;
          hd.y = b.y - b.r - hd.r * 0.6;
        }
      });

      if (ball) {
        active = true;
        if (!ball.falling) {
          if (!mouse.inZone) {
            releaseBall();                    // you moved away: it drops
          } else {
            const dx = (mouse.x - ball.x) * Math.min(1, 0.35 * dt);
            ball.x += dx;
            ball.pvx = dx;
            ball.rot += dx / Math.max(ball.r, 4);
            if (Math.abs(dx) > 0.25) {
              // gather the snow under the ball and grow
              const c0 = Math.max(0, Math.floor((ball.x - ball.r) / COL));
              const c1 = Math.min(N - 1, Math.ceil((ball.x + ball.r) / COL));
              let gathered = 0;
              for (let c = c0; c <= c1; c += 1) {
                const take = Math.max(0, (h[c] - MIN_H) * Math.min(0.25 * dt, 1));
                h[c] -= take;
                gathered += take * COL;
              }
              ball.r = Math.min(RMAX, Math.sqrt(ball.r * ball.r + (gathered / Math.PI) * 0.8));
            }
            const targetY = G - Math.max(heightAt(ball.x), MIN_H) - ball.r * 0.8;
            ball.y += (targetY - ball.y) * Math.min(1, 0.4 * dt);
          }
        } else {
          ball.vy += 0.55 * dt;
          ball.y += ball.vy * dt;
          ball.x += ball.vx * dt;
          ball.rot += ball.vx * 0.05 * dt;
          if (!ball.dead && ball.y + ball.r >= floorY) {
            ball.dead = true;
            ball.y = floorY - ball.r;
            burst(ball.x, floorY);
          }
          if (ball.dead) {
            ball.alpha -= 0.14 * dt;
            ball.r *= 0.94;
            if (ball.alpha <= 0) ball = null;
          }
        }
      }

      if (particles.length) {
        active = true;
        particles.forEach((p) => {
          p.vy += 0.22 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= (p.snow ? 0.012 : 0.035) * dt;
          if (p.snow) {
            if (p.y >= G - heightAt(p.x) - 1) p.life = 0;      // sinks back into the drift
          } else if (p.y >= floorY) {
            p.y = floorY; p.vy = 0; p.vx *= 0.7;               // rests on the floor line
          }
        });
        particles = particles.filter((p) => p.life > 0);
      }

      if (active) {
        draw(now);
        raf = requestAnimationFrame(step);
      } else {
        draw(now);          // final frame
        prev = 0;
      }
    }

    resize();
    const sizeObserver = new ResizeObserver(() => resize());
    sizeObserver.observe(canvas);

    let observer;
    if (!reduceMotion) {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('click', onClick, true);          // capture: runs before the page's own clicks
      document.addEventListener('mouseleave', onLeaveWindow);
      observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) {
          if (raf) cancelAnimationFrame(raf);
          raf = 0;
          document.body.style.cursor = '';
        } else if (ball || particles.length || items.length) {
          if (!raf) raf = requestAnimationFrame(step);
        }
      });
      observer.observe(canvas);
    }

    return () => {
      sizeObserver.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('click', onClick, true);
      document.removeEventListener('mouseleave', onLeaveWindow);
      if (observer) observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
      document.body.style.cursor = '';
    };
  }, []);

  return (
    <div className="winter-drift" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}

/* ---------- Cute snowman standing in the snow (left side of the footer) ----------
   Soft idle motion: sways, tilts its head, waves its twig arms, scarf flutters,
   blinks, and its face gently follows the mouse. */
export function WinterSnowman() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let raf = 0;
    let px = 0;
    let py = 0;

    const apply = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.36;          // around the head
      const dx = Math.max(-1, Math.min(1, (px - cx) / 420));
      const dy = Math.max(-1, Math.min(1, (py - cy) / 320));
      el.style.setProperty('--lx', dx.toFixed(3));
      el.style.setProperty('--ly', dy.toFixed(3));
    };
    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="winter-snowman" ref={ref} aria-hidden="true">
      <svg viewBox="0 0 200 300">
        <defs>
          <radialGradient id="smBody" cx="38%" cy="30%" r="78%">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#d3e5f7" />
          </radialGradient>
          <radialGradient id="smPom" cx="40%" cy="35%" r="75%">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#dcebfa" />
          </radialGradient>
        </defs>

        <g className="sm-sway" style={{ transformOrigin: '100px 288px' }}>
          {/* twig arms (behind the body) */}
          <g className="sm-arm sm-arm-l" style={{ transformOrigin: '62px 204px' }}>
            <g fill="none" stroke="#6b4a2f" strokeWidth="5" strokeLinecap="round">
              <path d="M66 204 Q28 198 8 166" />
              <path d="M16 178 L2 182" />
              <path d="M11 170 L12 155" />
            </g>
          </g>
          <g className="sm-arm sm-arm-r" style={{ transformOrigin: '138px 204px' }}>
            <g fill="none" stroke="#6b4a2f" strokeWidth="5" strokeLinecap="round">
              <path d="M134 204 Q172 198 192 166" />
              <path d="M184 178 L198 182" />
              <path d="M189 170 L188 155" />
            </g>
          </g>

          {/* body */}
          <circle cx="100" cy="216" r="68" fill="url(#smBody)" />
          <circle cx="100" cy="186" r="5" fill="#26334f" />
          <circle cx="100" cy="214" r="5" fill="#26334f" />
          <circle cx="100" cy="242" r="5" fill="#26334f" />

          {/* head */}
          <g className="sm-head" style={{ transformOrigin: '100px 152px' }}>
            <circle cx="100" cy="106" r="46" fill="url(#smBody)" />

            <g className="sm-face">
              <g className="sm-eyes" style={{ transformOrigin: '100px 112px' }}>
                <circle cx="84" cy="112" r="5.6" fill="#1e2a44" />
                <circle cx="116" cy="112" r="5.6" fill="#1e2a44" />
                <circle cx="82.4" cy="110" r="1.8" fill="#ffffff" />
                <circle cx="114.4" cy="110" r="1.8" fill="#ffffff" />
              </g>
              <circle cx="72" cy="126" r="7" fill="#ff9fa8" opacity="0.5" />
              <circle cx="128" cy="126" r="7" fill="#ff9fa8" opacity="0.5" />
              <path d="M96 119 Q110 120 123 127 Q107 130 96 126 Z" fill="#f6923a" />
              <path d="M104 121 L102 127 M112 123 L110 128" stroke="#dd7418" strokeWidth="1.2" strokeLinecap="round" />
              <path d="M83 136 Q100 149 117 136" fill="none" stroke="#26334f" strokeWidth="3.2" strokeLinecap="round" />
            </g>

            {/* knit beanie (small, sits snugly on the head) */}
            <path d="M60 86 C60 62 78 48 100 48 C122 48 140 62 140 86 Z" fill="#d1382b" />
            <path d="M73 82 C75 67 85 57 100 53" fill="none" stroke="#e5675a" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
            <rect x="57" y="78" width="86" height="18" rx="9" fill="#eef5fd" />
            <path d="M71 82 V92 M85 82 V92 M99 82 V92 M113 82 V92 M127 82 V92" stroke="#cfe0f2" strokeWidth="2" strokeLinecap="round" />
            <g className="sm-pom" style={{ transformOrigin: '100px 52px' }}>
              <circle cx="100" cy="46" r="9" fill="url(#smPom)" />
            </g>
          </g>

          {/* scarf */}
          <rect x="54" y="142" width="92" height="20" rx="10" fill="#d1382b" />
          <path d="M70 144 V160 M90 144 V160 M110 144 V160 M130 144 V160" stroke="#b02a1f" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
          <g className="sm-tail" style={{ transformOrigin: '126px 156px' }}>
            <rect x="116" y="150" width="20" height="50" rx="7" fill="#d1382b" />
            <path d="M121 160 H131 M121 170 H131" stroke="#b02a1f" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
            <path d="M120 200 V208 M126 200 V210 M132 200 V208" stroke="#d1382b" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </div>
  );
}
