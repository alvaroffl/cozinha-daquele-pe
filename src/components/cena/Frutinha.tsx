import type { ReactNode } from 'react';
import type { TipoFrutinha } from '@/dados/sabores-da-cena';
import s from './Frutinha.module.css';

type Tipo = TipoFrutinha;

// A cor do fundo "vaza" o desenho: casca, gomos, sementes e brilhos são recortes.
// Sobre o fundo de geleia é a própria geleia; em volta do pote, a cor do fundo da página (--vazado).
const VAZADO = 'var(--vazado, var(--cor-geleia))';

const gomos = [0, 45, 90, 135, 180, 225, 270, 315];

// Laranjas cortadas e frutas vermelhas, numa grade de 100 x 100.
const desenhos: Record<Tipo, ReactNode> = {
  // Rodela vista de frente: casca, polpa e oito gomos.
  rodela: (
    <>
      <circle cx="50" cy="50" r="44" />
      <circle cx="50" cy="50" r="36" fill="none" stroke={VAZADO} strokeWidth="3" />
      <g stroke={VAZADO} strokeWidth="3" strokeLinecap="round">
        {gomos.map((g) => (
          <path key={g} d="M50 44V17" transform={`rotate(${g} 50 50)`} />
        ))}
      </g>
      <circle cx="50" cy="50" r="5" fill={VAZADO} />
    </>
  ),
  // Meia rodela, como as fatias que enfeitam a mesa.
  meia: (
    <>
      <path d="M6 40A44 44 0 0 0 94 40Z" />
      <path d="M14 40A36 36 0 0 0 86 40" fill="none" stroke={VAZADO} strokeWidth="3" />
      <g stroke={VAZADO} strokeWidth="3" strokeLinecap="round">
        {[30, 60, 90, 120, 150].map((g) => (
          <path key={g} d="M50 44V73" transform={`rotate(${g - 90} 50 40)`} />
        ))}
      </g>
      <path d="M6 40H94" stroke={VAZADO} strokeWidth="3" />
    </>
  ),
  morango: (
    <>
      <path d="M50 94C30 80 14 60 14 42C14 28 26 20 38 22C43 23 47 25 50 28C53 25 57 23 62 22C74 20 86 28 86 42C86 60 70 80 50 94Z" />
      <path
        d="M50 30C44 24 34 22 28 14C36 14 42 16 46 20C45 14 47 8 50 4C53 8 55 14 54 20C58 16 64 14 72 14C66 22 56 24 50 30Z"
        stroke={VAZADO}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <g fill={VAZADO}>
        <ellipse cx="36" cy="44" rx="1.8" ry="2.8" />
        <ellipse cx="50" cy="42" rx="1.8" ry="2.8" />
        <ellipse cx="64" cy="44" rx="1.8" ry="2.8" />
        <ellipse cx="29" cy="57" rx="1.8" ry="2.8" />
        <ellipse cx="43" cy="57" rx="1.8" ry="2.8" />
        <ellipse cx="57" cy="57" rx="1.8" ry="2.8" />
        <ellipse cx="71" cy="57" rx="1.8" ry="2.8" />
        <ellipse cx="38" cy="71" rx="1.8" ry="2.8" />
        <ellipse cx="50" cy="71" rx="1.8" ry="2.8" />
        <ellipse cx="62" cy="71" rx="1.8" ry="2.8" />
        <ellipse cx="50" cy="84" rx="1.8" ry="2.8" />
      </g>
    </>
  ),
  framboesa: (
    <>
      <g stroke={VAZADO} strokeWidth="2.5">
        <circle cx="36" cy="34" r="10" />
        <circle cx="50" cy="32" r="10" />
        <circle cx="64" cy="34" r="10" />
        <circle cx="29" cy="48" r="10" />
        <circle cx="43" cy="47" r="10" />
        <circle cx="57" cy="47" r="10" />
        <circle cx="71" cy="48" r="10" />
        <circle cx="36" cy="62" r="10" />
        <circle cx="50" cy="61" r="10" />
        <circle cx="64" cy="62" r="10" />
        <circle cx="43" cy="75" r="10" />
        <circle cx="57" cy="75" r="10" />
        <circle cx="50" cy="87" r="9" />
      </g>
      <path
        d="M50 25C45 21 38 21 34 15C40 14 45 15 48 18C48 13 49 9 50 6C51 9 52 13 52 18C55 15 60 14 66 15C62 21 55 21 50 25Z"
        stroke={VAZADO}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </>
  ),
  mirtilo: (
    <>
      <circle cx="50" cy="54" r="38" />
      <path d="M50 18L52.9 26L61.4 26.3L54.8 31.5L57.1 39.7L50 35L42.9 39.7L45.2 31.5L38.6 26.3L47.1 26Z" fill={VAZADO} />
      <path d="M22 62C21 50 26 40 34 34" fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  cereja: (
    <>
      <path
        d="M34 60C36 40 46 22 62 10M70 64C68 44 64 24 62 10"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M62 10C70 3 83 5 91 14C81 19 70 18 62 10Z" />
      <circle cx="34" cy="75" r="20" />
      <circle cx="70" cy="79" r="18" />
      <path
        d="M22 78C21 72 24 66 29 63M60 82C59 77 61 72 65 69"
        fill="none"
        stroke={VAZADO}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
  // Limão-siciliano inteiro, com as pontinhas, poros e brilho recortados.
  limao: (
    <>
      <path d="M8 52C14 30 34 22 50 22C66 22 86 30 92 52C86 74 66 82 50 82C34 82 14 74 8 52Z" />
      <path d="M8 52L3 52M92 52L97 52" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <g fill={VAZADO}>
        <circle cx="36" cy="46" r="2" />
        <circle cx="56" cy="40" r="2" />
        <circle cx="68" cy="56" r="2" />
        <circle cx="44" cy="62" r="2" />
      </g>
      <path d="M22 44C26 36 34 31 42 30" fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  // Pimenta dedo-de-moça, comprida e curva, com o cabinho.
  pimenta: (
    <>
      <path d="M22 26C30 30 40 44 50 60C58 72 68 82 82 90C64 92 50 84 40 72C30 60 24 46 22 26Z" />
      <path d="M22 26C20 18 24 10 32 6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M30 38C36 50 42 60 50 68" fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  // Manga inteira, com o cabinho, a folha e o brilho recortados.
  manga: (
    <>
      <path d="M34 22C58 10 90 28 88 58C86 82 64 96 42 90C20 84 8 62 14 42C17 32 24 26 34 22Z" />
      <path d="M36 22C36 16 38 11 42 7" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M41 10C50 2 64 3 70 10C60 15 50 15 41 10Z" />
      <path d="M26 46C28 36 36 30 46 28" fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  // Bagas de cardamomo: vagem verde com os gomos marcados.
  cardamomo: (
    <>
      <path d="M22 84C8 68 22 30 58 14C76 6 92 12 88 28C82 58 50 94 22 84Z" />
      <path d="M22 84C14 90 8 92 4 94" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <g fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round">
        <path d="M30 74C40 56 56 36 78 22" />
        <path d="M24 62C34 46 46 32 62 22" />
        <path d="M40 82C52 66 66 48 82 34" />
      </g>
    </>
  ),
  // Pera inteira, com o cabinho e a folha.
  pera: (
    <>
      <path d="M50 20C59 20 61 30 63 40C65 50 82 58 82 74C82 88 68 96 50 96C32 96 18 88 18 74C18 58 35 50 37 40C39 30 41 20 50 20Z" />
      <path d="M50 20C50 13 52 8 56 4" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M55 12C63 5 74 7 78 13C70 18 61 17 55 12Z" />
      <path d="M28 72C28 62 34 56 40 54" fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  // Abacaxi inteiro: a coroa de folhas e a casca em losangos recortados.
  abacaxi: (
    <>
      <path d="M50 36L40 8L49 26L52 2L56 26L68 6L60 36Z" />
      <ellipse cx="50" cy="66" rx="27" ry="31" />
      <g fill="none" stroke={VAZADO} strokeWidth="2.5" strokeLinecap="round">
        <path d="M30 50L62 92M38 40L76 82M28 66L48 94M58 38L76 62" />
        <path d="M70 50L38 92M62 40L24 82M72 66L52 94M42 38L24 62" />
      </g>
    </>
  ),
  // Damasco: fruta redonda com o vinco no meio e uma folhinha.
  damasco: (
    <>
      <circle cx="50" cy="56" r="38" />
      <path d="M50 20C42 34 42 76 50 92" fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round" />
      <path d="M52 20C58 8 72 6 80 12C72 20 60 22 52 20Z" />
      <path d="M26 50C28 40 34 34 40 32" fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  // Goiaba cortada ao meio: casca, polpa e sementes recortadas.
  goiaba: (
    <>
      <ellipse cx="50" cy="54" rx="40" ry="36" />
      <ellipse cx="50" cy="54" rx="31" ry="27" fill="none" stroke={VAZADO} strokeWidth="3" />
      <g fill={VAZADO}>
        <circle cx="42" cy="46" r="2.4" />
        <circle cx="56" cy="44" r="2.4" />
        <circle cx="62" cy="56" r="2.4" />
        <circle cx="50" cy="62" r="2.4" />
        <circle cx="38" cy="58" r="2.4" />
        <circle cx="50" cy="52" r="2.4" />
      </g>
      <path d="M50 18C50 12 53 8 57 6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  // Pêssego: redondo, com o vinco, o cabinho e duas folhas.
  pessego: (
    <>
      <path d="M50 26C30 18 10 34 12 58C14 80 32 94 50 94C68 94 86 80 88 58C90 34 70 18 50 26Z" />
      <path d="M50 28C44 46 44 72 50 92" fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round" />
      <path d="M50 26C50 18 48 12 46 8" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M48 14C56 4 72 4 80 10C70 18 58 19 48 14Z" />
      <path d="M44 14C36 6 22 6 16 12C24 18 36 19 44 14Z" />
    </>
  ),
  // Folha com a nervura recortada (hortelã, tomilho e as folhas das frutas).
  folha: (
    <>
      <path d="M10 86C10 46 40 14 90 10C88 58 58 88 10 86Z" />
      <path d="M14 84C34 62 54 42 82 18" fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round" />
      <g fill="none" stroke={VAZADO} strokeWidth="2.5" strokeLinecap="round">
        <path d="M36 62L34 46M50 48L50 32M64 36L68 24M44 56L58 58M58 42L72 44" />
      </g>
    </>
  ),
  // Raiz de gengibre, com os nós.
  gengibre: (
    <>
      <path d="M8 62C8 50 20 46 30 50C32 36 44 30 54 38C58 26 72 22 80 32C92 34 94 50 84 56C84 68 70 74 60 66C54 78 38 80 32 70C22 78 8 74 8 62Z" />
      <g fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round">
        <path d="M30 52C32 58 32 64 30 68M54 40C56 48 56 56 54 62M78 36C78 42 76 48 72 52" />
      </g>
    </>
  ),
  // Berinjela, com o cálice no alto.
  berinjela: (
    <>
      <path d="M58 30C78 34 92 54 88 74C84 92 62 96 46 86C32 78 30 62 34 48C38 36 46 28 58 30Z" />
      <path d="M44 34C46 22 56 16 66 20C62 26 62 32 64 36C56 38 50 36 44 34Z" />
      <path d="M56 20C56 12 60 6 66 4" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M44 74C40 64 42 54 48 48" fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  // Azeitona com o buraquinho e o brilho.
  azeitona: (
    <>
      <ellipse cx="50" cy="52" rx="30" ry="38" transform="rotate(-24 50 52)" />
      <ellipse cx="60" cy="30" rx="6" ry="4" transform="rotate(-24 60 30)" fill={VAZADO} />
      <path d="M34 54C34 44 38 36 44 32" fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  // Rodela de abacaxi, com o miolo vazado.
  anel: (
    <>
      <circle cx="50" cy="50" r="44" />
      <circle cx="50" cy="50" r="36" fill="none" stroke={VAZADO} strokeWidth="3" />
      <circle cx="50" cy="50" r="11" fill={VAZADO} />
      <g stroke={VAZADO} strokeWidth="2.5" strokeLinecap="round">
        {gomos.map((g) => (
          <path key={g} d="M50 36V24" transform={`rotate(${g + 22.5} 50 50)`} />
        ))}
      </g>
    </>
  ),
  // Maracujá cortado ao meio: casca, polpa e as sementes recortadas.
  maracuja: (
    <>
      <circle cx="50" cy="52" r="42" />
      <circle cx="50" cy="52" r="33" fill="none" stroke={VAZADO} strokeWidth="3" />
      <g fill={VAZADO}>
        {[
          [50, 34], [64, 40], [70, 54], [62, 68], [48, 72], [35, 64], [31, 49], [39, 38],
          [50, 46], [58, 55], [44, 58],
        ].map(([x, y]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="3" ry="4" transform={`rotate(${(x * 7) % 60 - 30} ${x} ${y})`} />
        ))}
      </g>
      <path d="M50 10C50 6 52 3 55 2" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  // Mexerica inteira, achatada, com os poros, o cabinho e a folha.
  mexerica: (
    <>
      <ellipse cx="50" cy="60" rx="42" ry="34" />
      <path d="M44 28C44 22 46 18 50 16" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M50 18C58 6 76 6 84 14C74 22 60 23 50 18Z" />
      <g fill={VAZADO}>
        <circle cx="66" cy="52" r="1.8" />
        <circle cx="74" cy="64" r="1.8" />
        <circle cx="60" cy="76" r="1.8" />
        <circle cx="44" cy="70" r="1.8" />
        <circle cx="34" cy="58" r="1.8" />
        <circle cx="54" cy="62" r="1.8" />
      </g>
      <path d="M20 56C22 46 30 38 40 35" fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  // Gomo de mexerica, em meia-lua, com a linha do meio recortada.
  gomo: (
    <>
      <path d="M12 64C18 36 44 18 72 20C88 21 94 30 88 40C80 54 60 66 40 74C26 80 10 78 12 64Z" />
      <path d="M22 66C34 50 54 36 80 30" fill="none" stroke={VAZADO} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  // Tira de casca de laranja, enrolada, com a parte branca recortada no meio.
  casca: (
    <>
      <path
        d="M12 74C16 46 40 34 56 46C70 56 60 74 48 66C38 58 52 32 76 28C86 26 92 32 90 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path
        d="M12 74C16 46 40 34 56 46C70 56 60 74 48 66C38 58 52 32 76 28C86 26 92 32 90 40"
        fill="none"
        stroke={VAZADO}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="10 6"
      />
    </>
  ),
};

type Props = {
  tipo: Tipo;
  /** Posição, tamanho e ritmo vêm da seção que usa a fruta. */
  className?: string;
  /** Sabor do carrossel a que a fruta pertence (dados/sabores-da-cena.ts). */
  'data-variante'?: string;
};

/**
 * Frutinha desenhada em tom escuro, para o fundo de geleia. É decoração. Ela
 * sobe e gira devagar com o progresso de rolagem (--p) do ancestral com
 * data-progresso="passagem", como se boiasse. Com a página parada, não se mexe.
 */
export function Frutinha({ tipo, className, 'data-variante': variante }: Props) {
  return (
    <svg
      className={[s.frutinha, className].filter(Boolean).join(' ')}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      aria-hidden="true"
      data-variante={variante}
    >
      {desenhos[tipo]}
    </svg>
  );
}
