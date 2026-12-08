import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Download, Code2, Mail, Moon, Sun, Menu, X, BriefcaseBusiness, Camera, CheckCircle2 } from 'lucide-react';

// Web3Forms access key: public by design, it only routes submissions to the
// configured inbox and cannot read data or sign in to the account.
const WEB3FORMS_ACCESS_KEY = 'e1e51ae6-ee30-4a19-9ec5-d522bcce2701';
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

const content = {
  'pt-PT': {
    nav: ['Projetos', 'Sobre', 'Percurso', 'Contacto'],
    role: 'SOFTWARE DEVELOPER · PORTUGAL',
    headline: <>Desenvolvimento de<br /><em>software com propósito.</em></>,
    intro: 'Sou o Leonardo, Software Developer generalista. Trabalho em aplicações web, backend, APIs, dados e aplicações móveis.',
    projects: 'Projetos selecionados',
    projectsIntro: 'Uma seleção de trabalho pessoal e académico. O âmbito e o estado de cada projeto estão identificados.',
    about: 'Um pouco sobre mim',
    aboutText: 'Estudo Desenvolvimento de Software na ESAN, Universidade de Aveiro. Tenho experiência em desenvolvimento web e backend e desenvolvo projetos pessoais e académicos em várias áreas.',
    experience: 'Experiência',
    education: 'Formação',
    contact: 'Vamos conversar?',
    contactText: 'Tens uma oportunidade, uma ideia ou queres falar sobre algum projeto? Envia-me uma mensagem.',
    thankYou: 'Obrigado pelo contacto! :)',
    thankYouText: 'A tua mensagem foi recebida. Vou responder-te assim que possível.',
    submitAnother: 'Enviar outra mensagem',
    name: 'Nome', email: 'Email', subject: 'Assunto', message: 'Mensagem',
    send: 'Enviar mensagem', sending: 'A enviar mensagem…',
    direct: 'Ou escreve diretamente para',
    cv: 'Descarregar CV',
    allProjects: 'Ver projeto', private: 'Projeto privado', progress: 'Em desenvolvimento',
    footer: 'Desenhado e desenvolvido por Leonardo Alves.',
    privacyLabel: 'Privacidade', termsLabel: 'Termos',
    workLabel: 'TRABALHO', profileLabel: 'PERFIL', backgroundLabel: 'PERCURSO', contactLabel: 'CONTACTO',
    focusLabel: 'FOCO', locationLabel: 'LOCALIZAÇÃO', educationLabel: 'FORMAÇÃO',
    focusValue: <>Desenvolvimento de Software<br />Web · Backend · Aplicações</>,
    locationValue: <>Aveiro, Portugal<br />Presencial perto de Oliveira de Azeméis · híbrido ou remoto a partir de qualquer localização</>,
    educationValue: <>CTeSP em Desenvolvimento de Software<br />Universidade de Aveiro · 2025-2027</>,
    availability: 'DISPONÍVEL PARA ESTÁGIO CURRICULAR · FEVEREIRO 2027',
    skills: 'Competências técnicas', skillsIntro: 'Tecnologias e ferramentas utilizadas nos projetos apresentados.',
    skillsGroups: ['Linguagens', 'Frontend e aplicações', 'Backend e dados', 'Ferramentas'],
    internshipText: 'Procuro um estágio curricular de 680 horas, com início previsto em fevereiro de 2027. Um estágio remunerado é a minha preferência, mas estou disponível para considerar oportunidades não remuneradas. Aceito regimes presencial, híbrido ou totalmente remoto, sem limitação geográfica para trabalho remoto.',
    nextStep: 'PRÓXIMO OBJETIVO',
    educationHeading: 'CTeSP em Desenvolvimento de Software', educationPlace: 'Escola Superior Aveiro Norte · Universidade de Aveiro · 2025-2027',
    professionalCourse: 'Curso Profissional de Gestão e Programação de Sistemas Informáticos', professionalSchool: 'Escola Secundária Dr. Serafim Leite'
  },
  en: {
    nav: ['Projects', 'About', 'Experience', 'Contact'],
    role: 'SOFTWARE DEVELOPER · PORTUGAL',
    headline: <>Building<br /><em>software with purpose.</em></>,
    intro: "I'm Leonardo, a generalist Software Developer working across web applications, backend services, APIs, data and mobile apps.",
    projects: 'Selected projects',
    projectsIntro: 'A focused selection of personal and academic work, with each project scope and status clearly stated.',
    about: 'A little about me',
    aboutText: "I'm studying Software Development at ESAN, University of Aveiro, with practical experience in web and backend development and projects across different areas.",
    experience: 'Experience',
    education: 'Education',
    contact: "Let's talk",
    contactText: 'Have an opportunity, an idea, or want to discuss a project? Send me a message.',
    thankYou: 'Thank you for reaching out! :)',
    thankYouText: 'Your message has been received. I will get back to you as soon as possible.',
    submitAnother: 'Submit another',
    name: 'Name', email: 'Email', subject: 'Subject', message: 'Message',
    send: 'Send message', sending: 'Sending message…',
    direct: 'Or email me directly at',
    cv: 'Download CV',
    allProjects: 'View project', private: 'Private project', progress: 'In development',
    footer: 'Designed and developed by Leonardo Alves.',
    privacyLabel: 'Privacy', termsLabel: 'Terms',
    workLabel: 'WORK', profileLabel: 'PROFILE', backgroundLabel: 'BACKGROUND', contactLabel: 'CONTACT',
    focusLabel: 'FOCUS', locationLabel: 'LOCATION', educationLabel: 'EDUCATION',
    focusValue: <>Software Development<br />Web · Backend · Applications</>,
    locationValue: <>Aveiro, Portugal<br />On-site near Oliveira de Azeméis · hybrid or remote from any location</>,
    educationValue: <>CTeSP Software Development<br />University of Aveiro · 2025-2027</>,
    availability: 'AVAILABLE FOR CURRICULAR INTERNSHIP · FEBRUARY 2027',
    skills: 'Technical skills', skillsIntro: 'Technologies and tools used across the projects shown here.',
    skillsGroups: ['Languages', 'Frontend & applications', 'Backend & data', 'Tools'],
    internshipText: 'Seeking a 680-hour curricular internship starting in February 2027. A paid opportunity is my preference, but I am also open to unpaid internships. I can work on-site, in a hybrid arrangement or fully remotely, with no geographic restriction for remote work.',
    nextStep: 'NEXT OBJECTIVE',
    educationHeading: 'CTeSP in Software Development', educationPlace: 'Escola Superior Aveiro Norte · University of Aveiro · 2025-2027',
    professionalCourse: 'Vocational Course in IT Systems Management and Programming', professionalSchool: 'Escola Secundária Dr. Serafim Leite'
  }
};

