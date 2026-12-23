'use client';

import { useEffect } from 'react';
import { esvaziarSacola } from '@/lib/sacola';

/** Esvazia a sacola quando o pagamento volta aprovado. Não desenha nada. */
export function EsvaziarSacola() {
  useEffect(() => {
    esvaziarSacola();
  }, []);
  return null;
}
