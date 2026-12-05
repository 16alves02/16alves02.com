// Project metadata for the homepage project cards and case-study links.
// Extracted from App.jsx — see PROJECT_FACTUAL_ACCURACY notes in the repo
// task brief before changing any status/description text here.
export const projects = [
  {
    name: 'SaborGest', year: '2026-27', group: 'featured', featured: true, type: 'ACADEMIC · WEB / ANDROID', typePt: 'ACADÉMICO · WEB / ANDROID',
    description: 'Sistema de gestão para pequenos negócios de restauração, com painel Web, API REST em PHP e quiosque Android em Kotlin. Inclui colaboradores, horários, picagens, relatórios e operações de stock.',
    descriptionEn: 'A management system for small food businesses, with a PHP web panel, REST API and Kotlin Android kiosk. Covers staff, schedules, clock-ins, reports and stock operations.',
    stack: ['PHP', 'Kotlin', 'MySQL', 'REST API'],
    status: 'Em desenvolvimento',
    caseStudy: 'saborgest',
    href: 'https://github.com/16alves02/SaborGest',
    statusEn: 'In development'
  },
  {
    name: 'RunLattice', year: '2026', group: 'featured', featured: true, type: 'PERSONAL · AUTOMATION', typePt: 'PESSOAL · AUTOMAÇÃO',
    image: '/runlattice-logo.svg', imageAlt: 'Logótipo do RunLattice', imageAltEn: 'RunLattice logo', imageFit: 'contain',
    description: 'Protótipo de automação com workspaces autenticados, editor visual, modelos, execução com Redis/BullMQ, webhooks assinados, agendamentos e propostas de workflows por IA sujeitas a revisão. Discord é a única ação externa funcional; o worker suporta um trigger e, no máximo, uma condição. Os fluxos de faturação Stripe aguardam validação end-to-end.',
    descriptionEn: 'An automation prototype with authenticated workspaces, a visual editor, templates and Redis/BullMQ background execution. It includes signed webhooks, scheduling and one live external action for Discord. AI planning produces review-only drafts. Stripe billing flows still require end-to-end validation.',
    stack: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Prisma', 'Redis', 'BullMQ', 'Stripe'],
    statusEn: 'Prototype in development',
    status: 'Protótipo em desenvolvimento',
    caseStudy: 'runlattice',
    href: 'https://github.com/16alves02/RunLattice'
  },
  {
    name: 'RAW.', year: '2026', group: 'featured', featured: true, type: 'ALV16 STUDIOS · SOCIAL GAME', typePt: 'ALV16 STUDIOS · JOGO SOCIAL',
    description: 'Aplicação social de cartas com três modos de jogo e 27 baralhos temáticos, disponíveis em seis idiomas. Inclui sessões locais, favoritos e experiência PWA preparada para utilização offline.',
    descriptionEn: 'A card-based social app with three play modes and 27 themed decks, available in six languages. Includes local sessions, favourites and an offline-ready PWA experience.',
    stack: ['React', 'JavaScript', 'PWA'],
    status: 'Demo pública · código privado', statusEn: 'Public demo · private source',
    href: 'https://alv16studios.itch.io/raw-conversation-game',
    source: 'https://raw-app-bice.vercel.app', sourceLabel: 'Demo web',
    caseStudy: 'raw'
  },
  {
    name: 'MRDR.', year: '2026', group: 'featured', featured: true, type: 'ALV16 STUDIOS · GAME', typePt: 'ALV16 STUDIOS · JOGO',
    image: '/mrdr-cover.svg', imageAlt: 'Imagem de identidade do jogo MRDR.', imageAltEn: 'MRDR game identity artwork', imageFit: 'cover',
    description: 'Jogo original de dedução criminal centrado na análise de provas, suspeitos, álibis, cronologias e pistas relacionadas. A versão funcional está concluída; a publicação pública e as versões nativas continuam pendentes.',
    descriptionEn: 'An original crime-deduction game built around evidence, suspects, alibis, timelines and connected clues. The functional version is complete; public release and native distribution remain pending.',
    stack: ['React', 'TypeScript', 'Vite', 'Capacitor'],
    status: 'Versão funcional concluída · publicação pendente', statusEn: 'Functional version complete · release pending',
    caseStudy: 'mrdr',
    href: 'https://github.com/16alves02/mrdr'
  },

  {
    name: 'HOOP', year: '2025-26', group: 'other', type: 'ACADEMIC · E-COMMERCE', typePt: 'ACADÉMICO · COMÉRCIO ELETRÓNICO',
    image: 'https://raw.githubusercontent.com/16alves02/hoop/main/public/img/screenshots/produto.PNG', imageAlt: 'Captura da página de produto da loja HOOP', imageAltEn: 'HOOP product page screenshot', imageFit: 'cover',
    description: 'Frontend académico de uma loja de basquetebol, com pesquisa, filtros, favoritos, carrinho e processo de compra simulado.',
    descriptionEn: 'An academic basketball-store frontend with search, filters, favourites, a cart and a simulated checkout.',
    stack: ['React', 'TypeScript', 'Vite', 'React Router'],
    href: 'https://hoop-16alves02.netlify.app',
    source: 'https://github.com/16alves02/hoop',
    caseStudy: 'hoop'
  },
  {
    name: 'Basket Hub', year: '2025-26', group: 'other', type: 'ACADEMIC · BASKETBALL PLATFORM', typePt: 'ACADÉMICO · PLATAFORMA DE BASQUETEBOL',
    description: 'Projeto académico de grupo para gestão de basquetebol, com equipas, jogadores, jogos, eventos, inscrições e classificações.',
    descriptionEn: 'An academic group project for basketball management, covering teams, players, games, events, registrations and standings.',
    stack: ['Kotlin', 'Ktor', 'Thymeleaf', 'Exposed', 'H2'],
    status: 'Projeto académico de grupo · não preparado para produção', statusEn: 'Academic group project · not production-ready',
    href: 'https://github.com/bmgoliveira-UA/basket-hub',
    caseStudy: 'basket-hub'
  },

  {
    name: 'Tocadiscos Editora', year: '2025-26', group: 'other', type: 'ACADEMIC · GROUP PROJECT', typePt: 'ACADÉMICO · PROJETO DE GRUPO',
    description: 'Aplicação de linha de comandos para gerir autores, álbuns e músicas, com pesquisa, relatórios financeiros, reprodução de áudio e histórico reversível.',
    descriptionEn: 'A command-line application for managing artists, albums and tracks, with search, financial reports, audio playback and reversible change history.',
    stack: ['Python', 'Pandas', 'Whoosh', 'Pygame'],
    status: 'Projeto académico de grupo', statusEn: 'Academic group project',
    href: 'https://github.com/13alves05/tocadiscos-editora'
  },
  {
    name: 'Two of Hearts', year: '2026', group: 'other', type: 'ACADEMIC · VECTOR ILLUSTRATION', typePt: 'ACADÉMICO · ILUSTRAÇÃO VETORIAL',
    image: 'https://raw.githubusercontent.com/16alves02/two-of-hearts-portuguese-folk-art/main/assets/front.png',
    imageAlt: 'Ilustração final da carta Two of Hearts', imageAltEn: 'Final Two of Hearts playing-card illustration', imageFit: 'contain',
    description: 'Ilustração vetorial de uma carta de jogar inspirada nos Lenços de Namorados do Minho, desenvolvida em Affinity e baseada em motivos da tradição popular portuguesa.',
    descriptionEn: 'A vector playing-card illustration inspired by the Minho love handkerchiefs, developed in Affinity and based on Portuguese folk-art motifs.',
    stack: ['Affinity', 'Vector illustration', 'Portuguese folk art'],
    status: 'Projeto académico', statusEn: 'Academic project',
    href: 'https://github.com/16alves02/two-of-hearts-portuguese-folk-art'
  },
  {
    name: 'Todo App', year: '2025', group: 'other', type: 'PERSONAL · WEB APPLICATION', typePt: 'PESSOAL · APLICAÇÃO WEB',
    image: 'https://raw.githubusercontent.com/16alves02/todo-app/main/assets/screenshot.png',
    imageAlt: 'Captura real da aplicação Todo App', imageAltEn: 'Actual Todo App screenshot',
    description: 'Gestor de tarefas no browser com filtros, tarefas concluídas, armazenamento local e navegação por teclado. Os dados ficam guardados apenas no browser utilizado.',
    descriptionEn: 'A browser-based task manager with filters, completed tasks, local storage and keyboard navigation. Data stays in the browser where it was created.',
    stack: ['HTML', 'CSS', 'JavaScript', 'localStorage'],
    status: 'Demo disponível', statusEn: 'Live demo',
    href: 'https://todo-app-three-beta-56.vercel.app',
    source: 'https://github.com/16alves02/todo-app'
  },
  {
    name: 'ArraySorting', year: '2023', group: 'other', type: 'EARLY PROJECT · 12.º ANO', typePt: 'PROJETO INICIAL · 12.º ANO',
    description: 'Programa de consola em C que demonstra Selection Sort, Insertion Sort, Bubble Sort e um exemplo de Bogo Sort, com menu interativo e validação de entradas.',
    descriptionEn: 'A C console program demonstrating Selection Sort, Insertion Sort, Bubble Sort and a Bogo Sort example, with an interactive menu and input validation.',
    stack: ['C', 'Arrays', 'Sorting algorithms'],
    status: 'Projeto escolar', statusEn: 'School project',
    href: 'https://github.com/16alves02/ArraySorting'
  },

];
