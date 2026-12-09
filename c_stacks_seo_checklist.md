# C-Stacks SEO & AI Visibility Checklist

**Domain:** `https://cstacks.app`
**Stack:** Next.js (Static Export `output: "export"`) on Cloudflare Pages
**Purpose:** Standard checklist to verify before deploying any new page, tool, or major update to C-Stacks.

---

## 1. Technical SEO & Crawling

- [ ] **Canonical URL:** `metadataBase` is set to `https://cstacks.app` and every page declares `alternates.canonical`.
- [ ] **`robots.txt` (`app/robots.ts`):**
  - Allows `User-Agent: *` for public routes.
  - Explicitly allows AI search crawlers (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-Web`, `PerplexityBot`, `Google-Extended`, `GoogleOther`, `Applebot-Extended`, `Meta-ExternalAgent`, `Amazonbot`, `DuckAssistBot`, `CCBot`, `cohere-ai`).
  - Declares `Sitemap: https://cstacks.app/sitemap.xml`.
- [ ] **`sitemap.xml` (`app/sitemap.ts`):**
  - Includes all public routes with `lastModified`, `changeFrequency`, and `priority`.
  - Works with Next.js static export (`export const dynamic = "force-static"`).
- [ ] **Static HTML Rendering:**
  - Key headings, tool names, descriptions, and links are rendered in static HTML (not hidden behind client-only loading spinners).

---

## 2. AI Search & Generative Engine Optimization (GEO)

- [ ] **`/llms.txt` (`public/llms.txt`):**
  - Concise, machine-readable summary of C-Stacks, its owner, and every listed tool (name, category, one-line description, and URL).
  - Updated whenever a new tool is added to `data/projects.ts` or moved to a `*.cstacks.app` subdomain.
- [ ] **Answer-First Copy:**
  - Hero section and tool descriptions clearly state what C-Stacks and each tool do within the first 1-2 sentences.

---

## 3. Structured Data (JSON-LD)

- [ ] **Root Hub Schema (`app/layout.tsx` or `app/page.tsx`):**
  - `Organization` / `Person` schema with `name`, `url` (`https://cstacks.app`), `sameAs` (GitHub, LinkedIn, etc.), and `knowsAbout`.
  - `WebSite` schema for `https://cstacks.app`.
  - `ItemList` of `SoftwareApplication` entries for the tools in `data/projects.ts` (updated when tools are added or URLs change).

---

## 4. Social Graph & Link Previews

- [ ] **OpenGraph (`og:*`):**
  - `og:title` (under 60-70 characters)
  - `og:description` (150-160 characters)
  - `og:url` (`https://cstacks.app`)
  - `og:type` (`website`)
  - `og:image` (`1200x630` PNG/JPG in `public/`, verified to exist)
- [ ] **Twitter / X Cards:**
  - `twitter:card` set to `summary_large_image`
  - `twitter:title`, `twitter:description`, and `twitter:image` aligned with OpenGraph.

---

## 5. New Tool / Subdomain Addition Checklist

Whenever a new tool is added to `data/projects.ts` or migrated to `*.cstacks.app`:

- [ ] Add/update the tool entry in `data/projects.ts` with accurate `title`, `eyebrow`, `description`, `link`, and `image`.
- [ ] Verify the tool's preview image exists in `public/previews/`.
- [ ] Update `public/llms.txt` with the new tool's name, description, and URL.
- [ ] Confirm JSON-LD `ItemList` dynamically reads from `data/projects.ts` (so it stays in sync automatically).
- [ ] Run `npm run build` and verify `out/` generates cleanly without errors.
