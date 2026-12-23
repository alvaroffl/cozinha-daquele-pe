import type { CSSProperties } from 'react';
import s from './CortinaGeleia.module.css';

// Cada pingo: posição (% da largura), largura e altura (px).
const pingos: [number, number, number][] = [
  [3, 18, 70], [9, 30, 128], [15, 14, 48], [22, 22, 96], [29, 12, 40],
  [36, 26, 150], [43, 14, 60], [50, 18, 112], [57, 24, 74], [64, 12, 44],
  [70, 30, 140], [77, 16, 66], [84, 22, 104], [90, 12, 50], [96, 26, 88],
];

// Gotas que já se soltaram: posição (% da largura), distância do topo e diâmetro (px).
const gotas: [number, number, number][] = [
  [9, 156, 16], [36, 182, 18], [70, 170, 16], [50, 138, 12], [84, 130, 12],
];

/**
 * A geleia que goteja da borda de cima de uma seção, vinda da seção anterior.
 * É decoração. Os pingos crescem com o progresso de rolagem (--p) do
 * ancestral com data-progresso, e o filtro #geleia funde tudo numa massa só.
 */
export function CortinaGeleia() {
  return (
    <div className={s.cortina} aria-hidden="true">
      <span className={s.faixa} />
      {pingos.map(([x, largura, altura]) => (
        <span
          key={x}
          className={s.pingo}
          style={{ left: `${x}%`, width: largura, '--altura': `${altura}px` } as CSSProperties}
        />
      ))}
      {gotas.map(([x, topo, diametro]) => (
        <span
          key={x}
          className={s.gota}
          style={{ left: `${x}%`, width: diametro, height: diametro, '--topo': `${topo}px` } as CSSProperties}
        />
      ))}
    </div>
  );
}
