// Saves an early access request. Every request is stored in Vercel Blob (private),
// then copied to the Parsl Customer CRM sheet if SHEET_WEBHOOK_URL is set.
import { put } from '@vercel/blob';

const clean = (v, n = 200) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};

  // Honeypot: bots fill the hidden field. Pretend success, store nothing.
  if (clean(b.company_website)) return res.status(200).json({ ok: true });

  const entry = {
    receivedAt: new Date().toISOString(),
    name: clean(b.name, 120),
    org: clean(b.org, 160),
    role: clean(b.role, 120),
    sites: clean(b.sites, 40),
    contact: clean(b.contact, 160),
    consent: b.consent === true,
    page: clean(b.page, 300),
  };
  if (!entry.name || !entry.org || !entry.contact || !entry.consent) {
    return res.status(400).json({ ok: false, error: 'missing' });
  }

  let stored = false;
  try {
    const id = entry.receivedAt.replace(/[:.]/g, '-') + '-' + Math.random().toString(36).slice(2, 8);
    await put(`early-access/${id}.json`, JSON.stringify(entry, null, 2), {
      access: 'private', contentType: 'application/json', addRandomSuffix: false,
    });
    stored = true;
  } catch (e) {
    console.error('blob failed', e?.message);
  }

  let synced = false;
  if (process.env.SHEET_WEBHOOK_URL) {
    try {
      const r = await fetch(process.env.SHEET_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...entry, secret: process.env.SHEET_WEBHOOK_SECRET || '' }),
        redirect: 'follow',
      });
      synced = r.ok;
    } catch (e) {
      console.error('sheet failed', e?.message);
    }
  }

  if (!stored && !synced) return res.status(500).json({ ok: false });
  return res.status(200).json({ ok: true });
}
