# Astro With You — Unified Web App (`v12.0.0`)

Responsive **Phone, Tablet & Desktop** React + Vite + Tailwind CSS v4 web application for **Astro With You**, designed to share the same Supabase Auth, PostgreSQL Database, and Node.js Socket.IO backend with the Android App — while also running out-of-the-box in **Demo Mode** for free testing on **GitHub Pages**.

---

## 1. Free Deployment on GitHub Pages (Testing)

This ZIP already includes `base: './'` in `vite.config.js` and `.github/workflows/deploy-pages.yml`.

1. Create a **public** repository on GitHub (e.g. `astrowithyou-web`).
2. Extract this ZIP and push its contents to `main`:
   ```cmd
   git init
   git add .
   git commit -m "Deploy Astro With You Web App v12.0"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/astrowithyou-web.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. Wait ~2 minutes for the **Deploy Astro With You Web App to GitHub Pages** workflow to turn green — your live test URL will appear at:
   `https://<YOUR_USERNAME>.github.io/astrowithyou-web/`

> **Note:** GitHub Pages hosts static frontends only (Demo Mode runs automatically via `localStorage`). Never commit real API secrets to a public repository. For live production with payments, deploy to **Cloudflare Pages**, **Vercel** (`vercel.json` included), or **Netlify** (`netlify.toml` included).

---

## 2. Run Locally

```cmd
npm install
npm run dev
```

Open `http://localhost:5173`. Click **Portal / Login** in the top bar (or press `Ctrl + Shift + A`) to switch instantly between **User**, **Partner (Astrologer)**, and **Admin** portals in Demo Mode.

---

## 3. Connect to Live Android Backend (Production Mode)

1. Copy `.env.example` to `.env` (or configure Environment Variables on Vercel / Netlify / Cloudflare Pages).
2. Set:
   - `VITE_DEMO_MODE=false`
   - `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` (same project as your Flutter Android app)
   - `VITE_BACKEND_URL` (your deployed Node.js backend from the Android App ZIP)
   - `VITE_RAZORPAY_KEY_ID` (your Razorpay Key ID)
