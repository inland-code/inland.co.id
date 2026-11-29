---
name: artikel-jadi-halaman-layanan
description: Gunakan saat pemilik ingin artikel (biasanya yang sudah peringkat bagus di Google) dijadikan halaman layanan di menu Inland tanpa kehilangan peringkat.
---

# Artikel → halaman layanan (URL sama)

Contoh yang sudah dilakukan: `/jasa-sealant-kaca-gedung-jakarta-profesional/` (PR #7, lihat `docs/PLAN.md`).

1. **Tanyakan** URL mana yang ranking. Jika dua artikel mirip sama-sama ranking, ubah **satu** saja menjadi halaman layanan;
   yang lain tetap artikel pendukung (dua halaman layanan berisi mirip saling bersaing).
2. Hapus `src/content/posts/{id,en}/<slug>.md`, buat `src/content/pages/{id,en}/<slug>.json` dengan **slug identik**,
   `template: "service"`, `translationKey: "service-..."`, dan **`seo.title` + `seo.description` sama persis** dengan artikel.
   Tanpa redirect.
3. Isi section layanan (lihat `src/content/pages/id/jasa-sealant-kaca-gedung-jakarta-profesional.json`): `trust`,
   `service-cards`, `accordion-media` (tanda/keunggulan/proses), `table` faktor biaya (tanpa harga karangan), `faq`, `cta`
   WhatsApp, `relatedPosts`.
4. Daftarkan: menu `src/data/navigation.ts`, kartu di `layanan-kami.json` / `services.json`, tautan dari halaman layanan terkait.
5. Ubah jenis URL di `migration/url-inventory.csv` dari `post` menjadi `page`.
6. Verifikasi build (verify-urls ✓, seo-audit 0 error) dan tampilan. Setelah merge: pemilik minta pengindeksan URL itu
   di Search Console dan memantau posisinya 1–2 minggu (Kinerja → filter Halaman).
