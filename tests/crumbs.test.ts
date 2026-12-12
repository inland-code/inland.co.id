import { describe, expect, it } from 'vitest';
import { pageSchema } from '../src/content/schema';
import { crumbName } from '../src/lib/crumbs';

const base = {
  translationKey: 'service-house-construction',
  slug: 'jasa-pembangunan-rumah',
  template: 'service',
  seo: { title: 'Jasa Pembangunan Rumah', description: 'x'.repeat(130) },
  hero: { title: 'Jasa Bangun Rumah dari Perencanaan hingga Siap Huni', body: 'Teks', image: 'home/a.jpg', imageAlt: 'Alt' },
};

describe('nama breadcrumb', () => {
  it('memakai kolom breadcrumb bila diisi', () => {
    const page = pageSchema.parse({ ...base, breadcrumb: 'Jasa pembangunan rumah' });
    expect(crumbName(page)).toBe('Jasa pembangunan rumah');
  });

  it('kembali ke judul hero bila kosong', () => {
    expect(crumbName(pageSchema.parse(base))).toBe(base.hero.title);
  });
});
