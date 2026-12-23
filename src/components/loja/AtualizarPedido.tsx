'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** De quanto em quanto tempo e quantas vezes: rápido no começo, depois mais calmo (uns 6 minutos). */
const RITMO = [
  { intervaloMs: 4000, vezes: 8 },
  { intervaloMs: 15000, vezes: 22 },
];
const ESPERAS = RITMO.flatMap(({ intervaloMs, vezes }) => Array<number>(vezes).fill(intervaloMs));

/**
 * Enquanto o aviso do Mercado Pago (webhook) não chega, ou o Pix não cai, busca
 * a situação do pedido de novo. Não desenha nada.
 */
export function AtualizarPedido() {
  const router = useRouter();
  useEffect(() => {
    let feitas = 0;
    let relogio = 0;
    const agendar = () => {
      if (feitas >= ESPERAS.length) return;
      relogio = window.setTimeout(() => {
        feitas += 1;
        router.refresh();
        agendar();
      }, ESPERAS[feitas]);
    };
    agendar();
    return () => window.clearTimeout(relogio);
  }, [router]);
  return null;
}
