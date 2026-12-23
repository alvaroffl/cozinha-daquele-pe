// Retirada com a Rosangela (specs/site.md, seção 6). Fica fora de frete.ts para
// o formulário, que roda no navegador, também poder usar.

import type { OpcaoDeFrete } from '@/lib/frete';

/**
 * Retirar com a Rosangela, em Três Rios: sem frete e sem endereço. O local e o
 * horário são combinados com ela pelo WhatsApp depois do pagamento.
 */
export const RETIRADA: OpcaoDeFrete = {
  id: 'retirada',
  tipo: 'retirada',
  nome: 'Retirar com a Rosangela',
  servicoId: null,
  prazoDias: null,
  precoCentavos: 0,
};

/** Onde a retirada acontece. */
export const LUGAR_DA_RETIRADA = 'Três Rios, RJ';

/** O que o site e os e-mails dizem sobre a retirada. */
export const COMO_RETIRAR = `Retirada em ${LUGAR_DA_RETIRADA}. A Rosangela te chama no WhatsApp para combinar o local e o horário.`;
