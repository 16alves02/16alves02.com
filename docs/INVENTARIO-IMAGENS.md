# Inventario de imagens - portfolio 16alves02

Documento de auditoria para o redesign do portfolio. Lista todos os assets visuais de origem, onde sao referenciados, o que esta por usar ou subutilizado, o que esta partido ou ineficaz, e o papel recomendado de cada asset no redesign.

## 1. Ambito, metodo e fotografia do estado

- Repositorio auditado: clone local em `~/workspace/github/portfolio-local`, branch `main`.
- Baseline do inventario: commit `b48b18e` (`style: replace em dashes with hyphens across site text`, 2026-12-08 19:26 UTC). Todas as referencias a linhas de codigo dizem respeito a este commit, salvo indicacao em contrario.
- Areas auditadas: `public/` (incluindo `public/projects/*.html` e `public/images/raw/`), `src/` (`App.jsx`, `main.jsx`, `rawScreenshots.js`, `styles/global.css`), `index.html`, `README.md`, `README.pt-PT.md`, `DEPLOYMENT.md`, `public/site.webmanifest`, `public/sitemap.xml`, `scripts/` e `.github/workflows/`.
- Metodo: listagem de ficheiros versionados (`git ls-files`), medicao de dimensoes e tamanhos com PIL/`file`, hashes SHA-256 para detetar duplicados, pesquisa textual de todas as referencias a imagens (`src`, `href`, `content`, `srcSet`, `url()`, `image:`), e verificacao de existencia de cada caminho local referenciado.
- `dist/` foi tratado apenas como copia de build: os ficheiros de `dist/` nao contam como assets de origem separados (ver seccao 8).
- Nota sobre trabalho em curso: durante a auditoria, a working tree recebeu alteracoes nao commitadas de redesign em `src/App.jsx`, `src/styles/global.css`, `index.html`, `scripts/verify-production-assets.mjs`, `public/og-cover.svg`, `public/og-cover.png` e nas paginas de `public/projects/`, com remocao dos dois ficheiros `rawScreenshots`/`raw-screenshots` e um novo `public/projects/case-study.css` (estado observado as 20:45 UTC de 2026-12-08). Essas alteracoes nao fazem parte da baseline; o delta relevante para imagens esta resumido na seccao 10, para o inventario nao ficar desatualizado quando esse trabalho for integrado.
- Convencao de escrita: apenas hifens simples, conforme a preferencia registada do projeto.

## 2. Resumo em numeros

| Categoria | Contagem | Notas |
| --- | ---: | --- |
| Ficheiros visuais de origem em `public/` | 16 | PNG, WebP, SVG e ICO. Total: 2.174.811 bytes (cerca de 2.124 KiB), 86,0% de todo o peso de `public/` |
| Ficheiros de imagem em `src/` | 0 | `src/` nao contem ficheiros de imagem; contem apenas um modulo JS com imagens embebidas em base64 (ver abaixo) |
| Imagens embebidas em data URI | 5 | 4 capturas RAW em PNG dentro de 2 ficheiros JS identicos, mais 1 retrato WebP dentro de `og-cover.svg` |
| Imagens remotas (hotlink) | 5 URLs | 3 do HOOP, 1 do Two of Hearts, 1 do Todo App, todas servidas de `raw.githubusercontent.com` |
| Assets de origem efetivamente renderizados na baseline | 8 de 16 | Retrato WebP (2), capturas RAW (4), capa MRDR (1), `logo.png` (1). Os restantes 8 sao tratados nas seccoes 5 e 6 |
| Bytes enviados para producao sem renderizacao na baseline | cerca de 2.117.886 bytes | Cerca de 83,8% do peso de `public/`. Dominado pelo PNG master do retrato (1.868.034 bytes) e por `public/raw-screenshots.js` (220.248 bytes) |
| Referencias locais para ficheiros inexistentes | 0 | Todos os caminhos locais referenciados existem em `public/`. Os problemas encontrados sao de renderizacao e de eficacia, nao de ficheiros em falta (seccao 6) |
| Projetos em destaque com imagens reais | 2 de 4 | RAW. (4 capturas) e MRDR. (capa vetorial). SaborGest e RunLattice usam apenas diagramas em HTML/CSS na baseline |
| Copias em `dist/` | 36 ficheiros identicos a `public/` | Hashes SHA-256 iguais; `dist/` acrescenta apenas `index.html` prerenderizado e os bundles JS/CSS com hash |

Leitura rapida: o portfolio tem uma base visual pequena e coerente (retrato a preto e branco, laranja de acento, capturas reais do RAW.), mas carrega peso morto significativo, tem a imagem social principal partida (retrato em falta no PNG), usa SVG como `og:image` nas paginas de caso (ineficaz na maioria das plataformas sociais), e nao tem qualquer imagem real para SaborGest, o primeiro projeto em destaque.

## 3. Tabela mestra de assets de origem

Tamanhos exatos em bytes. Dimensoes medidas nos ficheiros. "Estado" refere-se a baseline `b48b18e`.

| # | Caminho (origem) | Tipo | Dimensoes | Bytes | Estado na baseline | Mapeamento |
| --- | --- | --- | --- | ---: | --- | --- |
| 1 | `public/35A725EC-3FA5-4077-B167-C2185A787C71.png` | PNG RGB | 1086 x 1448 (3:4) | 1.868.034 | Nao renderizado; apenas exigido pelo script de verificacao | Retrato master do hero |
| 2 | `public/portrait-480.webp` | WebP VP8 | 480 x 640 (3:4) | 9.014 | Usado (srcset do hero e preload) | Hero, variante pequena |
| 3 | `public/portrait-960.webp` | WebP VP8 | 960 x 1280 (3:4) | 24.352 | Usado (hero, `src` por omissao e preload) | Hero, variante principal |
| 4 | `public/logo.png` | PNG RGBA | 400 x 400 | 14.849 | Usado (favicon PNG, manifest, marca nas paginas estaticas) | Identidade 16alves02 |
| 5 | `public/logo.svg` | SVG, viewBox 400 x 400 | Vetorial | 1.575 | Referenciado no CSS, mas sem no no DOM (regra morta) | Identidade, variante mascara |
| 6 | `public/favicon.svg` | SVG, viewBox 400 x 400 | Vetorial | 1.575 | Nao ligado em nenhum HTML; apenas exigido pelo script de verificacao | Favicon vetorial |
| 7 | `public/favicon.ico` | ICO (16, 32, 48 px) | Multi-tamanho | 3.287 | Nao ligado; servido apenas pela convencao `/favicon.ico` dos browsers | Favicon legado |
| 8 | `public/og-cover.png` | PNG RGBA | 1200 x 630 | 41.173 | Usado na homepage, mas partido: falta o retrato (seccao 6.1) | Partilha social da homepage |
| 9 | `public/og-cover.svg` | SVG, viewBox 1200 x 630, com WebP embebido | Vetorial + raster embebido | 15.735 | Usado como `og:image` em 6 paginas; ineficaz em plataformas sociais e com base64 invalido | Fonte da capa social e `og:image` das paginas de caso |
| 10 | `public/images/raw/home.png` | PNG RGBA | 1850 x 848 (2,18:1) | 58.636 | Usado (cartao RAW. e estudo de caso) | RAW., ecra inicial |
| 11 | `public/images/raw/deepend.png` | PNG RGBA | 1561 x 942 (1,66:1) | 45.282 | Usado (cartao RAW. e estudo de caso) | RAW., modo The Deep End |
| 12 | `public/images/raw/unfiltered.png` | PNG RGBA | 1587 x 794 (2,00:1) | 37.839 | Usado (cartao RAW. e estudo de caso) | RAW., modo Unfiltered |
| 13 | `public/images/raw/the-lab.png` | PNG RGBA | 1601 x 441 (3,63:1, panorama) | 23.245 | Usado, mas cortado pela grelha do cartao na baseline | RAW., modo The Lab |
| 14 | `public/mrdr-cover.svg` | SVG, viewBox 1200 x 630 | Vetorial | 3.761 | Usado (cartao MRDR. e estudo de caso) | MRDR., capa |
| 15 | `public/runlattice-logo.svg` | SVG, viewBox 1024 x 559 | Vetorial | 13.227 | Nao referenciado em lado nenhum na baseline | RunLattice, logotipo para fundos escuros (tinta `#F4F5F6`) |
| 16 | `public/runlattice-logo-light.svg` | SVG, viewBox 1024 x 559 | Vetorial | 13.227 | Nao referenciado em lado nenhum na baseline | RunLattice, logotipo para fundos claros (tinta `#111827`) |

