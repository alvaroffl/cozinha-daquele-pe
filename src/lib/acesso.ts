// A entrada da Rosangela: um código de 6 números no e-mail dela, sem senha. Só
// roda no servidor. Nada vai para o banco: o desafio e a sessão ficam em cookies
// assinados, e a contagem de tentativas na memória do servidor.

import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

export const COOKIE_DO_DESAFIO = 'acesso_desafio';
export const COOKIE_DA_SESSAO = 'acesso_sessao';
export const VALIDADE_DO_CODIGO_MS = 10 * 60 * 1000;
export const VALIDADE_DA_SESSAO_MS = 30 * 24 * 60 * 60 * 1000;
const TENTATIVAS_POR_CODIGO = 5;

/** Tentativas de cada desafio; Infinity depois de usado. */
const tentativas = new Map<string, number>();

function assinar(texto: string): string {
  const segredo = process.env.SUPABASE_SECRET_KEY;
  if (!segredo) throw new Error('Acesso não configurado.');
  return createHmac('sha256', segredo).update(`acesso:${texto}`).digest('base64url');
}

function iguais(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Um código novo e o desafio que fica no cookie. O código não pode ser lido do cookie. */
export function novoDesafio(agora = Date.now()): { codigo: string; desafio: string } {
  const codigo = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const id = randomBytes(12).toString('base64url');
  const vence = agora + VALIDADE_DO_CODIGO_MS;
  return { codigo, desafio: `${id}.${vence}.${assinar(`${id}.${vence}.${codigo}`)}` };
}

/** 'vencido': passou da hora, já foi usado ou errou demais. Pede um código novo. */
export function conferirCodigo(desafio: string, codigo: string, agora = Date.now()): 'ok' | 'errado' | 'vencido' {
  const [id, vence, assinatura] = desafio.split('.');
  if (!id || !assinatura || !(Number(vence) > agora)) return 'vencido';
  const feitas = tentativas.get(id) ?? 0;
  if (feitas >= TENTATIVAS_POR_CODIGO) return 'vencido';
  if (tentativas.size > 500) tentativas.clear();
  if (!iguais(assinatura, assinar(`${id}.${vence}.${codigo.replace(/\D/g, '')}`))) {
    tentativas.set(id, feitas + 1);
    return 'errado';
  }
  tentativas.set(id, Infinity);
  return 'ok';
}

export function novaSessao(agora = Date.now()): string {
  const vence = agora + VALIDADE_DA_SESSAO_MS;
  return `${vence}.${assinar(`sessao.${vence}`)}`;
}

export function sessaoValida(valor: string | undefined, agora = Date.now()): boolean {
  const [vence, assinatura] = (valor ?? '').split('.');
  if (!assinatura || !(Number(vence) > agora) || !process.env.SUPABASE_SECRET_KEY) return false;
  return iguais(assinatura, assinar(`sessao.${vence}`));
}

/** Opções dos dois cookies: o navegador não os mostra a nenhum script. */
export const opcoesDoCookie = (duracaoMs: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: duracaoMs / 1000,
});
