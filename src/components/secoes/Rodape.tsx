import Link from 'next/link';
import { IconeInstagram, IconeWhatsApp } from '@/components/marca/icones';
import { Logo } from '@/components/marca/Logo';
import { Avaliacoes } from '@/components/secoes/Avaliacoes';
import { VENDEDORA } from '@/lib/vendedora';
import { INSTAGRAM, linkWhatsApp, mensagemGenerica } from '@/lib/whatsapp';
import s from './Rodape.module.css';

export function Rodape() {
  return (
    <footer className={s.rodape}>
      <div className={`conteudo ${s.grade}`}>
        <div className={s.marca}>
          <Logo altura={96} />
          <p className={s.frase}>Feito com carinho em pequenos lotes.</p>
        </div>

        <nav aria-label="Rodapé">
          <ul className={s.lista}>
            <li>
              <Link href="/catalogo">Catálogo</Link>
            </li>
            <li>
              <Link href="/#historia">Nossa história</Link>
            </li>
            <li>
              <Link href="/#como-fazemos">Como fazemos</Link>
            </li>
            <li>
              <Link href="/#como-pedir">Como pedir</Link>
            </li>
            <li>
              <Link href="/privacidade">Política de privacidade</Link>
            </li>
            <li>
              <Link href="/trocas-e-devolucoes">Trocas e devoluções</Link>
            </li>
          </ul>
        </nav>

        {/* Só as logos, como no cabeçalho. O nome de cada uma fica para o leitor de tela. */}
        <ul className={s.redes}>
          <li>
            <a
              className={s.whatsapp}
              href={linkWhatsApp(mensagemGenerica)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp ${VENDEDORA.telefone} (abre em nova aba)`}
              title="WhatsApp"
            >
              <IconeWhatsApp />
            </a>
          </li>
          <li>
            <a
              className={s.instagram}
              href={INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram @d_aquele_pe (abre em nova aba)"
              title="Instagram"
            >
              <IconeInstagram />
            </a>
          </li>
        </ul>
      </div>

      <Avaliacoes />

      <address className={`conteudo ${s.vendedora}`}>
        {VENDEDORA.nome} · CNPJ {VENDEDORA.cnpj} · {VENDEDORA.cidade} ·{' '}
        <a href={`mailto:${VENDEDORA.email}`}>{VENDEDORA.email}</a>
      </address>
    </footer>
  );
}
