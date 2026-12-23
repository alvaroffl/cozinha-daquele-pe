'use client';

import { useAbrirSacola } from '@/components/loja/ProvedorSacola';
import { IconeSacola } from '@/components/marca/icones';
import { totalDeItens, useSacola } from '@/lib/sacola';
import s from './BotaoSacola.module.css';

/** Botão do cabeçalho: ícone, quantidade de itens e abre o painel da sacola. */
export function BotaoSacola() {
  const total = totalDeItens(useSacola());
  const abrir = useAbrirSacola();

  return (
    <button
      type="button"
      className={s.botao}
      onClick={abrir}
      aria-label={`Sacola, ${total} ${total === 1 ? 'item' : 'itens'}`}
    >
      <IconeSacola />
      <span aria-hidden="true">{total}</span>
    </button>
  );
}
