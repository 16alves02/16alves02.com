# Claims verificadas - Portfolio de Leonardo Alves

Data da verificacao: 2026-12-08
Ambito: claims factuais que o revamp do portfolio vai publicar, verificadas contra codigo, repositorios e documentos fonte.
Regra de uso: a equipa de design e copy deve seguir este documento. Onde uma claim esta marcada como SOFTENED, CONTRADICTED ou UNVERIFIABLE, a redacao atual nao deve ser publicada sem a correcao indicada.

## Nota metodologica e limite desta execucao

- HOOP foi verificado diretamente no clone local `~/workspace/github/hoop-audit` (branch de producao), incluindo execucao de `npm test`.
- RunLattice foi verificado parcialmente via ferramentas de leitura do GitHub: listagem da raiz, `README.md` completo e `package.json` completo (commit `6a5386f`).
- Apos essas leituras, a API MCP do GitHub devolveu HTTP 429 (rate limit). Por regra de seguranca de servico, um 429 e um hard stop: nao foram feitos mais pedidos ao GitHub nesta execucao, por nenhum canal alternativo.
- Consequencia: MRDR, SaborGest e o codigo interno do RunLattice (motor de execucao, testes, CI) nao puderam ser lidos ao nivel do codigo nesta execucao. Para esses projetos, a evidencia disponivel e: portfolio (`src/App.jsx`, `public/projects/*.html`, `README.md`), snapshot do README de perfil GitHub de 2026-12-08, inventario de repositorios de 2026-12-08, snapshots locais do RAW em `~/workspace/github/raw-conflitos/` e o commit head registado do SaborGest.
- Tudo o que nao foi lido ao nivel do codigo esta marcado UNVERIFIABLE e precisa de uma segunda passagem de verificacao apos o rate limit expirar, antes de ser publicado como facto.
- READMEs de repositorio sao tratados como declaracoes do projeto, nao como prova de codigo. Onde so existe README, isso esta indicado.

Legenda de estados por funcionalidade: Implemented (implementado e lido no codigo), Tested (coberto por testes executados ou existentes), Simulated (simulado, sem backend real), In development (em desenvolvimento), Planned (planeado, ainda nao implementado).

---

## HOOP

Fonte: clone local `hoop-audit`, HEAD `9a92e6a`, com merge da PR #35 em `cd4fe88`.

### VERIFIED

- Stack: React 19.2, TypeScript 5.9, Vite 7.2, React Router DOM 7.9, React Icons 5.5. Evidencia: `package.json`.
- Testes: 83 testes, 83 a passar, 0 a falhar, em 13 ficheiros em `tests/`. Evidencia: execucao local de `npm test` nesta verificacao. Cobertura: logica de carrinho e favoritos, paginacao, filtros e parametros canonicos de URL, pesquisa, integridade do catalogo, validacao e regras de acesso do checkout, SEO, storage resiliente, sessao de autenticacao simulada.
- CI: workflow `.github/workflows/ci.yml` com `npm ci`, auditoria de dependencias (falha em advisories high/critical de producao), `npm test`, ESLint e build de producao.
- Catalogo: 66 produtos em `src/data/produtos.json`. Evidencia: contagem direta e teste de integridade que refere "os 66 produtos reais do catalogo".
- SEO e prerender: 76 rotas publicas prerenderizadas (10 rotas indexaveis estaticas mais 66 paginas de produto), geradas por `scripts/prerender.mjs` a partir de `src/seo/routes.ts`, com titulo, descricao, canonical, Open Graph/Twitter, JSON-LD sem `offers` nem `aggregateRating`, sitemap e robots gerados da mesma fonte. Evidencia: `src/seo/routes.ts` (`rotasPrerender`), `dist/` com 66 ficheiros em `dist/produto/` e 12 HTML na raiz (incluindo `spa-shell.html` noindex e `404.html`).
- Checkout simulado e so cartoes de teste: a validacao aceita apenas numeros de cartao de teste conhecidos (exemplo 4111 1111 1111 1111), rejeita cartoes reais, nao transmite nem guarda dados de pagamento. Evidencia: `src/context/checkoutValidation.ts`, `src/pages/CheckoutPagamento.tsx` (nota de demonstracao visivel) e testes em `tests/checkout-validation.test.mjs`. MB WAY, Multibanco, PayPal, Apple Pay e Google Pay sao simulacoes visuais.
- Autenticacao simulada: sem provider real, sem passwords pedidas nem guardadas, sessao apenas local. Evidencia: README do repositorio e `src/context/AuthContext` (descrito no README e consistente com os testes de sessao).
- Acessibilidade implementada (elementos concretos): landmarks semanticos (`header`, `nav` com `aria-label`, `main#main-content`, `footer` em `src/Layout.tsx`), skip link para resultados, FAQ com `aria-expanded` e `aria-controls`, paginacao com `aria-label` e `aria-current="page"`, seletor de ordenacao com label programatica (`label htmlFor="ordenar-produtos"`), campos com labels, dimensoes explicitas de imagem via `ImageLoader` (width/height), divisao de codigo por rota com `lazy()` em `src/App.tsx` (20 rotas lazy).
- Alvos de 48px: regras `min-height: 48px` e `min-width: 48px` amplamente presentes nos CSS (Layout, Carrinho, Checkout, Home, ProdutoDetalhes, Pesquisa).
- Estado "reteste Lighthouse pendente": consistente com o README do repositorio, que lista testes manuais de acessibilidade e revalidacao como trabalho futuro. Nenhum relatorio Lighthouse foi encontrado no repositorio.

### SOFTENED

- Claim: "alvos interativos de 48 x 48 px" (como garantia universal).
  Redacao segura: "alvos interativos com minimo de 48px nos controlos principais".
  Motivo: as regras de 48px sao abrangentes mas nao foi feita uma auditoria elemento a elemento a todos os controlos.
- Claim: qualquer formulacao que sugira conformidade WCAG (por exemplo "acessivel" sem qualificador, ou selo WCAG).
  Redacao segura: "melhorias de acessibilidade publicadas: landmarks, navegacao por teclado, labels, FAQ e paginacao com semantica acessivel; validacao final com leitores de ecra e Lighthouse ainda pendente".
  Motivo: nao existe ferramenta automatizada de acessibilidade (axe, pa11y) no repositorio nem testes com leitores de ecra executados. O proprio README lista "Complete manual accessibility testing" como melhoria futura.
- Claim: "esta em validacao uma ultima correcao da navegacao movel e da estrutura da arvore de acessibilidade" e, no estudo de caso, "titulo principal unico e nomes dos links dos cartoes".
  Redacao segura: manter como trabalho em validacao, nunca como concluido.
  Motivo: no codigo atual ja existe um `h1` por pagina e links de cartao com nome do produto e `aria-label` especifico (`src/components/ProdutoCard.tsx`), mas a navegacao movel usa `inert` e `aria-hidden` condicionais que ainda nao foram validados em dispositivo real (o proprio registo do projeto indica verificacao em telemovel real em falta). Publicar apenas apos validacao.

