import { useSyncExternalStore } from 'react';
import { QUANTIDADE_MAXIMA } from '@/lib/limites';

/**
 * A sacola fica guardada no navegador do cliente (localStorage) e sobrevive a
 * recarregar a página. Os preços guardados aqui servem só para mostrar: na
 * hora de fechar o pedido, o servidor busca tudo de novo (specs/loja.md).
 */

export type ItemSacola = {
  slug: string;
  nome: string;
  pesoG: number;
  precoCentavos: number;
  /** Caminho da foto, ou null para os sabores ainda sem foto. */
  foto: string | null;
  quantidade: number;
};

type Chave = Pick<ItemSacola, 'slug' | 'pesoG'>;

const CHAVE = 'daquele-pe:sacola:v1';
const VAZIA: ItemSacola[] = [];

let itens: ItemSacola[] = VAZIA;
let lida = false;
const ouvintes = new Set<() => void>();

function ehItem(valor: unknown): valor is ItemSacola {
  if (typeof valor !== 'object' || valor === null) return false;
  const v = valor as Record<string, unknown>;
  return (
    typeof v.slug === 'string' &&
    typeof v.nome === 'string' &&
    typeof v.pesoG === 'number' &&
    typeof v.precoCentavos === 'number' &&
    (typeof v.foto === 'string' || v.foto === null) &&
    typeof v.quantidade === 'number' &&
    v.quantidade >= 1
  );
}

/**
 * O mesmo pote em várias linhas (sacola mexida à mão ou gravada por duas abas
 * ao mesmo tempo) vira uma linha só, com o limite por pote. Sem isso a sacola
 * mostrava mais potes do que o servidor aceita, e o pedido não fechava.
 */
function juntarRepetidos(lista: ItemSacola[]): ItemSacola[] {
  const juntos: ItemSacola[] = [];
  for (const item of lista) {
    const existente = juntos.find((j) => mesmo(j, item));
    if (existente) existente.quantidade = limitar(existente.quantidade + item.quantidade);
    else juntos.push({ ...item, quantidade: limitar(item.quantidade) });
  }
  return juntos;
}

function ler(): ItemSacola[] {
  if (!lida) {
    lida = true;
    try {
      const bruto = localStorage.getItem(CHAVE);
      const lista: unknown = bruto ? JSON.parse(bruto) : [];
      itens = Array.isArray(lista) ? juntarRepetidos(lista.filter(ehItem)) : VAZIA;
    } catch {
      // Navegador sem armazenamento: a sacola vale só enquanto a página está aberta.
    }
  }
  return itens;
}

function gravar(novos: ItemSacola[]) {
  itens = novos;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(novos));
  } catch {
    // Idem.
  }
  ouvintes.forEach((avisar) => avisar());
}

function assinar(avisar: () => void) {
  ouvintes.add(avisar);
  // Mantém a sacola igual em todas as abas abertas.
  const outraAba = (evento: StorageEvent) => {
    if (evento.key !== CHAVE) return;
    lida = false;
    avisar();
  };
  addEventListener('storage', outraAba);
  return () => {
    ouvintes.delete(avisar);
    removeEventListener('storage', outraAba);
  };
}

const mesmo = (a: Chave, b: Chave) => a.slug === b.slug && a.pesoG === b.pesoG;
const limitar = (quantidade: number) => Math.min(QUANTIDADE_MAXIMA, Math.max(1, Math.round(quantidade)));

export function adicionarASacola(item: Omit<ItemSacola, 'quantidade'>, quantidade = 1) {
  const atual = ler();
  const existente = atual.find((i) => mesmo(i, item));
  gravar(
    existente
      ? atual.map((i) => (i === existente ? { ...item, quantidade: limitar(i.quantidade + quantidade) } : i))
      : [...atual, { ...item, quantidade: limitar(quantidade) }],
  );
}

export function mudarQuantidade(item: Chave, quantidade: number) {
  gravar(ler().map((i) => (mesmo(i, item) ? { ...i, quantidade: limitar(quantidade) } : i)));
}

/** O que o catálogo atual diz de cada pote à venda. */
export type PoteDoCatalogo = Pick<ItemSacola, 'slug' | 'pesoG' | 'nome' | 'precoCentavos' | 'foto'>;

/**
 * Acerta a sacola com o catálogo: atualiza nome, preço e foto, e tira o que saiu
 * do catálogo. Pote esgotado continua na sacola: o aviso vem ao fechar o pedido.
 */
export function conferirSacola(potes: PoteDoCatalogo[]) {
  const atual = ler();
  const novos = atual.flatMap((item) => {
    const pote = potes.find((p) => mesmo(p, item));
    return pote ? [{ ...pote, quantidade: limitar(item.quantidade) }] : [];
  });
  const iguais =
    novos.length === atual.length &&
    novos.every((novo, i) =>
      (['nome', 'precoCentavos', 'foto', 'quantidade'] as const).every((campo) => novo[campo] === atual[i][campo]),
    );
  if (!iguais) gravar(novos);
}

export function removerDaSacola(item: Chave) {
  gravar(ler().filter((i) => !mesmo(i, item)));
}

export function esvaziarSacola() {
  gravar(VAZIA);
}

/** No servidor e na primeira pintura a sacola aparece vazia, e o navegador a preenche em seguida. */
export function useSacola(): ItemSacola[] {
  return useSyncExternalStore(assinar, ler, () => VAZIA);
}

const sim = () => true;
const nao = () => false;

/** Falso no servidor e na primeira pintura, verdadeiro quando a sacola do navegador já foi lida. */
export function useSacolaLida(): boolean {
  return useSyncExternalStore(assinar, sim, nao);
}

export const totalDeItens = (lista: ItemSacola[]) => lista.reduce((soma, i) => soma + i.quantidade, 0);

export const subtotalCentavos = (lista: ItemSacola[]) =>
  lista.reduce((soma, i) => soma + i.precoCentavos * i.quantidade, 0);
