import { useNavigate, useLocation } from 'react-router-dom';
import { translations } from '../data/data';
import { CONTACT, telHref } from '../data/contact';
import { WINTER_MODE } from '../data/seasons';
import { WinterDrift, WinterSnowman } from './WinterDecor';
import './Footer.css';

function Footer({ lang }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const showWinterDrift = WINTER_MODE && pathname === '/';
  const t = translations[lang].footer;
  const nav = translations[lang].nav;

  return (
    <footer className="footer" style={showWinterDrift ? { position: 'relative', overflow: 'visible' } : undefined}>
      {showWinterDrift && (
        <>
          <WinterSnowman />
          <WinterDrift />
        </>
      )}
      <div className="footer-grid">
        <div className="footer-brand">
          <div className="footer-logo" onClick={() => navigate('/')}>
            Reine des Zibans
          </div>
          <p>{t.description}</p>
        </div>

        <div className="footer-col">
          <h4>{t.nav}</h4>
          <button onClick={() => navigate('/products')}>{nav.products}</button>
          <button onClick={() => navigate('/process')}>{nav.process}</button>
          <button onClick={() => navigate('/about')}>{nav.about}</button>
          <button onClick={() => navigate('/contact')}>{nav.contact}</button>
        </div>

        <div className="footer-col">
          <h4>{t.contact}</h4>
<a
  href="https://maps.app.goo.gl/eU2bHmusHYX8QgZQ9"
  target="_blank"
  rel="noopener noreferrer"
  dir="ltr"
>
  <i className="bi bi-geo-alt" /> National Road No. 5, Reghaïa, Algeria
</a>                    {CONTACT.generalPhone && (
            <p dir="ltr" style={{ margin: '0 0 8px 0' }}>
              <i className="bi bi-telephone" />{' '}
              <a href={telHref(CONTACT.generalPhone)} style={{ display: 'inline' }}>
                {CONTACT.generalPhone}
              </a>
            </p>
          )} 
          <a href="mailto:info@rdz-aerosol.com" dir="ltr"><i className="bi bi-envelope" /> info@rdz-aerosol.com</a>
          <p style={{ marginTop: 2 }}><i className="bi bi-clock" /> {t.hours}</p>
        </div>
      </div>

      <div dir="ltr" className="footer-bottom">{t.copyright}</div>
    </footer>
  );
}

export default Footer;