Assets embebidos e remotos (nao sao ficheiros de imagem autonomos):

| Asset | Onde vive | Conteudo | Estado |
| --- | --- | --- | --- |
| `src/rawScreenshots.js` (220.248 bytes) | `src/` | Objeto `rawScreenshots` com 4 PNG em data URI base64 (`home`, `deepEnd`, `unfiltered`, `theLab`) | Nunca importado; codigo morto em `src/` |
| `public/raw-screenshots.js` (220.248 bytes) | `public/` | Ficheiro identico ao anterior, byte a byte (mesmo SHA-256) | Copiado para `dist/` e publicado, mas nunca carregado por nenhuma pagina |
| WebP embebido em `og-cover.svg` | Dentro do SVG, elemento `<image x="830" width="370" height="630">` | Recorte do retrato para o terco direito da capa social; base64 com comprimento invalido (seccao 6.1) | Nao renderiza em descodificadores estritos; ausente do PNG gerado |
| 3 capturas HOOP | `raw.githubusercontent.com/16alves02/hoop/main/public/img/screenshots/` (`home.PNG`, `produto.PNG`, `carrinho.PNG`) | Capturas da loja HOOP | Hotlink; dimensoes nao verificaveis localmente; o estudo de caso declara 1600 x 900 para as tres |
| Ilustracao Two of Hearts | `raw.githubusercontent.com/16alves02/two-of-hearts-portuguese-folk-art/main/assets/front.png` | Carta de jogar final | Hotlink, sem dimensoes declaradas |
| Captura Todo App | `raw.githubusercontent.com/16alves02/todo-app/main/assets/screenshot.png` | Captura da aplicacao | Hotlink, sem dimensoes declaradas |


## 4. Inventario detalhado por grupo

### 4.1 Retrato e hero

Descricao visual: retrato a preto e branco, de frente, com oculos escuros e camisa preta, fundo claro com vinheta. E a imagem central do hero e o elemento de identidade mais forte do site.

- `public/35A725EC-3FA5-4077-B167-C2185A787C71.png` - PNG master 1086 x 1448, 1.868.034 bytes. E o ficheiro original fornecido pelo utilizador. Na baseline nao e carregado por nenhuma pagina: a unica referencia e `scripts/verify-production-assets.mjs:10`, que exige a sua presenca em `dist/` com o comentario de que o retrato fornecido tem de ser publicado. Na pratica, 1,87 MB sao publicados sem serem mostrados. As variantes WebP sao derivadas desta imagem (mesma proporcao 3:4, mesmo enquadramento).
- `public/portrait-960.webp` - 960 x 1280, 24.352 bytes. Referenciado em `index.html:31` (preload com `imagesrcset` e `fetchpriority="high"`) e em `src/App.jsx:470` (`src` do hero, com `srcSet`, `sizes`, `fetchPriority="high"`). E a imagem LCP da homepage.
- `public/portrait-480.webp` - 480 x 640, 9.014 bytes. Referenciado no mesmo preload e no mesmo `srcSet` (candidato 480w).
- Apresentacao atual (CSS): no desktop, contentor ate 390 px de largura e altura entre 360 px e 510 px, `object-fit: cover`, `object-position: center 38%`; no mobile (ate 720 px), largura total com `aspect-ratio: 4/5`. A legenda sobreposta identifica "LEONARDO ALVES - 16ALVES02".
- Detalhes a corrigir: os atributos `width={1086} height={1448}` em `App.jsx:470` sao as dimensoes do master PNG, nao do WebP servido (960 x 1280). A proporcao e a mesma (3:4), por isso nao ha salto de layout, mas os atributos devem descrever o ficheiro servido. O `sizes="(max-width: 720px) 100vw, 400px"` sobrestima a largura real: no mobile o contentor ocupa a largura menos o padding da seccao (24 px de cada lado), e no desktop o limite real e 390 px, nao 400 px.
- Papel recomendado no redesign: manter como imagem principal do hero e reutilizar um segundo recorte (por exemplo, plano mais fechado no rosto) na seccao Sobre, em vez de repetir o mesmo enquadramento. Guardar o master fora de `public/` (por exemplo em `assets-src/` fora da build, ou em `docs/`), gerar as variantes a partir dele num passo de build ou manual documentado, e retirar a exigencia de publicacao do master em `verify-production-assets.mjs`. Se o master tiver de continuar publicado por decisao do utilizador, deve pelo menos ser referenciado de forma intencional (por exemplo, como candidato 1086w no `srcSet`, em WebP/AVIF e nao em PNG).

### 4.2 Identidade: logotipo, favicon e manifest

O glifo da marca e o mesmo desenho em todos os formatos: silhueta tracada (paths com escala 0,1, tipicos de vetorizacao automatica) dentro de um quadrado 400 x 400.

