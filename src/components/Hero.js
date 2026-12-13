import { siteContent } from '../data/content-data.js';

export function createHero() {
  const heroContent = siteContent.hero || {};
  const kicker = heroContent.kicker || 'Open BIM Learning Hub · AEC Curriculum & 3D Lab';
  const title = heroContent.title || 'Learn BIM by dissecting\na real federated building.';
  const lead =
    heroContent.lead ||
    'A structured digital engineering learning hub for architects, structural engineers, MEPF specialists, and BIM coordinators. Master clash resolution, ISO 19650 workflows, Scan-to-BIM tolerances, and GIS digital twins through interactive 3D labs and role-based modules.';
  const primaryCta = heroContent.primaryCta || { text: 'Explore Learning Modules', href: '#blog' };
  const secondaryCta = heroContent.secondaryCta || { text: 'Launch 3D Building Lab →', href: '#model' };
  const highlights = heroContent.highlights || [
    { label: '4 Role Tracks', detail: 'Arch · Structural · MEPF · Coordinator' },
    { label: '3 Skill Tiers', detail: 'Beginner to Advanced Paths' },
    { label: 'Live 3D & GIS', detail: 'Interactive IFC & Terrain Labs' },
  ];

  const hero = document.createElement('section');
  hero.className = 'hero hero-cinematic';
  hero.id = 'top';

  hero.innerHTML = `
    <!-- Self-Drawing Architectural Building Sketch SVG -->
    <svg class="arch-sketch-svg hero-live-sketch" viewBox="0 0 820 560" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g stroke="#111111" stroke-opacity="0.14" stroke-width="1.2">
        <line class="arch-draw-line" x1="40" y1="490" x2="780" y2="490" stroke-width="1.8" />
        <rect class="arch-draw-line" x="150" y="160" width="360" height="330" />
        <rect class="arch-draw-line" x="320" y="75" width="380" height="415" />
        <line class="arch-draw-line" x1="150" y1="240" x2="700" y2="240" />
        <line class="arch-draw-line" x1="150" y1="320" x2="700" y2="320" />
        <line class="arch-draw-line" x1="150" y1="400" x2="700" y2="400" />
        <line class="arch-draw-line" x1="320" y1="160" x2="700" y2="160" />
        <line class="arch-draw-line" x1="235" y1="40" x2="235" y2="525" stroke-dasharray="5 5" />
        <line class="arch-draw-line" x1="415" y1="40" x2="415" y2="525" stroke-dasharray="5 5" />
        <line class="arch-draw-line" x1="595" y1="40" x2="595" y2="525" stroke-dasharray="5 5" />
        <line class="arch-draw-line" x1="150" y1="160" x2="320" y2="75" stroke="#E05319" stroke-opacity="0.38" stroke-width="1.5" />
        <line class="arch-draw-line" x1="510" y1="160" x2="700" y2="75" stroke="#E05319" stroke-opacity="0.38" stroke-width="1.5" />
      </g>
    </svg>

    <div class="container" style="position: relative; z-index: 2;">
      <div class="hero-editorial-grid">
        <div class="hero-stagger-1">
          <div class="section-kicker">
            <span style="display: inline-block; width: 10px; height: 10px; background: #E05319;"></span>
            <span>${kicker}</span>
          </div>
          <h1 class="hero-title">${title.replace('\n', '<br />')}</h1>
        </div>

        <div class="hero-stagger-2">
          <p class="hero-lead">${lead}</p>
          <div class="hero-actions" style="margin-top: 26px;">
            <a href="${primaryCta.href}" class="btn btn-primary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
              </svg>
              <span>${primaryCta.text}</span>
            </a>
            <a href="${secondaryCta.href}" class="btn btn-outline">
              <span>${secondaryCta.text}</span>
            </a>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-top: 24px; padding-top: 18px; border-top: 1px solid rgba(17, 17, 17, 0.14);">
            ${highlights
              .map(
                (item) => `
                <div>
                  <div style="font-family: var(--font-mono); font-size: 12px; font-weight: 700; color: #111111;">${item.label}</div>
                  <div style="font-size: 12px; color: var(--text-black-muted, #574F47); margin-top: 2px;">${item.detail}</div>
                </div>
              `
              )
              .join('')}
          </div>
        </div>
      </div>

      <!-- Wide-Screen Cinema Camera 3D Architectural & MEPF Walkthrough Frame -->
      <div class="cinematic-frame-wrapper hero-stagger-3">
        <div class="hero-walkthrough-host" id="hero-walkthrough-container" style="position: absolute; inset: 0;"></div>
        <div class="cinema-viewfinder-overlay" aria-hidden="true">
          <span class="vf-corner vf-tl"></span>
          <span class="vf-corner vf-tr"></span>
          <span class="vf-corner vf-bl"></span>
          <span class="vf-corner vf-br"></span>
          <div class="vf-top-meta">
            <span><span class="vf-rec-dot"></span>LEARNING LAB 01 // FEDERATED MEPF &amp; STRUCTURAL PLENUM</span>
            <span>ISO 19650 · IFC 4.3 · LOD 400</span>
          </div>
          <div class="vf-bottom-meta">
            <span>DISCIPLINES: ARCH · STR · HVAC · FIRE · ELEC</span>
            <span>SCROLL TO INTERACTIVE 3D EXPLORER &darr;</span>
          </div>
        </div>
      </div>
    </div>
  `;

  return hero;
}