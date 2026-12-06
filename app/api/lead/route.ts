import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 5;
}

const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'bad_json' }, { status: 400 }); }

  // Bot checks: honeypot filled or form submitted implausibly fast. Pretend success.
  if (str(b.company_website) || (typeof b.elapsed_ms === 'number' && b.elapsed_ms < 2500)) return NextResponse.json({ ok: true });

  const consent = (b.consent || {}) as Record<string, unknown>;
  const lead = {
    first_name: str(b.first_name, 80), last_name: str(b.last_name, 80), email: str(b.email, 160), phone: str(b.phone, 40), project: str(b.project, 80),
    page: str(b.page, 300), referrer: str(b.referrer, 400), form_id: str(b.form_id, 80),
    attribution: typeof b.attribution === 'object' && b.attribution ? b.attribution : {},
    consent: { given: consent.given === true, text: str(consent.text, 3000), version: str(consent.version, 20), at: str(consent.at, 40), ip, user_agent: str(req.headers.get('user-agent'), 300) },
    received_at: new Date().toISOString(),
    source: 'superiorbathsystem.com',
  };
  const digits = lead.phone.replace(/\D/g, '').replace(/^1/, '');
  if (!lead.first_name || !lead.last_name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email) || digits.length !== 10 || !lead.consent.given) {
    return NextResponse.json({ ok: false, error: 'invalid' }, { status: 422 });
  }

  const hook = process.env.LEAD_WEBHOOK_URL;
  if (!hook) {
    // Never lose leads silently in production: fail loudly so the form shows the phone fallback.
    if (process.env.NODE_ENV === 'production') {
      console.error('LEAD_WEBHOOK_URL is not configured; lead not delivered');
      return NextResponse.json({ ok: false, error: 'not_configured' }, { status: 503 });
    }
    console.log('[lead:dev] not delivered (no LEAD_WEBHOOK_URL)', { ...lead, email: '***', phone: '***' });
    return NextResponse.json({ ok: true, delivered: false });
  }
  try {
    const r = await fetch(hook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead), signal: AbortSignal.timeout(10_000) });
    if (!r.ok) throw new Error('webhook status ' + r.status);
    return NextResponse.json({ ok: true, delivered: true });
  } catch (e) {
    console.error('lead delivery failed', e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false, error: 'delivery_failed' }, { status: 502 });
  }
}