- `public/logo.png` - PNG RGBA 400 x 400, 14.849 bytes, glifo com gradiente laranja-amarelo sobre fundo transparente. A caixa alfa do glifo vai de (38, 73) a (366, 323): o desenho ocupa 82% da largura e apenas 62,5% da altura, com margens transparentes significativas em cima e em baixo. Referencias: `index.html:59` (`rel="icon"` da homepage), `public/404.html:6,20` (icone e marca), `public/faq.html:7,36`, `public/privacy.html:9`, `public/terms.html:9`, `public/thanks.html:2` e `public/site.webmanifest:11` (icone da PWA). E o unico asset de marca renderizado na baseline.
- `public/logo.svg` - SVG 1.575 bytes, mesmo desenho com preenchimento unico `#171717`. Unica referencia: `src/styles/global.css:112`, como mascara (`mask: url('/logo.svg')`) da classe `.brand-lockup > .brand-symbol`. Nao existe nenhum elemento com as classes `brand-lockup`, `brand-symbol` ou `brand-logo` no JSX da baseline (o cabecalho usa apenas o wordmark de texto em `App.jsx:446`), por isso a regra e morta e o ficheiro nunca e pedido pelo browser. Subutilizado por completo.
- `public/favicon.svg` - SVG 1.575 bytes, identico ao `logo.svg` exceto o preenchimento (`#EC5E27`, o laranja antigo da marca). Nao esta ligado com `rel="icon"` em nenhum HTML; aparece apenas na lista de ficheiros obrigatorios de `scripts/verify-production-assets.mjs:19`. Ou seja, o favicon vetorial existe mas nenhum browser o usa.
- `public/favicon.ico` - ICO com 16, 32 e 48 px, 3.287 bytes. Tambem nao esta ligado; so e servido porque os browsers pedem `/favicon.ico` por convencao. E o que efetivamente aparece no separador das paginas de caso, que nao declaram icone nenhum (ver seccao 6.3).
- `public/site.webmanifest` - declara um unico icone: `/logo.png` com `"sizes": "any"`. O ficheiro real tem 400 x 400, o que nao satisfaz o criterio de 512 px para instalacao PWA, e nao existe variante maskable nem `apple-touch-icon` (180 x 180). Ha tambem incoerencia de cores: o manifest declara `theme_color: #EC5E27` e `background_color: #FDFDF1`, enquanto `index.html` declara `theme-color: #111111` e o CSS atual usa acento `#C64B1B` (claro) e `#E56B35` (escuro).
- Papel recomendado no redesign: consolidar o sistema de marca num unico desenho fonte e gerar a partir dele: `favicon.svg` ligado com `rel="icon" type="image/svg+xml"`, `favicon.ico` como fallback ligado explicitamente, `apple-touch-icon.png` 180 x 180, icones PWA 192 e 512 (incluindo maskable com zona segura e fundo), e a marca do cabecalho como SVG inline ou `img` com o glifo recortado sem margens mortas. Unificar o laranja da marca num unico token e alinhar manifest, `theme-color` e CSS. Se o glifo for usado a 16-30 px, testar a legibilidade: com as margens atuais, o desenho util fica com cerca de 10 px de altura num favicon de 16 px.

### 4.3 Partilha social (Open Graph e Twitter)

- `public/og-cover.svg` - SVG 1200 x 630, 15.735 bytes. Composicao: fundo claro com gradiente, texto "SOFTWARE DEVELOPER - PORTUGAL", "Leonardo Alves.", "Web - Backend - Applications", "16ALVES02.COM", e um painel escuro de 370 x 630 a direita onde um `<image>` devia mostrar o retrato (WebP embebido em base64, `preserveAspectRatio="xMidYMid slice"`), com uma camada escura a 12% por cima. Tipografia Arial do sistema.
- `public/og-cover.png` - PNG 1200 x 630, 41.173 bytes, rasterizacao do SVG. Referenciado em `index.html:17,21,26` (`og:image`, `og:image:secure_url`, `twitter:image`), verificado por `scripts/verify-production-assets.mjs` e descarregado pelo workflow `lighthouse-production.yml:36`. O PNG esta partido: o terco direito e preto solido, sem retrato (causa na seccao 6.1). O `og:image:alt` da homepage promete "portrait and portfolio identity", o que nao corresponde ao que a imagem mostra.
- Nas paginas estaticas, o `og:image` aponta para o SVG: `public/faq.html:9` e as paginas de caso `hoop.html`, `mrdr.html`, `raw.html`, `runlattice.html` e `saborgest.html` (linha 1 de cada ficheiro). A maioria das plataformas sociais (Facebook, X, LinkedIn, WhatsApp) nao renderiza SVG como imagem Open Graph, por isso essas partilhas ficam sem imagem. `public/projects/basket-hub.html` nao declara `og:image` nenhum. Nenhuma pagina de caso declara `twitter:image`.
- Incoerencia de dominio: a capa diz "16ALVES02.COM", mas o dominio canonico publicado e `16alves02.pages.dev`. Confirmar qual e o dominio final antes de regenerar a capa.
- Papel recomendado no redesign: corrigir a fonte SVG (re-embebir o retrato com base64 valido ou, melhor, gerar a capa com uma ferramenta que referencie o ficheiro do retrato), regenerar `og-cover.png` a 1200 x 630, confirmar visualmente que o retrato aparece, e passar todas as paginas para PNG. Idealmente, gerar capas por projeto (RAW. com a captura inicial, MRDR. com a capa rasterizada, RunLattice com o logotipo sobre fundo escuro, SaborGest com o diagrama de sistema), cada uma 1200 x 630 em PNG ou JPG, com `og:image:width`, `height`, `type` e `alt` coerentes.

### 4.4 RAW. - capturas reais (projeto em destaque)

Quatro capturas PNG da aplicacao, em `public/images/raw/`, total 165.002 bytes. Conteudo confirmado visualmente: interface escura com tipografia forte; `home.png` mostra o ecra inicial com os tres modos; `the-lab.png` mostra a escolha de decks (O Impostor, Palavras Proibidas, Wrong Answers Only).

- `home.png` - 1850 x 848 (2,18:1), 58.636 bytes. Referenciado em `src/App.jsx:229` e `public/projects/raw.html:40`.
- `deepend.png` - 1561 x 942 (1,66:1), 45.282 bytes. Referenciado em `src/App.jsx:230` e `public/projects/raw.html:41`.
- `unfiltered.png` - 1587 x 794 (2,00:1), 37.839 bytes. Referenciado em `src/App.jsx:231` e `public/projects/raw.html:42`.
- `the-lab.png` - 1601 x 441 (3,63:1, panorama), 23.245 bytes. Referenciado em `src/App.jsx:232` e `public/projects/raw.html:43`.
- Apresentacao no cartao da homepage: grelha 2 x 2 com `aspect-ratio: 1.28/1` e `object-fit: cover` em todas as celulas. Consequencia: as capturas largas sao cortadas nas laterais e o panorama `the-lab.png` perde os decks das pontas, que sao o conteudo da imagem. Os `img` da baseline nao tem `width`/`height` (risco de CLS, atenuado pela proporcao fixa do contentor).
- Apresentacao no estudo de caso: grelha 2 colunas com celulas 16:10 e `object-fit: cover`, exceto `the-lab.png`, que usa a classe `raw-panorama` (linha inteira, `object-fit: contain`). Todos os `img` declaram `width="1200" height="750"`, o que nao corresponde a nenhuma das dimensoes reais (proporcoes entre 1,66:1 e 3,63:1, contra 1,6:1 declarados). O `home.png` usa `loading="eager"`; os restantes usam `lazy`. Textos alternativos bilingues via `data-alt-pt`/`data-alt-en`, bem tratados.
- Duplicacao em base64: os mesmos 4 PNG existem embebidos em `src/rawScreenshots.js` e `public/raw-screenshots.js` (ficheiros identicos, 220.248 bytes cada). Os bytes descodificados sao identicos aos PNG de `public/images/raw/` (verificado por hash). Nenhum dos dois ficheiros e importado ou carregado: o cartao e o estudo de caso usam os PNG por caminho. O texto de `public/privacy.html:66` ainda afirma que as capturas do RAW. "are embedded in the site itself", o que descreve o mecanismo antigo, nao o atual.
- Papel recomendado no redesign: manter as 4 capturas como prova principal do RAW. (sao o asset mais forte entre os projetos em destaque). Servir variantes responsivas (por exemplo 480w, 800w e 1200w em WebP, com PNG como fallback via `picture`), declarar as dimensoes reais, dar ao panorama tratamento de linha inteira tambem no cartao (ou um recorte proprio para celula), e considerar uma captura adicional de telemovel em retrato para equilibrar a grelha. Remover os dois ficheiros JS de base64 e atualizar a frase da pagina de privacidade.

### 4.5 MRDR. - capa vetorial (projeto em destaque)

