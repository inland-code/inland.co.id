# Panduan Developer & Engineer — inland.co.id

Dokumen ini untuk **developer, engineer, dan Claude** yang bekerja di repo ini. Isinya cara kerja sistem dan aturan
yang tidak boleh dilanggar. Baca bagian **Aturan wajib** dulu sebelum mengubah apa pun.

- Ringkas untuk Claude: [`CLAUDE.md`](../CLAUDE.md)
- Perintah & struktur folder: [`README.md`](../README.md)
- Dashboard pemilik: [`docs/DASHBOARD.md`](DASHBOARD.md)
- Riwayat keputusan: [`docs/PLAN.md`](PLAN.md)

## 1. Peta grup Inland

Pemilik mengelola tiga situs dengan teknologi dan pola yang **sama**. Ketiganya ada di organisasi GitHub
`inland-code`, dan perubahan di satu repo sering perlu ditiru di dua repo lainnya.

| Repo                              | Domain              | Peran                                                   |
| --------------------------------- | ------------------- | ------------------------------------------------------- |
| `inland-code/inland.co.id`        | inland.co.id        | Perusahaan induk: arsitek, kontraktor, perawatan gedung |
| `inland-code/ropeaccesscenter.id` | ropeaccesscenter.id | Pelatihan & jasa akses tali (Kemnaker)                  |
| `inland-code/kanopikaca`          | kanopikaca.id       | Fabrikasi & pemasangan kanopi kaca rangka hollow        |

**Repo ini — Inland:** Situs induk: jasa arsitek, kontraktor (bangun & renovasi rumah), dan perawatan gedung (pembersihan kaca, sealant, rope access).

- Ketiga situs **saling menautkan** di footer, CTA, dan JSON-LD.
- Kontak, alamat, dan WhatsApp memakai data Inland (`src/data/site.json`). Jangan diganti tanpa diminta.
- Jangan mengubah repo lain dari repo ini. Kerjakan perubahan lintas situs sebagai PR terpisah di tiap repo.

## 2. Aturan wajib (berlaku di ketiga repo)

1. **Jangan commit rahasia** (token, secret, `.env`). Secret hanya disimpan di Cloudflare → Worker → Settings →
   Variables and Secrets.
2. **Email pribadi pemilik dijaga privat.** Jangan tulis di repo, commit, PR, atau kirim ke layanan luar. Email bisnis
   yang boleh tampil hanya `info@inland.co.id`.
3. **Jangan cantumkan kredit desainer pihak ketiga** atau ID model AI di commit/PR/kode.
4. **Jangan pakai Cloudflare Zero Trust/Access.** Login dashboard memakai GitHub OAuth.
5. **URL yang sudah tayang tidak boleh berubah.** `migration/url-inventory.csv` dicek `verify-urls` saat build. Jika
   slug memang harus berubah, tambahkan redirect 301 di `public/_redirects`.
6. **Jangan mengarang** harga, garansi, sertifikasi, jumlah proyek, testimoni, atau statistik. Klaim baru harus
   dikonfirmasi pemilik dulu.
7. **Jangan push ke `main`.** Push ke `main` = deploy produksi otomatis. Kerja di branch → PR draft → cek CI hijau →
   merge **hanya bila pemilik meminta**.
8. Pemilik non-teknis. Laporkan dalam **Bahasa Indonesia sederhana**, beserta cara cek di situs live
   (`https://inland.co.id/?cek=1` untuk melewati cache).

### Khusus Inland

- **Halaman peringkat 1 Google dilindungi.** `/jasa-sealant-kaca-gedung-jakarta-profesional/` dan
  `/jasa-sealant-kaca-gedung-tinggi-profesional/`: jangan ubah slug, judul SEO, atau beri redirect.
- `migration/url-inventory.csv` berisi URL situs WordPress lama; semuanya wajib tetap ada (`verify-urls`).
- Field `breadcrumb` (opsional) di halaman memberi nama pendek di breadcrumb (`src/lib/crumbs.ts`).
  Tanpa field ini, nama breadcrumb = `hero.title`.
- Tabel biaya hanya boleh berisi **kisaran pasar** + keterangan. Jangan menulis harga Inland.
- Halaman rope access/kaca memuat CTA pelatihan ke RAC (ropeaccesscenter.id). JSON-LD menyebut RAC sebagai
  `subOrganization`.
- Skill Claude: `tambah-artikel`, `artikel-jadi-halaman-layanan`, `cek-sebelum-merge`.

