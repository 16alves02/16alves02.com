from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle, KeepTogether

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
PUBLIC.mkdir(parents=True, exist_ok=True)

INK = colors.HexColor("#02020E")
MUTED = colors.HexColor("#55554F")
ACCENT = colors.HexColor("#EC5E27")
LINE = colors.HexColor("#DDDDD2")
PALE = colors.HexColor("#F6F3EA")

def styles():
    return {
        "name": ParagraphStyle("name", fontName="Helvetica-Bold", fontSize=23, leading=25, textColor=INK, spaceAfter=1),
        "role": ParagraphStyle("role", fontName="Helvetica-Bold", fontSize=9, leading=11, textColor=ACCENT, spaceAfter=4),
        "contact": ParagraphStyle("contact", fontName="Helvetica", fontSize=7.7, leading=9.5, textColor=MUTED),
        "section": ParagraphStyle("section", fontName="Helvetica-Bold", fontSize=9.4, leading=11.2, textColor=INK, spaceBefore=5, spaceAfter=2),
        "body": ParagraphStyle("body", fontName="Helvetica", fontSize=8.1, leading=10.0, textColor=INK, spaceAfter=1.2),
        "small": ParagraphStyle("small", fontName="Helvetica", fontSize=7.5, leading=9.1, textColor=MUTED, spaceAfter=1),
        "project": ParagraphStyle("project", fontName="Helvetica", fontSize=7.7, leading=9.3, textColor=INK, spaceAfter=1.4),
    }

def p(text, s, style="body"):
    return Paragraph(text, s[style])

def section(title, s):
    return [p(escape(title.upper()), s, "section"), HRFlowable(width="100%", thickness=.45, color=LINE, spaceBefore=0, spaceAfter=2)]