- `public/mrdr-cover.svg` - SVG 1200 x 630 (1,91:1), 3.761 bytes. Capa desenhada em vetor: fundo escuro `#0d0d10`, grelha de salas (ROOM 01 a ROOM 06), titulo "MRDR", subtitulo "CRIME & DEDUCTION UNIT", frases "Read the evidence. Connect the facts." e "Find the one person who could have done it.", selo "CASE FILE / 001". Tipografia Arial Narrow/Impact e monospace do sistema, sem fontes embebidas.
- Referencias: `src/App.jsx:118` (`image: '/mrdr-cover.svg'`, `imageFit: 'cover'`) renderizado pela ramificacao de imagem de `ProjectArtwork` (`App.jsx:248-259`), e `public/projects/mrdr.html:27` como imagem principal do estudo de caso, com legenda "Arte de capa - investigacao e deducao criminal".
- Problemas de dimensoes declaradas: no cartao, o `img` declara `width={1024} height={559}`, que sao as dimensoes do logotipo do RunLattice (residuo de reutilizacao), nao as da capa (1200 x 630). No estudo de caso declara `width="1200" height="675"` (16:9), tambem diferente do viewBox (1200 x 630). Ambas as declaracoes induzem proporcoes erradas antes do carregamento.
- Legibilidade: a capa tem texto pequeno (rotulos das salas, frases). A tamanhos de cartao (cerca de 400-500 px de largura) parte desse texto fica abaixo do limiar de leitura. O CSS do cartao usa `object-fit: contain` com fundo `#0d0d10`, o que preserva a capa inteira mas pode deixar faixas vazias.
- Papel recomendado no redesign: manter a capa como imagem principal do MRDR. (e leve, escala sem perda e tem identidade propria). Corrigir as dimensoes declaradas para 1200 x 630 nos dois sitios, criar uma variante simplificada para tamanhos pequenos (titulo e selo apenas, sem rotulos miudos) ou garantir largura minima de apresentacao, e gerar um PNG 1200 x 630 da capa para `og:image` do estudo de caso. Se existirem capturas reais do jogo (tabuleiro de provas, ecra de suspeitos), acrescenta-las como galeria secundaria; na baseline nao existe nenhuma captura do MRDR. no repositorio.

### 4.6 RunLattice - logotipos por usar (projeto em destaque)

- `public/runlattice-logo.svg` - SVG com viewBox 1024 x 559 (1,83:1), 13.227 bytes, paths tracados com preenchimento `#F4F5F6` (quase branco). E a variante para fundos escuros.
- `public/runlattice-logo-light.svg` - SVG identico exceto o preenchimento `#111827` (quase preto). E a variante para fundos claros. Atencao ao nome: o sufixo "-light" descreve o tema claro onde a variante se usa, nao a cor da tinta; e facil inverter as duas por engano. Recomenda-se renomear para `runlattice-logo-on-dark.svg` e `runlattice-logo-on-light.svg`, ou documentar a convencao junto dos ficheiros.
- Estado na baseline: nenhum dos dois e referenciado em HTML, JSX, CSS, README ou manifest. O projeto declara `image: null` em `src/App.jsx:97` e a ramificacao `ProjectArtwork` para RunLattice (`App.jsx:237-246`) desenha um diagrama de fluxo em HTML/CSS (Trigger, Condition, Integration) sem logotipo. O estudo de caso `public/projects/runlattice.html` usa o mesmo diagrama em HTML. Restam ainda regras CSS mortas de uma utilizacao anterior: `.project-preview-runlattice` e `.runlattice-art-flow` em `global.css` nao correspondem a nenhum no atual.
- Peso: 13,2 KB por variante e elevado para um logotipo de uma so cor, por causa dos paths tracados com muitos pontos. Uma passagem de otimizacao (SVGO com reducao de precisao) deve reduzir bastante sem perda visivel.
- Papel recomendado no redesign: integrar o logotipo como marca do cartao e do estudo de caso, com a variante certa por tema (tinta clara sobre o painel escuro atual do diagrama; tinta escura sobre fundo claro), mantendo o diagrama de fluxo como explicacao do sistema. Juntar, quando existirem, capturas reais do editor visual e da lista de workflows; na baseline nao ha nenhuma captura do RunLattice no repositorio. Gerar tambem a capa social do estudo de caso a partir do logotipo sobre fundo escuro.

### 4.7 SaborGest - sem qualquer imagem (projeto em destaque)

- Nao existe nenhum ficheiro de imagem, logotipo ou captura do SaborGest no repositorio: nada em `public/`, nada em `src/`, nenhuma referencia nos README.
- O visual atual e um diagrama de sistema em HTML/CSS, duplicado em dois sitios com o mesmo conteudo: a ramificacao SaborGest de `ProjectArtwork` em `src/App.jsx:210-225` (01 Web Management, 02 REST API, 03 Android Kiosk) e a figura `case-visual system-visual` de `public/projects/saborgest.html` (01 Gestao, 02 Servicos, 03 Operacao). O diagrama comunica a arquitetura, mas nao mostra o produto.
- Papel recomendado no redesign: e a maior lacuna visual entre os projetos em destaque. Prioridades, por ordem: (1) capturas reais com dados de demonstracao anonimizados - painel web (colaboradores/horarios), relatorios/stock e quiosque Android em modo picagem; (2) enquanto as capturas nao existirem, extrair o diagrama para um unico asset SVG reutilizavel (`public/images/saborgest/saborgest-system.svg`) usado pelo cartao, pelo estudo de caso e pela capa social, eliminando a duplicacao de markup; (3) enquadrar as capturas em molduras de desktop e telemovel coerentes com o resto do site. Nao fabricar capturas: se a aplicacao nao estiver executavel para captura, o diagrama SVG e a solucao honesta.

### 4.8 Projetos complementares com imagens remotas

- HOOP (`src/App.jsx:129-132`, `public/projects/hoop.html:27`): 3 capturas servidas de `raw.githubusercontent.com` (branch `main` do repositorio `hoop`, ficheiros `.PNG` em maiusculas). Na homepage, `home.PNG` e a pre-visualizacao e `produto.PNG`/`carrinho.PNG` formam a galeria (`App.jsx:522-523`, com `onError` que esconde a imagem se falhar). No estudo de caso, as tres aparecem com `width="1600" height="900"` declarados e legendas bilingues. Riscos do hotlink: mudanca de branch ou de caminho no repositorio de origem parte as imagens sem qualquer alteracao neste repositorio; nao ha variantes responsivas nem controlo de cache; o estudo de caso nao tem fallback se a imagem falhar. A pagina de privacidade (`privacy.html:66`) ja divulga que algumas imagens sao servidas pelo GitHub.
- Two of Hearts (`src/App.jsx:163`): ilustracao `front.png` remota, apresentada com `imageFit: 'contain'` e padding. Sem dimensoes declaradas.
- Todo App (`src/App.jsx:173`): captura `screenshot.png` remota, sem dimensoes declaradas.
- Verificacao de disponibilidade: nao foi possivel medir dimensoes nem confirmar visualmente estes 5 ficheiros a partir do repositorio local (sao binarios externos). Uma tentativa de leitura via browser devolveu estado 200 ao nivel do servico de fetch para 3 dos URLs amostrados, sem conteudo legivel, o que e o esperado para binarios; isto nao substitui uma verificacao visual. As dimensoes reais devem ser confirmadas antes de declarar `width`/`height`.
- Papel recomendado no redesign: copiar (vendor) as 5 imagens para `public/images/<projeto>/`, gerar variantes WebP responsivas, declarar dimensoes reais e manter os repositorios GitHub apenas como ligacoes de codigo-fonte. Atualizar a frase da pagina de privacidade em conformidade. Se o vendoring nao for possivel, manter o `onError` atual e acrescentar fundo e proporcao fixa aos contentores para a falha nao partir o layout.