## 3. Arsitektur

```
Pengunjung ──► Cloudflare (Worker "inland-co-id")
                 ├─ /api/*  ──► worker/index.ts (run_worker_first)
                 │     ├─ /api/contact       formulir → D1 "inland-db" → tautan WhatsApp
                 │     ├─ /api/auth/*        login GitHub OAuth (cookie sesi bertanda tangan)
                 │     └─ /api/admin/*       API dashboard → GitHub contents API (commit ke main)
                 ├─ semua path lain ──► file statis dist/ (hasil Astro)
                 └─ cron "41 * * * *"  ──► IndexNow (kirim URL yang berubah)

GitHub main ──► Cloudflare Workers Builds: npm run build + deploy (±2–5 menit)
GitHub PR   ──► GitHub Actions "CI / check": format, type check, test, build
```

- **Astro 7 statis** (`trailingSlash: 'always'`, `build.format: 'directory'`), Tailwind v4, Node 22 (`.nvmrc`).
  Halaman publik praktis tanpa JavaScript.
- **Dashboard** `/admin` (Preact, `src/admin/`) hanya dimuat di `/admin`. Setiap "Simpan" = satu commit ke `main`
  lewat GitHub API, sehingga semua konten tetap di repo dan bisa di-rollback.
- **Build preview branch dimatikan.** Satu-satunya pemeriksaan sebelum merge adalah CI GitHub + pengecekan lokal.
- **Staging vs produksi:** hanya build dari `main` (atau `PUBLIC_SITE_ENV=production`) yang bisa diindeks. Build lain
  otomatis `noindex` (meta robots + `X-Robots-Tag` + `robots.txt`).

### Variabel & secret Worker

| Nama                                                                    | Jenis                  | Fungsi                                                    |
| ----------------------------------------------------------------------- | ---------------------- | --------------------------------------------------------- |
| `WHATSAPP_NUMBER`, `GITHUB_REPO`, `GITHUB_BRANCH`, `ADMIN_GITHUB_USERS` | var (`wrangler.jsonc`) | Konfigurasi publik                                        |
| `GITHUB_OAUTH_CLIENT_ID`                                                | var                    | OAuth App GitHub                                          |
| `GITHUB_OAUTH_CLIENT_SECRET`                                            | secret                 | OAuth App GitHub                                          |
| `SESSION_SECRET`                                                        | secret                 | Menandatangani cookie sesi                                |
| `GITHUB_TOKEN`                                                          | secret                 | Fine-grained PAT (Contents RW, Actions R) khusus repo ini |
| `ADMIN_EMAIL`                                                           | secret/var             | Email GitHub yang boleh login (opsional)                  |
| `TURNSTILE_SECRET`                                                      | secret                 | Opsional: verifikasi bot formulir                         |

Isi secret hanya ada di Cloudflare. **Jangan pernah menyalinnya ke repo atau chat.** Database D1 = `inland-db`, dengan
skema di `migrations/` (`npm run db:migrate`).

## 4. Model konten

| Lokasi                             | Isi                                                                |
| ---------------------------------- | ------------------------------------------------------------------ |
| `src/content/pages/{id,en}/*.json` | Halaman: `seo`, `hero`, `sections[]`, `template`, `translationKey` |
| `src/content/posts/{id,en}/*.md`   | Artikel (frontmatter + Markdown)                                   |
| `src/content/schema.ts`            | Skema zod: dipakai build **dan** form dashboard                    |
| `src/data/site.json`               | Data bisnis (NAP, WhatsApp, jam buka, sosial media)                |
| `src/data/navigation.ts`           | Menu (merujuk `translationKey`)                                    |
| `src/assets/images/**`             | Gambar (dioptimasi ke AVIF/WebP saat build)                        |

- **URL:** Bahasa Indonesia di root (`/slug/`), Bahasa Inggris di `/en/slug-terjemahan/`. Halaman dan artikel berbagi
  satu namespace. Pasangan ID ↔ EN dihubungkan oleh `translationKey` yang sama.
- **Tautan (`href`)** boleh berupa `translationKey` (otomatis ke bahasa yang sama), `#whatsapp`, path, atau URL penuh.
- **Batas SEO** (`schema.ts`): judul SEO ≤ 70 karakter (ideal ≤ 60); meta description 50–170 (ideal 120–160).
  `seo-audit` menggagalkan build bila ada judul kembar, **termasuk antara versi ID dan EN**.
