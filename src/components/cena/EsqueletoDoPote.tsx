import { useId } from 'react';
import s from './EsqueletoDoPote.module.css';

/**
 * Silhueta lisa do pote, com um brilho passando, enquanto o 3D carrega
 * (decisão de Lisboa em 2026-12-04). Ocupa a mesma caixa 360 x 440 do pote 3D,
 * com a tampa e o corpo onde a câmera de Pote3D.tsx os desenha, para a troca
 * não pular. Some com um esmaecimento quando o 3D fica pronto.
 */
export function EsqueletoDoPote({ visivel }: { visivel: boolean }) {
  const id = useId();
  const recorte = `${id}-recorte`;
  const brilho = `${id}-brilho`;

  return (
    <svg
      className={visivel ? s.esqueleto : `${s.esqueleto} ${s.oculto}`}
      viewBox="0 0 360 440"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={recorte}>
          <rect x="45" y="200" width="270" height="240" rx="34" />
          <rect x="40" y="134" width="280" height="86" rx="22" />
        </clipPath>
        <linearGradient id={brilho} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${recorte})`}>
        {/* Corpo, rótulo e o painel do meio do rótulo. */}
        <rect className={s.corpo} x="0" y="200" width="360" height="240" />
        <rect className={s.rotulo} x="0" y="250" width="360" height="160" />
        <rect className={s.painel} x="108" y="268" width="144" height="122" rx="12" />
        {/* Tampa, por cima do corpo. */}
        <rect className={s.tampa} x="40" y="134" width="280" height="86" rx="22" />
        <rect className={s.brilho} x="-360" y="0" width="360" height="440" fill={`url(#${brilho})`} />
      </g>
    </svg>
  );
}
