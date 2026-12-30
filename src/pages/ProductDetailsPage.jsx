import { useState, useRef, useEffect } from 'react';
import { useApp } from '../App';
import { PRODUCT_DETAILS_CONTENT } from '../data/data';
import './ProductDetailsPage.css';
import './flow.css';

const DIAM_45 = [
  { img: 'img/Round 45x190.webp', label: 'Round' },
  { img: 'img/Round shape A 45x190.webp', label: 'Round Shape A' },
  { img: 'img/Round shape B 45x150.webp', label: 'Round Shape B' },
  { img: 'img/Gorge 45x190.webp', label: 'Gorge' },
  { img: 'img/Gorge shape A 45x190.webp', label: 'Gorge Shape A' },
  { img: 'img/Gorge shape B 45x190.webp', label: 'Gorge Shape B' },
  { img: 'img/Gorge shape C 45x190.webp', label: 'Gorge Shape C' },
  { img: 'img/Gorge shape D 45x190.webp', label: 'Gorge Shape D' },
  { img: 'img/Flat 45x190.webp', label: 'Flat' },
  { img: 'img/Flat shape A 45x190.webp', label: 'Flat Shape A' },
  { img: 'img/Oval 45x150.webp', label: 'Oval' },
];

const DIAM_53 = [
  { img: 'img/Round 173.webp', label: 'Round' },
  { img: 'img/Gorge 173.webp', label: 'Gorge' },
  { img: 'img/Gorge shape A 150.webp', label: 'Gorge Shape A' },
  { img: 'img/Flat 150.webp', label: 'Flat' },
  { img: 'img/Flat shape A1 150.webp', label: 'Flat Shape A-1' },
  { img: 'img/Flat shape A2 150.webp', label: 'Flat Shape A-2' },
  { img: 'img/Flat shape A3 150.webp', label: 'Flat Shape A-3' },
  { img: 'img/Flat shape A4 140.webp', label: 'Flat Shape A-4' },
  { img: 'img/Flat shape B1 140.webp', label: 'Flat Shape B-1' },
];