- **Section** adalah discriminated union pada field `type`. Jenis yang tersedia di repo ini:
  trust, stats, service-cards, value-cards, service-detail, banner, gallery, contact, accordion-media, gallery-teaser, testimonials, latest-posts, faq, table, areas, cta.

### Menambah jenis section baru

1. Tambah skema di `src/content/schema.ts` (masuk ke `sectionSchema`).
2. Buat komponen di `src/components/sections/` dan daftarkan di `Sections.astro` (`switch` pada `type`).
3. Form dashboard mengikuti skema secara otomatis. Periksa tampilannya di `/admin`.
4. Jika section memengaruhi SEO (FAQ, breadcrumb, JSON-LD), tambahkan tes.

## 5. Build & pemeriksaan otomatis

`npm run build` menjalankan berurutan: content-cache → astro build → postbuild → indexnow-manifest → verify-urls → seo-audit.

| Skrip                   | Fungsi                                                                         | Gagal bila    |
| ----------------------- | ------------------------------------------------------------------------------ | ------------- |
| `content-cache.mjs`     | Buang cache konten Astro bila skema berubah                                    | —             |
| `postbuild.mjs`         | CSP (hash skrip inline), `target=_blank` link keluar, `noindex` non-produksi   | —             |
| `indexnow-manifest.mjs` | Hash isi `<main>` tiap URL untuk IndexNow                                      | —             |
| `verify-urls.mjs`       | Semua URL di `migration/url-inventory.csv` masih ada                           | URL hilang    |
| `seo-audit.mjs`         | Judul/deskripsi, H1 tunggal, canonical, alt gambar, link internal, judul ganda | ada **error** |

Tes (Vitest, folder `tests/`): `worker.test.ts` (formulir, login, izin path), `indexnow.test.ts`, `crumbs.test.ts`.

## 6. Alur kerja setiap perubahan

```bash
git switch -c claude/<topik>        # jangan kerja di main
npm ci
npm run dev                         # http://localhost:4321
npm run format                      # Prettier
npm run check                       # astro check + tsc worker → 0 error
npm test                            # semua lulus
npm run build                       # verify-urls ✓ dan seo-audit 0 error
```

1. Untuk perubahan tampilan, cek di browser (Playwright tersedia) pada lebar desktop (1280) dan mobile (390).
2. Commit berbahasa Indonesia → push branch → **PR draft** → tunggu cek GitHub `check` hijau.
3. Merge (squash) **hanya bila pemilik meminta**. Setelah merge, Workers Builds men-deploy dalam ±2–5 menit.
4. Laporkan ke pemilik dengan bahasa sederhana dan link cek `?cek=1`.

## 7. Resep umum

- **Tambah artikel:** buat `src/content/posts/id/<slug>.md` + pasangan EN dengan `translationKey` sama. Ikuti skill
  `.claude/skills/tambah-artikel/`.
- **Ubah teks halaman:** edit JSON di `src/content/pages/{id,en}/`. Ubah **kedua** bahasa.
- **Ganti slug/URL:** hindari. Jika terpaksa, tambahkan baris 301 di `public/_redirects`; `verify-urls` harus tetap lolos.
- **Ubah kontak/WhatsApp:** `src/data/site.json` dan `WHATSAPP_NUMBER` di `wrangler.jsonc`. Lakukan hanya atas
  permintaan pemilik.
- **Ubah skema D1:** tambah file `migrations/000N_*.sql`, uji dengan `npm run db:migrate:local`, lalu
  `npm run db:migrate` (remote).

## 8. Masalah umum

| Gejala                                     | Penyebab & solusi                                                                                            |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `seo-audit` error "judul ganda"            | Judul SEO ID dan EN sama persis. Bedakan judul EN.                                                           |
| `verify-urls` gagal                        | Slug berubah atau halaman terhapus. Kembalikan slug atau tambah 301.                                         |
| Field baru bernilai `undefined` saat build | Cache konten lama. `content-cache.mjs` menanganinya; bila perlu hapus `node_modules/.astro/data-store.json`. |
| Situs live belum berubah setelah merge     | Tunggu 2–5 menit, buka dengan `?cek=1`, cek status di Cloudflare → Workers → Deployments.                    |
| Tidak bisa login dashboard                 | Akun GitHub tidak ada di `ADMIN_GITHUB_USERS`, atau secret OAuth/`SESSION_SECRET` belum diisi.               |
| Formulir kontak gagal                      | Binding D1 belum ada atau migrasi belum dijalankan (`npm run db:migrate`).                                   |
