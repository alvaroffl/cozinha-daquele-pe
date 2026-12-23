// Pagamento dentro do site: o que vem do navegador é conferido, o valor sai do
// banco e a página do pedido só mostra Pix (ou boleto antigo) do próprio pedido.

import assert from 'node:assert/strict';
import { test } from 'node:test';

const p = await import('@/lib/pagamento-no-site');
const o = await import('@/lib/ordens');

const token = 'a'.repeat(32);
const cartao = {
  payment_method_id: 'master',
  token,
  installments: 1,
  issuer_id: '12749',
  payer: { identification: { type: 'CPF', number: '123.456.789-09' } },
};
const pedido = {
  codigo: 'ABCD2345',
  total_centavos: 3820,
  cliente_nome: 'Maria da Silva',
  cliente_email: 'm@example.com',
  cliente_cpf: '123.456.789-09',
  endereco: { cep: '25804-010', rua: 'R', numero: '1', bairro: 'B', cidade: 'C', uf: 'RJ' },
  itens_pedido: [{ slug: 'laranja', peso_g: 150, nome_produto: 'Laranja', preco_unitario_centavos: 2000, quantidade: 1 }],
};

test('forma de pagamento: só o esperado passa', () => {
  assert.deepEqual(p.lerEscolha(cartao, 3), {
    tipo: 'cartao', meio: 'master', funcao: 'credit_card', token, parcelas: 1, documento: { type: 'CPF', number: '12345678909' },
  });
  assert.equal(p.lerEscolha({ ...cartao, tipo_do_cartao: 'debit_card' }, 3).funcao, 'debit_card');
  assert.equal(p.lerEscolha({ ...cartao, tipo_do_cartao: 'debit_card', installments: 2 }, 3), null, 'débito não parcela');
  assert.deepEqual(p.lerEscolha({ payment_method_id: 'pix', transaction_amount: 0.01 }, 1), { tipo: 'pix' });
  assert.equal(p.lerEscolha({ payment_method_id: 'bolbradesco' }, 1), null, 'a loja não aceita boleto');
  for (const ruim of [null, 'pix', {}, { payment_method_id: '../x' }, { payment_method_id: 'visa' }, { ...cartao, token: 'abc' },
    { ...cartao, token: 'a '.repeat(16) }, { ...cartao, installments: 12 }, { ...cartao, installments: 0 }, { ...cartao, installments: 1.5 }]) {
    assert.equal(p.lerEscolha(ruim, 3), null, JSON.stringify(ruim));
  }
});

test('o pedido enviado ao Mercado Pago usa os dados do banco', () => {
  const corpo = p.corpoDaOrdem(pedido, p.lerEscolha({ ...cartao, transaction_amount: 0.01, payer: { email: 'outro@x.com' } }, 3));
  assert.equal(corpo.total_amount, '38.20');
  assert.equal(corpo.transactions.payments[0].amount, '38.20');
  assert.equal(corpo.payer.email, 'm@example.com');
  assert.deepEqual(corpo.payer.identification, { type: 'CPF', number: '12345678909' });
  assert.equal(corpo.external_reference, 'ABCD2345');
  const soma = corpo.items.reduce((s, i) => s + Math.round(Number(i.unit_price) * 100) * i.quantity, 0);
  assert.equal(soma, 3820, 'itens mais frete fecham com o total, senão o Mercado Pago recusa');
  assert.equal(p.corpoDaOrdem({ ...pedido, total_centavos: 1000 }, { tipo: 'pix' }).items, undefined);
  assert.equal(corpo.payer.address, undefined, 'o endereço não vai ao Mercado Pago');
});

test('recusas viram frases para a cliente', () => {
  assert.equal(p.motivoDaRecusa('insufficient_amount'), 'O cartão não tem limite ou saldo suficiente.');
  assert.equal(p.motivoDaRecusa('toString'), 'O pagamento não foi aprovado. Tente outro cartão ou outra forma de pagamento.');
});

test('estado do pedido do Mercado Pago', () => {
  const base = { id: 'ORD1', external_reference: 'ABCD2345', total_amount: '38.20' };
  const casos = [
    ['processed', 'accredited', 'approved'], ['refunded', 'refunded', 'refunded'], ['charged_back', 'settled', 'charged_back'],
    ['charged_back', 'reimbursed', 'reimbursed'], ['failed', 'failed', 'rejected'], ['canceled', 'expired', 'cancelled'],
    ['action_required', 'waiting_transfer', 'pending'], ['processing', 'in_process', 'pending'],
  ];
  for (const [status, detalhe, esperado] of casos) {
    assert.equal(o.comoPagamento({ ...base, status, status_detail: detalhe }).status, esperado, `${status}/${detalhe}`);
  }
  const aprovado = { ...base, status: 'processed', status_detail: 'accredited' };
  assert.equal(o.comoPagamento({ ...aprovado, total_paid_amount: '1.00' }).transaction_amount, 1, 'pago a menos vale o que entrou');
  assert.equal(o.comoPagamento({ ...aprovado, total_paid_amount: '41.00' }).transaction_amount, 38.2);
});

test('página do pedido só mostra Pix e boleto antigo do próprio pedido', async (t) => {
  const ID = 'ORDTST01M8RW9EQG9BQ1F72M946SJF2H';
  const responder = (meio, extra = {}) => async () => ({
    ok: true,
    json: async () => ({ id: ID, external_reference: 'ABCD2345', status: 'action_required', transactions: { payments: [{ payment_method: meio }] }, ...extra }),
  });
  const original = globalThis.fetch;
  t.after(() => (globalThis.fetch = original));
  for (const [url, vale] of [['https://www.mercadopago.com.br/x', true], ['https://evil.com/mercadopago.com/', false],
    ['https://mercadopago.com.br.evil.com/x', false], ['javascript:alert(1)', false], ['http://www.mercadopago.com.br/x', false]]) {
    globalThis.fetch = responder({ id: 'boleto', type: 'ticket', ticket_url: url });
    assert.equal(Boolean(await p.comoPagarPedido('ABCD2345', `ordem:${ID}`, 't')), vale, url);
  }
  globalThis.fetch = responder({ id: 'pix', qr_code: '000201', qr_code_base64: 'AAAA' }, { external_reference: 'OUTRO234' });
  assert.equal(await p.comoPagarPedido('ABCD2345', `ordem:${ID}`, 't'), null, 'Pix de outro pedido');
  globalThis.fetch = async () => assert.fail('não devia consultar o Mercado Pago');
  for (const ref of [null, '123-abc', 'ordem:../../x', 'ordem:a?b=1']) assert.equal(await p.comoPagarPedido('ABCD2345', ref, 't'), null);
});
