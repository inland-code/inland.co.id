import type { APIRoute } from 'astro';
import site from '@/data/site.json';
import { getRoutes } from '@/lib/routes';
import { absoluteUrl } from '@/lib/seo';
import { markdownPath } from '@/lib/markdown';

/** https://llmstxt.org — ringkasan situs untuk mesin AI. Versi lengkap: /llms-full.txt */
const HARI: Record<string, string> = { Mo: 'Senin', Tu: 'Selasa', We: 'Rabu', Th: 'Kamis', Fr: 'Jumat', Sa: 'Sabtu', Su: 'Minggu' };
const jamBuka = site.openingHours
  .map((h) => `${h.days.length > 1 ? `${HARI[h.days[0]!]}–${HARI[h.days.at(-1)!]}` : HARI[h.days[0]!]} ${h.opens}–${h.closes} WIB`)
  .join(', ');
const sosial = Object.values(site.social).filter(Boolean);

export const GET: APIRoute = async () => {
  const routes = (await getRoutes()).filter((r) => !r.entry.data.seo.noindex);
  // Tautan ke versi Markdown (lebih ringkas untuk LLM); HTML ada di URL yang sama tanpa .md.
  const line = (r: (typeof routes)[number]) =>
    `- [${r.entry.data.seo.title}](${absoluteUrl(markdownPath(r.path))}): ${r.entry.data.seo.description}`;
  const body = [
    `# ${site.name}`,
    '',
    `> ${site.name} adalah perusahaan jasa arsitek, kontraktor, dan perawatan gedung berbasis di ${site.address.locality}, ${site.address.region}, melayani ${site.areaServed.join(', ')}.`,
    '',
    `Kontak: ${site.phoneDisplay} (WhatsApp) · ${site.email} · ${site.address.street}, ${site.address.locality} ${site.address.postalCode}`,
    ...(sosial.length ? [`Media sosial: ${sosial.join(' · ')}`] : []),
    '',
    '## Fakta singkat',
    '- Layanan: jasa arsitek, desain rumah & interior; pembangunan dan renovasi rumah, kantor, ruko, apartemen; perawatan gedung (pembersihan kaca, sealant kaca, rope access).',
    `- Area layanan: ${site.areaServed.join(', ')}.`,
    `- Jam buka: ${jamBuka}.`,
    '- Konsultasi, survei, dan penawaran harga tanpa biaya; harga pasti diberikan setelah survei lokasi.',
    '- Satu grup dengan Rope Access Center (https://ropeaccesscenter.id): pelatihan K3 kerja di ketinggian bersertifikat Kemnaker RI dan jasa akses tali.',
    '- Satu grup dengan Kanopikaca (https://kanopikaca.id): fabrikasi dan pemasangan kanopi kaca rangka besi hollow dari workshop sendiri.',
    '',
    '## Halaman (Bahasa Indonesia)',
    ...routes.filter((r) => r.kind === 'page' && r.locale === 'id').map(line),
    '',
    '## Artikel',
    ...routes.filter((r) => r.kind === 'post' && r.locale === 'id').map(line),
    '',
    `Konten lengkap dalam satu file: ${absoluteUrl('/llms-full.txt')}`,
    '',
    '## Pages (English)',
    ...routes.filter((r) => r.locale === 'en').map(line),
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
