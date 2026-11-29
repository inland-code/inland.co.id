---
name: cek-sebelum-merge
description: Gunakan sebelum melaporkan pekerjaan selesai, membuat PR, atau menggabungkan PR di repo Inland. Daftar periksa verifikasi berbasis bukti.
---

# Cek sebelum merge

Jangan bilang "selesai" atau "lolos" tanpa melihat output perintahnya sendiri.

## Perintah wajib (urut)

```bash
npm run format          # lalu: npm run format:check
npm run check           # harus "0 errors"
npm test                # semua lulus
npm run build           # "[verify-urls] ✓ Semua URL lama tersedia." dan "[seo-audit] ✓ 0 error"
```

## Periksa diff

- `git diff --stat origin/main` — hanya file yang dimaksud.
- Tidak ada rahasia, email pribadi pemilik, kredit desainer pihak ketiga, atau ID model AI.
- Slug/URL lama tidak berubah; halaman ID & EN berpasangan; tautan internal memakai URL yang ada.
- Tidak ada harga, garansi, atau sertifikasi Inland yang dikarang.
- Perubahan tampilan: screenshot dicek (desktop; mobile bila menyentuh layout).

## PR & merge

1. Commit (Bahasa Indonesia) → push branch kerja → PR **draft** dengan ringkasan + daftar pengujian.
2. Tunggu cek GitHub `check` = success (`gh api repos/<repo>/commits/<sha>/check-runs`).
3. **Merge hanya bila pemilik meminta**: tandai ready for review → squash merge dengan `sha` head.
4. Beri tahu pemilik cara cek di situs live (deploy 2–5 menit) dan langkah lanjutan bila ada.
