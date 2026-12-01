# Rencana Rebuild inland.co.id — Astro + Cloudflare

Status: **LIVE di https://inland.co.id** (Fase 9 selesai) · Terakhir diperbarui: 2026-11-19

## Keputusan yang sudah diambil

| #   | Topik                | Keputusan                                                                                                                                                                                     |
| --- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Slug Bahasa Inggris  | **Diterjemahkan** (contoh: `/en/about-us/`, `/en/services/interior-design/`), dihubungkan via `hreflang`                                                                                      |
| 2   | Sumber konten        | **Dibuat dari nol berdasarkan screenshot** yang diberikan; foto di-crop dari screenshot. Slug URL dari sitemap Rank Math asli (lihat `migration/url-inventory.csv`)                           |
| 3   | Penyimpanan media    | **Di repo** (`src/assets/`), dioptimasi saat build — bukan di Cloudflare R2                                                                                                                   |
| 4   | URL Bahasa Indonesia | **Sama persis** dengan situs WordPress saat ini, termasuk trailing slash, di root tanpa prefix                                                                                                |
| 5   | Formulir kontak      | **Diarahkan ke WhatsApp** (pesan terisi otomatis) **dan tercatat di dashboard** (Worker `/api/contact` → Cloudflare D1 → redirect `wa.me`). D1 hanya untuk data formulir; media tetap di repo |
| 6   | Font                 | **Roboto** (self-hosted, variable woff2)                                                                                                                                                      |
| 7   | DNS domain           | Nameserver di **Cloudflare** (registrar IDwebhost). Custom domain Worker: `inland.co.id` + `www`. Email tetap Hostinger (MX/SPF/DKIM DNS only)                                                |
| 8   | Pengguna dashboard   | **Hanya pemilik.** Login dengan akun GitHub (OAuth App, gratis) — Cloudflare Zero Trust tidak dipakai karena mewajibkan kartu kredit                                                          |

---

## A. Arsitektur

```
[Dashboard /admin]  →  [API Worker Cloudflare]  →  commit ke GitHub (konten + media)
                                                        ↓
                                     GitHub Actions: build Astro + optimasi gambar
                                                        ↓
                                     Deploy ke Cloudflare Workers (static assets)
```

- Semua halaman publik **di-prerender jadi HTML statis**: tanpa query database per pengunjung, dilayani dari edge.
- Hanya 2 hal yang dinamis (Worker): **API dashboard** dan **endpoint formulir kontak**.
- Konten = file di repo: artikel Markdown/MDX, halaman & pengaturan JSON/YAML, media di `src/assets/`. Riwayat & rollback via Git.
- Alur publish dashboard: Simpan → commit → build otomatis → live ±1–3 menit.

### Aturan media di repo

- Batas: GitHub 100 MB/file (repo idealnya < 1 GB); Cloudflare 25 MiB/aset.
- Dashboard mengompres gambar sebelum commit (maks 2560px). Repo menyimpan 1 master; Astro membuat AVIF/WebP multi-ukuran saat build.
- Tanpa Git LFS. Build di **GitHub Actions** dengan cache hasil optimasi gambar.
- Video besar → embed YouTube.

### Kebijakan URL

- `trailingSlash: 'always'`, `build.format: 'directory'`.
- ID di root, EN di `/en/` dengan slug terjemahan; peta pasangan slug ID↔EN disimpan di frontmatter (`translationKey`).
- `/sitemap_index.xml` tetap tersedia di path yang sama.
- 301 redirect untuk URL warisan WordPress: `/wp-content/uploads/...`, `/category/...`, `/author/...`, `/feed/`, `/page/N/`, `?p=ID`.
- Script verifikasi: semua URL sitemap lama harus ada di build baru (target 0 hilang).

---

## B. Tahapan

### Fase 0 — Ekstraksi konten ✅ (dari screenshot)

1. ✅ Inventaris URL `migration/url-inventory.csv`: 40 URL (35 halaman + 5 artikel) dari sitemap Rank Math asli, semuanya terverifikasi.
   - 20 halaman tidak ada di screenshot (landing renovasi per kota/jenis, landing pembersihan kaca, dll.) → konten sementara ditulis ulang, ditandai `contentStatus: draft`, hanya versi ID.
