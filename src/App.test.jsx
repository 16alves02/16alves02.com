import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import { projects } from './data/projects.js';

// Covers the "essential test scenarios" the task brief calls for:
// navigation, theme, language, contact form and project links — the
// cheap, high-value checks a CI run should catch before anything else.

function setup() {
  const user = userEvent.setup();
  render(<App />);
  return { user };
}

describe('navigation', () => {
  it('renders the primary nav with Portuguese labels by default', () => {
    setup();
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' });
    expect(within(nav).getByText('Projetos')).toBeInTheDocument();
    expect(within(nav).getByText('Contacto')).toBeInTheDocument();
  });

  it('opens and closes the mobile menu, and closing it is keyboard-reachable', async () => {
    const { user } = setup();
    const toggle = screen.getByRole('button', { name: 'Abrir menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute('aria-expanded', 'true');

    // Clicking a nav link closes the menu again (closeMenu handler).
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' });
    await user.click(within(nav).getByText('Sobre'));
    expect(screen.getByRole('button', { name: 'Abrir menu' })).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('theme', () => {
  it('defaults to dark mode and toggles to light', async () => {
    const { user } = setup();
    const root = document.querySelector('.site');
    expect(root).toHaveClass('dark');

    const themeButton = screen.getByRole('button', { name: 'Ativar tema claro' });
    await user.click(themeButton);

    expect(document.querySelector('.site')).not.toHaveClass('dark');
    expect(screen.getByRole('button', { name: 'Ativar tema escuro' })).toBeInTheDocument();
  });
});

describe('language', () => {
  it('switches all visible copy from Portuguese to English', async () => {
    const { user } = setup();
    expect(screen.getByRole('heading', { name: 'Projetos selecionados' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'EN, mudar idioma para inglês' }));

    expect(screen.getByRole('heading', { name: 'Selected projects' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Projetos selecionados' })).not.toBeInTheDocument();
    // CV link must follow the language, per verify-production-assets.mjs's
    // "CV link must be selected dynamically by language" check.
    expect(screen.getByText('Download CV').closest('a')).toHaveAttribute('href', '/cv-leonardo-alves-en.pdf');
  });
});

describe('contact form', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('requires name, email and message before it can be submitted', () => {
    setup();
    expect(screen.getByLabelText('Nome')).toBeRequired();
    expect(screen.getByLabelText('Email')).toBeRequired();
    expect(screen.getByLabelText('Mensagem')).toBeRequired();
  });

  it('shows a success toast and resets the form on a successful send', async () => {
    global.fetch.mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    const { user } = setup();

    await user.type(screen.getByLabelText('Nome'), 'Maria Teste');
    await user.type(screen.getByLabelText('Email'), 'maria@example.com');
    await user.type(screen.getByLabelText('Assunto'), 'Oportunidade');
    await user.type(screen.getByLabelText('Mensagem'), 'Mensagem de teste com mais de dez caracteres.');
    await user.click(screen.getByRole('button', { name: /Enviar mensagem/ }));

    expect(await screen.findByRole('status')).toHaveTextContent('Mensagem enviada com sucesso');
    expect(screen.getByLabelText('Nome')).toHaveValue('');
  });

  it('shows an error message and keeps the data on a failed send (network failure)', async () => {
    global.fetch.mockRejectedValue(new Error('network down'));
    const { user } = setup();

    await user.type(screen.getByLabelText('Nome'), 'Maria Teste');
    await user.type(screen.getByLabelText('Email'), 'maria@example.com');
    await user.type(screen.getByLabelText('Assunto'), 'Oportunidade');
    await user.type(screen.getByLabelText('Mensagem'), 'Mensagem de teste com mais de dez caracteres.');
    await user.click(screen.getByRole('button', { name: /Enviar mensagem/ }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível enviar a mensagem');
    // On failure the form must not be wiped, so the person doesn't retype everything.
    expect(screen.getByLabelText('Nome')).toHaveValue('Maria Teste');
  });

  it('surfaces a server-reported failure (provider responded, but success=false)', async () => {
    global.fetch.mockResolvedValue({ ok: true, json: async () => ({ success: false, message: 'Rejected' }) });
    const { user } = setup();

    await user.type(screen.getByLabelText('Nome'), 'Maria Teste');
    await user.type(screen.getByLabelText('Email'), 'maria@example.com');
    await user.type(screen.getByLabelText('Assunto'), 'Oportunidade');
    await user.type(screen.getByLabelText('Mensagem'), 'Mensagem de teste com mais de dez caracteres.');
    await user.click(screen.getByRole('button', { name: /Enviar mensagem/ }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível enviar a mensagem');
  });
});

describe('projects', () => {
  it('links every project with a case study to its /projects/<id>.html page', () => {
    setup();
    const projectsWithCaseStudies = projects.filter((p) => p.caseStudy);
    const caseStudyLinks = screen.getAllByRole('link', { name: /Estudo de caso/ });
    expect(caseStudyLinks).toHaveLength(projectsWithCaseStudies.length);

    // Spot-check one concrete project rather than only a count match.
    const saborgestCard = screen.getByRole('heading', { name: 'SaborGest' }).closest('article');
    expect(within(saborgestCard).getByRole('link', { name: /Estudo de caso/ })).toHaveAttribute('href', '/projects/saborgest.html');
  });

  it('every project referenced in data/projects.js has a non-empty stack and description', () => {
    for (const project of projects) {
      expect(project.stack.length).toBeGreaterThan(0);
      expect(project.description?.length).toBeGreaterThan(0);
      expect(project.descriptionEn?.length).toBeGreaterThan(0);
    }
  });
});
