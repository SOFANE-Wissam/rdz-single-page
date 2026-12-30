import HomePage from './HomePage';
import ProcessPage from './ProcessPage';
import SustainabilityPage from './SustainabilityPage';
import AboutPage from './AboutPage';
import ContactPage from './ContactPage';
import FlyingCan from '../components/FlyingCan';
import './SinglePage.css';

// To reorder the page, move the lines below (and SECTIONS to match).
export const SECTIONS = ['about', 'process', 'sustainability', 'contact'];

function SinglePage() {
  return (
    <main className="single-page">
      <HomePage />
      <section id="about"><AboutPage /></section>
      <section id="process"><ProcessPage /></section>
      <section id="sustainability"><SustainabilityPage /></section>
      <section id="contact"><ContactPage /></section>
      <FlyingCan />
    </main>
  );
}

export default SinglePage;
