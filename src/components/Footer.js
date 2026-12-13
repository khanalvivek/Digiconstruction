export function createFooter() {
  const isGeography = window.location.pathname.includes('geography');
  const prefix = isGeography ? './index.html' : '';

  const footer = document.createElement('footer');
  footer.className = 'site-footer on-dark';

  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col-brand">
          <a href="${prefix}#top" aria-label="Digiconstruction home">
            <img src="./logo-light.png" alt="Digiconstruction" style="height: 76px; width: auto;" />
          </a>
          <p class="footer-lead">
            An open BIM &amp; digital engineering learning hub for architecture, engineering, and construction professionals. Contact: <a href="mailto:info.digiconstruction@gmail.com" style="color: var(--brand-blue-light);">info.digiconstruction@gmail.com</a>
          </p>
        </div>

        <div class="footer-links-group">
          <div class="footer-links-col">
            <div class="footer-links-title">Learning Hub</div>
            <a href="${prefix}#blog" class="footer-link">Role-Based Curriculum</a>
            <a href="${prefix}#why" class="footer-link">Why BIM Matters</a>
            <a href="${prefix}#dimensions" class="footer-link">What a Model Carries (3D–7D)</a>
            <a href="${prefix}#standards" class="footer-link">Open Standards (ISO 19650)</a>
            <a href="${prefix}#myths" class="footer-link">Common Engineering Myths</a>
          </div>

          <div class="footer-links-col">
            <div class="footer-links-title">Disciplines</div>
            <a href="${prefix}#disciplines" class="footer-link">Architectural Modeling</a>
            <a href="${prefix}#disciplines" class="footer-link">Structural Framing</a>
            <a href="${prefix}#disciplines" class="footer-link">Building Services (MEPF)</a>
            <a href="${prefix}#disciplines" class="footer-link">Civil &amp; Infrastructure</a>
          </div>

          <div class="footer-links-col">
            <div class="footer-links-title">Interactive Labs &amp; GIS</div>
            <a href="${prefix}#model" class="footer-link">3D Building Explorer</a>
            <a href="${prefix}#model" class="footer-link">Clash Detection Matrix</a>
            <a href="./geography.html" class="footer-link">GIS &amp; Geography Twin</a>
            <a href="${prefix}#scan" class="footer-link">Scan-to-BIM Capture</a>
            <a href="${prefix}#contact" class="footer-link">Advisory &amp; Contact</a>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <div>&copy; ${new Date().getFullYear()} Digiconstruction Digital Engineering Learning Hub. All Rights Reserved.</div>
        <div style="font-family: var(--font-mono); font-size: 12px; color: var(--text-dark-muted)">
          info.digiconstruction@gmail.com &middot; OpenBIM, GIS, WebGL &amp; Three.js
        </div>
      </div>
    </div>
  `;

  return footer;
}