### 4.9 Projetos sem imagem e visuais gerados por codigo

- Basket Hub: sem imagem na homepage e sem figura no estudo de caso (`public/projects/basket-hub.html` nao tem `img` nem figura de conteudo). Opcional no redesign: um diagrama simples da plataforma ou uma captura, se o projeto de grupo tiver material apresentavel. Prioridade baixa.
- Tocadiscos Editora e ArraySorting: sem imagem; aparecem como linhas de texto na lista de projetos complementares. Adequado ao peso destes projetos; nao precisam de asset novo.
- Nova Imagem by Maura Pereira: mencionado nos README como website de cliente publicado, mas nao existe na lista de projetos do `App.jsx` nem tem assets no repositorio. Se entrar no portfolio no redesign, precisa de capturas proprias (e de autorizacao do cliente para as usar).
- Diagramas em HTML/CSS (SaborGest e RunLattice, cartao e estudo de caso): contam como visuais gerados por codigo, nao como assets. Sao leves e acessiveis (com `role="img"` e `aria-label`), mas estao duplicados entre homepage e estudos de caso. No redesign, ou passam a componentes partilhados, ou a assets SVG unicos.
- Icones: a interface usa icones Lucide inline via `lucide-react` (setas, download, mail, sol/lua, menu, camera, etc., importados em `src/App.jsx:2`). Nao sao ficheiros de asset e nao precisam de inventario proprio; registar apenas que nao ha biblioteca de icones em ficheiros.
- Fontes: o CSS nomeia 'DM Sans' e 'Manrope' em dezenas de regras, mas nao existe nenhum `@font-face`, ficheiro de fonte nem ligacao para um servico de fontes em `index.html` ou no CSS. Na pratica, o site renderiza com Arial/system-ui. E uma incoerencia visual relevante para o redesign: ou se carregam as fontes (auto-alojadas em WOFF2 com `font-display: swap`, subset latin), ou se assume a pilha de sistema como decisao de design. Os SVG de capa (OG e MRDR.) usam Arial do sistema, o que e coerente com a renderizacao atual, mas deve ser revisto se as fontes passarem a ser carregadas.

### 4.10 Documentos adjacentes (nao sao imagens, mas sao assets visuais descarregaveis)

- `public/cv-leonardo-alves-pt.pdf` (6.001 bytes) e `public/cv-leonardo-alves-en.pdf` (5.895 bytes): PDFs de 1 pagina gerados por `scripts/generate_cvs.py` e pelo workflow `generate-cvs.yml`. Referenciados em `src/App.jsx:292` (escolha por idioma). Nao contem imagens rasterizadas de relevo para este inventario, mas sao o unico asset descarregavel do site; no redesign, confirmar que o retrato e a marca usados no CV (se existirem) sao os mesmos ficheiros-fonte aqui inventariados, para nao surgirem copias divergentes.
- `public/sitemap.xml`, `robots.txt`, `_headers` e `_redirects`: sem referencias a imagens. Nota de cache: `_headers` define cache imutavel de 1 ano apenas para `/assets/*` (bundles com hash). As imagens de `public/` (retrato, capturas RAW., capas) nao tem regras de cache proprias; no redesign, acrescentar `Cache-Control` longo para `/images/*` e para os WebP/SVG estaveis, ou passar as imagens para o pipeline com hash.


## 5. Assets nao utilizados ou subutilizados (baseline)

| Asset | Situacao | Bytes afetados | Recomendacao |
| --- | --- | ---: | --- |
| `public/35A725EC-3FA5-4077-B167-C2185A787C71.png` | Publicado mas nunca carregado; so o script de verificacao o exige | 1.868.034 | Mover o master para fora de `public/` e gerar variantes WebP/AVIF a partir dele; ou referencia-lo intencionalmente como candidato de alta resolucao em formato moderno |
| `public/raw-screenshots.js` | Publicado em `dist/`, nunca carregado | 220.248 | Remover; os PNG de `public/images/raw/` sao a fonte unica |
| `src/rawScreenshots.js` | Nunca importado; nao entra no bundle | 220.248 (so no repo) | Remover |
| `public/runlattice-logo.svg` | Sem qualquer referencia | 13.227 | Integrar no cartao e no estudo de caso do RunLattice (variante para fundos escuros) |
| `public/runlattice-logo-light.svg` | Sem qualquer referencia | 13.227 | Integrar como variante para fundos claros; renomear para evitar inversao |
| `public/favicon.svg` | Nao ligado como icone; so exigido pelo script de verificacao | 1.575 | Ligar com `rel="icon" type="image/svg+xml"` em todas as paginas |
| `public/favicon.ico` | Nao ligado; funciona apenas pela convencao `/favicon.ico` | 3.287 | Ligar explicitamente como fallback, ou manter a convencao de forma consciente e documentada |
| `public/logo.svg` | Referenciado por uma regra CSS morta (`.brand-lockup > .brand-symbol` sem no no DOM) | 1.575 | Ou restaurar a marca no cabecalho usando o SVG, ou remover a regra e o ficheiro |
| `public/og-cover.svg` (como `og:image`) | Ligado em 6 paginas, mas a maioria das plataformas sociais ignora SVG | 15.735 | Manter como fonte editavel; servir PNG nas meta tags |
| Regras CSS `.project-preview-runlattice` e `.runlattice-art-flow` | Sem nos correspondentes na baseline | n/a | Remover ou reutilizar conscientemente ao integrar o logotipo |

Subutilizacao qualitativa (assets usados, mas aquem do potencial):

- Retrato: usado apenas no hero. Um segundo recorte na seccao Sobre e a sua reutilizacao corrigida na capa social aumentam o retorno sem novos ficheiros-fonte.
- Capturas RAW.: usadas no cartao e no estudo de caso, mas sem variantes responsivas e com o panorama cortado no cartao.
- Capa MRDR.: usada nos dois sitios certos, mas com dimensoes declaradas erradas e texto miudo a tamanhos de cartao.
- `logo.png`: usado como favicon e icone PWA, mas o glifo com margens transparentes e a resolucao de 400 px limitam a qualidade em tamanhos grandes e a instalacao PWA.

## 6. Referenciados mas partidos, ineficazes ou inconsistentes

Nao ha referencias locais para ficheiros inexistentes: todos os caminhos locais referenciados (imagens, manifest, PDFs, paginas de caso) existem em `public/`. Os problemas sao os seguintes.

### 6.1 Capa social principal sem retrato (partida)

`public/og-cover.png` mostra um terco direito preto solido onde devia estar o retrato. Causa identificada no SVG-fonte: o WebP embebido em `og-cover.svg` tem base64 com 14.465 caracteres, comprimento que nao e multiplo de 4 (resto 1), o que e invalido para descodificadores estritos. Ao remover o ultimo caracter, o RIFF WebP fica estruturalmente coerente (10848 bytes), mas a descodificacao completa continua a falhar no PIL, o que indica dados truncados ou corrompidos. O rasterizador que gerou o PNG descartou a imagem e deixou apenas o painel escuro de fundo. Correcao: re-embebir um retrato valido (ou gerar a capa referenciando o ficheiro), regenerar o PNG e verificar visualmente o resultado. Acrescentar uma verificacao automatica simples (por exemplo, confirmar que o PNG nao e de cor solida na zona do retrato, ou descodificar o data URI no script de verificacao).

