import { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollTop from './components/ScrollTop';
import FloatingContact from './components/FloatingContact';
import ProductsPage from './pages/ProductsPage';
import SinglePage, { SECTIONS } from './pages/SinglePage';

export const AppContext = createContext({});
export const useApp = () => useContext(AppContext);

// Scrolls to the section named in the URL (/#about), otherwise to the top
function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    const go = () => {
      const el = hash && document.getElementById(hash.slice(1));
      if (el) {
        const nav = document.querySelector('.navbar');
        const offset = nav ? nav.offsetHeight : 0;
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
      } else if (!hash) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    go();
    // run again once images above have loaded and shifted the layout
    const timer = hash ? setTimeout(go, 700) : null;
    return () => clearTimeout(timer);
  }, [pathname, hash, key]);
  return null;
}

function AppInner() {
  const [lang, setLang] = useState('en');
  const [theme, setTheme] = useState(
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  );

  useEffect(() => {
    document.documentElement.setAttribute('dir', 'ltr');
    document.documentElement.setAttribute('lang', lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => setTheme(e.matches ? 'dark' : 'light');
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return (
    <AppContext.Provider value={{ lang }}>
      <ScrollManager />
      <Navbar lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} />
      <Routes>
        <Route path="/" element={<SinglePage />} />
        <Route path="/products" element={<ProductsPage />} />
        {/* Old page addresses jump to their section */}
        {SECTIONS.map(id => (
          <Route key={id} path={`/${id}`} element={<Navigate to={`/#${id}`} replace />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer lang={lang} />
      <ScrollTop />
      <FloatingContact lang={lang} />
    </AppContext.Provider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  );
}

export default App;
