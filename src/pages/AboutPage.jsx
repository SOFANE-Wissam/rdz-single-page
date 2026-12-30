import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { translations, FAQ_DATA, MISSIONS } from '../data/data';
import './AboutPage.css';
import WhyChooseUs from '../components/WhyChooseUs';
import './flow.css';



function AboutPage() {
  const [openMission, setOpenMission] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);
  const { lang } = useApp();
  const navigate = useNavigate();
  const t = translations[lang].about;
  const missions = MISSIONS[lang];
  const faqs = FAQ_DATA[lang];

return (
    <>
   
      <div className="flow-dark flow-about">
      {/* STORY SECTION */}
      <div className="about-intro" id="story">
        {/* Decorations */}
        <div className="about-deco-quote">"</div>
        <div className="about-deco-dots" />
        <div className="about-deco-line" />

        <div className="about-text">
          <span className="section-label">{t.storyLabel}</span>
          <h2 className="section-title">{t.storyTitle}</h2>
          <p>{t.storyP1}</p>
          <p>{t.storyP2}</p>
          <button className="btn-primary" onClick={() => navigate('/contact')}>{t.storyBtn}</button>
        </div>
        <div className="about-img-wrap">
          {/* The can from the shelf lands here (see FlyingCan) */}
          <div className="about__can-3d" />
          <div className="about-img-badge">
            <span className="about-badge-year">2021</span>
            <span className="about-badge-label">{lang === 'fr' ? 'Fondée' : 'Founded'}</span>
          </div>
        </div>
      </div>


      <WhyChooseUs />

      {/* MISSIONS */}
      <div className="missions-section" id="missions">
        <div className="missions-deco-dots" />
        <div className="missions-header">
          <span className="section-label">{t.missionsLabel}</span>
          <h2 className="section-title">{t.missionsTitle}</h2>
        </div>
        <div className="missions-grid">
          {missions.map((m, i) => (
            <div key={i}
              className={`mission-item ${openMission === i ? 'open' : ''}`}
              onClick={() => setOpenMission(openMission === i ? null : i)}>
              <h4>
                <span className="arrow-icon">{openMission === i ? '▼' : '▶'}</span>
                {m.title}
              </h4>
              {openMission === i && <p>{m.desc}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="faq-section" id="faq">
        <div className="faq-deco-lines" />
        <div className="faq-inner">
          <div className="faq-header">
            <h5>{t.faqLabel}</h5>
            <h2>{t.faqTitle}</h2>
            <p>{t.faqSub}</p>
          </div>
          {faqs.map((f, i) => (
            <div key={i}
              className={`faq-item ${openFaq === i ? 'open' : ''}`}
              onClick={() => setOpenFaq(openFaq === i ? null : i)}>
              <div className="faq-q">
                <span>{f.q}</span>
                <i className={`bi ${openFaq === i ? 'bi-dash-circle' : 'bi-plus-circle'}`} />
              </div>
              <div className="faq-a"><p>{f.a}</p></div>
            </div>
          ))}
          <div className="faq-cta">
            <button className="btn-primary" onClick={() => navigate('/contact')}>{t.faqBtn}</button>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}

export default AboutPage;