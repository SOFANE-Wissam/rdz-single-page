import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { translations } from '../data/data';
import { HangingFanous, RamadanGarland } from './RamadanDecor';
import { WinterSnow, WinterFrost, WinterOrnaments } from './WinterDecor';
import { WINTER_MODE } from '../data/seasons';
import './Navbar.css';

// Seasonal decorations: set to true when needed, then rebuild
// (WINTER_MODE is in src/data/seasons.js)
const RAMADAN_MODE = false;

function Navbar({ lang, setLang, theme, setTheme }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const t = translations[lang].nav;

  const isHome = location.pathname === '/';
  const [section, setSection] = useState('');

  // Highlight the link for the section currently on screen
  useEffect(() => {
    const spy = () => {
      let current = '';
      document.querySelectorAll('.single-page section[id]').forEach(el => {
        if (el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = el.id;
      });
      setSection(current);
    };
    spy();
    window.addEventListener('scroll', spy, { passive: true });
    return () => window.removeEventListener('scroll', spy);
  }, [location.pathname]);


  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    document.body.classList.toggle('menu-open', menuOpen);
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('menu-open');
    };
  }, [menuOpen]);

  const aboutLinks = [
    ['story', { en: 'Our Story', fr: 'Notre histoire', }],
    ['why', { en: 'Why Choose Us', fr: 'Pourquoi nous choisir', }],
    ['missions', { en: 'Our Missions', fr: 'Nos missions', }],
    ['faq', { en: 'FAQ', fr: 'FAQ', }],
  ];

  const go = (path) => {
    setMenuOpen(false);
    setAboutOpen(false);
    setMobileAboutOpen(false);
    setTimeout(() => navigate(path), 10);
  };

  return (
    <>
      {RAMADAN_MODE && (
        <>
          <HangingFanous />
          <RamadanGarland />
        </>
      )}

      {WINTER_MODE && isHome && (
        <>
          <WinterSnow />
          <WinterFrost />
          <WinterOrnaments />
        </>
      )}

      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-logo" onClick={() => go('/')}>
          <img src="images/logo.png" alt="Reine des Zibans Logo" className="nav-logo-img"
            onError={e => { e.target.style.display = 'none'; }} />
        </div>

        {/* Desktop nav links */}
        <ul className="nav-links-desktop">
          <li><button className={location.pathname === '/products' ? 'active' : ''} onClick={() => go('/products')}>{t.products}</button></li>
          <li
            className={`dropdown ${aboutOpen ? 'open' : ''}`}
            onMouseEnter={() => setAboutOpen(true)}
            onMouseLeave={() => setAboutOpen(false)}
            onFocus={() => setAboutOpen(true)}
            onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setAboutOpen(false); }}
          >
            <button className={section === 'about' ? 'active' : ''} onClick={() => go('/about')}>
              {t.about} <i className="bi bi-chevron-down" style={{ fontSize: 10 }} />
            </button>
            <div className="dropdown-menu">
              {aboutLinks.map(([id, label]) => (
                <button key={id} onClick={() => go(`/#${id}`)}>{label[lang]}</button>
              ))}
            </div>
          </li>
          <li><button className={section === 'process' ? 'active' : ''} onClick={() => go('/process')}>{t.process}</button></li>
          <li><button className={section === 'sustainability' ? 'active' : ''} onClick={() => go('/sustainability')}>{t.sustainability}</button></li>
          <li><button className={section === 'contact' ? 'active' : ''} onClick={() => go('/contact')}>{t.contact}</button></li>
        </ul>

        <div className="nav-right">
          
          <button
            className="theme-toggle"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            title={theme === 'light' ? 'Dark mode' : 'Light mode'}
          >
            {theme === 'light' ? <i className="bi bi-moon-stars-fill" /> : <i className="bi bi-sun-fill" />}
          </button>

          <div className="lang-switcher">
            <button className={lang === 'en' ? 'lang-btn active' : 'lang-btn'} onClick={() => setLang('en')} title="English">
              <img src="https://flagcdn.com/w20/gb.png" alt="English" width="20" height="14" />
              <span className="lang-label">EN</span>
            </button>
            <div className="lang-divider" />
            <button className={lang === 'fr' ? 'lang-btn active' : 'lang-btn'} onClick={() => setLang('fr')} title="Français">
              <img src="https://flagcdn.com/w20/fr.png" alt="Français" width="20" height="14" />
              <span className="lang-label">FR</span>
            </button>
          </div>

          <div className={`hamburger ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(!menuOpen)}>
            <span /><span /><span />
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <div className={`mobile-menu-overlay ${menuOpen ? 'open' : ''}`}>
        <ul className="mobile-nav-links">
          <li><button onClick={() => go('/products')}>{t.products}</button></li>
          <li className={`mobile-dropdown ${mobileAboutOpen ? 'open' : ''}`}>
            <button onClick={() => setMobileAboutOpen(p => !p)}>
              <span>{t.about}</span>
              <i className={`bi bi-chevron-down mobile-chevron ${mobileAboutOpen ? 'rotated' : ''}`} />
            </button>
            <div className="mobile-dropdown-menu">
              {aboutLinks.map(([id, label]) => (
                <button key={id} onClick={() => go(`/#${id}`)}>{label[lang]}</button>
              ))}
            </div>
          </li>
          <li><button onClick={() => go('/process')}>{t.process}</button></li>
          <li><button onClick={() => go('/sustainability')}>{t.sustainability}</button></li>
          <li><button onClick={() => go('/contact')}>{t.contact}</button></li>
        </ul>
      </div>

      {menuOpen && <div className="mobile-menu-backdrop" onClick={() => setMenuOpen(false)} />}
    </>
  );
}

export default Navbar;