import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { AtualizarPedido } from '@/components/loja/AtualizarPedido';
import { CopiarPix } from '@/components/loja/CopiarPix';
import pagamento from '@/components/loja/PagamentoNoSite.module.css';
import { EsvaziarSacola } from '@/components/loja/EsvaziarSacola';
import { Botao } from '@/components/ui/Botao';
import { formatarReais } from '@/lib/dinheiro';
import { comoPagarPedido } from '@/lib/pagamento-no-site';
import { linkDeRastreio } from '@/lib/rastreio';
import { etapasDoPedido, textosDoPedido, type Situacao } from '@/lib/situacao-do-pedido';
import { COMO_RETIRAR } from '@/lib/retirada';
import { bancoLigado, ler } from '@/lib/supabase';
import { linkWhatsApp } from '@/lib/whatsapp';
import s from './pedido.module.css';

/**
 * Pedido que não existe: o Next monta o aviso de "não encontrado" no navegador
 * e mantinha o título "Seu pedido" na aba. O título acompanha o aviso.
 */
export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { codigo } = await params;
  const existe = codigoValido(codigo) && (await buscarPedidoUmaVez(codigo)) !== 'inexistente';
  return { title: existe ? 'Seu pedido' : 'Página não encontrada', robots: { index: false } };
}

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ codigo: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type PedidoDoBanco = {
  situacao: 'aguardando_pagamento' | 'pago' | 'em_preparo' | 'enviado' | 'entregue' | 'cancelado';
  /** Referência da cobrança no Mercado Pago, usada para mostrar o Pix. */
  mp_preferencia_id: string | null;
  cliente_nome: string;
  total_centavos: number;
  frete_centavos: number;
  cupom: string | null;
  desconto_centavos: number;
  entrega_tipo: 'combinar' | 'retirada' | 'local' | 'envio';
  entrega_servico: string | null;
  rastreio: string | null;
  itens_pedido: { nome_produto: string; peso_g: number; quantidade: number }[];
};

/** O código vem do próprio site: 8 letras e números. Qualquer outra coisa é ignorada. */
const codigoValido = (codigo: string) => /^[A-Z2-9]{8}$/.test(codigo);

/**
 * Lê o pedido no banco. 'inexistente': o banco respondeu e não há esse pedido.
 * null: sem banco, ou ele falhou, e a página usa o que o Mercado Pago disse.
 */
async function buscarPedido(codigo: string): Promise<PedidoDoBanco | 'inexistente' | null> {
  if (!bancoLigado()) return null;
  try {
    const [pedido] = await ler<PedidoDoBanco[]>(
      'pedidos',
      `select=situacao,mp_preferencia_id,cliente_nome,total_centavos,frete_centavos,cupom,desconto_centavos,entrega_tipo,entrega_servico,rastreio,itens_pedido(nome_produto,peso_g,quantidade)&codigo=eq.${codigo}&limit=1`,
    );
    return pedido ?? 'inexistente';
  } catch {
    return null;
  }
}

/** A mesma leitura serve ao título e à página: uma consulta ao banco por visita. */
const buscarPedidoUmaVez = cache(buscarPedido);

/**
 * Página de volta do Mercado Pago (specs/loja.md, seção 6). Quem manda é o
 * banco, atualizado pelo aviso do Mercado Pago (webhook). O que o Mercado Pago
 * põe no endereço serve só de dica: se ele diz "aprovado" e o banco ainda não,
 * a página mostra "Confirmando o pagamento…" e se atualiza sozinha. CPF, e-mail
 * e endereço nunca aparecem aqui.
 */
