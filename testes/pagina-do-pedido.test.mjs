// A página do pedido não pode falar em envio nem em rastreio para quem vai retirar.

import assert from 'node:assert/strict';
import { test } from 'node:test';

const { etapasDoPedido, textosDoPedido } = await import('@/lib/situacao-do-pedido');
const SITUACOES = ['aprovado', 'preparando', 'entregue'];

test('retirada: sem "Enviado" e sem rastreio', () => {
  assert.deepEqual(
    etapasDoPedido('retirada').map((e) => e.nome),
    ['Pagamento aprovado', 'Em preparo', 'Retirado'],
  );
  for (const situacao of SITUACOES) {
    const { rotulo, titulo, texto } = textosDoPedido(situacao, 'retirada');
    assert.doesNotMatch(`${rotulo} ${titulo} ${texto}`, /rastreio|entregue|combinar a entrega|enviad/i, situacao);
  }
});

test('só a transportadora fala em código de rastreio', () => {
  for (const situacao of SITUACOES) assert.doesNotMatch(textosDoPedido(situacao, 'local').texto, /rastreio/, situacao);
  assert.match(textosDoPedido('aprovado', 'envio').texto, /rastreio/);
  assert.equal(etapasDoPedido('envio').length, 4);
});
