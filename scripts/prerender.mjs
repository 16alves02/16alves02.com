import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const server = await createServer({
  configFile: resolve(root, 'vite.config.js'),
  root,
  server: { middlewareMode: true },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
});

try {
  const { default: App } = await server.ssrLoadModule('/src/App.jsx');
  const markup = renderToString(createElement(App));
  const outputPath = resolve(root, 'dist/index.html');
  const document = await readFile(outputPath, 'utf8');
  const rootElement = '<div id="root"></div>';

  if (!document.includes(rootElement)) {
    throw new Error('Could not find the empty React root in dist/index.html');
  }

  let output = document.replace(rootElement, '<div id="root">' + markup + '</div>');
  const stylesheetLink = output.match(/<link\b(?=[^>]*\brel="stylesheet")(?=[^>]*\bhref="([^"]+)")[^>]*>/);

  if (stylesheetLink) {
    const stylesheetPath = resolve(root, 'dist', stylesheetLink[1].replace(/^\/+/, ''));
    const stylesheet = await readFile(stylesheetPath, 'utf8');
    output = output.replace(stylesheetLink[0], '<style>' + stylesheet + '</style>');
  }

  await writeFile(outputPath, output, 'utf8');

  // Case-study pages share one small stylesheet (about 8 KB). Inlining it at
  // build time removes a render-blocking request from every case page; the
  // source pages keep the <link> so the CSS stays editable in one place.
  const caseStylesheet = await readFile(resolve(root, 'dist/projects/case-study.css'), 'utf8');
  const caseLink = '<link rel="stylesheet" href="/projects/case-study.css">';
  for (const name of ['hoop', 'saborgest', 'runlattice', 'mrdr', 'raw', 'basket-hub']) {
    const casePath = resolve(root, 'dist/projects', name + '.html');
    const caseDocument = await readFile(casePath, 'utf8');
    if (!caseDocument.includes(caseLink)) {
      throw new Error('Could not find the case-study stylesheet link in ' + name + '.html');
    }
    await writeFile(casePath, caseDocument.replace(caseLink, '<style>' + caseStylesheet + '</style>'), 'utf8');
  }
} finally {
  await server.close();
}
