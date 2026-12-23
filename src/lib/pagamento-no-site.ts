// Pagamento dentro do site: o formulário é o Payment Brick do Mercado Pago e a
// cobrança vai pela API de Orders. Só roda no servidor. Do navegador vêm apenas
// a forma de pagar e, no cartão, o código que o próprio Mercado Pago gerou (o
// número do cartão nunca passa pelo site). Valor, e-mail, nome e itens saem do
// pedido no banco.

import { API_DE_ORDENS, consultarOrdem, type Ordem } from '@/lib/ordens';
import { soDigitos } from '@/lib/validacao';

const TEMPO_MAXIMO_MS = 15000;

export type PedidoParaPagar = {
  codigo: string;
  total_centavos: number;
  cliente_nome: string;
  cliente_email: string;
  cliente_cpf: string;
  /** Cupom usado e quanto ele tirou do subtotal (supabase/010_cupom.sql). Pedidos antigos não têm. */
  cupom?: string | null;
  desconto_centavos?: number | null;
  itens_pedido: { slug: string; peso_g: number; nome_produto: string; preco_unitario_centavos: number; quantidade: number }[];
};

export type EscolhaDePagamento =
  | { tipo: 'pix' }
  | {
      tipo: 'cartao';
      meio: string;
      funcao: 'credit_card' | 'debit_card';
      token: string;
      parcelas: number;
      /** Documento de quem é dono do cartão, que pode não ser quem comprou. */
      documento: { type: 'CPF' | 'CNPJ'; number: string } | null;
    };

const texto = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');

/** Confere o que o formulário do Mercado Pago mandou. Qualquer coisa fora do esperado devolve null. */
export function lerEscolha(entrada: unknown, parcelasMaximas: number): EscolhaDePagamento | null {
  if (typeof entrada !== 'object' || entrada === null) return null;
  const dados = entrada as Record<string, unknown>;
  const meio = texto(dados.payment_method_id);
  if (!/^[a-z0-9_]{2,30}$/.test(meio)) return null;
  if (meio === 'pix') return { tipo: 'pix' };
  // A loja não aceita boleto: o que não é Pix precisa ser um cartão.

  const token = texto(dados.token);
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null;
  const funcao = dados.tipo_do_cartao === 'debit_card' ? 'debit_card' : 'credit_card';
  const parcelas = Number(dados.installments ?? 1);
  const maximo = funcao === 'debit_card' ? 1 : parcelasMaximas;
  if (!Number.isInteger(parcelas) || parcelas < 1 || parcelas > maximo) return null;

  const pagador = (dados.payer ?? {}) as { identification?: { number?: unknown } };
  const numero = soDigitos(texto(pagador.identification?.number));
  const documento =
    numero.length === 11 || numero.length === 14
      ? { type: numero.length === 11 ? ('CPF' as const) : ('CNPJ' as const), number: numero }
      : null;

  return { tipo: 'cartao', meio, funcao, token, parcelas, documento };
}

const reais = (centavos: number) => (centavos / 100).toFixed(2);

/**
 * Os itens do pedido, com o frete como item. O Mercado Pago recusa o pedido se a
 * soma não fechar com o total; nesse caso a lista não vai. Com cupom, os potes
 * vão numa linha só, já com o desconto: o Mercado Pago não aceita item de valor
 * negativo, e dividir o desconto por pote deixaria a soma errada por centavos.
 */
function itens(pedido: PedidoParaPagar) {
  const soma = pedido.itens_pedido.reduce((s, i) => s + i.preco_unitario_centavos * i.quantidade, 0);
  const desconto = pedido.cupom ? (pedido.desconto_centavos ?? 0) : 0;
  const potes =
    desconto > 0
      ? [
          {
            external_code: 'pedido-com-cupom',
            title: `Geleias e antepastos (cupom ${pedido.cupom})`,
            quantity: 1,
            unit_price: reais(soma - desconto),
          },
        ]
      : pedido.itens_pedido.map((i) => ({
          external_code: `${i.slug}-${i.peso_g}g`,
          title: `${i.nome_produto} (${i.peso_g} g)`,
          quantity: i.quantidade,
          unit_price: reais(i.preco_unitario_centavos),
        }));
  const frete = pedido.total_centavos - (soma - desconto);
  if (frete < 0 || desconto > soma) return {};
  return {
    items: frete === 0 ? potes : [...potes, { external_code: 'frete', title: 'Frete', quantity: 1, unit_price: reais(frete) }],
  };
}

/** O corpo do pedido enviado ao Mercado Pago. Exportado para os testes. */
export function corpoDaOrdem(pedido: PedidoParaPagar, escolha: EscolhaDePagamento) {
  const [primeiro, ...resto] = pedido.cliente_nome.trim().split(/\s+/);
  const comprador = {
    email: pedido.cliente_email,
    first_name: primeiro,
    last_name: resto.join(' ') || primeiro,
    identification: { type: 'CPF', number: soDigitos(pedido.cliente_cpf) },
  };
  const pagador =
    escolha.tipo === 'cartao'
      ? { ...comprador, identification: escolha.documento ?? comprador.identification }
      : comprador;
  const meio =
    escolha.tipo === 'pix'
      ? { id: 'pix', type: 'bank_transfer' }
      : {
          id: escolha.meio,
          type: escolha.funcao,
          token: escolha.token,
          installments: escolha.parcelas,
          statement_descriptor: 'DAQUELE PE',
        };
  const total = reais(pedido.total_centavos);
  // O endereço do aviso (webhook) não vai aqui: ele é configurado no painel do Mercado Pago.
  return {
    type: 'online',
    processing_mode: 'automatic',
    total_amount: total,
    external_reference: pedido.codigo,
    description: `Pedido ${pedido.codigo} · Cozinha D'aquele pé`,
    payer: pagador,
    ...itens(pedido),
    transactions: { payments: [{ amount: total, payment_method: meio }] },
  };
}

