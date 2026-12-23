// A sacola guardada no navegador pode chegar corrompida ou mexida à mão.

import assert from 'node:assert/strict';
import { test } from 'node:test';

const CHAVE = 'daquele-pe:sacola:v1';
const guardado = new Map();
globalThis.localStorage = { getItem: (k) => guardado.get(k) ?? null, setItem: (k, valor) => guardado.set(k, valor) };
globalThis.addEventListener ??= () => {};
globalThis.removeEventListener ??= () => {};

const pote = { slug: 'a', pesoG: 150, nome: 'A', precoCentavos: 2500, foto: null };
const lida = () => JSON.parse(guardado.get(CHAVE));

// Antes do primeiro uso: lixo, preço falso, quantidade absurda e o mesmo pote repetido.
guardado.set(
  CHAVE,
  JSON.stringify([
    { ...pote, precoCentavos: 1, quantidade: 999 },
    { lixo: 1 },
    null,
    ...Array.from({ length: 300 }, () => ({ ...pote, precoCentavos: 1, quantidade: 1 })),
  ]),
);
const sacola = await import('@/lib/sacola');

test('sacola mexida volta ao catálogo e aos limites', () => {
  sacola.conferirSacola([pote]);
  assert.deepEqual(lida(), [{ ...pote, quantidade: 20 }], 'uma linha só, preço do catálogo, no máximo 20');
});

test('quantidades ficam entre 1 e 20', () => {
  sacola.mudarQuantidade(pote, 0);
  assert.equal(lida()[0].quantidade, 1);
  sacola.adicionarASacola(pote, 50);
  assert.equal(lida()[0].quantidade, 20);
});

test('produto que saiu do catálogo some da sacola', () => {
  sacola.conferirSacola([]);
  assert.deepEqual(lida(), []);
});
