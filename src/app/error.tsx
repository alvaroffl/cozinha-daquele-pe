'use client';

import { IconeWhatsApp } from '@/components/marca/icones';
import { Botao } from '@/components/ui/Botao';
import { linkWhatsApp, mensagemGenerica } from '@/lib/whatsapp';
import s from './aviso.module.css';

/** Quando uma página quebra, a cliente ainda tem como tentar de novo ou pedir pelo WhatsApp. */
export default function Erro({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className={`conteudo ${s.aviso}`}>
      <p className="rotulo">Algo deu errado</p>
      <h1 className={s.titulo}>Não deu para abrir esta página</h1>
      <p className={s.texto}>
        O problema foi do nosso lado. Tente de novo em instantes ou faça o pedido pelo WhatsApp.
      </p>
      <div className={s.acoes}>
        <button type="button" className={s.tentar} onClick={() => retry()}>
          Tentar de novo
        </button>
        <Botao externo variante="secundario" href={linkWhatsApp(mensagemGenerica)}>
          <IconeWhatsApp />
          Falar com a Rosangela
        </Botao>
      </div>
    </div>
  );
}