def build(path, english=False):
    s = styles()
    if english:
        role = "SOFTWARE DEVELOPMENT STUDENT | WEB, MOBILE & BACKEND"
        summary = ("Software Development student at Escola Superior Aveiro Norte, University of Aveiro, with hands-on experience from academic and personal projects. "
                   "Project work includes web applications, backend development, REST APIs, relational databases and Android. "
                   "Interested in joining a development team, contributing to real products and improving through code reviews and feedback.")
        availability = "<b>CURRICULAR INTERNSHIP</b> · 680 hours · February 2027 · On-site within 25 km of Oliveira de Azeméis · Other locations subject to feasible arrangements · Hybrid/remote only in duly justified exceptional cases agreed under UA rules · Paid preferred."
        labels = ["Profile", "Technical skills", "Selected projects", "Software experience", "Education & languages", "Additional experience"]
        skills = [
            ("Languages", "JavaScript, TypeScript, PHP, Kotlin, Python, C, SQL"),
            ("Web & applications", "HTML5, CSS3, React, Next.js, Vite, Android"),
            ("Backend & data", "REST APIs, Ktor, Exposed, MySQL/MariaDB, PostgreSQL, Redis, Prisma"),
            ("Tools & practices", "Git, GitHub, Docker Compose (local development), automated testing"),
        ]
        projects = [
            ("SaborGest", "Academic project · in development · PHP, Kotlin, MySQL/MariaDB, REST API",
             "Developing a web and Android management system for small food businesses, covering staff schedules, attendance and stock operations."),
            ("RunLattice", "Personal project · prototype · Next.js, TypeScript, PostgreSQL, Redis",
             "Designing a workflow automation platform with a visual editor and an accessible no-code direction alongside developer-focused capabilities."),
            ("MRDR.", "Original game · public web preview · React, TypeScript, Vite, Capacitor",
             "Original criminal deduction game with a public web preview; signed Android distribution and iOS validation remain pending."),
            ("HOOP", "Academic project · React, TypeScript, Vite",
             "Basketball e-commerce frontend featuring product browsing, search, filters, favourites, cart and a simulated checkout."),
            ("RAW.", "ALV16 STUDIOS · public demos · React, JavaScript, PWA",
             "Interactive conversation and party-game app with multiple play modes, 27 decks and six languages. Source code is private."),
            ("Basket Hub", "Academic group project · Kotlin, Ktor, Thymeleaf, Exposed, H2",
             "Group-built basketball management application covering teams, players, games, events, registrations and standings. Not production-ready."),
            ("Nova Imagem by Maura Pereira", "Published client website · Netlify",
             "Published salon website with services, gallery, opening hours and direct contact. Online booking is not implemented; CMS setup remains pending."),
        ]
        jobs = [
            ("Backend Development Intern", "ClickBeauty / Alvocromático", "Apr–Jul 2023", "Worked on backend features using PHP and MySQL, supported internal web systems and maintained existing code."),
            ("Web Development Intern", "Associação Estamos Juntos (AEJ)", "Jul 2022", "Built website features with HTML, CSS, JavaScript and PHP, including database integration."),
        ]
        education = "CTeSP in Software Development · Escola Superior Aveiro Norte, University of Aveiro · 2025–2027 (in progress)"
        prior = "Vocational Course in IT Systems Management and Programming · Escola Secundária Dr. Serafim Leite · 2020–2023"
        languages = "Portuguese: native · English: intermediate · Spanish: basic"
        extra = "CNC Machine Operator · Schmidt Light Metal Group · Feb 2025–May 2026 (precision, quality control and process discipline)  |  Store Operator · MC · May–Aug 2024"
        internship = "February 2027 internship"
        filename = "cv-leonardo-alves-en.pdf"
    else:
        role = "ESTUDANTE DE DESENVOLVIMENTO DE SOFTWARE | PROJETOS WEB, MOBILE E BACKEND"
        summary = ("Estudante do CTeSP em Desenvolvimento de Software na Escola Superior Aveiro Norte, Universidade de Aveiro, com experiência prática em projetos académicos e pessoais. "
                   "Os projetos incluem aplicações Web, desenvolvimento backend, APIs REST, bases de dados relacionais e Android. "
                   "Procuro integrar uma equipa de desenvolvimento, contribuir para produtos reais e evoluir através de colaboração e feedback.")
        availability = "<b>ESTÁGIO CURRICULAR</b> · 680 horas · fevereiro de 2027 · Presencial até 25 km de Oliveira de Azeméis · Outras localizações mediante condições viáveis · Híbrido/remoto apenas em situações excecionais fundamentadas e acordadas, nos termos da UA · Remuneração preferencial."
        labels = ["Perfil", "Competências técnicas", "Projetos selecionados", "Experiência em desenvolvimento", "Formação e idiomas", "Experiência adicional"]
        skills = [
            ("Linguagens", "JavaScript, TypeScript, PHP, Kotlin, Python, C, SQL"),
            ("Web e aplicações", "HTML5, CSS3, React, Next.js, Vite, Android"),
            ("Backend e dados", "APIs REST, Ktor, Exposed, MySQL/MariaDB, PostgreSQL, Redis, Prisma"),
            ("Ferramentas e práticas", "Git, GitHub, Docker Compose (desenvolvimento local), testes automatizados"),
        ]
        projects = [
            ("SaborGest", "Projeto académico · em desenvolvimento · PHP, Kotlin, MySQL/MariaDB, API REST",
             "Desenvolvimento de um sistema Web e Android para pequenos negócios de restauração, com gestão de colaboradores, horários, assiduidade e movimentos de stock."),
            ("RunLattice", "Projeto pessoal · protótipo · Next.js, TypeScript, PostgreSQL, Redis",
             "Conceção de uma plataforma de automação de workflows com editor visual, orientada tanto a utilizadores sem código como a utilizadores técnicos."),
            ("MRDR.", "Jogo original · preview Web público · React, TypeScript, Vite, Capacitor",
             "Jogo original de dedução criminal com preview Web público; a distribuição Android assinada e a validação iOS continuam pendentes."),
            ("HOOP", "Projeto académico · React, TypeScript, Vite",
             "Frontend de comércio eletrónico de basquetebol, com catálogo, pesquisa, filtros, favoritos, carrinho e finalização de compra simulada."),
            ("RAW.", "ALV16 STUDIOS · demonstrações públicas · React, JavaScript, PWA",
             "Aplicação interativa de conversação e jogos sociais, com vários modos, 27 baralhos e seis idiomas. Código-fonte privado."),
            ("Basket Hub", "Projeto académico de grupo · Kotlin, Ktor, Thymeleaf, Exposed, H2",
             "Aplicação de gestão de basquetebol desenvolvida em grupo, com equipas, jogadores, jogos, eventos, inscrições e classificações. Não preparada para produção."),
            ("Nova Imagem by Maura Pereira", "Website para cliente · publicado no Netlify",
             "Website publicado para um salão, com serviços, galeria, horário e contacto direto. Não inclui marcações online; a configuração do CMS continua pendente."),
        ]
        jobs = [
            ("Estagiário de Desenvolvimento Backend", "ClickBeauty / Alvocromático", "abr.–jul. 2023", "Desenvolvimento de funcionalidades backend com PHP e MySQL, apoio a sistemas Web internos e manutenção de código."),
            ("Estagiário de Desenvolvimento Web", "Associação Estamos Juntos (AEJ)", "jul. 2022", "Desenvolvimento de páginas Web com HTML, CSS, JavaScript e PHP, incluindo integração de bases de dados."),
        ]
        education = "CTeSP em Desenvolvimento de Software · Escola Superior Aveiro Norte, Universidade de Aveiro · 2025–2027 (em curso)"
        prior = "Curso Profissional de Técnico de Gestão e Programação de Sistemas Informáticos · Escola Secundária Dr. Serafim Leite · 2020–2023"
        languages = "Português: nativo · Inglês: intermédio · Espanhol: básico"
        extra = "Operador de Máquina CNC · Schmidt Light Metal Group · fev. 2025–mai. 2026 (precisão, controlo de qualidade e disciplina de processos)  |  Operador de Loja · MC · mai.–ago. 2024"
        internship = "Estágio curricular 2027"
        filename = "cv-leonardo-alves-pt.pdf"

    doc = SimpleDocTemplate(str(PUBLIC / filename), pagesize=A4, rightMargin=13*mm, leftMargin=13*mm,
                            topMargin=11*mm, bottomMargin=10*mm,
                            title="Leonardo Alves - CV", author="Leonardo Alves")
    story = [
        p("LEONARDO ALVES", s, "name"),
        p(escape(role), s, "role"),
        p('<link href="mailto:16alves02@gmail.com" color="#55554F">16alves02@gmail.com</link>  ·  +351 913 958 525  ·  Oliveira de Azeméis, Portugal<br/>'
          '<link href="https://16alves02.pages.dev/" color="#EC5E27">16alves02.com</link>  ·  '
          '<link href="https://github.com/16alves02" color="#EC5E27">GitHub pessoal</link>  ·  '
          '<link href="https://github.com/13alves05" color="#EC5E27">GitHub académico</link>  ·  '
          '<link href="https://www.linkedin.com/in/16alves02/" color="#EC5E27">LinkedIn</link>', s, "contact"),
        Spacer(1, 4),
    ]
    callout = Table([[p(availability, s, "body")]], colWidths=[184*mm])
    callout.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), PALE), ("BOX", (0,0), (-1,-1), .45, LINE),
        ("LINEBEFORE", (0,0), (0,0), 2.5, ACCENT),
        ("LEFTPADDING", (0,0), (-1,-1), 7), ("RIGHTPADDING", (0,0), (-1,-1), 7),
        ("TOPPADDING", (0,0), (-1,-1), 5), ("BOTTOMPADDING", (0,0), (-1,-1), 5),
    ]))
    story += [callout]
    story += section(labels[0], s)
    story.append(p(escape(summary), s))
    story += section(labels[1], s)
    for k,v in skills:
        story.append(p(f"<b>{escape(k)}:</b> {escape(v)}", s))
    story += section(labels[2], s)
    for name, meta, desc in projects:
        story.append(KeepTogether([
            p(f"<b>{escape(name)}</b> <font color='#EC5E27'>|</font> <font color='#55554F'>{escape(meta)}</font>", s, "project"),
            p(escape(desc), s, "project")
        ]))
    story += section(labels[3], s)
    for role_name, company, date, desc in jobs:
        story.append(KeepTogether([
            p(f"<b>{escape(role_name)}</b> <font color='#EC5E27'>|</font> {escape(company)} <font color='#55554F'>· {escape(date)}</font>", s, "body"),
            p(escape(desc), s, "small")
        ]))
    story += section(labels[4], s)
    story.append(p(f"<b>{escape(education)}</b>", s, "body"))
    story.append(p(escape(prior), s, "small"))
    story.append(p(escape(languages), s, "small"))
    story += section(labels[5], s)
    story.append(p(escape(extra), s, "small"))

    def footer(canvas, document):
        canvas.saveState()
        w,h=A4
        canvas.setStrokeColor(ACCENT); canvas.setLineWidth(2)
        canvas.line(13*mm,h-6*mm,w-13*mm,h-6*mm)
        canvas.setFont("Helvetica",6.2); canvas.setFillColor(MUTED)
        canvas.drawString(13*mm,6*mm,"LEONARDO ALVES")
        canvas.drawRightString(w-13*mm,6*mm,internship.upper())
        canvas.restoreState()
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    print(f"Generated {filename}")

if __name__ == "__main__":
    build(PUBLIC / "cv-leonardo-alves-pt.pdf", english=False)
    build(PUBLIC / "cv-leonardo-alves-en.pdf", english=True)
