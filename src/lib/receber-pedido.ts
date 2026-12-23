// Confere e grava o pedido. Chamado por src/app/api/pedido/route.ts.

import { listarProdutos } from '@/lib/catalogo';
import { CUPOM_INVALIDO, CUPOM_JA_USADO, cupomJaUsado, lerCupom, semCupom, type Cupom } from '@/lib/cupom';
import { descontoEmCentavos } from '@/lib/desconto';
import { conferirCidadeDoCep, cotarFrete, type OpcaoDeFrete } from '@/lib/frete';
import { dentroDoLimite } from '@/lib/limite-de-tentativas';
import { lerItens, type ItemDoPedido } from '@/lib/itens-do-pedido';
import { criarPagamento, novoCodigoDePedido, pagamentoLigado, pagamentoNoSite, parcelasPermitidas } from '@/lib/mercado-pago';
import { RETIRADA } from '@/lib/retirada';
import { atualizar, bancoLigado, ErroDoBanco, funcao } from '@/lib/supabase';
import { dadosVazios, soDigitos, validarPedido, type DadosDoPedido, type Erros } from '@/lib/validacao';

export type LinhaConferida = { nome: string; pesoG: number; quantidade: number; precoCentavos: number };

/** O cupom aplicado e quanto ele tirou do subtotal. */
export type CupomAplicado = { codigo: string; descontoCentavos: number };

export type Resultado =
  | {
      ok: false;
      erros: Erros;
      mensagem?: string;
      /** Pote que esgotou entre a sacola e o pagamento: o formulário tira da sacola. */
      esgotado?: { slug: string; pesoG: number };
      /** O cupom digitado não vale (ou venceu): o formulário tira do resumo. */
      cupomInvalido?: boolean;
    }
  | {
      ok: true;
      itens: LinhaConferida[];
      subtotalCentavos: number;
      cupom?: CupomAplicado;
      /**
       * 'indisponivel': segue pelo WhatsApp. Com `url`, vai para o checkout do
       * Mercado Pago. Sem `url`, paga dentro do site.
       */
      pagamento:
        | 'indisponivel'
        | { url: string; codigo: string }
        | { url?: undefined; codigo: string; totalCentavos: number; parcelas: number; email: string };
    };

export type PedidoGravado = {
  codigo: string;
  subtotal_centavos: number;
  frete_centavos: number;
  desconto_centavos: number;
  cupom: string | null;
  total_centavos: number;
  itens: { slug: string; peso_g: number; nome: string; preco_centavos: number; quantidade: number }[];
};

const MUITAS_TENTATIVAS =
  'Recebemos muitas tentativas deste aparelho. Espere alguns minutos ou chame a Rosangela no WhatsApp.';

const SEM_ACEITE = 'Marque que você aceita as políticas para continuar.';

const ITEM_MUDOU = 'Um item da sacola mudou ou saiu do catálogo. Confira a sacola e tente de novo.';

function lerDados(entrada: unknown): DadosDoPedido {
  const bruto = typeof entrada === 'object' && entrada !== null ? (entrada as Record<string, unknown>) : {};
  const dados = { ...dadosVazios };
  for (const campo of Object.keys(dadosVazios) as (keyof DadosDoPedido)[]) {
    const valor = bruto[campo];
    if (typeof valor === 'string') dados[campo] = valor.slice(0, 200);
  }
  return dados;
}

/**
 * Confere o pedido no servidor. Nada do que vem do navegador é confiável: os
 * campos são validados de novo e os preços saem do banco (ou do catálogo do
 * código, se o banco estiver fora), nunca da sacola (specs/loja.md, seção 4).
 *
 * Com o banco e o Mercado Pago ligados: cota o frete de novo, grava o pedido (o
 * banco confere preço e estoque numa transação só), cria o pagamento com o frete
 * como item e devolve o endereço do checkout. Sem frete, ou se o banco ou o
 * Mercado Pago falharem, o pedido segue pelo WhatsApp: a cliente nunca fica sem
 * caminho. Na retirada com a Rosangela não há frete nem endereço.
 */