const projects = [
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
    image: null, imageAlt: 'Diagrama do fluxo de automação RunLattice', imageAltEn: 'RunLattice automation workflow diagram',
    description: 'Plataforma de automação em protótipo com workspaces autenticados, editor visual, modelos e execução assíncrona com Redis/BullMQ. Disponibiliza ações para Discord, Slack, Gmail, Google Sheets e pedidos HTTPS; inclui webhooks assinados, agendamentos e propostas de workflows por IA sujeitas a revisão. A execução está limitada a um trigger e, no máximo, uma condição; a faturação Stripe aguarda validação end-to-end.',
    descriptionEn: 'An automation platform prototype with authenticated workspaces, a visual editor, templates and Redis/BullMQ background execution. Available actions cover Discord, Slack, Gmail, Google Sheets and secured HTTPS requests. It also includes signed webhooks, scheduling and AI-generated workflow drafts for review. Execution is currently limited to one trigger and at most one condition; Stripe billing still requires end-to-end validation.',
    stack: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Prisma', 'Redis', 'BullMQ', 'Stripe'],
    statusEn: 'Prototype in development',
    status: 'Protótipo em desenvolvimento',
    caseStudy: 'runlattice',
    href: 'https://github.com/16alves02/RunLattice'
  },
  {
    name: 'RAW.', year: '2026', group: 'featured', featured: true, type: 'ALV16 STUDIOS · SOCIAL GAME', typePt: 'ALV16 STUDIOS · JOGO SOCIAL',
    description: 'Aplicação social de cartas com três modos de jogo e uma biblioteca de cartas e perguntas disponível em seis idiomas. Inclui sessões locais, favoritos e experiência PWA preparada para utilização offline.',
    descriptionEn: 'A card-based social app with three play modes and a library of cards and prompts available in six languages. Includes local sessions, favourites and an offline-ready PWA experience.',
    stack: ['React', 'JavaScript', 'PWA'],
    status: 'Demo pública · código privado', statusEn: 'Public demo · private source',
    href: 'https://alv16studios.itch.io/raw-conversation-game',
    source: 'https://raw-16alves02.vercel.app', sourceLabel: 'Demo web',
    caseStudy: 'raw'
  },
  {
    name: 'MRDR.', year: '2026', group: 'featured', featured: true, type: 'ALV16 STUDIOS · GAME', typePt: 'ALV16 STUDIOS · JOGO',
    image: '/mrdr-cover.svg', imageAlt: 'Arte de capa do jogo MRDR.', imageAltEn: 'MRDR game cover artwork', imageFit: 'cover',
    description: 'Jogo original de dedução criminal centrado na análise de provas, suspeitos, álibis, cronologias e pistas relacionadas. A versão funcional está concluída; a publicação pública e as versões nativas continuam pendentes.',
    descriptionEn: 'An original crime-deduction game built around evidence, suspects, alibis, timelines and connected clues. The functional version is complete; public release and native distribution remain pending.',
    stack: ['React', 'TypeScript', 'Vite', 'Capacitor'],
    status: 'Versão funcional concluída · publicação pendente', statusEn: 'Functional version complete · release pending',
    caseStudy: 'mrdr',
    href: 'https://github.com/16alves02/mrdr'
  },

  {
    name: 'HOOP', year: '2025-26', group: 'other', type: 'ACADEMIC · E-COMMERCE', typePt: 'ACADÉMICO · COMÉRCIO ELETRÓNICO',
    image: 'https://raw.githubusercontent.com/16alves02/hoop/main/public/img/screenshots/home.PNG', imageAlt: 'Captura da página inicial da loja HOOP', imageAltEn: 'HOOP store homepage screenshot', imageFit: 'cover',
    gallery: [
      { src: 'https://raw.githubusercontent.com/16alves02/hoop/main/public/img/screenshots/produto.PNG', alt: 'Página de produto com galeria e detalhes', altEn: 'Product page with gallery and details' },
      { src: 'https://raw.githubusercontent.com/16alves02/hoop/main/public/img/screenshots/carrinho.PNG', alt: 'Carrinho de compras', altEn: 'Shopping cart' }
    ],
    description: 'Frontend académico de uma loja de basquetebol, com pesquisa, filtros, favoritos, carrinho e checkout simulado. As melhorias publicadas incluem landmarks semânticos, navegação por teclado, campos identificados, FAQ e paginação acessíveis, alvos de 48 px, dimensões de imagens e divisão por rotas. Foi também atribuído um nome programático ao seletor de ordenação. Está em validação uma última correção da navegação móvel e da estrutura da árvore de acessibilidade.',
    descriptionEn: 'An academic basketball-store frontend with search, filters, favourites, a cart and simulated checkout. Published improvements include semantic landmarks, keyboard navigation, labelled fields, accessible FAQ and pagination, 48px tap targets, image dimensions and route-level code splitting. The product-sort control now also has an explicit accessible name. A final refinement to mobile navigation visibility and accessibility-tree structure is in validation.',
    stack: ['React', 'TypeScript', 'Vite', 'React Router', 'Accessibility', 'Performance', 'SEO'],
    status: 'Acessibilidade e performance publicadas; reteste Lighthouse pendente',
    statusEn: 'Accessibility and performance improvements published; Lighthouse retest pending',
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

const skillGroups = [
  { key: 'languages', items: ['JavaScript', 'TypeScript', 'PHP', 'Kotlin', 'Python', 'C', 'SQL'] },
  { key: 'frontend', items: ['HTML', 'CSS', 'React', 'Next.js', 'Vite', 'Android'] },
  { key: 'backend', items: ['REST APIs', 'MySQL', 'PostgreSQL', 'Redis', 'Ktor', 'Stripe'] },
  { key: 'tools', items: ['Git', 'GitHub', 'Docker', 'Prisma', 'BullMQ'] }
];

const experience = [
  ['fev. 2025 - mai. 2026', 'Feb 2025 - May 2026', 'Operador de máquina CNC', 'CNC Machine Operator', 'Schmidt Light Metal Group', 'Experiência industrial que reforçou o rigor, a precisão, o controlo de qualidade e a disciplina de processos.', 'Industrial experience that strengthened precision, quality awareness and process discipline.'],
  ['mai. - ago. 2024', 'May - Aug 2024', 'Operador de loja', 'Store Assistant', 'MC', 'Experiência em operações de loja, organização e trabalho em equipa.', 'Experience in store operations, organisation and teamwork.'],
  ['abr. - jul. 2023', 'Apr - Jul 2023', 'Estágio de desenvolvimento back-end', 'Backend Development Intern', 'ClickBeauty / Alvocromático', 'Estágio na área de desenvolvimento backend.', 'Internship in backend development.'],
  ['jul. 2022', 'Jul 2022', 'Estágio de desenvolvimento Web', 'Web Development Intern', 'Associação Estamos Juntos (AEJ)', 'Estágio na área de desenvolvimento Web.', 'Internship in Web development.']
];

function ProjectArtwork({ project, dark, pt }) {
  const [imageFailed, setImageFailed] = useState(false);

  if (project.name === 'SaborGest') {
    return (
      <div className="project-art project-art-saborgest" role="img" aria-label={pt ? 'Diagrama de arquitetura do SaborGest: gestão web, API REST e quiosque Android' : 'SaborGest architecture diagram: web management, REST API and Android kiosk'}>
        <div className="art-overline"><span>SABORGEST / SYSTEM MAP</span><span className="art-overline-label">WEB · API · ANDROID</span></div>
        <div className="art-flow">
          <div className="art-node"><span>01</span><strong>WEB MANAGEMENT</strong><small>PHP · MANAGEMENT PANEL</small></div>
          <div className="art-connector">↕</div>
          <div className="art-node art-node-accent"><span>02</span><strong>REST API</strong><small>PHP · MYSQL</small></div>
          <div className="art-connector">↕</div>
          <div className="art-node"><span>03</span><strong>ANDROID KIOSK</strong><small>KOTLIN · RETROFIT</small></div>
        </div>
        <div className="art-foot"><span>PEOPLE</span><span>ATTENDANCE</span><span>STOCK</span></div>
      </div>
    );
  }

  if (project.name === 'RAW.') {
    return (
      <figure className="project-art project-art-raw-gallery" aria-label={pt ? 'Capturas reais da aplicação RAW: ecrã inicial e três modos de jogo' : 'Real RAW app screenshots: home screen and three play modes'}>
        <img src="/images/raw/home.png" alt={pt ? 'Ecrã inicial da aplicação RAW' : 'RAW app home screen'} loading="lazy" decoding="async" />
        <img src="/images/raw/deepend.png" alt={pt ? 'Modo The Deep End' : 'The Deep End mode'} loading="lazy" decoding="async" />
        <img src="/images/raw/unfiltered.png" alt={pt ? 'Modo Unfiltered' : 'Unfiltered mode'} loading="lazy" decoding="async" />
        <img src="/images/raw/the-lab.png" alt={pt ? 'Modo The Lab' : 'The Lab mode'} loading="lazy" decoding="async" />
        <figcaption>RAW. / REAL APPLICATION SCREENS</figcaption>
      </figure>
    );
  }

  if (project.name === 'RunLattice') {
    return (
      <div className="project-art project-art-runlattice" role="img" aria-label={pt ? 'Fluxo de automação: trigger, condição e ação externa' : 'Automation flow: trigger, condition and external action'}>
        <div className="workflow-art-top"><span>RUNLATTICE / WORKFLOW</span><span>01 — 03</span></div>
        <div className="workflow-art-flow"><div><small>01 / INPUT</small><strong>TRIGGER</strong><span>Manual · Webhook · Cron</span></div><b>→</b><div><small>02 / LOGIC</small><strong>CONDITION</strong><span>True / False branch</span></div><b>→</b><div><small>03 / ACTION</small><strong>INTEGRATION</strong><span>Discord · HTTP · APIs</span></div></div>
        <div className="workflow-art-foot"><span>REDIS + BULLMQ</span><span>ASYNC EXECUTION</span><span>RUN HISTORY</span></div>
      </div>
    );
  }

  if (project.image && !imageFailed) {
    return (
      <figure className={'project-art project-art-image ' + (project.name === 'MRDR.' ? 'project-art-mrdr' : 'project-art-runlattice')}>
        <img
          src={project.image}
          width={1024}
          height={559}
          alt={pt ? project.imageAlt : project.imageAltEn}
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
        />
        {project.name === 'MRDR.' && <figcaption>ALV16 STUDIOS / CASE FILE 002</figcaption>}
      </figure>
    );
  }

  return (
    <div className="project-art project-art-fallback">
      <span>{project.name}</span>
      <small>{pt ? 'Projeto selecionado' : 'Selected project'}</small>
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
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const t = content[language];
  const pt = language === 'pt-PT';
  const cv = pt ? '/cv-leonardo-alves-pt.pdf' : '/cv-leonardo-alves-en.pdf';
  const socialLinks = [
    [BriefcaseBusiness, 'LinkedIn', 'https://www.linkedin.com/in/16alves02/'],
    [Code2, pt ? 'GitHub pessoal' : 'Personal GitHub', 'https://github.com/16alves02'],
    [Code2, pt ? 'GitHub académico' : 'Academic GitHub', 'https://github.com/13alves05'],
    [Camera, 'Instagram', 'https://www.instagram.com/16alves02/']
  ];

  const handleContactSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setFormError('');
    setContactSubmitted(false);
    setIsSubmitting(true);

    const openMailFallback = () => {
      const name = String(formData.get('name') || '');
      const email = String(formData.get('email') || '');
      const subject = String(formData.get('subject') || '');
      const message = String(formData.get('message') || '');
      const mailSubject = encodeURIComponent(`[Portefólio] ${subject}`);
      const mailBody = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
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
        response = await fetch(WEB3FORMS_ENDPOINT, {
          method: 'POST',
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            name,
            email,
            subject: `[Portefólio] ${subject}`,
            message,
            from_name: 'Portefólio 16alves02',
            botcheck: false
          }),
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          signal: controller.signal
        });
      } finally {
        clearTimeout(timeout);
      }
      const result = await response.json().catch(() => null);
      // The API answers success:true for the placeholder key without sending
      // anything, so treat that response as a failure too.
      const placeholderResponse = result && typeof result.message === 'string' && result.message.includes('insert your actual');
      if (!response.ok || placeholderResponse || !(result && (result.success === true || result.success === 'true'))) {
        const serviceMessage = result && (result.message || result.error?.message);
        throw new Error(serviceMessage || 'Message could not be sent.');
      }
      form.reset();
      setContactSubmitted(true);
    } catch (error) {
      openMailFallback();
      setFormError(pt
        ? 'O serviço de envio está temporariamente indisponível. Abrimos a tua aplicação de email com a mensagem pronta a enviar — basta confirmares o envio. Também podes escrever diretamente para 16alves02@gmail.com.'
        : 'The form service is temporarily unavailable. We opened your email app with the message ready to send — just confirm sending it. You can also email 16alves02@gmail.com directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    setLanguage(readPreference('portfolio-language', 'en') === 'pt-PT' ? 'pt-PT' : 'en');
    setDark(readPreference('portfolio-theme', 'dark') !== 'light');
    setPreferencesLoaded(true);
  }, []);

  useEffect(() => {
    if (!preferencesLoaded) return;
    writePreference('portfolio-language', language);
    writePreference('portfolio-theme', dark ? 'dark' : 'light');
  }, [language, dark, preferencesLoaded]);

  useEffect(() => {
    document.documentElement.lang = pt ? 'pt-PT' : 'en';
    document.title = pt ? 'Leonardo Alves | Software Developer em Portugal' : 'Leonardo Alves | Software Developer in Portugal';
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = pt
      ? 'Portefólio de Leonardo Alves, Software Developer em Portugal. Explora projetos de software, aplicações web, backend e desenvolvimento Android.'
      : 'Portfolio of Leonardo Alves, Software Developer in Portugal. Explore software projects, web applications, backend and Android development.';
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = pt ? 'Leonardo Alves, Software Developer' : 'Leonardo Alves, Software Developer';
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.content = pt
      ? 'Projetos de software, desenvolvimento web e aplicações por Leonardo Alves.'
      : 'Software projects, web development and applications by Leonardo Alves.';
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    if (twitterTitle) twitterTitle.content = pt ? 'Leonardo Alves | Software Developer' : 'Leonardo Alves | Software Developer';
    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    if (twitterDescription) twitterDescription.content = pt
      ? 'Projetos pessoais e académicos em desenvolvimento web, backend e aplicações.'
      : 'Personal and academic projects in web development, backend and applications.';
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.content = pt ? 'pt_PT' : 'en_GB';
  }, [pt]);

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = dark ? '#111111' : '#f5f3ed';
  }, [dark]);

  useEffect(() => {
    let frame = 0;

    const updateProgress = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0
          ? Math.min(100, Math.max(0, Math.round((window.scrollY / scrollableHeight) * 100)))
          : 0;
        setScrollProgress(progress);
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

  return (
    <div className={dark ? 'site dark' : 'site'}>
      <div
        className="scroll-progress"
        role="progressbar"
        aria-label={pt ? 'Progresso da página' : 'Page scroll progress'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={scrollProgress}
      >
        <span style={{ transform: `scaleX(${scrollProgress / 100})` }} />
      </div>
      <header className="header">
        <a className="wordmark" href="#top"><span>16alves02<span>.</span></span></a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? (pt ? 'Fechar menu' : 'Close menu') : (pt ? 'Abrir menu' : 'Open menu')} aria-expanded={menuOpen} aria-controls="primary-navigation">{menuOpen ? <X /> : <Menu />}</button>
        <nav id="primary-navigation" className={menuOpen ? 'nav open' : 'nav'} aria-label={pt ? 'Navegação principal' : 'Main navigation'}>
          {t.nav.map((label, i) => <a key={label} href={['#projects', '#about', '#experience', '#contact'][i]} onClick={closeMenu}>{label}</a>)}
        </nav>
        <div className="header-actions">
          <button className="text-button" onClick={() => setLanguage(pt ? 'en' : 'pt-PT')} aria-label={pt ? 'EN, mudar idioma para inglês' : 'PT, switch language to Portuguese'}>{pt ? 'EN' : 'PT'}</button>
          <button className="icon-button" onClick={() => setDark(!dark)} aria-label={dark ? (pt ? 'Ativar tema claro' : 'Enable light theme') : (pt ? 'Ativar tema escuro' : 'Enable dark theme')} aria-pressed={dark}>{dark ? <Sun size={17} /> : <Moon size={17} />}</button>
          <a className="header-contact" href="#contact">{pt ? "Contacto" : "Contact"} <ArrowUpRight size={15}/></a><a className="cv-link" href={cv} download><Download size={15} />{t.cv}</a>
        </div>
      </header>

      <main id="top">
        <section className="hero hero-with-portrait">
          <div className="hero-copy"   >
            <div className="eyebrow hero-reveal hero-reveal-1"><span className="status-dot" />{t.role}</div>
            <h1 className="hero-reveal hero-reveal-2">{t.headline}</h1>
            <p className="hero-intro hero-reveal hero-reveal-3">{t.intro}</p>
            <div className="hero-capabilities hero-reveal hero-reveal-3" aria-label={pt ? "Áreas de desenvolvimento" : "Development areas"}><span>WEB</span><i /><span>BACKEND</span><i /><span>MOBILE</span><i /><span>SYSTEMS</span></div>
            <div className="hero-links hero-reveal hero-reveal-4">
              <a className="primary-link" href="#projects">{t.projects} <ArrowDownRight size={17} /></a>
              <a className="secondary-link" href="#contact"><Mail size={16} /> {pt ? 'Falar comigo' : 'Get in touch'}</a>
            </div>
          </div>
          <figure className="hero-portrait hero-reveal hero-reveal-3"   ><img src="/portrait-960.webp" srcSet="/portrait-480.webp 480w, /portrait-960.webp 960w" sizes="(max-width: 720px) 100vw, 400px" width={1086} height={1448} alt={pt ? 'Retrato de Leonardo Alves' : 'Portrait of Leonardo Alves'} fetchPriority="high" decoding="async" /><figcaption>LEONARDO ALVES <span>·</span> 16ALVES02</figcaption></figure>
          <div className="hero-meta hero-reveal hero-reveal-5"   ><span>AVEIRO, PORTUGAL</span><span>{t.availability}</span></div>
        </section>

        <section className="section projects-section reveal" id="projects"    >
          <div className="section-heading"><div><span className="eyebrow-number">01 / {t.workLabel}</span><h2>{t.projects}</h2></div><p>{t.projectsIntro}</p></div>
          {[
            { key: 'featured', title: pt ? 'Projetos em destaque' : 'Featured projects', description: pt ? 'Os projetos que melhor demonstram a minha experiência e abordagem ao desenvolvimento.' : 'The projects that best demonstrate my experience and approach to software development.' },
            { key: 'other', title: pt ? 'Projetos complementares' : 'Additional projects', description: pt ? 'Trabalho académico individual e de grupo, incluindo um projeto de ilustração.' : 'Individual and team academic work, including a vector illustration project.' }
          ].map(group => (
            <div className={`project-group project-group-${group.key}`} key={group.key}>
              <div className="project-group-heading">
                <h3>{group.title}</h3>
                <p>{group.description}</p>
              </div>
              <div className="project-list">
                {group.key === 'featured' ? (
                  projects.filter(project => project.group === group.key).map((project, projectPosition) => (
                    <article
                      className={'project-card reveal ' + (projectPosition % 2 ? 'project-card-reverse' : '')}
                      key={project.name}
                      
                      
                      
                      
                    >
                      <div className="project-card-topline">
                        <span className="project-card-index">{String(projects.indexOf(project) + 1).padStart(2, '0')}</span>
                        <span>{pt ? project.typePt : project.type}</span>
                        <span>{project.year}</span>
                      </div>
                      <div className="project-card-layout">
                        <div className="project-card-copy">
                          <h3>{project.name}</h3>
                          <p>{pt ? project.description : project.descriptionEn}</p>
                          <div className="tags">{project.stack.map(tag => <span key={tag}>{tag}</span>)}</div>
                          <div className="project-card-status">{pt ? project.status : (project.statusEn || (project.name === 'RAW.' ? 'Public demo · private source' : project.name === 'RunLattice' ? 'Prototype' : 'In development'))}</div>
                          <div className="project-card-actions">
                            {project.caseStudy && <a href={'/projects/' + project.caseStudy + '.html'}>{pt ? 'Estudo de caso' : 'Case study'} <ArrowUpRight size={16} /></a>}
                            {project.href ? <a href={project.href} target="_blank" rel="noreferrer">{t.allProjects} <ArrowUpRight size={16} /></a> : <span className="muted">{t.private}</span>}
                            {project.source && <a href={project.source} target="_blank" rel="noreferrer">{project.sourceLabel || 'GitHub'} <ArrowUpRight size={15} /></a>}
                          </div>
                        </div>
                        <ProjectArtwork project={project} dark={dark} pt={pt} />
                      </div>
                    </article>
                  ))
                ) : (
                  projects.filter(project => project.group === group.key).map(project => (
                    <article className="project-row reveal" key={project.name}    >
                      <span className="project-index">{String(projects.indexOf(project) + 1).padStart(2, '0')}</span>
                      <div className="project-main">
                        {project.image && <img className={'project-preview ' + (project.imageFit === 'contain' ? 'project-preview-contain' : '')} src={project.image} alt={pt ? project.imageAlt : project.imageAltEn} loading="lazy" decoding="async" onError={(event) => { event.currentTarget.hidden = true; }} />}
                        {project.gallery && <div className="project-gallery" aria-label={pt ? 'Mais imagens do projeto' : 'More project screenshots'}>{project.gallery.map((shot) => <img key={shot.src} src={shot.src} alt={pt ? shot.alt : shot.altEn} loading="lazy" decoding="async" onError={(event) => { event.currentTarget.hidden = true; }} />)}</div>}
                        <div className="project-topline"><span>{pt ? project.typePt : project.type}</span><span>{project.year}</span></div>
                        <h3>{project.name}</h3>
                        <p>{pt ? project.description : project.descriptionEn}</p>
                        <div className="tags">{project.stack.map(tag => <span key={tag}>{tag}</span>)}</div>
                      </div>
                      <div className="project-side">
                        <span className="project-status">{pt ? project.status : (project.statusEn || 'In development')}</span>
                        {project.caseStudy && <a href={'/projects/' + project.caseStudy + '.html'}>{pt ? 'Estudo de caso' : 'Case study'} <ArrowUpRight size={16} /></a>}
                        {project.href ? <a href={project.href} target="_blank" rel="noreferrer">{t.allProjects} <ArrowUpRight size={16} /></a> : <span className="muted">{t.private}</span>}
                        {project.source && <a href={project.source} target="_blank" rel="noreferrer">{project.sourceLabel || 'GitHub'} <ArrowUpRight size={15} /></a>}
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          ))}
        </section>

        <section className="section about-section reveal" id="about"    >
          <div className="section-heading"><div><span className="eyebrow-number">02 / {t.profileLabel}</span><h2>{t.about}</h2></div></div>
          <div className="about-grid"><p className="about-lead">{t.aboutText}</p><div className="about-details"><div><span>{t.focusLabel}</span><p>{t.focusValue}</p></div><div><span>{t.locationLabel}</span><p>{t.locationValue}</p></div><div><span>{t.educationLabel}</span><p>{t.educationValue}</p></div></div></div>
        </section>

        <section className="section skills-section reveal" id="skills"    ><div className="section-heading"><div><span className="eyebrow-number">03 / {pt ? 'COMPETÊNCIAS' : 'SKILLS'}</span><h2>{t.skills}</h2></div><p>{t.skillsIntro}</p></div><div className="skills-grid">{skillGroups.map((group, i) => <div className="skill-group" key={group.key}    ><span>{t.skillsGroups[i]}</span><div className="tags">{group.items.map(item => <span key={item}>{item}</span>)}</div></div>)}</div></section>

        <section className="section experience-section reveal" id="experience"    >
          <div className="section-heading"><div><span className="eyebrow-number">04 / {t.backgroundLabel}</span><h2>{t.experience}</h2></div><p>{t.education}<br />{t.educationHeading}<br />{t.educationPlace}</p></div>
          <div className="experience-list">{experience.map(([datePt, dateEn, rolePt, roleEn, company, detailPt, detailEn]) => <div className="experience-row reveal" key={company}    ><span>{pt ? datePt : dateEn}</span><strong>{pt ? rolePt : roleEn}</strong><span>{company}</span><p className="experience-description">{pt ? detailPt : detailEn}</p></div>)}</div>
          <div className="education-note"><span>2020, 2023</span><p>{t.professionalCourse}<br />{t.professionalSchool}</p></div>
        </section>

        <section className="internship-note reveal"    ><div><span className="eyebrow-number">{t.nextStep}</span><p>{t.internshipText}</p></div></section>

        <section className="contact-section reveal" id="contact">
          {contactSubmitted ? (
            <div className="contact-success" role="status" aria-live="polite">
              <div className="contact-success-icon" aria-hidden="true"><CheckCircle2 size={27} strokeWidth={1.6} /></div>
              <h2>{t.thankYou}</h2>
              <p>{t.thankYouText}</p>
              <button type="button" onClick={() => { setContactSubmitted(false); setFormError(''); }}>
                {t.submitAnother} <ArrowUpRight size={17} />
              </button>
            </div>
          ) : (
            <>
              <div className="contact-copy"><span className="eyebrow-number">05 / {t.contactLabel}</span><h2>{t.contact}</h2><p>{t.contactText}</p><a href="mailto:16alves02@gmail.com">16alves02@gmail.com <ArrowUpRight size={16} /></a></div>
              <form className="contact-form" action="https://api.web3forms.com/submit" method="POST" onInvalid={() => setFormError(pt ? "Verifica os campos obrigatórios e o formato do email." : "Please check the required fields and email format.")} onSubmit={handleContactSubmit}>
                <input type="hidden" name="access_key" value={WEB3FORMS_ACCESS_KEY} />
                <input type="hidden" name="from_name" value="Portefólio 16alves02" />
                <input type="text" name="_honey" className="honeypot" tabIndex="-1" aria-hidden="true" autoComplete="off" />
                <label>{t.name}<input name="name" required maxLength="100" autoComplete="name" /></label>
                <label>{t.email}<input type="email" name="email" required maxLength="254" autoComplete="email" /></label>
                <label>{t.subject}<input name="subject" required maxLength="140" /></label>
                <label>{t.message}<textarea name="message" rows="4" required minLength="10" maxLength="4000" /></label>
                {formError && <p className="form-error" role="alert">{formError}</p>}
                <button type="submit" disabled={isSubmitting}>{isSubmitting ? t.sending : t.send} <ArrowUpRight size={17} /></button>
                <small>{t.direct} <a href="mailto:16alves02@gmail.com">16alves02@gmail.com</a></small>
              </form>
            </>
          )}
        </section>
        <section className="section faq-section reveal" id="faq"    >
          <div className="section-heading"><div><span className="eyebrow-number">06 / FAQ</span><h2>{pt ? 'Perguntas para recrutadores' : 'Recruiter questions'}</h2></div><p>{pt ? 'Informação prática sobre o meu perfil, experiência e disponibilidade.' : 'Practical information about my profile, experience and availability.'}</p></div>
          <div className="faq-list">{(pt ? [
            ['Que oportunidade procuras?', 'Um estágio curricular de 680 horas, a partir de fevereiro de 2027, no âmbito do CTeSP em Desenvolvimento de Software. A remuneração é preferencial, mas também considero oportunidades não remuneradas.'],
            ['Como te posicionas profissionalmente?', 'Sou Software Developer generalista. Tenho interesse em desenvolvimento de software, web, backend, APIs, bases de dados e aplicações.'],
            ['Onde estás disponível para trabalhar?', 'Estou baseado em Aveiro. Aceito oportunidades presenciais perto de Oliveira de Azeméis, híbridas ou totalmente remotas, independentemente da localização para trabalho remoto.'],
            ['Que experiência profissional tens em desenvolvimento?', 'Fiz um estágio de backend na ClickBeauty / Alvocromático, de abril a julho de 2023, e um estágio de desenvolvimento Web na Associação Estamos Juntos, em julho de 2022.'],
            ['Que projetos devo analisar primeiro?', 'SaborGest demonstra integração Web, API, base de dados e Android; RunLattice é um protótipo de automação; MRDR. é um jogo original de dedução com versão funcional concluída; RAW. tem demos públicas; HOOP é um frontend académico individual.'],
            ['Os projetos estão concluídos e o código é público?', 'O estado está indicado em cada projeto. SaborGest está em desenvolvimento; RunLattice é um protótipo; MRDR. tem a versão funcional concluída, com distribuição pública pendente; RAW. tem demos públicas e código privado. Os projetos académicos de grupo estão identificados como tal.'],
            ['Que tecnologias utilizas?', 'JavaScript, TypeScript, PHP, Kotlin, Python, C, SQL, React, Next.js, APIs REST, MySQL/MariaDB, PostgreSQL, Redis, Docker e Prisma. A experiência prática varia por tecnologia e projeto.'],
            ['Como posso contactar-te?', 'Pelo formulário desta página, por email em 16alves02@gmail.com ou através do LinkedIn, disponível no rodapé.']
          ] : [
            ['What opportunity are you seeking?', 'A 680-hour curricular internship starting in February 2027 as part of my Software Development CTeSP. Paid opportunities are preferred, but I also consider unpaid internships.'],
            ['How do you position yourself professionally?', 'I am a generalist Software Developer interested in software development, web, backend, APIs, databases and applications.'],
            ['Where are you available to work?', 'I am based in Aveiro. I am open to on-site opportunities near Oliveira de Azeméis, hybrid arrangements or fully remote roles regardless of location.'],
            ['What professional software experience do you have?', 'I completed a backend internship at ClickBeauty / Alvocromático from April to July 2023 and a Web development internship at Associação Estamos Juntos in July 2022.'],
            ['Which projects should I review first?', 'SaborGest demonstrates Web, API, database and Android integration; RunLattice is an automation prototype; MRDR. is an original deduction game with a completed functional version; RAW. has public demos; HOOP is an individual academic frontend project.'],
            ['Are the projects finished and is the source public?', 'Each project status is stated. SaborGest is in development; RunLattice is a prototype; MRDR. has a completed functional version, with public distribution pending; RAW. has public demos and private source code. Academic group projects are identified as such.'],
            ['What can RunLattice currently execute?', 'The prototype runs workflows manually, through signed webhooks or on a schedule. Its implemented external action sends messages to Discord webhooks. The worker supports one trigger and at most one condition. Arbitrary code execution and additional provider actions are not implemented yet.'],
            ['Which technologies have you used?', 'JavaScript, TypeScript, PHP, Kotlin, Python, C, SQL, React, Next.js, REST APIs, MySQL/MariaDB, PostgreSQL, Redis, Docker and Prisma. Practical depth varies by technology and project.'],
            ['How can I contact you?', 'Use the contact form, email 16alves02@gmail.com or connect through LinkedIn, linked in the footer.']
          ]).map(([q,a]) => <details className="faq-item" key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div>
        </section>
      </main>
      <footer className="footer"><a className="wordmark" href="#top"><span>16alves02<span>.</span></span></a><div className="socials">{socialLinks.map(([Icon, label, href]) => <a key={label} href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel={href.startsWith("mailto:") ? undefined : "noreferrer"} aria-label={label} title={label}><Icon size={17} strokeWidth={1.7}/><span>{label}</span></a>)}</div><nav className="legal-links" aria-label={pt ? 'Informação legal' : 'Legal information'}><a href="/faq.html">FAQ</a><a href="/privacy.html">{t.privacyLabel}</a><a href="/terms.html">{t.termsLabel}</a></nav><span>© {new Date().getFullYear()} Leonardo Alves · {t.footer}</span></footer>
    </div>
  );
}
