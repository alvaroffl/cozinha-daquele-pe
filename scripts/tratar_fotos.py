"""Trata as fotos provisórias dos produtos para o site.

Lê as fotos originais de `meus-produtos/` e grava em `imagens-site/`:

- Foto principal de cada produto: recorte 1:1 com o pote centralizado,
  ocupando cerca de 60% da altura (specs/design.md, seção 12).
- Demais fotos da galeria: enquadramento original (já são quadradas).
- Todas: leve ajuste de temperatura para unificar a cor, um pouco menos de
  saturação e exportação em WebP com 600px e com a largura máxima de 1024px,
  sem ampliar. Os metadados (EXIF) não são copiados.

Também grava, para cada foto de produto, uma miniatura de 160px (o centro da
foto, mais fechado no pote), usada nas bolinhas de escolher o sabor, e o
`imagens-site/fotos.json`, com largura e altura de cada arquivo.

Uso (na raiz do projeto):
    python scripts/tratar_fotos.py
"""

import json
from pathlib import Path

from PIL import Image, ImageChops, ImageEnhance, ImageOps, ImageStat

RAIZ = Path(__file__).resolve().parent.parent
ORIGEM = RAIZ / "meus-produtos"
DESTINO = RAIZ / "imagens-site"

LARGURAS = (600, 1024)
QUALIDADE_WEBP = 80
POTE_NA_ALTURA = 0.60  # fração da altura da foto ocupada pelo pote
POTE_NA_LARGURA = 0.80  # limite para fotos com mais de um pote lado a lado
BRANCO_QUENTE = (1.0, 0.965, 0.90)  # proporção R:G:B dos tons neutros depois do ajuste
FORCA_TEMPERATURA = 0.5  # 0 mantém a cor original, 1 leva os neutros até o alvo
LIMITE_GANHO = 0.08  # ajuste máximo por canal (8%)
SATURACAO = 0.93
MINIATURA = 160  # lado da miniatura das bolinhas de sabor
MINIATURA_RECORTE = 0.74  # fração central da foto que vai para a miniatura

# Posição do pote nas fotos principais, em frações da imagem, medida à mão:
# (centro x, topo, base, largura do grupo de potes).
PRINCIPAIS = {
    "caponata-berinjela/caponata-berinjela-frente-legumes.jpg": (0.31, 0.34, 0.94, 0.31),
    "geleia-artesanal-frutas-vermelhas/geleia-artesanal-frutas-vermelhas-frente-frutas-frescas.jpg": (0.50, 0.26, 0.75, 0.37),
    "geleia-frutas-amarelas/geleia-frutas-amarelas-frente-pao-cafe.jpg": (0.505, 0.26, 0.76, 0.35),
    "geleia-laranja-baia-premium/geleia-laranja-baia-premium-frente-laranjas-canela.jpg": (0.505, 0.295, 0.755, 0.39),
    # Provisória gerada por IA, sem rótulo (exceção aceita por Lisboa em 2026-11-24).
    "geleia-laranja-baia-casquinhas/geleia-laranja-baia-casquinhas-frente-mesa-ia.jpg": (0.517, 0.278, 0.75, 0.70),
    "geleia-limao-siciliano-pimenta/geleia-limao-siciliano-pimenta-frente-limoes.jpg": (0.50, 0.225, 0.825, 0.48),
    "geleia-manga-cardamomo-gengibre/geleia-manga-cardamomo-gengibre-dupla-pao-mangas.jpg": (0.54, 0.38, 0.76, 0.53),
    "geleia-mexirica/geleia-mexirica-frente-tigela-frutas.jpg": (0.495, 0.375, 0.785, 0.36),
    "geleia-pimenta-agridoce/geleia-pimenta-agridoce-frente-colheres-cobre.jpg": (0.505, 0.275, 0.76, 0.37),
    "tomate-cereja-confitado/tomate-cereja-confitado-frente-pao-alecrim.jpg": (0.415, 0.195, 0.74, 0.37),
}

