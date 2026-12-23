// Cotação de frete para a página de finalizar compra (specs/loja.md, seção 7).
// O valor mostrado aqui é só informativo: ao fechar o pedido, o servidor cota
// de novo.

import { listarProdutos } from '@/lib/catalogo';
import { cotarFrete } from '@/lib/frete';
import { lerItens } from '@/lib/itens-do-pedido';
import { dentroDoLimite, ipDosCabecalhos } from '@/lib/limite-de-tentativas';
import { soDigitos } from '@/lib/validacao';

export async function POST(requisicao: Request) {
  // Cada cotação usa a conta da Frenet da Rosangela: robôs não podem gastar à vontade.
  if (!dentroDoLimite(`frete:${ipDosCabecalhos(requisicao.headers)}`, 30, 10 * 60 * 1000)) {
    return Response.json({ erro: 'Muitas cotações seguidas. Espere um pouco.' }, { status: 429 });
  }
  // Corpo grande demais não é uma cotação.
  if (Number(requisicao.headers.get('content-length') ?? 0) > 10_000) {
    return Response.json({ erro: 'Pedido inválido.' }, { status: 413 });
  }
  let corpo: { cep?: unknown; itens?: unknown };
  try {
    corpo = await requisicao.json();
  } catch {
    return Response.json({ erro: 'Pedido inválido.' }, { status: 400 });
  }
  const cep = typeof corpo?.cep === 'string' ? soDigitos(corpo.cep) : '';
  const itens = lerItens(corpo?.itens);
  if (cep.length !== 8 || !itens) return Response.json({ erro: 'Pedido inválido.' }, { status: 400 });

  // O valor declarado sai dos preços do servidor, nunca do navegador.
  const catalogo = await listarProdutos();
  let valorCentavos = 0;
  let potes = 0;
  for (const item of itens) {
    const tamanho = catalogo.find((p) => p.slug === item.slug)?.tamanhos.find((t) => t.pesoG === item.pesoG);
    if (!tamanho) return Response.json({ erro: 'Item fora do catálogo.' }, { status: 400 });
    valorCentavos += tamanho.precoCentavos * item.quantidade;
    potes += item.quantidade;
  }

  return Response.json(await cotarFrete(cep, potes, valorCentavos));
}
