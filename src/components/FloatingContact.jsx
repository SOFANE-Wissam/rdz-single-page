import './FloatingContact.css';
import { labels } from '../data/data';
import { useState, useEffect } from 'react';

function FloatingContact({ lang }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', notes: '' });
  const [errors, setErrors] = useState({});

  const t = labels[lang] || labels.en;

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && open) handleClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  const handleSubmit = async e => {
    e.preventDefault();
    const errs = {};
    if (!form.firstName.trim()) errs.firstName = '!';
    if (!form.lastName.trim()) errs.lastName = '!';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) errs.email = '!';
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setSubmitting(true);

    try {
      const res = await fetch('/send-mail.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:    `${form.firstName} ${form.lastName}`,
          email:   form.email,
          phone:   '—',
          product: '—',
          role:    '—',
          message: form.notes || '(no message)',
          type:    'floating',   
          lang:    lang,          

        }),
      });

      const result = await res.json();

      if (result.success) {
        setSent(true);
      } else {
        throw new Error(result.message || 'Server error');
      }
    } catch (err) {
      console.error('FloatingContact error:', err);
      setErrors({
        email: lang === 'fr'
          ? '⚠ Échec de l\'envoi, réessayez.'
          : '⚠ Failed to send, please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setTimeout(() => { setSent(false); setForm({ firstName: '', lastName: '', email: '', notes: '' }); }, 400);
  };

  return (
    <div dir="ltr" className="fc-wrap">
      {/* PANEL */}
      <div className={`fc-panel ${open ? 'open' : ''}`}>
        <button className="fc-close" onClick={handleClose}>✕</button>

        {sent ? (
          <div className="fc-success">
            <i className="bi bi-check-circle-fill" />
            <p>{t.success}</p>
          </div>
        ) : (
          <>
            <div dir="ltr" className="fc-header">
              <h3>{t.title}</h3>
              <p>{t.sub}</p>
            </div>
            <form dir="ltr" className="fc-form" onSubmit={handleSubmit} noValidate>
              <input
                type="text" name="firstName"
                placeholder={t.firstName}
                value={form.firstName} onChange={handleChange}
                dir="ltr" className={errors.firstName ? 'error' : ''}
              />
              <input
                type="text" name="lastName"
                placeholder={t.lastName}
                value={form.lastName} onChange={handleChange}
                dir="ltr" className={errors.lastName ? 'error' : ''}
              />
              <input
                type="email" name="email"
                placeholder={t.email}
                value={form.email} onChange={handleChange}
                dir="ltr"
                className={errors.email ? 'error' : ''}
              />
              {errors.email && <span style={{ color: 'red', fontSize: 12 }}>{errors.email}</span>}
              <textarea
                name="notes"
                placeholder={t.notes}
                value={form.notes} onChange={handleChange}
                rows={4}
              />
              <button type="submit" className="fc-submit" disabled={submitting}>
                {submitting
                  ? (lang === 'fr' ? 'Envoi...' : 'Sending...')
                  : t.submit
                }
              </button>
            </form>
          </>
        )}
      </div>

      {/* TOGGLE BUTTON */}
      <button dir={'ltr'} className={`fc-toggle ${open ? 'open' : ''}`} onClick={() => setOpen(!open)}>
        {open
          ? <i className="bi bi-x-lg" />
          : <i className="bi bi-chat-dots-fill" />
        }
      </button>
    </div>
  );
}

export default FloatingContact;