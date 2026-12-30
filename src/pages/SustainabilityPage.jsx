import { useApp } from '../App';
import { translations } from '../data/data';
import './SustainabilityPage.css';
import './flow.css';

function SustainabilityPage() {
  const { lang } = useApp();
  const t = translations[lang].sustainability;

  return (
    <>
   
      <div className="flow-dark flow-sustain">
      <div className="sustain-intro">
        <span className="section-label">{t.label}</span>
        <h2 className="section-title">{t.title}</h2>
        <p>{t.intro}</p>
      </div>

      <div className="sustain-cards">
        {t.cards.map((card, i) => (
          <div key={i} className="sustain-card">
            <div className="sustain-card-number">{String(i + 1).padStart(2, '0')}</div>
            <h3>{card.title}</h3>
            <p>{card.desc}</p>
          </div>
        ))}
      </div>
      </div>
    </>
  );
}

export default SustainabilityPage;