// Lists saved early access requests for the Parsl team.
// Call with header: Authorization: Bearer <ADMIN_TOKEN>
import { list, get } from '@vercel/blob';

export default async function handler(req, res) {
  const token = process.env.ADMIN_TOKEN;
  if (!token || req.headers.authorization !== `Bearer ${token}`) return res.status(401).json({ ok: false });
  const { blobs } = await list({ prefix: 'early-access/' });
  const out = [];
  for (const b of blobs) {
    try {
      const r = await get(b.pathname, { access: 'private' });
      out.push(JSON.parse(await new Response(r.stream).text()));
    } catch (e) { out.push({ pathname: b.pathname, error: e?.message }); }
  }
  out.sort((a, b) => String(b.receivedAt).localeCompare(String(a.receivedAt)));
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ ok: true, count: out.length, requests: out });
}
