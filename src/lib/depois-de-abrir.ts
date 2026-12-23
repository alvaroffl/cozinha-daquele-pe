import { useSyncExternalStore } from 'react';

// Diz quando a página já abriu e o navegador sossegou: a hora de buscar o que é
// pesado e não precisa vir na frente do texto (o pote em 3D).

/** No máximo isto depois de a página carregar, mesmo que o navegador siga ocupado. */
const ESPERA_MAXIMA_MS = 1200;

let aberta = false;
let marcada = false;
const ouvintes = new Set<() => void>();

function liberar() {
  aberta = true;
  ouvintes.forEach((avisar) => avisar());
}

function marcar() {
  if (marcada) return;
  marcada = true;
  const quandoSossegar = () => {
    // O Safari não tem requestIdleCallback.
    if ('requestIdleCallback' in window) requestIdleCallback(liberar, { timeout: ESPERA_MAXIMA_MS });
    else setTimeout(liberar, 200);
  };
  if (document.readyState === 'complete') quandoSossegar();
  else addEventListener('load', quandoSossegar, { once: true });
}

function assinar(avisar: () => void) {
  ouvintes.add(avisar);
  marcar();
  return () => {
    ouvintes.delete(avisar);
  };
}

export const useDepoisDeAbrir = () =>
  useSyncExternalStore(
    assinar,
    () => aberta,
    () => false,
  );