/**
 * Cria o pedido no Mercado Pago, que já cobra. Um cartão recusado também volta
 * como pedido (com status "failed"). Outro erro vira exceção.
 */
export async function criarOrdemNoSite(
  pedido: PedidoParaPagar,
  escolha: EscolhaDePagamento,
  opcoes: { token: string; aparelho?: string },
): Promise<Ordem> {
  // A mesma tentativa repetida (rede lenta, duplo toque) não cobra duas vezes. No
  // cartão, cada nova tentativa tem um código novo do Mercado Pago.
  const repeticao = `${pedido.codigo}-${escolha.tipo === 'cartao' ? escolha.token : escolha.tipo}`;
  const resposta = await fetch(API_DE_ORDENS, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${opcoes.token}`,
      'Content-Type': 'application/json',
      'X-Idempotency-Key': repeticao,
      // Identificação do aparelho, usada pelo Mercado Pago contra fraude.
      ...(opcoes.aparelho && /^[\w:.-]{8,200}$/.test(opcoes.aparelho)
        ? { 'X-meli-session-id': opcoes.aparelho }
        : {}),
    },
    body: JSON.stringify(corpoDaOrdem(pedido, escolha)),
    cache: 'no-store',
    signal: AbortSignal.timeout(TEMPO_MAXIMO_MS),
  });
  const corpo = (await resposta.json().catch(() => null)) as
    | (Ordem & { data?: Ordem; errors?: { code?: unknown }[] })
    | null;
  if (resposta.ok && corpo?.id) return corpo;
  // 402: o pedido foi criado, mas o pagamento não passou.
  if (resposta.status === 402 && corpo?.data?.status) return corpo.data;
  // Só o código do erro vai para o registro: nada de dados da cliente.
  console.error(
    `Mercado Pago recusou o pagamento do pedido ${pedido.codigo}: HTTP ${resposta.status} (${corpo?.errors?.map((e) => e.code).join(',') ?? 'sem causa'}).`,
  );
  throw new Error('Não foi possível criar o pagamento.');
}

/** O que dizer quando o cartão é recusado, pelo motivo que o Mercado Pago informa. */
export function motivoDaRecusa(detalhe: string | undefined): string {
  const motivos: Record<string, string> = {
    insufficient_amount: 'O cartão não tem limite ou saldo suficiente.',
    bad_filled_card_data: 'Confira o número, a validade e o código de segurança do cartão.',
    required_call_for_authorize: 'O banco pede que você autorize a compra. Ligue para ele e tente de novo.',
    card_disabled: 'O cartão está bloqueado. Ligue para o banco ou use outro.',
    cc_rejected_duplicated_payment: 'Já existe um pagamento igual a este. Confira o seu extrato antes de tentar de novo.',
    high_risk: 'A análise de segurança recusou o pagamento. Tente outra forma, como o Pix.',
    max_attempts_exceeded: 'Muitas tentativas com este cartão. Use outro.',
    invalid_installments: 'Este cartão não aceita essa quantidade de parcelas.',
  };
  if (detalhe && Object.hasOwn(motivos, detalhe)) return motivos[detalhe];
  return 'O pagamento não foi aprovado. Tente outro cartão ou outra forma de pagamento.';
}

export type ComoPagar =
  | { tipo: 'pix'; copiaECola: string; imagem: string | null }
  | { tipo: 'boleto'; endereco: string }
  | null;

/**
 * O QR Code do Pix de um pedido que ainda espera pagamento, para a página do
 * pedido. Mostra também um boleto gerado antes de 2026-12-22, quando a loja
 * deixou de aceitar boleto. `referencia` é o que o site guardou na hora da
 * cobrança. Sem nada pendente, ou se o Mercado Pago falhar, devolve null.
 */
export async function comoPagarPedido(codigo: string, referencia: string | null, token: string): Promise<ComoPagar> {
  const id = referencia?.match(/^ordem:([A-Za-z0-9]{10,64})$/)?.[1];
  if (!id) return null;
  try {
    const ordem = await consultarOrdem(id, token);
    if (ordem.external_reference !== codigo || ordem.status !== 'action_required') return null;
    const meio = ordem.transactions?.payments?.[0]?.payment_method;
    if (meio?.id === 'pix' && meio.qr_code) {
      const imagem = meio.qr_code_base64;
      return {
        tipo: 'pix',
        copiaECola: meio.qr_code,
        imagem: imagem && /^[A-Za-z0-9+/=]+$/.test(imagem) ? `data:image/png;base64,${imagem}` : null,
      };
    }
    const boleto = meio?.type === 'ticket' ? meio.ticket_url : undefined;
    // Só endereço do próprio Mercado Pago.
    if (boleto && /^https:\/\/([a-z0-9-]+\.)*(mercadopago\.com(\.br)?|mercadolibre\.com)\//i.test(boleto)) {
      return { tipo: 'boleto', endereco: boleto };
    }
    return null;
  } catch {
    return null;
  }
}
