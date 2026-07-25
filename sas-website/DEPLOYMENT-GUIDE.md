# SAS — Step-by-step deployment (Vercel + Sanity + Web3Forms)

You will end up with:
- The site live on Vercel (HTTPS, your domain).
- Services/Projects editable in Sanity.
- Every contact submission BOTH emailed to you (Web3Forms) AND saved in Sanity.

Do the phases in order. ~30–45 min the first time.

────────────────────────────────────────
PHASE 0 — Accounts & tools (5 min)
────────────────────────────────────────
Create free accounts: GitHub (github.com), Vercel (vercel.com — sign up WITH GitHub),
Sanity (sanity.io), Web3Forms (web3forms.com).
Install Node.js LTS (nodejs.org) — gives you `node` and `npm`. Verify: `node -v`.

────────────────────────────────────────
PHASE 1 — Web3Forms key (email option) (2 min)
────────────────────────────────────────
1. Go to web3forms.com.
2. Enter the email where you want to RECEIVE submissions (e.g. smart.architecture.signature@gmail.com).
3. Copy the Access Key it shows (looks like a UUID). Keep it for Phase 8.

────────────────────────────────────────
PHASE 2 — Put the site on GitHub (5 min)
────────────────────────────────────────
1. Unzip sas-website.zip.
2. In a terminal, inside the sas-website folder:
     git init
     git add .
     git commit -m "SAS website"
