'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { IconeFechar, IconePote, IconeWhatsApp } from '@/components/marca/icones';
import { formatarReais } from '@/lib/dinheiro';
import { QUANTIDADE_MAXIMA } from '@/lib/limites';
import { mudarQuantidade, removerDaSacola, subtotalCentavos, useSacola } from '@/lib/sacola';
import { linkWhatsApp, mensagemDaSacola } from '@/lib/whatsapp';
import s from './Sacola.module.css';

type Props = {
  aberta: boolean;
  aoFechar: () => void;
};

/**
 * Painel lateral da sacola. Usa <dialog>: o navegador prende o foco dentro,
 * fecha com Esc e devolve o foco a quem abriu.
 */
export function Sacola({ aberta, aoFechar }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const itens = useSacola();

  useEffect(() => {
    const el = dialogo.current;
    if (!el) return;
    if (aberta && !el.open) el.showModal();
    if (!aberta && el.open) el.close();
  }, [aberta]);

  return (
    <dialog
      ref={dialogo}
      className={s.sacola}
      aria-labelledby="titulo-sacola"
      onClose={aoFechar}
      // Clique fora do painel (no fundo escuro) fecha.
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) aoFechar();
      }}
    >
      <div className={s.painel}>
        <header className={s.topo}>
          <h2 id="titulo-sacola" className={s.titulo}>
            Sua sacola
          </h2>
          <button type="button" className={s.fechar} onClick={aoFechar} aria-label="Fechar a sacola">
            <IconeFechar />
          </button>
        </header>

        {itens.length === 0 ? (
          <div className={s.vazia}>
            <p>Seu pote está esperando por você.</p>
            <Link className={s.principal} href="/catalogo" onClick={aoFechar}>
              Ver as geleias
            </Link>
          </div>
        ) : (
          <>
            <ul className={s.itens}>
              {itens.map((item) => (
                <li key={`${item.slug}-${item.pesoG}`} className={s.item}>
                  {item.foto ? (
                    <Image className={s.foto} src={item.foto} alt="" width={72} height={72} sizes="72px" />
                  ) : (
                    <span className={`${s.foto} ${s.semFoto}`} aria-hidden="true">
                      <IconePote />
                    </span>
                  )}
                  <div className={s.dados}>
                    <p className={s.nome}>{item.nome}</p>
                    <p className={s.tamanho}>{item.pesoG} g</p>
                    <div className={s.quantidade}>
                      {item.quantidade > 1 ? (
                        <button
                          type="button"
                          className={s.passo}
                          onClick={() => mudarQuantidade(item, item.quantidade - 1)}
                          aria-label={`Diminuir a quantidade de ${item.nome}, ${item.pesoG} g`}
                        >
                          −
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={s.remover}
                          onClick={() => removerDaSacola(item)}
                          aria-label={`Remover ${item.nome}, ${item.pesoG} g, da sacola`}
                        >
                          Remover
                        </button>
                      )}
                      <span className={s.numero}>
                        <span className="somente-leitor">Quantidade: </span>
                        {item.quantidade}
                      </span>
                      <button
                        type="button"
                        className={s.passo}
                        onClick={() => mudarQuantidade(item, item.quantidade + 1)}
                        disabled={item.quantidade >= QUANTIDADE_MAXIMA}
                        aria-label={`Aumentar a quantidade de ${item.nome}, ${item.pesoG} g`}
                      >
                        +
                      </button>
                    </div>
                    {/* Sem isto, quem soma mais potes vê o número parar e não entende por quê. */}
                    {item.quantidade >= QUANTIDADE_MAXIMA ? (
                      <p className={s.limite} role="status">
                        Até {QUANTIDADE_MAXIMA} potes deste tamanho por pedido. Para mais, fale com a Rosangela no WhatsApp.
                      </p>
                    ) : null}
                  </div>
                  <p className={s.preco}>{formatarReais(item.precoCentavos * item.quantidade)}</p>
                </li>
              ))}
            </ul>

            <footer className={s.base}>
              <p className={s.subtotal}>
                <span>Subtotal</span>
                <strong aria-live="polite">{formatarReais(subtotalCentavos(itens))}</strong>
              </p>
              <p className={s.nota}>Frete calculado na próxima etapa.</p>
              {/*
               * Link comum, para a página carregar por inteiro: só ela libera os
               * endereços do Mercado Pago na política de segurança (next.config.mjs).
               */}
              <a className={s.principal} href="/finalizar" onClick={aoFechar}>
                Finalizar compra
              </a>
              <a
                className={s.whatsapp}
                href={linkWhatsApp(mensagemDaSacola(itens))}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconeWhatsApp />
                Prefiro finalizar pelo WhatsApp
                <span className="somente-leitor"> (abre em nova aba)</span>
              </a>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