2. ✅ 28 foto di-crop dari screenshot ke `src/assets/images/`.
3. ✅ Warna brand diambil dari piksel: oranye `#EF8619` → coklat `#69431F`, navy `#001F54`.
4. ✅ Logo resmi dari pemilik (`src/assets/brand/logo-inland.png`) + favicon/ikon dari bagian simbolnya.
   - ✅ WhatsApp resmi `+62 856 770 0883`, Instagram `@inland_id`.
5. ⏳ Teks lengkap per section ditranskripsi dari screenshot di Fase 3.

### Fase 1 — Fondasi proyek ✅

- Astro terbaru, TypeScript, Tailwind v4, Content Collections dengan skema tervalidasi.
- i18n (ID tanpa prefix, EN `/en/` slug terjemahan).
- CI GitHub Actions: lint, type-check, build, cek link rusak, verifikasi URL.
- Deploy Cloudflare Workers static assets; staging dengan `X-Robots-Tag: noindex`.

### Fase 2 — Desain sistem & mockup (perlu persetujuan)

- ✅ Palet diturunkan dari logo: oranye `#F2821F`, coklat `#704020`, espresso `#482818` (menggantikan navy situs lama), netral krem hangat.
- ✅ Section statistik di Beranda. **Angka sementara** (8+ tahun, 250+ proyek, 180+ klien, 6 kota) — ganti di `src/content/pages/{id,en}/home.json` atau dashboard.
  Identitas & warna tetap, tampilan dimodernkan:
- Header sticky transparan → solid saat scroll; menu mobile rapi.
- Hero: tipografi tegas, angka kepercayaan (tahun pengalaman, jumlah proyek), badge layanan.
- Kartu layanan: ikon line konsisten, hover halus.
- Galeri: grid + lightbox, filter kategori, before/after renovasi.
- Tombol WhatsApp melayang, testimoni dengan rating, footer lengkap (NAP, jam buka, peta, sosial).
- Artikel: daftar isi otomatis, waktu baca, breadcrumb, artikel terkait, kotak penulis (E-E-A-T).
- Mockup Beranda dulu → disetujui → diterapkan ke semua halaman.

### Fase 3 — Pembangunan halaman ✅

- ✅ 35 halaman ID + 15 halaman EN dengan section lengkap; 5 artikel (2 artikel sealant lengkap, 3 lainnya masih ringkasan).
- ✅ Formulir kontak: Worker `/api/contact` → D1 → WhatsApp. **Butuh** `wrangler d1 create inland-db` + migrasi saat deploy.
- ✅ Artikel EN tersedia (Fase 8).
- ✅ 3 artikel (arsitektur kuno, sejarah arsitektur, konstruksi) ditulis lengkap di Fase 8 (isi asli tidak ada di screenshot — mohon direview).
- Beranda, Tentang Kami, Layanan Kami, Kontak, Artikel (list + detail), Galeri.
- Layanan: Desain Interior, Desain Rumah, Pembangunan Rumah, Renovasi Rumah, Pembersihan Kaca Gedung, halaman Sealant.
- Accordion `<details>` native (tanpa JS), carousel CSS scroll-snap (tanpa library).
- Formulir kontak: Worker + Cloudflare Turnstile → simpan ke D1 → buka WhatsApp dengan pesan terisi (nama, kebutuhan, pesan). Riwayat tampil di dashboard.
- Perbaikan konten: judul salah di halaman Renovasi, tipografi halaman Sealant, konsistensi nomor telepon (NAP).

### Fase 4 — SEO lanjutan ✅

- ✅ FAQPage + Service JSON-LD, RSS `/feed.xml`, audit SEO otomatis di setiap build (`scripts/seo-audit.mjs`).
- Meta, canonical, `hreflang` (id, en, x-default), Open Graph, Twitter Card.
- Gambar OG otomatis per halaman/artikel saat build.
- JSON-LD: `Organization`, `LocalBusiness`/`GeneralContractor`, `WebSite`, `Service`, `Article`, `BreadcrumbList`, `FAQPage`, `ImageObject`.
- Sitemap index terpisah per tipe & bahasa, robots.txt, RSS.
- Audit otomatis di CI: duplikat judul/deskripsi, alt kosong, link rusak.

