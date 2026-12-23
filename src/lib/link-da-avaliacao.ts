// O link que vai no e-mail da Rosangela para publicar uma avaliação, sem senha.
// Funciona como o da entrega (link-da-entrega.ts): a chave é uma assinatura do
// número da avaliação, que só o servidor consegue montar.

import { createHmac, timingSafeEqual } from 'node:crypto';

const NUMERO = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const assinar = (id: string, segredo: string) =>
  createHmac('sha256', segredo).update(`avaliacao:${id}`).digest('base64url');

/** Confere também o formato do número, que entra nas consultas ao banco. */
export function chaveDaAvaliacaoValida(id: string, chave: string): boolean {
  const segredo = process.env.SUPABASE_SECRET_KEY;
  if (!segredo || !NUMERO.test(id)) return false;
  const esperada = Buffer.from(assinar(id, segredo));
  const recebida = Buffer.from(chave);
  return recebida.length === esperada.length && timingSafeEqual(recebida, esperada);
}

export function linkDaAvaliacao(id: string, site: string): string {
  const segredo = process.env.SUPABASE_SECRET_KEY;
  return segredo ? `${site}/avaliacao/${id}?chave=${assinar(id, segredo)}` : '';
}