function Lightbox({ item, items, onClose }) {
  const [current, setCurrent] = useState(items.findIndex(i => i.img === item.img));
  const imgRef = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setCurrent(c => Math.min(c + 1, items.length - 1));
      if (e.key === 'ArrowLeft') setCurrent(c => Math.max(c - 1, 0));
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleMouseMove = (e) => {
    if (!imgRef.current || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    imgRef.current.style.transformOrigin = `${x}% ${y}%`;
    imgRef.current.style.transform = 'scale(2)';
  };

  const handleMouseLeave = () => {
    if (!imgRef.current) return;
    imgRef.current.style.transform = 'scale(1)';
    imgRef.current.style.transformOrigin = 'center center';
  };

  const currentItem = items[current];

  return (
    <div className="lb-overlay" onClick={onClose}>
      <div className="lb-box" onClick={e => e.stopPropagation()}>
        <button className="lb-close" onClick={onClose}><i className="bi bi-x-lg" /></button>
        <div className="lb-counter">{current + 1} / {items.length}</div>
        <button className="lb-nav lb-prev" onClick={() => setCurrent(c => Math.max(c - 1, 0))} disabled={current === 0}>
          <i className="bi bi-chevron-left" />
        </button>
        <div className="lb-img-wrap" ref={wrapRef} onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}>
          <img ref={imgRef} src={currentItem.img} alt={currentItem.label}
            onError={e => { e.target.style.display = 'none'; }} />
          <div className="lb-zoom-hint"><i className="bi bi-zoom-in" /></div>
        </div>
        <button className="lb-nav lb-next" onClick={() => setCurrent(c => Math.min(c + 1, items.length - 1))} disabled={current === items.length - 1}>
          <i className="bi bi-chevron-right" />
        </button>
        <div className="lb-label">{currentItem.label}</div>
        <div className="lb-thumbs">
          {items.map((item, i) => (
            <div key={i} className={`lb-thumb ${i === current ? 'active' : ''}`} onClick={() => setCurrent(i)}>
              <img src={item.img} alt={item.label} onError={e => { e.target.style.display = 'none'; }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ShapesGrid({ lang }) {
  const [activeDiam, setActiveDiam] = useState(45);
  const [lightboxItem, setLightboxItem] = useState(null);
  const items = activeDiam === 45 ? DIAM_45 : DIAM_53;

  return (
    <div className="shapes-section">
      {lightboxItem && <Lightbox item={lightboxItem} items={items} onClose={() => setLightboxItem(null)} />}
      <div className="shapes-tabs">
        <button className={`shapes-tab ${activeDiam === 45 ? 'active' : ''}`} onClick={() => setActiveDiam(45)}>
          Ø 45 mm
          <span>{DIAM_45.length} {lang === 'fr' ? 'formes' : 'shapes'}</span>
        </button>
        <button className={`shapes-tab ${activeDiam === 53 ? 'active' : ''}`} onClick={() => setActiveDiam(53)}>
          Ø 53 mm
          <span>{DIAM_53.length} {lang === 'fr' ? 'formes' : 'shapes'}</span>
        </button>
      </div>
      <div className="shapes-grid">
        {items.map((p, i) => (
          <div key={i} className="shape-card" onClick={() => setLightboxItem(p)}>
            <div className="shape-card-img">
              <img src={p.img} alt={p.label} loading="lazy" onError={e => { e.target.style.display = 'none'; }} />
              <div className="shape-card-overlay"><i className="bi bi-arrows-fullscreen" /></div>
            </div>
            <p>{p.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Single finish item with dot + 3s auto-dismiss tooltip */
function FinishItem({ label, side, index }) {
  const [active, setActive] = useState(false);
  const timerRef = useRef(null);
  const ringRef = useRef(null);

  // Clean up timer on unmount
  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  // ✅ FIX: Drive the ring animation from the committed DOM (after render)
  // This guarantees the reflow trick works on the very first click.
  useEffect(() => {
    if (!ringRef.current) return;
    if (active) {
      ringRef.current.classList.remove('active');
      void ringRef.current.offsetWidth; // force reflow — safe here, DOM is committed
      ringRef.current.classList.add('active');
    } else {
      ringRef.current.classList.remove('active');
    }
  }, [active]);

  const startTimer = () => {
    clearTimeout(timerRef.current);
    // ✅ FIX: Only manage state here; ring class is handled by the useEffect above
    setActive(true);
    timerRef.current = setTimeout(() => {
      setActive(false);
      timerRef.current = null;
    }, 3000);
  };

  const handleClick = (e) => {
    e.stopPropagation();
    if (active) {
      // Toggle off immediately
      clearTimeout(timerRef.current);
      timerRef.current = null;
      setActive(false);
    } else {
      startTimer();
    }
  };

  return (
    <div
      className={`pd-finish-item pd-finish-${side}`}
      style={{ '--i': index }}
    >
      <span className={`pd-finish-label ${active ? 'active' : ''}`}>
        {label}
      </span>

      <div className="pd-finish-dot-wrap">
        <button
          type="button"
          className={`pd-finish-dot ${active ? 'active' : ''}`}
          onClick={handleClick}
          aria-label={label}
        />
        {/* Countdown ring — animates over 3s when active class is set */}
        <svg
          ref={ringRef}
          className="pd-finish-ring"
          viewBox="0 0 28 28"
          aria-hidden="true"
        >

        </svg>
      </div>
    </div>
  );
}

function ProductDetailsPage() {
  const { lang } = useApp();
  const t = PRODUCT_DETAILS_CONTENT[lang] || PRODUCT_DETAILS_CONTENT['en'];

  const leftItems = [
    t.tooltips.metalSoft,
    t.tooltips.metalSemi,
    t.tooltips.metalGlossy,
  ];
  const rightItems = [
    t.tooltips.whiteSoft,
    t.tooltips.whiteSemi,
    t.tooltips.whiteGlossy,
  ];

  return (
    <>
    
      <div className="flow-dark">
      <div className="pd-section">
        <h2 className="pd-section-title">{t.shapesTitle}</h2>
        <ShapesGrid lang={lang} />
        <h2 className="pd-section-title" style={{ marginTop: 60 }}>{t.heightTitle}</h2>
        <div className="pd-graph">
          <img src="images/GRAPHE-600x338.webp" alt={t.heightTitle}
            onError={e => { e.target.style.display = 'none'; }} />
        </div>
      </div>

      <section className="pd-printing">
        <div className="pd-printing-inner">
          <h2>{t.printTitle}</h2>
          <p>{t.printDesc}</p>

          <ul className="pd-features-list">
            {t.features.map((f, i) => (
              <li key={i}>
                <span className="pd-feature-dot" />
                {f}
              </li>
            ))}
          </ul>

          <div className="pd-printing-layout">
            {/* Left column: Metal base */}
            <div className="pd-finish-col pd-finish-col-left">
              {leftItems.map((item, i) => (
                <FinishItem key={i} label={item} side="left" index={i} />
              ))}
            </div>

            {/* Center: Can */}
            <div className="pd-can-wrap">
              <img src="images/vernis.webp" alt="Can finishing"
                onError={e => { e.target.style.display = 'none'; }} />
            </div>

            {/* Right column: White base */}
            <div className="pd-finish-col pd-finish-col-right">
              {rightItems.map((item, i) => (
                <FinishItem key={i} label={item} side="right" index={i} />
              ))}
            </div>
          </div>
        </div>
      </section>
      </div>
    </>
  );
}

export default ProductDetailsPage;