export async function conferirPedido(
  ip: string,
  dadosRecebidos: unknown,
  itensRecebidos: unknown,
  entregaEscolhida?: unknown,
  aceite?: unknown,
  cupomDigitado?: unknown,
): Promise<Resultado> {
  const retirada = entregaEscolhida === RETIRADA.id;
  const dados = lerDados(dadosRecebidos);
  // Na retirada, o endereço que vier do navegador é descartado.
  if (retirada) Object.assign(dados, { cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '', uf: '' });
  const erros = validarPedido(dados, retirada);
  if (Object.keys(erros).length > 0) return { ok: false, erros };
  if (aceite !== true) return { ok: false, erros: {}, mensagem: SEM_ACEITE };

  // Freia quem tenta criar pedidos em massa (cada um reserva estoque e gera um pagamento).
  if (!dentroDoLimite(`pedido:${ip}`, 8, 15 * 60 * 1000)) {
    return { ok: false, erros: {}, mensagem: MUITAS_TENTATIVAS };
  }

  // Cupom digitado e inválido não segue em silêncio: quem esperava o desconto precisa saber.
  let cupom: Cupom | null = null;
  if (!semCupom(cupomDigitado)) {
    cupom = lerCupom(cupomDigitado);
    if (!cupom) return { ok: false, erros: {}, mensagem: CUPOM_INVALIDO, cupomInvalido: true };
  }

  const pedidos = lerItens(itensRecebidos);
  if (!pedidos) return { ok: false, erros: {}, mensagem: 'Sua sacola está vazia ou mudou. Confira e tente de novo.' };

  // Conferência pelo catálogo: serve para o caminho do WhatsApp e já barra o
  // que está esgotado.
  const catalogo = await listarProdutos();
  const itens: LinhaConferida[] = [];
  for (const pedido of pedidos) {
    const produto = catalogo.find((p) => p.slug === pedido.slug);
    const tamanho = produto?.tamanhos.find((t) => t.pesoG === pedido.pesoG);
    if (!produto || !tamanho) return { ok: false, erros: {}, mensagem: ITEM_MUDOU };
    if (tamanho.esgotado) return esgotou(produto.nome, pedido);
    itens.push({ nome: produto.nome, pesoG: tamanho.pesoG, quantidade: pedido.quantidade, precoCentavos: tamanho.precoCentavos });
  }
  const subtotalCentavos = itens.reduce((soma, i) => soma + i.precoCentavos * i.quantidade, 0);
  const peloWhatsApp: Resultado = {
    ok: true,
    itens,
    subtotalCentavos,
    ...(cupom ? { cupom: { codigo: cupom.codigo, descontoCentavos: descontoEmCentavos(subtotalCentavos, cupom.percentual) } } : {}),
    pagamento: 'indisponivel',
  };

  if (!pagamentoLigado() || !bancoLigado()) return peloWhatsApp;

  // Cupom de um uso por cliente. Sem resposta do banco, o pedido segue pelo WhatsApp.
  if (cupom) {
    try {
      if (await cupomJaUsado(cupom, dados.cpf)) {
        return { ok: false, erros: {}, mensagem: `${CUPOM_JA_USADO} Tiramos o desconto: confira o total e continue.`, cupomInvalido: true };
      }
    } catch {
      return peloWhatsApp;
    }
  }

  // 1. Cota o frete de novo: o valor do navegador não vale. Sem nenhuma opção,
  // não dá para cobrar o total certo, e o pedido segue pelo WhatsApp. A
  // retirada não tem frete: não cota.
  let entrega: OpcaoDeFrete | undefined = RETIRADA;
  if (!retirada) {
    // O frete sai do CEP: o endereço tem de ser da mesma cidade. CEP que o ViaCEP
    // não conhece segue pelo WhatsApp, para a Rosangela conferir. Com o ViaCEP
    // fora do ar, o pedido segue: uma falha dele não pode parar as vendas.
    const conferencia = await conferirCidadeDoCep(dados.cep, dados.cidade, dados.uf);
    if (conferencia.situacao === 'diferente') {
      const { cidade, uf } = conferencia;
      return { ok: false, erros: { cidade: `Esse CEP é de ${cidade}, ${uf}. Confira o CEP ou a cidade e o estado.` } };
    }
    if (conferencia.situacao === 'desconhecido') return peloWhatsApp;

    const potes = pedidos.reduce((soma, p) => soma + p.quantidade, 0);
    const { opcoes } = await cotarFrete(dados.cep, potes, subtotalCentavos);
    if (opcoes.length === 0) return peloWhatsApp;
    entrega = opcoes.find((o) => o.id === entregaEscolhida);
    if (!entrega) return { ok: false, erros: {}, mensagem: 'Escolha a forma de entrega e tente de novo.' };
  }

  // 2. Grava o pedido. O banco recalcula tudo com os preços dele.
  let gravado: PedidoGravado;
  try {
    gravado = await gravarPedido(dados, pedidos, entrega, cupom);
  } catch (erro) {
    if (erro instanceof ErroDoBanco && erro.codigo === 'esgotado') {
      const [slug, peso] = (erro.detalhe ?? '').split('/');
      const pedido = pedidos.find((p) => p.slug === slug && p.pesoG === Number(peso)) ?? pedidos[0];
      const nome = catalogo.find((p) => p.slug === pedido.slug)?.nome ?? 'Um dos potes';
      return esgotou(nome, pedido);
    }
    return peloWhatsApp;
  }

  // Quando as políticas foram aceitas. Um erro aqui não derruba o pedido
  // (a coluna vem de supabase/004_aceite.sql).
  await atualizar('pedidos', `codigo=eq.${gravado.codigo}`, { aceite_politicas_em: new Date().toISOString() }).catch(
    () => console.error(`Aceite das políticas não registrado no pedido ${gravado.codigo}.`),
  );

  // 3. Dentro do site: a página mostra o formulário de pagamento deste pedido.
  if (pagamentoNoSite()) {
    return {
      ok: true,
      itens: gravado.itens.map((i) => ({ nome: i.nome, pesoG: i.peso_g, quantidade: i.quantidade, precoCentavos: i.preco_centavos })),
      subtotalCentavos: gravado.subtotal_centavos,
      ...cupomGravado(gravado),
      pagamento: {
        codigo: gravado.codigo,
        totalCentavos: gravado.total_centavos,
        parcelas: parcelasPermitidas(gravado.total_centavos),
        email: dados.email.trim().toLowerCase(),
      },
    };
  }

  // Sem a chave pública: cria o pagamento na tela do Mercado Pago, com os itens e o frete.
  try {
    const { url, preferenciaId } = await criarPagamento({
      codigo: gravado.codigo,
      itens: [
        ...itensDoCheckout(gravado),
        // O Mercado Pago não aceita item de valor zero.
        ...(gravado.frete_centavos > 0
          ? [{ id: 'frete', titulo: `Frete: ${entrega.nome}`, quantidade: 1, precoCentavos: gravado.frete_centavos }]
          : []),
      ],
      comprador: { nome: dados.nome, email: dados.email },
    });
    // Guardar o id da preferência ajuda a conferir no painel, mas não é essencial.
    await atualizar('pedidos', `codigo=eq.${gravado.codigo}`, { mp_preferencia_id: preferenciaId }).catch(() => {});
    return {
      ok: true,
      itens: gravado.itens.map((i) => ({ nome: i.nome, pesoG: i.peso_g, quantidade: i.quantidade, precoCentavos: i.preco_centavos })),
      subtotalCentavos: gravado.subtotal_centavos,
      ...cupomGravado(gravado),
      pagamento: { url, codigo: gravado.codigo },
    };
  } catch {
    // O pedido fica gravado como "aguardando pagamento" e a cliente segue pelo WhatsApp.
    return peloWhatsApp;
  }
}

