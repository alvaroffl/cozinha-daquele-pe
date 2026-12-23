import s from './Mancha.module.css';

type Forma = 'respingo' | 'canto' | 'escorrida';

type Desenho = {
  /** Círculos que formam o corpo da mancha: [x, y, raio]. */
  bolhas: [number, number, number][];
  /** Pingos que escorrem para baixo: [x, y, largura, altura]. */
  pingos: [number, number, number, number][];
  /** Gotas soltas ao redor: [x, y, raio]. */
  gotas: [number, number, number][];
  /** Traço de brilho, por cima de tudo. */
  brilho: string;
};

// Desenhos numa grade de 300 x 320. O filtro #geleia (FiltroGeleia) funde
// os círculos e os pingos numa mancha só, com as bordas moles.
const desenhos: Record<Forma, Desenho> = {
  respingo: {
    bolhas: [
      [150, 120, 74], [92, 112, 50], [208, 118, 48], [150, 70, 42], [118, 172, 46],
      [190, 168, 42], [50, 92, 20], [252, 84, 18], [62, 196, 16], [240, 200, 19],
    ],
    pingos: [[108, 170, 22, 100], [170, 176, 16, 64], [204, 166, 12, 46]],
    gotas: [[26, 64, 8], [280, 56, 7], [268, 236, 8], [119, 290, 7], [178, 260, 5], [40, 226, 6]],
    brilho: 'M96 84C112 62 140 52 166 56',
  },
  canto: {
    bolhas: [
      [150, 110, 80], [80, 90, 56], [225, 100, 54], [150, 165, 50],
      [40, 60, 26], [268, 150, 22], [100, 40, 30], [205, 45, 28],
    ],
    pingos: [[70, 130, 18, 124], [130, 190, 24, 104], [196, 170, 16, 74], [238, 140, 12, 54]],
    gotas: [[79, 274, 7], [142, 310, 8], [204, 262, 5], [20, 112, 7], [290, 70, 6]],
    brilho: 'M92 70C112 48 146 40 176 46',
  },
  escorrida: {
    bolhas: [[150, 80, 70], [85, 75, 48], [215, 78, 48], [150, 40, 40]],
    pingos: [[60, 90, 18, 150], [100, 100, 26, 196], [150, 110, 20, 124], [196, 100, 28, 172], [236, 90, 14, 92]],
    gotas: [[69, 262, 7], [113, 312, 7], [160, 250, 6], [210, 290, 8]],
    brilho: 'M100 48C118 30 148 24 172 30',
  },
};

type Props = {
  forma?: Forma;
  /** Posição e largura vêm da seção que usa a mancha. */
  className?: string;
};

/**
 * Mancha de geleia derramada, com pingos e gotas. É decoração: fica fora da
 * leitura de tela. Cresce, e os pingos escorrem, com o progresso de rolagem
 * (--p) do ancestral com data-progresso.
 */
export function Mancha({ forma = 'respingo', className }: Props) {
  const { bolhas, pingos, gotas, brilho } = desenhos[forma];

  return (
    <svg
      className={[s.mancha, className].filter(Boolean).join(' ')}
      viewBox="0 0 300 320"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g filter="url(#geleia)" fill="var(--cor-geleia)">
        {bolhas.map(([x, y, r]) => (
          <circle key={`b${x}-${y}`} cx={x} cy={y} r={r} />
        ))}
        {pingos.map(([x, y, largura, altura]) => (
          <rect key={`p${x}`} className={s.pingo} x={x} y={y} width={largura} height={altura} rx={largura / 2} />
        ))}
        {gotas.map(([x, y, r]) => (
          <circle key={`g${x}-${y}`} cx={x} cy={y} r={r} />
        ))}
      </g>
      <path className={s.brilho} d={brilho} />
    </svg>
  );
}
