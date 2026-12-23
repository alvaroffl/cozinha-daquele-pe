'use client';

import { useEffect, useState } from 'react';
import type { Cotacao, OpcaoDeFrete } from '@/lib/frete';
import type { ItemSacola } from '@/lib/sacola';

export type Frete = {
  /** semCep: falta o CEP · cotando · pronto: há opções · indisponivel: não deu para calcular. */
  situacao: 'semCep' | 'cotando' | 'pronto' | 'indisponivel';
  opcoes: OpcaoDeFrete[];
};

const SEM_OPCOES: OpcaoDeFrete[] = [];

/** Tempo sem mudanças no CEP ou na sacola antes de cotar. */
const ESPERA_MS = 500;

/** Cota o frete no servidor sempre que o CEP ou a sacola mudam. */
export function useFrete(cep: string, itens: ItemSacola[]): Frete {
  const pedido =
    cep.length === 8 && itens.length > 0
      ? JSON.stringify({ cep, itens: itens.map(({ slug, pesoG, quantidade }) => ({ slug, pesoG, quantidade })) })
      : '';
  // A resposta guarda a que pedido pertence: se ele mudou, ainda está cotando.
  const [resposta, setResposta] = useState<{ pedido: string; opcoes: OpcaoDeFrete[] } | null>(null);

  useEffect(() => {
    if (!pedido) return;
    const cancelar = new AbortController();
    // Espera a pessoa parar de mexer na quantidade: cada toque no "+" pedia uma
    // cotação, e várias seguidas estouravam o limite de tentativas do frete.
    const espera = setTimeout(() => {
      fetch('/api/frete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: pedido,
        signal: cancelar.signal,
      })
        .then(async (r) => (r.ok ? ((await r.json()) as Cotacao).opcoes : SEM_OPCOES))
        .catch(() => SEM_OPCOES)
        .then((opcoes) => {
          if (!cancelar.signal.aborted) setResposta({ pedido, opcoes });
        });
    }, ESPERA_MS);
    return () => {
      clearTimeout(espera);
      cancelar.abort();
    };
  }, [pedido]);

  if (!pedido) return { situacao: 'semCep', opcoes: SEM_OPCOES };
  if (resposta?.pedido !== pedido) return { situacao: 'cotando', opcoes: SEM_OPCOES };
  return { situacao: resposta.opcoes.length > 0 ? 'pronto' : 'indisponivel', opcoes: resposta.opcoes };
}
