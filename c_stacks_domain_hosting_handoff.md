# C-Stacks Hub — Domain, Hosting & Monetization Handoff

**Date:** December 9, 2026  
**Owner:** Chaniru Weerasinghe  
**Primary Domain:** `cstacks.app`  
**Goal:** Consolidate all personal web apps and utilities under a single international brand (`cstacks.app`), offering a mix of free and paid tools on a $0/month hosting stack.

---

## 1. Domain Registration Summary

* **Domain:** `cstacks.app`
* **Registrar:** Cloudflare Registrar
* **Status:** Registered & Active
* **Pricing:** $8.20 (Year 1) | Renews at $14.20/year (Expires Dec 9, 2027)
* **Auto-Renewal:** Enabled (can be managed in Cloudflare Dashboard → Domains → Registrations)
* **Included Free Features:**
  * Automatic HTTPS/SSL (`.app` enforces HTTPS by default; no paid SSL needed)
  * WHOIS Privacy (personal details redacted)
  * DNSSEC
  * Cloudflare Email Routing / Forwarding (e.g., `hello@cstacks.app` → personal Gmail)

---

## 2. Architecture & Subdomain Strategy

Instead of buying separate domains for each tool, all projects will live under **`cstacks.app`**:
* **Main Hub:** `https://cstacks.app` (Central directory / showcase for all tools)
* **Individual Tools:** Subdomains pointing to their respective free hosts (e.g., `orderby.cstacks.app`, `netflash.cstacks.app`, etc.)

---

## 3. Hosting & Tech Stack Decisions

### Why We Are Moving Off Vercel
* Vercel's free Hobby plan **prohibits commercial use**.
* The existing C-Stacks deployment on Vercel is currently down due to an unpaid Pro plan ($20/month).
* **Action:** Cancel/downgrade the Vercel Pro plan and migrate the frontend to Cloudflare Pages.

### New $0/Month Commercial-Friendly Stack
1. **Frontend Hosting — Cloudflare Pages (Free)**
   * Commercial use is allowed.
   * Unlimited bandwidth for static sites (ideal for 3D/visual hubs).
   * Native 1-click custom domain & SSL setup with `cstacks.app`.
   * Automatic CI/CD deployments via GitHub (`git push` to deploy) or Direct Upload.
2. **Auth & Database — Firebase Spark Plan (Free)**
   * Commercial use is allowed.
   * Includes Authentication, Firestore (1 GiB storage, 50k reads/day, 20k writes/day), and Realtime DB (1 GB storage, 10 GB/month downloads).
   * *Limitations to note:* Firebase Hosting free tier caps at 360 MB/day transfer; Cloud Functions and Cloud Storage file uploads require upgrading to the Blaze (pay-as-you-go) plan.
3. **Backend / Webhooks (Future) — Cloudflare Workers (Free)**
   * 100,000 requests/day on the free tier.
   * Can be used to handle payment webhooks and update Firebase user status without needing Firebase Cloud Functions.

---

## 4. Planned Monetization Strategy

* **Target Audience:** International users (operating from Sri Lanka).
* **Recommended Payment Providers (Merchant of Record):** **Lemon Squeezy** or **Paddle**.
  * Handles global card payments, international sales tax/VAT, and payouts to Sri Lanka without requiring a Stripe account.
  * Use hosted checkout links so raw card details are never processed directly on the static frontend.

---

## 5. Immediate Next Steps (For Antigravity / Continuation)

1. **Verify Domain Email:** Check Gmail (including Spam/Promotions) for the ICANN/Cloudflare verification email and click the confirmation link so `cstacks.app` stays active.
2. **Cancel Vercel Pro:** Downgrade or cancel the pending Vercel Pro subscription to avoid charges.
3. **Deploy C-Stacks to Cloudflare Pages:**
   * Go to **Cloudflare Dashboard → Compute → Workers & Pages → Create → Pages**.
   * Connect the **C-Stacks** GitHub repository (or use Direct Upload for the built `dist`/`build` folder).
   * Configure the framework preset (Vite / React / Next.js) and any `.env` variables, then deploy.
4. **Attach Custom Domain:**
   * In the new Cloudflare Pages project, go to **Custom domains → Set up a custom domain → `cstacks.app`**.
   * Confirm automatic DNS and SSL activation.
5. **Connect Tool Subdomains:**
   * Deploy or point existing tools to subdomains (`toolname.cstacks.app`) via Cloudflare DNS / Pages Custom Domains.
6. **(Optional) Set Up Custom Email:**
   * Enable Cloudflare Email Routing to create `contact@cstacks.app` or `support@cstacks.app` forwarding to Gmail.