### Fase 5 — GEO / optimasi LLM ✅

- ✅ Versi Markdown tiap halaman (`/tentang-inland.md`, dll.; `noindex` agar tidak duplikat di Google), `llms.txt` menautkan ke versi Markdown, `llms-full.txt` berisi seluruh konten.
- ⏳ Saat deploy: matikan "Block AI bots" / AI Crawl Control di dashboard Cloudflare agar crawler AI tidak diblokir di level edge.
- `/llms.txt` & `/llms-full.txt` otomatis dari konten.
- Versi Markdown tiap halaman (`/halaman/index.md`).
- Blok fakta entitas konsisten (siapa, layanan, area Jabodetabek, kontak).
- FAQ di tiap halaman layanan, tanggal "terakhir diperbarui", profil penulis.
- Izinkan bot AI (GPTBot, ClaudeBot, PerplexityBot, Google-Extended) di robots.txt **dan** setting Cloudflare ("Block AI bots" harus dinonaktifkan).

### Fase 6 — Performa & cache ✅

- ✅ Lighthouse (build produksi, mobile & desktop): **100 / 100 / 100 / 100** di Beranda, Galeri, Pembersihan Kaca, dan halaman EN. Mobile FCP 0,8 dtk, LCP 1,6 dtk (simulasi 4G lambat); desktop LCP 0,4 dtk; CLS 0; TBT 0 ms.
- ✅ **0 KB JavaScript** di halaman publik (prefetch Astro dimatikan, digantikan Speculation Rules).
- ✅ Foto besar dalam AVIF + WebP (`<picture>`), ukuran halaman ±80–145 KB.
- ✅ Kontras warna teks & urutan heading diperbaiki (aksesibilitas 100).
- Target: Lighthouse 100×4, LCP < 1,2 dtk, CLS 0, JS ≈ 0 di halaman publik.
- Font self-hosted woff2 subset + preload; CSS kritis inline.
- Gambar AVIF/WebP, `srcset`, width/height eksplisit, hero `fetchpriority="high"`, lainnya lazy.
- Speculation Rules API untuk prefetch.
- Cache: `/_astro/*` immutable 1 tahun; HTML di-cache di edge dengan purge otomatis per deploy; Early Hints, HTTP/3, Brotli, Tiered Cache.

### Fase 7 — Dashboard custom `/admin` ✅ (kode selesai, perlu setup akun — lihat `docs/DASHBOARD.md`)

- ✅ Preact SPA hanya di `/admin`; form dibuat otomatis dari skema zod (`src/content/schema.ts`) → validasi sama dengan build.
- ✅ API Worker `/api/admin/*`: login GitHub OAuth + cookie sesi bertanda tangan, commit via GitHub fine-grained token, media upload, pesan D1, status deploy.
- ✅ Diuji end-to-end (Playwright + mock GitHub): edit halaman, validasi, artikel baru, unggah gambar, pesan masuk, data bisnis, redirect; konten hasil dashboard lolos build.
- ✅ D1 dibuat & terhubung. ⏳ Setup: `GITHUB_TOKEN`, OAuth App GitHub, `SESSION_SECRET` (lihat docs/DASHBOARD.md).
- Login dengan akun GitHub (OAuth App), hanya akun/email yang diizinkan.
- Menu "Pesan Masuk": riwayat formulir kontak dari D1 (status: baru / dihubungi / selesai).
- Editor halaman berbasis field (layout terkunci), editor artikel (rich text, kategori, gambar unggulan, jadwal terbit).
- Media library: upload, kompres otomatis, alt text, peringatan ukuran.
- Panel SEO per halaman + preview Google/WhatsApp.
- Editor terjemahan ID/EN berdampingan (+ opsi draf terjemahan AI).
- Pengaturan global: NAP, WhatsApp, sosial media, menu, redirect manager.
- Draft (branch) → URL preview → Publish.

### Fase 8 — Terjemahan Bahasa Inggris ✅

- ✅ 15 halaman EN (Fase 3) + 5 artikel EN dengan slug terjemahan, hreflang ID↔EN, FAQPage schema, label kategori per bahasa.
- ✅ 3 artikel ID yang sebelumnya ringkasan kini berisi teks lengkap + FAQ.
- Draf terjemahan EN semua halaman + slug terjemahan; review di dashboard.

