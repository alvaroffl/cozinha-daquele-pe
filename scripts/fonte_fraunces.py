"""Gera a Fraunces enxuta do site (src/app/fontes/fraunces.woff2).

O site só usa a Fraunces com SOFT 50 e WONK 0, nos pesos 500 e 600
(specs/design.md, seção de tipografia). A fonte completa do Google traz os
eixos inteiros e pesa 121 KB; fixando os eixos que não mudam, fica com 54 KB
e o mesmo desenho. O eixo opsz continua, para o tamanho óptico automático.

Uso: python scripts/fonte_fraunces.py
"""

import io
import urllib.request
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

RAIZ = Path(__file__).resolve().parent.parent
DESTINO = RAIZ / 'src' / 'app' / 'fontes' / 'fraunces.woff2'
CSS = (
    'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT,WONK'
    '@9..144,100..900,0..100,0..1&display=swap'
)
# Sem um navegador moderno no User-Agent, o Google devolve TTF em vez de WOFF2.
NAVEGADOR = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36'


def baixar(url: str) -> bytes:
    pedido = urllib.request.Request(url, headers={'User-Agent': NAVEGADOR})
    with urllib.request.urlopen(pedido) as resposta:
        return resposta.read()


def main() -> None:
    css = baixar(CSS).decode()
    # O bloco "latin" cobre o português inteiro.
    bloco = css.split('/* latin */')[1]
    url = bloco.split('url(')[1].split(')')[0]
    fonte = TTFont(io.BytesIO(baixar(url)))
    enxuta = instancer.instantiateVariableFont(fonte, {'wght': (500, 600), 'SOFT': 50, 'WONK': 0})
    enxuta.flavor = 'woff2'
    enxuta.save(DESTINO)
    print(f'{DESTINO.relative_to(RAIZ)}: {DESTINO.stat().st_size // 1024} KB')


if __name__ == '__main__':
    main()
