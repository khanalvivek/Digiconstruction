import { BLOG_CATEGORIES, BLOG_POSTS } from '../data/blog-data.js';

export function createBlogSection() {
  const section = document.createElement('section');
  section.className = 'section blog-section';
  section.id = 'blog';

  let activeCategory = 'All';

  section.innerHTML = `
    <div class="container">
      <div class="blog-header">
        <div class="blog-header-copy">
          <div class="section-kicker">
            <span>Engineering Journal &amp; Field Notes</span>
          </div>
          <h2 class="section-title">BIM Workflows, Coordination &amp; Digital Twins</h2>
          <p class="section-lead">
            Practical notes on multidisciplinary clash resolution, Scan-to-BIM tolerances, ISO 19650 standards, and geospatial integration.
          </p>
        </div>

        <div class="blog-filters" role="tablist" aria-label="Filter articles by category">
          ${BLOG_CATEGORIES.map(
            (cat) => `
              <button
                type="button"
                class="blog-filter-btn ${cat === 'All' ? 'active' : ''}"
                data-category="${cat}"
                role="tab"
                aria-selected="${cat === 'All'}"
              >
                ${cat}
              </button>
            `
          ).join('')}
        </div>
      </div>

      <div class="blog-featured-slot" id="blog-featured-slot"></div>
      <div class="blog-grid" id="blog-grid"></div>
    </div>
  `;

  const modal = createArticleModal();
  document.body.appendChild(modal.overlay);

  const featuredSlot = section.querySelector('#blog-featured-slot');
  const gridSlot = section.querySelector('#blog-grid');
  const filterButtons = section.querySelectorAll('.blog-filter-btn');

  function renderPosts() {
    const filtered =
      activeCategory === 'All'
        ? BLOG_POSTS
        : BLOG_POSTS.filter((post) => post.category === activeCategory);

    const featuredPost =
      activeCategory === 'All'
        ? filtered.find((p) => p.featured) || filtered[0]
        : null;

    const regularPosts = featuredPost
      ? filtered.filter((p) => p.id !== featuredPost.id)
      : filtered;

    if (featuredPost) {
      featuredSlot.style.display = 'block';
      featuredSlot.innerHTML = `
        <article class="card blog-featured-card">
          <div class="blog-featured-meta">
            <span class="badge blog-badge blog-badge-featured">Featured Note</span>
            <span class="badge blog-badge">${featuredPost.category}</span>
            <time class="blog-meta-text">${featuredPost.date} &middot; ${featuredPost.readTime}</time>
          </div>
          <h3 class="blog-featured-title">${featuredPost.title}</h3>
          <p class="blog-featured-excerpt">${featuredPost.excerpt}</p>
          <div class="blog-featured-footer">
            <div class="blog-author">
              <strong>${featuredPost.author}</strong>
              <div class="blog-author-role">${featuredPost.role}</div>
            </div>
            <button type="button" class="btn btn-primary blog-read-btn" data-post-id="${featuredPost.id}">
              <span>Read Article &rarr;</span>
            </button>
          </div>
        </article>
      `;
    } else {
      featuredSlot.style.display = 'none';
      featuredSlot.innerHTML = '';
    }

    gridSlot.innerHTML = regularPosts
      .map(
        (post) => `
          <article class="card blog-card">
            <div class="blog-card-top">
              <span class="badge blog-badge">${post.category}</span>
              <div class="blog-meta-text">${post.readTime}</div>
            </div>
            <h3 class="blog-card-title">${post.title}</h3>
            <p class="blog-card-excerpt">${post.excerpt}</p>
            <div class="blog-card-footer">
              <time class="blog-meta-text">${post.date}</time>
              <button type="button" class="blog-link-btn blog-read-btn" data-post-id="${post.id}">
                Read note &rarr;
              </button>
            </div>
          </article>
        `
      )
      .join('');

    section.querySelectorAll('.blog-read-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const post = BLOG_POSTS.find((p) => p.id === btn.dataset.postId);
        if (post) modal.open(post, btn);
      });
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category;
      filterButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });
      renderPosts();
    });
  });

  renderPosts();
  return section;
}

function createArticleModal() {
  const overlay = document.createElement('div');
  overlay.className = 'blog-modal-overlay';
  overlay.setAttribute('hidden', '');
  overlay.innerHTML = `
    <div class="blog-modal" role="dialog" aria-modal="true" aria-labelledby="blog-modal-title">
      <div class="blog-modal-topbar">
        <span class="badge blog-badge" id="blog-modal-category"></span>
        <button type="button" class="blog-modal-close" aria-label="Close article">&times;</button>
      </div>
      <div class="blog-modal-scroll">
        <div class="blog-meta-text" id="blog-modal-meta"></div>
        <h2 class="blog-modal-title" id="blog-modal-title"></h2>
        <div class="blog-modal-takeaways" id="blog-modal-takeaways"></div>
        <div class="blog-modal-body" id="blog-modal-body"></div>
      </div>
    </div>
  `;

  let lastTrigger = null;
  const closeBtn = overlay.querySelector('.blog-modal-close');

  function close() {
    overlay.setAttribute('hidden', '');
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  }

  function open(post, triggerEl) {
    lastTrigger = triggerEl || null;
    overlay.querySelector('#blog-modal-category').textContent = post.category;
    overlay.querySelector('#blog-modal-meta').textContent =
      `${post.date} · ${post.readTime} · By ${post.author} (${post.role})`;
    overlay.querySelector('#blog-modal-title').textContent = post.title;

    overlay.querySelector('#blog-modal-takeaways').innerHTML = `
      <div class="blog-takeaways-label">Key Engineering Takeaways</div>
      <ul>
        ${post.takeaways.map((item) => `<li>${item}</li>`).join('')}
      </ul>
    `;

    overlay.querySelector('#blog-modal-body').innerHTML = post.body
      .map((para) => `<p>${para}</p>`)
      .join('');

    overlay.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hasAttribute('hidden')) close();
  });

  return { overlay, open, close };
}