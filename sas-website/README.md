# Smart Architecture Signature — website

A fast, static marketing site (one `index.html` + `assets/`) with an optional secure backend:
contact submissions are **stored in Sanity** and **emailed** to you via a Vercel serverless
function, and Services/Projects can be **edited in Sanity** without touching code.
No secret ever ships to the browser.

```
sas-website/
├─ index.html            ← the whole site (HTML + CSS + JS, inline)
├─ assets/               ← images + hero video
├─ api/contact.js        ← serverless: stores submission in Sanity + emails you
├─ sanity/schemas/       ← paste into your Sanity Studio (service, project, submission)
├─ vercel.json           ← security headers + caching + clean URLs
├─ .env.example          ← env vars the function needs
└─ .gitignore
```

Config in `index.html` (top of `<script>`), all safe to be public:
```js
const CONTACT_ENDPOINT = "/api/contact";                    // leave as-is
const WEB3FORMS_KEY     = "";                               // optional email fallback (public-safe)
const SANITY = { projectId:"", dataset:"production", ... }; // public, READ-ONLY (live content)
```
Works with all blank (form falls back to the visitor's email app; built-in content is used).

---

## Data flow (how a submission really gets saved)

```
Visitor submits  ──POST /api/contact──▶  serverless function
                                          ├─ writes `submission` doc → Sanity   ✅ saved
                                          └─ emails you (Web3Forms)             ✅ notified
                                          ▼
                                     { success:true }  → "Message sent"
```
If the endpoint is unreachable, the browser falls back to Web3Forms (if a key is set) then to the
visitor's own email app — a lead is never lost. Saved submissions appear in Sanity Studio under
**Contact submission**, newest first.

---

## 1) Deploy to Vercel
- **Git (recommended):** push to GitHub → Vercel → Add New → Project → import → Deploy. Static site + `api/` function auto-detected, no build command.
- **Drag & drop:** vercel.com → drop the `sas-website` folder → Deploy.
- **CLI:** `npm i -g vercel` then `vercel --prod`.

Add your custom domain under Settings → Domains.

## 2) Connect Sanity (content + storage)
```bash
npm create sanity@latest -- --template clean --create-project "SAS" --dataset production
```
Copy `sanity/schemas/*` into the Studio's `schemaTypes/` and register:
```js
import {schemaTypes} from './schemaTypes'
export default defineConfig({ /* ... */ schema:{ types: schemaTypes } })
```
`npm run dev` → add Service/Project entries → Publish. `npx sanity deploy` for a hosted studio.

In manage.sanity.io → API: keep `production` dataset **public** (read), and add your Vercel URL +
domain under **CORS origins** (credentials off). Then set `SANITY.projectId` in `index.html` and redeploy.

## 3) Turn on storage + email
Sanity → API → Tokens → add an **Editor** token (`sk...`). In Vercel → Settings → Environment
Variables add (see `.env.example`): `SANITY_PROJECT_ID`, `SANITY_DATASET`, `SANITY_WRITE_TOKEN`
(secret), and optional `WEB3FORMS_KEY`. Redeploy. Submissions now save + email.

> Email-only, no DB? Skip the token, just set `WEB3FORMS_KEY`. Web3Forms also keeps submissions in its dashboard.

---

## Managing backend & storage
- **Read leads:** Sanity Studio → *Contact submission* (or your inbox / Web3Forms dashboard).
- **Backup/export:** `npx sanity dataset export production` → full `.tar.gz` of docs + assets.
- **Edit content:** Services & Projects in Sanity (Publish → live on next load). Hero/About/Why-SAS/
  phone text currently lives in `index.html`.
- **Images:** Sanity-uploaded images serve from Sanity's CDN; `assets/` holds the defaults.
- **Cost:** Sanity free tier + Vercel Hobby cover this comfortably.

## Security (why it's safe to deploy)
- **No browser secrets** — only the public Sanity `projectId`/`dataset` (read-only) and an optional
  public Web3Forms key. The Sanity **write token** is a Vercel env var, used only server-side.
- **Headers** in `vercel.json`: strict `Content-Security-Policy` (self + Google Fonts + Sanity +
  Web3Forms only), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, tight `Permissions-Policy`,
  HSTS. HTTPS by default on Vercel.
- **Spam:** hidden honeypot dropped server-side, email validated, field sizes capped. Add Web3Forms
  captcha for more.
- **Least privilege:** token scoped to one project/dataset; the public dataset never exposes
  submissions (written with the server token, read only inside the authenticated Studio).
- **Rotate** the token anytime in Sanity → API → Tokens.

> Trade-off: CSS/JS are inline in one file, so CSP uses `'unsafe-inline'` (normal for single-file
> sites; low-risk here — no third-party scripts). A stricter nonce-based CSP means splitting JS/CSS
> into files — say the word.
