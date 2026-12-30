import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { PRODUCTS_DATA, translations } from '../data/data';
import './ProductsPage.css';

function Modal({ product, lang, onClose, navigate }) {
  const imgRef = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) {
      window.addEventListener('keydown', handleKey);
    }
    return () => window.removeEventListener('keydown', handleKey);
  }, [product]);

  if (!product) return null;

  const shapeName = product.name.split(' ').slice(0, -1).join(' ') || product.name;

  const handleMouseMove = (e) => {
    if (!imgRef.current || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    imgRef.current.style.transformOrigin = `${x}% ${y}%`;
    imgRef.current.style.transform = 'scale(2.5)';
  };

  const handleMouseLeave = () => {
    if (!imgRef.current) return;
    imgRef.current.style.transform = 'scale(1)';
    imgRef.current.style.transformOrigin = 'center center';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-content">
          <div
            className="modal-img-wrap"
            ref={wrapRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <img
              ref={imgRef}
              src={product.img}
              alt={product.name}
              onError={e => { e.target.style.display = 'none'; }}
            />
            <div className="modal-zoom-icon">
              <i className="bi bi-zoom-in" />
            </div>
          </div>
          <div className="modal-info">
            <h2>{product.name}</h2>
            <div className="modal-specs">
              <div className="modal-spec">
                <span className="spec-label">
                  {lang === 'fr' ? 'Diamètre' : 'Diameter'}
                </span>
                <span className="spec-value">{product.diameter} mm</span>
              </div>
              <div className="modal-spec">
                <span className="spec-label">
                  {lang === 'fr' ? 'Hauteur' : 'Height'}
                </span>
                <span className="spec-value">{product.height} mm</span>
              </div>
              <div className="modal-spec">
                <span className="spec-label">
                  {lang === 'fr' ? 'Forme' : 'Shape'}
                </span>
                <span className="spec-value">{shapeName}</span>
              </div>
              <div className="modal-spec">
                <span className="spec-label">
                  {lang === 'fr' ? 'Matériau' : 'Material'}
                </span>
                <span className="spec-value">
                  {lang === 'fr'
                    ? 'Aluminium monobloc'
                    : 'Monobloc Aluminum'}
                </span>
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="modal-btn-primary"
                onClick={() => { navigate('/contact'); onClose(); }}
              >
                {lang === 'fr' ? 'Commander maintenant' : 'Order Now'}
              </button>
              <a
                className="modal-btn-secondary"
                href={product.pdf}
                target="_blank"
                rel="noreferrer"
              >
                <i className="bi bi-file-earmark-pdf" />
                {lang === 'fr' ? 'Voir les détails' : 'View Details'}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductsPage() {
  const [search, setSearch] = useState('');
  const [selectedNames, setSelectedNames] = useState([]);
  const [selectedDiameters, setSelectedDiameters] = useState([]);
  const [selectedHeights, setSelectedHeights] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [openSections, setOpenSections] = useState({
    name: true,
    diameter: true,
    height: true,
  });

  const { lang } = useApp();
  const navigate = useNavigate();
  const t = translations[lang].products;

  const allNames = [...new Set(PRODUCTS_DATA.map(p => {
    const parts = p.name.split(' ');
    if (
      p.name.startsWith('Flat shape') ||
      p.name.startsWith('Gorge shape') ||
      p.name.startsWith('Round shape')
    ) return parts.slice(0, 3).join(' ');
    if (p.name.startsWith('Oval')) return 'Oval';
    return parts[0];
  }))].sort();

  const allHeights = [...new Set(PRODUCTS_DATA.map(p => p.height))].sort((a, b) => a - b);

  const toggleFilter = (arr, setArr, val) =>
    setArr(arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val]);

  const toggleSection = (key) =>
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));

  const resetAll = () => {
    setSelectedNames([]);
    setSelectedDiameters([]);
    setSelectedHeights([]);
    setSearch('');
  };

  const filtered = PRODUCTS_DATA.filter(p => {
    const s = search.toLowerCase();
    const matchSearch = !s || p.name.toLowerCase().includes(s);
    const matchName =
      selectedNames.length === 0 ||
      selectedNames.some(n => p.name.toLowerCase().includes(n.toLowerCase()));
    const matchDiam =
      selectedDiameters.length === 0 || selectedDiameters.includes(String(p.diameter));
    const matchH =
      selectedHeights.length === 0 || selectedHeights.includes(String(p.height));
    return matchSearch && matchName && matchDiam && matchH;
  });

  return (
    <>
    

      <Modal
        product={selectedProduct}
        lang={lang}
        onClose={() => setSelectedProduct(null)}
        navigate={navigate}
      />

      <div className="inner-hero">
        <img
          src="images/product_banner.webp"
          alt="Products"
          onError={e => { e.target.style.background = '#0d1f4e'; }}
        />
        <div className="inner-hero-text">
          <h2>{t.heroTitle}</h2>
          <div className="breadcrumb">{t.breadcrumb}</div>
        </div>
      </div>

      <div className="products-page-intro">
        <p>{t.intro}</p>
      </div>

      <div className="products-layout">
        <aside className="filter-sidebar">
          <div className="filter-top">
            <h3>{t.filtersTitle}</h3>
            <button className="filter-reset" onClick={resetAll}>{t.resetAll}</button>
          </div>

          {/* Product Name */}
          <div className="filter-group">
            <button
              className="filter-group-toggle"
              onClick={() => toggleSection('name')}
              aria-expanded={openSections.name}
            >
              <h4>{t.filterName}</h4>
              <i className={`bi bi-chevron-${openSections.name ? 'up' : 'down'}`} />
            </button>
            <div className={`filter-group-body ${openSections.name ? 'open' : ''}`}>
              {allNames.map(n => (
                <label key={n} className="filter-label">
                  <input
                    type="checkbox"
                    checked={selectedNames.includes(n)}
                    onChange={() => toggleFilter(selectedNames, setSelectedNames, n)}
                  />
                  {n}
                </label>
              ))}
            </div>
          </div>

          {/* Diameter */}
          <div className="filter-group">
            <button
              className="filter-group-toggle"
              onClick={() => toggleSection('diameter')}
              aria-expanded={openSections.diameter}
            >
              <h4>{t.filterDiam}</h4>
              <i className={`bi bi-chevron-${openSections.diameter ? 'up' : 'down'}`} />
            </button>
            <div className={`filter-group-body ${openSections.diameter ? 'open' : ''}`}>
              {['45', '53'].map(d => (
                <label key={d} className="filter-label">
                  <input
                    type="checkbox"
                    checked={selectedDiameters.includes(d)}
                    onChange={() => toggleFilter(selectedDiameters, setSelectedDiameters, d)}
                  />
                  {d} mm
                </label>
              ))}
            </div>
          </div>

          {/* Height */}
          <div className="filter-group">
            <button
              className="filter-group-toggle"
              onClick={() => toggleSection('height')}
              aria-expanded={openSections.height}
            >
              <h4>{t.filterHeight}</h4>
              <i className={`bi bi-chevron-${openSections.height ? 'up' : 'down'}`} />
            </button>
            <div className={`filter-group-body ${openSections.height ? 'open' : ''}`}>
              {allHeights.map(h => (
                <label key={h} className="filter-label">
                  <input
                    type="checkbox"
                    checked={selectedHeights.includes(String(h))}
                    onChange={() => toggleFilter(selectedHeights, setSelectedHeights, String(h))}
                  />
                  {h} mm
                </label>
              ))}
            </div>
          </div>
        </aside>

        <div className="products-content">
          <div className="products-search-bar">
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="search-input"
            />
            <span className="results-count">{t.resultsFound(filtered.length)}</span>
          </div>

          <div className="products-grid">
            {filtered.map((p, i) => (
              <div key={i} className="product-card" onClick={() => setSelectedProduct(p)}>
                <div className="product-card-img">
                  <img
                    src={p.img}
                    alt={p.name}
                    loading="lazy"
                    onError={e => { e.target.style.display = 'none'; }}
                  />
                  <div className="product-card-overlay">
                    <i className="bi bi-zoom-in" />
                  </div>
                </div>
                <div className="product-card-info">
                  <h4>{p.name}</h4>
                  <p>Ø{p.diameter}mm · H{p.height}mm</p>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="no-results">
                <i className="bi bi-search" style={{ fontSize: 32, marginBottom: 12, display: 'block' }} />
                {t.noResults}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default ProductsPage;