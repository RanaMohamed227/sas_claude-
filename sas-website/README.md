# Smart Architecture Signature — website

A single-page, static site (plain HTML/CSS/JS). No build step, no server, no database.
It works as-is, and optionally pulls Services & Projects from **Sanity** and sends the
contact form to your inbox via **Web3Forms**.

```
sas-website/
├─ index.html          ← the whole site
├─ assets/             ← images (referenced by index.html)
├─ vercel.json         ← Vercel config (caching, clean URLs)
├─ sanity/schemas/     ← paste these into your Sanity Studio
└─ README.md
```

Two settings live at the top of the `<script>` in `index.html`:

```js
const WEB3FORMS_KEY = "";  // paste to send the form to your email
const SANITY = { projectId:"", dataset:"production", apiVersion:"2024-01-01", useCdn:true };
```

Leave them blank and the site still works: the form opens the visitor's email app,
and the built-in Services/Projects content is used.

---

## 1) Deploy to Vercel

**Easiest (drag & drop):**
1. Go to https://vercel.com → sign in.
2. Project → Deploy → drag this whole `sas-website` folder onto the page (or zip it and drop the zip).
3. Vercel detects a static site — no framework, no build command. Click **Deploy**.
4. You get a live URL like `sas-website.vercel.app`. Add your custom domain under **Settings → Domains**.

**Or via Git (recommended for updates):**
1. Push this folder to a GitHub repo.
2. Vercel → **Add New → Project** → import the repo → **Deploy**.
3. Every push to `main` redeploys automatically.

**Or via CLI:**
```bash
npm i -g vercel
cd sas-website
vercel          # preview
vercel --prod   # production
```

---

## 2) Make the contact form email you (Web3Forms — free, no backend)

1. Go to https://web3forms.com → enter the email you want messages delivered to → copy the **Access Key**.
2. Open `index.html`, set:
   ```js
   const WEB3FORMS_KEY = "your-access-key-here";
   ```
3. Redeploy. Submissions now arrive in that inbox. If a send ever fails, the form
   automatically falls back to opening the visitor's email app pre-filled.

*(No key? The form skips the API and just opens the visitor's mail app addressed to
`smart.architecture.signature@gmail.com`. To change that address, edit the `MAIL`
constant in `index.html`.)*

---

## 3) Connect Sanity.io (optional — edit Services & Projects without touching code)

The site fetches content from Sanity **in the browser** (no server). You only need a Studio to edit content.

### 3a. Create the Studio
```bash
npm create sanity@latest -- --template clean --create-project "SAS" --dataset production
cd <the-folder-it-creates>
```
When prompted, choose TypeScript **no** (or yes — both fine) and the default output path.

### 3b. Add the schemas
Copy the three files from this bundle's `sanity/schemas/` into your Studio's
`schemaTypes/` (or `schemas/`) folder, then register them in `sanity.config.js`:
```js
import {schemaTypes} from './schemaTypes'   // or './schemas'
export default defineConfig({
  // ...
  schema: { types: schemaTypes },
})
```
> `schemas/index.js` already exports `schemaTypes = [service, project]`.

### 3c. Run the Studio & add content
```bash
npm run dev        # opens http://localhost:3333
```
Create your **Service** entries (set `order` 1–6, add title, short label, description,
features, image) and **Project** entries (order, title, tag, meta, location, client,
tools, role, outcome, case-study bullets, image). Click **Publish** on each.

### 3d. Make the dataset readable + allow your domain (CORS)
1. https://www.sanity.io/manage → your project → **API**.
2. **Datasets**: keep `production` **public** (public read is fine for a marketing site).
3. **CORS origins → Add origin**: add your Vercel URL (e.g. `https://sas-website.vercel.app`)
   and your custom domain, plus `http://localhost:3333` if testing. Leave "Allow credentials" unchecked.

### 3e. Point the site at your project
Find your **Project ID** (top of the Manage page or in `sanity.config.js`). In `index.html`:
```js
const SANITY = { projectId:"abc12xyz", dataset:"production", apiVersion:"2024-01-01", useCdn:true };
```
Redeploy. On load, the site pulls Services & Projects from Sanity and re-renders them.
If Sanity is unreachable or empty, it silently keeps the built-in content — so the page never breaks.

### Deploy the Studio (so non-devs can edit)
```bash
npx sanity deploy      # gives you a hosted studio at <name>.sanity.studio
```

---

## Notes
- **Images from Sanity** load via the Sanity CDN automatically (the site reads `image.asset->url`).
- **Only Services & Projects** are wired to Sanity. Hero text, About, Vision/Mission,
  Why-SAS and contact details are in `index.html` (search for the text to edit). Ask if
  you'd like those made editable in Sanity too.
- **Reduced motion** is respected: the (deliberately lively) animations pause for visitors
  who set "reduce motion" in their OS.
