'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { IconeWhatsApp } from '@/components/marca/icones';
import { Botao } from '@/components/ui/Botao';
import type { ResultadoDoPagamento } from '@/lib/cobrar-pedido';
import { formatarReais } from '@/lib/dinheiro';
import { enviarAoSite } from '@/lib/enviar-ao-site';
import { soDigitos, type DadosDoPedido } from '@/lib/validacao';
import { linkWhatsApp } from '@/lib/whatsapp';
import s from './PagamentoNoSite.module.css';

export type PedidoAPagar = {
  codigo: string;
  totalCentavos: number;
  parcelas: number;
  email: string;
  /** O que a pessoa já preencheu: o formulário do Mercado Pago não pergunta de novo. */
  comprador: DadosDoPedido;
};

/** Os dados do formulário no formato que o Mercado Pago espera. */
function pagador(email: string, dados: DadosDoPedido) {
  const [firstName, ...resto] = dados.nome.trim().split(/\s+/);
  return {
    email,
    // A loja vende para pessoa física.
    entityType: 'individual',
    firstName,
    lastName: resto.join(' '),
    identification: { type: 'CPF', number: soDigitos(dados.cpf) },
  };
}

type Controle = { unmount: () => void };
type MercadoPagoSdk = new (
  chave: string,
  opcoes: { locale: string },
) => {
  bricks: () => { create: (tipo: 'payment', alvo: string, configuracao: object) => Promise<Controle> };
};

declare global {
  interface Window {
    MercadoPago?: MercadoPagoSdk;
    /** Identificação do aparelho, criada pelo próprio SDK do Mercado Pago. */
    MP_DEVICE_SESSION_ID?: string;
  }
}

const SDK = 'https://sdk.mercadopago.com/js/v2';
const ALVO = 'formulario-de-pagamento';

let carregando: Promise<MercadoPagoSdk> | null = null;

/** Carrega o SDK do Mercado Pago uma vez só, e só nesta tela. */
function carregarSdk(): Promise<MercadoPagoSdk> {
  if (window.MercadoPago) return Promise.resolve(window.MercadoPago);
  carregando ??= new Promise<MercadoPagoSdk>((resolver, falhar) => {
    const script = document.createElement('script');
    script.src = SDK;
    script.async = true;
    script.onload = () => (window.MercadoPago ? resolver(window.MercadoPago) : falhar(new Error('SDK vazio')));
    script.onerror = () => {
      script.remove();
      falhar(new Error('SDK não carregou'));
    };
    document.head.append(script);
  }).catch((erro) => {
    carregando = null;
    throw erro;
  });
  return carregando;
}

/**
 * O pagamento dentro do site, com o formulário do Mercado Pago (Payment Brick):
 * Pix e cartão. O número do cartão é digitado em campos do próprio
 * Mercado Pago e não passa pelo site.
 */
export function PagamentoNoSite({ pedido, aoVoltar }: { pedido: PedidoAPagar; aoVoltar: () => void }) {
  const router = useRouter();
  const titulo = useRef<HTMLHeadingElement>(null);
  const [estado, setEstado] = useState<'carregando' | 'pronto' | 'falhou'>('carregando');
  const [recusa, setRecusa] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const { codigo, totalCentavos, parcelas, email, comprador } = pedido;

  useEffect(() => {
    titulo.current?.focus();
  }, []);

  useEffect(() => {
    let saiu = false;
    let controle: Controle | undefined;

    const montar = async () => {
      const Sdk = await carregarSdk();
      if (saiu) return;
      const mp = new Sdk(process.env.NEXT_PUBLIC_MP_PUBLIC_KEY!, { locale: 'pt-BR' });
      const criado = await mp.bricks().create('payment', ALVO, {
        initialization: { amount: totalCentavos / 100, payer: pagador(email, comprador) },
        customization: {
          paymentMethods: {
            bankTransfer: 'all',
            creditCard: 'all',
            // Sem "ticket": a loja não aceita boleto.
            debitCard: 'all',
            maxInstallments: parcelas,
          },
          visual: {
            style: {
              theme: 'default',
              customVariables: {
                baseColor: '#55704f',
                formBackgroundColor: '#fbf6ec',
                textPrimaryColor: '#4a3426',
                textSecondaryColor: '#6e5443',
              },
            },
          },
        },
        callbacks: {
          onReady: () => {
            if (!saiu) setEstado('pronto');
          },
          onSubmit: async ({ formData, selectedPaymentMethod }: { formData: object; selectedPaymentMethod?: string }) => {
            setRecusa('');
            // A cobrança precisa saber se o cartão é de crédito ou de débito.
            const escolha = { ...formData, tipo_do_cartao: selectedPaymentMethod };
            const resultado = await enviarAoSite<ResultadoDoPagamento>('/api/pagamento', {
              codigo,
              escolha,
              aparelho: window.MP_DEVICE_SESSION_ID,
            }).catch(() => ({
              ok: false as const,
              mensagem: 'Não deu para enviar. Confira a internet e tente de novo.',
            }));
            if (resultado.ok) {
              router.push(`/pedido/${codigo}?status=${resultado.situacao}&site=1`);
              return;
            }
            setRecusa(resultado.mensagem);
            // Um cartão recusado gasta o código dele: o formulário é refeito.
            setEstado('carregando');
            setTentativa((n) => n + 1);
            throw new Error('recusado');
          },
          onError: (erro: unknown) => {
            console.error('Formulário de pagamento:', erro);
          },
        },
      });
      if (saiu) criado.unmount();
      else controle = criado;
    };

    montar().catch(() => {
      if (!saiu) setEstado('falhou');
    });

    return () => {
      saiu = true;
      controle?.unmount();
    };
  }, [codigo, totalCentavos, parcelas, email, comprador, tentativa, router]);

  return (
    <section className={s.pagamento} aria-labelledby="titulo-pagamento">
      <h2 id="titulo-pagamento" ref={titulo} tabIndex={-1} className={s.titulo}>
        Pagamento
      </h2>
      <p className={s.resumo}>
        Pedido <strong>{codigo}</strong> · Total <strong>{formatarReais(totalCentavos)}</strong>
      </p>

      {recusa ? (
        <p className={s.recusa} role="alert">
          {recusa}
        </p>
      ) : null}

      {estado === 'carregando' ? (
        <p className={s.nota} aria-live="polite">
          Carregando as formas de pagamento…
        </p>
      ) : null}

      {estado === 'falhou' ? (
        <div className={s.falha} role="alert">
          <p>Não deu para abrir o pagamento. Confira a internet ou combine o pagamento com a Rosangela.</p>
          <button type="button" className={s.voltar} onClick={() => { setEstado('carregando'); setTentativa((n) => n + 1); }}>
            Tentar de novo
          </button>
          <Botao externo href={linkWhatsApp(`Olá, Rosangela! Quero pagar o pedido ${codigo}.`)}>
            <IconeWhatsApp />
            Falar no WhatsApp
          </Botao>
        </div>
      ) : null}

      {/* O Mercado Pago desenha o formulário aqui dentro. */}
      <div key={tentativa} id={ALVO} className={s.formulario} />

      <p className={s.nota}>O número, a validade e o código do cartão vão direto para o Mercado Pago e não passam pelo nosso site.</p>
      <button type="button" className={s.voltar} onClick={aoVoltar}>
        Voltar e corrigir os dados
      </button>
    </section>
  );
}
