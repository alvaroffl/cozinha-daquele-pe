import type { Metadata } from 'next';
import { ContatoDaVendedora, Politica, type SecaoDaPolitica } from '@/components/secoes/Politica';

export const metadata: Metadata = {
  title: 'Trocas e devoluções',
  description: 'Como desistir de uma compra ou trocar um pote da Cozinha D’aquele pé.',
};

const mensagem = 'Olá, Rosangela! Quero falar sobre a troca ou devolução do meu pedido.';

// Só o que o Código de Defesa do Consumidor garante. As regras próprias da
// Rosangela ainda faltam (conteudo/politicas/trocas-e-devolucoes.md).
const secoes: SecaoDaPolitica[] = [
  {
    id: 'desistencia',
    titulo: 'Desistiu da compra',
    conteudo: (
      <>
        <p>
          Quem compra pela internet pode desistir em até <strong>7 dias corridos</strong> depois de receber o
          pedido (Código de Defesa do Consumidor, art. 49).
        </p>
        <ul>
          <li>Avise pelo WhatsApp ou pelo e-mail, com o código do pedido.</li>
          <li>Como é alimento, guarde o pote do jeito que chegou até a devolução.</li>
          <li>A gente combina com você como o pote volta. A devolução não tem custo para você.</li>
          <li>O valor pago, incluindo o frete, é devolvido.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'problema',
    titulo: 'O pote chegou com problema',
    conteudo: (
      <>
        <p>
          Pote quebrado, vazando, com a tampa estufada ou diferente do que você comprou: fale com a gente e mande
          uma foto do pote e da embalagem. Não consuma o produto.
        </p>
        <ul>
          <li>
            Você tem até <strong>30 dias</strong> depois de receber para reclamar de um problema aparente (art. 26).
          </li>
          <li>
            Se o problema só aparecer depois, como cheiro, cor ou textura estranhos ao abrir, o prazo conta a
            partir do momento em que ele aparece.
          </li>
          <li>Você pode pedir um pote novo ou o dinheiro de volta (art. 18), sem custo.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'nao-chegou',
    titulo: 'O pedido não chegou',
    conteudo: (
      <p>
        Se o prazo de entrega passou, fale com a gente com o código do pedido. A gente acompanha o envio e resolve
        com você.
      </p>
    ),
  },
  {
    id: 'contato',
    titulo: 'Contato',
    conteudo: <ContatoDaVendedora mensagem={mensagem} />,
  },
];

export default function TrocasEDevolucoes() {
  return (
    <Politica
      titulo="Trocas e devoluções"
      atualizada="1º de dezembro de 2026"
      introducao="Cada pote sai da cozinha da Rosangela com cuidado. Se algo não sair como você esperava, a gente resolve junto."
      secoes={secoes}
    />
  );
}
