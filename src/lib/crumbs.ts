/** Nama halaman di breadcrumb (dan BreadcrumbList): kolom `breadcrumb` bila ada, selain itu judul hero. */
export function crumbName(page: { breadcrumb?: string; hero: { title: string } }): string {
  return page.breadcrumb?.trim() || page.hero.title;
}
