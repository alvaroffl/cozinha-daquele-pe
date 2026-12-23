// O link que vai no e-mail da Rosangela para marcar o despacho e a entrega, sem
// senha. A chave é uma assinatura do código do pedido: quem comprou conhece o
// código, mas não consegue montar a chave. Sai da chave secreta do banco, que já
// existe só no servidor; se ela for trocada, os links antigos deixam de valer.

import { createHmac, timingSafeEqual } from 'node:crypto';

const assinar = (codigo: string, segredo: string) =>
  createHmac('sha256', segredo).update(`entrega:${codigo}`).digest('base64url');

export function chaveValida(codigo: string, chave: string): boolean {
  const segredo = process.env.SUPABASE_SECRET_KEY;
  if (!segredo) return false;
  const esperada = Buffer.from(assinar(codigo, segredo));
  const recebida = Buffer.from(chave);
  return recebida.length === esperada.length && timingSafeEqual(recebida, esperada);
}

/** Vazio quando não há chave secreta: o e-mail sai sem o botão. */
export function linkDaEntrega(codigo: string, site: string): string {
  const segredo = process.env.SUPABASE_SECRET_KEY;
  return segredo ? `${site}/entrega/${codigo}?chave=${assinar(codigo, segredo)}` : '';
}
