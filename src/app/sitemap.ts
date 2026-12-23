import type { MetadataRoute } from 'next';

const site = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

/** O mapa do site para os buscadores: só as páginas públicas. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${site}/catalogo`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${site}/privacidade`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${site}/trocas-e-devolucoes`, changeFrequency: 'yearly', priority: 0.2 },
  ];
}