### 6.2 SVG como `og:image` nas paginas de caso (ineficaz)

`faq.html` e os estudos de caso de HOOP, MRDR., RAW., RunLattice e SaborGest declaram `og:image` para `https://16alves02.pages.dev/og-cover.svg`. A maioria dos crawlers sociais nao aceita SVG, por isso estas partilhas aparecem sem imagem. Correcao: PNG 1200 x 630 por pagina (ou pelo menos o `og-cover.png` corrigido), com dimensoes e tipo declarados.

### 6.3 Paginas sem icone declarado

As 6 paginas de `public/projects/` nao declaram nenhum `rel="icon"`. Os browsers caem para `/favicon.ico` por convencao, que existe, mas o resultado e inconsistente com a homepage (que usa `logo.png`) e com as restantes paginas estaticas. Correcao: declarar o mesmo conjunto de icones em todas as paginas.

### 6.4 Basket Hub sem imagem social

`public/projects/basket-hub.html` nao declara `og:image` nem `twitter:image`. Correcao: acrescentar a capa PNG (generica ou propria) e as restantes meta tags sociais em falta.

### 6.5 Dimensoes declaradas que nao correspondem aos ficheiros

| Sitio | Declarado | Real | Efeito |
| --- | --- | --- | --- |
| `src/App.jsx:470` (retrato) | 1086 x 1448 | 960 x 1280 (WebP servido) | Sem CLS (mesma proporcao), mas atributos enganadores |
| `src/App.jsx:229-232` (RAW. no cartao) | Sem `width`/`height` | 1850 x 848, 1561 x 942, 1587 x 794, 1601 x 441 | Risco de CLS; atenuado pela proporcao fixa do contentor |
| `public/projects/raw.html:40-43` | 1200 x 750 para as quatro | Proporcoes reais de 1,66:1 a 3,63:1 | Proporcao reservada errada antes do carregamento |
| `src/App.jsx:248-259` (MRDR.) | 1024 x 559 | 1200 x 630 (viewBox da capa) | Proporcao errada; valores herdados do logotipo RunLattice |
| `public/projects/mrdr.html:27` | 1200 x 675 | 1200 x 630 | Proporcao errada (16:9 declarado contra 1,91:1 real) |
| `public/projects/hoop.html:27` | 1600 x 900 para as tres capturas remotas | Nao verificavel localmente | Confirmar as dimensoes reais ao fazer o vendoring |
| `public/site.webmanifest:11` | `"sizes": "any"` | 400 x 400 | Declaracao imprecisa; falta icone de 512 px |

### 6.6 Fontes nomeadas mas nao carregadas

'DM Sans' e 'Manrope' sao referenciadas no CSS sem qualquer mecanismo de carregamento. O site renderiza com fontes de sistema. Nao e um ficheiro em falta, mas e uma referencia visual nao cumprida que o redesign deve resolver explicitamente (carregar WOFF2 auto-alojado ou assumir a pilha de sistema).

### 6.7 Hotlinks externos sem fallback completo

As 5 imagens remotas dependem da estrutura atual de 3 repositorios GitHub externos a este. A homepage esconde a imagem em caso de erro (`onError`), mas os estudos de caso nao tem fallback e nenhum dos sitios declara dimensoes verificadas. Correcao recomendada: vendoring (seccao 4.8).

### 6.8 Texto desatualizado sobre o mecanismo das capturas RAW.

`public/privacy.html:66` afirma que as capturas do RAW. estao embebidas no proprio site. Na baseline, elas sao ficheiros servidos de `/images/raw/`; os ficheiros base64 que sustentavam a frase ja nao sao usados. Atualizar a frase ao remover os ficheiros JS duplicados.

## 7. Mapa de referencias por ficheiro (baseline)

| Ficheiro | Assets visuais referenciados |
| --- | --- |
| `index.html` | `og-cover.png` (linhas 17, 21, 26), `portrait-480.webp` e `portrait-960.webp` (preload, linha 31), `site.webmanifest` (linha 33), `logo.png` (linha 59) |
| `src/App.jsx` | `mrdr-cover.svg` (118), 3 URLs HOOP (129-132), URL Two of Hearts (163), URL Todo App (173), 4 PNG RAW. (229-232), retrato WebP com srcset (470), pre-visualizacoes e galerias remotas (522-523), PDFs do CV (292) |
| `src/styles/global.css` | `logo.svg` como mascara (112, regra morta). Nenhum outro `url()` de imagem. Restante visual: gradientes, cores e grelhas em CSS |
| `src/rawScreenshots.js` | 4 PNG embebidos em base64 (nunca importado) |
| `public/projects/raw.html` | `og-cover.svg` (1), 4 PNG RAW. (40-43) |
| `public/projects/mrdr.html` | `og-cover.svg` (1), `mrdr-cover.svg` (27) |
| `public/projects/hoop.html` | `og-cover.svg` (1), 3 capturas remotas HOOP (27) |
| `public/projects/saborgest.html` | `og-cover.svg` (1). Visual: diagrama HTML/CSS |
| `public/projects/runlattice.html` | `og-cover.svg` (1). Visual: diagrama HTML/CSS |
| `public/projects/basket-hub.html` | Nenhum asset visual |
| `public/faq.html` | `logo.png` (7, 36), `og-cover.svg` (9) |
| `public/404.html` | `logo.png` (6, 20) |
| `public/privacy.html`, `public/terms.html`, `public/thanks.html` | `logo.png` como icone |
| `public/site.webmanifest` | `logo.png` como icone PWA |
| `public/raw-screenshots.js` | 4 PNG embebidos em base64 (nunca carregado) |
| `README.md`, `README.pt-PT.md`, `DEPLOYMENT.md` | Nenhuma imagem embebida nem referenciada; apenas ligacoes para os estudos de caso |
| `scripts/verify-production-assets.mjs` | Exige em `dist/`: PNG master do retrato, retratos WebP, `og-cover.png`, `favicon.svg`, `favicon.ico`, manifest e PDFs; valida as meta tags da homepage |
| `.github/workflows/lighthouse-production.yml` | Descarrega `og-cover.png` de producao para verificacao (linha 36) |

## 8. Origem contra `dist/`

- `public/` tem 36 ficheiros; `dist/` tem 39. Os 36 ficheiros comuns sao identicos byte a byte (SHA-256 iguais), incluindo os 16 assets visuais, os PDFs e `raw-screenshots.js`. Nao ha nenhum ficheiro de `public/` em falta em `dist/` na fotografia auditada.
- `dist/` acrescenta apenas artefactos de build: `index.html` prerenderizado (82.555 bytes, com CSS inline e markup do React), `assets/index-B2ZLmM6_.js` (275.503 bytes) e `assets/index-DMl8EKxW.css` (44.556 bytes). O bundle JS contem os caminhos das imagens RAW. e da capa MRDR., mas nao contem os data URI base64 (confirmando que `src/rawScreenshots.js` nao entra no bundle) nem referencias aos logotipos RunLattice.
- `dist/` esta no `.gitignore` e nao e versionado. As copias em `dist/` nao devem ser editadas nem contadas como assets; qualquer correcao faz-se em `public/` ou em `src/` e regenera-se a build.
- A fotografia de `dist/` corresponde a baseline `b48b18e`; com as alteracoes de redesign em curso na working tree, `dist/` esta desatualizado ate a proxima build.


