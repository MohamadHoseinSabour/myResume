/* ==========================================================================
   APP CONTROLLER — MohamadHosein Sabour
   Bilingual FA/EN · Selected Case Studies · Unified Filterable Archive
   Accessible Modals/Drawer/Focus Restoration · Live Scroll Spy · Deferred 3D
   ========================================================================== */

import {
    SITE_META,
    UI_COPY,
    STATUS_LABELS,
    ARCHIVE_FILTERS,
    PROJECTS,
    SKILL_GROUPS,
    EXPERIENCE,
    EDUCATION,
    LANGUAGES,
    SERVICES,
    PROCESS_STEPS,
    FAQS,
    BRIEF_CHIPS,
    SPIRIT_TIPS
} from './data.js?v=2026.12.4';
import { renderDiagram } from './diagrams.js?v=2026.12.2';

let lang = localStorage.getItem('portfolio_lang') === 'en' ? 'en' : 'fa';
let activeFilter = 'all';
let activeSection = 'hero';
let openCaseProjectId = null;
let activeCaseTab = 'overview';
let lastFocusedEl = null;
let selectedBriefType = BRIEF_CHIPS.types[0].id;
let selectedBriefStage = BRIEF_CHIPS.stages[0].id;
let companion = null;
let toastTimer = null;

function esc(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function t(key) {
    return (UI_COPY[lang] && UI_COPY[lang][key]) || UI_COPY.fa[key] || key;
}

function showToast(text) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-open'), 2600);
}

function statusBadgeHtml(statusKey) {
    const st = STATUS_LABELS[statusKey] || STATUS_LABELS.active;
    return `<span class="status-badge ${st.cls}">${esc(st[lang])}</span>`;
}

function overlayIsOpen() {
    return (
        document.getElementById('case-modal')?.classList.contains('is-open') ||
        document.getElementById('lightbox')?.classList.contains('is-open') ||
        document.getElementById('mobile-drawer')?.classList.contains('is-open')
    );
}

function syncCompanionOverlayState() {
    const open = overlayIsOpen();
    document.body.style.overflow = open ? 'hidden' : '';
    companion?.setSuppressed(open);
}

/* ==========================================================================
   RENDERERS
   ========================================================================== */
function renderStaticCopy() {
    const isRtl = lang === 'fa';
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.body.classList.toggle('rtl', isRtl);
    document.body.classList.toggle('ltr', !isRtl);
    document.title = t('doc_title');

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t('doc_desc'));

    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
        langBtn.textContent = isRtl ? 'EN' : 'FA';
        langBtn.setAttribute('aria-label', isRtl ? 'Switch language to English' : 'تغییر زبان به فارسی');
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (UI_COPY[lang][key] !== undefined) el.textContent = UI_COPY[lang][key];
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
        const key = el.getAttribute('data-i18n-aria');
        if (UI_COPY[lang][key] !== undefined) {
            el.setAttribute('aria-label', UI_COPY[lang][key]);
            if (el.hasAttribute('title')) el.setAttribute('title', UI_COPY[lang][key]);
        }
    });

    const hotspot = document.getElementById('spirit-hotspot');
    if (hotspot) hotspot.setAttribute('aria-label', t('spirit_toggle_lbl'));

    const stage = document.getElementById('hero-spirit-stage');
    if (stage) stage.setAttribute('aria-label', t('hero_stage_label'));

    const note = document.getElementById('brief-note');
    if (note) note.placeholder = t('brief_note_ph');

    document.getElementById('hero-cv').href = `./assets/docs/cv-${lang}.pdf`;
}

