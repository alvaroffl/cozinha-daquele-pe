import { IconeInstagram, IconeWhatsApp } from '@/components/marca/icones';
import { Logo } from '@/components/marca/Logo';
import { Botao } from '@/components/ui/Botao';
import { Mancha } from '@/components/ui/Mancha';
import { INSTAGRAM, linkWhatsApp, mensagemGenerica } from '@/lib/whatsapp';
import s from './ChamadaFinal.module.css';

// Texto em specs/conteudo.md, seção 9.
export function ChamadaFinal() {
  return (
    <section className={s.secao} data-progresso="entrada" aria-labelledby="titulo-chamada">
      <Mancha forma="escorrida" className={s.mancha} />
      <div className={`conteudo ${s.centro}`}>
        <Logo altura={140} />
        <h2 id="titulo-chamada">Qual vai ser o seu sabor do mês?</h2>
        <p className="lead">
          Tem cliente que pede um sabor diferente todo mês. Escolha o seu, ou chame a Rosangela para uma
          sugestão.
        </p>
        <div className={s.botoes}>
          <Botao externo href={linkWhatsApp(mensagemGenerica)}>
            <IconeWhatsApp />
            Falar com a Rosangela
          </Botao>
          <Botao externo variante="secundario" href={INSTAGRAM}>
            <IconeInstagram />
            Seguir no Instagram
          </Botao>
        </div>
      </div>
    </section>
  );
}
