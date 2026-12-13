import { BLOG_CATEGORIES, BLOG_DIFFICULTIES, BLOG_ROLES, BLOG_POSTS } from '../data/blog-data.js';

const PROGRESS_STORAGE_KEY = 'digiconstruction_learning_progress_v1';

const DIFFICULTIES = BLOG_DIFFICULTIES || ['All', 'Beginner', 'Intermediate', 'Advanced'];
const ROLES = BLOG_ROLES || ['All', 'Architect', 'Structural', 'MEPF', 'BIM Coordinator'];

function loadProgressMap() {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveProgressMap(map) {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function getPostDifficulty(post) {
  return post.difficulty || 'Intermediate';
}

function getPostRoles(post) {
  return Array.isArray(post.roles) && post.roles.length > 0 ? post.roles : ['BIM Coordinator'];
}

function getDifficultyClass(difficulty) {
  const key = String(difficulty).toLowerCase();
  if (key === 'beginner') return 'diff-beginner';
  if (key === 'advanced') return 'diff-advanced';
  return 'diff-intermediate';
}

export function createBlogSection() {
  const section = document.createElement('section');
  section.className = 'section blog-section';
  section.id = 'blog';

  let activeCategory = 'All';
  let activeDifficulty = 'All';
  let activeRole = 'All';
  let progressMap = loadProgressMap();

  section.innerHTML = `
    <div class="container">
      <div class="blog-header">
        <div class="blog-header-copy">
          <div class="section-kicker">
            <span>BIM Learning Hub &amp; Field Curriculum</span>
          </div>
          <h2 class="section-title">Structured Modules, Workflows &amp; Digital Twins</h2>
          <p class="section-lead">
            Filter engineering modules by topic, skill tier, and project role—and track your learning progress across clash resolution, Scan-to-BIM, ISO 19650, and GIS integration.
          </p>
        </div>

        <!-- Learning Progress Tracker Card -->
        <div class="blog-progress-panel" id="blog-progress-panel" aria-live="polite">
          <div class="blog-progress-top">
            <span class="blog-progress-label">LEARNING PROGRESS</span>
            <span class="blog-progress-count" id="blog-progress-count">0 / ${BLOG_POSTS.length} Completed (0%)</span>
          </div>
          <div class="blog-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="${BLOG_POSTS.length}" aria-valuenow="0" id="blog-progress-bar">
            <div class="blog-progress-fill" id="blog-progress-fill" style="width: 0%;"></div>
          </div>
          <div class="blog-progress-bottom">
            <span class="blog-progress-sub" id="blog-progress-sub">Open any module or click Mark Complete to record progress.</span>
            <button type="button" class="blog-reset-progress-btn" id="btn-reset-progress" hidden>Reset</button>
          </div>
        </div>
      </div>

      <!-- Multi-Faceted Filter Toolbar -->
      <div class="blog-filter-toolbar">
        <div class="blog-filter-group">
          <span class="blog-filter-group-label">Topic</span>
          <div class="blog-filters" role="tablist" aria-label="Filter modules by topic">
            ${BLOG_CATEGORIES.map(
              (cat) => `
                <button
                  type="button"
                  class="blog-filter-btn ${cat === 'All' ? 'active' : ''}"
                  data-filter-type="category"
                  data-value="${cat}"
                  role="tab"
                  aria-selected="${cat === 'All'}"
                >
                  ${cat}
                </button>
              `
            ).join('')}
          </div>
        </div>

        <div class="blog-filter-row-split">
          <div class="blog-filter-group">
            <span class="blog-filter-group-label">Difficulty</span>
            <div class="blog-filters" role="tablist" aria-label="Filter modules by difficulty">
              ${DIFFICULTIES.map(
                (diff) => `
                  <button
                    type="button"
                    class="blog-filter-btn ${diff === 'All' ? 'active' : ''}"
                    data-filter-type="difficulty"
                    data-value="${diff}"
                    role="tab"
                    aria-selected="${diff === 'All'}"
                  >
                    ${diff}
                  </button>
                `
              ).join('')}
            </div>
          </div>

          <div class="blog-filter-group">
            <span class="blog-filter-group-label">AEC Role</span>
            <div class="blog-filters" role="tablist" aria-label="Filter modules by role">
              ${ROLES.map(
                (role) => `
                  <button
                    type="button"
                    class="blog-filter-btn ${role === 'All' ? 'active' : ''}"
                    data-filter-type="role"
                    data-value="${role}"
                    role="tab"
                    aria-selected="${role === 'All'}"
                  >
                    ${role}
                  </button>
                `
              ).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="blog-featured-slot" id="blog-featured-slot"></div>
      <div class="blog-grid" id="blog-grid"></div>
    </div>
  `;

  const modal = createArticleModal({
    isCompleted: (postId) => Boolean(progressMap[postId]?.completed),
    onToggleComplete: (postId) => togglePostCompleted(postId),
  });
  document.body.appendChild(modal.overlay);

  const featuredSlot = section.querySelector('#blog-featured-slot');
  const gridSlot = section.querySelector('#blog-grid');
  const filterButtons = section.querySelectorAll('.blog-filter-btn');
  const progressCountEl = section.querySelector('#blog-progress-count');
  const progressBarEl = section.querySelector('#blog-progress-bar');
  const progressFillEl = section.querySelector('#blog-progress-fill');
  const progressSubEl = section.querySelector('#blog-progress-sub');
  const resetProgressBtn = section.querySelector('#btn-reset-progress');

  function isCompleted(postId) {
    return Boolean(progressMap[postId]?.completed);
  }

  function togglePostCompleted(postId, forceState) {
    const nextState = typeof forceState === 'boolean' ? forceState : !isCompleted(postId);
    progressMap[postId] = {
      ...(progressMap[postId] || {}),
      completed: nextState,
      completedAt: nextState ? new Date().toISOString() : null,
    };
    saveProgressMap(progressMap);
    updateProgressUI();
    renderPosts();
    return nextState;
  }

  function getFilteredPosts() {
    return BLOG_POSTS.filter((post) => {
      const matchesCategory = activeCategory === 'All' || post.category === activeCategory;
      const matchesDifficulty =
        activeDifficulty === 'All' || getPostDifficulty(post) === activeDifficulty;
      const matchesRole = activeRole === 'All' || getPostRoles(post).includes(activeRole);
      return matchesCategory && matchesDifficulty && matchesRole;
    });
  }

  function updateProgressUI(filteredPosts = getFilteredPosts()) {
    const total = BLOG_POSTS.length;
    const completedTotal = BLOG_POSTS.filter((p) => isCompleted(p.id)).length;
    const pct = total > 0 ? Math.round((completedTotal / total) * 100) : 0;

    if (progressCountEl) {
      progressCountEl.textContent = `${completedTotal} / ${total} Completed (${pct}%)`;
    }
    if (progressBarEl) {
      progressBarEl.setAttribute('aria-valuenow', String(completedTotal));
    }
    if (progressFillEl) {
      progressFillEl.style.width = `${pct}%`;
    }
    if (resetProgressBtn) {
      resetProgressBtn.hidden = completedTotal === 0;
    }

    if (progressSubEl) {
      const isFiltered =
        activeCategory !== 'All' || activeDifficulty !== 'All' || activeRole !== 'All';
      if (isFiltered) {
        const filteredDone = filteredPosts.filter((p) => isCompleted(p.id)).length;
        progressSubEl.textContent = `Filtered view: ${filteredDone} of ${filteredPosts.length} matching modules completed.`;
      } else if (completedTotal === total && total > 0) {
        progressSubEl.textContent = 'All Phase 1 BIM learning modules completed!';
      } else {
        progressSubEl.textContent = 'Click Mark Complete on any module card or inside the reader.';
      }
    }
  }

  function renderPosts() {
    const filtered = getFilteredPosts();
    updateProgressUI(filtered);

    if (filtered.length === 0) {
      featuredSlot.style.display = 'none';
      featuredSlot.innerHTML = '';
      gridSlot.innerHTML = `
        <div class="card blog-empty-state">
          <h3>No modules match this filter combination</h3>
          <p>Try broadening your difficulty tier or AEC role selection to explore related BIM workflows.</p>
          <button type="button" class="btn btn-primary" id="btn-clear-blog-filters">
            <span>Reset All Filters</span>
          </button>
        </div>
      `;
      const clearBtn = gridSlot.querySelector('#btn-clear-blog-filters');
      clearBtn?.addEventListener('click', () => {
        activeCategory = 'All';
        activeDifficulty = 'All';
        activeRole = 'All';
        filterButtons.forEach((b) => {
          const isAll = b.dataset.value === 'All';
          b.classList.toggle('active', isAll);
          b.setAttribute('aria-selected', String(isAll));
        });
        renderPosts();
      });
      return;
    }

    const isUnfiltered =
      activeCategory === 'All' && activeDifficulty === 'All' && activeRole === 'All';

    const featuredPost = isUnfiltered
      ? filtered.find((p) => p.featured) || filtered[0]
      : null;

    const regularPosts = featuredPost
      ? filtered.filter((p) => p.id !== featuredPost.id)
      : filtered;

    if (featuredPost) {
      const done = isCompleted(featuredPost.id);
      const diff = getPostDifficulty(featuredPost);
      const roles = getPostRoles(featuredPost);

      featuredSlot.style.display = 'block';
      featuredSlot.innerHTML = `
        <article class="card blog-featured-card${done ? ' is-completed' : ''}">
          <div class="blog-featured-meta">
            <span class="badge blog-badge blog-badge-featured">Featured Module</span>
            <span class="badge blog-badge">${featuredPost.category}</span>
            <span class="badge blog-badge blog-difficulty-badge ${getDifficultyClass(diff)}">${diff}</span>
            <time class="blog-meta-text">${featuredPost.date} &middot; ${featuredPost.readTime}</time>
          </div>
          <h3 class="blog-featured-title">${featuredPost.title}</h3>
          <p class="blog-featured-excerpt">${featuredPost.excerpt}</p>
          <div class="blog-role-row">
            ${roles.map((r) => `<span class="blog-role-tag">${r}</span>`).join('')}
          </div>
          <div class="blog-featured-footer">
            <div class="blog-author">
              <strong>${featuredPost.author}</strong>
              <div class="blog-author-role">${featuredPost.role}</div>
            </div>
            <div class="blog-card-actions">
              <button
                type="button"
                class="blog-complete-btn${done ? ' is-completed' : ''}"
                data-complete-id="${featuredPost.id}"
                aria-pressed="${done}"
              >
                ${done ? '&#10003; Completed' : 'Mark Complete'}
              </button>
              <button type="button" class="btn btn-primary blog-read-btn" data-post-id="${featuredPost.id}">
                <span>Read Module &rarr;</span>
              </button>
            </div>
          </div>
        </article>
      `;
    } else {
      featuredSlot.style.display = 'none';
      featuredSlot.innerHTML = '';
    }

    gridSlot.innerHTML = regularPosts
      .map((post) => {
        const done = isCompleted(post.id);
        const diff = getPostDifficulty(post);
        const roles = getPostRoles(post);

        return `
          <article class="card blog-card${done ? ' is-completed' : ''}">
            <div class="blog-card-top">
              <span class="badge blog-badge">${post.category}</span>
              <span class="badge blog-badge blog-difficulty-badge ${getDifficultyClass(diff)}">${diff}</span>
              <div class="blog-meta-text">${post.readTime}</div>
            </div>
            <h3 class="blog-card-title">${post.title}</h3>
            <p class="blog-card-excerpt">${post.excerpt}</p>
            <div class="blog-role-row">
              ${roles.map((r) => `<span class="blog-role-tag">${r}</span>`).join('')}
            </div>
            <div class="blog-card-footer">
              <button
                type="button"
                class="blog-complete-btn${done ? ' is-completed' : ''}"
                data-complete-id="${post.id}"
                aria-pressed="${done}"
              >
                ${done ? '&#10003; Completed' : 'Mark Complete'}
              </button>
              <button type="button" class="blog-link-btn blog-read-btn" data-post-id="${post.id}">
                Read module &rarr;
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    section.querySelectorAll('.blog-read-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const post = BLOG_POSTS.find((p) => p.id === btn.dataset.postId);
        if (post) modal.open(post, btn);
      });
    });

    section.querySelectorAll('.blog-complete-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const postId = btn.dataset.completeId;
        if (postId) togglePostCompleted(postId);
      });
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.filterType;
      const value = btn.dataset.value;

      if (type === 'category') activeCategory = value;
      if (type === 'difficulty') activeDifficulty = value;
      if (type === 'role') activeRole = value;

      section
        .querySelectorAll(`.blog-filter-btn[data-filter-type="${type}"]`)
        .forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-selected', String(isActive));
        });

      renderPosts();
    });
  });

  resetProgressBtn?.addEventListener('click', () => {
    progressMap = {};
    saveProgressMap(progressMap);
    updateProgressUI();
    renderPosts();
  });

  renderPosts();
  return section;
}

function createArticleModal({ isCompleted, onToggleComplete }) {
  const overlay = document.createElement('div');
  overlay.className = 'blog-modal-overlay';
  overlay.setAttribute('hidden', '');
  overlay.innerHTML = `
    <div class="blog-modal" role="dialog" aria-modal="true" aria-labelledby="blog-modal-title">
      <div class="blog-modal-topbar">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
          <span class="badge blog-badge" id="blog-modal-category"></span>
          <span class="badge blog-badge blog-difficulty-badge" id="blog-modal-difficulty"></span>
        </div>
        <button type="button" class="blog-modal-close" aria-label="Close article">&times;</button>
      </div>
      <div class="blog-modal-scroll">
        <div class="blog-meta-text" id="blog-modal-meta"></div>
        <h2 class="blog-modal-title" id="blog-modal-title"></h2>
        <div class="blog-role-row" id="blog-modal-roles" style="margin-bottom: 18px;"></div>
        <div class="blog-modal-takeaways" id="blog-modal-takeaways"></div>
        <div class="blog-modal-body" id="blog-modal-body"></div>
        <div class="blog-modal-footer">
          <button type="button" class="btn btn-primary" id="blog-modal-complete-btn">
            <span>Mark Module as Completed</span>
          </button>
          <button type="button" class="btn btn-outline" id="blog-modal-done-close">
            <span>Back to Curriculum</span>
          </button>
        </div>
      </div>
    </div>
  `;

  let lastTrigger = null;
  let activePostId = null;
  const closeBtn = overlay.querySelector('.blog-modal-close');
  const modalCompleteBtn = overlay.querySelector('#blog-modal-complete-btn');
  const modalDoneCloseBtn = overlay.querySelector('#blog-modal-done-close');

  function syncModalCompleteButton() {
    if (!activePostId || !modalCompleteBtn) return;
    const completed = isCompleted(activePostId);
    modalCompleteBtn.classList.toggle('is-completed', completed);
    modalCompleteBtn.innerHTML = completed
      ? '<span>&#10003; Module Completed (Click to Undo)</span>'
      : '<span>Mark Module as Completed</span>';
  }

  function close() {
    overlay.setAttribute('hidden', '');
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  }

  function open(post, triggerEl) {
    lastTrigger = triggerEl || null;
    activePostId = post.id;

    const diff = getPostDifficulty(post);
    const roles = getPostRoles(post);

    overlay.querySelector('#blog-modal-category').textContent = post.category;

    const diffEl = overlay.querySelector('#blog-modal-difficulty');
    diffEl.textContent = diff;
    diffEl.className = `badge blog-badge blog-difficulty-badge ${getDifficultyClass(diff)}`;

    overlay.querySelector('#blog-modal-meta').textContent =
      `${post.date} · ${post.readTime} · By ${post.author} (${post.role})`;
    overlay.querySelector('#blog-modal-title').textContent = post.title;

    overlay.querySelector('#blog-modal-roles').innerHTML = roles
      .map((r) => `<span class="blog-role-tag">${r}</span>`)
      .join('');

    overlay.querySelector('#blog-modal-takeaways').innerHTML = `
      <div class="blog-takeaways-label">Key Engineering Takeaways</div>
      <ul>
        ${post.takeaways.map((item) => `<li>${item}</li>`).join('')}
      </ul>
    `;

    overlay.querySelector('#blog-modal-body').innerHTML = post.body
      .map((para) => `<p>${para}</p>`)
      .join('');

    syncModalCompleteButton();

    overlay.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  modalCompleteBtn?.addEventListener('click', () => {
    if (!activePostId) return;
    onToggleComplete(activePostId);
    syncModalCompleteButton();
  });

  modalDoneCloseBtn?.addEventListener('click', close);
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hasAttribute('hidden')) close();
  });

  return { overlay, open, close };
}