### UNVERIFIABLE

- Pontuacoes Lighthouse atuais (performance, acessibilidade, SEO): sem relatorio no repositorio. Nao publicar numeros.
- Comportamento em telemovel real estreito (320px): nao verificado nesta passagem.

### CONTRADICTED

- Nenhuma claim factual central do HOOP foi contradita. O texto atual do portfolio para o HOOP e, no essencial, honesto e alinhado com o codigo.

### Estados por funcionalidade - HOOP

- Catalogo, pesquisa, filtros, favoritos, carrinho: Implemented e Tested (logica).
- Checkout: Simulated (so cartoes de teste).
- Autenticacao e conta: Simulated.
- SEO e prerender (76 rotas): Implemented e Tested (testes de SEO e sitemap).
- Acessibilidade: Implemented (elementos listados); validacao completa In development.
- Backend comercial e pagamentos reais: Planned (nao existe).

---

## RunLattice

Fonte: verificacao de codigo profunda 2026-12-08 (clone local, tip 6a5386f, 215 ficheiros). Relatorio completo: ~/workspace/github/security-audit-2026-12-08/findings-runlattice-deep.md (seccao 6).

### VERIFIED (codigo)

- Acao Discord: Implemented + Tested (integracao atraves do worker BullMQ real, provider simulado). worker/index.ts linhas 95-131.
- Acao HTTP/REST: Implemented + Tested (integracao). safe-http.ts com IP pinning e confinamento de base-path; executor linhas 378-436.
- Acoes Slack, Gmail, Google Sheets (read/append): Implemented + Unit-tested only. Executores reais (worker linhas 203-376), OAuth com rotacao/PKCE; sem testes de integracao nem validacao com contas reais.
- Motor de execucao: Implemented (traversal real). Lease fencing, step ledger, outbox, quotas; limites: 1 trigger, no maximo 1 condicao, sem paralelismo/loops/retoma.
- Triggers: manual Implemented+Tested; cron Implemented+Tested (BullMQ schedulers, timezones IANA); webhook assinado Implemented+handler-tested MAS bloqueado no routing do deployment por middleware (finding RL-01) - nao afirmar triggers webhook live ate corrigir e reverificar.
- Stripe billing: Implemented + Partially tested. Checkout/Portal/webhooks/entitlements por price-ID; testes locais com chaves falsas; sandbox E2E pendente (o proprio README o declara) e RL-01 bloqueia a entrega de webhooks no deployment. Nao afirmar pagamentos live.
- Persistencia: Implemented. Modelos Prisma completos, 22 migrations com RLS lockdown; credenciais de integracao AES-256-GCM + AAD, nunca devolvidas por APIs.
- AI planning: Implemented (desativado por omissao) + Unit-tested; drafts review-only. AI dry-run: Simulated por desenho, corretamente separado.
- Testes: 39 ficheiros, ~204 unitarios + ~11 integracao. Gaps: sem integracao Slack/Gmail/Sheets, sem teste middleware+webhook routing, sem E2E sandbox real.
- Seguranca (auditoria): IDOR tenant-scoped verificado; SQL apenas parametrizado; defesa SSRF exemplar; sem eval/code nodes. Findings: RL-01 High (middleware bloqueia webhooks), RL-03 ciphertext em listagem, RL-02 sem .gitignore, RL-05 workflows tag-pinned + auto-commit de audit fix, RL-06 sem rate limiting em webhooks/health, RL-04 compose exposto (dev local).

### Estados por funcionalidade - RunLattice (verificado 2026-12-08)

- Workspaces autenticados e editor visual: Implemented.
- Execucao Redis/BullMQ (1 trigger, 1 condicao): Implemented (real).
- Discord, HTTP: Implemented + Tested (integracao, providers simulados).
- Slack, Gmail, Sheets: Implemented + Unit-tested only.
- Webhook assinado: Implemented + handler-tested; bloqueado no deployment (RL-01) - In development ate correcao.
- Cron: Implemented + Tested.
- Stripe billing: Implemented em codigo; validacao sandbox E2E Planned.
- AI planning: Implemented (desativado por omissao); AI dry-run: Simulated (por desenho).
- Drive/Shopify/GitHub/Stripe-como-integracao, triggers de eventos nativos: Planned. Code nodes: Absent.
- Producao: Planned (prototipo, nao production-ready).

---

## SaborGest

Fonte: inventario de repositorios (privado, PHP), snapshot do README de perfil, README do portfolio, estudo de caso do portfolio, commit head registado. Codigo nao lido devido ao 429. Nenhum codigo foi executado, conforme autorizacao apenas de leitura.

### VERIFIED

- O repositorio `16alves02/SaborGest` e privado. Evidencia: inventario de 2026-12-08 ("SaborGest private active main PHP"), snapshot do README de perfil ("source code is private") e README do portfolio ("Source code is private").
- Linguagem principal PHP. Evidencia: inventario.
- O commit head registado e `b672518` (2026-11-21), com mensagem sobre guia de estudo de JWT e picagem no quiosque, autor registado como "Claude" com coautoria de IA. Evidencia: snapshot `saborgest-head-start.json`.
- Enquadramento academico e estado "em desenvolvimento, nao preparado para producao": consistente entre portfolio, perfil e estudo de caso.

### SOFTENED

- Claim: "Sistema de gestao para pequenos negocios de restauracao" (App.jsx) contra "pequenas padarias e pastelarias" (estudo de caso) e descricao do repositorio "operational management in bakeries and pastry shops".
  Redacao segura: "pequenas padarias e pastelarias" (o alvo especifico declarado no repositorio), ou manter "pequenos negocios de restauracao" apenas se Leonardo confirmar o ambito generico.
- Claims de funcionalidades (colaboradores, horarios, picagens, relatorios de horas, stock com movimentos de entrada/saida/desperdicio/ajuste, leitura de codigos de barras por camara, autenticacao por chave de dispositivo, PIN no quiosque): todas constam do estudo de caso mas nenhuma foi lida no codigo.
  Redacao segura: apresentar como ambito do projeto em desenvolvimento, com estado por funcionalidade, e nao como funcionalidades concluidas. Exemplo: "Projeto academico em desenvolvimento para gestao de equipas, horarios, assiduidade e stock, com painel Web, API REST e quiosque Android em construcao."
- Claim: "Projeto academico individual" (estudo de caso).
  Redacao segura: nao afirmar autoria individual exclusiva ate existir contagem de commits por autor. Ver UNVERIFIABLE.

### UNVERIFIABLE

- Versao de PHP (o estudo de caso indica PHP 8.3), uso de MySQL contra MariaDB, existencia de Retrofit no Android, JWT, autenticacao por chave de dispositivo implementada, validacao do build Android: nada disto foi lido em manifestos ou codigo nesta execucao.
- Autoria verificada 2026-12-08 (historico completo, 80 commits, 2026-10-23 a 2026-11-21): 16alves02 com 44 commits (55%, fase principal/nucleo da app, sem trailers de IA); claude com 35 commits (43.8%, 2026-11-16 a 21, com trailers de coautoria Claude Sonnet - fase de demo, hardening Android e documentacao); 13alves05 com 1 commit (sincronizacao). Redacao honesta no portfolio: projeto liderado por Leonardo, nucleo desenvolvido por ele; fase final assistida por IA com atribuicao explicita no historico.
- Testes, CI e testes de aceitacao: o estudo de caso indica testes de aceitacao pendentes; existencia de testes automatizados nao verificada.

