'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { CompraProduto } from '@/components/loja/CompraProduto';
import { IconeFechar, IconePote, IconeWhatsApp } from '@/components/marca/icones';
import { TagSabor } from '@/components/ui/TagSabor';
import type { Produto } from '@/dados/catalogo-exemplo';
import { PREFIXO_DO_PRODUTO } from '@/lib/link-produto';
import { linkWhatsApp, mensagemDoProduto } from '@/lib/whatsapp';
import s from './DialogoProduto.module.css';

// Qual produto está aberto vem do endereço (#produto-slug).

const AO_FECHAR = 'produto:fechar';

/** O diálogo foi aberto por um link desta página (e não por um endereço recebido de fora). */
let abriuAqui = false;

function assinar(avisar: () => void) {
  const mudou = (evento: HashChangeEvent) => {
    const antes = new URL(evento.oldURL).hash;
    const depois = new URL(evento.newURL).hash;
    if (depois.startsWith(PREFIXO_DO_PRODUTO) && !antes.startsWith(PREFIXO_DO_PRODUTO)) abriuAqui = true;
    avisar();
  };
  addEventListener('hashchange', mudou);
  addEventListener('popstate', avisar);
  addEventListener(AO_FECHAR, avisar);
  return () => {
    removeEventListener('hashchange', mudou);
    removeEventListener('popstate', avisar);
    removeEventListener(AO_FECHAR, avisar);
  };
}

const lerSlug = () =>
  location.hash.startsWith(PREFIXO_DO_PRODUTO) ? location.hash.slice(PREFIXO_DO_PRODUTO.length) : '';

const semSlug = () => '';

/**
 * Tira o produto do endereço. Se foi aberto aqui, volta um passo no histórico,
 * para o botão "voltar" não precisar de um toque a mais depois. Se a pessoa
 * chegou direto pelo link do produto, só troca o endereço.
 */
function fecharProduto() {
  if (!location.hash.startsWith(PREFIXO_DO_PRODUTO)) return;
  if (abriuAqui) {
    abriuAqui = false;
    history.back();
    return;
  }
  history.replaceState(null, '', location.pathname + location.search);
  dispatchEvent(new Event(AO_FECHAR));
}

function Detalhes({ produto }: { produto: Produto }) {
  const [indice, setIndice] = useState(0);
  const foto = produto.galeria[indice];

  return (
    <div className={s.caixa}>
      <button type="button" className={s.fechar} onClick={fecharProduto} aria-label="Fechar os detalhes">
        <IconeFechar />
      </button>

      <div className={s.galeria}>
        {foto ? (
          <Image
            className={s.foto}
            src={foto.grande.arquivo}
            alt={foto.alt}
            width={foto.grande.largura}
            height={foto.grande.altura}
            sizes="(min-width: 600px) 440px, 100vw"
          />
        ) : (
          <div className={`${s.foto} ${s.semFoto}`}>
            <IconePote />
            Foto em breve
          </div>
        )}

        {produto.galeria.length > 1 ? (
          <ul className={s.miniaturas}>
            {produto.galeria.map((miniatura, i) => (
              <li key={miniatura.arquivo}>
                <button
                  type="button"
                  className={s.miniatura}
                  onClick={() => setIndice(i)}
                  aria-label={`Foto ${i + 1} de ${produto.galeria.length}`}
                  aria-current={i === indice ? 'true' : undefined}
                >
                  <Image src={miniatura.arquivo} alt="" width={64} height={64} sizes="64px" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className={s.info}>
        <TagSabor cor={produto.corSabor} sazonal={produto.sazonal}>{produto.sabor}</TagSabor>
        <h2 id="titulo-produto" className={s.nome}>
          {produto.nome}
        </h2>

        <CompraProduto
          slug={produto.slug}
          nome={produto.nome}
          foto={produto.foto?.arquivo ?? null}
          tamanhos={produto.tamanhos}
          comQuantidade
          aoAdicionar={fecharProduto}
        />
        <a
          className={s.whatsapp}
          href={linkWhatsApp(mensagemDoProduto(produto))}
          target="_blank"
          rel="noopener noreferrer"
        >
          <IconeWhatsApp />
          Prefiro pedir pelo WhatsApp<span className="somente-leitor"> (abre em nova aba)</span>
        </a>

        <p className={s.descricao}>{produto.descricaoCurta}</p>

        {/* Só entra o que a Rosangela confirmou: sem dado, o bloco não aparece. */}
        {produto.harmonizacoes.length > 0 ? (
          <div className={s.bloco}>
            <h3 className="rotulo">Vai bem com</h3>
            <ul className={s.lista}>
              {produto.harmonizacoes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {produto.ingredientes ? (
          <div className={s.bloco}>
            <h3 className="rotulo">Ingredientes</h3>
            <p>{produto.ingredientes}</p>
          </div>
        ) : null}

        <div className={s.bloco}>
          <h3 className="rotulo">Validade e conservação</h3>
          <p>
            {produto.validade} {produto.conservacao}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Diálogo de detalhes do produto. Usa <dialog>: o navegador prende o foco
 * dentro, fecha com Esc e devolve o foco ao link que abriu.
 */
export function DialogoProduto({ produtos }: { produtos: Produto[] }) {
  const slug = useSyncExternalStore(assinar, lerSlug, semSlug);
  const produto = produtos.find((p) => p.slug === slug) ?? null;
  const dialogo = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialogo.current;
    if (!el) return;
    if (produto && !el.open) el.showModal();
    if (!produto && el.open) el.close();
  }, [produto]);

  return (
    <dialog
      ref={dialogo}
      className={s.dialogo}
      aria-labelledby={produto ? 'titulo-produto' : undefined}
      onClose={fecharProduto}
      // Clique fora da caixa (no fundo escuro) fecha.
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) fecharProduto();
      }}
    >
      {produto ? <Detalhes key={produto.slug} produto={produto} /> : null}
    </dialog>
  );
}
