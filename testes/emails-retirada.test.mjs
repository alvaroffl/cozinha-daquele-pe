// Compra com retirada, de ponta a ponta no servidor: o pagamento aprovado sai
// do registro no banco (simulado) até os e-mails, entregues pelo nodemailer de
// verdade a um servidor de e-mail falso, aqui mesmo no computador.

import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { test } from 'node:test';

/** Servidor SMTP mínimo: aceita tudo e guarda cada mensagem recebida. */
function servidorDeEmail() {
  const recebidos = [];
  const servidor = createServer((conexao) => {
    let lendoMensagem = false;
    let mensagem = '';
    let para = '';
    let resto = '';
    conexao.write('220 teste\r\n');
    conexao.on('data', (pedaco) => {
      resto += pedaco.toString('utf8');
      let fim;
      while (!lendoMensagem && (fim = resto.indexOf('\r\n')) >= 0) {
        const linha = resto.slice(0, fim);
        resto = resto.slice(fim + 2);
        const comando = linha.slice(0, 4).toUpperCase();
        if (comando === 'EHLO') conexao.write('250-teste\r\n250-AUTH PLAIN LOGIN\r\n250 OK\r\n');
        else if (comando === 'HELO') conexao.write('250 OK\r\n');
        else if (comando === 'AUTH') conexao.write('235 OK\r\n');
        else if (comando === 'RCPT') {
          para = linha.match(/<(.*)>/)?.[1] ?? '';
          conexao.write('250 OK\r\n');
        } else if (comando === 'DATA') {
          lendoMensagem = true;
          conexao.write('354 Continue\r\n');
        } else if (comando === 'QUIT') conexao.end('221 Tchau\r\n');
        else conexao.write('250 OK\r\n');
      }
      if (lendoMensagem) {
        mensagem += resto;
        resto = '';
        const fimDaMensagem = mensagem.indexOf('\r\n.\r\n');
        if (fimDaMensagem >= 0) {
          recebidos.push({ para, conteudo: mensagem.slice(0, fimDaMensagem) });
          resto = mensagem.slice(fimDaMensagem + 5);
          mensagem = '';
          lendoMensagem = false;
          conexao.write('250 OK\r\n');
        }
      }
    });
  });
  return new Promise((resolver) => servidor.listen(0, '127.0.0.1', () => resolver({ servidor, recebidos })));
}

/** Texto da mensagem sem a codificação quoted-printable do nodemailer. */
const legivel = (conteudo) =>
  Buffer.from(
    conteudo.replace(/=\r\n/g, '').replace(/=([0-9A-F]{2})/g, (_, h) => `%${h}`),
    'latin1',
  )
    .toString('latin1')
    .replace(/(%[0-9A-F]{2})+/g, (s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    });

test('compra com retirada: a cliente e a Rosangela recebem o e-mail', async (t) => {
  const { servidor, recebidos } = await servidorDeEmail();
  t.after(() => servidor.close());

  Object.assign(process.env, {
    SUPABASE_URL: 'http://banco.teste',
    SUPABASE_SECRET_KEY: 'chave-de-teste',
    SMTP_HOST: '127.0.0.1',
    SMTP_PORT: String(servidor.address().port),
    SMTP_USER: 'cozinha@example.com',
    SMTP_PASSWORD: 'senha-de-teste',
    EMAIL_VENDEDORA: 'rosangela@example.com',
    NEXT_PUBLIC_SITE_URL: 'https://daquelepe.com',
  });

  const pedido = {
    codigo: 'RETIR234',
    cliente_nome: 'Maria da Silva',
    cliente_email: 'maria@example.com',
    cliente_celular: '24999998888',
    cliente_cpf: '52998224725',
    endereco: { cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '', uf: '' },
    entrega_tipo: 'retirada',
    entrega_servico: 'Retirar com a Rosangela',
    entrega_prazo_dias: null,
    subtotal_centavos: 2000,
    frete_centavos: 0,
    total_centavos: 2000,
    rastreio: null,
    itens_pedido: [{ nome_produto: 'Geleia Artesanal de Laranja', peso_g: 150, quantidade: 1, preco_unitario_centavos: 2000 }],
  };

  // Banco de mentira: o pagamento é registrado e cada e-mail é marcado uma vez.
  const marcados = new Set();
  const original = globalThis.fetch;
  t.after(() => (globalThis.fetch = original));
  globalThis.fetch = async (url, opcoes = {}) => {
    const endereco = decodeURIComponent(String(url));
    const json = (corpo) => new Response(JSON.stringify(corpo), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (endereco.includes('/rpc/registrar_pagamento')) return json('pago');
    if (opcoes.method === 'PATCH') {
      const coluna = Object.keys(JSON.parse(opcoes.body ?? '{}'))[0];
      if (endereco.includes('=is.null') && !marcados.has(coluna)) {
        marcados.add(coluna);
        return json([pedido]);
      }
      return json([]);
    }
    return json([]);
  };

  const { processarPagamento } = await import('@/lib/pagamentos');
  await processarPagamento({ id: 1, external_reference: 'RETIR234', status: 'approved', transaction_amount: 20 });

  assert.equal(recebidos.length, 2, 'saem dois e-mails: um para a Rosangela, um para a cliente');
  const daRosangela = recebidos.find((r) => r.para === 'rosangela@example.com');
  const daCliente = recebidos.find((r) => r.para === 'maria@example.com');
  assert.ok(daRosangela, 'a Rosangela recebe o pedido novo');
  assert.ok(daCliente, 'a cliente recebe a confirmação');

  const textoDaRosangela = legivel(daRosangela.conteudo);
  assert.match(textoDaRosangela, /Retirar com a Rosangela, sem frete/);
  assert.match(textoDaRosangela, /combinar o local e o hor/);
  assert.match(textoDaRosangela, /retirar com voc/);
  assert.match(textoDaRosangela, /\(24\) 99999-8888/);
  assert.match(textoDaRosangela, /Entreguei o pedido/);

  const textoDaCliente = legivel(daCliente.conteudo);
  assert.match(textoDaCliente, /RETIR234/);
  assert.match(textoDaCliente, /Retirada em Tr/);
  assert.match(textoDaCliente, /combinar a retirada/);
  assert.doesNotMatch(textoDaCliente, /Entreguei o pedido|\/entrega\//, 'o link da Rosangela não vai para a cliente');
});