### CONTRADICTED

- Estudo de caso (`public/projects/saborgest.html`): "O codigo-fonte e publico" e "The source code is public". Falso: o repositorio e privado (tres fontes concordantes). Corrigir para "codigo-fonte privado".
- App.jsx liga o cartao SaborGest a `https://github.com/16alves02/SaborGest`. Para visitantes, um repositorio privado devolve 404. Remover o link ou rotular "Projeto privado" sem link, como ja acontece com o RAW.
- App.jsx lista a stack como "PHP, Kotlin, MySQL, REST API" e o estudo de caso acrescenta "PHP 8.3" e "Retrofit" e "JWT". Sem leitura de manifestos, as versoes e bibliotecas especificas nao devem ser publicadas como facto.

### Estados por funcionalidade - SaborGest

- Painel Web, API REST, quiosque Android: In development (ambito declarado; codigo nao verificado).
- Picagens, horarios, stock, relatorios: In development.
- Autenticacao por chave de dispositivo: declarada Implemented no estudo de caso; tratar como In development ate verificacao.
- Configuracao de chaves por tablet, validacao do build Android, alojamento UA, testes de aceitacao, backups: Planned (declarado no proprio estudo de caso).
- Producao: nao preparado.

---

## MRDR.

Fonte: verificacao de codigo 2026-12-09 (leituras GitHub: src/data/daily.ts, src/screens/DailyChallenge.tsx, src/screens/Achievements.tsx, src/store/progress.ts, src/App.tsx, index.html, README.md do repositorio) mais auditoria de seguranca 2026-12-08 (motor, gerador, campanha, service worker) e verificacao live dos dois URLs de preview em 2026-12-09.

### VERIFIED

- Repositorio 16alves02/mrdr privado, branch master, TypeScript. Stack React 19, TypeScript 6, Vite 8, Capacitor 8.6, Zustand. Evidencia: README e package.json (auditoria 2026-12-08).
- Desafio diario: Implemented. src/data/daily.ts deriva uma semente deterministica da data (seedFromDateKey) e gera o caso com generateValidatedCase (dificuldade 3, mesmo caso para todos os jogadores no mesmo dia). src/screens/DailyChallenge.tsx mostra o caso do dia, estado de conclusao e estrelas. src/store/progress.ts regista a conclusao diaria (daily, dailyCompletions, melhores estrelas) e desbloqueia a conquista daily-3 aos 3 dias concluidos. Rota ligada em src/App.tsx (view daily, caso com isDaily).
- Conquistas: Implemented. Cinco ids em src/store/progress.ts (first-case, perfect-5, world-1-clear, no-hints, daily-3), logica de desbloqueio em recordCaseResult e na conclusao diaria, persistidas em localStorage com normalizacao defensiva. src/screens/Achievements.tsx lista conquistas bloqueadas/desbloqueadas e estatisticas (casos resolvidos, estrelas, dicas).
- Validacao de solucao unica: Implemented. O gerador (src/engine/generator.ts) so aceita casos com exatamente um culpado sobrevivente e pistas desbloqueaveis (generateValidatedCase, usado tambem pelo desafio diario). Testes do motor e dos casos gerados existem (src/engine/__tests__, src/store/__tests__, src/screens/__tests__/CaseScreen.test.tsx) e o README declara cobertura da validacao nos 200 casos da campanha, determinismo do diario e persistencia.
- Campanha: 200 casos em 20 mundos (18 distritos continentais mais Acores e Madeira), 10 casos por mundo, declarada no README e consistente com src/data/campaign.ts lido na auditoria. Contagem nao refeita caso a caso nesta passagem.
- Progressao local, caderno de investigacao (notas e provas afixadas), investigacoes retomaveis: Implemented (progress.ts, CaseScreen; auditoria).
- PWA e offline: manifesto e service worker presentes (index.html liga /manifest.json; public/sw.js trata pedidos GET same-origin). Sem contas nem chamadas de rede no codigo revisto: offline por desenho. Validacao em dispositivos fisicos continua pendente (o proprio README o declara).
- Preview Web publico: EXISTE e esta ativo. URL canonico https://mrdr-theta.vercel.app/ (canonical e JSON-LD em index.html) e alias https://mrdr-16alves02.vercel.app (link "Play MRDR" do README e "web preview" do perfil GitHub). Ambos verificados live em 2026-12-09 a servir a aplicacao. O portfolio liga o canonico mrdr-theta.
- Estado nativo: Android sem versao assinada nem submissao a Play Store; build iOS nao validado em Xcode; revisao manual de jogabilidade pendente. Evidencia: seccao de release status do README.

### SOFTENED

- Claim: "versao funcional concluida" sem contexto. Redacao segura: manter, com preview Web ativo e distribuicao nativa pendente indicados em conjunto.
- Claim: numeros Lighthouse. Redacao segura: nao publicar pontuacoes; apenas que o CI executa Lighthouse com limiares configurados (acessibilidade 0.95, boas praticas 0.90, SEO 0.90, performance 0.80 aviso), segundo o README. Nenhum relatorio foi lido.
- Idiomas: a interface existe em 10 idiomas, mas a narrativa dos casos e nativa apenas em PT e EN (nos restantes idiomas a narrativa fica em ingles, por desenho). Nao afirmar casos traduzidos em 10 idiomas.

### UNVERIFIABLE

- Qualidade de jogabilidade e equilibrio de dificuldade: exigem teste jogado em dispositivos fisicos (pendente).
- Estado em tempo real do deployment apos 2026-12-09: reverificar antes de republicar o link.

### CONTRADICTED

- Resolvida a contradicao anterior: o "web preview" do perfil GitHub (mrdr-16alves02.vercel.app) esta ativo e serve o jogo; a afirmacao antiga do estudo de caso ("sem demo Web publica") estava errada e foi corrigida. Nota: o README do mrdr tem uma frase desatualizada ("A public web deployment is not currently linked from this repository") que contradiz o seu proprio link Play; correcao sugerida no repositorio mrdr (fora do portfolio).
- App.jsx ligava o cartao ao repositorio privado; corrigido para o preview Web publico, com codigo-fonte privado indicado no texto.

### Estados por funcionalidade - MRDR.

- Jogo de deducao (casos procedurais, pistas, suspeitos, alibis, cronologias): Implemented.
- Validacao de solucao unica: Implemented e Tested (testes do motor declarados e existentes).
- Campanha 200 casos / 20 mundos: Implemented segundo README e campaign.ts (contagem nao refeita).
- Desafio diario deterministico: Implemented.
- Conquistas (5) e estatisticas: Implemented.
- Progressao local, caderno, investigacoes retomaveis: Implemented.
- PWA e offline: Implemented por desenho; validacao em dispositivos fisicos Planned.
- Preview Web publico: Implemented (live em 2026-12-09).
- Android assinado e Play Store: Planned.
- iOS validado: Planned.

