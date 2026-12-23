import type { Frete } from '@/components/loja/useFrete';
import { formatarReais } from '@/lib/dinheiro';
import s from './FormularioFinalizar.module.css';

type Props = {
  frete: Frete;
  escolhida?: string;
  aoEscolher: (id: string) => void;
};

const AVISOS = {
  semCep: 'Informe o CEP para ver o valor e o prazo da entrega.',
  cotando: 'Calculando o frete…',
  indisponivel:
    'Não deu para calcular o frete agora. Envie o pedido e combine a entrega com a Rosangela pelo WhatsApp.',
};

/** As formas de entrega do CEP, da mais barata para a mais cara. */
export function OpcoesDeEntrega({ frete, escolhida, aoEscolher }: Props) {
  if (frete.situacao !== 'pronto') {
    return (
      <p className={s.nota} aria-live="polite">
        {AVISOS[frete.situacao]}
      </p>
    );
  }
  return (
    <fieldset className={s.entregas}>
      <legend>Forma de entrega</legend>
      {frete.opcoes.map((opcao) => (
        <label key={opcao.id} className={s.entrega}>
          <input
            type="radio"
            name="entrega"
            value={opcao.id}
            checked={opcao.id === escolhida}
            onChange={() => aoEscolher(opcao.id)}
          />
          <span>
            {opcao.nome}
            <small>
              {opcao.prazoDias === null
                ? 'Dia combinado pelo WhatsApp'
                : `${opcao.prazoDias} ${opcao.prazoDias === 1 ? 'dia' : 'dias'} de entrega, depois do preparo`}
            </small>
          </span>
          <strong>{formatarReais(opcao.precoCentavos)}</strong>
        </label>
      ))}
    </fieldset>
  );
}
