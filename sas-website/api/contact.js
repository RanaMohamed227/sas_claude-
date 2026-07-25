// Vercel serverless function — receives contact submissions, stores them in Sanity,
// and (optionally) emails a notification. No secrets ever reach the browser.
// Runtime: Node.js (Vercel provides global fetch). No npm dependencies required.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { name, email, region, service, message, company } = body;

    // Honeypot: real users leave "company" empty. Pretend success for bots.
    if (company) return res.status(200).json({ success: true });

    if (!name || !email) {
      return res.status(400).json({ success: false, error: 'Name and email are required.' });
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Please provide a valid email.' });
    }
    // Basic size guard
    const clip = (s, n) => String(s || '').slice(0, n);
    const doc = {
      _type: 'submission',
      name: clip(name, 120),
      email: clip(email, 160),
      region: clip(region, 40),
      service: clip(service, 160),
      message: clip(message, 4000),
      createdAt: new Date().toISOString(),
    };

    const PID = process.env.SANITY_PROJECT_ID;
    const DS = process.env.SANITY_DATASET || 'production';
    const TOKEN = process.env.SANITY_WRITE_TOKEN;
    const W3 = process.env.WEB3FORMS_KEY;

    let stored = false;
    let emailed = false;

    // 1) Persist to Sanity (write token stays server-side)
    if (PID && TOKEN) {
      const r = await fetch(`https://${PID}.api.sanity.io/v2024-01-01/data/mutate/${DS}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
        body: JSON.stringify({ mutations: [{ create: doc }] }),
      });
      if (!r.ok) {
        const t = await r.text().catch(() => '');
        console.error('Sanity write failed', r.status, t);
      } else {
        stored = true;
      }
    }

    // 2) Email notification (optional, via Web3Forms)
    if (W3) {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: W3,
          subject: 'New consultation request: ' + (doc.service || 'SAS'),
          from_name: 'SAS Website',
          name: doc.name, email: doc.email, region: doc.region,
          service: doc.service, message: doc.message,
        }),
      });
      emailed = r.ok;
    }

    if (!stored && !emailed) {
      // Nothing configured or both failed — tell the client so it can fall back to mailto.
      return res.status(502).json({ success: false, error: 'No delivery method configured.' });
    }
    return res.status(200).json({ success: true, stored, emailed });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error.' });
  }
}