---

## RAW.

Fonte: verificacao de codigo 2026-12-09 sobre o snapshot local ~/workspace/github/fixes/raw-app (catalogos, testes, i18n, migracoes, API) mais listagem GitHub de src/data/modes/unfiltered (28 ficheiros) na mesma data. O snapshot local e parcial (sem package-lock, node_modules, public/, index.html, src/test-setup.js, src/utils/ e sem os JSON de unfiltered), por isso os testes nao puderam ser executados localmente (ver bloco de execucao no fim desta seccao).

### VERIFIED

- Total de baralhos: 27. Evidencia: src/data/gameCatalog.web.js e src/data/gameCatalog.play.js definem os mesmos 27 ids; src/data/gameCatalog.web.test.js afirma toHaveLength(27) e src/data/gameCatalog.play.test.js afirma 27 entradas unicas ("shows all 27 deck entries across the three modes").
- Modos de jogo: 3. THE DEEP END (13 baralhos: dq, nt, int, ts, cpl, sm, ld, fam, tab, dat, friendship, road-trip, core-memories), UNFILTERED (10: spicy, afterdark, tod, nhie, kmk, wiml, flags, wyr, hot-takes, confessions) e THE LAB (4: imp, fw, wao, hypothetically). 13 + 10 + 4 = 27. Evidencia: os dois catalogos e o teste que afirma Object.keys(configs) igual a [deep, unfiltered, lab].
- Seis idiomas de interface: EN, PT-PT, ES, FR, DE, IT. Evidencia: src/i18n.js (playMessages e messages), src/config/languages.test.js e testes de catalogo por idioma.
- Conteudo de cartas em PT-PT e EN: 27 baralhos. 21 baralhos originais tem ficheiros JSON PT (sem sufixo) e EN (.en.json): 10 Deep End, 8 Unfiltered (inclui couples-after-dark) e 3 Lab. Os testes decks.test.js e decks-language.test.js cobrem 20 deles carta a carta (o couples-after-dark nao esta nessas listas mas os ficheiros existem, listagem GitHub 2026-12-09). Os 6 baralhos da expansao (friendship, road-trip, core-memories, hot-takes, confessions, hypothetically) foram semeados na base de dados pela migracao 010 com titulos, descricoes e 12 cartas por baralho nos seis idiomas.
- Conteudo em ES, FR, DE e IT (por idioma, mesma cobertura nos quatro): 27 baralhos ao nivel das fontes, em tres camadas. (a) 13 baralhos com ficheiros JSON de locale completos e contagens de cartas correspondentes ao PT: os 10 Deep End (contagens verificadas ficheiro a ficheiro em 2026-12-09), couples-after-dark, would-you-rather e kiss-marry-kill. (b) 8 baralhos com pacotes de localizacao gerados por variantes: flags, forbidden-words, the-impostor e wrong-answers-only (src/data/localizedLabDecks.js, testado em localizedLabDecks.test.js: 199/200/194 cartas) e spicy, truth-or-drink, never-have-i-ever e who-is-most-likely (lib/restrictedLocaleData.js via lib/restrictedDecks.js). (c) Os 6 baralhos da expansao com traducoes semeadas na BD (migracao 010; teste deckExpansionMigration.test.js afirma 72 cartas e os seis locales). Nenhum baralho fica sem fonte de conteudo nos seis idiomas; o aviso na app ("All 20 decks have localized content", src/i18n.js messages) esta desatualizado face ao catalogo de 27 (20 corresponde ao conjunto localizado anterior a expansao e sem contar couples-after-dark).
- Servico na edicao Web: apenas fam, tab, imp e wao tem dados no bundle (fam/tab com locales ES/FR/DE/IT via src/data/deckLocales.js; imp/wao PT/EN no bundle). Os restantes 23 sao servidos pela API (api/decks/restricted.js e catalog.js) a partir da base de dados Supabase, com declaracao de idade verificada no servidor (token assinado; migracao 015). As migracoes 013/014 provam traducoes ES/FR/DE/IT do The Impostor na BD. O seed da BD para os baralhos originais e gerado por script local com output ignorado pelo Git, por isso o estado exato da BD em producao nao e provavel apenas a partir do repositorio.
- Testes existentes (lidos, nao executados nesta passagem): catalogos Web/Play (27 baralhos, 3 modos, payloads restritos fora do bundle, 4 baralhos gratuitos no Play), deckLocaleCoverage (apenas fam/tab como conteudo publico localizado no bundle), localizedLabDecks, decks/decks-language (20 baralhos PT/EN carta a carta), deckExpansionMigration (6 baralhos, 72 cartas, 6 locales), App.test (acesso com declaracao de idade 12+/18+, definicoes multilingues, continuidade de sessao), languages.test.
- Favoritos e sessoes locais, PWA com service worker que nao guarda respostas /api, Capacitor presente (preparacao nativa e edicao Play com 4 baralhos gratuitos agrupados e 23 Premium apenas com metadados). Evidencia: catalogos, App.jsx/Game.jsx, auditoria 2026-12-08.

### SOFTENED

- Claim: "conteudo localizado em seis idiomas" sem detalhe. Redacao segura no portfolio: indicar as tres camadas (ficheiros completos em 13, pacotes gerados por variantes em 8, traducoes na BD em 6) e que os baralhos restritos sao servidos pela API/BD. O conteudo gerado por variantes parte de bases pequenas por idioma (cerca de 32 itens expandidos por variantes ate cerca de 195 cartas): e localizacao real mas repetitiva, e deve ser descrito como gerado, nao como traducao editorial completa.
- Claim: "experiencia PWA preparada para utilizacao offline". Redacao segura: manter "comportamento offline ainda a ser validado em diferentes dispositivos".
- Edicao Play: nos idiomas ES/FR/DE/IT, o The Impostor agrupado usa palavras em ingles (getPlayLocalizedDeckData sem locale Lab cai para EN; o aviso playMessages em i18n.js declara-o). Nao afirmar paridade total de conteudo na edicao Play.

### UNVERIFIABLE

- Estado exato das traducoes na BD de producao para os baralhos originais (seed local nao versionado) e comportamento live da API por locale: nao testados ao vivo nesta passagem.
- Qualidade editorial das traducoes ES/FR/DE/IT alem das contagens e da distincao verificada por testes em fam/tab.
- Execucao dos testes e build do raw-app: bloqueada localmente (ver abaixo). Os resultados de CI nao foram lidos.

### CONTRADICTED

- Resolvida a contradicao 27 contra 20: 27 e o total atual do catalogo (provado por dois testes de catalogo); 20 e o numero no aviso de localizacao da app, desatualizado. A afirmacao antiga do portfolio ("27 baralhos") estava certa no total mas errada ao implicar cobertura uniforme sem detalhe; a redacao atual publica 27/3/6 com o detalhe das camadas.
- O aviso na app deve ser corrigido no raw-app (sugestao fora do portfolio): trocar "All 20 decks..." por uma contagem coerente com 27 baralhos, ou remover o numero.

