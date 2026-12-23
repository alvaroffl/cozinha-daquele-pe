import { Mancha } from '@/components/ui/Mancha';
import s from './ComoPedir.module.css';

// Textos em specs/conteudo.md, seção 8. Só informações confirmadas pela Rosangela.
const caminhos = [
  {
    titulo: 'Pelo site',
    passos: [
      'Escolha os sabores e coloque na sacola.',
      'Informe o CEP e escolha a entrega.',
      'Pague com Pix ou cartão, pelo Mercado Pago.',
    ],
  },
  {
    titulo: 'Pelo WhatsApp',
    passos: [
      'Chame a Rosangela.',
      'Conte o que você quer.',
      'Combine entrega e pagamento na conversa. Lá também vale link de pagamento e dinheiro.',
    ],
  },
];

const informacoes = [
  ['Prazo', 'Até 5 dias entre o pedido e a entrega, ou o despacho para quem é de longe.'],
  [
    'Entrega',
    'Os pedidos saem de Três Rios. Entrega própria em Três Rios, Areal, Comendador Levy Gasparian, Sapucaia e Posse. Para as outras cidades, envio por transportadora, com o frete calculado no pedido e pago pelo cliente.',
  ],
  ['Pedido mínimo', 'Não tem.'],
  ['Sabores sazonais', 'Amora, mexirica, goiaba e pêssego só saem na época da fruta. Fora dela, ficam esgotados.'],
  ['Validade das geleias', '12 meses fechada, fora da geladeira. Depois de aberta, 30 dias na geladeira.'],
];

export function ComoPedir() {
  return (
    <section id="como-pedir" className={s.secao} data-progresso="entrada" aria-labelledby="titulo-como-pedir">
      <Mancha forma="canto" className={s.mancha} />
      <div className="conteudo">
        <div className={s.topo}>
          <p className="rotulo">Como pedir</p>
          <h2 id="titulo-como-pedir">Do jeito que for melhor para você</h2>
        </div>

        <div className={s.caminhos}>
          {caminhos.map((caminho) => (
            <div key={caminho.titulo} className={s.caminho}>
              <h3>{caminho.titulo}</h3>
              <ol className={s.passos}>
                {caminho.passos.map((passo, i) => (
                  <li key={passo}>
                    <span className={s.numero} aria-hidden="true">
                      {i + 1}
                    </span>
                    {passo}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>

        <dl className={s.informacoes}>
          {informacoes.map(([termo, descricao]) => (
            <div key={termo}>
              <dt className="rotulo">{termo}</dt>
              <dd>{descricao}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
