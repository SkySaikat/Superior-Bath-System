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
  const sending = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const firstRender = useRef(true);
  // Move focus to the first control of the new step so keyboard and screen-reader users are not lost.
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    formRef.current?.querySelector<HTMLElement>(step === 2 ? 'input[name="first_name"]' : 'input[type="radio"]:checked, input[type="radio"]')?.focus();
  }, [step]);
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
    if (Object.keys(er).length) {
      const first = ['first_name', 'last_name', 'email', 'phone', 'consent'].find((k) => er[k]);
      if (first) e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (sending.current) return;
    sending.current = true;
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
      sending.current = false;
    }
  }

  return (
    <div className={'formcard' + (variant === 'band' ? ' band-form' : '')} id={variant === 'card' ? 'quote' : undefined}>
      <h2>{heading}</h2>
      <p className="hint">{hint}</p>
      <div className="stepmeta"><span>Step {step} of 2</span><span>{step === 1 ? 'Your project' : 'Your details'}</span></div>
      <div className="steps" aria-hidden="true"><i className="on" /><i className={step === 2 ? 'on' : ''} /></div>
      <form ref={formRef} onSubmit={submit} noValidate>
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
              <div className="field"><label htmlFor={formId + '-fn'}>First name</label><input id={formId + '-fn'} name="first_name" aria-invalid={!!errs.first_name} aria-describedby={errs.first_name ? formId + '-fn-err' : undefined} autoComplete="given-name" required />{errs.first_name && <div className="err" id={formId + '-fn-err'}>{errs.first_name}</div>}</div>
              <div className="field"><label htmlFor={formId + '-ln'}>Last name</label><input id={formId + '-ln'} name="last_name" aria-invalid={!!errs.last_name} aria-describedby={errs.last_name ? formId + '-ln-err' : undefined} autoComplete="family-name" required />{errs.last_name && <div className="err" id={formId + '-ln-err'}>{errs.last_name}</div>}</div>
            </div>
            <div className="field"><label htmlFor={formId + '-em'}>Email</label><input id={formId + '-em'} name="email" aria-invalid={!!errs.email} aria-describedby={errs.email ? formId + '-em-err' : undefined} type="email" autoComplete="email" required />{errs.email && <div className="err" id={formId + '-em-err'}>{errs.email}</div>}</div>
            <div className="field"><label htmlFor={formId + '-ph'}>Phone</label><input id={formId + '-ph'} name="phone" aria-invalid={!!errs.phone} aria-describedby={errs.phone ? formId + '-ph-err' : undefined} type="tel" autoComplete="tel" inputMode="tel" required />{errs.phone && <div className="err" id={formId + '-ph-err'}>{errs.phone}</div>}</div>
            <div className="hp" aria-hidden="true"><label>Website<input name="company_website" tabIndex={-1} autoComplete="off" /></label></div>
            <label className="consent">
              <input type="checkbox" name="consent" aria-invalid={!!errs.consent} aria-describedby={errs.consent ? formId + '-consent-err' : undefined} />
              <span>I agree to receive calls, texts and emails from Superior Bath System, including automated calls and texts. Consent is not a condition of purchase.</span>
            </label>
            {errs.consent && <div className="consent-err" id={formId + '-consent-err'}>{errs.consent}</div>}
            {error && <div className="form-error" role="alert">{error}</div>}
            <p className="sr" role="status" aria-live="polite">{Object.keys(errs).length ? `${Object.keys(errs).length} field${Object.keys(errs).length > 1 ? 's need' : ' needs'} attention` : ''}</p>
            <button type="submit" className="btn btn-red btn-lg" disabled={busy}>{busy ? 'Sending…' : 'Get free quote'}</button>
            <details className="fine">
              <summary>Full consent and offer terms</summary>
              <p>{consent}</p>
              <p>{disclosure}</p>
            </details>
            <p className="fine"><button type="button" className="linkbtn" onClick={() => setStep(1)}>← Change project type</button></p>
          </>
        )}
      </form>
    </div>
  );
}
