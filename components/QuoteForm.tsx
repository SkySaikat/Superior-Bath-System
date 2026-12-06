'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

const PROJECTS = ['Bath remodel', 'Shower', 'Bath', 'Tub to shower', 'Shower to tub', 'Not sure yet'];

type Props = { consent: string; disclosure: string; phone: string; variant?: 'card' | 'band'; heading?: string; hint?: string; formId: string };

declare global { interface Window { dataLayer?: Record<string, unknown>[] } }

export default function QuoteForm({ consent, disclosure, phone, variant = 'card', heading = 'Get your free quote', hint = 'Tell us about your project. It takes about a minute.', formId }: Props) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [project, setProject] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errs, setErrs] = useState<Record<string, string>>({});
  const started = useRef(Date.now());
  useEffect(() => { started.current = Date.now(); }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) || '').trim();
    const er: Record<string, string> = {};
    if (!v('first_name')) er.first_name = 'Enter your first name';
    if (!v('last_name')) er.last_name = 'Enter your last name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) er.email = 'Enter a valid email address';
    if (v('phone').replace(/\D/g, '').replace(/^1/, '').length !== 10) er.phone = 'Enter a 10-digit phone number';
    if (!f.get('consent')) er.consent = 'Please check the box to continue';
    setErrs(er);
    if (Object.keys(er).length) return;
    setBusy(true); setError('');
    const q = new URLSearchParams(window.location.search);
    const attrib: Record<string, string> = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'msclkid', 'fbclid'].forEach((k) => { const x = q.get(k); if (x) attrib[k] = x; });
    try {
      const res = await fetch('/api/lead/', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          first_name: v('first_name'), last_name: v('last_name'), email: v('email'), phone: v('phone'), project,
          page: window.location.pathname, referrer: document.referrer, form_id: formId, attribution: attrib,
          consent: { given: true, text: consent, version: 'v1', at: new Date().toISOString() },
          company_website: v('company_website'), elapsed_ms: Date.now() - started.current,
        }),
      });
      if (!res.ok) throw new Error('bad status');
      window.dataLayer?.push({ event: 'lead_submit', form_id: formId, project });
      router.push('/thank-you/');
    } catch {
      setError(`Sorry, something went wrong sending your request. Please call us at ${phone} and we’ll help right away.`);
      setBusy(false);
    }
  }

  return (
    <div className={'formcard' + (variant === 'band' ? ' band-form' : '')} id={variant === 'card' ? 'quote' : undefined}>
      <h2>{heading}</h2>
      <p className="hint">{hint}</p>
      <div className="steps" aria-hidden="true"><i className="on" /><i className={step === 2 ? 'on' : ''} /></div>
      <form onSubmit={submit} noValidate>
        {step === 1 && (
          <>
            <fieldset className="opts">
              <legend>What are you looking for?</legend>
              {PROJECTS.map((p) => (
                <label key={p}>
                  <input type="radio" name={'project-' + formId} value={p} checked={project === p} onChange={() => setProject(p)} />
                  <span>{p}</span>
                </label>
              ))}
            </fieldset>
            <button type="button" className="btn btn-primary" disabled={!project} onClick={() => setStep(2)}>Continue</button>
          </>
        )}
        {step === 2 && (
          <>
            <div className="row2">
              <div className="field"><label htmlFor={formId + '-fn'}>First name</label><input id={formId + '-fn'} name="first_name" autoComplete="given-name" required />{errs.first_name && <div className="err">{errs.first_name}</div>}</div>
              <div className="field"><label htmlFor={formId + '-ln'}>Last name</label><input id={formId + '-ln'} name="last_name" autoComplete="family-name" required />{errs.last_name && <div className="err">{errs.last_name}</div>}</div>
            </div>
            <div className="field"><label htmlFor={formId + '-em'}>Email</label><input id={formId + '-em'} name="email" type="email" autoComplete="email" required />{errs.email && <div className="err">{errs.email}</div>}</div>
            <div className="field"><label htmlFor={formId + '-ph'}>Phone</label><input id={formId + '-ph'} name="phone" type="tel" autoComplete="tel" inputMode="tel" required />{errs.phone && <div className="err">{errs.phone}</div>}</div>
            <div className="hp" aria-hidden="true"><label>Website<input name="company_website" tabIndex={-1} autoComplete="off" /></label></div>
            <label className="consent">
              <input type="checkbox" name="consent" />
              <span>I agree to receive calls, texts and emails from Superior Bath System, including automated calls and texts. Consent is not a condition of purchase.</span>
            </label>
            {errs.consent && <div className="err" style={{ color: 'var(--red-600)', fontSize: 13, marginBottom: 8 }}>{errs.consent}</div>}
            {error && <div className="form-error" role="alert">{error}</div>}
            <button type="submit" className="btn btn-red btn-lg" disabled={busy}>{busy ? 'Sending…' : 'Get free quote'}</button>
            <details className="fine">
              <summary>Full consent and offer terms</summary>
              <p>{consent}</p>
              <p>{disclosure}</p>
            </details>
            <p className="fine"><button type="button" onClick={() => setStep(1)} style={{ background: 'none', border: 0, color: 'var(--navy-600)', cursor: 'pointer', padding: 0, font: 'inherit', textDecoration: 'underline' }}>← Change project type</button></p>
          </>
        )}
      </form>
    </div>
  );
}
