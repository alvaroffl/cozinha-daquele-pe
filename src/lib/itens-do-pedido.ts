import { QUANTIDADE_MAXIMA } from '@/lib/limites';

export type ItemDoPedido = { slug: string; pesoG: number; quantidade: number };

/**
 * Lê os itens da sacola. Só slug, peso e quantidade: o preço sai sempre do
 * servidor. Linhas repetidas do mesmo pote são somadas, para o limite por pote
 * (e a conferência de estoque no banco) valer para o total.
 */
export function lerItens(entrada: unknown): ItemDoPedido[] | null {
  if (!Array.isArray(entrada) || entrada.length === 0 || entrada.length > 50) return null;
  const porPote = new Map<string, ItemDoPedido>();
  for (const bruto of entrada as Partial<ItemDoPedido>[]) {
    const slug = typeof bruto?.slug === 'string' ? bruto.slug.slice(0, 80) : '';
    const pesoG = Number(bruto?.pesoG);
    const quantidade = Number(bruto?.quantidade);
    if (!slug || !Number.isInteger(pesoG) || !Number.isInteger(quantidade)) return null;
    if (quantidade < 1) return null;
    const chave = `${slug}/${pesoG}`;
    const total = (porPote.get(chave)?.quantidade ?? 0) + quantidade;
    if (total > QUANTIDADE_MAXIMA) return null;
    porPote.set(chave, { slug, pesoG, quantidade: total });
  }
  return [...porPote.values()];
}
