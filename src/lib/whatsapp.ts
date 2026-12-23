import type { Produto } from '@/dados/catalogo-exemplo';
import { formatarReais } from '@/lib/dinheiro';

// Número confirmado pela Rosangela em 2026-11-15 (specs/site.md, seção 7).
const NUMERO = process.env.NEXT_PUBLIC_WHATSAPP ?? '5524992145503';

export const INSTAGRAM = 'https://www.instagram.com/d_aquele_pe/';

export function linkWhatsApp(mensagem: string): string {
  return `https://wa.me/${NUMERO}?text=${encodeURIComponent(mensagem)}`;
}

export const mensagemGenerica = 'Olá, Rosangela! Vi o site e quero fazer um pedido.';

export function mensagemDoProduto(produto: Pick<Produto, 'nome' | 'tamanhos'>): string {
  const [unico] = produto.tamanhos;
  const detalhe =
    produto.tamanhos.length === 1 ? `, ${unico.pesoG} g (${formatarReais(unico.precoCentavos)})` : '';
  return `Olá, Rosangela! Quero pedir a ${produto.nome}${detalhe}. Como funciona a entrega?`;
}

export const mensagemDeEsgotado = (nome: string, pesoG: number) =>
  `Olá, Rosangela! A ${nome}, ${pesoG} g, está esgotada no site. Pode me avisar quando voltar?`;

type LinhaDoPedido = { nome: string; pesoG: number; quantidade: number; precoCentavos: number };

/**
 * Mensagem da sacola: uma linha por item e o subtotal (specs/site.md, seção 7).
 * Com `retirada`, avisa que a pessoa quer retirar com a Rosangela.
 */
export function mensagemDaSacola(
  itens: LinhaDoPedido[],
  retirada = false,
  cupom?: { codigo: string; descontoCentavos: number },
): string {
  const linhas = itens.map((i) => `${i.quantidade}x ${i.nome}, ${i.pesoG} g`);
  const subtotal = itens.reduce((soma, i) => soma + i.precoCentavos * i.quantidade, 0);
  return [
    'Olá, Rosangela! Quero fazer este pedido:',
    ...linhas,
    `Subtotal: ${formatarReais(subtotal)}`,
    ...(cupom ? [`Cupom ${cupom.codigo}: -${formatarReais(cupom.descontoCentavos)}`] : []),
    ...(retirada ? ['Quero retirar com você.'] : []),
  ].join('\n');
}