3. On github.com: New repository → name it "sas-website" → Private → Create (don't add README).
4. Copy the two "push an existing repository" lines GitHub shows, e.g.:
     git remote add origin https://github.com/YOU/sas-website.git
     git branch -M main
     git push -u origin main

────────────────────────────────────────
PHASE 3 — Deploy on Vercel (5 min)
────────────────────────────────────────
1. vercel.com → Add New… → Project.
2. Import your "sas-website" repo (authorize GitHub if asked).
3. Framework Preset: "Other" (it's a static site). Leave build settings empty.
4. Click Deploy. After ~30s you get a URL like https://sas-website-xxxx.vercel.app.
   → The site works now. The form falls back to the visitor's email app until Phase 8.
   → The `api/contact.js` file is already live as a serverless function at /api/contact.

────────────────────────────────────────
PHASE 4 — Create the Sanity project + Studio (5 min)
────────────────────────────────────────
1. In a terminal, in a SEPARATE folder (not the website folder):
     npm create sanity@latest -- --template clean --create-project "SAS" --dataset production
2. When prompted:
     - Login (browser opens) → sign in.
     - "Use TypeScript?" → No  (keeps it JavaScript, matches the provided schema files).
     - Output path → accept default (creates a folder like ./sas).
     - Package manager → npm.
3. cd into the new folder and start it:
     npm run dev
   Opens http://localhost:3333. Log in — you'll see an empty Studio.

────────────────────────────────────────
PHASE 5 — Add the schemas + content (10 min)
────────────────────────────────────────
1. In the Studio folder, find the `schemaTypes` folder (created by the CLI; has index.js).
2. Copy these 4 files from the website's `sanity/schemas/` into that `schemaTypes` folder,
   overwriting index.js:
     service.js   project.js   submission.js   index.js
3. Confirm `sanity.config.js` registers them (the CLI default already does this):
     import {schemaTypes} from './schemaTypes'
     export default defineConfig({ /* ... */ schema: { types: schemaTypes } })
4. The dev server hot-reloads. You now see "Service", "Project", "Contact submission" in the sidebar.
5. Add content: create your 6 Services (set Order 1–6, fill title/short label/description/features,
   upload an image) and 4 Projects. Click Publish on each. (Contact submission fills itself later.)
6. (Optional but recommended) Deploy the Studio so you can edit from anywhere:
     npx sanity deploy
   Pick a hostname → gives you https://YOURNAME.sanity.studio

────────────────────────────────────────
PHASE 6 — Wire content into the site (3 min)
────────────────────────────────────────
1. Find your Project ID: it's in sanity.config.js (projectId: '...') or at manage.sanity.io.
2. In the website's index.html, near the top of <script>, set:
     const SANITY = { projectId:"YOUR_PROJECT_ID", dataset:"production", apiVersion:"2024-01-01", useCdn:true };
   (Leave CONTACT_ENDPOINT and WEB3FORMS_KEY as they are — email is handled server-side.)
3. Save, then push:
     git add index.html && git commit -m "connect sanity" && git push
   Vercel auto-redeploys. The site now pulls Services/Projects from Sanity.

────────────────────────────────────────
PHASE 7 — Write token + allow your domain (5 min)
────────────────────────────────────────
At manage.sanity.io → open your SAS project → API:
1. CORS origins → Add CORS origin:
     - Add your Vercel URL (https://sas-website-xxxx.vercel.app)
     - Add http://localhost:3333  (for local Studio)
     - (Later) add your custom domain
     - "Allow credentials": OFF. Save each.
2. Tokens → Add API token:
     - Name: "website-writer"
     - Permissions: Editor
     - Create → COPY the token (starts with sk...). You won't see it again.
   This token is a SECRET — it goes only into Vercel (next phase), never into index.html.

────────────────────────────────────────
PHASE 8 — Turn on storage + email in Vercel (5 min)  ← uses BOTH options
────────────────────────────────────────
Vercel → your project → Settings → Environment Variables → Add New. Add these four
(Environment: Production, and tick Preview/Development too if you want):

   SANITY_PROJECT_ID     = your project id
   SANITY_DATASET        = production
   SANITY_WRITE_TOKEN    = sk...   (the token from Phase 7)
   WEB3FORMS_KEY         = your Web3Forms access key (from Phase 1)

Save. Then redeploy so the function picks them up:
   Vercel → Deployments → latest → ⋯ menu → Redeploy
   (or just: git commit --allow-empty -m "env" && git push)

Now every submission runs through /api/contact and does BOTH:
   → creates a "submission" document in Sanity (saved), AND
   → emails you via Web3Forms (notified).

────────────────────────────────────────
PHASE 9 — Test it (2 min)
────────────────────────────────────────
1. Open your live Vercel site → Contact → fill the form → Send.
2. Button should say "✓ Message sent".
3. Check your email inbox → the Web3Forms notification is there.
4. Open Sanity Studio → "Contact submission" → your test appears (newest first).
If email arrives but nothing in Sanity → recheck SANITY_WRITE_TOKEN / PROJECT_ID and that the
token has Editor permission. If neither works, the form falls back to opening the email app (never loses a lead).

────────────────────────────────────────
PHASE 10 — Custom domain (optional, 5 min)
────────────────────────────────────────
1. Vercel → Settings → Domains → add your domain → follow the DNS records it shows.
2. Go back to Sanity → API → CORS origins → add the custom domain too.

────────────────────────────────────────
MANAGING IT DAY-TO-DAY
────────────────────────────────────────
- Read leads: Sanity Studio → "Contact submission" (or your inbox / web3forms.com dashboard).
- Backup everything: in the Studio folder run  npx sanity dataset export production
  → a .tar.gz with all documents + images. Do this whenever you like.
- Edit site content: change Services/Projects in Sanity → Publish → live on next load.
  Hero/About/Why-SAS/phone text lives in index.html (edit + git push).
- Rotate the token anytime: Sanity → API → Tokens (delete + create a new one, update Vercel env).

────────────────────────────────────────
IS IT SECURE?
────────────────────────────────────────
- The browser holds only PUBLIC values (Sanity projectId, read-only). The write token lives only
  in Vercel's env and is used server-side by api/contact.js.
- vercel.json sets a strict Content-Security-Policy, X-Frame-Options: DENY, HSTS, nosniff, etc.
  Vercel serves HTTPS automatically.
- Spam: hidden honeypot + server-side validation. Add Web3Forms captcha for more.
- The public dataset only exposes what you Publish; submissions are written with the server token
  and read only inside your logged-in Studio, never by the public site.
