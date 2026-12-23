import type { CorSabor } from '@/dados/catalogo-exemplo';
import s from './TagSabor.module.css';

/** A cor nunca carrega a informação sozinha: a tag tem sempre o texto do sabor. */
export function TagSabor({ cor, sazonal = false, children }: { cor: CorSabor; sazonal?: boolean; children: string }) {
  return (
    <span className={s.tag}>
      <span className={s.bolinha} style={{ background: `var(--sabor-${cor})` }} aria-hidden="true" />
      {children}
      {sazonal ? (
        <>
          <span className={s.separador} aria-hidden="true" />
          <span>
            Sazonal<span className="somente-leitor">, só na época da fruta</span>
          </span>
        </>
      ) : null}
    </span>
  );
}
