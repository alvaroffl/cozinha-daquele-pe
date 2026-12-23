// Cupons de desconto. Só roda no servidor: a lista de cupons nunca vai para o
// navegador. O desconto vale sobre o valor dos potes, não sobre o frete.
// Regra aprovada por Lisboa em 2026-12-21; data de fim e um uso por cliente em
// 2026-12-22 (specs/site.md, seção 6).

import { dentroDoLimite } from '@/lib/limite-de-tentativas';
import { ler } from '@/lib/supabase';

export type Cupom = {
  /** Em maiúsculas e sem espaços. */
  codigo: string;
  percentual: number;
  /** Último instante em que vale, em ISO 8601. Sem esta data, vale até alguém tirar da lista. */
  ate?: string;
  /** Cada CPF usa uma vez só. */
  umPorCliente?: boolean;
};

const CUPONS: Cupom[] = [
  { codigo: 'NATAL10', percentual: 10, ate: '2027-01-17T23:59:59.999-03:00', umPorCliente: true },
];

export const CUPOM_INVALIDO = 'Esse cupom não existe ou já venceu. Confira o código.';

export const CUPOM_JA_USADO = 'Esse cupom vale uma vez por cliente e já foi usado com este CPF.';

const MUITAS_TENTATIVAS = 'Muitas tentativas de cupom. Espere alguns minutos ou chame a Rosangela no WhatsApp.';

/** Vale agora? Sem data de fim, vale sempre. */
export const cupomVale = (cupom: Cupom, agora: Date = new Date()) =>
  !cupom.ate || agora.getTime() <= Date.parse(cupom.ate);

/** O cupom que o texto digitado representa, ou null. Ignora maiúsculas, minúsculas e espaços. */
export function lerCupom(entrada: unknown, agora: Date = new Date()): Cupom | null {
  if (typeof entrada !== 'string' || entrada.length > 40) return null;
  const codigo = entrada.replace(/\s+/g, '').toUpperCase();
  const cupom = CUPONS.find((c) => c.codigo === codigo);
  return cupom && cupomVale(cupom, agora) ? cupom : null;
}

/** Quem não digitou nada não quer cupom: isso não é erro. */
export const semCupom = (entrada: unknown) =>
  entrada === undefined || entrada === null || (typeof entrada === 'string' && entrada.trim() === '');

/**
 * Este CPF já usou o cupom? Só conta pedido pago: quem desistiu no meio ou teve
 * o pedido cancelado pode usar de novo. Falha do banco vira exceção.
 */
export async function cupomJaUsado(cupom: Cupom, cpf: string): Promise<boolean> {
  if (!cupom.umPorCliente) return false;
  const usados = await ler<{ codigo: string }[]>(
    'pedidos',
    `select=codigo&cupom=eq.${encodeURIComponent(cupom.codigo)}&cliente_cpf=eq.${cpf.replace(/\D/g, '')}` +
      '&situacao=in.(pago,em_preparo,enviado,entregue)&limit=1',
  );
  return usados.length > 0;
}

export type RespostaDoCupom = { ok: true; codigo: string; percentual: number } | { ok: false; mensagem: string };

/**
 * Confere um cupom para a tela mostrar o desconto antes de fechar o pedido. Os
 * limites freiam quem tenta adivinhar códigos. O desconto de verdade é conferido
 * de novo ao gravar o pedido (src/lib/receber-pedido.ts).
 */
export function conferirCupom(ip: string, entrada: unknown): RespostaDoCupom {
  if (!dentroDoLimite(`cupom:${ip}`, 20, 15 * 60 * 1000)) return { ok: false, mensagem: MUITAS_TENTATIVAS };
  const cupom = lerCupom(entrada);
  return cupom ? { ok: true, codigo: cupom.codigo, percentual: cupom.percentual } : { ok: false, mensagem: CUPOM_INVALIDO };
}