function cupomGravado(pedido: PedidoGravado): { cupom?: CupomAplicado } {
  return pedido.cupom && pedido.desconto_centavos > 0
    ? { cupom: { codigo: pedido.cupom, descontoCentavos: pedido.desconto_centavos } }
    : {};
}

/**
 * Os itens do checkout do Mercado Pago. Com cupom, vai uma linha só com o valor
 * dos potes já descontado: o Mercado Pago não aceita item de valor negativo, e
 * dividir o desconto por pote deixaria a soma errada por centavos.
 */
export function itensDoCheckout(pedido: PedidoGravado) {
  if (pedido.cupom && pedido.desconto_centavos > 0) {
    return [
      {
        id: 'pedido-com-cupom',
        titulo: `Geleias e antepastos (cupom ${pedido.cupom})`,
        quantidade: 1,
        precoCentavos: pedido.subtotal_centavos - pedido.desconto_centavos,
      },
    ];
  }
  return pedido.itens.map((i) => ({
    id: `${i.slug}-${i.peso_g}g`,
    titulo: `${i.nome} (${i.peso_g} g)`,
    quantidade: i.quantidade,
    precoCentavos: i.preco_centavos,
  }));
}

function esgotou(nome: string, { slug, pesoG }: ItemDoPedido): Resultado {
  return {
    ok: false,
    erros: {},
    mensagem: `${nome} (${pesoG} g) acabou de esgotar. Tiramos da sua sacola. Quer falar com a Rosangela?`,
    esgotado: { slug, pesoG },
  };
}

async function gravarPedido(
  dados: DadosDoPedido,
  itens: ItemDoPedido[],
  entrega: OpcaoDeFrete,
  cupom: Cupom | null,
): Promise<PedidoGravado> {
  const argumentos = {
    p_cliente: {
      nome: dados.nome.trim(),
      email: dados.email.trim().toLowerCase(),
      celular: soDigitos(dados.celular),
      cpf: soDigitos(dados.cpf),
    },
    p_endereco: {
      cep: soDigitos(dados.cep),
      rua: dados.rua.trim(),
      numero: dados.numero.trim(),
      complemento: dados.complemento.trim(),
      bairro: dados.bairro.trim(),
      cidade: dados.cidade.trim(),
      uf: dados.uf.trim().toUpperCase(),
    },
    p_itens: itens.map((i) => ({ slug: i.slug, peso_g: i.pesoG, quantidade: i.quantidade })),
    p_entrega: {
      tipo: entrega.tipo,
      servico: entrega.nome,
      servico_id: entrega.servicoId,
      prazo_dias: entrega.prazoDias,
      frete_centavos: entrega.precoCentavos,
    },
    // Só vão com cupom: sem ele, a chamada é a de antes e funciona mesmo com o banco sem a migração 010.
    ...(cupom ? { p_cupom: cupom.codigo, p_desconto_pct: cupom.percentual } : {}),
  };
  // O código é aleatório; numa colisão (rara), tenta de novo com outro.
  for (let tentativa = 0; ; tentativa++) {
    try {
      return await funcao<PedidoGravado>('criar_pedido', { ...argumentos, p_codigo: novoCodigoDePedido() });
    } catch (erro) {
      const colisao = erro instanceof ErroDoBanco && erro.message === 'HTTP 409';
      if (!colisao || tentativa >= 2) throw erro;
    }
  }
}
