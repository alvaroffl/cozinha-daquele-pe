import type { TipoFrutinha } from '@/dados/sabores-da-cena';

// Os ingredientes desenhados em volta do pote, na abertura e no catálogo.
// Só o que vai na receita (confirmado pela Rosangela) ou folhas, que não dizem
// ingrediente nenhum. Frutas amarelas usa as frutas do rótulo dela, maracujá e
// manga (decisão de Lisboa em 2026-12-04), ainda a confirmar com a Rosangela.

const laranjas: TipoFrutinha[] = ['rodela', 'meia', 'folha', 'rodela', 'meia', 'folha', 'rodela'];

const INGREDIENTES: Record<string, TipoFrutinha[]> = {
  'frutas-vermelhas': ['morango', 'framboesa', 'mirtilo', 'cereja', 'morango', 'folha', 'framboesa'],
  'frutas-amarelas': ['maracuja', 'manga', 'folha', 'maracuja', 'manga', 'folha', 'maracuja'],
  laranja: laranjas,
  // Mexericas e gomos, como no rótulo.
  mexirica: ['mexerica', 'gomo', 'folha', 'mexerica', 'gomo', 'folha', 'mexerica'],
  // Laranja com as tiras de casca, como no rótulo.
  'laranja-baia-casquinhas': ['rodela', 'casca', 'meia', 'casca', 'folha', 'rodela', 'casca'],
  'damasco-laranja': ['damasco', 'rodela', 'damasco', 'meia', 'folha', 'damasco', 'rodela'],
  abacaxi: ['abacaxi', 'anel', 'folha', 'anel', 'abacaxi', 'folha', 'anel'],
  amora: ['framboesa', 'folha', 'framboesa', 'framboesa', 'folha', 'framboesa', 'framboesa'],
  goiaba: ['goiaba', 'folha', 'goiaba', 'goiaba', 'folha', 'goiaba', 'goiaba'],
  pessego: ['pessego', 'folha', 'pessego', 'pessego', 'folha', 'pessego', 'pessego'],
  'manga-cardamomo': ['manga', 'cardamomo', 'manga', 'cardamomo', 'folha', 'manga', 'cardamomo'],
  'pimenta-agridoce': ['pimenta', 'pimenta', 'folha', 'pimenta', 'pimenta', 'folha', 'pimenta'],
  'limao-siciliano-pimenta': ['limao', 'pimenta', 'rodela', 'folha', 'limao', 'pimenta', 'folha'],
  'abacaxi-pimenta': ['abacaxi', 'pimenta', 'anel', 'pimenta', 'abacaxi', 'folha', 'anel'],
  'abacaxi-hortela': ['abacaxi', 'folha', 'anel', 'folha', 'abacaxi', 'folha', 'anel'],
  'peras-ao-vinho': ['pera', 'folha', 'pera', 'pera', 'folha', 'pera', 'pera'],
  'laranja-gengibre': ['rodela', 'gengibre', 'meia', 'gengibre', 'folha', 'rodela', 'gengibre'],
  'caponata-berinjela': ['berinjela', 'azeitona', 'folha', 'berinjela', 'azeitona', 'folha', 'azeitona'],
  'frutas-vermelhas-xilitol': ['morango', 'framboesa', 'mirtilo', 'cereja', 'morango', 'folha', 'framboesa'],
  'damasco-laranja-xilitol': ['damasco', 'rodela', 'damasco', 'meia', 'folha', 'damasco', 'rodela'],
};

/** Os ingredientes do pote; produto sem lista ganha só folhas. */
export function ingredientesDoPote(slug: string): TipoFrutinha[] {
  return INGREDIENTES[slug] ?? ['folha', 'folha', 'folha', 'folha', 'folha', 'folha', 'folha'];
}
