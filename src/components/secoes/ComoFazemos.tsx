import { IconeFruta, IconePanela, IconePontoBrix } from '@/components/marca/icones';
import { Mancha } from '@/components/ui/Mancha';
import s from './ComoFazemos.module.css';

// Textos em specs/conteudo.md, seção 6. Faixas de Brix confirmadas em 2026-11-24.
const passos = [
  {
    Icone: IconeFruta,
    titulo: 'Fruta escolhida a dedo',
    texto: 'Cada fruta e cada especiaria passa pela escolha da Rosangela. Ela mesma diz: “é uma escolha minuciosa”.',
  },
  {
    Icone: IconePanela,
    titulo: 'Tempo de panela',
    texto: 'Cada panelada leva de uma hora e meia a duas horas e rende de 12 a 18 potes. Lote pequeno, atenção inteira.',
  },
  {
    Icone: IconePontoBrix,
    titulo: 'Ponto certo',
    texto: 'O Brix mede o açúcar da geleia e acerta o ponto. Na maioria dos sabores fica entre 63 e 65. Nas geleias sem polpa, como a de limão-siciliano, sobe para 67 ou 68.',
  },
];

export function ComoFazemos() {
  return (
    <section id="como-fazemos" className={s.secao} data-progresso="entrada" aria-labelledby="titulo-como-fazemos">
      <Mancha forma="canto" className={s.mancha} />

      <div className="conteudo">
        <div className={s.topo}>
          <p className="rotulo">Como fazemos</p>
          <h2 id="titulo-como-fazemos">Do pé de fruta ao pote fechado, sem pressa</h2>
        </div>

        <ol className={s.passos}>
          {passos.map(({ Icone, titulo, texto }, i) => (
            <li key={titulo} className={s.passo}>
              <span className={s.icone}>
                <Icone />
                <span className={s.numero} aria-hidden="true">
                  {i + 1}
                </span>
              </span>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
