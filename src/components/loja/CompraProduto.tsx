'use client';

import { useId, useState } from 'react';
import { useAbrirSacola } from '@/components/loja/ProvedorSacola';
import { IconeSacola, IconeWhatsApp } from '@/components/marca/icones';
import type { Tamanho } from '@/dados/catalogo-exemplo';
import { formatarReais } from '@/lib/dinheiro';
import { QUANTIDADE_MAXIMA } from '@/lib/limites';
import { adicionarASacola } from '@/lib/sacola';
import { linkWhatsApp, mensagemDeEsgotado } from '@/lib/whatsapp';
import s from './CompraProduto.module.css';

type Props = {
  slug: string;
  nome: string;
  foto: string | null;
  tamanhos: Tamanho[];
  /** Mostra os botões de menos e mais. No card, a quantidade se ajusta depois, na sacola. */
  comQuantidade?: boolean;
  /** Chamado logo depois de pôr o item na sacola, antes de ela abrir. */
  aoAdicionar?: () => void;
};

/**
 * Escolha do tamanho, quantidade (opcional) e botão "Adicionar à sacola". Com
 * um tamanho só, mostra o preço e o peso no lugar das opções.
 */
export function CompraProduto({ slug, nome, foto, tamanhos, comQuantidade = false, aoAdicionar }: Props) {
  const grupo = useId();
  const aVenda = tamanhos.filter((t) => !t.esgotado);
  const [pesoG, setPesoG] = useState((aVenda[0] ?? tamanhos[0]).pesoG);
  const [quantidade, setQuantidade] = useState(1);
  const abrirSacola = useAbrirSacola();
  const escolhido = tamanhos.find((t) => t.pesoG === pesoG) ?? tamanhos[0];
  const semEstoque = Boolean(escolhido.esgotado);

  const adicionar = () => {
    if (semEstoque) return;
    adicionarASacola(
      { slug, nome, foto, pesoG: escolhido.pesoG, precoCentavos: escolhido.precoCentavos },
      quantidade,
    );
    aoAdicionar?.();
    abrirSacola();
  };

  return (
    <div className={s.compra}>
      {tamanhos.length > 1 ? (
        <fieldset className={s.tamanhos}>
          <legend className="somente-leitor">Tamanho de {nome}</legend>
          {tamanhos.map((tamanho) => (
            <label key={tamanho.pesoG} className={s.opcao}>
              <input
                type="radio"
                name={grupo}
                checked={tamanho.pesoG === pesoG}
                disabled={tamanho.esgotado}
                onChange={() => setPesoG(tamanho.pesoG)}
              />
              <span className={s.pilula}>
                <span>{tamanho.pesoG} g</span>
                <strong>{tamanho.esgotado ? 'Esgotado' : formatarReais(tamanho.precoCentavos)}</strong>
              </span>
            </label>
          ))}
        </fieldset>
      ) : (
        <p className={s.unico}>
          <strong>{semEstoque ? 'Esgotado' : formatarReais(escolhido.precoCentavos)}</strong>
          <span>{escolhido.pesoG} g</span>
        </p>
      )}

      {comQuantidade ? (
        <div className={s.quantidade}>
          <span id={`${grupo}-quantidade`} className={s.rotuloQuantidade}>
            Quantidade
          </span>
          <button
            type="button"
            className={s.passo}
            onClick={() => setQuantidade((q) => Math.max(1, q - 1))}
            disabled={quantidade <= 1}
            aria-label="Diminuir a quantidade"
          >
            −
          </button>
          <output className={s.numero} aria-labelledby={`${grupo}-quantidade`} aria-live="polite">
            {quantidade}
          </output>
          <button
            type="button"
            className={s.passo}
            onClick={() => setQuantidade((q) => Math.min(QUANTIDADE_MAXIMA, q + 1))}
            disabled={quantidade >= QUANTIDADE_MAXIMA}
            aria-label="Aumentar a quantidade"
          >
            +
          </button>
        </div>
      ) : null}

      {semEstoque ? (
        <>
          <p className={s.aviso}>Esgotado no momento</p>
          <a
            className={s.adicionar}
            href={linkWhatsApp(mensagemDeEsgotado(nome, escolhido.pesoG))}
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconeWhatsApp />
            Avise-me pelo WhatsApp<span className="somente-leitor"> (abre em nova aba)</span>
          </a>
        </>
      ) : (
        <button type="button" className={s.adicionar} onClick={adicionar}>
          <IconeSacola />
          Adicionar à sacola
        </button>
      )}
    </div>
  );
}