# Fotos que não vão para o site, com o motivo.
EXCLUIDAS = {
    "geleia-frutas-amarelas/geleia-frutas-amarelas-frente-pao-cafe.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-mexirica/geleia-mexirica-frente-tigela-frutas.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-laranja-baia-casquinhas/geleia-laranja-baia-casquinhas-frente-mesa-ia.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-manga-cardamomo-gengibre/geleia-manga-cardamomo-gengibre-dupla-pao-mangas.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-pimenta-agridoce/geleia-pimenta-agridoce-frente-colheres-cobre.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-limao-siciliano-pimenta/geleia-limao-siciliano-pimenta-frente-limoes.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-frutas-amarelas/geleia-frutas-amarelas-frente-tabua-cozinha.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-frutas-amarelas/geleia-frutas-amarelas-vista-superior-maracuja-manga.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-laranja/geleia-laranja-mesa-marmore-ia.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-mexirica/geleia-mexirica-frente-pao-manteiga.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-damasco-laranja/geleia-damasco-laranja-frente-marmore-ia.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-abacaxi/geleia-abacaxi-frente-marmore-ia.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-amora/geleia-amora-frente-marmore-ia.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-goiaba/geleia-goiaba-frente-marmore-ia.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-pessego/geleia-pessego-frente-marmore-ia.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-manga-cardamomo-gengibre/geleia-manga-cardamomo-gengibre-frente-mangas-ia.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-pimenta-agridoce/geleia-pimenta-agridoce-harmonizacao-carne-queijo-grelhados.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-pimenta-agridoce/geleia-pimenta-agridoce-harmonizacao-pera-assada.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-abacaxi-pimenta/geleia-abacaxi-pimenta-frente-marmore-ia.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-abacaxi-hortela/geleia-abacaxi-hortela-frente-marmore-ia.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-peras-ao-vinho/geleia-peras-ao-vinho-frente-marmore-ia.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-laranja-gengibre/geleia-laranja-gengibre-frente-marmore-ia.jpg": "rótulo antigo, substituída pela foto no padrão novo (2026-12-01)",
    "geleia-laranja/geleia-laranja-frente-rotulo-real.jpg": "substituída pela foto do pote no mármore",
    "geleia-laranja/geleia-laranja-mesa-cafe-ia.jpg": "substituída pela foto do pote no mármore",
    "geleia-frutas-vermelhas-artesanal/geleia-frutas-vermelhas-artesanal-infografico-brix.png": "infográfico, será refeito com dados confirmados",
    "geleia-laranja-baia-premium/geleia-laranja-baia-premium-divulgacao-drink.jpg": "peça de divulgação com texto por cima",
    "geleia-manga-cardamomo-gengibre/geleia-manga-cardamomo-gengibre-divulgacao-embalagem.jpg": "peça de divulgação com texto por cima",
    "geleia-manga-cardamomo-gengibre/geleia-manga-cardamomo-gengibre-vista-superior-especiarias.jpg": "logo de outra marca na tábua, colado no pote",
    "geleia-manga-cardamomo-gengibre/geleia-manga-cardamomo-gengibre-lote-potes-cozinha.jpg": "logo de outra marca na tábua, colado nos potes",
    "geleia-mexirica/geleia-mexirica-close-tampa-cobre.jpg": "sem a placa com texto, sobra um recorte menor que 600px",
}

# Fotos de processo: mantêm a proporção original.
PROCESSO = {
    "geleia-frutas-vermelhas-artesanal/geleia-frutas-vermelhas-artesanal-panela-cozimento.jpg",
    # Edição provisória da foto acima, com as frutas em tons de laranja.
    "geleia-laranja-panela-edicao/geleia-laranja-panela-cozimento-edicao.jpg",
}


def recorte_principal(largura, altura, medida):
    """Quadrado com o pote centralizado e na altura alvo, sem sair da imagem."""
    cx, topo, base, grupo = medida
    lado = max((base - topo) / POTE_NA_ALTURA * altura, grupo / POTE_NA_LARGURA * largura)
    lado = min(lado, largura, altura)
    x0 = min(max(cx * largura - lado / 2, 0), largura - lado)
    y0 = min(max((topo + base) / 2 * altura - lado / 2, 0), altura - lado)
    return tuple(round(v) for v in (x0, y0, x0 + lado, y0 + lado))