function renderFeatured() {
    const root = document.getElementById('featured-list');
    if (!root) return;
    const featured = PROJECTS
        .filter((p) => p.featured)
        .sort((a, b) => (a.featuredOrder || 99) - (b.featuredOrder || 99));

    root.innerHTML = featured.map((p) => {
        let mediaHtml = '';
        if (p.thumb) {
            mediaHtml = `
                <button type="button" class="case-media-btn" data-open-lightbox="${esc(p.visuals?.[0]?.src || p.thumb)}" data-lb-title="${esc(p.title[lang])}" aria-label="${esc(t('btn_open_preview'))}: ${esc(p.title[lang])}">
                    <img src="${esc(p.thumb)}" alt="${esc(p.thumbAlt?.[lang] || p.title[lang])}" loading="lazy" decoding="async" width="760" height="475">
                </button>`;
        } else if (p.diagramId) {
            mediaHtml = renderDiagram(p.diagramId, lang);
        }

        return `
        <article class="case-spread">
            <div class="case-heading">
                <h3 class="case-title">${esc(p.title[lang])}</h3>
                ${statusBadgeHtml(p.status)}
            </div>
            <div class="case-media">${mediaHtml}</div>
            <div class="case-body">
                <p class="case-summary">${esc(p.summary[lang])}</p>
                <div class="case-actions">
                    <a href="#project-${esc(p.id)}" class="btn btn-secondary" data-open-case="${esc(p.id)}" aria-label="${esc(t('btn_case_study'))}: ${esc(p.title[lang])}">${esc(t('btn_case_study'))}</a>
                </div>
            </div>
        </article>`;
    }).join('');
}

const CATEGORY_ICONS = {
    software: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    web: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    ai: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z"/><path d="M5 10v2a7 7 0 0 0 14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg>',
    data: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>',
    design: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>',
    tools: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    intl: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    team: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    edu: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    lang: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>'
};

function renderSkillCard(g) {
    const icon = CATEGORY_ICONS[g.id] || CATEGORY_ICONS.software;
    return `
        <article class="skill-card accent-${esc(g.accent || 'blue')} ${g.tier === 'core' ? 'is-core' : 'is-support'}">
            <header class="skill-card-head">
                <span class="cat-icon-box accent-${esc(g.accent || 'blue')}">${icon}</span>
                <div class="skill-head-text">
                    <h3>${esc(g.title[lang])}</h3>
                    ${g.subtitle ? `<p>${esc(g.subtitle[lang])}</p>` : ''}
                </div>
                <span class="skill-count-badge">${g.items.length}</span>
            </header>
            <div class="skill-tiles">
                ${g.items.map((it) => `
                    <div class="skill-tile">
                        <span class="sk-name">${esc(it.name)}</span>
                        <span class="sk-ref">${esc(it.ref)}</span>
                    </div>
                `).join('')}
            </div>
        </article>`;
}

function renderSkills() {
    const root = document.getElementById('skills-grid');
    if (!root) return;
    const core = SKILL_GROUPS.filter((g) => g.tier === 'core');
    const support = SKILL_GROUPS.filter((g) => g.tier !== 'core');
    const coreLbl = lang === 'fa' ? 'حوزه‌های تخصصی اصلی' : 'Core Capabilities';
    const supportLbl = lang === 'fa' ? 'زیرساخت، طراحی بصری و ابزارهای مهندسی' : 'Infrastructure, Visual Design & Tooling';

    root.innerHTML = `
        <div class="skills-tier">
            <div class="tier-label"><span class="tier-dot"></span><span>${coreLbl}</span></div>
            <div class="skills-tier-grid is-core">${core.map(renderSkillCard).join('')}</div>
        </div>
        <div class="skills-tier">
            <div class="tier-label is-muted"><span class="tier-dot"></span><span>${supportLbl}</span></div>
            <div class="skills-tier-grid is-support">${support.map(renderSkillCard).join('')}</div>
        </div>
    `;
}