export default async function Pedido({ params, searchParams }: Props) {
  const { codigo } = await params;
  const busca = await searchParams;
  // Endereço inventado não vira "pedido": um link falso não mostra agradecimento nem mexe na sacola.
  if (!codigoValido(codigo)) notFound();
  const achado = await buscarPedidoUmaVez(codigo);
  if (achado === 'inexistente') notFound();
  const pedido = achado;

  // Sem nada no endereço (a cliente voltou ao link depois), o pedido está só esperando o pagamento.
  const statusMp = String(busca.collection_status ?? busca.status ?? '');
  const dicaDoMp: Situacao =
    statusMp === 'approved'
      ? 'aprovado'
      : statusMp === '' || statusMp === 'pending' || statusMp === 'in_process'
        ? 'pendente'
        : 'recusado';

  let situacao: Situacao;
  if (!pedido) situacao = dicaDoMp;
  else if (pedido.situacao === 'cancelado') situacao = 'cancelado';
  else if (pedido.situacao === 'em_preparo') situacao = 'preparando';
  else if (pedido.situacao === 'enviado') situacao = 'enviado';
  else if (pedido.situacao === 'entregue') situacao = 'entregue';
  else if (pedido.situacao === 'pago') situacao = 'aprovado';
  else situacao = dicaDoMp === 'aprovado' ? 'confirmando' : dicaDoMp;

  // Na retirada não existe "enviado": se alguém marcar assim no banco, continua em preparo.
  if (pedido?.entrega_tipo === 'retirada' && situacao === 'enviado') situacao = 'preparando';

  const texto = textosDoPedido(situacao, pedido?.entrega_tipo);
  const etapas = etapasDoPedido(pedido?.entrega_tipo);
  const primeiroNome = pedido?.cliente_nome.trim().split(/\s+/)[0];
  const mensagem = `Olá, Rosangela! Fiz o pedido ${codigo} pelo site.`;
  // Esperando o pagamento feito dentro do site: mostra de novo o Pix (ou um boleto antigo).
  const comoPagar =
    pedido && situacao === 'pendente' && process.env.MP_ACCESS_TOKEN
      ? await comoPagarPedido(codigo, pedido.mp_preferencia_id, process.env.MP_ACCESS_TOKEN)
      : null;
  const etapaAtual = etapas.findIndex((e) => e.situacao === situacao);
  const rastreio = situacao === 'enviado' || situacao === 'entregue' ? pedido?.rastreio?.trim() : '';
  const transportadora = linkDeRastreio(pedido?.entrega_servico ?? null);
  // A sacola só é esvaziada na volta do pagamento, não quando a cliente revê um pedido antigo.
  // Pagando dentro do site, a sacola também sai quando o Pix é gerado.
  const acabouDePagar =
    (statusMp === 'approved' && (situacao === 'aprovado' || situacao === 'confirmando')) ||
    (busca.site === '1' && statusMp === 'pending' && comoPagar !== null);

  return (
    <div className={`conteudo ${s.pagina}`}>
      {acabouDePagar ? <EsvaziarSacola /> : null}
      {situacao === 'confirmando' || (pedido && situacao === 'pendente') ? <AtualizarPedido /> : null}
      <p className="rotulo" role="status">
        {texto.rotulo}
      </p>
      <h1 className={s.titulo}>
        {situacao === 'aprovado' && primeiroNome ? `Obrigada, ${primeiroNome}!` : texto.titulo}
      </h1>
      <p className={s.codigo}>
        Código do pedido: <strong>{codigo}</strong>
      </p>
      <p className={s.texto}>{texto.texto}</p>

      {comoPagar?.tipo === 'pix' ? (
        <div className={pagamento.comoPagar}>
          <h2>Pague com Pix</h2>
          {comoPagar.imagem ? (
            // Imagem pronta do Mercado Pago, em base64: não passa pelo next/image.
            // eslint-disable-next-line @next/next/no-img-element
            <img className={pagamento.qr} src={comoPagar.imagem} alt="QR Code do Pix deste pedido" width={260} height={260} />
          ) : null}
          <CopiarPix codigo={comoPagar.copiaECola} />
        </div>
      ) : null}

      {comoPagar?.tipo === 'boleto' ? (
        <div className={pagamento.comoPagar}>
          <h2>Seu boleto</h2>
          <p>O pagamento leva até 3 dias úteis para ser confirmado.</p>
          <Botao externo href={comoPagar.endereco}>
            Abrir o boleto
          </Botao>
        </div>
      ) : null}

      {etapaAtual >= 0 ? (
        <ol className={s.etapas} aria-label="Andamento do pedido">
          {etapas.map((etapa, i) => (
            <li
              key={etapa.situacao}
              data-feita={i <= etapaAtual}
              aria-current={i === etapaAtual ? 'step' : undefined}
            >
              <span className="somente-leitor">{i <= etapaAtual ? 'Concluído: ' : 'Falta: '}</span>
              {etapa.nome}
            </li>
          ))}
        </ol>
      ) : null}

      {rastreio ? (
        <div className={s.rastreio}>
          <p>
            Código de rastreio: <strong>{rastreio}</strong>
          </p>
          {transportadora ? (
            <Botao externo href={transportadora}>
              Rastrear na transportadora
            </Botao>
          ) : null}
        </div>
      ) : null}

      {pedido ? (
        <div className={s.resumo}>
          <ul>
            {pedido.itens_pedido.map((item) => (
              <li key={`${item.nome_produto}-${item.peso_g}`}>
                {item.quantidade}× {item.nome_produto}, {item.peso_g} g
              </li>
            ))}
          </ul>
          {pedido.entrega_tipo === 'retirada' ? (
            <p>
              Retirada com a Rosangela, sem frete.
              {/* Já retirado ou cancelado, não há o que combinar. */}
              {situacao === 'entregue' || situacao === 'cancelado' ? '' : ` ${COMO_RETIRAR}`}
            </p>
          ) : pedido.entrega_tipo !== 'combinar' ? (
            <p>
              Frete ({pedido.entrega_servico}): {formatarReais(pedido.frete_centavos)}
            </p>
          ) : null}
          {pedido.cupom && pedido.desconto_centavos > 0 ? (
            <p>
              Cupom {pedido.cupom}: -{formatarReais(pedido.desconto_centavos)}
            </p>
          ) : null}
          <p>
            Total: <strong>{formatarReais(pedido.total_centavos)}</strong>
          </p>
        </div>
      ) : null}

      <div className={s.acoes}>
        <Botao externo href={linkWhatsApp(mensagem)}>
          Falar com a Rosangela
        </Botao>
        {situacao === 'recusado' ? (
          <Botao variante="secundario" href="/finalizar" inteira>
            Tentar de novo
          </Botao>
        ) : (
          <Botao variante="secundario" href="/catalogo">
            Voltar ao catálogo
          </Botao>
        )}
      </div>
    </div>
  );
}
