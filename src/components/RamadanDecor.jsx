import React from 'react';
import './RamadanDecor.css';

/* ─────────────────────────────────────────────
   1. NAVBAR BADGE — crescent + star + "رمضان كريم"
   ───────────────────────────────────────────── */
export function RamadanNavbarDecoration() {
  return (
    <div className="ramadan-navbar-ornament" title="رمضان كريم">
      <svg className="ramadan-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="rd-crescent" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="45%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>
        {/* Crescent */}
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="url(#rd-crescent)" />
        {/* Five-point star sitting inside the crescent opening */}
        <polygon
          className="ramadan-star"
          points="18.2,2.6 19.02,5.07 21.62,5.09 19.53,6.63 20.32,9.11 18.2,7.6 16.08,9.11 16.87,6.63 14.78,5.09 17.38,5.07"
          fill="#fde68a"
        />
      </svg>
      <span className="ramadan-text">رمضان كريم</span>
    </div>
  );
}

/* ─────────────────────────────────────────────
   2. HANGING FANOUS — chain, ornate lantern, glow, sparks
   ───────────────────────────────────────────── */
const SPARKS = [
  { x: 16, y: 168, s: 1.1, d: '0s' },
  { x: 146, y: 166, s: 1, d: '0.8s' },
  { x: 8, y: 238, s: 0.8, d: '1.5s' },
  { x: 152, y: 242, s: 0.9, d: '0.4s' },
  { x: 24, y: 120, s: 0.6, d: '1.1s' },
  { x: 138, y: 118, s: 0.6, d: '1.9s' },
];

// small 4-point sparkle centred on 0,0
const SPARK_PATH = 'M0 -5 Q0.8 -0.8 5 0 Q0.8 0.8 0 5 Q-0.8 0.8 -5 0 Q-0.8 -0.8 0 -5Z';

