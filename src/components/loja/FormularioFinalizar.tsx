'use client';

import Link from 'next/link';
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
  type InputHTMLAttributes,
} from 'react';
import { OpcoesDeEntrega } from '@/components/loja/OpcoesDeEntrega';
import { PagamentoNoSite, type PedidoAPagar } from '@/components/loja/PagamentoNoSite';
import { useFrete } from '@/components/loja/useFrete';
import { IconeWhatsApp } from '@/components/marca/icones';
import { Botao } from '@/components/ui/Botao';
import type { RespostaDoCupom } from '@/lib/cupom';
import { descontoEmCentavos } from '@/lib/desconto';
import { formatarReais } from '@/lib/dinheiro';
import { enviarAoSite } from '@/lib/enviar-ao-site';
import type { Resultado } from '@/lib/receber-pedido';
import { COMO_RETIRAR, LUGAR_DA_RETIRADA, RETIRADA } from '@/lib/retirada';
import { removerDaSacola, subtotalCentavos, useSacola, useSacolaLida } from '@/lib/sacola';
import {
  dadosVazios,
  formatarCelular,
  formatarCep,
  formatarCpf,
  soDigitos,
  validarPedido,
  type DadosDoPedido,
  type Erros,
} from '@/lib/validacao';
import { linkWhatsApp, mensagemDaSacola } from '@/lib/whatsapp';
import s from './FormularioFinalizar.module.css';

type Campo = keyof DadosDoPedido;
type PedidoConferido = Extract<Resultado, { ok: true }> & { sacola: string };

const assinaturaDaSacola = (itens: { slug: string; pesoG: number; quantidade: number }[]) =>
  itens.map((i) => `${i.slug}/${i.pesoG}x${i.quantidade}`).join(',');

const mascaras: Partial<Record<Campo, (valor: string) => string>> = {
  celular: formatarCelular,
  cpf: formatarCpf,
  cep: formatarCep,
  uf: (valor) => valor.toUpperCase().slice(0, 2),
};

const ERRO_GERAL =
  'Algo deu errado do nosso lado. Seu pedido não foi cobrado. Tente de novo ou chame a Rosangela no WhatsApp.';

type PropsDoCampo = InputHTMLAttributes<HTMLInputElement> & {
  nome: Campo;
  rotulo: string;
  ajuda?: string;
  erro?: string;
};

/** Rótulo sempre visível, ajuda e erro ligados ao campo para o leitor de tela. */
function CampoDeTexto({ nome, rotulo, ajuda, erro, className, ...resto }: PropsDoCampo) {
  const id = `campo-${nome}`;
  const descricao = [ajuda && `${id}-ajuda`, erro && `${id}-erro`].filter(Boolean).join(' ') || undefined;

  return (
    <div className={[s.campo, className].filter(Boolean).join(' ')}>
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} name={nome} aria-invalid={erro ? true : undefined} aria-describedby={descricao} {...resto} />
      {ajuda ? (
        <p id={`${id}-ajuda`} className={s.ajuda}>
          {ajuda}
        </p>
      ) : null}
      {erro ? (
        <p id={`${id}-erro`} className={s.erro}>
          {erro}
        </p>
      ) : null}
    </div>
  );
}