## 9. Recomendacoes para o redesign

### 9.1 Por seccao da homepage

- Cabecalho: usar a marca de verdade (glifo SVG recortado, cerca de 28-32 px) ao lado do wordmark, em vez de texto apenas. Ligar o favicon SVG e o ICO em todas as paginas.
- Hero: manter o retrato como elemento principal. Acrescentar uma variante 720w e, se possivel, AVIF; corrigir `sizes` para a largura real do contentor; manter o preload alinhado com o `srcSet`. Considerar um recorte dirigido para mobile (rosto no terco superior) via `picture` com `media`, em vez de depender apenas de `object-position`.
- Projetos em destaque: cada cartao deve ter uma imagem principal com proporcao consistente (sugestao: 16:10 ou 4:3) e dimensoes declaradas corretas. RAW. lidera com `home.png` em largura total e as restantes capturas em grelha secundaria, com o panorama em linha propria. MRDR. mantem a capa, com variante simplificada para tamanhos pequenos. RunLattice combina o logotipo (variante por tema) com o diagrama de fluxo. SaborGest usa capturas reais quando existirem; ate la, o diagrama SVG unico.
- Projetos complementares: vender as imagens remotas (HOOP, Two of Hearts, Todo App) para `public/images/`, com variantes responsivas e dimensoes reais. Projetos sem imagem mantem-se como linhas de texto, sem inventar visuais.
- Sobre: reutilizar o retrato com um segundo recorte (mais fechado) ou um detalhe da marca em grande escala, para a seccao nao ser apenas texto. Nao repetir o enquadramento exato do hero.
- Contacto e rodape: sem imagens novas; manter icones Lucide inline.
- Partilha social: capa PNG corrigida para a homepage e capas PNG por estudo de caso.

### 9.2 Por projeto em destaque

- SaborGest (prioridade maxima de lacuna): produzir capturas reais com dados de demonstracao - painel web (visao geral, colaboradores/horarios, stock/relatorios) e quiosque Android (ecra de picagem). Formato sugerido: PNG ou WebP a 1600 px de largura para desktop e 1080 x 2400 (ou recorte equivalente) para o quiosque, com variantes 480w/800w/1200w. Interinamente, um SVG unico do diagrama de sistema.
- RunLattice: integrar os dois logotipos existentes (otimizados com SVGO), corrigir a convencao de nomes, e capturar o editor visual e um workflow de exemplo quando o prototipo estiver apresentavel. Ate la, logotipo mais diagrama.
- MRDR.: corrigir dimensoes declaradas, criar a variante simplificada da capa para tamanhos pequenos, gerar o PNG social 1200 x 630 e, se possivel, acrescentar 2 ou 3 capturas reais do jogo (provas, suspeitos, cronologia) como galeria do estudo de caso.
- RAW.: gerar variantes responsivas das 4 capturas, corrigir dimensoes declaradas nos dois sitios, tratar o panorama sem corte destrutivo e remover a duplicacao base64. Opcional: uma captura vertical de telemovel para variar a grelha.

### 9.3 Otimizacao responsiva (regras gerais)

- Formatos: WebP como base para fotografias e capturas; AVIF como candidato adicional onde o ganho compensar; PNG apenas para graficos com transparencia que o exijam; SVG para logotipos, diagramas e capas vetoriais.
- Variantes: gerar pelo menos 480w, 800w e 1200w para capturas e pre-visualizacoes, com `srcSet` e `sizes` correspondentes a largura real de apresentacao em cada breakpoint (medir o contentor, nao o viewport inteiro).
- Dimensoes: declarar sempre `width` e `height` reais do ficheiro servido (ou `aspect-ratio` em CSS) para reservar o espaco e evitar CLS.
- Prioridade: apenas a imagem LCP (retrato do hero) com `fetchpriority="high"` e preload; tudo o resto com `loading="lazy"` e `decoding="async"`. A captura principal de cada estudo de caso pode ser `eager` por ser o elemento principal dessa pagina.
- Corte: preferir `object-fit: contain` ou recortes dedicados para capturas com texto nas pontas (caso do panorama RAW.); reservar `cover` para fotografias e capas onde o corte e seguro. Definir `object-position` por imagem quando o sujeito nao esta centrado.
- Cache: acrescentar regras de `Cache-Control` longo para `/images/*` e para os ficheiros estaveis de `public/`, ou mover as imagens para o pipeline com hash de conteudo.
- Acessibilidade: manter textos alternativos bilingues e descritivos (ja e a pratica atual); imagens decorativas com `alt=""` e `aria-hidden`; diagramas em HTML com `role="img"` e `aria-label`, como ja acontece.
- Peso: objetivo pratico para a homepage - retrato abaixo de 30 KB na variante servida (ja cumprido), capturas RAW. abaixo de 40 KB por variante media, e zero bytes de imagens nao renderizadas publicados.

### 9.4 Tabela de otimizacao por asset

| Asset | Problema atual | Acao responsiva recomendada |
| --- | --- | --- |
| Retratos WebP | `sizes` sobrestimado; faltam 720w e AVIF; `width`/`height` do master | Corrigir `sizes` para a largura do contentor, acrescentar 720w, declarar 960 x 1280, manter preload coerente |
| PNG master do retrato | 1,87 MB publicados sem uso | Retirar de `public/`; gerar variantes a partir dele fora da build |
| Capturas RAW. | Ficheiro unico de 1561-1850 px para celulas de 250-470 px; dimensoes declaradas erradas ou ausentes; panorama cortado | Variantes 480w/800w/1200w em WebP, dimensoes reais, panorama em linha inteira com `contain` |
| Capa MRDR. | Dimensoes declaradas erradas; texto miudo a tamanhos pequenos | Declarar 1200 x 630; variante simplificada para cartoes pequenos; PNG social derivado |
| Logotipos RunLattice | Nao usados; 13,2 KB por variante; nomes ambiguos | Otimizar paths (SVGO), renomear por fundo de destino, servir por tema com `width`/`height` 1024 x 559 |
| Logotipo e favicons | Glifo com margens mortas; SVG nao ligado; manifest sem 512 px nem maskable | Gerar conjunto completo a partir de um desenho recortado: SVG, ICO, 180, 192, 512 e maskable |
| Capas sociais | PNG sem retrato; SVG como `og:image` nas paginas de caso | Regenerar PNG 1200 x 630 corrigido; capas PNG por projeto |
| Imagens remotas HOOP, Two of Hearts, Todo | Hotlink sem variantes nem dimensoes verificadas | Vendoring para `public/images/` com variantes WebP e dimensoes reais |
| Diagramas SaborGest e RunLattice | Markup duplicado entre homepage e estudos de caso | Componente partilhado ou asset SVG unico por diagrama |

## 10. Delta de redesign em curso (nao commitado, observado as 20:45 UTC)

Durante a auditoria, a working tree recebeu alteracoes de redesign ainda nao commitadas. No que toca a imagens, esse delta ja tratou parte dos problemas da baseline:

