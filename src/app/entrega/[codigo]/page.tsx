// A página da Rosangela, aberta pelo botão do e-mail de pedido novo: marcar o
// despacho e a entrega sem painel. Só abre os dados depois da entrada por código
// no e-mail dela (specs/loja.md, seção 11).

import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { COOKIE_DA_SESSAO, COOKIE_DO_DESAFIO, sessaoValida } from '@/lib/acesso';
import { chaveValida } from '@/lib/link-da-entrega';
import { bancoLigado, ler } from '@/lib/supabase';
import { despachar, entrar, entregar, pedirCodigo, sair } from './acoes';
import s from './entrega.module.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Despacho e entrega', robots: { index: false, follow: false } };

type Props = {
  params: Promise<{ codigo: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type Pedido = {
  situacao: 'aguardando_pagamento' | 'pago' | 'em_preparo' | 'enviado' | 'entregue' | 'cancelado';
  cliente_nome: string;
  endereco: { rua?: string; numero?: string; complemento?: string; bairro?: string; cidade?: string; uf?: string };
  entrega_tipo: 'combinar' | 'retirada' | 'local' | 'envio';
  entrega_servico: string | null;
  rastreio: string | null;
  itens_pedido: { nome_produto: string; peso_g: number; quantidade: number }[];
};

const ERROS: Record<string, string> = {
  codigo: 'Confira o código de rastreio. Cole o código inteiro, como está no comprovante.',
  certeza: 'Marque a caixinha para confirmar que o pedido chegou.',
  espere: 'Foram muitos toques seguidos. Espere alguns minutos e tente de novo.',
  falhou: 'Não deu para salvar agora. Tente de novo em instantes.',
  entrada: 'Para continuar, entre de novo.',
  numero: 'Esse número não confere. Olhe o e-mail mais recente e digite de novo.',
  vencido: 'Esse código não vale mais. Toque em "Receber código" para ganhar outro.',
};

const AVISOS: Partial<Record<Pedido['situacao'], string>> = {
  entregue: 'Pedido entregue. Não precisa fazer mais nada.',
  cancelado: 'Este pedido foi cancelado. Não envie.',
  aguardando_pagamento: 'O pagamento ainda não foi confirmado. Não envie por enquanto.',
};

export default async function Entrega({ params, searchParams }: Props) {
  const { codigo } = await params;
  const busca = await searchParams;
  const chave = String(busca.chave ?? '');
  if (!/^[A-Z2-9]{8}$/.test(codigo) || !bancoLigado() || !chaveValida(codigo, chave)) notFound();

  const erro = ERROS[String(busca.erro ?? '')];
  const ocultos = (
    <>
      <input type="hidden" name="codigo" value={codigo} />
      <input type="hidden" name="chave" value={chave} />
    </>
  );
  const avisoDeErro = erro ? (
    <p className={s.erro} role="alert">
      {erro}
    </p>
  ) : null;

  // Sem entrada, nada do pedido é lido nem mostrado.
  const guardados = await cookies();
  if (!sessaoValida(guardados.get(COOKIE_DA_SESSAO)?.value)) {
    const esperandoCodigo = guardados.has(COOKIE_DO_DESAFIO);
    return (
      <div className={`conteudo ${s.pagina}`}>
        <h1 id="pedido" className={s.titulo}>
          Área da Rosangela
        </h1>
        {avisoDeErro}
        {esperandoCodigo ? (
          <form action={entrar} className={s.cartao}>
            {ocultos}
            <label htmlFor="numero">Digite os 6 números que chegaram no seu e-mail</label>
            <input
              id="numero"
              name="numero"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              maxLength={12}
            />
            <button type="submit" className={s.botao}>
              Entrar
            </button>
          </form>
        ) : null}
        <form action={pedirCodigo} className={s.cartao}>
          {ocultos}
          <p>
            {esperandoCodigo
              ? 'O código vale por 10 minutos. Não chegou? Olhe a caixa de spam ou peça outro.'
              : 'Para ver o pedido, toque no botão. Vamos mandar um código para o seu e-mail.'}
          </p>
          <button type="submit" className={s.botao}>
            {esperandoCodigo ? 'Receber outro código' : 'Receber código'}
          </button>
        </form>
      </div>
    );
  }

  const [pedido] = await ler<Pedido[]>(
    'pedidos',
    `select=situacao,cliente_nome,endereco,entrega_tipo,entrega_servico,rastreio,itens_pedido(nome_produto,peso_g,quantidade)&codigo=eq.${codigo}&limit=1`,
  );
  if (!pedido) notFound();

  const { situacao, endereco } = pedido;
  const aberto = situacao === 'pago' || situacao === 'em_preparo' || situacao === 'enviado';
  const porTransportadora = pedido.entrega_tipo === 'envio';
  const aviso =
    situacao === 'enviado' ? `Despachado. Código de rastreio guardado: ${pedido.rastreio ?? ''}` : AVISOS[situacao];

  return (
    <div className={`conteudo ${s.pagina}`}>
      <h1 id="pedido" className={s.titulo}>Pedido {codigo}</h1>

      <div className={s.cartao}>
        <p>
          <strong>{pedido.cliente_nome}</strong>
        </p>
        {pedido.entrega_tipo === 'retirada' ? (
          <p>Retirada com você. Combine o local e o horário com a cliente pelo WhatsApp.</p>
        ) : (
          <p>
            {[endereco.rua, endereco.numero, endereco.complemento, endereco.bairro].filter(Boolean).join(', ')}
            <br />
            {[endereco.cidade, endereco.uf].filter(Boolean).join('/')}
          </p>
        )}
        <ul>
          {pedido.itens_pedido.map((item) => (
            <li key={`${item.nome_produto}-${item.peso_g}`}>
              {item.quantidade}× {item.nome_produto}, {item.peso_g} g
            </li>
          ))}
        </ul>
        {pedido.entrega_servico ? <p>Entrega: {pedido.entrega_servico}</p> : null}
      </div>

      {avisoDeErro}

      {aviso ? (
        <p className={s.aviso} role="status">
          {aviso}
        </p>
      ) : null}

      {aberto && porTransportadora ? (
        <form action={despachar} className={s.cartao}>
          {ocultos}
          <label htmlFor="rastreio">{situacao === 'enviado' ? 'Errou o código? Corrija aqui' : 'Código de rastreio'}</label>
          <input
            id="rastreio"
            name="rastreio"
            type="text"
            required
            maxLength={60}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
          <button type="submit" className={s.botao}>
            {situacao === 'enviado' ? 'Corrigir o código' : 'Despachei'}
          </button>
        </form>
      ) : null}

      {/* Pela transportadora, "chegou" só depois de despachado. */}
      {aberto && (!porTransportadora || situacao === 'enviado') ? (
        <form action={entregar} className={s.cartao}>
          {ocultos}
          {porTransportadora ? <p>O site confere o rastreio sozinho. Use este botão se você souber que já chegou.</p> : null}
          <label className={s.certeza}>
            <input type="checkbox" name="certeza" value="sim" required />O pedido já chegou
          </label>
          <button type="submit" className={s.botao}>
            Entreguei
          </button>
        </form>
      ) : null}

      <form action={sair} className={s.saida}>
        {ocultos}
        <button type="submit">Sair deste aparelho</button>
      </form>
    </div>
  );
}
