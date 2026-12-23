'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import {
  FRASES_PRONTAS,
  LIMITE_DO_COMENTARIO,
  validarAvaliacao,
  type ErrosDaAvaliacao,
} from '@/lib/avaliacoes';
import type { ResultadoDaAvaliacao } from '@/lib/receber-avaliacao';
import { reduzirFoto } from '@/lib/reduzir-foto';
import { formatarCelular } from '@/lib/validacao';
import s from './Avaliacoes.module.css';

const NOMES_DAS_ESTRELAS = ['Ruim', 'Regular', 'Bom', 'Muito bom', 'Excelente'];

/** O botão "Avaliar" e a janela com o formulário. */
export function FormularioAvaliacao() {
  const router = useRouter();
  const janela = useRef<HTMLDialogElement>(null);
  const formulario = useRef<HTMLFormElement>(null);
  const abertoEm = useRef(0);
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [estrelas, setEstrelas] = useState(0);
  const [frases, setFrases] = useState<string[]>([]);
  const [comentario, setComentario] = useState('');
  const [foto, setFoto] = useState<{ arquivo: Blob; previa: string } | null>(null);
  const [preparando, setPreparando] = useState(false);
  const seletorDeFoto = useRef<HTMLInputElement>(null);
  const [erros, setErros] = useState<ErrosDaAvaliacao>({});
  const [falha, setFalha] = useState('');
  const [enviada, setEnviada] = useState(false);
  const [enviando, iniciar] = useTransition();

  // A janela fica no rodapé de todas as páginas: se a pessoa voltar de página, ela fecha.
  const caminho = usePathname();
  useEffect(() => {
    janela.current?.close();
  }, [caminho]);

  const abrir = () => {
    abertoEm.current = Date.now();
    setEnviada(false);
    setFalha('');
    janela.current?.showModal();
  };
  const fechar = () => janela.current?.close();

  const alternarFrase = (frase: string) =>
    setFrases((atuais) => (atuais.includes(frase) ? atuais.filter((f) => f !== frase) : [...atuais, frase]));

  // A prévia ocupa memória até ser liberada.
  useEffect(
    () => () => {
      if (foto) URL.revokeObjectURL(foto.previa);
    },
    [foto],
  );

  const escolherFoto = async (arquivo: File | undefined) => {
    if (!arquivo) return;
    setErros((atuais) => ({ ...atuais, foto: undefined }));
    setPreparando(true);
    try {
      const reduzida = await reduzirFoto(arquivo);
      setFoto({ arquivo: reduzida, previa: URL.createObjectURL(reduzida) });
    } catch {
      setFoto(null);
      setErros((atuais) => ({ ...atuais, foto: 'Não deu para abrir essa foto. Escolha outra.' }));
    } finally {
      setPreparando(false);
    }
  };

  const tirarFoto = () => {
    setFoto(null);
    setErros((atuais) => ({ ...atuais, foto: undefined }));
    seletorDeFoto.current?.focus();
  };

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (enviando || preparando) return;
    const dados = { nome, telefone, estrelas, frases, comentario };
    const encontrados = validarAvaliacao(dados);
    setErros(encontrados);
    setFalha('');
    const primeiro = Object.keys(encontrados)[0];
    if (primeiro) {
      formulario.current?.querySelector<HTMLElement>(`[name="${primeiro}"]`)?.focus();
      return;
    }
    const armadilha = new FormData(evento.currentTarget).get('nao_preencher');
    const envio = new FormData();
    if (foto) envio.set('foto', foto.arquivo, 'foto.jpg');
    iniciar(async () => {
      try {
        // O tempo é medido no próprio aparelho: o relógio dele pode estar errado.
        envio.set('dados', JSON.stringify({ ...dados, armadilha, tempoMs: Date.now() - abertoEm.current }));
        const retorno = await fetch('/api/avaliacoes', { method: 'POST', body: envio });
        if (!retorno.ok) {
          setFalha(`Não deu para enviar agora (erro ${retorno.status}). Tente de novo em instantes.`);
          return;
        }
        const resposta = (await retorno.json()) as ResultadoDaAvaliacao;
        if (resposta.ok) {
          setEnviada(true);
          setNome('');
          setTelefone('');
          setEstrelas(0);
          setFrases([]);
          setComentario('');
          setFoto(null);
          router.refresh();
        } else {
          setErros(resposta.erros);
          setFalha(resposta.mensagem ?? 'Confira os campos marcados.');
        }
      } catch {
        setFalha('Não deu para enviar agora. Confira a internet e tente de novo.');
      }
    });
  };

  return (
    <>
      <button type="button" className={s.avaliar} onClick={abrir}>
        Avaliar
      </button>

      <dialog
        ref={janela}
        className={s.janela}
        aria-labelledby="titulo-avaliar"
        onClick={(evento) => {
          // Toque no fundo escuro fecha.
          if (evento.target === janela.current) fechar();
        }}
      >
        <div className={s.caixa}>
          <button type="button" className={s.fechar} onClick={fechar} aria-label="Fechar">
            <span aria-hidden="true">×</span>
          </button>

          {enviada ? (
            <div className={s.obrigada} role="status">
              <h2 id="titulo-avaliar">Obrigada pela avaliação!</h2>
              <p>A Rosangela vai adorar ler. A sua avaliação aparece no site depois que ela conferir.</p>
              <button type="button" className={s.enviar} onClick={fechar}>
                Fechar
              </button>
            </div>
          ) : (
            <form ref={formulario} className={s.formulario} onSubmit={enviar} noValidate>
              <h2 id="titulo-avaliar">Avaliar a Cozinha D’aquele pé</h2>

              <fieldset className={s.grupo}>
                <legend>Quantas estrelas?</legend>
                <div className={s.escolhaDeEstrelas}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <label key={n} className={s.estrela} data-cheia={n <= estrelas}>
                      <input
                        type="radio"
                        name="estrelas"
                        value={n}
                        checked={estrelas === n}
                        onChange={() => {
                          setEstrelas(n);
                          setErros((atuais) => ({ ...atuais, estrelas: undefined }));
                        }}
                        aria-describedby={erros.estrelas ? 'erro-estrelas' : undefined}
                      />
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5-4.8-4.5 6.5-.8z" />
                      </svg>
                      <span className="somente-leitor">
                        {n} {n === 1 ? 'estrela' : 'estrelas'}: {NOMES_DAS_ESTRELAS[n - 1]}
                      </span>
                    </label>
                  ))}
                </div>
                <p className={s.nomeDaNota} aria-hidden="true">
                  {estrelas ? NOMES_DAS_ESTRELAS[estrelas - 1] : 'Toque nas estrelas'}
                </p>
                {erros.estrelas ? (
                  <p id="erro-estrelas" className={s.erro}>
                    {erros.estrelas}
                  </p>
                ) : null}
              </fieldset>

              <fieldset className={s.grupo}>
                <legend>Do que você mais gostou? (opcional)</legend>
                <div className={s.frases}>
                  {FRASES_PRONTAS.map((frase) => (
                    <button
                      key={frase}
                      type="button"
                      className={s.frase}
                      aria-pressed={frases.includes(frase)}
                      onClick={() => alternarFrase(frase)}
                    >
                      {frase}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className={s.campo}>
                <label htmlFor="avaliacao-comentario">Quer contar mais? (opcional)</label>
                <textarea
                  id="avaliacao-comentario"
                  name="comentario"
                  rows={3}
                  maxLength={LIMITE_DO_COMENTARIO}
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  aria-invalid={erros.comentario ? true : undefined}
                  aria-describedby="avaliacao-contador"
                />
                <p id="avaliacao-contador" className={s.ajuda}>
                  {erros.comentario ? (
                    <span className={s.erro}>{erros.comentario}</span>
                  ) : (
                    `${comentario.length} de ${LIMITE_DO_COMENTARIO}`
                  )}
                </p>
              </div>

              <div className={s.campo}>
                <span className={s.rotulo} id="avaliacao-foto-rotulo">
                  Foto do produto que você recebeu (opcional)
                </span>
                <div className={s.linhaDaFoto}>
                  {foto ? <Image className={s.previa} src={foto.previa} alt="Foto escolhida" width={88} height={88} /> : null}
                  <label className={s.escolherFoto}>
                    <input
                      ref={seletorDeFoto}
                      type="file"
                      name="foto"
                      accept="image/jpeg,image/png,image/webp"
                      className="somente-leitor"
                      aria-describedby="avaliacao-foto-ajuda"
                      onChange={(e) => {
                        void escolherFoto(e.target.files?.[0]);
                        // Permite escolher de novo a mesma foto.
                        e.target.value = '';
                      }}
                    />
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4z" />
                      <circle cx="12" cy="13" r="3.4" />
                    </svg>
                    {preparando ? 'Preparando…' : foto ? 'Trocar foto' : 'Adicionar foto'}
                  </label>
                  {foto ? (
                    <button type="button" className={s.tirarFoto} onClick={tirarFoto}>
                      Remover
                    </button>
                  ) : null}
                </div>
                <p id="avaliacao-foto-ajuda" className={erros.foto ? s.erro : s.ajuda} aria-live="polite">
                  {erros.foto ?? 'A foto aparece no site junto com a sua avaliação, depois que a Rosangela conferir.'}
                </p>
              </div>

              <div className={s.campo}>
                <label htmlFor="avaliacao-nome">Seu nome</label>
                <input
                  id="avaliacao-nome"
                  name="nome"
                  autoComplete="name"
                  maxLength={60}
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  aria-invalid={erros.nome ? true : undefined}
                  aria-describedby="avaliacao-nome-ajuda"
                />
                <p id="avaliacao-nome-ajuda" className={erros.nome ? s.erro : s.ajuda}>
                  {erros.nome ?? 'No site aparece só o primeiro nome e a inicial do sobrenome.'}
                </p>
              </div>

              <div className={s.campo}>
                <label htmlFor="avaliacao-telefone">Seu telefone (WhatsApp)</label>
                <input
                  id="avaliacao-telefone"
                  name="telefone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  value={telefone}
                  onChange={(e) => setTelefone(formatarCelular(e.target.value))}
                  aria-invalid={erros.telefone ? true : undefined}
                  aria-describedby="avaliacao-telefone-ajuda"
                />
                <p id="avaliacao-telefone-ajuda" className={erros.telefone ? s.erro : s.ajuda}>
                  {erros.telefone ?? 'Não aparece no site. Fica só com a Rosangela, se ela quiser agradecer.'}
                </p>
              </div>

              {/* Campo escondido: pessoas não veem; robôs preenchem. */}
              <div className={s.escondido} aria-hidden="true">
                <label htmlFor="avaliacao-extra">Deixe este campo vazio</label>
                <input id="avaliacao-extra" name="nao_preencher" tabIndex={-1} autoComplete="off" />
              </div>

              <p className={s.ajuda}>
                Ao enviar, você concorda com a{' '}
                <Link href="/privacidade" onClick={fechar}>
                  política de privacidade
                </Link>
                .
              </p>

              {falha ? (
                <p className={s.erro} role="alert">
                  {falha}
                </p>
              ) : null}

              <button type="submit" className={s.enviar} aria-busy={enviando} disabled={enviando || preparando}>
                {enviando ? 'Enviando…' : 'Enviar avaliação'}
              </button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