### Fase 9 — QA & peluncuran

1. Staging: verifikasi 100% URL, Lighthouse, Rich Results Test, uji multi-perangkat.
2. Cutover: salin semua DNS record (**termasuk MX email**), pasang custom domain, hapus `noindex`.
3. Pasca-live: submit sitemap ke Google Search Console & Bing (IndexNow), pantau 404 selama 2–4 minggu.

**Status cutover (2026-11-19) — selesai:**

- ✅ Nameserver IDwebhost → `kia`/`peter.ns.cloudflare.com`; record MX, SPF, DMARC, DKIM Hostinger dipertahankan (DNS only).
- ✅ Custom domain Worker `inland.co.id` & `www.inland.co.id`; record A/AAAA/CNAME WordPress lama dihapus.
- ✅ Mode produksi otomatis untuk build Workers Builds dari `main` (`src/lib/env.ts`).
- ✅ Redirect Rules 301: `www` → root; tambah trailing slash (kecuali file ber-titik & `/api/`).
- ✅ GitHub OAuth App: redirect URI `inland.co.id` ditambahkan (workers.dev tetap ada).
- ✅ Google Search Console (properti Domain, verifikasi TXT via Cloudflare) + `sitemap_index.xml` dikirim ulang: berhasil.
- ⏳ Pantau laporan Halaman → 404 di Search Console 2–4 minggu; Bing Webmaster (impor dari GSC) opsional.

## Pengembangan konten kompetitif (setelah Fase 8)

- ✅ Riset kompetitor 5 kata kunci (renovasi Jakarta, pembersihan kaca rope access, sealant kaca, desain interior, bangun rumah Tangsel).
- ✅ Tabel estimasi biaya (kisaran **pasar** Jabodetabek 2026, bukan penawaran Inland) + FAQ harga di: pembersihan kaca (2 halaman), pembangunan rumah, desain interior (ID & EN); tabel faktor biaya di renovasi.
- ✅ 7 halaman kota: daftar wilayah/kecamatan, pertimbangan lokal unik per kota, FAQ lokal.
- ✅ Gambar OG bermerek, CSP dengan hash, Turnstile opsional, redirect media WordPress lama.
- ⏳ Perlu data pemilik: harga Inland sendiri, garansi, sertifikasi (K3/IRATA), legalitas, foto proyek asli, angka statistik.

## Grup Inland × Rope Access Center (2026-11-19)

