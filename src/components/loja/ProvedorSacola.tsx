'use client';

import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { Sacola } from '@/components/loja/Sacola';

const AbrirSacola = createContext<(() => void) | null>(null);

/** Devolve a função que abre o painel da sacola. */
export function useAbrirSacola() {
  const abrir = useContext(AbrirSacola);
  if (!abrir) throw new Error('useAbrirSacola precisa estar dentro de ProvedorSacola');
  return abrir;
}

/**
 * Guarda se o painel da sacola está aberto e o desenha uma vez só, no layout.
 * Os itens ficam fora do React, em src/lib/sacola.ts.
 */
export function ProvedorSacola({ children }: { children: ReactNode }) {
  const caminho = usePathname();
  const [painel, setPainel] = useState({ aberta: false, caminho });
  // Mudou de página (o "voltar" do celular, por exemplo): o painel fecha.
  if (painel.caminho !== caminho) setPainel({ aberta: false, caminho });
  const aberta = painel.aberta && painel.caminho === caminho;
  const abrir = useCallback(() => setPainel((p) => ({ ...p, aberta: true })), []);
  const fechar = useCallback(() => setPainel((p) => ({ ...p, aberta: false })), []);

  return (
    <AbrirSacola value={abrir}>
      {children}
      <Sacola aberta={aberta} aoFechar={fechar} />
    </AbrirSacola>
  );
}
