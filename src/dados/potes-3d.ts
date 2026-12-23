import type { AparenciaDoPote } from '@/components/cena/pote3d/aparencia';

// Como cada produto aparece em 3D no catálogo: o desenho do rótulo
// (desenho-do-rotulo.ts) e as cores da geleia. Os sabores sem foto, que ainda
// não têm desenho próprio, usam o pote cinza com o nome escrito.

const POTES: Record<string, Omit<AparenciaDoPote, 'nome'>> = {
  // Clássicas da casa
  'frutas-vermelhas': { rotulo: 'frutas-vermelhas', pote: '#9a2f3f', poteDentro: '#741f2c' },
  'frutas-amarelas': { rotulo: 'frutas-amarelas', pote: '#f0b53a', poteDentro: '#d6961c' },
  laranja: { rotulo: 'laranja', pote: '#ef8d24', poteDentro: '#d2711a' },
  mexirica: { rotulo: 'mexirica', pote: '#f29a2e', poteDentro: '#d77d14' },
  'laranja-baia-casquinhas': { rotulo: 'laranja-baia', pote: '#e9832a', poteDentro: '#c96612' },
  abacaxi: { rotulo: 'abacaxi', pote: '#f2c84a', poteDentro: '#d8a826' },
  'damasco-laranja': { rotulo: 'damasco-laranja', pote: '#ea983a', poteDentro: '#cd7a1e' },
  amora: { rotulo: 'amora', pote: '#4e1f3f', poteDentro: '#3a1430' },
  goiaba: { rotulo: 'goiaba', pote: '#c9505e', poteDentro: '#a83c4a' },
  pessego: { rotulo: 'pessego', pote: '#e9a24a', poteDentro: '#cd8426' },
  // Para surpreender
  'pimenta-agridoce': { rotulo: 'pimenta-agridoce', pote: '#c8402c', poteDentro: '#a12c1d' },
  'limao-siciliano-pimenta': { rotulo: 'limao-siciliano', pote: '#ebb03e', poteDentro: '#cf8f22' },
  'peras-ao-vinho': { rotulo: 'peras-ao-vinho', pote: '#6e1f33', poteDentro: '#521526' },
  'manga-cardamomo': { rotulo: 'manga-cardamomo', pote: '#f0a432', poteDentro: '#d4841a' },
  'abacaxi-pimenta': { rotulo: 'abacaxi-pimenta', pote: '#eeb53e', poteDentro: '#d39820' },
  'abacaxi-hortela': { rotulo: 'abacaxi-hortela', pote: '#e3bf4f', poteDentro: '#c3a02a' },
  'laranja-gengibre': { rotulo: 'laranja-gengibre', pote: '#e9932e', poteDentro: '#cc7716' },
  // Antepastos
  'caponata-berinjela': { rotulo: 'caponata', pote: '#7a6a3a', poteDentro: '#5c4f2a' },
};

const CINZA = { rotulo: 'cinza', pote: '#a9a7a3', poteDentro: '#8f8d89' } as const;

/**
 * A aparência 3D do produto. Sem desenho próprio, o pote cinza com o nome do
 * produto sem o "Geleia de" (ex.: "Damasco com Laranja").
 */
export function aparenciaDoPote(slug: string, nomeDoProduto: string): AparenciaDoPote {
  const pote = POTES[slug];
  const nome = nomeDoProduto.replace(/^Geleia (Artesanal )?de /i, '');
  return pote ? { ...pote } : { ...CINZA, nome };
}

/** Se o produto já tem desenho próprio em 3D. */
export const temPote3D = (slug: string) => slug in POTES;
