// Envio de e-mail pela caixa do domínio na Hostinger (SMTP), com o nodemailer.
// Só roda no servidor: a senha da caixa nunca vai para o navegador.
// Variáveis em .env.example; guia em specs/loja.md, seção 9.

import nodemailer, { type Transporter } from 'nodemailer';

const TEMPO_MAXIMO_MS = 10000;
const NOME_DE_QUEM_ENVIA = "Cozinha D'aquele pé";

export type Mensagem = { para: string; assunto: string; texto: string; html: string; responderPara?: string };

/** Liga quando existem o endereço e a senha da caixa no ambiente. */
export const emailLigado = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASSWORD);

let transporte: Transporter | null = null;

function criarTransporte(): Transporter {
  if (transporte) return transporte;
  const host = process.env.SMTP_HOST || 'smtp.hostinger.com';
  const porta = Number(process.env.SMTP_PORT || 465);
  // Fora do computador local, a conexão é sempre cifrada.
  const local = host === 'localhost' || host === '127.0.0.1';
  transporte = nodemailer.createTransport({
    host,
    port: porta,
    secure: porta === 465,
    requireTLS: porta !== 465 && !local,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    connectionTimeout: TEMPO_MAXIMO_MS,
    greetingTimeout: TEMPO_MAXIMO_MS,
    socketTimeout: TEMPO_MAXIMO_MS,
  });
  return transporte;
}

/** Envia uma mensagem. Falha (senha errada, servidor fora do ar) vira exceção. */
export async function enviarEmail({ para, assunto, texto, html, responderPara }: Mensagem): Promise<void> {
  if (!emailLigado()) throw new Error('E-mail não configurado.');
  await criarTransporte().sendMail({
    from: { name: NOME_DE_QUEM_ENVIA, address: process.env.SMTP_USER! },
    // Como objeto, o endereço é um só: um texto com vírgulas não vira vários destinatários.
    to: { name: '', address: para },
    replyTo: responderPara ? { name: '', address: responderPara } : undefined,
    subject: assunto,
    text: texto,
    html,
  });
}
