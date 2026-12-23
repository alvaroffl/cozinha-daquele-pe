// Os pedidos do Mercado Pago (API de Orders, /v1/orders). É como o pagamento
// dentro do site é cobrado e consultado. Só roda no servidor.

import type { PagamentoDoMp } from '@/lib/pagamentos';

export const API_DE_ORDENS = 'https://api.mercadopago.com/v1/orders';
/** Maior intervalo que a busca de pedidos do Mercado Pago aceita é de 30 dias. */
const DIAS_DA_BUSCA = 29;

export type Ordem = {
  id: string;
  external_reference?: string | null;
  status: string;
  status_detail?: string;
  total_amount: string;
  total_paid_amount?: string;
  transactions?: {
    payments?: {
      status?: string;
      status_detail?: string;
      payment_method?: {
        id?: string;
        type?: string;
        qr_code?: string;
        qr_code_base64?: string;
        ticket_url?: string;
      };
    }[];
  };
};

/** O estado do pedido no Mercado Pago, nas palavras que o banco do site já entende. */
function situacao(ordem: Ordem): string {
  switch (ordem.status) {
    case 'processed':
      return ordem.status_detail === 'accredited' ? 'approved' : String(ordem.status_detail ?? 'processed');
    case 'refunded':
      return 'refunded';
    case 'charged_back':
      // "reimbursed": a contestação terminou e o valor voltou para a loja.
      return ordem.status_detail === 'reimbursed' ? 'reimbursed' : 'charged_back';
    case 'failed':
      return 'rejected';
    case 'canceled':
      return 'cancelled';
    default:
      return 'pending';
  }
}

/** O pedido do Mercado Pago no formato que o registro de pagamentos usa. */
export function comoPagamento(ordem: Ordem): PagamentoDoMp {
  const total = Number(ordem.total_amount);
  const pago = Number(ordem.total_paid_amount ?? ordem.total_amount);
  return {
    id: ordem.id,
    status: situacao(ordem),
    external_reference: ordem.external_reference ?? null,
    // Se entrou menos que o total, vale o que entrou: o banco avisa a diferença.
    transaction_amount: pago < total ? pago : total,
  };
}

export async function consultarOrdem(id: string, token: string): Promise<Ordem> {
  const resposta = await fetch(`${API_DE_ORDENS}/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
  return (await resposta.json()) as Ordem;
}

/** Os pedidos do Mercado Pago criados nos últimos dias para um pedido do site. */
export async function buscarOrdens(codigo: string, token: string, agora = Date.now()): Promise<Ordem[]> {
  const data = (ms: number) => `${new Date(ms).toISOString().slice(0, 19)}Z`;
  const busca = new URLSearchParams({
    begin_date: data(agora - DIAS_DA_BUSCA * 24 * 60 * 60 * 1000),
    end_date: data(agora + 60 * 1000),
    external_reference: codigo,
    type: 'online',
  });
  const resposta = await fetch(`${API_DE_ORDENS}?${busca}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
  const { data: achadas } = (await resposta.json()) as { data?: Ordem[] };
  return (achadas ?? []).filter((o) => o.external_reference === codigo);
}
