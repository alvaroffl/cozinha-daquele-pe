// Roda no navegador: envia um JSON para um endereço do próprio site.

export async function enviarAoSite<T>(endereco: string, corpo: unknown): Promise<T> {
  const resposta = await fetch(endereco, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
  return (await resposta.json()) as T;
}
