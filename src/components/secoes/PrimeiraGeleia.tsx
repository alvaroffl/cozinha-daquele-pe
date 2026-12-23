import { CompraProduto } from '@/components/loja/CompraProduto';
import { IconeWhatsApp } from '@/components/marca/icones';
import { Botao } from '@/components/ui/Botao';
import { CortinaGeleia } from '@/components/ui/CortinaGeleia';
import { Mancha } from '@/components/ui/Mancha';
import { TagSabor } from '@/components/ui/TagSabor';
import { SABORES_DA_CENA } from '@/dados/sabores-da-cena';
import { listarProdutos } from '@/lib/catalogo';
import { linkDoProduto } from '@/lib/link-produto';
import { linkWhatsApp, mensagemDoProduto } from '@/lib/whatsapp';
import s from './PrimeiraGeleia.module.css';

/**
 * A geleia em destaque, pendurada como um quadro: moldura dourada,
 * passe-partout e plaquinha. Ao lado, a compra. É a geleia escolhida no
 * carrossel da abertura: a página traz uma versão para cada sabor, e o CSS
 * mostra só a do sabor escolhido (data-variante). No alto, a geleia da seção
 * anterior goteja pela borda.
 */
export async function PrimeiraGeleia() {
  const produtos = await listarProdutos();
  return (
    <section className={s.secao} data-progresso="entrada" aria-label="Geleia em destaque">
      <CortinaGeleia />
      <Mancha forma="escorrida" className={s.mancha} />

      {SABORES_DA_CENA.map(({ slug, plaquinha }) => {
        const produto = produtos.find((p) => p.slug === slug);
        const foto = produto?.foto;
        if (!produto || !foto) return null;
        return (
          <div key={slug} className={`conteudo ${s.grade}`} data-variante={slug}>
            <figure className={s.quadro}>
              <svg className={s.arame} viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true">
                <path d="M8 26L50 5L92 26" />
              </svg>
              <span className={s.prego} aria-hidden="true" />
              <div className={s.moldura}>
                <div className={s.filete}>
                  <div className={s.passe}>
                    {/*
                     * A foto principal da geleia. O navegador escolhe a versão de
                     * 600 px ou a de 1024 px pelo tamanho da tela: no celular, a menor.
                     */}
                    {/* eslint-disable-next-line @next/next/no-img-element -- as fotos já vêm otimizadas, com as duas versões */}
                    <img
                      className={s.imagem}
                      src={foto.grande.arquivo}
                      srcSet={`${foto.arquivo} ${foto.largura}w, ${foto.grande.arquivo} ${foto.grande.largura}w`}
                      sizes="(min-width: 1024px) 380px, 70vw"
                      alt={foto.alt}
                      width={foto.grande.largura}
                      height={foto.grande.altura}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </div>
            </figure>

            <div className={s.texto}>
              {/* O título fica só para leitores de tela: a plaquinha já diz qual é a geleia. */}
              <h2 className="somente-leitor">{plaquinha}</h2>
              {/* Plaquinha de galeria, logo acima do filete da compra. Repete o título, então fica fora da leitura. */}
              <p className={s.plaquinha} aria-hidden="true">
                {plaquinha}
              </p>

              <div className={s.produto}>
                <TagSabor cor={produto.corSabor}>{produto.sabor}</TagSabor>
                <h3>{produto.nome}</h3>
                <p className={s.descricao}>{produto.descricaoCurta}</p>
                <CompraProduto slug={produto.slug} nome={produto.nome} foto={foto.arquivo} tamanhos={produto.tamanhos} />
                <div className={s.botoes}>
                  <Botao variante="secundario" href="/catalogo">
                    Ver todos os sabores
                  </Botao>
                  <a className={s.linkDeTexto} href={linkDoProduto(produto.slug)}>
                    Ver detalhes<span className="somente-leitor"> de {produto.nome}</span>
                  </a>
                  <a
                    className={s.linkDeTexto}
                    href={linkWhatsApp(mensagemDoProduto(produto))}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <IconeWhatsApp />
                    Prefiro pedir pelo WhatsApp<span className="somente-leitor"> (abre em nova aba)</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