### Execucao de testes do raw-app (2026-12-09)

- Nao executada. Bloqueio exato: o snapshot local nao tem package-lock.json (npm ci falha com EUSAGE) nem node_modules; npm install --offline falha com ENOTCACHED (pacotes @capacitor/android, @capacitor/core e dependencias do jsdom ausentes da cache npm local); faltam ainda ficheiros necessarios aos testes (src/data/modes/unfiltered/*.json, 28 ficheiros; src/test-setup.js; src/utils/; public/; index.html). Nao foi feito install com rede nem acionado GitHub Actions, por instrucao. Para executar: clone completo do repositorio mais npm ci com rede, ou CI do proprio repositorio.

### Estados por funcionalidade - RAW.

- Interface em seis idiomas: Implemented e Tested (testes de definicoes e catalogos).
- Catalogo 27 baralhos / 3 modos: Implemented e Tested (testes de catalogo afirmam as contagens; execucao local bloqueada, ver acima).
- Conteudo PT-PT/EN nos 27: Implemented (21 JSON + 6 BD).
- Conteudo ES/FR/DE/IT: Implemented em tres camadas (13 ficheiros completos, 8 pacotes gerados por variantes, 6 BD); qualidade editorial dos pacotes gerados In development.
- Favoritos e sessoes locais: Implemented e Tested.
- Acesso a baralhos restritos com declaracao de idade no servidor: Implemented e Tested (App.test, migracao 015).
- PWA: Implemented; offline In development (validacao pendente).
- Builds nativos via Capacitor / edicao Play: In development (4 baralhos agrupados, restantes Premium por rever).
- Backend social e contas sincronizadas: nao existe.

---

## Basket Hub e projetos complementares

### VERIFIED

- Basket Hub e projeto academico de grupo, com repositorio do grupo em `bmgoliveira-UA/basket-hub` (nao e repositorio pessoal de Leonardo). O portfolio rotula-o corretamente como projeto de grupo e nao como trabalho individual. Manter esse rotulo em destaque.
- Stack declarada Kotlin, Ktor, Thymeleaf, Exposed, H2: consistente entre App.jsx e estudo de caso. (Codigo nao lido nesta execucao.)

### SOFTENED

- Limitacoes declaradas no estudo de caso (rotas sem autenticacao nem autorizacao, CORS `anyHost()`, testes limitados): sao declaracoes autocriticas do proprio portfolio. Manter o rotulo "nao preparado para producao" e nao apresentar o Basket Hub como demonstracao de backend seguro.
- Tecnologias vindas de projetos de grupo (Ktor, Exposed, Thymeleaf, Python com Pandas/Whoosh/Pygame no Tocadiscos Editora): apresentar como exposicao em contexto academico de grupo, nao como proficiencia individual demonstrada.

### UNVERIFIABLE

- Funcionalidades do Basket Hub (equipas, jogadores, jogos, eventos, inscricoes, classificacoes, chaveamentos, estatisticas) e contribuicao individual de Leonardo dentro do grupo: nao verificadas ao nivel do codigo nem por historico de commits.
- Tocadiscos Editora, Todo App, ArraySorting e Two of Hearts: descricoes consistentes entre App.jsx, README do portfolio e perfil, mas codigo nao lido nesta execucao. ArraySorting e descrito no perfil como tendo testes automatizados; nao verificado.

### CONTRADICTED

- Nenhuma contradicao direta encontrada nas fontes disponiveis para estes projetos.

---

## Experiencia e formacao

Fontes cruzadas: App.jsx (seccao de experiencia e FAQ), README do portfolio e snapshot do README de perfil GitHub.

### VERIFIED (consistencia documental)

- ClickBeauty / Alvocromatico, estagio de backend (PHP, MySQL), abr. a jul. 2023: identico nas tres fontes.
- Associacao Estamos Juntos (AEJ), estagio de desenvolvimento Web, jul. 2022: identico nas tres fontes.
- Schmidt Light Metal Group, operador de maquina CNC, fev. 2025 a mai. 2026: identico nas tres fontes.
- MC, operador de loja, mai. a ago. 2024: identico nas tres fontes.
- CTeSP em Desenvolvimento de Software, ESAN, Universidade de Aveiro, 2025-2027: identico nas tres fontes.
- Curso profissional em Gestao e Programacao de Sistemas Informaticos, Escola Secundaria Dr. Serafim Leite, 2020-2023: identico nas tres fontes.
- Objetivo de estagio curricular de 680 horas a partir de fevereiro de 2027, remuneracao preferencial mas nao obrigatoria: identico no App.jsx e no README do portfolio.

### SOFTENED

- Titulo "Junior Web / Full-Stack Developer" (perfil GitHub) e "Software Developer" (titulo do portfolio): Leonardo e estudante em procura de estagio curricular. Redacao segura: "Estudante de Desenvolvimento de Software" como titulo principal, com o objetivo de estagio explicito. Evitar titulos que sugiram experiencia profissional como developer contratado.
- Localizacao "Aveiro, Portugal": Leonardo vive em Oliveira de Azemeis, distrito de Aveiro. Redacao segura: "Oliveira de Azemeis, Aveiro, Portugal" ou manter "Aveiro, Portugal" apenas como referencia distrital, com disponibilidade presencial indicada por zona.
- Lista de tecnologias no FAQ ("JavaScript, TypeScript, PHP, Kotlin, Python, C, SQL, React, Next.js, APIs REST, MySQL/MariaDB, PostgreSQL, Redis, Docker e Prisma"): cada tecnologia e rastreavel a pelo menos um projeto, mas com profundidades muito diferentes e varias vindas de projetos de grupo ou prototipos. Manter a frase existente "A experiencia pratica varia por tecnologia e projeto" e, idealmente, ligar cada tecnologia ao projeto que a demonstra.
- Docker: a evidencia e o `docker-compose.yml` do RunLattice para servicos locais (PostgreSQL e Redis). Redacao segura: "Docker Compose para servicos locais de desenvolvimento", nao "Docker" como competencia de deployment.

### UNVERIFIABLE

- Datas e funcoes de experiencia nao foram confirmadas por fontes externas (contratos, certificados). A consistencia entre as tres fontes e total, mas as tres derivam do proprio Leonardo. Publicar como percurso declarado.
- Sobreposicao Schmidt (fev. 2025 a mai. 2026) com o CTeSP (2025-2027): plausivel (trabalho e estudo em simultaneo), mas Leonardo deve confirmar que quer apresentar os dois periodos sobrepostos sem explicacao adicional.
- MariaDB contra MySQL: as fontes usam "MySQL/MariaDB" em conjunto. Sem leitura do SaborGest, nao afirmar experiencia separada com os dois motores.

### CONTRADICTED

- Nenhuma inconsistencia de datas ou funcoes foi encontrada entre App.jsx, README do portfolio e perfil GitHub. As tres fontes estao alinhadas.

---

## Safe copy bank

Textos curtos, prontos a usar, limitados ao que esta verificado ou devidamente qualificado. EN e PT-PT por projeto.

### HOOP

EN: "HOOP is an academic basketball-store frontend built with React 19, TypeScript and Vite. It includes product discovery over a 66-product catalogue, search, filters, favourites, a cart and a simulated checkout that only accepts public test card numbers. The build prerenders 76 public routes with per-route SEO metadata, and 83 automated tests cover the cart, filters, search, checkout validation and SEO logic. Authentication and payments are simulations; there is no commercial backend."

PT-PT: "O HOOP e um frontend academico de uma loja de basquetebol construido com React 19, TypeScript e Vite. Inclui descoberta de produtos num catalogo de 66 produtos, pesquisa, filtros, favoritos, carrinho e checkout simulado que apenas aceita numeros de cartao de teste publicos. O build gera 76 rotas publicas prerenderizadas com metadados de SEO por rota, e 83 testes automatizados cobrem carrinho, filtros, pesquisa, validacao do checkout e logica de SEO. A autenticacao e os pagamentos sao simulacoes; nao existe backend comercial."

Estado: Implemented e Tested (frontend e logica). Checkout e autenticacao: Simulated.

### RunLattice

EN: "RunLattice is an early-stage workflow automation prototype built with Next.js, React, TypeScript, PostgreSQL, Prisma, Redis and BullMQ. It provides authenticated workspaces, a visual workflow editor, templates, signed webhook triggers and scheduled runs, with execution limited to one trigger and at most one condition. Code-level verification (December 2026): the Discord and HTTP actions are implemented and integration-tested, Slack, Gmail and Google Sheets actions are implemented with unit tests, and Stripe billing code is complete with sandbox end-to-end validation pending. It is not production-ready."

PT-PT: "O RunLattice e um prototipo de automacao de workflows em fase inicial, construido com Next.js, React, TypeScript, PostgreSQL, Prisma, Redis e BullMQ. Disponibiliza workspaces autenticados, editor visual de workflows, modelos, triggers por webhooks assinados e execucoes agendadas, com a execucao limitada a um trigger e, no maximo, uma condicao. Verificacao ao nivel do codigo (dezembro de 2026): as acoes Discord e HTTP estao implementadas e testadas por integracao, as acoes Slack, Gmail e Google Sheets estao implementadas com testes unitarios, e o codigo de faturacao Stripe esta completo com validacao ponta a ponta em sandbox pendente. Nao esta preparado para producao."

Estado: prototipo In development. Discord: Implemented. Restantes acoes e Stripe: In development ate validacao.

### SaborGest

EN: "SaborGest is an academic project in development for small bakeries and pastry shops, covering staff, shifts, attendance and stock. It is being built as a web management panel with a PHP REST API, a relational database and a Kotlin Android kiosk for clock-ins. The source code is private, per-tablet device configuration, Android build validation, university hosting and acceptance testing are still pending, and it is not production-ready."

PT-PT: "O SaborGest e um projeto academico em desenvolvimento para pequenas padarias e pastelarias, abrangendo colaboradores, turnos, assiduidade e stock. Esta a ser construido como painel Web de gestao com API REST em PHP, base de dados relacional e quiosque Android em Kotlin para picagens. O codigo-fonte e privado, a configuracao de chaves por tablet, a validacao do build Android, o alojamento universitario e os testes de aceitacao continuam pendentes, e nao esta preparado para producao."

Estado: In development. Nada deve ser apresentado como concluido ou em producao.

### MRDR.

Fonte: verificacao de codigo 2026-12-09 (leituras GitHub: src/data/daily.ts, src/screens/DailyChallenge.tsx, src/screens/Achievements.tsx, src/store/progress.ts, src/App.tsx, index.html, README.md do repositorio) mais auditoria de seguranca 2026-12-08 (motor, gerador, campanha, service worker) e verificacao live dos dois URLs de preview em 2026-12-09.

### VERIFIED

- Repositorio 16alves02/mrdr privado, branch master, TypeScript. Stack React 19, TypeScript 6, Vite 8, Capacitor 8.6, Zustand. Evidencia: README e package.json (auditoria 2026-12-08).
- Desafio diario: Implemented. src/data/daily.ts deriva uma semente deterministica da data (seedFromDateKey) e gera o caso com generateValidatedCase (dificuldade 3, mesmo caso para todos os jogadores no mesmo dia). src/screens/DailyChallenge.tsx mostra o caso do dia, estado de conclusao e estrelas. src/store/progress.ts regista a conclusao diaria (daily, dailyCompletions, melhores estrelas) e desbloqueia a conquista daily-3 aos 3 dias concluidos. Rota ligada em src/App.tsx (view daily, caso com isDaily).
- Conquistas: Implemented. Cinco ids em src/store/progress.ts (first-case, perfect-5, world-1-clear, no-hints, daily-3), logica de desbloqueio em recordCaseResult e na conclusao diaria, persistidas em localStorage com normalizacao defensiva. src/screens/Achievements.tsx lista conquistas bloqueadas/desbloqueadas e estatisticas (casos resolvidos, estrelas, dicas).
- Validacao de solucao unica: Implemented. O gerador (src/engine/generator.ts) so aceita casos com exatamente um culpado sobrevivente e pistas desbloqueaveis (generateValidatedCase, usado tambem pelo desafio diario). Testes do motor e dos casos gerados existem (src/engine/__tests__, src/store/__tests__, src/screens/__tests__/CaseScreen.test.tsx) e o README declara cobertura da validacao nos 200 casos da campanha, determinismo do diario e persistencia.
- Campanha: 200 casos em 20 mundos (18 distritos continentais mais Acores e Madeira), 10 casos por mundo, declarada no README e consistente com src/data/campaign.ts lido na auditoria. Contagem nao refeita caso a caso nesta passagem.
- Progressao local, caderno de investigacao (notas e provas afixadas), investigacoes retomaveis: Implemented (progress.ts, CaseScreen; auditoria).
- PWA e offline: manifesto e service worker presentes (index.html liga /manifest.json; public/sw.js trata pedidos GET same-origin). Sem contas nem chamadas de rede no codigo revisto: offline por desenho. Validacao em dispositivos fisicos continua pendente (o proprio README o declara).
- Preview Web publico: EXISTE e esta ativo. URL canonico https://mrdr-theta.vercel.app/ (canonical e JSON-LD em index.html) e alias https://mrdr-16alves02.vercel.app (link "Play MRDR" do README e "web preview" do perfil GitHub). Ambos verificados live em 2026-12-09 a servir a aplicacao. O portfolio liga o canonico mrdr-theta.
- Estado nativo: Android sem versao assinada nem submissao a Play Store; build iOS nao validado em Xcode; revisao manual de jogabilidade pendente. Evidencia: seccao de release status do README.

### SOFTENED

- Claim: "versao funcional concluida" sem contexto. Redacao segura: manter, com preview Web ativo e distribuicao nativa pendente indicados em conjunto.
- Claim: numeros Lighthouse. Redacao segura: nao publicar pontuacoes; apenas que o CI executa Lighthouse com limiares configurados (acessibilidade 0.95, boas praticas 0.90, SEO 0.90, performance 0.80 aviso), segundo o README. Nenhum relatorio foi lido.
- Idiomas: a interface existe em 10 idiomas, mas a narrativa dos casos e nativa apenas em PT e EN (nos restantes idiomas a narrativa fica em ingles, por desenho). Nao afirmar casos traduzidos em 10 idiomas.

### UNVERIFIABLE

- Qualidade de jogabilidade e equilibrio de dificuldade: exigem teste jogado em dispositivos fisicos (pendente).
- Estado em tempo real do deployment apos 2026-12-09: reverificar antes de republicar o link.

### CONTRADICTED

- Resolvida a contradicao anterior: o "web preview" do perfil GitHub (mrdr-16alves02.vercel.app) esta ativo e serve o jogo; a afirmacao antiga do estudo de caso ("sem demo Web publica") estava errada e foi corrigida. Nota: o README do mrdr tem uma frase desatualizada ("A public web deployment is not currently linked from this repository") que contradiz o seu proprio link Play; correcao sugerida no repositorio mrdr (fora do portfolio).
- App.jsx ligava o cartao ao repositorio privado; corrigido para o preview Web publico, com codigo-fonte privado indicado no texto.

### Estados por funcionalidade - MRDR.

- Jogo de deducao (casos procedurais, pistas, suspeitos, alibis, cronologias): Implemented.
- Validacao de solucao unica: Implemented e Tested (testes do motor declarados e existentes).
- Campanha 200 casos / 20 mundos: Implemented segundo README e campaign.ts (contagem nao refeita).
- Desafio diario deterministico: Implemented.
- Conquistas (5) e estatisticas: Implemented.
- Progressao local, caderno, investigacoes retomaveis: Implemented.
- PWA e offline: Implemented por desenho; validacao em dispositivos fisicos Planned.
- Preview Web publico: Implemented (live em 2026-12-09).
- Android assinado e Play Store: Planned.
- iOS validado: Planned.

---

## RAW.

Fonte: verificacao de codigo 2026-12-09 sobre o snapshot local ~/workspace/github/fixes/raw-app (catalogos, testes, i18n, migracoes, API) mais listagem GitHub de src/data/modes/unfiltered (28 ficheiros) na mesma data. O snapshot local e parcial (sem package-lock, node_modules, public/, index.html, src/test-setup.js, src/utils/ e sem os JSON de unfiltered), por isso os testes nao puderam ser executados localmente (ver bloco de execucao no fim desta seccao).

### VERIFIED

- Total de baralhos: 27. Evidencia: src/data/gameCatalog.web.js e src/data/gameCatalog.play.js definem os mesmos 27 ids; src/data/gameCatalog.web.test.js afirma toHaveLength(27) e src/data/gameCatalog.play.test.js afirma 27 entradas unicas ("shows all 27 deck entries across the three modes").
- Modos de jogo: 3. THE DEEP END (13 baralhos: dq, nt, int, ts, cpl, sm, ld, fam, tab, dat, friendship, road-trip, core-memories), UNFILTERED (10: spicy, afterdark, tod, nhie, kmk, wiml, flags, wyr, hot-takes, confessions) e THE LAB (4: imp, fw, wao, hypothetically). 13 + 10 + 4 = 27. Evidencia: os dois catalogos e o teste que afirma Object.keys(configs) igual a [deep, unfiltered, lab].
- Seis idiomas de interface: EN, PT-PT, ES, FR, DE, IT. Evidencia: src/i18n.js (playMessages e messages), src/config/languages.test.js e testes de catalogo por idioma.
- Conteudo de cartas em PT-PT e EN: 27 baralhos. 21 baralhos originais tem ficheiros JSON PT (sem sufixo) e EN (.en.json): 10 Deep End, 8 Unfiltered (inclui couples-after-dark) e 3 Lab. Os testes decks.test.js e decks-language.test.js cobrem 20 deles carta a carta (o couples-after-dark nao esta nessas listas mas os ficheiros existem, listagem GitHub 2026-12-09). Os 6 baralhos da expansao (friendship, road-trip, core-memories, hot-takes, confessions, hypothetically) foram semeados na base de dados pela migracao 010 com titulos, descricoes e 12 cartas por baralho nos seis idiomas.
- Conteudo em ES, FR, DE e IT (por idioma, mesma cobertura nos quatro): 27 baralhos ao nivel das fontes, em tres camadas. (a) 13 baralhos com ficheiros JSON de locale completos e contagens de cartas correspondentes ao PT: os 10 Deep End (contagens verificadas ficheiro a ficheiro em 2026-12-09), couples-after-dark, would-you-rather e kiss-marry-kill. (b) 8 baralhos com pacotes de localizacao gerados por variantes: flags, forbidden-words, the-impostor e wrong-answers-only (src/data/localizedLabDecks.js, testado em localizedLabDecks.test.js: 199/200/194 cartas) e spicy, truth-or-drink, never-have-i-ever e who-is-most-likely (lib/restrictedLocaleData.js via lib/restrictedDecks.js). (c) Os 6 baralhos da expansao com traducoes semeadas na BD (migracao 010; teste deckExpansionMigration.test.js afirma 72 cartas e os seis locales). Nenhum baralho fica sem fonte de conteudo nos seis idiomas; o aviso na app ("All 20 decks have localized content", src/i18n.js messages) esta desatualizado face ao catalogo de 27 (20 corresponde ao conjunto localizado anterior a expansao e sem contar couples-after-dark).
- Servico na edicao Web: apenas fam, tab, imp e wao tem dados no bundle (fam/tab com locales ES/FR/DE/IT via src/data/deckLocales.js; imp/wao PT/EN no bundle). Os restantes 23 sao servidos pela API (api/decks/restricted.js e catalog.js) a partir da base de dados Supabase, com declaracao de idade verificada no servidor (token assinado; migracao 015). As migracoes 013/014 provam traducoes ES/FR/DE/IT do The Impostor na BD. O seed da BD para os baralhos originais e gerado por script local com output ignorado pelo Git, por isso o estado exato da BD em producao nao e provavel apenas a partir do repositorio.
- Testes existentes (lidos, nao executados nesta passagem): catalogos Web/Play (27 baralhos, 3 modos, payloads restritos fora do bundle, 4 baralhos gratuitos no Play), deckLocaleCoverage (apenas fam/tab como conteudo publico localizado no bundle), localizedLabDecks, decks/decks-language (20 baralhos PT/EN carta a carta), deckExpansionMigration (6 baralhos, 72 cartas, 6 locales), App.test (acesso com declaracao de idade 12+/18+, definicoes multilingues, continuidade de sessao), languages.test.
- Favoritos e sessoes locais, PWA com service worker que nao guarda respostas /api, Capacitor presente (preparacao nativa e edicao Play com 4 baralhos gratuitos agrupados e 23 Premium apenas com metadados). Evidencia: catalogos, App.jsx/Game.jsx, auditoria 2026-12-08.

### SOFTENED

- Claim: "conteudo localizado em seis idiomas" sem detalhe. Redacao segura no portfolio: indicar as tres camadas (ficheiros completos em 13, pacotes gerados por variantes em 8, traducoes na BD em 6) e que os baralhos restritos sao servidos pela API/BD. O conteudo gerado por variantes parte de bases pequenas por idioma (cerca de 32 itens expandidos por variantes ate cerca de 195 cartas): e localizacao real mas repetitiva, e deve ser descrito como gerado, nao como traducao editorial completa.
- Claim: "experiencia PWA preparada para utilizacao offline". Redacao segura: manter "comportamento offline ainda a ser validado em diferentes dispositivos".
- Edicao Play: nos idiomas ES/FR/DE/IT, o The Impostor agrupado usa palavras em ingles (getPlayLocalizedDeckData sem locale Lab cai para EN; o aviso playMessages em i18n.js declara-o). Nao afirmar paridade total de conteudo na edicao Play.

### UNVERIFIABLE

- Estado exato das traducoes na BD de producao para os baralhos originais (seed local nao versionado) e comportamento live da API por locale: nao testados ao vivo nesta passagem.
- Qualidade editorial das traducoes ES/FR/DE/IT alem das contagens e da distincao verificada por testes em fam/tab.
- Execucao dos testes e build do raw-app: bloqueada localmente (ver abaixo). Os resultados de CI nao foram lidos.

### CONTRADICTED

- Resolvida a contradicao 27 contra 20: 27 e o total atual do catalogo (provado por dois testes de catalogo); 20 e o numero no aviso de localizacao da app, desatualizado. A afirmacao antiga do portfolio ("27 baralhos") estava certa no total mas errada ao implicar cobertura uniforme sem detalhe; a redacao atual publica 27/3/6 com o detalhe das camadas.
- O aviso na app deve ser corrigido no raw-app (sugestao fora do portfolio): trocar "All 20 decks..." por uma contagem coerente com 27 baralhos, ou remover o numero.

### Execucao de testes do raw-app (2026-12-09)

- Nao executada. Bloqueio exato: o snapshot local nao tem package-lock.json (npm ci falha com EUSAGE) nem node_modules; npm install --offline falha com ENOTCACHED (pacotes @capacitor/android, @capacitor/core e dependencias do jsdom ausentes da cache npm local); faltam ainda ficheiros necessarios aos testes (src/data/modes/unfiltered/*.json, 28 ficheiros; src/test-setup.js; src/utils/; public/; index.html). Nao foi feito install com rede nem acionado GitHub Actions, por instrucao. Para executar: clone completo do repositorio mais npm ci com rede, ou CI do proprio repositorio.

### Estados por funcionalidade - RAW.

- Interface em seis idiomas: Implemented e Tested (testes de definicoes e catalogos).
- Catalogo 27 baralhos / 3 modos: Implemented e Tested (testes de catalogo afirmam as contagens; execucao local bloqueada, ver acima).
- Conteudo PT-PT/EN nos 27: Implemented (21 JSON + 6 BD).
- Conteudo ES/FR/DE/IT: Implemented em tres camadas (13 ficheiros completos, 8 pacotes gerados por variantes, 6 BD); qualidade editorial dos pacotes gerados In development.
- Favoritos e sessoes locais: Implemented e Tested.
- Acesso a baralhos restritos com declaracao de idade no servidor: Implemented e Tested (App.test, migracao 015).
- PWA: Implemented; offline In development (validacao pendente).
- Builds nativos via Capacitor / edicao Play: In development (4 baralhos agrupados, restantes Premium por rever).
- Backend social e contas sincronizadas: nao existe.

---

## Basket Hub

EN: "Basket Hub is an academic group project for basketball management, built with Kotlin, Ktor, Thymeleaf, Exposed and H2, covering teams, players, games, events, registrations and standings. It is group coursework, not individual work, and it is not production-ready."

PT-PT: "O Basket Hub e um projeto academico de grupo para gestao de basquetebol, construido com Kotlin, Ktor, Thymeleaf, Exposed e H2, abrangendo equipas, jogadores, jogos, eventos, inscricoes e classificacoes. E trabalho de grupo, nao trabalho individual, e nao esta preparado para producao."

Estado: projeto academico de grupo concluido como entrega; producao Planned.

### Perfil e objetivo

EN: "Leonardo Alves is a Software Development student at ESAN, University of Aveiro (CTeSP, 2025-2027), based in Oliveira de Azemeis, Aveiro, Portugal. He is seeking a 680-hour curricular internship starting in February 2027, with a preference for paid opportunities while also considering unpaid ones. His project work spans web frontends, REST APIs, relational databases and mobile prototypes, with the status of each project stated explicitly."

PT-PT: "Leonardo Alves e estudante de Desenvolvimento de Software na ESAN, Universidade de Aveiro (CTeSP, 2025-2027), residente em Oliveira de Azemeis, Aveiro, Portugal. Procura um estagio curricular de 680 horas a partir de fevereiro de 2027, com preferencia por oportunidades remuneradas, considerando tambem oportunidades nao remuneradas. O seu trabalho em projetos abrange frontends Web, APIs REST, bases de dados relacionais e prototipos moveis, com o estado de cada projeto indicado explicitamente."

---

## Acoes obrigatorias antes de publicar o revamp

1. Corrigir SaborGest: repositorio privado (remover "codigo-fonte publico" e o link GitHub publico), e nao afirmar autoria individual exclusiva sem contagem de commits por autor.
2. Reconciliar RunLattice: FAQ, descricao e status dizem coisas diferentes sobre Slack, Gmail, Sheets e HTTPS. Usar a redacao segura ate a leitura do motor de execucao.
3. RAW: resolvido em 2026-12-09. 27 baralhos e 3 modos provados pelos testes de catalogo; o "20" e o aviso de localizacao desatualizado na app. Portfolio atualizado com o detalhe das camadas de localizacao. Pendente fora do portfolio: corrigir o aviso na app e executar a suite de testes num clone completo.
4. MRDR: resolvido em 2026-12-09. Diario e conquistas implementados (codigo lido); preview Web ativo nos dois URLs (canonico mrdr-theta.vercel.app ligado no portfolio; o link do perfil, mrdr-16alves02.vercel.app, tambem funciona). Pendente fora do portfolio: corrigir a frase desatualizada no README do mrdr sobre o deployment nao estar ligado.
5. HOOP: nunca afirmar conformidade WCAG nem pontuacoes Lighthouse; manter "reteste Lighthouse pendente" e a validacao movel como pendente.
6. Segunda passagem de verificacao apos o rate limit do GitHub: ler motor de execucao e testes do RunLattice, manifestos e historico de autores do SaborGest (apenas leitura), estrutura e testes do MRDR, e contagem de baralhos, modos e service worker do RAW. Atualizar este documento com os resultados.
