import { useId } from 'react';
import s from './Avaliacoes.module.css';

const PONTA = 'M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5-4.8-4.5 6.5-.8z';

/** Cinco estrelas, cheias até `valor` (aceita meio: 4,5). O número vai para o leitor de tela. */
export function Estrelas({ valor, tamanho = 18 }: { valor: number; tamanho?: number }) {
  const arredondado = Math.round(valor * 2) / 2;
  // Um nome por conjunto: repetido, o recorte de um balão valia para todos os outros.
  const meia = useId();
  return (
    <span className={s.estrelas} role="img" aria-label={`${String(arredondado).replace('.', ',')} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const cheia = arredondado >= n ? 1 : arredondado >= n - 0.5 ? 0.5 : 0;
        return (
          <svg key={n} viewBox="0 0 24 24" width={tamanho} height={tamanho} aria-hidden="true">
            {cheia === 0.5 ? (
              <clipPath id={meia}>
                <rect x="0" y="0" width="12" height="24" />
              </clipPath>
            ) : null}
            <path d={PONTA} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            {cheia ? <path d={PONTA} fill="currentColor" clipPath={cheia === 0.5 ? `url(#${meia})` : undefined} /> : null}
          </svg>
        );
      })}
    </span>
  );
}