function renderExperience() {
    const list = document.getElementById('experience-list');
    if (list) {
        list.innerHTML = EXPERIENCE.map((e) => {
            const icon = CATEGORY_ICONS[e.track] || CATEGORY_ICONS.web;
            const accent = esc(e.accent || 'blue');
            return `
            <article class="tl-item accent-${accent}"${e.caseProject ? ' id="international"' : ''}>
                <span class="tl-node accent-${accent}" aria-hidden="true">${icon}</span>
                <div class="tl-card accent-${accent}">
                    <div class="tl-meta-bar">
                        <span class="tl-track-badge accent-${accent}">${esc(e.trackLabel?.[lang] || '')}</span>
                        <span class="tl-period-pill">${esc(e.period[lang])}</span>
                    </div>
                    <h3 class="tl-role">${esc(e.role[lang])}</h3>
                    <p class="tl-org">${esc(e.org[lang])}</p>
                    <p class="tl-details">${esc(e.description[lang])}</p>
                    ${e.caseProject ? `<a class="tl-case-link" href="#project-${esc(e.caseProject)}" data-open-case="${esc(e.caseProject)}">${esc(t('experience_case'))}</a>` : ''}
                </div>
            </article>`;
        }).join('');
    }

    const eduRoot = document.getElementById('edu-lang-grid');
    if (eduRoot) {
        eduRoot.innerHTML = `
            <div class="edu-card">
                <div class="edu-card-head">
                    <span class="cat-icon-box accent-blue">${CATEGORY_ICONS.edu}</span>
                    <div>
                        <span class="edu-kicker">${esc(t('edu_label'))}</span>
                        <h3>${esc(EDUCATION.degree[lang])}</h3>
                    </div>
                </div>
                <p class="edu-school">${esc(EDUCATION.school[lang])}</p>
            </div>
            <div class="edu-card">
                <div class="edu-card-head">
                    <span class="cat-icon-box accent-cyan">${CATEGORY_ICONS.lang}</span>
                    <div>
                        <span class="edu-kicker">${esc(t('lang_label'))}</span>
                        <h3>${lang === 'fa' ? 'تسلط زبانی' : 'Communication'}</h3>
                    </div>
                </div>
                <div class="lang-rows">
                    ${LANGUAGES.map((l) => `
                        <div class="lang-item">
                            <strong>${esc(l.name[lang])}</strong>
                            <span>${esc(l.level[lang])}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
}

function renderArchiveFilters() {
    const select = document.getElementById('archive-filters');
    const number = new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en');
    select.innerHTML = ARCHIVE_FILTERS.map((f) => {
        const count = f.id === 'all'
            ? PROJECTS.length
            : PROJECTS.filter((p) => p.categories.includes(f.id)).length;
        return `<option value="${esc(f.id)}">${esc(f[lang])} (${number.format(count)})</option>`;
    }).join('');
    select.value = activeFilter;
}

function renderArchive() {
    const grid = document.getElementById('archive-grid');
    const empty = document.getElementById('archive-empty');
    const countEl = document.getElementById('archive-count');
    if (!grid) return;

    const visible = activeFilter === 'all'
        ? PROJECTS
        : PROJECTS.filter((p) => p.categories.includes(activeFilter));

    if (countEl) {
        const number = new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en');
        countEl.textContent = `${t('arch_count_prefix')} ${number.format(visible.length)} ${t('arch_count_of')} ${number.format(PROJECTS.length)} ${t('arch_count_suffix')}`;
    }

    if (visible.length === 0) {
        grid.innerHTML = '';
        if (empty) empty.hidden = false;
        return;
    }
    if (empty) empty.hidden = true;

    grid.innerHTML = visible.map((p) => {
        const thumbHtml = p.thumb
            ? `<button type="button" class="arch-card-thumb" data-open-lightbox="${esc(p.visuals?.[0]?.src || p.thumb)}" data-lb-title="${esc(p.title[lang])}" aria-label="${esc(t('btn_open_preview'))}: ${esc(p.title[lang])}">
                    <img src="${esc(p.thumb)}" alt="${esc(p.thumbAlt?.[lang] || p.title[lang])}" loading="lazy" decoding="async" width="480" height="285">
               </button>`
            : '';

        const primaryLink = p.links?.[0];
        const primaryCatKey = activeFilter !== 'all' && p.categories.includes(activeFilter) ? activeFilter : p.categories[0];
        const primaryCatLabel = ARCHIVE_FILTERS.find((f) => f.id === primaryCatKey)?.[lang] || '';
        return `
        <article class="arch-card">
            ${thumbHtml}
            <div class="arch-card-body">
                <div class="arch-card-top">
                    <div class="arch-badges">
                        ${statusBadgeHtml(p.status)}
                        ${primaryCatLabel ? `<span class="arch-cat-pill">${esc(primaryCatLabel)}</span>` : ''}
                    </div>
                    ${p.year !== '—' ? `<span class="case-num">${esc(p.year)}</span>` : ''}
                </div>
                <h3 class="arch-card-title">${esc(p.title[lang])}</h3>
                <p class="arch-card-sub">${esc(p.subtitle[lang])}</p>
                <div class="arch-card-actions">
                    <a href="#project-${esc(p.id)}" class="btn btn-primary btn-sm" data-open-case="${esc(p.id)}" aria-label="${esc(t('btn_case_study'))}: ${esc(p.title[lang])}">${esc(t('btn_case_study'))}</a>
                    ${primaryLink ? `<a href="${esc(primaryLink.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">${esc(t(primaryLink.labelKey))}</a>` : ''}
                </div>
            </div>
        </article>`;
    }).join('');
}

function renderServicesAndFaq() {
    const srv = document.getElementById('services-list');
    if (srv) {
        srv.innerHTML = SERVICES.map((s) => `
            <div class="srv-item">
                <h3>${esc(s.t[lang])}</h3>
                <p>${esc(s.d[lang])}</p>
            </div>
        `).join('');
    }
    const proc = document.getElementById('process-row');
    if (proc) {
        proc.innerHTML = PROCESS_STEPS.map((s) => `
            <li>
                <span class="p-num">${esc(s.n)}</span>
                <div>
                    <strong>${esc(s.t[lang])}</strong>
                    <span>${esc(s.d[lang])}</span>
                </div>
            </li>
        `).join('');
    }
    const faq = document.getElementById('faq-list');
    if (faq) {
        faq.innerHTML = FAQS.map((f) => `
            <details class="faq-item">
                <summary>${esc(f.q[lang])}</summary>
                <p>${esc(f.a[lang])}</p>
            </details>
        `).join('');
    }
}

function renderBriefChips() {
    const typeRoot = document.getElementById('brief-type-chips');
    const stageRoot = document.getElementById('brief-stage-chips');
    if (typeRoot) {
        typeRoot.innerHTML = BRIEF_CHIPS.types.map((c) => `
            <button type="button" class="brief-chip ${c.id === selectedBriefType ? 'is-selected' : ''}" data-brief-type="${esc(c.id)}">${esc(c[lang])}</button>
        `).join('');
    }
    if (stageRoot) {
        stageRoot.innerHTML = BRIEF_CHIPS.stages.map((c) => `
            <button type="button" class="brief-chip ${c.id === selectedBriefStage ? 'is-selected' : ''}" data-brief-stage="${esc(c.id)}">${esc(c[lang])}</button>
        `).join('');
    }
    updateBriefPreview();
}

function buildBriefMessage() {
    const tp = BRIEF_CHIPS.types.find((c) => c.id === selectedBriefType)?.[lang] || '';
    const st = BRIEF_CHIPS.stages.find((c) => c.id === selectedBriefStage)?.[lang] || '';
    const note = (document.getElementById('brief-note')?.value || '').trim();
    if (lang === 'fa') {
        return [
            'سلام محمدحسین عزیز،',
            tp ? `موضوع: ${tp}` : '',
            st ? `وضعیت: ${st}` : '',
            note ? `توضیح: ${note}` : ''
        ].filter(Boolean).join('\n');
    }
    return [
        'Hi MohamadHosein,',
        tp ? `Topic: ${tp}` : '',
        st ? `Stage: ${st}` : '',
        note ? `Note: ${note}` : ''
    ].filter(Boolean).join('\n');
}

function updateBriefPreview() {
    const el = document.getElementById('brief-preview');
    if (el) el.textContent = buildBriefMessage();
}

function renderAll() {
    renderStaticCopy();
    renderFeatured();
    renderSkills();
    renderExperience();
    renderArchiveFilters();
    renderArchive();
    renderServicesAndFaq();
    renderBriefChips();
    if (openCaseProjectId) renderCaseModalContent();
    companion?.refreshLayout(false);
}

/* ==========================================================================
   CASE STUDY MODAL
   ========================================================================== */
function openCaseModal(projectId, triggerEl) {
    lastFocusedEl = triggerEl;
    openCaseProjectId = projectId;
    activeCaseTab = 'overview';
    renderCaseModalContent();

    const modal = document.getElementById('case-modal');
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    syncCompanionOverlayState();
    document.getElementById('case-modal-close')?.focus({ preventScroll: true });
}

function closeCaseModal() {
    const modal = document.getElementById('case-modal');
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    openCaseProjectId = null;
    syncCompanionOverlayState();
    lastFocusedEl?.focus({ preventScroll: true });
    lastFocusedEl = null;
}

function syncCaseFromUrl() {
    const project = PROJECTS.find((p) => location.hash === `#project-${p.id}`);
    if (project?.id === openCaseProjectId) return;
    closeLightbox();
    if (project) openCaseModal(project.id);
    else closeCaseModal();
}

function dismissCase() {
    if (!openCaseProjectId) return;
    const project = PROJECTS.find((p) => p.id === openCaseProjectId);
    closeCaseModal();
    if (history.state?.fromPortfolio) {
        history.back();
    } else {
        const section = project.featured ? 'selected' : 'archive';
        history.replaceState(null, '', `#${section}`);
        document.getElementById(section).scrollIntoView();
        document.querySelector(`[data-section="${section}"] h2`).focus({ preventScroll: true });
    }
}

function renderCaseModalContent() {
    const p = PROJECTS.find((item) => item.id === openCaseProjectId);
    if (!p) return;

    const statusEl = document.getElementById('case-modal-status');
    const st = STATUS_LABELS[p.status] || STATUS_LABELS.active;
    if (statusEl) {
        statusEl.className = `status-badge ${st.cls}`;
        statusEl.textContent = st[lang];
    }
    document.getElementById('case-modal-title').textContent = p.title[lang];
    document.getElementById('case-modal-subtitle').textContent = p.subtitle[lang];

    const tabs = [
        { id: 'overview', label: t('modal_tab_overview') },
        { id: 'tech', label: t('modal_tab_tech') }
    ];
    if (p.visuals && p.visuals.length > 0) tabs.push({ id: 'visuals', label: t('modal_tab_visuals') });
    if (p.diagramId) tabs.push({ id: 'arch', label: t('modal_tab_arch') });

    if (!tabs.some((tb) => tb.id === activeCaseTab)) activeCaseTab = 'overview';

    const tabsEl = document.getElementById('case-modal-tabs');
    tabsEl.innerHTML = tabs.map((tb) => `
        <button type="button" class="modal-tab" role="tab" id="case-tab-${tb.id}" aria-selected="${tb.id === activeCaseTab}" aria-controls="case-modal-body" tabindex="${tb.id === activeCaseTab ? 0 : -1}" data-case-tab="${tb.id}">${esc(tb.label)}</button>
    `).join('');

    const body = document.getElementById('case-modal-body');
    body.setAttribute('aria-labelledby', `case-tab-${activeCaseTab}`);
    if (activeCaseTab === 'overview') {
        body.innerHTML = `
            <div class="modal-block">
                <h3>${esc(t('lbl_role'))}</h3>
                <p>${esc(p.role[lang])}</p>
            </div>
            <div class="modal-block">
                <h3>${esc(t('modal_problem'))}</h3>
                <p>${esc(p.problem[lang])}</p>
            </div>
            <div class="modal-block">
                <h3>${esc(t('modal_results'))}</h3>
                <p>${esc(p.results[lang])}</p>
            </div>
            <div class="modal-block">
                <h3>${esc(t('lbl_stack'))}</h3>
                <div class="case-stack">${p.stack.map((s) => `<span class="tag-mono">${esc(s)}</span>`).join('')}</div>
            </div>
            ${p.honesty ? `<div class="modal-honesty"><strong>${esc(t('modal_honesty'))}:</strong> ${esc(p.honesty[lang])}</div>` : ''}
        `;
    } else if (activeCaseTab === 'tech') {
        body.innerHTML = `
            <div class="modal-block">
                <h3>${esc(t('modal_approach'))}</h3>
                <p>${esc(p.approach[lang])}</p>
            </div>
            <div class="modal-block">
                <h3>${esc(t('modal_features'))}</h3>
                <ul>${p.features[lang].map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
            </div>
            <div class="modal-block">
                <h3>${esc(t('modal_challenges'))}</h3>
                <ul>${p.challenges[lang].map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
            </div>
        `;
    } else if (activeCaseTab === 'visuals') {
        body.innerHTML = `
            <div class="modal-gallery">
                ${p.visuals.map((v) => `
                    <figure class="modal-fig${v.portrait ? ' is-portrait' : ''}">
                        <button type="button" data-open-lightbox="${esc(v.src)}" data-lb-title="${esc(v.caption[lang])}" aria-label="${esc(v.caption[lang])}">
                            <img src="${esc(v.preview || v.src)}" alt="${esc(v.caption[lang])}" loading="lazy">
                        </button>
                        <figcaption>${esc(v.caption[lang])}</figcaption>
                    </figure>
                `).join('')}
            </div>
        `;
    } else if (activeCaseTab === 'arch') {
        body.innerHTML = `<div class="case-media">${renderDiagram(p.diagramId, lang)}</div>`;
    }

    const footer = document.getElementById('case-modal-footer');
    footer.innerHTML = (p.links || []).map((l) => `
        <a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" class="btn ${l.primary ? 'btn-primary' : 'btn-secondary'} btn-sm">${esc(t(l.labelKey))}</a>
    `).join('');
    body.scrollTop = 0;
}

function selectCaseTab(tab) {
    activeCaseTab = tab.dataset.caseTab;
    renderCaseModalContent();
    document.getElementById(tab.id)?.focus({ preventScroll: true });
}

/* ==========================================================================
   IMAGE LIGHTBOX
   ========================================================================== */
let lightboxReturnEl = null;

function openLightbox(src, titleText, triggerEl) {
    if (!src) return;
    lightboxReturnEl = triggerEl || document.activeElement;
    const modal = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-img');
    const title = document.getElementById('lightbox-title');
    img.src = src;
    img.alt = titleText || '';
    if (title) title.textContent = titleText || '';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    syncCompanionOverlayState();
    document.getElementById('lightbox-close')?.focus();
}

function closeLightbox() {
    const modal = document.getElementById('lightbox');
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.getElementById('lightbox-img').removeAttribute('src');
    syncCompanionOverlayState();
    if (lightboxReturnEl && typeof lightboxReturnEl.focus === 'function') lightboxReturnEl.focus();
}

/* ==========================================================================
   MOBILE DRAWER
   ========================================================================== */
let drawerReturnEl = null;

function openDrawer() {
    drawerReturnEl = document.activeElement;
    const drawer = document.getElementById('mobile-drawer');
    const btn = document.getElementById('menu-toggle');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    btn?.setAttribute('aria-expanded', 'true');
    syncCompanionOverlayState();
    document.getElementById('drawer-close')?.focus();
}

function closeDrawer() {
    const drawer = document.getElementById('mobile-drawer');
    const btn = document.getElementById('menu-toggle');
    if (!drawer || !drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    btn?.setAttribute('aria-expanded', 'false');
    syncCompanionOverlayState();
    if (drawerReturnEl && typeof drawerReturnEl.focus === 'function') drawerReturnEl.focus();
}

/* ==========================================================================
   SCROLL SPY & PROGRESS
   ========================================================================== */
function initScrollSpy() {
    const sections = Array.from(document.querySelectorAll('main [data-section]'));
    const bar = document.getElementById('scroll-progress-bar');
    const topBtn = document.getElementById('back-top-btn');
    const navLinks = Array.from(document.querySelectorAll('[data-nav]'));

    const update = () => {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.max(0, Math.min(100, (window.scrollY / docH) * 100));
        if (bar) bar.style.width = `${pct.toFixed(1)}%`;
        if (topBtn) topBtn.hidden = window.scrollY < 420;

        const focusY = Math.min(window.innerHeight * 0.34, 260);
        let winner = sections[0];
        for (const sec of sections) {
            const r = sec.getBoundingClientRect();
            if (r.top <= focusY && r.bottom >= focusY) {
                winner = sec;
                break;
            }
            if (r.top <= focusY) winner = sec;
        }
        const key = winner?.getAttribute('data-section') || 'hero';
        if (key !== activeSection) {
            activeSection = key;
            document.body.setAttribute('data-active-section', key);
            companion?.refreshLayout(false);
            navLinks.forEach((lnk) => {
                const match = lnk.getAttribute('data-nav') === key;
                lnk.classList.toggle('is-active', match);
                if (match) lnk.setAttribute('aria-current', 'true');
                else lnk.removeAttribute('aria-current');
            });
        }
    };

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
}

/* ==========================================================================
   EVENTS & BOOTSTRAP
   ========================================================================== */
function bindEvents() {
    document.getElementById('lang-toggle')?.addEventListener('click', () => {
        lang = lang === 'fa' ? 'en' : 'fa';
        localStorage.setItem('portfolio_lang', lang);
        renderAll();
        companion?.refreshLayout(true);
    });

    // Mobile drawer
    document.getElementById('menu-toggle')?.addEventListener('click', openDrawer);
    document.getElementById('drawer-close')?.addEventListener('click', closeDrawer);
    document.getElementById('drawer-backdrop')?.addEventListener('click', closeDrawer);
    document.querySelectorAll('.drawer-link').forEach((a) => a.addEventListener('click', closeDrawer));

    document.getElementById('archive-filters').addEventListener('change', (e) => {
        activeFilter = e.target.value;
        renderArchive();
        companion?.refreshLayout(false);
    });

    // Delegated clicks for case studies, lightbox, modal tabs and message options
    document.addEventListener('click', (e) => {
        const caseBtn = e.target.closest('[data-open-case]');
        if (caseBtn) {
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            history.pushState({ fromPortfolio: true }, '', caseBtn.hash);
            openCaseModal(caseBtn.dataset.openCase, caseBtn);
            return;
        }
        const tabBtn = e.target.closest('[data-case-tab]');
        if (tabBtn) {
            selectCaseTab(tabBtn);
            return;
        }
        const lbBtn = e.target.closest('[data-open-lightbox]');
        if (lbBtn) {
            openLightbox(lbBtn.getAttribute('data-open-lightbox'), lbBtn.getAttribute('data-lb-title'), lbBtn);
            return;
        }
        const bt = e.target.closest('[data-brief-type]');
        if (bt) {
            selectedBriefType = bt.getAttribute('data-brief-type');
            renderBriefChips();
            return;
        }
        const bs = e.target.closest('[data-brief-stage]');
        if (bs) {
            selectedBriefStage = bs.getAttribute('data-brief-stage');
            renderBriefChips();
        }
    });

    document.getElementById('archive-reset')?.addEventListener('click', () => {
        activeFilter = 'all';
        renderArchiveFilters();
        renderArchive();
        companion?.refreshLayout(false);
    });

    // Modals close
    window.addEventListener('hashchange', syncCaseFromUrl);
    document.getElementById('case-modal-close')?.addEventListener('click', dismissCase);
    document.getElementById('case-modal-backdrop')?.addEventListener('click', dismissCase);
    document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
    document.getElementById('lightbox-backdrop')?.addEventListener('click', closeLightbox);

    document.addEventListener('keydown', (e) => {
        const overlays = [
            ['#lightbox.is-open', closeLightbox],
            ['#case-modal.is-open', dismissCase],
            ['#mobile-drawer.is-open', closeDrawer]
        ];
        const activeOverlay = overlays.find(([selector]) => document.querySelector(selector));
        if (!activeOverlay) return;
        const [selector, close] = activeOverlay;
        if (e.key === 'Escape') {
            e.preventDefault();
            close();
        } else if (e.key === 'Tab') {
            const stops = Array.from(document.querySelector(selector)
                .querySelectorAll('button, a[href], [tabindex]'))
                .filter((el) => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length);
            const first = stops[0];
            const last = stops.at(-1);
            const focused = document.activeElement;
            if (stops.length && (!stops.includes(focused) || focused === (e.shiftKey ? first : last))) {
                e.preventDefault();
                (e.shiftKey ? last : first).focus();
            }
        } else if (e.target.matches('[data-case-tab]')) {
            const tabs = Array.from(document.querySelectorAll('[data-case-tab]'));
            const index = tabs.indexOf(e.target);
            const next = {
                ArrowLeft: index + (lang === 'fa' ? 1 : -1),
                ArrowRight: index + (lang === 'fa' ? -1 : 1),
                Home: 0,
                End: tabs.length - 1
            }[e.key];
            if (next !== undefined) {
                e.preventDefault();
                selectCaseTab(tabs[(next + tabs.length) % tabs.length]);
            }
        }
    });

    // Back to top
    document.getElementById('back-top-btn')?.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });

    // Copy phone & brief builder
    document.getElementById('copy-phone-btn')?.addEventListener('click', () => {
        navigator.clipboard?.writeText(SITE_META.phoneRaw)
            .then(() => showToast(t('toast_phone')))
            .catch(() => showToast(SITE_META.phoneRaw));
    });

    document.getElementById('brief-note')?.addEventListener('input', updateBriefPreview);
    document.getElementById('brief-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const url = `${SITE_META.whatsappUrl}?text=${encodeURIComponent(buildBriefMessage())}`;
        window.open(url, '_blank', 'noopener,noreferrer');
        showToast(t('toast_wa'));
    });
}

