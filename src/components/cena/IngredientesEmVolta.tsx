import type { CSSProperties } from 'react';
import { Frutinha } from '@/components/cena/Frutinha';
import type { TipoFrutinha } from '@/dados/sabores-da-cena';
import s from './IngredientesEmVolta.module.css';

type Props = {
  tipos: TipoFrutinha[];
  /** Cor dos desenhos: a geleia do sabor. */
  cor: string;
  /** Muda com o sabor: os desenhos entram de novo, com a animação de chegada. */
  chave: string;
  className?: string;
};

/**
 * Os ingredientes do sabor, desenhados em volta do pote: tamanhos e ângulos
 * diferentes, e os de trás um pouco desfocados, para dar profundidade. Ficam
 * parados (specs/design.md, seção 13): só aparecem quando o sabor muda.
 * É decoração, escondida dos leitores de tela.
 */
export function IngredientesEmVolta({ tipos, cor, chave, className }: Props) {
  return (
    <div
      key={chave}
      className={[s.volta, className].filter(Boolean).join(' ')}
      style={{ '--cor-ingrediente': cor } as CSSProperties}
      aria-hidden="true"
    >
      {tipos.slice(0, 7).map((tipo, i) => (
        <Frutinha key={i} tipo={tipo} className={`${s.ingrediente} ${s[`lugar${i + 1}`]}`} />
      ))}
    </div>
  );
}
