import Image from 'next/image';
import { Frutinha } from '@/components/cena/Frutinha';
import { VideoNaTela } from '@/components/ui/VideoNaTela';
import { SABORES_DA_CENA } from '@/dados/sabores-da-cena';
import s from './NossaHistoria.module.css';

// Lugar, tamanho e ritmo de cada frutinha. Os sabores usam as mesmas posições.
const posicoes = [s.fruta1, s.fruta2, s.fruta3, s.fruta4, s.fruta5, s.fruta6, s.fruta7];

/**
 * "Dentro do pote": a primeira coisa que a pessoa encontra depois que o pote
 * abre. O fio de geleia cai na superfície do alto da seção, e a história
 * aparece sobre o fundo de geleia.
 * Texto em specs/conteudo.md, seção 7, marcado como [validar] até a Rosangela aprovar.
 */
export function NossaHistoria() {
  return (
    <section id="historia" className={s.secao} data-progresso="entrada" aria-labelledby="titulo-historia">
      {/* Superfície da geleia, com os respingos de onde o fio cai. */}
      <div className={s.superficie} aria-hidden="true">
        <svg viewBox="0 0 1200 100" preserveAspectRatio="none">
          <path d="M0 62C120 30 250 84 400 52C520 26 600 70 720 48C860 22 1010 78 1200 40V101H0Z" />
        </svg>
        <span className={s.respingo} />
        <span className={s.respingo} />
        <span className={s.respingo} />
        <span className={s.respingo} />
        <span className={s.respingo} />
      </div>

      {/* Frutas do sabor escolhido no carrossel, em tom mais fundo, boiando devagar conforme a página rola. */}
      <div className={s.fundo} data-progresso="passagem" aria-hidden="true">
        {SABORES_DA_CENA.map((sabor) =>
          sabor.frutinhas.map((tipo, i) => (
            <Frutinha key={`${sabor.slug}-${i}`} tipo={tipo} className={posicoes[i]} data-variante={sabor.slug} />
          )),
        )}
      </div>

      <div className={`conteudo ${s.grade}`}>
        <div className={s.moldura}>
          {/* A panela do sabor escolhido: vídeo ou foto da Rosangela fazendo a geleia. */}
          {SABORES_DA_CENA.map(({ slug, historia }) =>
            historia.tipo === 'video' ? (
              <div key={slug} className={s.midia} data-variante={slug}>
                <VideoNaTela
                  className={s.foto}
                  src={historia.src}
                  capa={historia.capa}
                  largura={historia.largura}
                  altura={historia.altura}
                  descricao={historia.descricao}
                />
              </div>
            ) : (
              <div key={slug} className={s.midia} data-variante={slug}>
                <Image
                  className={s.foto}
                  src={historia.src}
                  alt={historia.alt}
                  width={historia.largura}
                  height={historia.altura}
                  sizes="(min-width: 1024px) 420px, 80vw"
                />
              </div>
            ),
          )}
        </div>

        <div className={s.texto}>
          <p className={`rotulo ${s.rotulo}`}>O que tem dentro do pote</p>
          <h2 id="titulo-historia">Uma história que começou debaixo do pé de manga</h2>
          <p className="lead">Dentro de cada pote tem fruta, tempo de panela e a história da Rosangela.</p>
          <p>
            Ela sempre morou na roça, num pomar cheio de árvores frutíferas. Debaixo de um pé de manga, a família
            parava para descansar na sombra. Daí vem o nome: D&rsquo;aquele pé.
          </p>
          <p>
            A primeira lembrança de cozinha é da mãe preparando as refeições da casa. As geleias vieram depois,
            em 2020, e com elas os cursos e os grupos de troca de ideias, que ela nunca mais largou.
          </p>
          <p>
            Hoje, à tarde e à noite, a casa inteira tem cheiro de fruta. &ldquo;Ao abrir a porta, já se sente o
            perfume das frutas&rdquo;, ela conta. &ldquo;Trabalhar com alimentação me tira todo o cansaço do
            dia.&rdquo;
          </p>
          <p className={s.assinatura}>Rosangela</p>
        </div>
      </div>
    </section>
  );
}
