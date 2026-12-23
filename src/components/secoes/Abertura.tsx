import Link from 'next/link';
import type { CSSProperties } from 'react';
import { IngredientesDaAbertura } from '@/components/cena/IngredientesDaAbertura';
import { PoteDaCena } from '@/components/cena/PoteDaCena';
import { SetasDoCarrossel } from '@/components/cena/SetasDoCarrossel';
import { SABORES_DA_CENA } from '@/dados/sabores-da-cena';
import { listarProdutos } from '@/lib/catalogo';
import s from './Abertura.module.css';

// Textos em specs/conteudo.md, seções 3 e 6. O título espera a aprovação do slogan.
const tempos = [
  { palavra: 'Fruta', frase: 'Escolhida a dedo pela Rosangela.' },
  { palavra: 'Tempo', frase: 'Até duas horas de panela, em lotes pequenos.' },
  { palavra: 'Carinho', frase: 'Sabor, dedicação e muita técnica em cada pote.' },
];

const classeDoTempo = [s.t1, s.t2, s.t3];

/**
 * A cena do pote. A seção é alta e o palco fica preso na tela: a rolagem
 * (lida por LeitorRolagem) vira a variável --p, e o CSS faz o resto.
 */
export async function Abertura() {
  const produtos = await listarProdutos();
  const miniaturas = Object.fromEntries(
    SABORES_DA_CENA.map(({ slug }) => [slug, produtos.find((p) => p.slug === slug)?.foto?.miniatura ?? null]),
  );
  const fotos = Object.fromEntries(
    SABORES_DA_CENA.map(({ slug }) => [slug, produtos.find((p) => p.slug === slug)?.foto ?? null]),
  );
  return (
    <section className={s.abertura} data-progresso="travessia" aria-labelledby="titulo-abertura">
      <div className={s.palco}>
        <IngredientesDaAbertura />
        <div className={s.texto}>
          <h1 id="titulo-abertura" className={s.titulo}>
            <span className={`${s.palavra} ${s.t1}`}>Fruta,</span>{' '}
            <span className={`${s.palavra} ${s.t2}`}>tempo</span> e{' '}
            <span className={`${s.palavra} ${s.t3}`}>carinho.</span>
          </h1>
          <div className={s.legendas}>
            <p className={`lead ${s.subtitulo}`}>Geleias artesanais e antepastos, feitos em pequenos lotes.</p>
            <ol className={s.tempos}>
              {tempos.map((tempo, i) => (
                <li key={tempo.palavra} className={`${s.tempo} ${classeDoTempo[i]}`}>
                  <strong>{tempo.palavra}.</strong> {tempo.frase}
                </li>
              ))}
            </ol>
          </div>
          {/* Só no celular e no tablet, onde o catálogo fica escondido no menu. */}
          <Link className={s.atalho} href="/catalogo">
            Ir direto ao catálogo
          </Link>
        </div>

        <div className={s.area}>
          {/*
           * O nome do sabor, enorme, no vão entre o subtítulo e a tampa do pote,
           * como na referência. Só o do sabor escolhido aparece. Os leitores de tela já
           * ouvem o sabor pelo aviso das setas.
           */}
          <div className={s.fundo} aria-hidden="true">
            {SABORES_DA_CENA.map((sabor) => (
              <span
                key={sabor.slug}
                className={s.nomeAoFundo}
                data-variante={sabor.slug}
                style={{ '--cor-do-nome': sabor.corDoNome, '--letras': sabor.nome.length } as CSSProperties}
              >
                {sabor.nome}
              </span>
            ))}
          </div>
          <div className={s.cena}>
            <div aria-hidden="true">
              <PoteDaCena fotos={fotos} />
            </div>
            <h2 className={s.destaques}>Nossos destaques</h2>
            <SetasDoCarrossel miniaturas={miniaturas} />
          </div>
        </div>

        <p className={s.dica} aria-hidden="true">
          Role para abrir
        </p>
      </div>
    </section>
  );
}
