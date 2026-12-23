import type { MetadataRoute } from 'next';

const site = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

/**
 * O robots.txt. Os buscadores podem ler o site todo, menos as rotas internas.
 * Finalizar e pedido ficam liberados de propósito: elas já pedem para não
 * entrar na busca (noindex), e o buscador só vê isso se puder abri-las.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/'] },
    sitemap: `${site}/sitemap.xml`,
  };
}
