import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { translations } from '../data/data';
import AutumnLeaves from '../components/AutumnLeaves'; // 1. Import it here
import './HomePage.css';
import CanShelf from '../components/CanShelf';
// Set to true in autumn to bring the falling leaves back
const AUTUMN_MODE = false;

function HomePage() {
  const { lang } = useApp();
  const navigate = useNavigate();
  const t = translations[lang].home;
  const canRef = useRef(null);
  const heroRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!canRef.current || !heroRef.current) return;
      const heroHeight = heroRef.current.offsetHeight;
      const scrollY = window.scrollY;
      const progress = Math.min(scrollY / heroHeight, 1);
      const rotation = progress * 360;
      const scale = 1 + progress * 0.08;
      const translateY = progress * -30;
      canRef.current.style.transform =
        `rotate(${rotation}deg) scale(${scale}) translateY(${translateY}px)`;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
    {/* 2. Call it right here so it renders over the page */}
    {AUTUMN_MODE && <AutumnLeaves />}          
      {/* HERO */}
      <div className="hero" ref={heroRef}>
        <div className="deco deco-dots-tl" />
        <div className="deco deco-dots-bc" />
        <div className="deco deco-line-r1" />
        <div className="deco deco-line-r2" />
        <div className="deco deco-corner-tl" />
        <div className="deco deco-corner-br" />
        <div dir='ltr' className="hero-inner">
          <div dir='ltr' className="hero-text">
            <div className="hero-badge">
              <span></span>
              {lang === 'fr' ? 'Leader du Marché' : 'Market Leader'}
            </div>
            <h1>
              <em>{t.heroTitle1}</em> 
              {t.heroTitle2}<br />
              {t.heroTitle3}
            </h1>
            <p>{t.heroSub}</p>
            <div className="hero-actions">
              <button className="btn-primary" onClick={() => navigate('/products')}>
                {t.heroBtn}
              </button>
              <button className="hero-link" onClick={() => navigate('/about')}>
                <i className="bi bi-play-circle" />
                {lang === 'fr' ? 'À propos de nous' : 'About us'}
              </button>
            </div>
          </div>
          <CanShelf />
        </div>
      </div>

    </>
  );
}

export default HomePage;
