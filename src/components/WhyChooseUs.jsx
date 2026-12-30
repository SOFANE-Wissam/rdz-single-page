import { useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { translations } from '../data/data';
import '../pages/HomePage.css';

function WhyChooseUs() {
  const { lang } = useApp();
  const navigate = useNavigate();
  const t = translations[lang].home;

  return (
      <div className="why-section" id="why">
        <div className="why-deco-dots" />
        <div className="why-inner">
          <span className="section-label">{t.whyLabel}</span>
          <h2 className="section-title">{t.whyTitle}</h2>
          <div className="why-grid">
            {t.cards.map(card => (
              <div key={card.title} className="why-card">
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
              </div>
            ))}
          </div>
          <p className="why-cta">
            {t.whyCta}{' '}
            <strong style={{ cursor: 'pointer', color: 'var(--red)' }} onClick={() => navigate('/contact')}>
              {t.whyCtaLink}
            </strong>
          </p>
        </div>
      </div>
  );
}

export default WhyChooseUs;