def unificar_cor(im):
    """Aproxima os tons neutros claros de um branco quente e tira um pouco de saturação."""
    _, s, v = im.convert("HSV").split()
    neutro = ImageChops.multiply(s.point(lambda p: 255 if p < 46 else 0), v.point(lambda p: 255 if p > 153 else 0))
    if ImageStat.Stat(neutro).mean[0] / 255 > 0.02:
        r, g, b = ImageStat.Stat(im, neutro).mean
        ganhos = [
            (alvo / (atual / r)) ** FORCA_TEMPERATURA
            for alvo, atual in zip(BRANCO_QUENTE, (r, g, b))
        ]
        luz = 0.299 * ganhos[0] + 0.587 * ganhos[1] + 0.114 * ganhos[2]
        ganhos = [min(max(k / luz, 1 - LIMITE_GANHO), 1 + LIMITE_GANHO) for k in ganhos]
        canais = [c.point(lambda p, k=k: min(255, round(p * k))) for c, k in zip(im.split(), ganhos)]
        im = Image.merge("RGB", canais)
    return ImageEnhance.Color(im).enhance(SATURACAO)


def exportar(im, pasta, nome):
    pasta.mkdir(parents=True, exist_ok=True)
    arquivos = []
    for alvo in sorted({min(w, im.width) for w in LARGURAS}):
        altura = round(im.height * alvo / im.width)
        saida = pasta / f"{nome}-{alvo}.webp"
        im.resize((alvo, altura), Image.LANCZOS).save(saida, "WEBP", quality=QUALIDADE_WEBP, method=6)
        arquivos.append({
            "arquivo": saida.relative_to(DESTINO).as_posix(),
            "largura": alvo,
            "altura": altura,
            "kb": round(saida.stat().st_size / 1024),
        })
    return arquivos


def exportar_miniatura(im, pasta, nome):
    """Recorte central quadrado, mais fechado no pote, com 160px de lado."""
    lado = round(min(im.width, im.height) * MINIATURA_RECORTE)
    esquerda = (im.width - lado) // 2
    topo = (im.height - lado) // 2
    saida = pasta / f"{nome}-mini.webp"
    im.crop((esquerda, topo, esquerda + lado, topo + lado)).resize((MINIATURA, MINIATURA), Image.LANCZOS).save(
        saida, "WEBP", quality=QUALIDADE_WEBP, method=6)
    return {"arquivo": saida.relative_to(DESTINO).as_posix(), "largura": MINIATURA, "altura": MINIATURA,
            "kb": round(saida.stat().st_size / 1024)}


def main():
    fotos = sorted(p for p in ORIGEM.rglob("*") if p.suffix.lower() in (".jpg", ".jpeg", ".png"))
    relatorio = {"produtos": [], "processo": [], "excluidas": []}
    for foto in fotos:
        chave = foto.relative_to(ORIGEM).as_posix()
        if chave in EXCLUIDAS:
            relatorio["excluidas"].append({"origem": chave, "motivo": EXCLUIDAS[chave]})
            continue
        im = ImageOps.exif_transpose(Image.open(foto)).convert("RGB")
        if chave in PROCESSO:
            arquivos = exportar(unificar_cor(im), DESTINO / "processo", foto.stem)
            relatorio["processo"].append({"origem": chave, "arquivos": arquivos})
            continue
        principal = chave in PRINCIPAIS
        if principal:
            caixa = recorte_principal(im.width, im.height, PRINCIPAIS[chave])
            im = im.crop(caixa)
        elif im.width != im.height:
            raise ValueError(f"{chave} não é quadrada e não tem recorte definido")
        tratada = unificar_cor(im)
        arquivos = exportar(tratada, DESTINO / "produtos" / foto.parent.name, foto.stem)
        relatorio["produtos"].append({
            "produto": foto.parent.name,
            "origem": chave,
            "principal": principal,
            "arquivos": arquivos,
            "miniatura": exportar_miniatura(tratada, DESTINO / "produtos" / foto.parent.name, foto.stem),
        })

    (DESTINO / "fotos.json").write_text(json.dumps(relatorio, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    total = sum(len(f["arquivos"]) for f in relatorio["produtos"] + relatorio["processo"])
    print(f"{len(relatorio['produtos'])} fotos de produto, {len(relatorio['processo'])} de processo, "
          f"{len(relatorio['excluidas'])} excluídas, {total} arquivos WebP")


if __name__ == "__main__":
    main()
