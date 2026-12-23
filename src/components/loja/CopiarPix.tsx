'use client';

import { useState } from 'react';
import s from './PagamentoNoSite.module.css';

/** O "Pix copia e cola", com o botão de copiar. Sem a área de transferência, a pessoa seleciona o texto. */
export function CopiarPix({ codigo }: { codigo: string }) {
  const [aviso, setAviso] = useState('');

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(codigo);
      setAviso('Código copiado. Cole no app do seu banco, em Pix copia e cola.');
    } catch {
      setAviso('Não deu para copiar sozinho. Toque no código, segure e escolha copiar.');
    }
  };

  return (
    <>
      <textarea className={s.codigoPix} readOnly rows={3} value={codigo} aria-label="Código Pix copia e cola" onFocus={(e) => e.target.select()} />
      <button type="button" className={s.copiar} onClick={copiar}>
        Copiar código Pix
      </button>
      <p className={s.nota} role="status">
        {aviso}
      </p>
    </>
  );
}