- Capa social corrigida: `public/og-cover.svg` passou a ter base64 valido (12.020 caracteres, multiplo de 4) e `public/og-cover.png` foi regenerado (130.082 bytes), com o retrato presente no terco direito (verificado por amostragem de cores). Recomenda-se confirmar visualmente o resultado final e manter a verificacao automatica sugerida na seccao 6.1.
- `og:image` das 5 paginas de caso com capa (HOOP, MRDR., RAW., RunLattice, SaborGest) passou de `og-cover.svg` para `og-cover.png`. Continuam em falta: `og:image` em `basket-hub.html` e a troca em `faq.html` (ainda aponta para o SVG). As capas por projeto continuam por fazer.
- Os dois ficheiros base64 duplicados (`src/rawScreenshots.js` e `public/raw-screenshots.js`) foram removidos da working tree. Falta atualizar a frase correspondente em `public/privacy.html`.
- Integra `public/runlattice-logo.svg` no cartao do RunLattice (classe `runlattice-brand`, sobre o painel escuro do diagrama, com `width={1024} height={559}` corretos) e tambem no estudo de caso `runlattice.html` (imagem 1024 x 559). A variante para fundos claros continua sem uso.
- Passa a renderizar `public/favicon.svg` como marca no cabecalho, no rodape e num cartao "bento" da seccao Sobre (classe `brand-mark`). Nota: usar o ficheiro chamado `favicon.svg` como logotipo da interface e semanticamente confuso; recomenda-se renomear a fonte da marca (por exemplo `brand-mark.svg`) e manter `favicon.svg` apenas como icone. Confirmar tambem o contraste do glifo `#EC5E27` sobre o fundo do cartao bento.
- Corrige os `width`/`height` das capturas RAW. no cartao (valores reais) e reorganiza a grelha: `home.png` em largura total, `the-lab.png` como panorama em linha inteira com `object-fit: contain`. As dimensoes declaradas em `public/projects/raw.html` (1200 x 750) e em `mrdr.html` (1200 x 675) continuam por corrigir.
- Acrescenta um selo sobre o retrato do hero ("Estagio - Fev. 2027"), uma faixa tipografica de tecnologias e um `public/projects/case-study.css` partilhado pelas paginas de caso, sem novos ficheiros de imagem.
- Nao altera: a publicacao do PNG master do retrato (o script de verificacao continua a exigi-lo), o sistema de favicons/manifest (paginas de caso continuam sem `rel="icon"`), as imagens remotas do HOOP/Two of Hearts/Todo App, nem a ausencia de imagens reais do SaborGest.

Este inventario continua valido para a baseline; quando o delta for integrado, as linhas da seccao 5 relativas a capa social, `og:image` em SVG, ficheiros base64, `runlattice-logo.svg`, `favicon.svg` e dimensoes RAW. no cartao devem ser atualizadas.

## 11. Assets a produzir (lacunas confirmadas)

Nenhum destes ficheiros existe no repositorio na baseline; sao necessidades do redesign, nao inventario:

1. Capturas reais do SaborGest (painel web e quiosque Android) ou, interinamente, `saborgest-system.svg` unico.
2. Capturas reais do editor do RunLattice (quando o prototipo estiver apresentavel).
3. Capturas reais do MRDR. (provas, suspeitos, cronologia) para galeria do estudo de caso.
4. Capa social corrigida `og-cover.png` (1200 x 630, com retrato) e capas sociais PNG por estudo de caso.
5. Conjunto completo de icones: `apple-touch-icon.png` 180 x 180, icones PWA 192 e 512, variante maskable, a partir do glifo recortado.
6. Variantes responsivas WebP/AVIF das capturas RAW. e das imagens HOOP, Two of Hearts e Todo App apos vendoring.
7. Opcional: captura vertical de telemovel do RAW.; visual do Basket Hub; capturas do website Nova Imagem se esse projeto entrar no portfolio (com autorizacao do cliente).

## 12. Verificacoes feitas e limites

- Todas as referencias locais a imagens foram verificadas quanto a existencia: 0 ficheiros em falta.
- Dimensoes e tamanhos foram medidos nos ficheiros locais (PIL/`file`); hashes SHA-256 confirmaram os duplicados (`src/rawScreenshots.js` igual a `public/raw-screenshots.js`; os 4 data URI iguais aos PNG de `public/images/raw/`; os 36 ficheiros comuns entre `public/` e `dist/` iguais).
- O conteudo visual foi confirmado por inspecao direta do retrato (master e WebP), de `og-cover.png`, de `logo.png` e das capturas `home.png` e `the-lab.png` do RAW. Os SVG foram inspecionados pelo codigo (viewBox, textos, preenchimentos e estrutura).
- Limites: as dimensoes e o conteudo das 5 imagens remotas nao puderam ser medidos localmente; a disponibilidade foi apenas amostrada ao nivel do fetch (estado 200 em 3 URLs, sem conteudo legivel por serem binarios). Antes do vendoring, confirmar visualmente cada imagem e as suas dimensoes reais.
- Este documento nao alterou codigo da aplicacao. A unica escrita feita foi este inventario em `docs/INVENTARIO-IMAGENS.md`.


## 13. Delta final do redesign integrado (2026-12-08)

Estado apos a integracao completa do redesign "Creative Engineering", para alem do delta parcial da seccao 10:

- Marca da interface: usa `public/logo.png` (a marca oficial 400 x 400) no cabecalho, no rodape e no cartao bento "ALV16 STUDIOS"; `favicon.svg` ficou ligado como icone SVG no `index.html` e nas paginas de caso (com `logo.png` como PNG). O tema do manifest passou a `#111111`.
- RunLattice: `runlattice-logo.svg` integrado no cartao da homepage e no estudo de caso, sobre o painel escuro do diagrama, com dimensoes reais 1024 x 559. A variante de tinta escura continua sem uso porque os paineis do projeto sao escuros nos dois temas.
- RAW.: grelha editorial de 2 colunas (captura principal em largura total, duas capturas de modo com `object-fit: contain`, panorama `the-lab.png` em linha inteira sem corte); dimensoes reais declaradas na homepage e em `raw.html` (1850 x 848, 1561 x 942, 1587 x 794, 1601 x 441).
- MRDR.: dimensoes corrigidas para 1200 x 630 na homepage e em `mrdr.html`; capa apresentada em caixa com a mesma proporcao (sem letterbox) com chips de evidencia (pistas, suspeitos, cronologias).
- Capa social: `og-cover.png` regenerado (1200 x 630, retrato no painel direito, texto "SOFTWARE DEVELOPMENT STUDENT - PORTUGAL") e `og-cover.svg` corrigido com base64 valido; `og:image` em PNG nas 6 paginas de caso (incluindo `basket-hub.html`).
- Vendoring das 5 imagens remotas: HOOP (home, produto, carrinho), Two of Hearts e Todo App foram descarregadas dos repositorios publicos, convertidas para WebP (largura maxima 1200 px, qualidade 80) e servidas do proprio site em `public/images/hoop/*.webp`, `public/images/two-of-hearts.webp` e `public/images/todo-app.webp` (total ~170 KB, contra ~3 MB do PNG principal do HOOP). A pagina de privacidade foi atualizada: o GitHub so e contactado atraves de ligacoes externas.
- Removidos os duplicados base64 `src/rawScreenshots.js` e `public/raw-screenshots.js` (220.248 bytes cada, nunca importados nem carregados).
- Continua por resolver (decisao futura, sem impacto visual): o PNG master do retrato (1,87 MB) continua publicado porque o script de verificacao o exige; variantes WebP 480w/800w das capturas RAW. e capturas reais do SaborGest, RunLattice e MRDR. continuam como lacunas de conteudo (seccao 11).
