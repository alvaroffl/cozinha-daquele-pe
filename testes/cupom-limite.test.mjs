// NATAL10: um uso por cliente e data de fim, ao fechar o pedido e ao cobrar.
// Banco e Mercado Pago são falsos: nada é gravado nem cobrado.

import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';

const ANTES = new Date('2026-12-22T12:00:00-03:00');
mock.timers.enable({ apis: ['Date'], now: ANTES });

Object.assign(process.env, {
  SUPABASE_URL: 'http://banco.teste',
  SUPABASE_SECRET_KEY: 'chave-de-teste',
  MP_ACCESS_TOKEN: 'token-de-teste',
  NEXT_PUBLIC_MP_PUBLIC_KEY: 'chave-publica-de-teste',
});

const CPF = '52998224725';
let pedidos;
let bancoFalha;
let gravados;
let cobrancas;
const json = (corpo) => new Response(JSON.stringify(corpo), { status: 200 });

globalThis.fetch = async (endereco, opcoes = {}) => {
  const url = new URL(String(endereco));
  if (url.pathname.endsWith('/v1/orders')) {
    cobrancas++;
    return json({ id: 'ORDEM', external_reference: 'x', status: 'action_required', total_amount: '18.00' });
  }
  if (url.pathname.endsWith('/potes')) {
    return json([{ slug: 'laranja', peso_g: 150, preco_centavos: 2000, disponivel: true, estoque: null }]);
  }
  if (url.pathname.endsWith('/rpc/criar_pedido')) {
    const corpo = JSON.parse(opcoes.body);
    gravados.push(corpo);
    const desconto = corpo.p_cupom ? 200 : 0;
    return json({
      codigo: corpo.p_codigo, subtotal_centavos: 2000, frete_centavos: 0, desconto_centavos: desconto,
      cupom: corpo.p_cupom ?? null, total_centavos: 2000 - desconto, itens: [],
    });
  }
  if (url.pathname.endsWith('/pedidos') && (opcoes.method ?? 'GET') === 'GET') {
    const q = url.searchParams;
    if (bancoFalha && q.has('cupom')) return new Response('{}', { status: 500 });
    const situacoes = q.get('situacao')?.slice(4, -1).split(',');
    return json(
      pedidos.filter(
        (p) =>
          (!q.has('codigo') || q.get('codigo') === `eq.${p.codigo}`) &&
          (!q.has('cupom') || q.get('cupom') === `eq.${p.cupom}`) &&
          (!q.has('cliente_cpf') || q.get('cliente_cpf') === `eq.${p.cliente_cpf}`) &&
          (!situacoes || situacoes.includes(p.situacao)),
      ),
    );
  }
  return new Response(null, { status: 204 });
};

const { conferirPedido } = await import('@/lib/receber-pedido');
const { pagarPedido } = await import('@/lib/cobrar-pedido');

const pedido = (codigo, situacao, mudancas = {}) => ({
  codigo, situacao, cupom: 'NATAL10', desconto_centavos: 200, total_centavos: 1800, cliente_cpf: CPF,
  cliente_nome: 'Maria Souza', cliente_email: 'm@example.com',
  itens_pedido: [{ slug: 'laranja', peso_g: 150, nome_produto: 'Laranja', preco_unitario_centavos: 2000, quantidade: 1 }],
  ...mudancas,
});
let vez = 0;
const fechar = (cupom = 'NATAL10') =>
  conferirPedido(
    `10.1.0.${++vez}`,
    { nome: 'Maria Souza', email: 'm@example.com', celular: '24999998888', cpf: '529.982.247-25' },
    [{ slug: 'laranja', pesoG: 150, quantidade: 1 }], 'retirada', true, cupom,
  );
const pagar = (codigo) => pagarPedido(`10.2.0.${++vez}`, codigo, { payment_method_id: 'pix' });

beforeEach(() => {
  mock.timers.setTime(ANTES.getTime());
  pedidos = [];
  gravados = [];
  cobrancas = 0;
  bancoFalha = false;
});

test('primeiro uso: o desconto vale', async () => {
  assert.equal((await fechar()).pagamento.totalCentavos, 1800);
});

test('CPF com pedido pago não usa de novo, mas compra sem o cupom', async () => {
  for (const situacao of ['pago', 'em_preparo', 'enviado', 'entregue']) {
    pedidos = [pedido('AAAA2222', situacao)];
    const resposta = await fechar();
    assert.equal(resposta.ok, false, situacao);
    assert.equal(resposta.cupomInvalido, true);
    assert.match(resposta.mensagem, /uma vez por cliente/);
  }
  assert.equal(gravados.length, 0);
  assert.equal((await fechar('')).pagamento.totalCentavos, 2000);
});

test('pedido não pago, cancelado, de outro CPF ou sem cupom não gasta o uso', async () => {
  pedidos = [
    pedido('AAAA2222', 'aguardando_pagamento'), pedido('BBBB2222', 'cancelado'),
    pedido('CCCC2222', 'pago', { cliente_cpf: '12345678909' }), pedido('DDDD2222', 'pago', { cupom: null }),
  ];
  assert.equal((await fechar()).ok, true);
});

test('dois pedidos abertos com o cupom: depois de pagar um, o outro não é cobrado', async () => {
  pedidos = [pedido('AAAA2222', 'aguardando_pagamento'), pedido('BBBB2222', 'aguardando_pagamento')];
  assert.deepEqual(await pagar('AAAA2222'), { ok: true, situacao: 'pending' });
  assert.equal(cobrancas, 1);
  pedidos[0].situacao = 'pago';
  const resposta = await pagar('BBBB2222');
  assert.equal(resposta.ok, false);
  assert.match(resposta.mensagem, /uma vez por cliente/);
  assert.equal(cobrancas, 1);
});

test('depois de 17 de janeiro, não fecha nem cobra com o cupom', async () => {
  pedidos = [pedido('CCCC3333', 'aguardando_pagamento'), pedido('DDDD3333', 'aguardando_pagamento', { cupom: null, desconto_centavos: 0, total_centavos: 2000 })];
  mock.timers.setTime(Date.parse('2027-01-18T00:00:00-03:00'));
  assert.equal((await fechar()).cupomInvalido, true);
  assert.match((await pagar('CCCC3333')).mensagem, /venceu/);
  assert.equal(cobrancas, 0);
  assert.equal((await pagar('DDDD3333')).ok, true, 'pedido sem cupom continua podendo ser pago');
});

test('sem resposta do banco: o pedido vai pelo WhatsApp e a cobrança não sai', async () => {
  bancoFalha = true;
  pedidos = [pedido('EEEE2222', 'aguardando_pagamento')];
  assert.equal((await fechar()).pagamento, 'indisponivel');
  assert.equal((await pagar('EEEE2222')).ok, false);
  assert.equal(cobrancas, 0);
});
