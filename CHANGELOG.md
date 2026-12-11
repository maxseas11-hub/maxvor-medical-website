# 📝 MAXVOR Medical Platform — Iteration Changelog

All notable changes, product uploads, architectural refactorings, and SEO milestones for the MAXVOR Medical website are documented in this file.

---

## [v2.6.0] - 2026-11-30
### 🇬🇧 English-Only Public Site Transition
- Removed the public language switcher and retired French frontend data modules while preserving the English product/article catalogs and all existing IDs and Slugs.
- Forced the public language context to English and clears the legacy `maxvor_lang` browser preference so old French selections cannot reopen.
- Preserved language-neutral product and article detail routes and English canonical URL generation; removed the sitemap `xhtml` namespace used for language alternates.
- Updated site-data loading and saving to strip retired French catalog fields without overwriting English content or unrelated admin data.
- Restored the existing Inter font loading reference; no unrelated visual or product-image changes are included in this language transition.

---

## [v2.6.1] - 2026-12-01
### 🖼️ Admin Gallery Authority Fix
- Existing products now treat the saved admin `image` and `gallery` as the authoritative image set; source-code galleries are no longer appended during synchronization.
- Newly added products without an admin record still initialize from the source catalog gallery.
- This preserves manually removed images across future builds and deployments without changing product IDs, Slugs, detail routes, or query behavior.
- Existing server gallery records still require a one-time Admin cleanup for images that were previously saved; no physical files in `assets/uploads/` are removed by this change.

## [v2.6.2] - 2026-12-01
### 📝 Blog Content Expansion and Reading-Time Cleanup
- Removed public reading-time labels from the blog listing and article detail views while retaining the admin `readTime` field for backward-compatible editing.
- Added 10 English SEO-focused blog articles with unique IDs and Slugs, preserving all existing article records and routes.
- Product catalog data, product image assets, admin site data, and uploaded assets are unchanged; the deployment package continues to exclude dynamic API data and uploads.

## [v2.6.3] - 2026-12-11
### 🛡️ Deployment Protection and Admin Image Authority
- Recorded the mandatory deployment preflight: read the server's latest dynamic data and `assets/uploads/` before any deployment; never overwrite backend-managed data or images with an older source version.
- Confirmed that the latest admin-updated Endoscopy Systems & Instruments images remain server-authoritative and must not be replaced by static deployment packages.
- Added the post-image-update cleanup rule: only after the user finishes a batch image update, inspect unreferenced upload files; back up or recycle them first, and never remove newly uploaded files with unconfirmed purpose.
- Admin-uploaded product images do not need to be pushed to GitHub; GitHub stores source code and static project assets, while production dynamic data and uploads remain on the server.

---

## [v2.5.0] - 2026-11-24
### 🔄 Full 73 Products Sync, Bidirectional Persistence & Admin Version Logging
- **73 Woke Endoscopy & Consumables Catalog**: Uploaded all 33 Woke Medical endoscopy products (33 Endoscopy + 27 Ultrasound + 13 Bandage = 73 Total Products), strictly adhering to Excel titles with zero model numbers displayed on the frontend.
- **Bidirectional Merge Engine (`siteStore.js`)**: Refactored `fetchServerSiteData()` with `mergeProductsWithCode` and `mergeCategoriesWithCode`, ensuring server-side `App_Data/site_data.json` automatically merges with codebase updates and auto-persists without dropping products (fixing the 73 -> 40 rollback bug).
- **Admin Customization Protection**: Ensured user modifications in `/admin` (uploaded gallery images, status toggles, custom specs, and SEO overrides) are 100% preserved and never overwritten by future code updates.
- **Image Mirroring & Multi-Tier Fallback**: Mirrored all product assets across `/assets/images/` and `/assets/images/gspmed/`, and injected `onError` smart category image fallbacks across all frontend and admin components to eliminate broken image icons.
- **Admin Audit Logging**: Added automatic timestamp tracking (`lastUpdated`) and manual update version tracking standards.

---

## [v2.4.0] - 2026-11-20
### 🌟 Endoscopy Expansion, Layout Matrix & GitHub Continuity
- **Endoscopy Systems Upload**: Uploaded 28 Woke Medical endoscopy products (Nephroscopes, Ureteroscopes, Cystoscopes, Hysteroscopes, Fetoscopes, 4K UHD Cameras, 100W LED Light Sources, Irrigators, Guide Wires) with strictly omitted model numbers in accordance with compliance guidelines.
- **3-Column Category Grid**: Refactored the homepage `Featured Medical Product Categories` grid into a balanced 3-column wide layout (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-[1720px]`).
- **Category Matrix Asset Generation**: Created clean white-background 4-instrument category banners (`cat-endoscopy-matrix.png` & `cat-endoscopy-square.png`).
- **Product Reordering**: Reordered full product catalog (Ultrasound Probes first, Bandages second, Endoscopy products at the end).
- **Persistent API & LocalStorage Migration**: Added `findStoredData()` multi-version loader and enhanced `preview-server.cjs` with `/api/site-data.ashx` and `/api/upload.ashx` disk persistence to protect all `/admin` user customizations.
- **AI Handover System**: Created `AI_HANDOVER_MANUAL.md` and initialized GitHub synchronization to `maxseas11-hub/maxvor-medical-website`.

---

## [v2.3.0] - 2026-11-19
### 🔍 Sonostar Probes, SEO Clean Slugs & GSC XML Fixes
- **19 Sonostar Ultrasound Probes Upload**: Parsed official Excel specifications, mapped white-background probe images, and integrated 19 authorized models.
- **Unauthorized Models Exclusion**: Strictly excluded `CP-6CPL`, `CP-6F`, and `CP-8C` due to pending authorization.
- **Clean Clinical SEO Slugs**: Eliminated internal brand codes and model strings from URLs, ensuring clean descriptive routes.
- **Sitemap XML Parsing Repair**: Rebuilt `sitemap.xml` with standard XML tree generation, fixing premature closing tags and achieving 100% Google Search Console validity.
- **Admin Store Synchronization**: Implemented `mergeProductsWithCode` and `mergeArticlesWithCode` in `siteStore.js`.

---

## [v2.2.0] - 2026-11-17
### 📑 Blog Pagination & URL Routing Sync
- **10-Article Pagination**: Implemented clean pagination on `/blog` with bidirectional synchronization between `useSearchParams` (`?page=X`) and router parameters.
- **History Navigation**: Enabled accurate browser back/forward progress restoration without layout shifting.

---

## [v2.1.0] - 2026-11-16
### 🧭 Resources Navigation & Interactive FAQ
- **Resources Nav Menu**: Inserted `Resources` dropdown in top navigation between `Certifications` and `Blogs`.
- **Interactive Categorized FAQ**: Built categorized accordion FAQ page with real-time keyword search and bottom procurement CTA.

---

## [v2.0.0] - 2026-11-13
### 🏢 About Us Restructure & Bilingual Clinical Knowledge Base
- **About Us Page Overhaul**: De-numbered layout into cohesive corporate narrative sections.
- **7 Clinical SOP Articles**: Published comprehensive bilingual guides covering POCUS ultrasound workflows and orthopedic dressing techniques.

---

## [v1.0.0] - 2026-10-30
### 🚀 Initial Bilingual Platform Launch
- Initial React 18 + Vite SPA architecture with English & French localization.
- Pure minimalist white/gray UI theme and initial product/category setup.
- Windows Server IIS `web.config` deployment configuration.
