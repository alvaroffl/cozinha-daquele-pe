// A conferência periódica (supabase/007_entregas.sql): pergunta à Frenet se os
// pedidos enviados já chegaram, pergunta à Rosangela quando o rastreio não
// responde e reenvia os e-mails que falharam.

import { avisarEntrega, avisarEnvio, perguntarSeChegou } from '@/lib/avisos';
import { marcarEntregue } from '@/lib/entregas';
import { atualizarERetornar, ler } from '@/lib/supabase';

const FRENET = 'https://api.frenet.com.br/tracking/trackinginfo';
const TEMPO_MAXIMO_MS = 10000;
const POR_VEZ = 20;
const HORA_MS = 60 * 60 * 1000;
const DIA_MS = 24 * HORA_MS;
/** O mesmo pedido não é consultado de novo antes disso, por mais que chamem o endereço. */
const INTERVALO_MS = 3 * HORA_MS;
/** Depois do prazo da transportadora, quanto esperar antes de perguntar à Rosangela. */
const FOLGA_DIAS = 5;

export type EventoDeRastreio = { EventType?: string | number; EventDescription?: string };

const semAcento = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * "Entregue" só com sinal claro no evento: o tipo 9 da Frenet ou a frase de
 * entrega ao destinatário. Na dúvida, não: a Rosangela recebe a pergunta depois.
 */
export function foiEntregue(eventos: EventoDeRastreio[]): boolean {
  return eventos.some((evento) => {
    const texto = semAcento(evento.EventDescription ?? '');
    if (/\bnao\b|remetente/.test(texto)) return false;
    return String(evento.EventType) === '9' || texto.includes('entregue ao destinatario');
  });
}

async function consultarFrenet(servico: string, rastreio: string): Promise<EventoDeRastreio[]> {
  const token = process.env.FRENET_TOKEN;
  if (!token) return [];
  try {
    const resposta = await fetch(FRENET, {
      method: 'POST',
      headers: { token, 'Content-Type': 'application/json', Accept: 'application/json' },
      // Só o necessário: nada de CPF nem dados da cliente.
      body: JSON.stringify({ ShippingServiceCode: servico, TrackingNumber: rastreio }),
      cache: 'no-store',
      signal: AbortSignal.timeout(TEMPO_MAXIMO_MS),
    });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    const dados = (await resposta.json()) as { TrackingEvents?: EventoDeRastreio[]; ErrorMessage?: string } | null;
    // Sem eventos e com mensagem de erro: registra, para dar para descobrir o motivo.
    if (!dados?.TrackingEvents?.length && dados?.ErrorMessage) {
      console.error(`Frenet: rastreio sem resposta (${String(dados.ErrorMessage).slice(0, 120)}).`);
    }
    return dados?.TrackingEvents ?? [];
  } catch (erro) {
    console.error(`Frenet: não deu para rastrear (${(erro as Error).message}).`);
    return [];
  }
}

type Enviado = {
  codigo: string;
  rastreio: string | null;
  entrega_servico_id: string | null;
  entrega_prazo_dias: number | null;
  enviado_em: string | null;
};

async function conferirUm(pedido: Enviado): Promise<void> {
  const rastreio = pedido.rastreio?.trim();
  if (rastreio && pedido.entrega_servico_id) {
    if (foiEntregue(await consultarFrenet(pedido.entrega_servico_id, rastreio))) {
      await marcarEntregue(pedido.codigo);
      return;
    }
  }
  const espera = ((pedido.entrega_prazo_dias ?? FOLGA_DIAS) + FOLGA_DIAS) * DIA_MS;
  if (pedido.enviado_em && Date.now() - Date.parse(pedido.enviado_em) > espera) {
    await perguntarSeChegou(pedido.codigo);
  }
}

export async function conferirEntregas(): Promise<void> {
  const antes = new Date(Date.now() - INTERVALO_MS).toISOString();
  const vez = `or=(rastreio_consultado_em.is.null,rastreio_consultado_em.lt.${antes})`;
  const candidatos = await ler<{ codigo: string }[]>(
    'pedidos',
    `select=codigo&situacao=eq.enviado&${vez}&order=rastreio_consultado_em.asc.nullsfirst&limit=${POR_VEZ}`,
  );
  for (const { codigo } of candidatos) {
    // Marca antes de consultar: duas chamadas juntas não consultam o mesmo pedido.
    const [pedido] = await atualizarERetornar<Enviado>(
      'pedidos',
      `codigo=eq.${codigo}&situacao=eq.enviado&${vez}&select=codigo,rastreio,entrega_servico_id,entrega_prazo_dias,enviado_em`,
      { rastreio_consultado_em: new Date().toISOString() },
    );
    if (pedido) await conferirUm(pedido).catch(() => console.error(`Entrega do pedido ${codigo} não conferida.`));
  }

  // E-mails que falharam na hora. Cada função só manda o que ainda não saiu.
  const reenvios = [
    ['situacao=eq.enviado&email_cliente_envio_em=is.null&enviado_em=not.is.null', avisarEnvio],
    ['situacao=eq.entregue&email_cliente_entrega_em=is.null&entregue_em=not.is.null', avisarEntrega],
  ] as const;
  for (const [filtro, avisar] of reenvios) {
    const pendentes = await ler<{ codigo: string }[]>('pedidos', `select=codigo&${filtro}&limit=${POR_VEZ}`);
    for (const { codigo } of pendentes) await avisar(codigo).catch(() => {});
  }
}
