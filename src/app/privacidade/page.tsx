import type { Metadata } from 'next';
import { ContatoDaVendedora, Politica, type SecaoDaPolitica } from '@/components/secoes/Politica';

export const metadata: Metadata = {
  title: 'Política de privacidade',
  description: 'Quais dados o site da Cozinha D’aquele pé pede, para quê e o que você pode pedir sobre eles.',
};

const mensagem = 'Olá, Rosangela! Quero falar sobre os meus dados.';

// Texto com base na LGPD e no que o site faz de verdade. Mudou o que o site
// coleta ou com quem compartilha, muda aqui. Pendências em
// conteudo/politicas/privacidade.md.
const secoes: SecaoDaPolitica[] = [
  {
    id: 'quem-cuida',
    titulo: 'Quem cuida dos seus dados',
    conteudo: <ContatoDaVendedora mensagem={mensagem} />,
  },
  {
    id: 'quais-dados',
    titulo: 'Quais dados pedimos e por quê',
    conteudo: (
      <>
        <p>Na compra, na página de finalizar o pedido, o site pede:</p>
        <ul>
          <li>
            <strong>Nome:</strong> identificar o pedido, o pagamento e a entrega.
          </li>
          <li>
            <strong>E-mail:</strong> identificar o pagamento e falar com você sobre o pedido.
          </li>
          <li>
            <strong>Celular:</strong> combinar algo sobre a entrega, se precisar.
          </li>
          <li>
            <strong>CPF:</strong> pagamento e etiqueta de envio.
          </li>
          <li>
            <strong>Endereço:</strong> calcular o frete e entregar.
          </li>
          <li>
            <strong>Itens e valores do pedido:</strong> preparar o pedido e cumprir obrigações fiscais.
          </li>
        </ul>
        <p>Na avaliação da loja, o site pede:</p>
        <ul>
          <li>
            <strong>Nome:</strong> mostrar quem avaliou. No site aparecem só o primeiro nome e a inicial do
            sobrenome.
          </li>
          <li>
            <strong>Telefone:</strong> fica só com a Rosangela, para ela poder agradecer ou conferir uma avaliação.
            Nunca aparece no site.
          </li>
          <li>
            <strong>Estrelas, frases e comentário:</strong> aparecem no site, junto com o mês da avaliação, depois que a Rosangela confere.
          </li>
          <li>
            <strong>Foto, se você quiser mandar:</strong> aparece no site junto com a avaliação. Antes do envio, o
            site reduz a imagem e apaga os dados escondidos nela, como o lugar onde foi tirada.
          </li>
        </ul>
        <p>
          Usamos esses dados para cumprir a compra que você pediu (art. 7º, V, da Lei Geral de Proteção de
          Dados, Lei 13.709/2018) e obrigações legais (art. 7º, II). As avaliações são publicadas com o seu consentimento (art. 7º, I), e
          você pode pedir para tirar a sua a qualquer momento. Não usamos seus dados para propaganda
          e não vendemos dados para ninguém.
        </p>
      </>
    ),
  },
  {
    id: 'o-que-nao-coletamos',
    titulo: 'O que não coletamos',
    conteudo: (
      <ul>
        <li>
          Número, validade e código de segurança do cartão. Eles são digitados em campos do próprio Mercado Pago,
          dentro da tela de pagamento, vão direto para ele e nunca passam pelo site.
        </li>
        <li>Dados de ferramentas de análise de acessos ou de propaganda, que o site não usa.</li>
      </ul>
    ),
  },
  {
    id: 'com-quem',
    titulo: 'Com quem os dados são compartilhados',
    conteudo: (
      <>
        <p>Só com quem precisa deles para a compra funcionar:</p>
        <ul>
          <li>
            <strong>Mercado Pago:</strong> processa o pagamento. Recebe o nome, o e-mail, o CPF, o valor e os itens
            do pedido; no cartão, também o nome e o documento de quem é o titular,
            que o site não guarda. Para evitar fraudes, o formulário de pagamento dele também coleta informações
            do aparelho e da navegação nessa tela.
          </li>
          <li>
            <strong>ViaCEP:</strong> recebe o CEP para completar o endereço.
          </li>
          <li>
            <strong>Frenet e a transportadora escolhida:</strong> calculam o frete, entregam e informam o andamento pelo código de rastreio.
          </li>
          <li>
            <strong>Supabase:</strong> guarda os pedidos, as avaliações e as fotos delas.
          </li>
          <li>
            <strong>Hostinger:</strong> hospeda o site, mantém registros técnicos de acesso, como o endereço IP, e
            envia os e-mails sobre o pedido.
          </li>
        </ul>
        <p>
          Se você preferir pedir pelo WhatsApp, a conversa segue as regras do próprio WhatsApp. Alguns desses
          serviços podem guardar dados fora do Brasil, com as proteções exigidas pela lei.
        </p>
      </>
    ),
  },
  {
    id: 'navegador',
    titulo: 'O que fica no seu navegador',
    conteudo: (
      <p>
        A sua sacola e o sabor escolhido na página inicial ficam guardados no seu próprio navegador, para não
        sumirem enquanto você navega. O site não usa cookies de propaganda nem de análise. Na tela de pagamento, o
        Mercado Pago pode usar cookies e tecnologias parecidas dele para proteger a compra.
      </p>
    ),
  },
  {
    id: 'por-quanto-tempo',
    titulo: 'Por quanto tempo guardamos',
    conteudo: (
      <p>
        Os dados do pedido ficam guardados pelo tempo necessário para entregar a compra e cumprir as obrigações
        fiscais e de defesa do consumidor. Depois disso, são apagados ou deixam de identificar você.
      </p>
    ),
  },
  {
    id: 'seus-direitos',
    titulo: 'Seus direitos',
    conteudo: (
      <>
        <p>Você pode, a qualquer momento, pedir para:</p>
        <ul>
          <li>saber se temos dados seus e receber uma cópia deles;</li>
          <li>corrigir dados errados ou desatualizados;</li>
          <li>apagar ou anonimizar os dados que não precisam ser guardados por lei;</li>
          <li>levar os seus dados para outro fornecedor;</li>
          <li>saber com quem eles foram compartilhados.</li>
        </ul>
        <p>
          É só falar com a gente pelo e-mail ou pelo WhatsApp acima. O pedido de acesso aos dados é respondido em
          até 15 dias. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).
        </p>
      </>
    ),
  },
  {
    id: 'mudancas',
    titulo: 'Mudanças nesta política',
    conteudo: <p>Se esta política mudar, a data no alto da página muda junto.</p>,
  },
];

export default function Privacidade() {
  return (
    <Politica
      titulo="Política de privacidade"
      atualizada="22 de dezembro de 2026"
      introducao="A Cozinha D’aquele pé cuida dos seus dados com o mesmo cuidado que vai em cada pote."
      secoes={secoes}
    />
  );
}
