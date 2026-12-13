export function createHeader() {
  const isGeography = window.location.pathname.includes('geography');
  const prefix = isGeography ? './index.html' : '';

  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `
    <div class="container header-inner">
      <a href="${prefix}#top" class="site-logo" aria-label="Digiconstruction home">
        <img src="./logo-dark.png" alt="Digiconstruction" style="height: 68px; width: auto;" />
      </a>
      <nav class="nav-menu" aria-label="Main Navigation">
        <a href="${prefix}#model" class="nav-link">3D Lab</a>
        <a
          href="./geography.html"
          class="nav-link${isGeography ? ' active' : ''}"
          ${isGeography ? 'aria-current="page"' : ''}
        >GIS &amp; Geography</a>
        <a href="${prefix}#blog" class="nav-link">Learning Hub</a>
        <a href="${prefix}#standards" class="nav-link">Standards</a>
        <a href="${prefix}#contact" class="nav-link">Contact</a>
        <a href="${prefix}#join" class="btn btn-primary" style="min-height: 40px; padding: 0 20px; font-size: 14px;">Start Learning</a>
      </nav>
      <button type="button" class="mobile-toggle" aria-label="Toggle navigation menu" aria-expanded="false" id="mobile-nav-toggle" style="color: #111111;">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </button>
    </div>
    <div class="mobile-menu-drawer" id="mobile-drawer" style="display: none; padding: 18px 28px 24px; background: #F4EFE6; border-top: 1px solid rgba(17, 17, 17, 0.14);">
      <div style="display: flex; flex-direction: column; gap: 16px; font-size: 16px; font-weight: 600;">
        <a href="${prefix}#model" class="mobile-nav-link" style="color: #111111;">3D Lab</a>
        <a
          href="./geography.html"
          class="mobile-nav-link"
          style="color: ${isGeography ? 'var(--brand-orange, #E05319)' : '#111111'};"
          ${isGeography ? 'aria-current="page"' : ''}
        >GIS &amp; Geography</a>
        <a href="${prefix}#blog" class="mobile-nav-link" style="color: #111111;">Learning Hub</a>
        <a href="${prefix}#standards" class="mobile-nav-link" style="color: #111111;">Standards</a>
        <a href="${prefix}#contact" class="mobile-nav-link" style="color: #111111;">Contact</a>
        <a href="${prefix}#join" class="btn btn-primary" style="margin-top: 6px;">Start Learning</a>
      </div>
    </div>
  `;

  const toggle = header.querySelector('#mobile-nav-toggle');
  const drawer = header.querySelector('#mobile-drawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const isVisible = drawer.style.display !== 'none';
      drawer.style.display = isVisible ? 'none' : 'block';
      toggle.setAttribute('aria-expanded', String(!isVisible));
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.style.display = 'none';
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  return header;
}