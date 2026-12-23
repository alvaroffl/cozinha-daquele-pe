// Cálculo do frete (specs/loja.md, seção 7). Só roda no servidor: o token da
// Frenet nunca vai para o navegador.

import { bancoLigado, ler } from '@/lib/supabase';
import { soDigitos } from '@/lib/validacao';

const FRENET = 'https://api.frenet.com.br/shipping/quote';
const TEMPO_MAXIMO_MS = 10000;

/** Cada pote embalado, confirmado pela Rosangela: 300 g numa caixa de 10 × 10 × 10 cm. */
const POTE_EMBALADO = { Weight: 0.3, Length: 10, Height: 10, Width: 10 };

export type OpcaoDeFrete = {
  /** Identifica a opção entre o navegador e o servidor: 'retirada', 'local' ou 'envio:CÓDIGO'. */
  id: string;
  tipo: 'retirada' | 'local' | 'envio';
  nome: string;
  /** Código do serviço na Frenet; vazio na entrega própria e na retirada. */
  servicoId: string | null;
  /** Dias da transportadora, sem contar o preparo; vazio na entrega própria e na retirada. */
  prazoDias: number | null;
  precoCentavos: number;
};

export type Cotacao = {
  opcoes: OpcaoDeFrete[];
  /** A cotação da transportadora falhou ou não está configurada. */
  semTransportadora: boolean;
};

type ServicoDaFrenet = {
  Error?: boolean;
  Carrier?: string;
  ServiceCode?: string;
  ServiceDescription?: string;
  ShippingPrice?: string;
  DeliveryTime?: string;
};

const semAcento = (texto: string) =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

/** A cidade de um CEP. `null`: o ViaCEP não conhece o CEP. Fora do ar vira exceção. */
async function cidadeDoCep(cep: string): Promise<{ cidade: string; uf: string } | null> {
  const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
    signal: AbortSignal.timeout(TEMPO_MAXIMO_MS),
    next: { revalidate: 86400 },
  });
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
  const dados = (await resposta.json()) as { localidade?: string; uf?: string; erro?: unknown };
  return dados.erro || !dados.localidade || !dados.uf ? null : { cidade: dados.localidade, uf: dados.uf };
}

/** Nome de cidade sem acento, hífen nem apóstrofo: "Mogi-Mirim" e "Mogi Mirim" são a mesma. */
const nomeDeCidade = (texto: string) =>
  semAcento(texto)
    .replace(/['’`´]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

export type ConferenciaDoCep =
  | { situacao: 'confere' | 'desconhecido' | 'sem-resposta' }
  | { situacao: 'diferente'; cidade: string; uf: string };

/**
 * O frete é cotado pelo CEP: a cidade e o estado digitados precisam ser os dele,
 * para ninguém pagar o frete de um lugar e receber em outro.
 */
export async function conferirCidadeDoCep(cep: string, cidade: string, uf: string): Promise<ConferenciaDoCep> {
  try {
    const doCep = await cidadeDoCep(soDigitos(cep));
    if (!doCep) return { situacao: 'desconhecido' };
    const igual = nomeDeCidade(doCep.cidade) === nomeDeCidade(cidade) && doCep.uf === uf.trim().toUpperCase();
    return igual ? { situacao: 'confere' } : { situacao: 'diferente', ...doCep };
  } catch (erro) {
    // Sem o CEP da cliente no registro.
    console.error(`ViaCEP: não deu para conferir a cidade (${(erro as Error).message}).`);
    return { situacao: 'sem-resposta' };
  }
}

/** Entrega própria da Rosangela: só nas cidades ligadas no banco e com a taxa preenchida. */
async function entregaPropria(cep: string): Promise<OpcaoDeFrete | null> {
  if (!bancoLigado()) return null;
  try {
    const destino = await cidadeDoCep(cep);
    if (!destino) return null;
    const cidades = await ler<{ cidade: string; uf: string; taxa_centavos: number | null }[]>(
      'entregas_locais',
      'select=cidade,uf,taxa_centavos&ativo=is.true',
    );
    const achada = cidades.find((c) => semAcento(c.cidade) === semAcento(destino.cidade) && c.uf === destino.uf);
    if (!achada || achada.taxa_centavos === null) return null;
    return {
      id: 'local',
      tipo: 'local',
      nome: 'Entrega da Rosangela',
      servicoId: null,
      prazoDias: null,
      precoCentavos: achada.taxa_centavos,
    };
  } catch {
    return null;
  }
}

/** Cota na Frenet. Devolve null quando não dá para cotar (sem token, fora do ar ou sem nenhum serviço). */
async function porTransportadora(cep: string, potes: number, valorCentavos: number): Promise<OpcaoDeFrete[] | null> {
  const token = process.env.FRENET_TOKEN;
  const origem = soDigitos(process.env.CEP_ORIGEM ?? '');
  if (!token || origem.length !== 8) return null;

  try {
    const resposta = await fetch(FRENET, {
      method: 'POST',
      headers: { token, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        SellerCEP: origem,
        RecipientCEP: cep,
        ShipmentInvoiceValue: valorCentavos / 100,
        ShippingItemArray: [{ ...POTE_EMBALADO, Quantity: potes }],
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(TEMPO_MAXIMO_MS),
    });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    // "ShippingSevicesArray" é a grafia da própria Frenet.
    const dados = (await resposta.json()) as { ShippingSevicesArray?: ServicoDaFrenet[] };

    const opcoes: OpcaoDeFrete[] = [];
    for (const servico of dados.ShippingSevicesArray ?? []) {
      const precoCentavos = Math.round(Number(servico.ShippingPrice) * 100);
      // Serviços com erro (ex.: o pote não cabe) ficam de fora.
      if (servico.Error || !servico.ServiceCode || !(precoCentavos > 0)) continue;
      const transportadora = servico.Carrier ?? '';
      const descricao = servico.ServiceDescription ?? transportadora;
      const prazo = Number.parseInt(servico.DeliveryTime ?? '', 10);
      opcoes.push({
        id: `envio:${servico.ServiceCode}`,
        tipo: 'envio',
        nome: semAcento(descricao).includes(semAcento(transportadora)) ? descricao : `${transportadora} ${descricao}`,
        servicoId: servico.ServiceCode,
        prazoDias: Number.isFinite(prazo) ? prazo : null,
        precoCentavos,
      });
    }
    return opcoes.length > 0 ? opcoes : null;
  } catch (erro) {
    // Sem o CEP da cliente nem o token no registro.
    console.error(`Frenet: não deu para cotar (${(erro as Error).message}).`);
    return null;
  }
}

/** Todas as formas de entrega para um CEP, da mais barata para a mais cara. */
export async function cotarFrete(cep: string, potes: number, valorCentavos: number): Promise<Cotacao> {
  const destino = soDigitos(cep);
  if (destino.length !== 8) return { opcoes: [], semTransportadora: false };
  const [propria, transportadoras] = await Promise.all([
    entregaPropria(destino),
    porTransportadora(destino, potes, valorCentavos),
  ]);
  const opcoes = [...(propria ? [propria] : []), ...(transportadoras ?? [])];
  opcoes.sort((a, b) => a.precoCentavos - b.precoCentavos);
  return { opcoes, semTransportadora: transportadoras === null };
}