- ✅ Inland dan Rope Access Center (RAC, https://ropeaccesscenter.id) saling menautkan sebagai satu grup:
  link "Rope Access Center (grup Inland)" di footer, CTA pelatihan Kemnaker di halaman jasa rope access,
  pembersihan kaca, dan tentang Inland (ID & EN), serta link di artikel rope access.
- ✅ JSON-LD organisasi Inland mencantumkan RAC sebagai `subOrganization`; RAC mencantumkan Inland sebagai `parentOrganization`.
- Inland & RAC boleh bersaing di kata kunci yang sama (keputusan pemilik).

## Halaman layanan Sealant Kaca Gedung (2026-11-19)

- ✅ `/jasa-sealant-kaca-gedung-jakarta-profesional/` (ID) dan `/en/building-glass-sealant-jakarta/` (EN) diubah dari
  **artikel** menjadi **halaman layanan** (`template: service`, `translationKey: service-glass-sealant`).
  URL, judul SEO, dan meta description **tidak diubah** dan **tanpa redirect**, karena URL ini sudah halaman 1 Google.
  Pengindeksan ulang sudah diminta di Search Console.
- ✅ Masuk menu **Layanan → Jasa Maintenance**, kartu di Layanan Kami / Services, dan kartu Sealant di halaman Jasa Rope Access.
- ✅ `/jasa-sealant-kaca-gedung-tinggi-profesional/` (juga halaman 1) **tetap artikel** sebagai pendukung, tampil sebagai
  artikel terkait di halaman layanan. Jangan jadikan keduanya halaman layanan (isi mirip → saling bersaing di Google).
- ⏳ Pantau posisi kedua URL di Search Console → Kinerja → filter Halaman selama 1–2 minggu.
- Aturan umum: artikel yang sudah peringkat bagus boleh dijadikan halaman layanan **dengan slug yang sama**
  (hapus file di `src/content/posts/`, buat file di `src/content/pages/` dengan `slug` sama, ubah jenis di
  `migration/url-inventory.csv` menjadi `page`).

## Media sosial

- ✅ Instagram `@inland_id` dan TikTok `@inland_id` (`src/data/site.json` → `social`; tampil di footer, halaman kontak,
  dan JSON-LD `sameAs`). Simpan URL profil tanpa parameter pelacak (`?_r=…&_t=…`). Bisa diubah lewat dashboard.

## IndexNow otomatis (2026-11-22)

- ✅ Kunci publik `public/b9a7809eb75f8024c29bde6be4b81bbb.txt`. Saat build, `scripts/indexnow-manifest.mjs` menulis
  `dist/indexnow-manifest.json` (hash isi `<main>` tiap URL di sitemap; hanya build produksi yang ditandai `production: true`).
- ✅ Cron Worker tiap jam (menit ke-41, `wrangler.jsonc` → `triggers.crons`) membandingkan manifest dengan tabel D1
  `indexnow_urls`, lalu mengirim **hanya URL baru/berubah** ke `api.indexnow.org` (Bing, Yandex, Seznam, Naver, dll.).
  Kiriman pertama berisi semua URL. Tabel dibuat otomatis oleh Worker (`migrations/0002_indexnow.sql` untuk catatan).
- Google tidak memakai IndexNow; Google tetap membaca `sitemap_index.xml`.
- Cek hasil: Cloudflare → Workers → inland-co-id → **Logs** (cari `[indexnow]`), atau Bing Webmaster Tools → IndexNow.

## Artikel tambahan (2026-11-29)

- ✅ 5 artikel baru (ID & EN, total 19 per bahasa) memakai foto proyek yang ada: biaya jasa arsitek (acuan tabel IAI,
  kisaran pasar) · tahapan renovasi rumah · atap rumah bocor · desain rumah 2 lantai minimalis · jadwal perawatan gedung
  (Permen PU 24/PRT/M/2008). Tautan "Baca juga" ditambahkan ke 3 artikel lama (ID & EN).

## Audit SEO & GEO/AI (2026-11-29)

- Sudah baik: robots.txt mengizinkan crawler AI, `llms.txt` + `llms-full.txt` + versi `.md`, canonical & hreflang, meta robots
  `max-snippet:-1`, OG/Twitter, JSON-LD (GeneralContractor, Service, FAQPage, BlogPosting + citation, Breadcrumb), sitemap,
  IndexNow, semua gambar punya alt & dimensi.
- ✅ Ditambahkan: organisasi `description`, `knowsAbout`, `contactPoint`; BlogPosting `isPartOf`, `articleSection`, `wordCount`;
  `x-default` untuk 20 halaman yang hanya berbahasa Indonesia (renovasi per kota/jenis); bagian **Fakta singkat** + media sosial
  di `llms.txt`; FAQ + artikel terkait di `/jasa-renovasi/` dan `/jasa-renovasi-bangunan/` (sebelumnya konten tipis);
  tautan kontekstual ke galeri dari 2 artikel (ID & EN).
- ⏳ Pemilik: cek Cloudflare → Security → Bots (**Block AI bots** nonaktif), daftarkan di **Bing Webmaster Tools**,
  dan lengkapi **Google Business Profile**.

## Artikel tambahan (2026-11-30)

- ✅ 5 artikel baru (ID & EN, total 24 per bahasa) memakai foto yang ada: dinding rumah lembap · renovasi dapur ·
  jenis pondasi rumah · memilih genteng rumah · pengecatan fasad gedung. Tautan "Baca juga" di 4 artikel lama (ID & EN).

## Artikel tambahan (2026-12-01)

- ✅ 5 artikel baru (ID & EN, total 29 per bahasa): jenis plafon rumah · kamar mandi bocor merembes · renovasi rumah
  subsidi tipe 36 · perawatan fasad ACP (menautkan ke RAC) · waterproofing dak beton (faktor biaya, tanpa angka harga).
