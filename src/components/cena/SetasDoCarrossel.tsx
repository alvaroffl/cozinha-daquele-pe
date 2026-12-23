'use client';

import { useSyncExternalStore } from 'react';
import { AvisoDoPote } from '@/components/cena/AvisoDoPote';
import { BolinhasDeSabor } from '@/components/ui/BolinhasDeSabor';
import { SABORES_DA_CENA } from '@/dados/sabores-da-cena';
import { linkDoProduto } from '@/lib/link-produto';
import { progressoDaCena } from '@/lib/progresso-cena';
import { saborDaCena } from '@/lib/sabor-da-cena';
import s from './SetasDoCarrossel.module.css';

const ateComecar = () => progressoDaCena.ler() < 0.03;
const noServidor = () => true;

/**
 * Os controles do carrossel de geleias da abertura: o pote é um link (abre os
 * detalhes da geleia escolhida, com a compra, pelo DialogoProduto) e, embaixo
 * dele, o carrossel de sabores, com as setas, as bolinhas e a contagem. Tudo
 * some quando a pessoa começa a rolar, para não ficar por cima da cena.
 */
export function SetasDoCarrossel({ miniaturas }: { miniaturas: Record<string, string | null> }) {
  const sabor = useSyncExternalStore(saborDaCena.assinar, saborDaCena.ler, saborDaCena.lerNoServidor);
  const visiveis = useSyncExternalStore(progressoDaCena.assinar, ateComecar, noServidor);

  return (
    <div className={s.setas} data-visiveis={visiveis}>
      <a className={s.pote} href={linkDoProduto(sabor.slug)} tabIndex={visiveis ? 0 : -1}>
        {/* Sem nada visível: o pote em si é o que se clica. O nome fica para leitores de tela. */}
        <span className="somente-leitor">Ver detalhes e comprar a geleia de {sabor.nome.toLowerCase()}</span>
      </a>
      <AvisoDoPote />
      <BolinhasDeSabor
        className={s.bolinhas}
        rotulo="Escolha a geleia"
        atual={sabor.slug}
        aoEscolher={saborDaCena.escolher}
        aoAndar={saborDaCena.andar}
        visiveis={visiveis}
        itens={SABORES_DA_CENA.map((item) => ({
          slug: item.slug,
          nome: item.nome,
          miniatura: miniaturas[item.slug] ?? null,
          cor: item.cores.geleia,
        }))}
      />
      <p className="somente-leitor" aria-live="polite">
        Geleia em destaque: {sabor.nome}
      </p>
    </div>
  );
}
