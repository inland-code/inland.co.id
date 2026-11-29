---
name: tambah-artikel
description: Gunakan saat pemilik meminta artikel blog baru atau riset kata kunci untuk Inland (arsitek, kontraktor, renovasi, maintenance gedung). Mencakup riset, penulisan ID & EN, foto, SEO, tautan internal, dan verifikasi build.
---

# Tambah artikel Inland

## 1. Riset kata kunci

- Daftar artikel yang ada: `ls src/content/posts/id`; jangan tumpang tindih dengan artikel atau halaman layanan.
- Prioritaskan kata kunci komersial lokal (biaya, jasa, kota Jabodetabek) yang mengarah ke halaman layanan.
- Pakai WebSearch untuk data & sumber kredibel (peraturan resmi, PUPR/BPK, asosiasi). Jangan mengarang harga Inland —
  kisaran harga hanya "harga pasar" dengan keterangan sumber/tahun.

## 2. Tulis dua file

- `src/content/posts/id/<slug-id>.md` dan `src/content/posts/en/<slug-en>.md`, `translationKey` sama (`post-...`).
- Frontmatter mengikuti artikel yang ada: `title`, `seo.title` (≤ 60, **ID dan EN tidak boleh sama**),
  `seo.description` (120–160), `excerpt`, `category` (`layanan|arsitektur|konstruksi|maintenance`), `image` (foto yang ada
  di `src/assets/images/...`), `imageAlt` per bahasa, `publishedAt`, `sources`, `faq` (2–3).
- Isi 600–1000 kata, subjudul `##`, tabel biaya bila relevan. Tautan internal 4+ ke halaman layanan (mis.
  `/jasa-renovasi-rumah/`, `/jasa-pembersihan-kaca-gedung/`, `/jasa-sealant-kaca-gedung-jakarta-profesional/`) dan artikel lain;
  EN memakai `/en/...` (cek slug di `src/content/pages/en/*.json`). Topik rope access/K3 boleh menautkan ke RAC.
- Tambahkan `**Baca juga:**` di 1–2 artikel lama yang relevan.

## 3. Foto

Pakai foto proyek nyata yang sudah ada di `src/assets/images/`. Foto baru dari pemilik: simpan di folder yang sesuai,
nama file deskriptif (huruf kecil, tanda hubung). Jangan memakai foto stok yang tidak jelas lisensinya.

## 4. Verifikasi & setelah merge

`npm run format` → `npm run check` → `npm test` → `npm run build` (seo-audit 0 error). Cek di browser.
Setelah merge, minta pemilik mengirim ulang sitemap dan meminta pengindeksan URL penting di Search Console.
