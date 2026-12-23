import { createContext } from 'react';
import type { TipoDeRotulo } from './desenho-do-rotulo';

/** Como um pote 3D aparece: o desenho do rótulo e as cores da geleia. */
export type AparenciaDoPote = {
  rotulo: TipoDeRotulo;
  /** Nome escrito no rótulo, para o pote cinza (sabor ainda sem desenho próprio). */
  nome?: string;
  /** Geleia exposta (que sobe e escorre) e geleia dentro do vidro. */
  pote: string;
  poteDentro: string;
};

/** As cores da geleia descem pela cena por contexto, até os materiais. */
export const CorDaGeleia = createContext({ pote: '#ef8d24', poteDentro: '#d2711a' });
