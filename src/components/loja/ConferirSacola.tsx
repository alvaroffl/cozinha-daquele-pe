'use client';

import { useEffect } from 'react';
import { conferirSacola, type PoteDoCatalogo } from '@/lib/sacola';

/**
 * A sacola fica no navegador e pode envelhecer: o preço muda no banco ou um
 * sabor sai do catálogo. Aqui ela é acertada com o catálogo atual, para o valor
 * mostrado ser o que vai ser cobrado. Não desenha nada.
 */
export function ConferirSacola({ potes }: { potes: PoteDoCatalogo[] }) {
  useEffect(() => {
    conferirSacola(potes);
  }, [potes]);
  return null;
}