function bootCompanion() {
    import('./companion-3d.js?v=2026.12.2')
        .then(({ FrostedSpiritCompanion }) => {
            companion = new FrostedSpiritCompanion({
                canvasId: 'spirit-canvas',
                layerId: 'spirit-layer',
                hotspotId: 'spirit-hotspot',
                dockBgId: 'spirit-dock-bg',
                fallbackId: 'spirit-fallback',
                bubbleId: 'spirit-bubble',
                getLang: () => lang,
                getSection: () => activeSection,
                getTips: () => SPIRIT_TIPS
            });
            syncCompanionOverlayState();
        })
        .catch(() => {
            document.getElementById('spirit-layer')?.classList.add('is-fallback');
        });
}

document.addEventListener('DOMContentLoaded', () => {
    renderAll();
    bindEvents();
    initScrollSpy();
    syncCaseFromUrl();

    const desktop = window.matchMedia('(min-width: 768px)');
    function loadDesktopCompanion() {
        if (!desktop.matches) return;
        desktop.removeEventListener('change', loadDesktopCompanion);
        if ('requestIdleCallback' in window) {
            requestIdleCallback(bootCompanion, { timeout: 400 });
        } else {
            setTimeout(bootCompanion, 120);
        }
    }
    desktop.addEventListener('change', loadDesktopCompanion);
    loadDesktopCompanion();
});
