import { useEffect, useRef, useState } from 'react';

// The contact form posts to a Cloudflare Pages Function (/api/contact) that
// forwards the message by email through Resend. The Resend API key stays on
// the server as an environment secret and never reaches the browser.
const CONTACT_ENDPOINT = '/api/contact';
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';

/* Hand-written inline SVG icons (Lucide-style stroke paths). No icon font, no dependencies. */
function Icon({ children, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{children}</svg>
  );
}
const ArrowUpRight = ({ size = 16 }) => (<Icon size={size}><path d="M7 17 17 7" /><path d="M8 7h9v9" /></Icon>);
const ArrowDownRight = ({ size = 16 }) => (<Icon size={size}><path d="m7 7 10 10" /><path d="M17 8v9H8" /></Icon>);
const DownloadIcon = ({ size = 15 }) => (<Icon size={size}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" /></Icon>);
const MailIcon = ({ size = 16 }) => (<Icon size={size}><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></Icon>);
const SunIcon = ({ size = 17 }) => (<Icon size={size}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></Icon>);
const MoonIcon = ({ size = 17 }) => (<Icon size={size}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></Icon>);
const MenuIcon = ({ size = 20 }) => (<Icon size={size}><path d="M4 6h16M4 12h16M4 18h16" /></Icon>);
const CloseIcon = ({ size = 20 }) => (<Icon size={size}><path d="M18 6 6 18M6 6l12 12" /></Icon>);
const CheckIcon = ({ size = 27 }) => (<Icon size={size}><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></Icon>);
const LinkedInIcon = ({ size = 16 }) => (<Icon size={size}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4V8h4v2a6 6 0 0 1 2-2Z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></Icon>);
const GitHubIcon = ({ size = 16 }) => (<Icon size={size}><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" /><path d="M9 18c-4.51 2-5-2-7-2" /></Icon>);
const InstagramIcon = ({ size = 16 }) => (<Icon size={size}><rect x="2" y="2" width="20" height="20" rx="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><path d="M17.5 6.5h.01" /></Icon>);

const content = {
  en: {
    nav: ['Projects', 'Approach', 'About', 'Experience', 'Contact'],
    ownerName: 'Leonardo Alves',
    headline: 'Software Development Student & Full-Stack Developer',
    slogan: <>I build software.<br />I explore ideas.<br /><em>I solve problems.</em></>,
    supporting: 'I develop applications, backend systems and digital products, combining software development, analytical thinking and creativity.',
    availabilityChips: ['Available for a 680-hour curricular internship starting February 2027', 'On-site only in Oliveira de Azeméis and surroundings within 15 km', 'Aveiro, Porto and Coimbra - hybrid or remote only'],
    ctaProjects: 'View projects',
    ctaCv: 'Download CV',
    ctaContact: 'Contact',
    workLabel: '// SELECTED WORK',
    projects: 'Selected work',
    projectsIntro: 'Four projects that show how I design, build and validate software. Each case study states what was built, my role and the current status.',
    moreLabel: '// MORE PROJECTS',
    moreTitle: 'More projects',
    moreIntro: 'Additional academic and personal work, presented with the same honesty about status and scope.',
    approachLabel: '// ENGINEERING APPROACH',
    approach: 'Engineering approach',
    approachIntro: 'How I work, with one concrete piece of evidence from a real project for each capability.',
    skillsLabel: '// TECHNICAL SKILLS',
    skills: 'Technical skills',
    skillsIntro: 'Grouped by area. Every technology links to a project where I actually used it. No self-rated bars.',
    usedIn: 'used in',
    skillsNote: 'Technologies linked to Basket Hub reflect exposure in academic group work, not individual proficiency claims. Practical depth varies by technology and project.',
    aboutLabel: '// ABOUT',
    about: 'About',
    aboutText: 'I am a Software Development student at ESAN, University of Aveiro (CTeSP, 2025-2027), focused on full-stack development: interfaces, APIs, data and the systems behind them. Before software, I worked in industrial production with CNC machines and quality control, and in retail store operations. That background shaped how I build software: precision, process awareness, responsibility for the result and teamwork.',
    aboutFacts: [
      ['EDUCATION', 'CTeSP in Software Development, ESAN, University of Aveiro, 2025-2027'],
      ['FOCUS', 'Full-stack development: web, backend, APIs, data and mobile'],
      ['BASE', 'Oliveira de Azeméis, Aveiro district, Portugal'],
      ['PERSONAL PROJECTS', 'Games and interactive experiences I build on my own initiative']
    ],
    backgroundLabel: '// EXPERIENCE & EDUCATION',
    experience: 'Experience & education',
    internshipLabel: '// INTERNSHIP AVAILABILITY',
    internshipTitle: 'Available for a 680-hour curricular internship starting February 2027',
    internshipText: 'I am looking for a 680-hour curricular internship starting in February 2027, as part of my CTeSP in Software Development at ESAN, University of Aveiro. On-site only in Oliveira de Azeméis and surroundings within 15 km; Aveiro, Porto and Coimbra only hybrid or remote. A paid opportunity is preferred.',
    contactLabel: '// CONTACT',
    contact: 'Contact',
    contactText: 'Have an internship opportunity, a project to discuss, or a question about my work? Send a message or write to me directly.',
    emailLabel: 'Email',
    thankYou: 'Thank you for reaching out.',
    thankYouText: 'Your message has been received. I will get back to you as soon as possible.',
    submitAnother: 'Send another message',
    name: 'Name', email: 'Email', subject: 'Subject', message: 'Message',
    send: 'Send message', sending: 'Sending message...',
    direct: 'Or email me directly at',
    cv: 'Download CV',
    viewCase: 'View case study',
    viewProject: 'View project',
    statusLabel: 'Status',
    footer: 'Designed and developed by Leonardo Alves.',
    privacyLabel: 'Privacy', termsLabel: 'Terms',
    formErrors: {
      rate: 'Too many messages were sent recently. Please wait a few minutes and try again, or email me directly at 16alves02@gmail.com.',
      duplicate: 'This message looks like a duplicate of one already sent. If you need to add something, please wait a moment or email me directly at 16alves02@gmail.com.',
      generic: 'The message could not be sent. Please check the form and try again, or email me directly at 16alves02@gmail.com.',
      fallback: 'The form service is temporarily unavailable. We opened your email app with the message ready to send - just confirm sending it. You can also email 16alves02@gmail.com directly.',
      challenge: 'Please complete the security check before sending.',
      invalid: 'Please check the required fields and email format.'
    }
  },
  'pt-PT': {
    nav: ['Projetos', 'Abordagem', 'Sobre', 'Percurso', 'Contacto'],
    ownerName: 'Leonardo Alves',
    headline: 'Estudante de Desenvolvimento de Software e Desenvolvedor Full-Stack',
    slogan: <>Construo software.<br />Exploro ideias.<br /><em>Resolvo problemas.</em></>,
    supporting: 'Desenvolvo aplicações, sistemas backend e produtos digitais, combinando desenvolvimento de software, pensamento analítico e criatividade.',
    availabilityChips: ['Disponível para estágio curricular de 680 horas a partir de fevereiro de 2027', 'Presencial apenas em Oliveira de Azeméis e arredores até 15 km', 'Aveiro, Porto e Coimbra - apenas híbrido ou remoto'],
    ctaProjects: 'Ver projetos',
    ctaCv: 'Descarregar CV',
    ctaContact: 'Contacto',
    workLabel: '// TRABALHO SELECIONADO',
    projects: 'Trabalho selecionado',
    projectsIntro: 'Quatro projetos que mostram como desenho, construo e valido software. Cada estudo de caso indica o que foi construído, o meu papel e o estado atual.',
    moreLabel: '// MAIS PROJETOS',
    moreTitle: 'Mais projetos',
    moreIntro: 'Trabalho académico e pessoal adicional, apresentado com a mesma honestidade sobre estado e âmbito.',
    approachLabel: '// ABORDAGEM DE ENGENHARIA',
    approach: 'Abordagem de engenharia',
    approachIntro: 'Como trabalho, com uma evidência concreta de um projeto real para cada capacidade.',
    skillsLabel: '// COMPETÊNCIAS TÉCNICAS',
    skills: 'Competências técnicas',
    skillsIntro: 'Agrupadas por área. Cada tecnologia liga a um projeto onde foi realmente utilizada. Sem barras de autoavaliação.',
    usedIn: 'usado em',
    skillsNote: 'As tecnologias ligadas ao Basket Hub refletem exposição em trabalho académico de grupo, não afirmações de proficiência individual. A profundidade prática varia por tecnologia e projeto.',
    aboutLabel: '// SOBRE',
    about: 'Sobre',
    aboutText: 'Sou estudante de Desenvolvimento de Software na ESAN, Universidade de Aveiro (CTeSP, 2025-2027), com foco em desenvolvimento full-stack: interfaces, APIs, dados e os sistemas por trás deles. Antes do software, trabalhei em produção industrial com máquinas CNC e controlo de qualidade, e em operações de loja. Esse percurso moldou a forma como construo software: precisão, consciência de processo, responsabilidade pelo resultado e trabalho em equipa.',
    aboutFacts: [
      ['FORMAÇÃO', 'CTeSP em Desenvolvimento de Software, ESAN, Universidade de Aveiro, 2025-2027'],
      ['FOCO', 'Desenvolvimento full-stack: web, backend, APIs, dados e mobile'],
      ['BASE', 'Oliveira de Azeméis, distrito de Aveiro, Portugal'],
      ['PROJETOS PESSOAIS', 'Jogos e experiências interativas que construo por iniciativa própria']
    ],
    backgroundLabel: '// EXPERIÊNCIA E FORMAÇÃO',
    experience: 'Experiência e formação',
    internshipLabel: '// DISPONIBILIDADE PARA ESTÁGIO',
    internshipTitle: 'Disponível para estágio curricular de 680 horas a partir de fevereiro de 2027',
    internshipText: 'Procuro um estágio curricular de 680 horas, com início em fevereiro de 2027, no âmbito do CTeSP em Desenvolvimento de Software na ESAN, Universidade de Aveiro. Presencial apenas em Oliveira de Azeméis e arredores até 15 km; Aveiro, Porto e Coimbra apenas em regime híbrido ou remoto. Um estágio remunerado é preferencial.',
    contactLabel: '// CONTACTO',
    contact: 'Contacto',
    contactText: 'Tens uma oportunidade de estágio, um projeto para discutir ou uma pergunta sobre o meu trabalho? Envia uma mensagem ou escreve-me diretamente.',
    emailLabel: 'Email',
    thankYou: 'Obrigado pelo contacto.',
    thankYouText: 'A tua mensagem foi recebida. Vou responder-te assim que possível.',
    submitAnother: 'Enviar outra mensagem',
    name: 'Nome', email: 'Email', subject: 'Assunto', message: 'Mensagem',
    send: 'Enviar mensagem', sending: 'A enviar mensagem...',
    direct: 'Ou escreve diretamente para',
    cv: 'Descarregar CV',
    viewCase: 'Ver estudo de caso',
    viewProject: 'Ver projeto',
    statusLabel: 'Estado',
    footer: 'Desenhado e desenvolvido por Leonardo Alves.',
    privacyLabel: 'Privacidade', termsLabel: 'Termos',
    formErrors: {
      rate: 'Foram enviadas demasiadas mensagens recentemente. Aguarda alguns minutos e tenta novamente, ou escreve diretamente para 16alves02@gmail.com.',
      duplicate: 'Esta mensagem parece ser um duplicado de uma já enviada. Se precisares de acrescentar algo, aguarda um momento ou escreve diretamente para 16alves02@gmail.com.',
      generic: 'Não foi possível enviar a mensagem. Verifica o formulário e tenta novamente, ou escreve diretamente para 16alves02@gmail.com.',
      fallback: 'O serviço de envio está temporariamente indisponível. Abrimos a tua aplicação de email com a mensagem pronta a enviar - basta confirmares o envio. Também podes escrever diretamente para 16alves02@gmail.com.',
      challenge: 'Conclui a verificação de segurança antes de enviar.',
      invalid: 'Verifica os campos obrigatórios e o formato do email.'
    }
  }
};

const featuredProjects = [
  {
    index: '01', name: 'HOOP', group: 'web', year: '2025-26', caseStudy: 'hoop',
    typeEn: 'ACADEMIC · E-COMMERCE FRONTEND', typePt: 'ACADÉMICO · FRONTEND DE COMÉRCIO ELETRÓNICO',
    categoryEn: 'E-commerce', categoryPt: 'Comércio eletrónico',
    descriptionEn: 'An academic basketball-store frontend built with React 19, TypeScript and Vite: product discovery over a 66-product catalogue, search, filters, favourites, a cart and a simulated checkout that only accepts public test card numbers. The build prerenders 76 public routes with per-route SEO metadata, and 83 automated tests cover cart, filters, search, checkout validation and SEO logic. Authentication and payments are simulations; there is no commercial backend.',
    descriptionPt: 'Frontend académico de uma loja de basquetebol construído com React 19, TypeScript e Vite: descoberta de produtos num catálogo de 66 produtos, pesquisa, filtros, favoritos, carrinho e checkout simulado que apenas aceita números de cartão de teste públicos. O build gera 76 rotas públicas prerenderizadas com metadados de SEO por rota, e 83 testes automatizados cobrem carrinho, filtros, pesquisa, validação do checkout e lógica de SEO. A autenticação e os pagamentos são simulações; não existe backend comercial.',
    stack: ['React', 'TypeScript', 'Vite', 'React Router'],
    statusEn: 'Live demo · simulated checkout', statusPt: 'Demo pública · checkout simulado',
    image: '/images/hoop/home.webp', imageWidth: 1200, imageHeight: 618,
    imageSrcSet: '/images/hoop/home-640.webp 640w, /images/hoop/home-800.webp 800w, /images/hoop/home.webp 1200w',
    imageSizes: '(max-width: 720px) 88vw, 504px',
    imageAltEn: 'HOOP store homepage screenshot', imageAltPt: 'Captura da página inicial da loja HOOP',
    href: 'https://hoop-16alves02.netlify.app', hrefLabelEn: 'Live demo', hrefLabelPt: 'Demo pública',
    source: 'https://github.com/16alves02/hoop'
  },
  {
    index: '02', name: 'SaborGest', group: 'systems', year: '2026-27', caseStudy: 'saborgest',
    typeEn: 'ACADEMIC · WEB / API / ANDROID', typePt: 'ACADÉMICO · WEB / API / ANDROID',
    categoryEn: 'Management system', categoryPt: 'Sistema de gestão',
    descriptionEn: 'An academic project I led for small bakeries and pastry shops, covering staff, shifts, attendance and stock. I authored the core system in the main development phase (44 of 80 commits in the project history); the final hardening and documentation phase was AI-assisted with explicit attribution. It is being built as a web management panel with a PHP REST API, a relational database and a Kotlin Android kiosk for clock-ins. The source code is private, and it is not production-ready.',
    descriptionPt: 'Projeto académico liderado por mim para pequenas padarias e pastelarias, abrangendo colaboradores, turnos, assiduidade e stock. Desenvolvi o núcleo do sistema na fase principal (44 de 80 commits no histórico do projeto); a fase final de reforço e documentação foi assistida por IA, com atribuição explícita. Está a ser construído como painel Web de gestão com API REST em PHP, base de dados relacional e quiosque Android em Kotlin para picagens. O código-fonte é privado e não está preparado para produção.',
    stack: ['PHP', 'Kotlin', 'REST API', 'Relational database'], stackPt: ['PHP', 'Kotlin', 'API REST', 'Base de dados relacional'],
    statusEn: 'In development · private source', statusPt: 'Em desenvolvimento · código privado',
    artwork: 'saborgest',
    privateProject: true
  },
  {
    index: '03', name: 'RunLattice', group: 'systems', year: '2026', caseStudy: 'runlattice',
    typeEn: 'PERSONAL · AUTOMATION PROTOTYPE', typePt: 'PESSOAL · PROTÓTIPO DE AUTOMAÇÃO',
    categoryEn: 'Automation platform', categoryPt: 'Plataforma de automação',
    descriptionEn: 'An early-stage workflow automation prototype built with Next.js, React, TypeScript, PostgreSQL, Prisma, Redis and BullMQ. It provides authenticated workspaces, a visual workflow editor, templates, signed webhook triggers and scheduled runs, with execution limited to one trigger and at most one condition. Code-level verification (December 2026): the Discord and HTTP actions are implemented and integration-tested, Slack, Gmail and Google Sheets actions are implemented with unit tests, and Stripe billing code is complete with sandbox end-to-end validation pending. It is not production-ready.',
    descriptionPt: 'Protótipo de automação de workflows em fase inicial, construído com Next.js, React, TypeScript, PostgreSQL, Prisma, Redis e BullMQ. Disponibiliza workspaces autenticados, editor visual de workflows, modelos, triggers por webhooks assinados e execuções agendadas, com a execução limitada a um trigger e, no máximo, uma condição. Verificação ao nível do código (dezembro de 2026): as ações Discord e HTTP estão implementadas e testadas por integração, as ações Slack, Gmail e Google Sheets estão implementadas com testes unitários, e o código de faturação Stripe está completo com validação ponta a ponta em sandbox pendente. Não está preparado para produção.',
    stack: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Prisma', 'Redis', 'BullMQ', 'Stripe (validation pending)'], stackPt: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Prisma', 'Redis', 'BullMQ', 'Stripe (validação pendente)'],
    statusEn: 'Prototype in development', statusPt: 'Protótipo em desenvolvimento',
    artwork: 'runlattice',
    href: 'https://github.com/16alves02/RunLattice', hrefLabelEn: 'GitHub', hrefLabelPt: 'GitHub'
  },
  {
    index: '04', name: 'MRDR.', group: 'games', year: '2026', caseStudy: 'mrdr',
    typeEn: 'DEDUCTION GAME', typePt: 'JOGO DE DEDUÇÃO',
    categoryEn: 'Game', categoryPt: 'Jogo',
    descriptionEn: 'An original crime-deduction game built with React, TypeScript, Vite and Capacitor, centred on evidence, suspects, alibis, timelines and connected clues. Cases are procedurally generated and accepted only after unique-solution validation in the engine, with a campaign, a deterministic daily challenge, achievements and local progress. A public web preview is live; the source code is private, there is no signed Android release or Play Store submission yet, and the iOS build has not been validated.',
    descriptionPt: 'Jogo original de dedução criminal construído com React, TypeScript, Vite e Capacitor, centrado em provas, suspeitos, álibis, cronologias e pistas interligadas. Os casos são gerados proceduralmente e aceites apenas após validação de solução única no motor, com campanha, desafio diário determinístico, conquistas e progressão local. Existe um preview Web público ativo; o código-fonte é privado, ainda não existe versão Android assinada nem submissão à Play Store, e o build iOS não foi validado.',
    stack: ['React', 'TypeScript', 'Vite', 'Capacitor'],
    statusEn: 'Web preview live · native release pending', statusPt: 'Preview Web ativo · lançamento nativo pendente',
    image: '/mrdr-cover.svg', imageWidth: 1200, imageHeight: 630,
    imageAltEn: 'MRDR game cover artwork', imageAltPt: 'Arte de capa do jogo MRDR.',
    href: 'https://mrdr-theta.vercel.app', hrefLabelEn: 'Web preview', hrefLabelPt: 'Preview web'
  }
];

const moreProjects = [
  {
    name: 'RAW.', group: 'games', year: '2026', caseStudy: 'raw',
    typeEn: 'SOCIAL GAME', typePt: 'JOGO SOCIAL',
    descriptionEn: 'A card-based social game with 27 themed decks, favourites and local sessions, available as a public web demo and on itch.io, with private source code. Its interface and content are localised in six languages (English, European Portuguese, Spanish, French, German and Italian). The Impostor deck has 200 published cards live; a 500-card catalogue programme with 300 additional cards under editorial review is in preparation and not yet published. Supported by an automated test suite (293 tests) covering language settings, deck selection and session continuity. It is a PWA whose offline behaviour is still being validated across devices, with native preparation through Capacitor.',
    descriptionPt: 'Jogo social de cartas com 27 baralhos temáticos, favoritos e sessões locais, disponível em demo Web pública e no itch.io, com código-fonte privado. A interface e o conteúdo estão localizados em seis idiomas (inglês, português europeu, espanhol, francês, alemão e italiano). O baralho The Impostor tem 200 cartas publicadas ativas; um programa de catálogo de 500 cartas, com 300 cartas adicionais em revisão editorial, está em preparação e ainda não foi publicado. Suportado por uma suite de testes automatizados (293 testes) sobre definições de idioma, seleção de baralhos e continuidade de sessão. É uma PWA cujo comportamento offline ainda está a ser validado em diferentes dispositivos, com preparação nativa através de Capacitor.',
    stack: ['React', 'JavaScript', 'Vite', 'Tailwind CSS', 'PWA', 'Capacitor'],
    statusEn: 'Public demo · private source', statusPt: 'Demo pública · código privado',
    image: '/images/raw/home.webp', imageWidth: 1200, imageHeight: 550,
    imageSrcSet: '/images/raw/home-640.webp 640w, /images/raw/home-800.webp 800w, /images/raw/home.webp 1200w',
    imageSizes: '(max-width: 720px) 92vw, 260px',
    imageAltEn: 'RAW app home screen', imageAltPt: 'Ecrã inicial da aplicação RAW',
    href: 'https://raw-16alves02.vercel.app', hrefLabelEn: 'Web demo', hrefLabelPt: 'Demo web'
  },
  {
    name: 'Two of Hearts', group: 'design', year: '2026',
    typeEn: 'ACADEMIC · VECTOR ILLUSTRATION', typePt: 'ACADÉMICO · ILUSTRAÇÃO VETORIAL',
    descriptionEn: 'A vector playing-card illustration inspired by the Minho love handkerchiefs, developed in Affinity and based on Portuguese folk-art motifs.',
    descriptionPt: 'Ilustração vetorial de uma carta de jogar inspirada nos Lenços de Namorados do Minho, desenvolvida em Affinity e baseada em motivos da tradição popular portuguesa.',
    stack: ['Affinity', 'Vector illustration'], stackPt: ['Affinity', 'Ilustração vetorial'],
    statusEn: 'Academic project', statusPt: 'Projeto académico',
    image: '/images/two-of-hearts.webp', imageWidth: 744, imageHeight: 1039,
    imageSrcSet: '/images/two-of-hearts-480.webp 480w, /images/two-of-hearts.webp 744w',
    imageSizes: '(max-width: 720px) 92vw, 260px',
    imageAltEn: 'Final Two of Hearts playing-card illustration', imageAltPt: 'Ilustração final da carta Two of Hearts',
    href: 'https://github.com/16alves02/two-of-hearts-portuguese-folk-art', hrefLabelEn: 'GitHub', hrefLabelPt: 'GitHub'
  },
  {
    name: 'Todo App', group: 'web', year: '2025',
    typeEn: 'PERSONAL · WEB APPLICATION', typePt: 'PESSOAL · APLICAÇÃO WEB',
    descriptionEn: 'A browser-based task manager with filters, completed tasks, local storage and keyboard navigation. Data stays in the browser where it was created.',
    descriptionPt: 'Gestor de tarefas no browser com filtros, tarefas concluídas, armazenamento local e navegação por teclado. Os dados ficam guardados apenas no browser utilizado.',
    stack: ['HTML', 'CSS', 'JavaScript', 'localStorage'],
    statusEn: 'Live demo', statusPt: 'Demo disponível',
    image: '/screenshots/todo-app.png', imageEn: '/screenshots/todo-app-en.png', imageWidth: 1440, imageHeight: 900,
    imageSizes: '(max-width: 720px) 92vw, 260px',
    imageAltEn: 'Todo App screenshot in English', imageAltPt: 'Captura da aplicação Todo App em português',
    href: 'https://todo-app-16alves02.vercel.app', hrefLabelEn: 'Live demo', hrefLabelPt: 'Demo pública'
  },
  {
    name: 'Painel Meteo', nameEn: 'Weather Panel', group: 'web', year: '2026',
    typeEn: 'PERSONAL · WEB APPLICATION', typePt: 'PESSOAL · APLICAÇÃO WEB',
    descriptionEn: 'Bilingual weather panel (European Portuguese and English) using the Open-Meteo API with no key: city search, current conditions, next 12 hours and 7-day forecast, with loading, error and empty states.',
    descriptionPt: 'Painel meteorológico bilingue (português europeu e inglês) com a API Open-Meteo sem chave: pesquisa de cidade, condições atuais, próximas 12 horas e previsão de 7 dias, com estados de carregamento, erro e vazio.',
    stack: ['React', 'TypeScript', 'Vite', 'Open-Meteo'],
    statusEn: 'Live demo · open source', statusPt: 'Demo disponível · código aberto',
    image: '/screenshots/painel-meteo.png', imageEn: '/screenshots/painel-meteo-en.png', imageWidth: 1440, imageHeight: 1000,
    imageAltEn: 'Weather Panel screenshot in English', imageAltPt: 'Captura do Painel Meteo em português',
    href: 'https://painel-meteo-16alves02.vercel.app', hrefLabelEn: 'Live demo', hrefLabelPt: 'Demo pública',
    source: 'https://github.com/16alves02/painel-meteo'
  },
  {
    name: 'Conversor de Moeda', nameEn: 'Currency Converter', group: 'web', year: '2026',
    typeEn: 'PERSONAL · WEB APPLICATION', typePt: 'PESSOAL · APLICAÇÃO WEB',
    descriptionEn: 'Currency converter with EUR as base and ECB reference rates via Frankfurter, 16 currencies, rate date from the source and a 30-day history chart. Rates are never invented when the API fails.',
    descriptionPt: 'Conversor de moeda com base EUR e taxas de referência do BCE via Frankfurter, 16 moedas, data da fonte e gráfico de histórico de 30 dias. As taxas nunca são inventadas quando a API falha.',
    stack: ['React', 'TypeScript', 'Vite', 'Frankfurter'],
    statusEn: 'Live demo · open source', statusPt: 'Demo disponível · código aberto',
    image: '/screenshots/conversor-moeda.png', imageEn: '/screenshots/conversor-moeda-en.png', imageWidth: 1440, imageHeight: 1000,
    imageAltEn: 'Currency Converter screenshot in English', imageAltPt: 'Captura do Conversor de Moeda em português',
    href: 'https://conversor-moeda-16alves02.vercel.app', hrefLabelEn: 'Live demo', hrefLabelPt: 'Demo pública',
    source: 'https://github.com/16alves02/conversor-moeda'
  },
  {
    name: 'Gerador de Palavras-Passe', nameEn: 'Password Generator', group: 'web', year: '2026',
    typeEn: 'PERSONAL · WEB APPLICATION', typePt: 'PESSOAL · APLICAÇÃO WEB',
    descriptionEn: 'Strong password generator that runs entirely in the browser with cryptographic randomness, configurable rules and honest entropy estimation. Nothing is stored, sent or logged.',
    descriptionPt: 'Gerador de palavras-passe fortes que corre totalmente no browser com aleatoriedade criptográfica, regras configuráveis e estimativa honesta de entropia. Nada é guardado, enviado ou registado.',
    stack: ['React', 'TypeScript', 'Vite', 'Web Crypto'],
    statusEn: 'Live demo · open source', statusPt: 'Demo disponível · código aberto',
    image: '/screenshots/gerador-palavras-passe.png', imageEn: '/screenshots/gerador-palavras-passe-en.png', imageWidth: 1440, imageHeight: 1000,
    imageAltEn: 'Password Generator screenshot in English', imageAltPt: 'Captura do Gerador de Palavras-Passe em português',
    href: 'https://gerador-palavras-passe-16alves02.vercel.app', hrefLabelEn: 'Live demo', hrefLabelPt: 'Demo pública',
    source: 'https://github.com/16alves02/gerador-palavras-passe'
  },
  {
    name: 'Temporizador de Estudo', nameEn: 'Study Timer', group: 'web', year: '2026',
    typeEn: 'PERSONAL · WEB APPLICATION', typePt: 'PESSOAL · APLICAÇÃO WEB',
    descriptionEn: 'Configurable Pomodoro study timer with sessions, daily and total minutes and a 7-day history persisted in localStorage, timed by target timestamp so it does not drift in the background.',
    descriptionPt: 'Temporizador de estudo Pomodoro configurável, com sessões, minutos do dia e total e histórico de 7 dias guardado em localStorage, temporizado por instante alvo para não derivar em segundo plano.',
    stack: ['React', 'TypeScript', 'Vite', 'localStorage'],
    statusEn: 'Live demo · open source', statusPt: 'Demo disponível · código aberto',
    image: '/screenshots/temporizador-estudo.png', imageEn: '/screenshots/temporizador-estudo-en.png', imageWidth: 1440, imageHeight: 1000,
    imageAltEn: 'Study Timer screenshot in English', imageAltPt: 'Captura do Temporizador de Estudo em português',
    href: 'https://temporizador-estudo-16alves02.vercel.app', hrefLabelEn: 'Live demo', hrefLabelPt: 'Demo pública',
    source: 'https://github.com/16alves02/temporizador-estudo'
  },
  {
    name: 'Basket Hub', group: 'systems', year: '2025-26', caseStudy: 'basket-hub',
    typeEn: 'ACADEMIC · GROUP PROJECT', typePt: 'ACADÉMICO · PROJETO DE GRUPO',
    descriptionEn: 'An academic group project for basketball management, covering teams, players, games, events, registrations and standings. Group coursework, not presented as individual work.',
    descriptionPt: 'Projeto académico de grupo para gestão de basquetebol, com equipas, jogadores, jogos, eventos, inscrições e classificações. Trabalho de grupo, não apresentado como trabalho individual.',
    stack: ['Kotlin', 'Ktor', 'Thymeleaf', 'Exposed', 'H2'],
    statusEn: 'Academic group project · not production-ready', statusPt: 'Projeto académico de grupo · não preparado para produção',
    artwork: 'baskethub',
    href: 'https://github.com/bmgoliveira-UA/basket-hub', hrefLabelEn: 'GitHub', hrefLabelPt: 'GitHub'
  }
];


const projectCategories = [
  { id: 'all', labelEn: 'All projects', labelPt: 'Todos os projetos' },
  { id: 'web', labelEn: 'Websites and web products', labelPt: 'Sites e produtos web' },
  { id: 'systems', labelEn: 'Applications and systems', labelPt: 'Aplicações e sistemas' },
  { id: 'games', labelEn: 'Games', labelPt: 'Jogos' },
  { id: 'design', labelEn: 'Design and illustration', labelPt: 'Design e ilustração' }
];

const approachBlocks = [
  {
    titleEn: 'Problem first', titlePt: 'Problema primeiro',
    textEn: 'I start from the operational problem and the people affected, then design the system around it.',
    textPt: 'Parto do problema operacional e das pessoas afetadas, e desenho o sistema à volta disso.',
    evidenceEn: 'SaborGest targets schedules, clock-ins and stock spread across paper and spreadsheets in small bakeries and pastry shops.',
    evidencePt: 'O SaborGest aborda horários, picagens e stock espalhados por papel e folhas de cálculo em pequenas padarias e pastelarias.'
  },
  {
    titleEn: 'Full-stack systems', titlePt: 'Sistemas full-stack',
    textEn: 'Interfaces, APIs, data models and background jobs designed as one system, not isolated screens.',
    textPt: 'Interfaces, APIs, modelos de dados e tarefas assíncronas desenhados como um sistema, não ecrãs isolados.',
    evidenceEn: 'RunLattice combines a visual editor, PostgreSQL persistence and Redis/BullMQ execution.',
    evidencePt: 'O RunLattice combina editor visual, persistência PostgreSQL e execução Redis/BullMQ.'
  },
  {
    titleEn: 'Accessibility by default', titlePt: 'Acessibilidade por omissão',
    textEn: 'Semantic structure, keyboard navigation and labelled controls are part of the build, not a later patch.',
    textPt: 'Estrutura semântica, navegação por teclado e controlos identificados fazem parte da construção, não são uma correção posterior.',
    evidenceEn: 'HOOP publishes accessibility improvements (landmarks, keyboard navigation, labelled controls, accessible FAQ and pagination semantics, minimum 48px targets on main controls); final screen-reader and Lighthouse validation is still pending.',
    evidencePt: 'O HOOP publica melhorias de acessibilidade (landmarks, navegação por teclado, controlos identificados, FAQ e paginação com semântica acessível, alvos mínimos de 48 px nos controlos principais); a validação final com leitores de ecrã e Lighthouse continua pendente.'
  },
  {
    titleEn: 'Validation and honest status', titlePt: 'Validação e estado honesto',
    textEn: 'I state what is implemented, what is simulated and what is still pending, and I validate before claiming results.',
    textPt: 'Indico o que está implementado, o que é simulado e o que continua pendente, e valido antes de afirmar resultados.',
    evidenceEn: 'HOOP has 83 automated tests covering cart, filters, search, checkout validation and SEO logic, and its checkout is labelled a simulated demo accepting only public test card numbers.',
    evidencePt: 'O HOOP tem 83 testes automatizados sobre carrinho, filtros, pesquisa, validação do checkout e lógica de SEO, e o checkout está identificado como demonstração simulada que apenas aceita números de cartão de teste públicos.'
  },
  {
    titleEn: 'Logic that can be checked', titlePt: 'Lógica verificável',
    textEn: 'Where correctness matters, I build validation into the product itself instead of relying on manual review.',
    textPt: 'Onde a correção importa, integro a validação no próprio produto em vez de depender de revisão manual.',
    evidenceEn: 'MRDR. generates cases procedurally and accepts a case only after the engine validates a unique surviving culprit; the generator, daily challenge and achievements are implemented in code and covered by the project test suite.',
    evidencePt: 'O MRDR. gera casos proceduralmente e aceita um caso apenas depois de o motor validar um único culpado sobrevivente; o gerador, o desafio diário e as conquistas estão implementados no código e cobertos pela suite de testes do projeto.'
  },
  {
    titleEn: 'Process discipline', titlePt: 'Disciplina de processo',
    textEn: 'Industrial quality control and CNC production taught me precision, checklists and responsibility for output quality.',
    textPt: 'O controlo de qualidade industrial e a produção CNC ensinaram-me precisão, verificação sistemática e responsabilidade pela qualidade do resultado.',
    evidenceEn: 'Applied in project work through structured case studies, status tracking and documented limitations.',
    evidencePt: 'Aplicado nos projetos através de estudos de caso estruturados, registo de estado e limitações documentadas.'
  },
  {
    titleEn: 'Design with intent', titlePt: 'Design com intenção',
    textEn: 'Visual design serves comprehension: hierarchy, contrast and consistent systems across screens.',
    textPt: 'O design visual serve a compreensão: hierarquia, contraste e sistemas consistentes entre ecrãs.',
    evidenceEn: 'RAW. keeps a consistent card system across 27 themed decks, with its interface and content localised in six languages and a 293-test automated suite covering language settings, deck selection and session continuity. The Impostor has 200 published cards live; 300 further cards are under editorial review in a 500-card catalogue programme, not yet published.',
    evidencePt: 'O RAW. mantém um sistema de cartas consistente em 27 baralhos temáticos, com a interface e o conteúdo localizados em seis idiomas e uma suite de 293 testes automatizados sobre definições de idioma, seleção de baralhos e continuidade de sessão. O The Impostor tem 200 cartas publicadas ativas; 300 cartas adicionais estão em revisão editorial num programa de catálogo de 500 cartas, ainda não publicado.'
  }
];

const skillGroups = [
  { key: 'languages', labelEn: 'Languages', labelPt: 'Linguagens', items: [
    ['TypeScript', 'HOOP', 'hoop'], ['JavaScript', 'RAW.', 'raw'], ['PHP', 'SaborGest', 'saborgest'], ['Kotlin', 'SaborGest', 'saborgest'], ['SQL', 'SaborGest', 'saborgest'], ['Python', 'Tocadiscos Editora', null], ['C', 'ArraySorting', null]
  ] },
  { key: 'frontend', labelEn: 'Frontend', labelPt: 'Frontend', items: [
    ['React', 'HOOP', 'hoop'], ['Next.js', 'RunLattice', 'runlattice'], ['HTML', 'Todo App', null], ['CSS', 'Todo App', null], ['Vite', 'MRDR.', 'mrdr'], ['PWA', 'RAW.', 'raw']
  ] },
  { key: 'backend', labelEn: 'Backend', labelPt: 'Backend', items: [
    ['REST APIs', 'SaborGest', 'saborgest'], ['Ktor', 'Basket Hub', 'basket-hub'], ['BullMQ', 'RunLattice', 'runlattice'], ['Stripe (billing, validation pending)', 'RunLattice', 'runlattice', 'Stripe (faturação, validação pendente)']
  ] },
  { key: 'databases', labelEn: 'Databases', labelPt: 'Bases de dados', items: [
    ['Relational databases', 'SaborGest', 'saborgest', 'Bases de dados relacionais'], ['PostgreSQL', 'RunLattice', 'runlattice'], ['Redis', 'RunLattice', 'runlattice'], ['Prisma', 'RunLattice', 'runlattice'], ['Exposed / H2', 'Basket Hub', 'basket-hub']
  ] },
  { key: 'mobile', labelEn: 'Mobile', labelPt: 'Mobile', items: [
    ['Android (Kotlin)', 'SaborGest', 'saborgest'], ['Capacitor', 'MRDR.', 'mrdr'], ['Capacitor (native preparation)', 'RAW.', 'raw', 'Capacitor (preparação nativa)'], ['Responsive web', 'HOOP', 'hoop', 'Web responsiva']
  ] },
  { key: 'engineering', labelEn: 'Engineering', labelPt: 'Engenharia', items: [
    ['Git / GitHub', 'HOOP', 'hoop'], ['Accessibility', 'HOOP', 'hoop', 'Acessibilidade'], ['Performance & SEO', 'HOOP', 'hoop', 'Desempenho e SEO'], ['Docker Compose (local services)', 'RunLattice', 'runlattice', 'Docker Compose (serviços locais)'], ['Thymeleaf', 'Basket Hub', 'basket-hub']
  ] }
];

const timeline = [
  { datePt: '2025-2027', dateEn: '2025-2027', rolePt: 'CTeSP em Desenvolvimento de Software', roleEn: 'CTeSP in Software Development', org: 'ESAN, Universidade de Aveiro', orgEn: 'ESAN, University of Aveiro', detailPt: 'Formação atual em desenvolvimento de software, com projetos académicos em web, backend, dados e Android.', detailEn: 'Current software development studies, with academic projects across web, backend, data and Android.' },
  { datePt: 'fev. 2025 - mai. 2026', dateEn: 'Feb 2025 - May 2026', rolePt: 'Operador de máquina CNC', roleEn: 'CNC Machine Operator', org: 'Schmidt Light Metal Group', detailPt: 'Produção industrial, operação CNC e controlo de qualidade. Reforçou rigor, precisão e disciplina de processos.', detailEn: 'Industrial production, CNC operation and quality control. Strengthened precision, quality awareness and process discipline.' },
  { datePt: 'mai. - ago. 2024', dateEn: 'May - Aug 2024', rolePt: 'Operador de loja', roleEn: 'Store Assistant', org: 'MC / Sonae', detailPt: 'Operações de loja, atendimento ao cliente, reposição e trabalho em equipa.', detailEn: 'Store operations, customer service, restocking and teamwork.' },
  { datePt: 'abr. - jul. 2023', dateEn: 'Apr - Jul 2023', rolePt: 'Estágio de desenvolvimento backend', roleEn: 'Backend Development Intern', org: 'ClickBeauty / Alvocromático', detailPt: 'Estágio em desenvolvimento backend com PHP e MySQL.', detailEn: 'Backend development internship with PHP and MySQL.' },
  { datePt: 'jul. 2022', dateEn: 'Jul 2022', rolePt: 'Estágio de desenvolvimento Web', roleEn: 'Web Development Intern', org: 'Associação Estamos Juntos (AEJ)', detailPt: 'Estágio em desenvolvimento Web com HTML, CSS, JavaScript e PHP.', detailEn: 'Web development internship with HTML, CSS, JavaScript and PHP.' },
  { datePt: '2020-2023', dateEn: '2020-2023', rolePt: 'Curso Profissional de Gestão e Programação de Sistemas Informáticos', roleEn: 'Vocational Course in IT Systems Management and Programming', org: 'Escola Secundária Dr. Serafim Leite', orgEn: 'Dr. Serafim Leite Secondary School', detailPt: 'Formação técnica anterior em programação e sistemas informáticos.', detailEn: 'Earlier technical training in programming and IT systems.' }
];

function BrowserChrome({ label }) {
  return (
    <div className="browser-chrome" aria-hidden="true">
      <span className="chrome-dots"><i /><i /><i /></span>
      <span className="chrome-label">{label}</span>
    </div>
  );
}

function DiagramArtwork({ kind, pt }) {
  if (kind === 'saborgest') {
    return (
      <div className="diagram-art" role="img" aria-label={pt ? 'Diagrama do SaborGest: painel Web, API REST e quiosque Android' : 'SaborGest diagram: web panel, REST API and Android kiosk'}>
        <svg viewBox="0 0 560 300" className="diagram-svg" aria-hidden="true">
          <rect x="30" y="30" width="150" height="64" className="dg-box" />
          <text x="105" y="58" className="dg-title">{pt ? 'PAINEL WEB' : 'WEB PANEL'}</text>
          <text x="105" y="78" className="dg-sub">PHP</text>
          <rect x="205" y="118" width="150" height="64" className="dg-box dg-accent" />
          <text x="280" y="146" className="dg-title">REST API</text>
          <text x="280" y="166" className="dg-sub">PHP · RELATIONAL DB</text>
          <rect x="380" y="206" width="150" height="64" className="dg-box" />
          <text x="455" y="234" className="dg-title">{pt ? 'QUIOSQUE ANDROID' : 'ANDROID KIOSK'}</text>
          <text x="455" y="254" className="dg-sub">{pt ? 'KOTLIN · PICAGENS' : 'KOTLIN · CLOCK-INS'}</text>
          <path d="M180 70 L205 130" className="dg-line" />
          <path d="M355 160 L380 220" className="dg-line" />
          <text x="280" y="286" className="dg-foot">{pt ? 'COLABORADORES · HORÁRIOS · PICAGENS · STOCK' : 'STAFF · SCHEDULES · CLOCK-INS · STOCK'}</text>
        </svg>
      </div>
    );
  }
  if (kind === 'runlattice') {
    return (
      <div className="diagram-art" role="img" aria-label={pt ? 'Diagrama do RunLattice: trigger, condição e ação' : 'RunLattice diagram: trigger, condition and action'}>
        <svg viewBox="0 0 560 300" className="diagram-svg" aria-hidden="true">
          <rect x="24" y="108" width="140" height="84" className="dg-box" />
          <text x="94" y="140" className="dg-sub">{pt ? '01 / ENTRADA' : '01 / INPUT'}</text>
          <text x="94" y="164" className="dg-title">TRIGGER</text>
          <text x="94" y="182" className="dg-sub">Manual · Webhook · Cron</text>
          <rect x="210" y="108" width="140" height="84" className="dg-box dg-accent" />
          <text x="280" y="140" className="dg-sub">{pt ? '02 / LÓGICA' : '02 / LOGIC'}</text>
          <text x="280" y="164" className="dg-title">{pt ? 'CONDIÇÃO' : 'CONDITION'}</text>
          <text x="280" y="182" className="dg-sub">True / False</text>
          <rect x="396" y="108" width="140" height="84" className="dg-box" />
          <text x="466" y="140" className="dg-sub">{pt ? '03 / AÇÃO' : '03 / ACTION'}</text>
          <text x="466" y="164" className="dg-title">{pt ? 'INTEGRAÇÃO' : 'INTEGRATION'}</text>
          <text x="466" y="182" className="dg-sub">Discord · HTTP · APIs</text>
          <path d="M164 150 H210" className="dg-line" />
          <path d="M350 150 H396" className="dg-line" />
          <text x="280" y="60" className="dg-foot">RUNLATTICE / WORKFLOW</text>
          <text x="280" y="250" className="dg-foot">{pt ? 'REDIS + BULLMQ · EXECUÇÃO ASSÍNCRONA · HISTÓRICO' : 'REDIS + BULLMQ · ASYNC EXECUTION · RUN HISTORY'}</text>
        </svg>
      </div>
    );
  }
  return (
    <div className="diagram-art" role="img" aria-label={pt ? 'Diagrama do Basket Hub: equipas, jogos e classificações' : 'Basket Hub diagram: teams, games and standings'}>
      <svg viewBox="0 0 560 300" className="diagram-svg" aria-hidden="true">
        <rect x="24" y="108" width="140" height="84" className="dg-box" />
        <text x="94" y="152" className="dg-title">{pt ? 'EQUIPAS' : 'TEAMS'}</text>
        <text x="94" y="172" className="dg-sub">{pt ? 'JOGADORES' : 'PLAYERS'}</text>
        <rect x="210" y="108" width="140" height="84" className="dg-box dg-accent" />
        <text x="280" y="152" className="dg-title">{pt ? 'JOGOS' : 'GAMES'}</text>
        <text x="280" y="172" className="dg-sub">{pt ? 'EVENTOS' : 'EVENTS'}</text>
        <rect x="396" y="108" width="140" height="84" className="dg-box" />
        <text x="466" y="152" className="dg-title">{pt ? 'CLASSIFICAÇÕES' : 'STANDINGS'}</text>
        <text x="466" y="172" className="dg-sub">{pt ? 'ESTATÍSTICAS' : 'STATISTICS'}</text>
        <path d="M164 150 H210" className="dg-line" />
        <path d="M350 150 H396" className="dg-line" />
        <text x="280" y="60" className="dg-foot">BASKET HUB / KOTLIN · KTOR · THYMELEAF</text>
        <text x="280" y="250" className="dg-foot">{pt ? 'PROJETO ACADÉMICO DE GRUPO' : 'ACADEMIC GROUP PROJECT'}</text>
      </svg>
    </div>
  );
}

function ProjectVisual({ project, pt }) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = !pt && project.imageEn ? project.imageEn : project.image;
  const displayName = pt ? project.name : (project.nameEn || project.name);
  const chromeLabel = project.caseStudy ? `16alves02.pages.dev/projects/${project.caseStudy}` : displayName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return (
    <div className="project-visual">
      <BrowserChrome label={chromeLabel} />
      {project.image && !imageFailed ? (
        <img
          src={imageSrc}
          srcSet={imageSrc === project.image ? project.imageSrcSet : undefined}
          sizes={project.imageSizes}
          width={project.imageWidth}
          height={project.imageHeight}
          style={{ aspectRatio: `${project.imageWidth} / ${project.imageHeight}` }}
          alt={pt ? project.imageAltPt : project.imageAltEn}
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <DiagramArtwork kind={project.artwork || 'baskethub'} pt={pt} />
      )}
    </div>
  );
}

function readPreference(key, fallback) {
  try { const value = window.localStorage.getItem(key); return value ?? fallback; } catch { return fallback; }
}

function writePreference(key, value) {
  try { window.localStorage.setItem(key, value); } catch { /* Storage may be unavailable; the current session still works. */ }
}

export default function App() {
  const [language, setLanguage] = useState('en');
  const [dark, setDark] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [projectFilter, setProjectFilter] = useState('all');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrorKey, setFormErrorKey] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const progressBarRef = useRef(null);
  const preferencesArmedRef = useRef(false);
  const formStartedAtRef = useRef(Date.now());
  const turnstileContainerRef = useRef(null);
  const turnstileWidgetIdRef = useRef(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const t = content[language];
  const pt = language === 'pt-PT';
  const cv = pt ? '/cv-leonardo-alves-pt.pdf' : '/cv-leonardo-alves-en.pdf';

  useEffect(() => {
    if (contactSubmitted || !TURNSTILE_SITE_KEY || !turnstileContainerRef.current) return undefined;
    let active = true;
    let observer;
    const renderWidget = () => {
      if (!active || !window.turnstile || !turnstileContainerRef.current || turnstileWidgetIdRef.current !== null) return;
      turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        action: 'portfolio-contact',
        language: 'en',
        callback: (token) => { if (active) setTurnstileToken(token); },
        'expired-callback': () => { if (active) setTurnstileToken(''); },
        'error-callback': () => { if (active) setTurnstileToken(''); }
      });
    };

    const loadWidget = () => {
      if (!active) return;
      observer?.disconnect();
      observer = undefined;
      if (window.turnstile) {
        renderWidget();
        return;
      }
      let script = document.querySelector('script[data-turnstile-api="true"]');
      if (!script) {
        script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.dataset.turnstileApi = 'true';
        script.addEventListener('load', renderWidget, { once: true });
        document.head.appendChild(script);
      } else {
        script.addEventListener('load', renderWidget, { once: true });
        if (window.turnstile) renderWidget();
      }
    };

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadWidget();
      }, { rootMargin: '200px 0px' });
      observer.observe(turnstileContainerRef.current);
    } else {
      loadWidget();
    }

    return () => {
      active = false;
      observer?.disconnect();
      if (window.turnstile && turnstileWidgetIdRef.current !== null) {
        window.turnstile.remove(turnstileWidgetIdRef.current);
      }
      turnstileWidgetIdRef.current = null;
    };
  }, [contactSubmitted, language]);

  const handleContactSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setFormErrorKey('');
    setContactSubmitted(false);
    const honeypotFilled = String(formData.get('_honey') || '').trim();
    if (!honeypotFilled && !turnstileToken) {
      setFormErrorKey('challenge');
      return;
    }
    setIsSubmitting(true);

    const openMailFallback = () => {
      const name = String(formData.get('name') || '');
      const email = String(formData.get('email') || '');
      const subject = String(formData.get('subject') || '');
      const message = String(formData.get('message') || '');
      const mailSubject = encodeURIComponent(`[Portefólio] ${subject}`);
      const mailBody = encodeURIComponent(`${message}\n\n- ${name} (${email})`);
      window.location.href = `mailto:16alves02@gmail.com?subject=${mailSubject}&body=${mailBody}`;
    };

    try {
      // Honeypot filled means a bot: pretend success and drop the submission.
      if (String(formData.get('_honey') || '').trim()) {
        form.reset();
        setContactSubmitted(true);
        return;
      }
      const name = String(formData.get('name') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const subject = String(formData.get('subject') || '').trim();
      const message = String(formData.get('message') || '').trim();
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      let response;
      try {
        response = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          body: JSON.stringify({
            name,
            email,
            subject,
            message,
            _honey: String(formData.get('_honey') || ''),
            formStartedAt: formStartedAtRef.current,
            turnstileToken
          }),
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          signal: controller.signal
        });
      } finally {
        clearTimeout(timeout);
      }
      const result = await response.json().catch(() => null);
      if (!response.ok || !(result && result.success === true)) {
        const status = response.status;
        if (status === 429) { setFormErrorKey('rate'); return; }
        if (status === 409) { setFormErrorKey('duplicate'); return; }
        if (status === 403 && result?.error === 'challenge_failed') { setFormErrorKey('challenge'); return; }
        if (status === 403 || status === 415 || status === 413) { setFormErrorKey('generic'); return; }
        if (status >= 500) { openMailFallback(); setFormErrorKey('fallback'); return; }
        setFormErrorKey('generic');
        return;
      }
      form.reset();
      formStartedAtRef.current = Date.now();
      setContactSubmitted(true);
    } catch (error) {
      openMailFallback();
      setFormErrorKey('fallback');
    } finally {
      setIsSubmitting(false);
      setTurnstileToken('');
      if (window.turnstile && turnstileWidgetIdRef.current !== null) {
        window.turnstile.reset(turnstileWidgetIdRef.current);
      }
    }
  };

  useEffect(() => {
    formStartedAtRef.current = Date.now();
    // Only touch state when a stored preference differs from the prerendered
    // defaults (en/dark), so default visitors skip a full re-render.
    const queryLanguage = new URLSearchParams(window.location.search).get('lang');
    if (queryLanguage === 'pt' || queryLanguage === 'pt-PT' || queryLanguage === 'en') {
      const resolved = queryLanguage === 'en' ? 'en' : 'pt-PT';
      setLanguage(resolved);
      writePreference('portfolio-language', resolved);
    } else {
      const stored = readPreference('portfolio-language', '');
      if (stored === 'pt-PT' || stored === 'en') setLanguage(stored);
      else if ((window.navigator.language || '').toLowerCase().startsWith('pt')) setLanguage('pt-PT');
    }
    if (readPreference('portfolio-theme', 'dark') === 'light') setDark(false);
  }, []);

  useEffect(() => {
    // Skip the mount run: stored preferences have not been applied yet, and
    // writing the defaults would overwrite them. Later runs persist changes.
    if (!preferencesArmedRef.current) { preferencesArmedRef.current = true; return; }
    writePreference('portfolio-language', language);
    writePreference('portfolio-theme', dark ? 'dark' : 'light');
  }, [language, dark]);

  useEffect(() => {
    document.documentElement.lang = pt ? 'pt-PT' : 'en';
    document.title = pt
      ? '16alves02 | Leonardo Alves - Estudante de Desenvolvimento de Software e Desenvolvedor Full-Stack'
      : '16alves02 | Leonardo Alves - Software Development Student & Full-Stack Developer';
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = pt
      ? 'Leonardo Alves, estudante de Desenvolvimento de Software e desenvolvedor full-stack em Portugal. Aplicações, sistemas backend e produtos digitais.'
      : 'Leonardo Alves, Software Development student and full-stack developer in Portugal. Applications, backend systems and digital products.';
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = pt ? 'Leonardo Alves | Estudante de Desenvolvimento de Software e Desenvolvedor Full-Stack' : 'Leonardo Alves | Software Development Student & Full-Stack Developer';
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.content = pt
      ? 'Construo software. Exploro ideias. Resolvo problemas. Projetos e estudos de caso de Leonardo Alves.'
      : 'I build software. I explore ideas. I solve problems. Projects and case studies by Leonardo Alves.';
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    if (twitterTitle) twitterTitle.content = pt ? 'Leonardo Alves | Estudante de Desenvolvimento de Software e Desenvolvedor Full-Stack' : 'Leonardo Alves | Software Development Student & Full-Stack Developer';
    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    if (twitterDescription) twitterDescription.content = pt
      ? 'Aplicações, sistemas backend e produtos digitais por Leonardo Alves.'
      : 'Applications, backend systems and digital products by Leonardo Alves.';
    const ogImageAlt = document.querySelector('meta[property="og:image:alt"]');
    if (ogImageAlt) ogImageAlt.content = pt ? 'Leonardo Alves, estudante de Desenvolvimento de Software e desenvolvedor full-stack, retrato e identidade do portefólio' : 'Leonardo Alves, Software Development Student and Full-Stack Developer, portrait and portfolio identity';
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.content = pt ? 'pt_PT' : 'en_GB';
  }, [pt]);

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = dark ? '#111111' : '#F5F3ED';
  }, [dark]);

  useEffect(() => {
    let frame = 0;
    const updateProgress = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        // Write the transform directly: a state update here would re-render
        // the whole page on every scroll frame.
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0
          ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight))
          : 0;
        if (progressBarRef.current) progressBarRef.current.style.transform = `scaleX(${progress})`;
        frame = 0;
      });
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') { setMenuOpen(false); document.querySelector('.menu-toggle')?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const fragmentSettledRef = useRef(false);
  useEffect(() => {
    // Below-fold sections use content-visibility with estimated heights, so
    // the browser's initial fragment jump can land short of the target.
    // Re-align until the page settles (stored preferences may re-render it
    // once), but stop as soon as the visitor scrolls on their own.
    const id = window.location.hash.slice(1);
    if (!id || fragmentSettledRef.current) return undefined;
    const target = document.getElementById(id);
    if (!target) return undefined;
    const settle = () => { fragmentSettledRef.current = true; };
    window.addEventListener('wheel', settle, { passive: true, once: true });
    window.addEventListener('touchmove', settle, { passive: true, once: true });
    let inner = 0;
    const outer = window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      inner = window.requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant', block: 'start' }));
    });
    const done = setTimeout(settle, 2500);
    return () => {
      window.cancelAnimationFrame(outer);
      if (inner) window.cancelAnimationFrame(inner);
      clearTimeout(done);
      window.removeEventListener('wheel', settle);
      window.removeEventListener('touchmove', settle);
    };
  }, [language, dark]);

  const visibleFeatured = featuredProjects.filter((project) => projectFilter === 'all' || project.group === projectFilter);
  const visibleMore = moreProjects.filter((project) => projectFilter === 'all' || project.group === projectFilter);
  const navTargets = ['#projects', '#approach', '#about', '#experience', '#contact'];

  return (
    <div className={dark ? 'site dark' : 'site'}>
      <div className="scroll-progress" aria-hidden="true">
        <span ref={progressBarRef} />
      </div>
      <a className="skip-link" href="#main-content">{pt ? 'Saltar para o conteúdo' : 'Skip to content'}</a>
      <header className="header">
        <a className="wordmark" href="#top" aria-label="16alves02"><img className="brand-mark" src="/logo-128.png" width={128} height={128} alt="" aria-hidden="true" /><span>16alves02<span className="wordmark-dot">.</span></span></a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? (pt ? 'Fechar menu' : 'Close menu') : (pt ? 'Abrir menu' : 'Open menu')} aria-expanded={menuOpen} aria-controls="primary-navigation">{menuOpen ? <CloseIcon /> : <MenuIcon />}</button>
        <nav id="primary-navigation" className={menuOpen ? 'nav open' : 'nav'} aria-label={pt ? 'Navegação principal' : 'Main navigation'}>
          {t.nav.map((label, i) => <a key={label} href={navTargets[i]} onClick={closeMenu}>{label}</a>)}
        </nav>
        <div className="header-actions">
          <button className="text-button" onClick={() => setLanguage(pt ? 'en' : 'pt-PT')} aria-label={pt ? 'EN, mudar idioma para inglês' : 'PT, switch language to Portuguese'}>{pt ? 'EN' : 'PT'}</button>
          <button className="icon-button" onClick={() => setDark(!dark)} aria-label={pt ? 'Alternar tema' : 'Toggle theme'} aria-pressed={dark}>{dark ? <SunIcon /> : <MoonIcon />}</button>
          <a className="cv-link" href={cv} download><DownloadIcon />{t.cv}</a>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className="hero" id="top">
          <div className="hero-copy">
            <p className="mono-label hero-kicker">{t.ownerName.toUpperCase()} / PORTUGAL</p>
            <h1>{t.slogan}</h1>
            <p className="hero-headline">{t.headline}</p>
            <p className="hero-intro">{t.supporting}</p>
            <ul className="availability-chips" aria-label={pt ? 'Disponibilidade' : 'Availability'}>
              {t.availabilityChips.map((chip) => <li key={chip}>{chip}</li>)}
            </ul>
            <div className="hero-links">
              <a className="primary-link" href="#projects">{t.ctaProjects} <ArrowDownRight size={17} /></a>
              <a className="secondary-link" href={cv} download><DownloadIcon /> {t.ctaCv}</a>
              <a className="secondary-link" href="#contact"><MailIcon /> {t.ctaContact}</a>
            </div>
          </div>
          <figure className="hero-portrait">
            <img src="/portrait-960.webp" srcSet="/portrait-480.webp 480w, /portrait-640.webp 640w, /portrait-960.webp 960w" sizes="(max-width: 720px) 300px, 320px" width={960} height={1280} style={{ aspectRatio: '960 / 1280' }} alt={pt ? 'Retrato de Leonardo Alves' : 'Portrait of Leonardo Alves'} fetchPriority="high" decoding="async" />
            <figcaption>LEONARDO ALVES <span>·</span> 16ALVES02</figcaption>
          </figure>
        </section>

        <section className="section reveal" id="projects">
          <div className="section-heading">
            <div><span className="mono-label">{t.workLabel}</span><h2>{t.projects}</h2></div>
            <p>{t.projectsIntro}</p>
          </div>
          <div className="project-filters" role="group" aria-label={pt ? 'Filtrar projetos por categoria' : 'Filter projects by category'}>
            {projectCategories.map((category) => (
              <button key={category.id} type="button" className={projectFilter === category.id ? 'filter-button active' : 'filter-button'} aria-pressed={projectFilter === category.id} onClick={() => setProjectFilter(category.id)}>
                {pt ? category.labelPt : category.labelEn}
              </button>
            ))}
          </div>
          <div className="featured-grid">
            {visibleFeatured.map((project) => (
              <article className="index-card reveal" key={project.name}>
                <div className="index-card-top">
                  <span className="index-number">{project.index}</span>
                  <span className="index-type">{pt ? project.typePt : project.typeEn}</span>
                  <span className="index-year">{project.year}</span>
                </div>
                <ProjectVisual project={project} pt={pt} />
                <div className="index-card-body">
                  <div className="index-card-meta">
                    <span className="category-pill">{pt ? project.categoryPt : project.categoryEn}</span>
                    <span className="status-chip">{pt ? project.statusPt : project.statusEn}</span>
                  </div>
                  <h3>{pt ? project.name : (project.nameEn || project.name)}</h3>
                  <p>{pt ? project.descriptionPt : project.descriptionEn}</p>
                  <p className="tech-line">{(pt && project.stackPt ? project.stackPt : project.stack).join(', ')}</p>
                  <div className="index-card-actions">
                    <a className="case-link" href={`/projects/${project.caseStudy}`}>{t.viewCase} <ArrowUpRight /></a>
                    {project.privateProject ? <span className="private-label">{pt ? 'Projeto privado' : 'Private project'}</span> : <a href={project.href} target="_blank" rel="noreferrer">{pt ? project.hrefLabelPt : project.hrefLabelEn} <ArrowUpRight size={15} /></a>}
                    {project.source && <a href={project.source} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a>}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="more-projects">
            <div className="section-heading section-heading-small">
              <div><span className="mono-label">{t.moreLabel}</span><h2>{t.moreTitle}</h2></div>
              <p>{t.moreIntro}</p>
            </div>
            <div className="more-grid">
              {visibleMore.map((project) => (
                <article className="more-card reveal" key={project.name}>
                  <ProjectVisual project={project} pt={pt} />
                  <div className="more-card-body">
                    <p className="mono-label">{pt ? project.typePt : project.typeEn} · {project.year}</p>
                    <h3>{pt ? project.name : (project.nameEn || project.name)}</h3>
                    <p>{pt ? project.descriptionPt : project.descriptionEn}</p>
                    <p className="tech-line">{(pt && project.stackPt ? project.stackPt : project.stack).join(', ')}</p>
                    <p className="more-status"><span>{t.statusLabel}</span>{pt ? project.statusPt : project.statusEn}</p>
                    <div className="index-card-actions">
                      {project.caseStudy && <a className="case-link" href={`/projects/${project.caseStudy}`}>{t.viewCase} <ArrowUpRight /></a>}
                      <a href={project.imageEn ? `${project.href}?lang=${pt ? 'pt' : 'en'}` : project.href} target="_blank" rel="noreferrer">{pt ? project.hrefLabelPt : project.hrefLabelEn} <ArrowUpRight size={15} /></a>
                      {project.source && <a href={project.source} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a>}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section reveal" id="approach">
          <div className="section-heading">
            <div><span className="mono-label">{t.approachLabel}</span><h2>{t.approach}</h2></div>
            <p>{t.approachIntro}</p>
          </div>
          <div className="approach-grid">
            {approachBlocks.map((block) => (
              <article className="approach-card reveal" key={block.titleEn}>
                <h3>{pt ? block.titlePt : block.titleEn}</h3>
                <p>{pt ? block.textPt : block.textEn}</p>
                <p className="approach-evidence"><span>{pt ? 'Evidência' : 'Evidence'}</span>{pt ? block.evidencePt : block.evidenceEn}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section reveal" id="skills">
          <div className="section-heading">
            <div><span className="mono-label">{t.skillsLabel}</span><h2>{t.skills}</h2></div>
            <p>{t.skillsIntro}</p>
          </div>
          <div className="skills-grid">
            {skillGroups.map((group) => (
              <div className="skill-group reveal" key={group.key}>
                <h3>{pt ? group.labelPt : group.labelEn}</h3>
                <ul>
                  {group.items.map(([tech, projectName, caseId, techPt]) => (
                    <li key={tech}>
                      <span className="skill-tech">{pt && techPt ? techPt : tech}</span>
                      <span className="skill-used">{t.usedIn}: {caseId ? <a href={`/projects/${caseId}`}>{projectName}</a> : projectName}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="skills-note">{t.skillsNote}</p>
        </section>

        <section className="section reveal" id="about">
          <div className="section-heading">
            <div><span className="mono-label">{t.aboutLabel}</span><h2>{t.about}</h2></div>
          </div>
          <div className="about-layout">
            <p className="about-lead">{t.aboutText}</p>
            <dl className="about-facts">
              {t.aboutFacts.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          </div>
        </section>

        <section className="section reveal" id="experience">
          <div className="section-heading">
            <div><span className="mono-label">{t.backgroundLabel}</span><h2>{t.experience}</h2></div>
          </div>
          <div className="timeline">
            {timeline.map((item) => (
              <article className="timeline-row reveal" key={item.org + item.roleEn}>
                <span className="timeline-date">{pt ? item.datePt : item.dateEn}</span>
                <div className="timeline-main">
                  <h3>{pt ? item.rolePt : item.roleEn}</h3>
                  <p className="timeline-org">{pt ? item.org : (item.orgEn || item.org)}</p>
                  <p>{pt ? item.detailPt : item.detailEn}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="internship-panel reveal" aria-labelledby="internship-title">
          <span className="mono-label">{t.internshipLabel}</span>
          <h2 id="internship-title">{t.internshipTitle}</h2>
          <p>{t.internshipText}</p>
          <div className="internship-actions">
            <a className="primary-link" href={cv} download><DownloadIcon /> {t.ctaCv}</a>
            <a className="secondary-link" href="#contact"><MailIcon /> {t.ctaContact}</a>
          </div>
        </section>

        <section className="contact-section reveal" id="contact">
          {contactSubmitted ? (
            <div className="contact-success" role="status" aria-live="polite">
              <div className="contact-success-icon" aria-hidden="true"><CheckIcon /></div>
              <h2>{t.thankYou}</h2>
              <p>{t.thankYouText}</p>
              <button type="button" onClick={() => { setContactSubmitted(false); setFormErrorKey(''); formStartedAtRef.current = Date.now(); }}>
                {t.submitAnother} <ArrowUpRight size={17} />
              </button>
            </div>
          ) : (
            <>
              <div className="contact-copy">
                <span className="mono-label">{t.contactLabel}</span>
                <h2>{t.contact}</h2>
                <p>{t.contactText}</p>
                <ul className="contact-direct">
                  <li><span>{t.emailLabel}</span><a href="mailto:16alves02@gmail.com">16alves02@gmail.com</a></li>
                  <li><span>LinkedIn</span><a href="https://www.linkedin.com/in/16alves02/" target="_blank" rel="noreferrer">linkedin.com/in/16alves02</a></li>
                  <li><span>GitHub</span><a href="https://github.com/16alves02" target="_blank" rel="noreferrer">github.com/16alves02</a></li>
                  <li><span>CV</span><a href={cv} download>{t.cv}</a></li>
                </ul>
              </div>
              <form className="contact-form" action="/api/contact" method="POST" onInvalid={() => setFormErrorKey('invalid')} onSubmit={handleContactSubmit}>
                <input type="text" name="_honey" className="honeypot" tabIndex="-1" autoComplete="off" aria-hidden="true" />
                <label htmlFor="contact-name">{t.name}<input id="contact-name" name="name" required maxLength="100" autoComplete="name" /></label>
                <label htmlFor="contact-email">{t.email}<input id="contact-email" type="email" name="email" required maxLength="254" autoComplete="email" /></label>
                <label htmlFor="contact-subject">{t.subject}<input id="contact-subject" name="subject" required maxLength="140" autoComplete="off" /></label>
                <label htmlFor="contact-message">{t.message}<textarea id="contact-message" name="message" rows="4" required minLength="10" maxLength="4000" /></label>
                <div ref={turnstileContainerRef} className="contact-turnstile" role="group" aria-label={pt ? 'Verificação de segurança' : 'Security verification'} />
                {formErrorKey && <p className="form-error" role="alert">{t.formErrors[formErrorKey]}</p>}
                <button type="submit" disabled={isSubmitting}>{isSubmitting ? t.sending : t.send} <ArrowUpRight size={17} /></button>
                <small>{t.direct} <a href="mailto:16alves02@gmail.com">16alves02@gmail.com</a></small>
              </form>
            </>
          )}
        </section>
      </main>

      <footer className="footer">
        <a className="wordmark footer-wordmark" href="#top" aria-label="16alves02"><img className="brand-mark" src="/logo-128.png" width={128} height={128} alt="" aria-hidden="true" /><span>16alves02<span className="wordmark-dot">.</span></span></a>
        <div className="socials">
          <a href="https://www.linkedin.com/in/16alves02/" target="_blank" rel="noreferrer" aria-label="LinkedIn"><LinkedInIcon /><span>LinkedIn</span></a>
          <a href="https://github.com/16alves02" target="_blank" rel="noreferrer" aria-label={pt ? 'GitHub pessoal' : 'Personal GitHub'}><GitHubIcon /><span>{pt ? 'GitHub pessoal' : 'Personal GitHub'}</span></a>
          <a href="https://github.com/13alves05" target="_blank" rel="noreferrer" aria-label={pt ? 'GitHub académico' : 'Academic GitHub'}><GitHubIcon /><span>{pt ? 'GitHub académico' : 'Academic GitHub'}</span></a>
          <a href="https://www.instagram.com/16alves02/" target="_blank" rel="noreferrer" aria-label="Instagram"><InstagramIcon /><span>Instagram</span></a>
        </div>
        <nav className="legal-links" aria-label={pt ? 'Informação legal' : 'Legal information'}>
          <a href="/faq">FAQ</a>
          <a href="/privacy">{t.privacyLabel}</a>
          <a href="/terms">{t.termsLabel}</a>
        </nav>
        <span>© {new Date().getFullYear()} Leonardo Alves · {t.footer}</span>
      </footer>
    </div>
  );
}