export function FormularioFinalizar() {
  const itens = useSacola();
  const sacolaLida = useSacolaLida();
  const [dados, setDados] = useState(dadosVazios);
  const [erros, setErros] = useState<Erros>({});
  const [avisoCep, setAvisoCep] = useState('');
  const [falha, setFalha] = useState('');
  const [conferido, setConferido] = useState<PedidoConferido | null>(null);
  /** Pedido já gravado, esperando o pagamento dentro do site. */
  const [aPagar, setAPagar] = useState<(PedidoAPagar & { sacola: string }) | null>(null);
  const [enviando, iniciarEnvio] = useTransition();
  const formulario = useRef<HTMLFormElement>(null);
  const tituloConferido = useRef<HTMLHeadingElement>(null);
  const cepEmBusca = useRef('');
  /** O que o CEP preencheu por último: esses campos podem ser trocados pelo CEP seguinte. */
  const doCep = useRef({ rua: '', bairro: '', cidade: '', uf: '' });
  const [redirecionando, setRedirecionando] = useState(false);
  /** Trava na hora, antes de a tela se atualizar: um envio por vez, um pedido só. */
  const travado = useRef(false);
  const [entregaEscolhida, setEntregaEscolhida] = useState('');
  /** Retirar com a Rosangela: sem endereço e sem frete. */
  const [retirada, setRetirada] = useState(false);
  const [aceite, setAceite] = useState(false);
  const [erroDoAceite, setErroDoAceite] = useState('');
  const [cupomDigitado, setCupomDigitado] = useState('');
  /** Cupom que o servidor já conferiu. O desconto de verdade é conferido de novo ao fechar o pedido. */
  const [cupom, setCupom] = useState<{ codigo: string; percentual: number } | null>(null);
  const [erroDoCupom, setErroDoCupom] = useState('');
  const [conferindoCupom, setConferindoCupom] = useState(false);
  const descontoDoCupom = cupom ? descontoEmCentavos(subtotalCentavos(itens), cupom.percentual) : 0;
  // Na retirada não há frete a cotar: o CEP vazio deixa a cotação parada.
  const frete = useFrete(retirada ? '' : soDigitos(dados.cep), itens);
  // Sem escolha (ou com uma que saiu da cotação), vale a mais barata.
  const entrega = retirada ? RETIRADA : (frete.opcoes.find((o) => o.id === entregaEscolhida) ?? frete.opcoes[0]);
  const freteIndisponivel = !retirada && frete.situacao === 'indisponivel';

  // Voltando do Mercado Pago pelo botão do navegador, a página pode reaparecer
  // como estava: o botão volta a funcionar.
  useEffect(() => {
    const reabrir = (evento: PageTransitionEvent) => {
      if (!evento.persisted) return;
      travado.current = false;
      setRedirecionando(false);
    };
    addEventListener('pageshow', reabrir);
    return () => removeEventListener('pageshow', reabrir);
  }, []);

  // Quando o pedido é conferido, o foco vai para o resultado.
  useEffect(() => {
    if (conferido) tituloConferido.current?.focus();
  }, [conferido]);

  const buscarCep = async (cep: string) => {
    cepEmBusca.current = cep;
    setAvisoCep('Buscando o endereço…');
    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const endereco = await resposta.json();
      if (cepEmBusca.current !== cep) return;
      if (!resposta.ok || endereco.erro) throw new Error('CEP não encontrado');
      const novo = {
        rua: String(endereco.logradouro ?? ''),
        bairro: String(endereco.bairro ?? ''),
        cidade: String(endereco.localidade ?? ''),
        uf: String(endereco.uf ?? ''),
      };
      const anterior = doCep.current;
      doCep.current = novo;
      setDados((atual) => {
        // Campo que veio do CEP anterior é trocado (mesmo por vazio, nos CEPs de
        // cidade inteira). O que a pessoa digitou só é trocado se o CEP novo trouxer.
        const escolher = (campo: keyof typeof novo) =>
          novo[campo] || (atual[campo] === anterior[campo] ? '' : atual[campo]);
        return { ...atual, rua: escolher('rua'), bairro: escolher('bairro'), cidade: escolher('cidade'), uf: escolher('uf') };
      });
      // Campo que o CEP preencheu deixa de mostrar o erro de "preencha".
      setErros((atuais) => {
        const copia = { ...atuais };
        for (const campo of Object.keys(novo) as (keyof typeof novo)[]) if (novo[campo]) delete copia[campo];
        return copia;
      });
      setAvisoCep(`Endereço encontrado: ${endereco.localidade}, ${endereco.uf}.`);
    } catch {
      if (cepEmBusca.current === cep) {
        setAvisoCep('Não achamos esse CEP. Confira os números ou preencha o endereço à mão.');
      }
    }
  };

  const mudar = (campo: Campo, valor: string) => {
    const novo = mascaras[campo]?.(valor) ?? valor;
    setDados((atual) => ({ ...atual, [campo]: novo }));
    if (erros[campo]) {
      setErros((atuais) => {
        const copia = { ...atuais };
        delete copia[campo];
        return copia;
      });
    }
    if (campo === 'cep') {
      if (soDigitos(novo).length === 8) {
        void buscarCep(soDigitos(novo));
      } else {
        // CEP incompleto: a busca anterior não vale mais.
        cepEmBusca.current = '';
        setAvisoCep('');
      }
    }
  };

  const aplicarCupom = async () => {
    if (conferindoCupom) return;
    if (cupomDigitado.trim() === '') {
      setErroDoCupom('Digite o código do cupom.');
      return;
    }
    setErroDoCupom('');
    setConferindoCupom(true);
    try {
      const resposta = await enviarAoSite<RespostaDoCupom>('/api/cupom', { cupom: cupomDigitado });
      if (resposta.ok) {
        setCupom({ codigo: resposta.codigo, percentual: resposta.percentual });
        setCupomDigitado('');
      } else {
        setErroDoCupom(resposta.mensagem);
      }
    } catch {
      setErroDoCupom('Não deu para conferir o cupom agora. Tente de novo.');
    }
    setConferindoCupom(false);
  };

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    if (travado.current) return;
    const encontrados = validarPedido(dados, retirada);
    setErros(encontrados);
    setFalha('');

    setErroDoAceite(aceite ? '' : 'Marque que você aceita as políticas para continuar.');

    const primeiroComErro = Object.keys(encontrados)[0] ?? (aceite ? undefined : 'aceite');
    if (primeiroComErro) {
      formulario.current?.querySelector<HTMLElement>(`[name="${primeiroComErro}"]`)?.focus();
      return;
    }

    travado.current = true;
    iniciarEnvio(async () => {
      try {
        const resposta = await enviarAoSite<Resultado>('/api/pedido', {
          dados,
          itens: itens.map(({ slug, pesoG, quantidade }) => ({ slug, pesoG, quantidade })),
          entrega: entrega?.id,
          aceite,
          cupom: cupom?.codigo,
        });
        if (resposta.ok && resposta.pagamento !== 'indisponivel') {
          if (resposta.pagamento.url === undefined) {
            setAPagar({ ...resposta.pagamento, comprador: dados, sacola: assinaturaDaSacola(itens) });
          } else {
            // Vai para o checkout do Mercado Pago. O botão fica travado até a
            // página sair, para não criar dois pedidos.
            setRedirecionando(true);
            window.location.assign(resposta.pagamento.url);
            return;
          }
        } else if (resposta.ok) {
          setConferido({ ...resposta, sacola: assinaturaDaSacola(itens) });
        } else {
          if (resposta.esgotado) removerDaSacola(resposta.esgotado);
          // Cupom que venceu entre a conferência e o pedido: sai do resumo, para o total não enganar.
          if (resposta.cupomInvalido) setCupom(null);
          setErros(resposta.erros);
          setFalha(resposta.mensagem ?? 'Confira os campos marcados e tente de novo.');
        }
      } catch {
        setFalha(ERRO_GERAL);
      }
      travado.current = false;
    });
  };

  // Um só tratador para todos os campos: o nome do campo vem do próprio <input>.
  const aoDigitar = (evento: ChangeEvent<HTMLInputElement>) =>
    mudar(evento.target.name as Campo, evento.target.value);

  const campo = (nome: Campo) => ({ nome, value: dados[nome], erro: erros[nome] });

  // Se a sacola mudar, o pedido gravado já não vale: o formulário volta.
  if (aPagar && aPagar.sacola === assinaturaDaSacola(itens)) {
    return <PagamentoNoSite pedido={aPagar} aoVoltar={() => setAPagar(null)} />;
  }

  // Se a sacola mudou depois da conferência, o formulário volta.
  if (conferido && conferido.sacola === assinaturaDaSacola(itens)) {
    return (
      <section className={s.conferido} aria-labelledby="titulo-conferido">
        <h2 id="titulo-conferido" ref={tituloConferido} tabIndex={-1}>
          Pedido conferido
        </h2>
        <p>
          O pagamento online não está disponível agora. Para concluir, envie o pedido à Rosangela pelo
          WhatsApp: ela combina a entrega e o pagamento com você.
        </p>
        <ul className={s.linhas}>
          {conferido.itens.map((item) => (
            <li key={`${item.nome}-${item.pesoG}`}>
              <span>
                {item.quantidade}x {item.nome}, {item.pesoG} g
              </span>
              <strong>{formatarReais(item.precoCentavos * item.quantidade)}</strong>
            </li>
          ))}
        </ul>
        {conferido.cupom ? (
          <p className={s.linhaResumo}>
            <span>Cupom {conferido.cupom.codigo}</span>
            <span>-{formatarReais(conferido.cupom.descontoCentavos)}</span>
          </p>
        ) : null}
        <p className={s.total}>
          <span>Subtotal</span>
          <strong>{formatarReais(conferido.subtotalCentavos - (conferido.cupom?.descontoCentavos ?? 0))}</strong>
        </p>
        <div className={s.acoes}>
          <Botao externo href={linkWhatsApp(mensagemDaSacola(conferido.itens, retirada, conferido.cupom))}>
            <IconeWhatsApp />
            Enviar o pedido pelo WhatsApp
          </Botao>
          <Link href="/catalogo">Voltar ao catálogo</Link>
        </div>
      </section>
    );
  }

  if (!sacolaLida) {
    return <p className={s.aviso}>Carregando a sua sacola…</p>;
  }

  if (itens.length === 0) {
    return (
      <div className={s.vazia}>
        {/* Se o último pote saiu por ter esgotado, a explicação continua na tela. */}
        {falha ? (
          <p className={s.falha} role="alert">
            {falha}
          </p>
        ) : null}
        <p className="lead">Sua sacola está vazia.</p>
        <Botao href="/catalogo">Ver as geleias</Botao>
      </div>
    );
  }

  return (
    <form ref={formulario} className={s.formulario} onSubmit={enviar} noValidate>
      <div className={s.blocos}>
        <fieldset className={s.bloco}>
          <legend>
            <span className={s.passo} aria-hidden="true">
              1
            </span>
            Seus dados
          </legend>
          <CampoDeTexto {...campo('nome')} onChange={aoDigitar} rotulo="Nome completo" autoComplete="name" />
          <CampoDeTexto {...campo('email')} onChange={aoDigitar} rotulo="E-mail" type="email" autoComplete="email" inputMode="email" />
          <div className={s.dupla}>
            <CampoDeTexto
              {...campo('celular')} onChange={aoDigitar}
              rotulo="Celular (WhatsApp)"
              type="tel"
              autoComplete="tel-national"
              inputMode="tel"
              ajuda="A Rosangela pode te chamar por aqui se precisar combinar algo."
            />
            <CampoDeTexto
              {...campo('cpf')} onChange={aoDigitar}
              rotulo="CPF"
              inputMode="numeric"
              autoComplete="off"
              ajuda="Pedido pelo Mercado Pago e pela etiqueta de envio."
            />
          </div>
        </fieldset>

        <fieldset className={s.bloco}>
          <legend>
            <span className={s.passo} aria-hidden="true">
              2
            </span>
            Entrega
          </legend>
          <fieldset className={s.entregas}>
            <legend>Como você quer receber?</legend>
            <label className={s.entrega}>
              <input type="radio" name="receber" checked={!retirada} onChange={() => setRetirada(false)} />
              <span>
                Receber no endereço
                <small>Entrega da Rosangela ou transportadora</small>
              </span>
            </label>
            <label className={s.entrega}>
              <input type="radio" name="receber" checked={retirada} onChange={() => setRetirada(true)} />
              <span>
                {RETIRADA.nome}
                <small>Sem frete, em {LUGAR_DA_RETIRADA}</small>
              </span>
            </label>
          </fieldset>
          {retirada ? (
            <p className={s.nota}>{COMO_RETIRAR}</p>
          ) : (
            <>
              <CampoDeTexto
                {...campo('cep')} onChange={aoDigitar}
                className={s.curto}
                rotulo="CEP"
                inputMode="numeric"
                autoComplete="postal-code"
              />
              <p className={s.avisoCep} aria-live="polite">
                {avisoCep}
              </p>
              <div className={s.ruaNumero}>
                <CampoDeTexto {...campo('rua')} onChange={aoDigitar} rotulo="Rua" autoComplete="address-line1" />
                <CampoDeTexto {...campo('numero')} onChange={aoDigitar} rotulo="Número" autoComplete="off" />
              </div>
              <div className={s.dupla}>
                <CampoDeTexto
                  {...campo('complemento')} onChange={aoDigitar}
                  rotulo="Complemento (opcional)"
                  autoComplete="address-line2"
                />
                <CampoDeTexto {...campo('bairro')} onChange={aoDigitar} rotulo="Bairro" autoComplete="address-level3" />
              </div>
              <div className={s.cidadeUf}>
                <CampoDeTexto {...campo('cidade')} onChange={aoDigitar} rotulo="Cidade" autoComplete="address-level2" />
                <CampoDeTexto {...campo('uf')} onChange={aoDigitar} rotulo="Estado" autoComplete="address-level1" maxLength={2} />
              </div>
              <OpcoesDeEntrega frete={frete} escolhida={entrega?.id} aoEscolher={setEntregaEscolhida} />
            </>
          )}
        </fieldset>
      </div>

      <aside className={s.resumo} aria-labelledby="titulo-resumo">
        <h2 id="titulo-resumo">
          <span className={s.passo} aria-hidden="true">
            3
          </span>
          Revisão do pedido
        </h2>
        <ul className={s.linhas}>
          {itens.map((item) => (
            <li key={`${item.slug}-${item.pesoG}`}>
              <span>
                {item.quantidade}x {item.nome}, {item.pesoG} g
              </span>
              <strong>{formatarReais(item.precoCentavos * item.quantidade)}</strong>
            </li>
          ))}
        </ul>

        <div className={s.cupom}>
          {cupom ? (
            <p className={s.cupomAplicado} role="status">
              <span>
                Cupom <strong>{cupom.codigo}</strong> aplicado: {cupom.percentual}% de desconto nos potes.
              </span>
              <button type="button" className={s.cupomRemover} onClick={() => setCupom(null)}>
                Remover<span className="somente-leitor"> cupom {cupom.codigo}</span>
              </button>
            </p>
          ) : (
            <>
              <label htmlFor="campo-cupom">Cupom de desconto (opcional)</label>
              <div className={s.cupomLinha}>
                <input
                  id="campo-cupom"
                  value={cupomDigitado}
                  onChange={(evento) => {
                    setCupomDigitado(evento.target.value);
                    setErroDoCupom('');
                  }}
                  // Enter no campo aplica o cupom, em vez de enviar o pedido inteiro.
                  onKeyDown={(evento) => {
                    if (evento.key !== 'Enter') return;
                    evento.preventDefault();
                    void aplicarCupom();
                  }}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  maxLength={40}
                  aria-invalid={erroDoCupom ? true : undefined}
                  aria-describedby={erroDoCupom ? 'cupom-erro' : undefined}
                />
                <button type="button" className={s.cupomAplicar} onClick={() => void aplicarCupom()} disabled={conferindoCupom}>
                  {conferindoCupom ? 'Conferindo…' : 'Aplicar'}
                </button>
              </div>
              {erroDoCupom ? (
                <p id="cupom-erro" className={s.erro} role="alert">
                  {erroDoCupom}
                </p>
              ) : null}
            </>
          )}
        </div>

        {cupom ? (
          <p className={s.linhaResumo}>
            <span>Cupom {cupom.codigo}</span>
            <span>-{formatarReais(descontoDoCupom)}</span>
          </p>
        ) : null}
        <p className={s.linhaResumo}>
          <span>{retirada ? 'Retirada com a Rosangela' : `Frete${entrega ? ` (${entrega.nome})` : ''}`}</span>
          <span>
            {retirada
              ? 'sem frete'
              : entrega
              ? formatarReais(entrega.precoCentavos)
              : frete.situacao === 'cotando'
                ? 'calculando…'
                : frete.situacao === 'indisponivel'
                  ? 'a combinar'
                  : 'informe o CEP'}
          </span>
        </p>
        <p className={s.total} aria-live="polite">
          <span>{entrega ? 'Total' : 'Subtotal'}</span>
          <strong>{formatarReais(subtotalCentavos(itens) - descontoDoCupom + (entrega?.precoCentavos ?? 0))}</strong>
        </p>
        <p className={s.nota}>
          {retirada
            ? 'A Rosangela prepara o pedido em até 5 dias e te chama no WhatsApp para combinar a retirada.'
            : 'A Rosangela prepara o pedido em até 5 dias.'}
        </p>

        <div className={s.aceite}>
          <label>
            <input
              type="checkbox"
              name="aceite"
              checked={aceite}
              onChange={(evento) => {
                setAceite(evento.target.checked);
                setErroDoAceite('');
              }}
              aria-invalid={erroDoAceite ? true : undefined}
              aria-describedby={erroDoAceite ? 'aceite-erro' : undefined}
            />
            <span>
              Li e aceito a{' '}
              {/* Em nova aba, para o que já foi preenchido não se perder. */}
              <a href="/trocas-e-devolucoes" target="_blank">
                política de trocas<span className="somente-leitor"> (abre em nova aba)</span>
              </a>{' '}
              e a{' '}
              <a href="/privacidade" target="_blank">
                de privacidade<span className="somente-leitor"> (abre em nova aba)</span>
              </a>
              .
            </span>
          </label>
          {erroDoAceite ? (
            <p id="aceite-erro" className={s.erro}>
              {erroDoAceite}
            </p>
          ) : null}
        </div>

        {falha ? (
          <p className={s.falha} role="alert">
            {falha}
          </p>
        ) : null}

        <button
          type="submit"
          className={s.enviar}
          aria-busy={enviando}
          disabled={enviando || redirecionando || (!retirada && frete.situacao === 'cotando')}
        >
          {enviando || redirecionando
            ? 'Enviando…'
            : freteIndisponivel
              ? 'Continuar pelo WhatsApp'
              : 'Ir para o pagamento'}
        </button>
      </aside>
    </form>
  );
}
