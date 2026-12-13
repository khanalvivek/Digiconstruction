import { siteContent } from '../data/content-data.js';

const PREFS_STORAGE_KEY = 'digiconstruction_learner_prefs';

export function createNewsletter() {
  const data = siteContent.newsletter || siteContent.join || {};
  const kicker = data.kicker || 'BIM Learning Hub Dispatch';
  const title = data.title || 'Get role-tailored BIM study briefs & IFC practice labs.';
  const lead =
    data.lead ||
    'Select your engineering discipline and experience tier to receive weekly bite-sized coordination drills, ISO 19650 CDE checklists, and open-source IFC sample models.';
  const buttonText = data.buttonText || 'Join Study Track';
  const disclaimer = data.disclaimer || 'Free open-education curriculum for AEC learners. Unsubscribe anytime.';

  const roles = data.roles || [
    'All Disciplines',
    'Architect',
    'Structural Engineer',
    'MEPF Specialist',
    'BIM Coordinator',
  ];

  const levels = data.levels || [
    'All Skill Levels',
    'Beginner (Foundations)',
    'Intermediate (Applied)',
    'Advanced (Coordination & Automation)',
  ];

  let savedPrefs = { email: '', role: roles[0], level: levels[0] };
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) savedPrefs = { ...savedPrefs, ...JSON.parse(raw) };
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }

  const section = document.createElement('section');
  section.className = 'section section-dark';
  section.id = 'join';

  section.innerHTML = `
    <div class="container">
      <div class="join-banner" style="display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 36px;">
        <div style="flex: 1 1 420px; max-width: 540px;">
          <div class="section-kicker">
            <span style="display: inline-block; width: 10px; height: 10px; background: var(--brand-blue-light)"></span>
            <span>${kicker}</span>
          </div>
          <h2 class="section-title" style="font-size: clamp(28px, 3.2vw, 40px); margin-top: 14px">${title}</h2>
          <p style="margin-top: 16px; font-size: 17px; line-height: 1.6; color: var(--text-dark-secondary)">
            ${lead}
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; font-family: var(--font-mono); font-size: 12px; color: var(--text-dark-muted);">
            <span>✓ Weekly Clash Case Studies</span>
            <span>&middot;</span>
            <span>✓ Sample IFC / BCF Datasets</span>
            <span>&middot;</span>
            <span>✓ ISO 19650 Templates</span>
          </div>
        </div>

        <div style="flex: 1 1 380px; max-width: 500px; background: var(--surface-dark-elevated, #211B17); border: 1px solid var(--border-dark); border-radius: 6px; padding: 24px;">
          <form class="join-form" id="newsletter-form" style="display: flex; flex-direction: column; gap: 14px;">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px;">
              <div>
                <label for="newsletter-role-select" style="display: block; font-family: var(--font-mono); font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-dark-muted); margin-bottom: 6px;">
                  Target Role
                </label>
                <select
                  id="newsletter-role-select"
                  aria-label="Target AEC Role"
                  style="width: 100%; min-height: 42px; padding: 0 12px; border-radius: 4px; background: rgba(11, 15, 22, 0.75); border: 1px solid var(--border-dark); color: #FFFFFF; font-size: 14px;"
                >
                  ${roles
                    .map(
                      (r) => `<option value="${r}" ${r === savedPrefs.role ? 'selected' : ''}>${r}</option>`
                    )
                    .join('')}
                </select>
              </div>

              <div>
                <label for="newsletter-level-select" style="display: block; font-family: var(--font-mono); font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-dark-muted); margin-bottom: 6px;">
                  Skill Level
                </label>
                <select
                  id="newsletter-level-select"
                  aria-label="BIM Skill Level"
                  style="width: 100%; min-height: 42px; padding: 0 12px; border-radius: 4px; background: rgba(11, 15, 22, 0.75); border: 1px solid var(--border-dark); color: #FFFFFF; font-size: 14px;"
                >
                  ${levels
                    .map(
                      (lvl) => `<option value="${lvl}" ${lvl === savedPrefs.level ? 'selected' : ''}>${lvl}</option>`
                    )
                    .join('')}
                </select>
              </div>
            </div>

            <div>
              <label for="newsletter-email-input" style="display: block; font-family: var(--font-mono); font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-dark-muted); margin-bottom: 6px;">
                Email Address
              </label>
              <div style="display: flex; flex-wrap: wrap; gap: 10px;">
                <input
                  type="email"
                  class="join-input"
                  id="newsletter-email-input"
                  placeholder="engineer@domain.com"
                  required
                  aria-label="Email address"
                  style="flex: 1 1 220px; min-height: 46px; padding: 0 14px; border-radius: 4px; background: rgba(11, 15, 22, 0.75); border: 1px solid var(--border-dark); color: #FFFFFF; font-size: 15px;"
                />
                <button type="submit" class="btn btn-primary" style="min-height: 46px;">
                  <span>${buttonText}</span>
                </button>
              </div>
            </div>
          </form>

          <div id="newsletter-status-msg" role="status" aria-live="polite" style="margin-top: 14px; font-size: 14px; line-height: 1.5; color: #34D399; display: none;"></div>

          <p style="margin-top: 12px; font-size: 12px; color: var(--text-dark-muted)">
            ${disclaimer}
          </p>
        </div>
      </div>
    </div>
  `;

  const form = section.querySelector('#newsletter-form');
  const emailInput = section.querySelector('#newsletter-email-input');
  const roleSelect = section.querySelector('#newsletter-role-select');
  const levelSelect = section.querySelector('#newsletter-level-select');
  const statusMsg = section.querySelector('#newsletter-status-msg');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!emailInput || !emailInput.value.trim()) return;

    const email = emailInput.value.trim();
    const selectedRole = roleSelect ? roleSelect.value : roles[0];
    const selectedLevel = levelSelect ? levelSelect.value : levels[0];

    try {
      localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({
          email,
          role: selectedRole,
          level: selectedLevel,
          subscribedAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage write errors
    }

    statusMsg.style.display = 'block';
    statusMsg.style.color = '#34D399';
    statusMsg.textContent = `✓ Enrolled ${email} in the Digiconstruction Learning Hub (${selectedRole} · ${selectedLevel}).`;
    emailInput.value = '';
  });

  return section;
}

export const createJoinSection = createNewsletter;