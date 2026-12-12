# Inland — inland.co.id

Situs perusahaan induk **Inland**: jasa arsitek, kontraktor (bangun & renovasi rumah), dan maintenance gedung
(pembersihan kaca, sealant, rope access). Pemilik non-teknis: jelaskan dalam **Bahasa Indonesia sederhana**, pandu
langkah dashboard (Cloudflare/GitHub/Search Console) satu per satu dan minta screenshot bila perlu.

## Aturan wajib

- **Jangan commit rahasia** (token, secret, `.env`). Secret hanya di Cloudflare → Variables and Secrets.
- **Email pribadi pemilik dijaga privat**: jangan ditulis di repo, commit, PR, atau dikirim ke layanan luar.
  Email bisnis yang boleh tampil hanya `info@inland.co.id`.
- **Jangan cantumkan kredit desainer pihak ketiga** dan **jangan cantumkan ID model AI** di commit/PR/kode.
- **Jangan pakai Cloudflare Zero Trust/Access**. Login dashboard = GitHub OAuth.
- **URL lama WordPress tidak boleh berubah** (`migration/url-inventory.csv` dicek `verify-urls` saat build). Halaman yang
  sudah halaman 1 Google — misalnya `/jasa-sealant-kaca-gedung-jakarta-profesional/` dan
  `/jasa-sealant-kaca-gedung-tinggi-profesional/` — jangan diganti slug, judul SEO, atau dialihkan.
- Jangan mengarang harga Inland, garansi, sertifikasi, atau statistik. Tabel biaya hanya **kisaran pasar** dengan keterangan.
- Inland & Rope Access Center (RAC, https://ropeaccesscenter.id) **satu grup** dan saling menautkan
  (footer, CTA pelatihan Kemnaker di halaman rope access/kaca, JSON-LD `subOrganization`).

## Alur kerja setiap perubahan

1. Branch kerja sesuai instruksi sesi; jangan push ke `main`.
2. `npm run format` → `npm run check` (0 error) → `npm test` → `npm run build` (verify-urls ✓, **seo-audit 0 error**).
3. Untuk perubahan tampilan, cek halaman di browser (Playwright) sebelum melapor.
4. Commit → push → **PR draft** → tunggu cek GitHub `check` hijau → **merge hanya bila pemilik meminta**.
5. Laporkan ke pemilik dalam bahasa sederhana + cara cek di situs live (`?cek=1` untuk hindari cache).

Skill proyek di `.claude/skills/`: `tambah-artikel`, `artikel-jadi-halaman-layanan`, `cek-sebelum-merge`.

## Arsitektur singkat

Panduan lengkap untuk developer, engineer, dan Claude: **`docs/DEVELOPER.md`** (peta grup, arsitektur, model konten,
build & audit, resep umum, masalah umum).

- **Astro 7 statis** (`trailingSlash: 'always'`, `build.format: 'directory'`), Tailwind v4, admin Preact di `/admin`.
- **Cloudflare Worker** (`worker/`) hanya untuk `/api/*`: formulir kontak → D1 `inland-db` → WhatsApp, login GitHub OAuth,
  API dashboard (commit via GitHub contents API), dan **cron IndexNow** tiap jam.
- **Workers Builds**: push ke `main` → deploy produksi otomatis. Build preview branch lain **dimatikan**.
- Konten: `src/content/pages/{id,en}/*.json` (template `service` untuk halaman layanan), `src/content/posts/{id,en}/*.md`.
  Menu di `src/data/navigation.ts` (merujuk `translationKey`). Data bisnis & sosial di `src/data/site.json`.
- Halaman dan artikel berbagi satu namespace URL di root (ID) dan `/en/` (EN); pasangan dihubungkan oleh `translationKey`.
- Batas SEO di `src/content/schema.ts`: judul SEO ≤ 70 (ideal ≤ 60), meta description 50–170 (ideal 120–160).
- Gambar: foto proyek di `src/assets/images/<folder>/` (bukan ilustrasi). Dokumentasi: `docs/PLAN.md`, `docs/DASHBOARD.md`.
