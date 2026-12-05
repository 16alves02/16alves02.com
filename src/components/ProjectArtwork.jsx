import { useState } from 'react';

// Renders the visual for a project card. Most projects use a real screenshot
// or logo (the generic image branch below); SaborGest and RAW. get a bespoke
// hand-drawn diagram instead, since neither has a representative screenshot.
// Extracted from App.jsx.
export default function ProjectArtwork({ project, dark, pt }) {
  const [imageFailed, setImageFailed] = useState(false);

  if (project.name === 'SaborGest') {
    return (
      <div className="project-art project-art-saborgest" role="img" aria-label={pt ? 'Diagrama de arquitetura do SaborGest: gestão web, API REST e quiosque Android' : 'SaborGest architecture diagram: web management, REST API and Android kiosk'}>
        <div className="art-overline"><span>SABORGEST / SYSTEM MAP</span><img className="saborgest-art-logo" src="https://raw.githubusercontent.com/16alves02/SaborGest/main/web/assets/saborgest-logo.svg" alt="" width="112" height="12" loading="lazy" decoding="async" /></div>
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
      <div className="project-art project-art-raw" role="img" aria-label={pt ? 'Os três modos de jogo do RAW: The Deep End, Unfiltered e The Lab' : 'The three RAW game modes: The Deep End, Unfiltered and The Lab'}>
        <div className="raw-art-head"><span>ALV16 STUDIOS / 001</span><span>PLAY MODES</span></div>
        <div className="raw-art-title">RAW<span>.</span></div>
        <div className="raw-mode-list">
          <div><b>01</b><span>THE DEEP END</span></div>
          <div><b>02</b><span>UNFILTERED</span></div>
          <div><b>03</b><span>THE LAB</span></div>
        </div>
        <div className="raw-art-foot"><span>6 LANGUAGES</span><span>PWA EXPERIENCE</span></div>
      </div>
    );
  }

  if (project.image && !imageFailed) {
    return (
      <figure className={'project-art project-art-image ' + (project.name === 'MRDR.' ? 'project-art-mrdr' : 'project-art-runlattice')}>
        <img
          src={project.name === 'RunLattice' && !dark ? '/runlattice-logo-light.svg' : project.image}
          width={1024}
          height={559}
          alt={pt ? project.imageAlt : project.imageAltEn}
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
        />
        {project.name === 'RunLattice' && (
          <div className="runlattice-art-flow" aria-label={pt ? 'Modelo de execução do protótipo' : 'Prototype execution model'}>
            <span>TRIGGER</span><i>→</i><span>CONDITION</span><i>→</i><span>DISCORD</span>
          </div>
        )}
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
