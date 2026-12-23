// Deixa o Node rodar os arquivos .ts do site nos testes, sem biblioteca nova:
// resolve o atalho "@/" para src/ e converte TypeScript com o compilador que o
// projeto já usa. Uso: node --import ./testes/carregar.mjs --test testes/

import { existsSync, readFileSync } from 'node:fs';
import { createRequire, registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const exigir = createRequire(`${raiz}package.json`);
const ts = exigir('typescript');

const comExtensao = (base) => [`${base}.ts`, `${base}.tsx`, base].find((caminho) => existsSync(caminho));

registerHooks({
  resolve(especificador, contexto, proximo) {
    if (especificador.startsWith('@/')) {
      const arquivo = comExtensao(`${raiz}src/${especificador.slice(2)}`);
      if (arquivo) return { url: pathToFileURL(arquivo).href, shortCircuit: true };
    }
    // Pacotes do Next sem "exports" (ex.: next/headers): tenta com ".js".
    if (especificador.startsWith('next/') && !especificador.endsWith('.js')) {
      try {
        return proximo(especificador, contexto);
      } catch {
        return proximo(`${especificador}.js`, contexto);
      }
    }
    // Imports relativos sem extensão, como o Next aceita.
    if (especificador.startsWith('.') && contexto.parentURL?.endsWith('.ts')) {
      const arquivo = comExtensao(fileURLToPath(new URL(especificador, contexto.parentURL)));
      if (arquivo) return { url: pathToFileURL(arquivo).href, shortCircuit: true };
    }
    return proximo(especificador, contexto);
  },
  load(url, contexto, proximo) {
    // O Next aceita importar JSON sem dizer o tipo.
    if (url.endsWith('.json') && url.startsWith(pathToFileURL(raiz).href) && !url.includes('node_modules')) {
      const source = `export default ${readFileSync(fileURLToPath(url), 'utf8')};`;
      return { format: 'module', source, shortCircuit: true };
    }
    if (url.endsWith('.ts')) {
      const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      });
      return { format: 'module', source: outputText, shortCircuit: true };
    }
    return proximo(url, contexto);
  },
});
