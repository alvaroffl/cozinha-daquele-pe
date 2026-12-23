// Limite de tentativas por endereço IP, na memória do servidor. Freia robôs que
// tentam criar pedidos, cotar frete ou mandar avaliações em massa. Reinicia
// quando o servidor reinicia, o que basta para um site deste tamanho.

import { headers } from 'next/headers';

type Janela = { inicio: number; vezes: number };

const janelas = new Map<string, Janela>();
const MAXIMO_DE_CHAVES = 5000;
const IP_DESCONHECIDO = 'desconhecido';

/** O IP de quem chamou, como o servidor da Hostinger repassa. */
export async function ipDaRequisicao(): Promise<string> {
  const h = await headers();
  return ipDosCabecalhos(h);
}

/**
 * O endereço em que dá para confiar. Na Hostinger, o `x-real-ip` é escrito pelo
 * servidor da frente, por cima do que o visitante mandar; já o começo do
 * `x-forwarded-for` é o visitante quem escolhe (conferido em 2026-12-01). Sem o
 * `x-real-ip`, vale o último da lista, o mais perto do servidor.
 */
export function ipDosCabecalhos(h: Headers): string {
  const ip = h.get('x-real-ip')?.trim() || h.get('x-forwarded-for')?.split(',').at(-1)?.trim();
  return ip ? porAparelho(ip) : IP_DESCONHECIDO;
}

/** No IPv6, cada casa recebe um bloco inteiro de endereços: conta pelos 4 primeiros grupos. */
function porAparelho(ip: string): string {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [inicio, fim = ''] = ip.toLowerCase().split('::');
  const antes = inicio ? inicio.split(':') : [];
  const depois = fim ? fim.split(':') : [];
  const zeros = ip.includes('::') ? Array<string>(Math.max(0, 8 - antes.length - depois.length)).fill('0') : [];
  return [...antes, ...zeros, ...depois].slice(0, 4).join(':');
}

/**
 * Conta uma tentativa de `chave` (ex.: 'pedido:1.2.3.4'). Devolve false quando
 * passou de `maximo` tentativas dentro de `janelaMs`.
 */
export function dentroDoLimite(chave: string, maximo: number, janelaMs: number): boolean {
  // Sem IP conhecido, todos cairiam na mesma conta e um robô bloquearia as
  // clientes de verdade. Nesse caso, não limita.
  if (chave.endsWith(`:${IP_DESCONHECIDO}`)) return true;
  const agora = Date.now();
  const janela = janelas.get(chave);
  if (!janela || agora - janela.inicio > janelaMs) {
    if (janelas.size >= MAXIMO_DE_CHAVES) {
      // Limpa as janelas vencidas; se ainda estiver cheio, começa do zero.
      for (const [k, j] of janelas) if (agora - j.inicio > janelaMs) janelas.delete(k);
      if (janelas.size >= MAXIMO_DE_CHAVES) janelas.clear();
    }
    janelas.set(chave, { inicio: agora, vezes: 1 });
    return true;
  }
  janela.vezes += 1;
  return janela.vezes <= maximo;
}
