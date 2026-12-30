import { useEffect, useRef } from 'react';
import { useApp } from '../App';
import { translations, PROCESS_STEPS } from '../data/data';
import './ProcessPage.css';

function ProcessPage() {
  const { lang } = useApp();
  const t = translations[lang].process;
  const ref = useRef(null);

  // Cards rise into view as you reach them
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.dataset.seen = 'true'; }),
      { threshold: 0.12 }
    );
    ref.current.querySelectorAll('.process__card').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="process" ref={ref}>
      <div className="process__container">
        <span className="section-label">{t.label}</span>
        <h2 className="process__title">{t.title}</h2>
        <p className="process__intro">{t.intro}</p>

        <ol className="process__grid">
          {PROCESS_STEPS[lang].map((step, i) => (
            <li key={i} className="process__card">
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default ProcessPage;
