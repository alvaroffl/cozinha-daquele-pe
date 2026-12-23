'use client';

import { useState } from 'react';
import { IngredientesEmVolta } from '@/components/cena/IngredientesEmVolta';
import type { AparenciaDoPote } from '@/components/cena/pote3d/aparencia';
import { CompraProduto } from '@/components/loja/CompraProduto';
import { PoteDaVitrine } from '@/components/loja/PoteDaVitrine';
import { BolinhasDeSabor } from '@/components/ui/BolinhasDeSabor';
import { TagSabor } from '@/components/ui/TagSabor';
import { ingredientesDoPote } from '@/dados/ingredientes-do-pote';
import type { Produto } from '@/lib/catalogo';
import { linkDoProduto } from '@/lib/link-produto';
import s from './CarrosselDoGrupo.module.css';

export type ProdutoDoCarrossel = Pick<
  Produto,
  'slug' | 'nome' | 'sabor' | 'corSabor' | 'sazonal' | 'descricaoCurta' | 'tamanhos'
> & {
  foto: { arquivo: string; largura: number; altura: number; miniatura: string } | null;
  aparencia: AparenciaDoPote;
};

/**
 * Carrossel de um grupo do catálogo: o pote 3D do sabor no centro, com os
 * ingredientes em volta; embaixo, o carrossel de sabores (setas, bolinhas e
 * contagem) e, depois, o sabor, o nome, a descrição, o tamanho com o preço e
 * "Adicionar à sacola". Ao trocar, tudo troca para o sabor novo. Clicar no
 * pote (ou em "Ver detalhes") abre os detalhes completos.
 */
export function CarrosselDoGrupo({ produtos, grupo }: { produtos: ProdutoDoCarrossel[]; grupo: string }) {
  const [i, setI] = useState(0);
  const [lado, setLado] = useState<1 | -1>(1);
  const total = produtos.length;
  const produto = produtos[i];

  const andar = (passo: 1 | -1) => {
    setLado(passo);
    setI((atual) => (atual + passo + total) % total);
  };

  /** Vai direto a um sabor (bolinhas). O pote gira para o lado de onde ele está na fila. */
  const escolher = (slug: string) => {
    const para = produtos.findIndex((p) => p.slug === slug);
    if (para < 0 || para === i) return;
    setLado(para > i ? 1 : -1);
    setI(para);
  };

  return (
    <div className={s.carrossel} aria-roledescription="carrossel" aria-label={grupo}>
      <div className={s.palco}>
        <div className={s.emVolta}>
          <IngredientesEmVolta
            tipos={ingredientesDoPote(produto.slug)}
            cor={produto.aparencia.poteDentro}
            chave={produto.slug}
          />
        </div>
        <PoteDaVitrine aparencia={produto.aparencia} lado={lado} foto={produto.foto} />
        <a className={s.pote} href={linkDoProduto(produto.slug)}>
          <span className="somente-leitor">Ver detalhes de {produto.nome}</span>
        </a>
      </div>

      {total > 1 ? (
        <BolinhasDeSabor
          className={s.bolinhas}
          rotulo={`Escolha o sabor: ${grupo}`}
          atual={produto.slug}
          aoEscolher={escolher}
          aoAndar={andar}
          itens={produtos.map((p) => ({
            slug: p.slug,
            nome: p.sabor,
            miniatura: p.foto?.miniatura ?? null,
            cor: p.aparencia.pote,
          }))}
        />
      ) : null}

      {/* Para leitores de tela: o sabor que entrou, a cada troca. */}
      <p className="somente-leitor" aria-live="polite">
        Sabor em destaque: {produto.sabor}
      </p>

      {/* A chave troca a compra junto com o sabor, para o tamanho escolhido não passar de um para outro. */}
      <div key={produto.slug} className={total > 1 ? s.info : `${s.info} ${s.sozinho}`}>
        <TagSabor cor={produto.corSabor} sazonal={produto.sazonal}>
          {produto.sabor}
        </TagSabor>
        <h3 className={s.nome}>{produto.nome}</h3>
        <p className={s.descricao}>{produto.descricaoCurta}</p>
        <CompraProduto slug={produto.slug} nome={produto.nome} foto={produto.foto?.arquivo ?? null} tamanhos={produto.tamanhos} />
        <a className={s.detalhes} href={linkDoProduto(produto.slug)}>
          Ver detalhes<span className="somente-leitor"> de {produto.nome}</span>
        </a>
      </div>
    </div>
  );
}
