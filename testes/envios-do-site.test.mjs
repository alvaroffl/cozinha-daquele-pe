// Avaliação, pedido e pagamento vão para endereços fixos e só aceitam o próprio
// site. Sem banco: nada é gravado nem cobrado.

import assert from 'node:assert/strict';
import { test } from 'node:test';

delete process.env.SUPABASE_URL;
delete process.env.MP_ACCESS_TOKEN;
const { POST } = await import('@/app/api/avaliacoes/route');

const dados = { nome: 'Ana Lima', telefone: '24999998888', estrelas: 5, frases: [], comentario: '', tempoMs: 5000 };

const enviar = (cabecalhos, corpo = dados) => {
  const envio = new FormData();
  envio.set('dados', JSON.stringify(corpo));
  return POST(new Request('https://daquelepe.com/api/avaliacoes', { method: 'POST', headers: cabecalhos, body: envio }));
};
const doSite = { origin: 'https://daquelepe.com', host: 'daquelepe.com' };

test('recusa outro site e envio sem origem', async () => {
  assert.equal((await enviar({ ...doSite, origin: 'https://golpe.com' })).status, 403);
  assert.equal((await enviar({ host: 'daquelepe.com' })).status, 403);
  assert.equal((await enviar({ ...doSite, origin: 'null' })).status, 403);
});

test('recusa envio grande demais', async () => {
  assert.equal((await enviar({ ...doSite, 'content-length': String(2 * 1024 * 1024) })).status, 413);
});

test('confere os campos no servidor', async () => {
  const retorno = await enviar(doSite, { ...dados, estrelas: 9 });
  assert.equal(retorno.status, 200);
  assert.ok((await retorno.json()).erros.estrelas);
});

const mandar = async (nome, corpo, cabecalhos = doSite) => {
  const { POST: rota } = await import(`@/app/api/${nome}/route`);
  return rota(
    new Request(`https://daquelepe.com/api/${nome}`, { method: 'POST', headers: cabecalhos, body: corpo }),
  );
};

test('pedido e pagamento: só o próprio site, em JSON e sem exagero', async () => {
  for (const nome of ['pedido', 'pagamento']) {
    assert.equal((await mandar(nome, '{}', { ...doSite, origin: 'https://golpe.com' })).status, 403, nome);
    assert.equal((await mandar(nome, 'isto não é JSON')).status, 400, nome);
    assert.equal((await mandar(nome, JSON.stringify({ x: 'a'.repeat(70000) }))).status, 413, nome);
  }
});

test('pedido: o servidor confere os campos', async () => {
  const retorno = await mandar('pedido', JSON.stringify({ dados: {}, itens: [], aceite: true }));
  assert.equal(retorno.status, 200);
  assert.ok((await retorno.json()).erros.nome);
});

test('pagamento: código inventado não cobra', async () => {
  const retorno = await mandar('pagamento', JSON.stringify({ codigo: '../x', escolha: {} }));
  assert.equal((await retorno.json()).ok, false);
});

// Banco e Mercado Pago simulados: confere que o que a tela manda chega à cobrança.
test('pagamento: o Pix do pedido gravado sai pelo endereço novo', async () => {
  const chamadas = [];
  const original = globalThis.fetch;
  Object.assign(process.env, { SUPABASE_URL: 'http://banco.teste', SUPABASE_SECRET_KEY: 'x', MP_ACCESS_TOKEN: 'x' });
  globalThis.fetch = async (endereco, opcoes) => {
    chamadas.push([String(endereco), opcoes?.method ?? 'GET', opcoes?.body]);
    if (String(endereco).startsWith('http://banco.teste')) {
      if ((opcoes?.method ?? 'GET') !== 'GET') return new Response(null, { status: 204 });
      return Response.json([
        {
          codigo: 'ABCD2345',
          situacao: 'aguardando_pagamento',
          total_centavos: 2000,
          cliente_nome: 'Maria Teste',
          cliente_email: 'maria@exemplo.com',
          cliente_cpf: '52998224725',
          endereco: {},
          itens_pedido: [{ slug: 'x', peso_g: 150, nome_produto: 'Geleia', preco_unitario_centavos: 2000, quantidade: 1 }],
        },
      ]);
    }
    return Response.json({
      id: 'ORD1',
      status: 'action_required',
      external_reference: 'ABCD2345',
      total_amount: '20.00',
      transactions: { payments: [{ id: 'PAY1', status: 'action_required', status_detail: 'waiting_transfer', amount: '20.00' }] },
    });
  };
  try {
    const retorno = await mandar(
      'pagamento',
      JSON.stringify({ codigo: 'ABCD2345', escolha: { payment_method_id: 'pix' } }),
    );
    assert.deepEqual(await retorno.json(), { ok: true, situacao: 'pending' });
    assert.ok(chamadas.some(([e, m]) => e.includes('mercadopago.com') && m === 'POST'));
  } finally {
    globalThis.fetch = original;
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SECRET_KEY;
    delete process.env.MP_ACCESS_TOKEN;
  }
});