export function HangingFanous() {
  return (
    <div className="fanous-container" aria-hidden="true">
      {/* Chain */}
      <div className="fanous-thread" />

      <div className="fanous-lantern">
        {/* Light effects (behind + below the lantern) */}
        <div className="fanous-halo" />
        <div className="fanous-beam" />

        <svg
          className="fanous-svg"
          viewBox="0 0 160 346"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* ── Metals ── */}
            <linearGradient id="rd-metalH" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6b2d0a" />
              <stop offset="18%" stopColor="#b45309" />
              <stop offset="42%" stopColor="#fde68a" />
              <stop offset="58%" stopColor="#fbbf24" />
              <stop offset="82%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#5b2308" />
            </linearGradient>
            <linearGradient id="rd-metalV" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="45%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#6b2d0a" />
            </linearGradient>

            {/* ── Glass & light ── */}
            <radialGradient id="rd-glassG" cx="50%" cy="46%" r="65%">
              <stop offset="0%" stopColor="#fffdf2" />
              <stop offset="30%" stopColor="#fde68a" />
              <stop offset="70%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#92400e" />
            </radialGradient>
            <linearGradient id="rd-glassS" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#fde68a" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <radialGradient id="rd-flameG" cx="50%" cy="75%" r="60%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>

            {/* ── Patterns: lace filigree + small diamond strip ── */}
            <pattern id="rd-fil" width="9" height="9" patternUnits="userSpaceOnUse">
              <circle cx="4.5" cy="4.5" r="2" stroke="#4a1d06" strokeWidth="0.6" />
              <path d="M0 4.5H2.5M6.5 4.5H9M4.5 0V2.5M4.5 6.5V9" stroke="#4a1d06" strokeWidth="0.6" />
              <circle cx="0" cy="0" r="0.9" fill="#4a1d06" />
              <circle cx="9" cy="0" r="0.9" fill="#4a1d06" />
              <circle cx="0" cy="9" r="0.9" fill="#4a1d06" />
              <circle cx="9" cy="9" r="0.9" fill="#4a1d06" />
            </pattern>
            <pattern id="rd-strip" width="8" height="14" patternUnits="userSpaceOnUse">
              <path d="M4 2 L7 7 L4 12 L1 7 Z" stroke="#4a1d06" strokeWidth="0.6" />
              <circle cx="4" cy="7" r="0.9" fill="#4a1d06" />
            </pattern>

            {/* ── Clips ── */}
            <clipPath id="rd-mainClip">
              <path d="M65 252 V184 C65 175 72 170 80 160 C88 170 95 175 95 184 V252 Z" />
            </clipPath>
            <clipPath id="rd-sideClip">
              <path d="M41 252 V190 C41 183 45 179 47.5 172 C50 179 54 183 54 190 V252 Z" />
            </clipPath>

            {/* ── Dome scroll motif (left half; mirrored for the right) ── */}
            <g id="rd-domeScroll" stroke="#4a1d06" strokeWidth="0.9" strokeLinecap="round" fill="none">
              <path d="M78 112 C68 108 58 100 54 88 C62 90 68 96 70 104" />
              <path d="M70 104 C64 98 62 92 64 86" />
              <path d="M54 88 C50 98 48 106 46 112" />
              <circle cx="58" cy="96" r="1.3" fill="#4a1d06" />
            </g>

            {/* ── Side window (left face; mirrored for the right) ── */}
            <g id="rd-sideWin">
              <g clipPath="url(#rd-sideClip)">
                <rect x="38" y="166" width="20" height="90" fill="url(#rd-glassS)" />
                <ellipse className="fanous-glow" cx="47.5" cy="215" rx="10" ry="28" fill="#fffbeb" opacity="0.55" />
                <ellipse cx="47.5" cy="212" rx="3.2" ry="12" fill="#fff" opacity="0.8" />
              </g>
              {/* frame */}
              <path
                fillRule="evenodd"
                fill="url(#rd-metalH)"
                d="M38.5 258 V188 C38.5 178 44 173 47.5 164 C51 173 56.5 178 56.5 188 V258 Z
                   M41 252 V190 C41 183 45 179 47.5 172 C50 179 54 183 54 190 V252 Z"
              />
              <path
                fillRule="evenodd"
                fill="url(#rd-fil)"
                opacity="0.55"
                d="M38.5 258 V188 C38.5 178 44 173 47.5 164 C51 173 56.5 178 56.5 188 V258 Z
                   M41 252 V190 C41 183 45 179 47.5 172 C50 179 54 183 54 190 V252 Z"
              />
              <circle cx="47.5" cy="168" r="1.5" fill="#0f766e" stroke="#fde68a" strokeWidth="0.5" />
              <rect x="40.5" y="248" width="14" height="4" rx="1" fill="url(#rd-metalV)" />
            </g>
          </defs>

          {/* ═════ Top: link, ring, collar, finial ═════ */}
          <ellipse cx="80" cy="8" rx="3.2" ry="6" stroke="url(#rd-metalH)" strokeWidth="1.8" />
          <ellipse cx="80" cy="24" rx="9" ry="10" stroke="url(#rd-metalH)" strokeWidth="2.6" />
          <rect x="74" y="33" width="12" height="5" rx="2" fill="url(#rd-metalV)" />
          <path d="M74 38 H86 L88 46 H72 Z" fill="url(#rd-metalH)" />
          <circle cx="80" cy="47" r="4.6" fill="url(#rd-metalH)" />

          {/* ═════ Dome ═════ */}
          <path d="M40 118 C38 90 56 66 80 52 C104 66 122 90 120 118 Z" fill="url(#rd-metalH)" />
          <path d="M40 118 C38 90 56 66 80 52 C104 66 122 90 120 118 Z" fill="url(#rd-fil)" opacity="0.5" />
          {/* central arabesque lens */}
          <path d="M80 60 C94 76 98 96 80 116 C62 96 66 76 80 60 Z" fill="url(#rd-metalV)" stroke="#4a1d06" strokeWidth="0.9" />
          <path d="M80 70 C88 80 90 94 80 108 C70 94 72 80 80 70 Z" stroke="#4a1d06" strokeWidth="0.8" />
          <path d="M80 78 V104 M74 92 H86" stroke="#4a1d06" strokeWidth="0.6" opacity="0.8" />
          <circle cx="80" cy="91" r="2.6" fill="#fde68a" stroke="#4a1d06" strokeWidth="0.7" />
          {/* side scrolls */}
          <use href="#rd-domeScroll" />
          <use href="#rd-domeScroll" transform="translate(160 0) scale(-1 1)" />
          {/* dome highlight */}
          <path d="M47 108 C45 90 55 74 69 63" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.5" />

          {/* beaded edge under dome */}
          <rect x="38" y="114" width="84" height="6" rx="1.5" fill="url(#rd-metalV)" />
          {[44, 52, 60, 68, 76, 84, 92, 100, 108, 116].map(cx => (
            <circle key={cx} cx={cx} cy="117" r="1.3" fill="#4a1d06" opacity="0.65" />
          ))}

          {/* ═════ Upper cornice ═════ */}
          <path d="M26 120 H134 L130 128 H30 Z" fill="url(#rd-metalV)" />
          <rect x="30" y="128" width="100" height="14" fill="url(#rd-metalH)" />
          <rect x="30" y="128" width="100" height="14" fill="url(#rd-strip)" opacity="0.75" />
          <path d="M30 128 H130 M30 142 H130" stroke="#fef3c7" strokeWidth="0.6" opacity="0.7" />
          <path d="M30 142 H130 L126 148 H34 Z" fill="url(#rd-metalV)" />
          {/* gems on the cornice */}
          <circle cx="80" cy="135" r="2.6" fill="#b91c1c" stroke="#fde68a" strokeWidth="0.8" />
          <circle cx="62" cy="135" r="1.8" fill="#0f766e" stroke="#fde68a" strokeWidth="0.6" />
          <circle cx="98" cy="135" r="1.8" fill="#0f766e" stroke="#fde68a" strokeWidth="0.6" />

          {/* ═════ Body (hexagonal: 3 visible faces) ═════ */}
          <rect x="36" y="148" width="88" height="110" fill="url(#rd-metalH)" />
          {/* face shading for the 3D hexagon feel */}
          <rect x="36" y="148" width="22" height="110" fill="#3b1503" opacity="0.28" />
          <rect x="102" y="148" width="22" height="110" fill="#3b1503" opacity="0.12" />

          {/* side windows */}
          <use href="#rd-sideWin" />
          <use href="#rd-sideWin" transform="translate(160 0) scale(-1 1)" />

          {/* center window glass + light */}
          <g clipPath="url(#rd-mainClip)">
            <rect x="62" y="156" width="36" height="100" fill="url(#rd-glassG)" />
            <ellipse className="fanous-glow" cx="80" cy="208" rx="24" ry="44" fill="#fffbeb" opacity="0.6" />
            <ellipse cx="80" cy="204" rx="8" ry="20" fill="#fff" opacity="0.85" />
            {/* candle + flame */}
            <rect x="78" y="220" width="4" height="22" rx="1" fill="#fff7d6" />
            <g className="fanous-flame">
              <path d="M80 190 C87 199 88 209 80 221 C72 209 73 199 80 190 Z" fill="url(#rd-flameG)" />
              <path d="M80 205 C83 210 83 214 80 219 C77 214 77 210 80 205 Z" fill="#fff" opacity="0.95" />
            </g>
          </g>
          {/* center window frame (ogee arch) */}
          <path
            fillRule="evenodd"
            fill="url(#rd-metalH)"
            d="M60 258 V182 C60 170 70 164 80 152 C90 164 100 170 100 182 V258 Z
               M65 252 V184 C65 175 72 170 80 160 C88 170 95 175 95 184 V252 Z"
          />
          <path
            fillRule="evenodd"
            fill="url(#rd-fil)"
            opacity="0.55"
            d="M60 258 V182 C60 170 70 164 80 152 C90 164 100 170 100 182 V258 Z
               M65 252 V184 C65 175 72 170 80 160 C88 170 95 175 95 184 V252 Z"
          />
          <path d="M64 178 Q72 166 80 156 Q88 166 96 178" stroke="#fef3c7" strokeWidth="0.5" opacity="0.7" />
          <circle cx="80" cy="157" r="1.8" fill="#b91c1c" stroke="#fde68a" strokeWidth="0.6" />
          <rect x="62" y="246" width="36" height="6" rx="1.5" fill="url(#rd-metalV)" />

          {/* corner posts */}
          <rect x="34" y="148" width="3.4" height="110" fill="url(#rd-metalH)" />
          <rect x="56.8" y="148" width="3.2" height="110" fill="url(#rd-metalH)" />
          <rect x="100" y="148" width="3.2" height="110" fill="url(#rd-metalH)" />
          <rect x="122.6" y="148" width="3.4" height="110" fill="url(#rd-metalH)" />
          {/* glass reflection */}
          <path d="M43 184 V236" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.35" />
          <path d="M69 184 V236" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity="0.4" />

          {/* sparkles inside the side glass */}
          <path className="fanous-spark" d={SPARK_PATH} fill="#fff" transform="translate(47.5 200) scale(0.8)" style={{ animationDelay: '0.3s' }} />
          <path className="fanous-spark" d={SPARK_PATH} fill="#fff" transform="translate(47.5 232) scale(0.6)" style={{ animationDelay: '1.4s' }} />
          <path className="fanous-spark" d={SPARK_PATH} fill="#fff" transform="translate(112.5 204) scale(0.8)" style={{ animationDelay: '0.9s' }} />
          <path className="fanous-spark" d={SPARK_PATH} fill="#fff" transform="translate(112.5 234) scale(0.6)" style={{ animationDelay: '1.9s' }} />

          {/* ═════ Lower cornice ═════ */}
          <rect x="28" y="258" width="104" height="12" fill="url(#rd-metalH)" />
          <rect x="28" y="258" width="104" height="12" fill="url(#rd-strip)" opacity="0.75" />
          <path d="M28 258 H132 M28 270 H132" stroke="#fef3c7" strokeWidth="0.6" opacity="0.7" />
          <path d="M26 270 H134 L128 276 H32 Z" fill="url(#rd-metalV)" />
          <circle cx="80" cy="264" r="2.2" fill="#b91c1c" stroke="#fde68a" strokeWidth="0.7" />

          {/* ═════ Base ═════ */}
          <path d="M32 276 H128 L110 304 H50 Z" fill="url(#rd-metalH)" />
          <path d="M32 276 H128 L110 304 H50 Z" fill="url(#rd-fil)" opacity="0.5" />
          <path d="M80 279 L91 290 L80 301 L69 290 Z" fill="url(#rd-metalV)" stroke="#4a1d06" strokeWidth="0.8" />
          <path d="M80 283 L87 290 L80 297 L73 290 Z" fill="#fde68a" stroke="#4a1d06" strokeWidth="0.6" />
          <circle cx="80" cy="290" r="1.8" fill="#b91c1c" />
          <path d="M52 280 L60 300 M108 280 L100 300" stroke="#4a1d06" strokeWidth="0.7" opacity="0.6" />
          <path d="M50 304 H110 L94 322 H66 Z" fill="url(#rd-metalV)" />
          <path d="M50 304 H110 L94 322 H66 Z" fill="url(#rd-fil)" opacity="0.4" />
          <path d="M50 304 H110" stroke="#fef3c7" strokeWidth="0.6" opacity="0.7" />

          {/* ═════ Bottom pendant ═════ */}
          <rect x="77" y="322" width="6" height="5" rx="1.5" fill="url(#rd-metalV)" />
          <circle cx="80" cy="332" r="5" fill="url(#rd-metalH)" />
          <circle cx="78.4" cy="330.4" r="1.4" fill="#fff" opacity="0.6" />
          <path d="M80 337 L77.5 343 H82.5 Z" fill="url(#rd-metalV)" />

          {/* ═════ Decorative stars beside the lantern ═════ */}
          <g className="fanous-spark" transform="translate(18 205)" style={{ animationDelay: '0.6s' }}>
            <rect x="-3.2" y="-3.2" width="6.4" height="6.4" fill="#fde68a" />
            <rect x="-3.2" y="-3.2" width="6.4" height="6.4" fill="#fde68a" transform="rotate(45)" />
            <circle r="1.3" fill="#b45309" />
          </g>
          <g className="fanous-spark" transform="translate(142 205)" style={{ animationDelay: '1.7s' }}>
            <rect x="-3.2" y="-3.2" width="6.4" height="6.4" fill="#fde68a" />
            <rect x="-3.2" y="-3.2" width="6.4" height="6.4" fill="#fde68a" transform="rotate(45)" />
            <circle r="1.3" fill="#b45309" />
          </g>

          {/* ═════ Twinkling 4-point sparks ═════ */}
          {SPARKS.map((p, i) => (
            <path
              key={i}
              className="fanous-spark"
              d={SPARK_PATH}
              fill="#fde68a"
              transform={`translate(${p.x} ${p.y}) scale(${p.s})`}
              style={{ animationDelay: p.d }}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   3. STRING-LIGHT GARLAND (stars + crescents)
   Right side only, hangs from the top of the viewport.
   ───────────────────────────────────────────── */
const SWAGS = 3;    // swags in the main row
const BULBS = 4;    // lights per swag
const CTRL_Y = 122; // how deep each swag sags (bigger = deeper)
const CORD = 5;     // length of the little wire holding each bulb

// Finds a point on the swag's curve. t = 0 (left end) … 1 (right end)
const curvePoint = (t, ctrlY = CTRL_Y) => {
  const u = 1 - t;
  return {
    x: 2 * u * t * 100 + t * t * 200,
    y: u * u * 2 + 2 * u * t * ctrlY + t * t * 2,
  };
};

/* ONE swag = wire + its lights. Reused for every swag. */
function Swag({
  index = 0,                          // used to alternate star / moon
  depth = CTRL_Y,                     // how deep this swag sags
  ts = [0.14, 0.38, 0.62, 0.86],      // where the lights sit on the wire
  className = 'garland-swag',
  style,
}) {
  return (
    <svg className={className} style={style} viewBox="0 0 200 100" fill="none">
      {/* Wire */}
      <path d={`M0 2 Q100 ${depth} 200 2`} stroke="#c9a24b" strokeWidth="0.9" opacity="0.85" />
      <path d={`M0 2 Q100 ${depth} 200 2`} stroke="#fff" strokeWidth="0.3" opacity="0.6" />
      <circle cx="0" cy="2" r="1.8" fill="#d97706" />

      {/* Lights */}
      {ts.map((t, i) => {
        const { x, y } = curvePoint(t, depth);
        const kind = (index * BULBS + i) % 2 === 0 ? 'star' : 'moon';
        const delay = `${((index * BULBS + i) * 0.37) % 2.6}s`;
        return (
          <g key={i} className="garland-bulb" style={{ animationDelay: delay }}>
            <circle cx={x} cy={y + CORD + 7} r="11" fill="url(#rg-glow)" className="garland-glow" style={{ animationDelay: delay }} />
            <path d={`M${x} ${y} V${y + CORD}`} stroke="#c9a24b" strokeWidth="0.9" />
            <circle cx={x} cy={y + CORD} r="1.3" fill="#fde68a" stroke="#b45309" strokeWidth="0.4" />
            <use href={`#rg-${kind}`} transform={`translate(${x} ${y + CORD}) scale(0.72)`} className="garland-shape" />
          </g>
        );
      })}
    </svg>
  );
}

export function RamadanGarland() {
  return (
    <div className="garland" aria-hidden="true">
      {/* Shared shapes / gradients (rendered once) */}
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <radialGradient id="rg-lit" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#fffdf0" />
            <stop offset="55%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </radialGradient>
          <radialGradient id="rg-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
          <mask id="rg-moonMask" maskUnits="userSpaceOnUse" x="-12" y="-12" width="24" height="24">
            <rect x="-12" y="-12" width="24" height="24" fill="#fff" />
            <circle cx="4.6" cy="-1.2" r="7.4" fill="#000" />
          </mask>

          {/* 5-point star with facet lines, top point at (0,0) */}
          <g id="rg-star">
            <polygon
              transform="translate(0 9)"
              points="0,-9 2.35,-3.24 8.56,-2.78 3.8,1.24 5.29,7.28 0,4 -5.29,7.28 -3.8,1.24 -8.56,-2.78 -2.35,-3.24"
              fill="url(#rg-lit)"
              stroke="#b45309"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
            <g transform="translate(0 9)" stroke="#b45309" strokeWidth="0.45" opacity="0.7">
              <path d="M0 0 L0 -9 M0 0 L8.56 -2.78 M0 0 L5.29 7.28 M0 0 L-5.29 7.28 M0 0 L-8.56 -2.78" />
            </g>
          </g>

          {/* Crescent, top at (0,0), opening to the right */}
          <g id="rg-moon">
            <g transform="translate(0 9) rotate(-18)">
              <circle r="9" fill="url(#rg-lit)" mask="url(#rg-moonMask)" />
              <path d="M-0.3 -8.9 A9 9 0 1 0 6.8 5.9" stroke="#b45309" strokeWidth="1" strokeLinecap="round" fill="none" />
            </g>
          </g>
        </defs>
      </svg>

      {/* Main row: the 3 swags side by side */}
      <div className="garland-row">
        {Array.from({ length: SWAGS }).map((_, s) => (
          <Swag key={s} index={s} />
        ))}
      </div>

      {/* Extra lower swag (the one you drew in red).
          Move it with left / top in the CSS (.garland-swag--extra). */}
      <Swag
        index={3}
        depth={90}
        ts={[0.2, 0.5, 0.8]}
        className="garland-swag garland-swag--extra"
      />
    </div>
  );
}