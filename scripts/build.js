#!/usr/bin/env node
/**
 * Generates every derived file from data/profile.json.
 *
 *   node scripts/build.js             write all outputs
 *   node scripts/build.js --check     exit 1 when an output is stale or the data is invalid
 *   node scripts/build.js --links     request every external URL in the data (network)
 *   node scripts/build.js --variant <dir>/variant.json
 *                                     tailored CV (html + md) written next to variant.json
 *
 * index.html is both template and output: only the regions between
 * <!-- build:NAME --> and <!-- /build:NAME --> are rewritten.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const abs = (p) => path.join(ROOT, p);
const argv = process.argv.slice(2);
const has = (f) => argv.includes(f);
const arg = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : undefined; };

const FILES = {
  pdfEn: 'cv/Adrian-Gora-CV-EN.pdf',
  pdfPl: 'cv/Adrian-Gora-CV-PL.pdf',
  htmlEn: 'cv/index.html',
  htmlPl: 'cv/pl.html',
  mdEn: 'cv.md',
  mdPl: 'cv.pl.md',
};

/* ─── Helpers ─── */

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const t = (v, lang = 'en') => (v == null ? '' : typeof v === 'string' ? v : v[lang] ?? v.en ?? '');
const kw = (s, lang = 'en') => (Array.isArray(s.keywords) ? s.keywords : (s.keywords?.[lang] ?? s.keywords?.en ?? []));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function fmtDate(d, lang, labels) {
  if (!d) return labels.present;
  const [y, m] = d.split('-');
  if (!m) return y;
  return lang === 'pl' ? `${m}.${y}` : `${MONTHS[Number(m) - 1]} ${y}`;
}
const range = (a, b, lang, labels) => `${fmtDate(a, lang, labels)} – ${fmtDate(b, lang, labels)}`;
const withLang = (p, lang) => ({ ...p, work: p.work.map((w) => ({ ...w, position: t(w.position, lang) })) });
const abs_url = (p, base) => (/^https?:/.test(p) ? p : base + p.replace(/^\//, ''));

function deepMerge(base, over) {
  if (Array.isArray(over) || typeof over !== 'object' || over === null) return over;
  const out = { ...base };
  for (const [k, v] of Object.entries(over)) {
    out[k] = typeof v === 'object' && v !== null && !Array.isArray(v) && typeof base?.[k] === 'object'
      ? deepMerge(base[k], v)
      : v;
  }
  return out;
}

const chips = (list, cls = 'chips') => (list?.length ? `<ul class="${cls}">${list.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : '');
const cvStackLine = (item) => {
  const stack = item.cvStack ?? item.stack?.slice(0, 4) ?? [];
  return stack.length ? `<span class="cv-stack-inline">${esc(stack.join(' · '))}</span>` : '';
};
const external = (url, label, cls = 'link-arrow') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} <span aria-hidden="true">↗</span></a>`;
const linkLabel = (l, lang = 'en') => t(l?.label, lang);
const RENDER_NOTE = 'Free tier (~30–60 s wake)';
const isRenderUrl = (url) => /onrender\.com/i.test(String(url || ''));
function renderLink(l, cls = 'link-arrow') {
  const a = external(l.url, linkLabel(l), cls);
  if (!isRenderUrl(l.url)) return a;
  return `${a}<span class="cold-start">${esc(RENDER_NOTE)}</span>`;
}

function sectionHead(num, kicker, title, lede) {
  return `<header class="section-head">
        <p class="kicker"><span class="sheet">${num}</span>${esc(kicker)}</p>
        <h2>${esc(title)}</h2>${lede ? `\n        <p class="lede">${lede}</p>` : ''}
      </header>`;
}

/* ─── Validation ─── */

function validate(p) {
  const errors = [];
  const ids = new Set();
  for (const item of [...p.work, ...p.projects]) {
    if (!item.id) errors.push(`missing id: ${t(item.name) || item.company}`);
    else if (ids.has(item.id)) errors.push(`duplicate id: ${item.id}`);
    ids.add(item.id);
  }
  for (const pr of p.projects) {
    if (!['public', 'private'].includes(pr.visibility)) errors.push(`${pr.id}: visibility must be public or private`);
    if (!['featured', 'private', 'earlier'].includes(pr.tier)) errors.push(`${pr.id}: tier must be featured, private or earlier`);
    if (pr.visibility === 'public' && !pr.links?.[0]?.url) errors.push(`${pr.id}: public project needs links[0].url`);
    if (pr.visibility === 'private' && pr.links?.some((l) => l.url.includes('github.com/adagora'))) {
      errors.push(`${pr.id}: private project links to its repo; visitors would get a 404`);
    }
    for (const pv of pr.previews || []) {
      if (!pv.alt || !pv.alt.trim()) errors.push(`${pr.id}: preview "${pv.label}" requires alt`);
      if (pv.kind === 'image') {
        if (!pv.src) errors.push(`${pr.id}: image preview requires src`);
        else if (!/^https:\/\//.test(pv.src) && !fs.existsSync(abs(pv.src))) {
          errors.push(`${pr.id}: missing preview file ${pv.src}`);
        }
        if (pv.anim && !/^https:\/\//.test(pv.anim) && !fs.existsSync(abs(pv.anim))) {
          errors.push(`${pr.id}: missing preview animation ${pv.anim}`);
        }
      }
    }
  }
  for (const item of p.alsoLive || []) {
    if (!item.url || !/^https:\/\//.test(item.url)) errors.push('alsoLive: https url required');
    if (String(item.url || '').includes('github.com/')) errors.push(`alsoLive must not link a repository: ${item.url}`);
    if (!t(item.name) || !t(item.summary)) errors.push('alsoLive: name and summary required');
  }
  const anchors = new Set(['#delivery', '#activity', '#projects', '#experience', '#background', '#experience-automotive', ...p.work.filter((w) => w.group !== 'cad').map((w) => `#experience-${w.id}`), ...p.projects.map((x) => `#project-${x.id}`)]);
  for (const x of p.about.route) if (!anchors.has(x.href)) errors.push(`about "${x.title}": href ${x.href} matches no section`);
  for (const url of collectUrls(p)) if (!/^https:\/\//.test(url)) errors.push(`not https: ${url}`);
  return errors;
}

function collectUrls(p) {
  const urls = new Set([p.basics.url, ...p.basics.profiles.map((x) => x.url)]);
  for (const pr of p.projects) {
    for (const l of pr.links || []) urls.add(l.url);
    if (pr.cvUrl) urls.add(pr.cvUrl);
    for (const pv of pr.previews || []) {
      if (pv.src && /^https:\/\//.test(pv.src)) urls.add(pv.src);
    }
  }
  for (const item of p.alsoLive || []) if (item.url) urls.add(item.url);
  return [...urls];
}

/* ─── Interactive Preview Widgets ─── */

function renderWidget(name) {
  if (name === 'auditline-sim') {
    return `<div class="sim-widget" data-widget="auditline-sim">
            <div class="sim-bar">
              <div class="sim-modes" role="group" aria-label="Auditline enforcement mode">
                <button type="button" class="sim-pill active" data-sim-mode="redact" aria-pressed="true">redact</button>
                <button type="button" class="sim-pill" data-sim-mode="no-go" aria-pressed="false">no-go</button>
                <button type="button" class="sim-pill" data-sim-mode="advisory" aria-pressed="false">advisory</button>
              </div>
              <div class="sim-cases" role="group" aria-label="Sample request">
                <button type="button" class="sim-case active" data-sim-case="secrets" aria-pressed="true">Key + IBAN</button>
                <button type="button" class="sim-case" data-sim-case="injection" aria-pressed="false">Prompt injection</button>
              </div>
            </div>
            <div class="sim-panes">
              <div class="sim-pane">
                <div class="sim-pane-head"><span>Outbound agent payload</span><span class="sim-tag" data-sim-status>HTTP 200 · redacted</span></div>
                <pre class="sim-code" data-sim-out><code>POST /v1/responses  (key: aia-deskhand)
"Refund booking CW-1002 to <mark class="sim-red">[REDACTED:iban_pl]</mark>
 using token <mark class="sim-red">[REDACTED:openai_api_key]</mark>"</code></pre>
              </div>
              <div class="sim-pane">
                <div class="sim-pane-head"><span>audit.jsonl · hash-chained</span><span class="sim-tag sim-tag--ok" data-sim-lat>0.62 ms · chain ok</span></div>
                <pre class="sim-code" data-sim-log><code>{
  "mode": "redact",
  "decision": "forward-redacted",
  "rules": ["iban_pl", "openai_api_key"],
  "upstream_called": true,
  "prev": "sha256:3a1e…9f2b",
  "hash": "sha256:8c4f…d017"
}</code></pre>
              </div>
            </div>
          </div>`;
  }

  if (name === 'wymiar-gate') {
    return `<div class="svg-stage" role="img" aria-label="Wymiar dual-read geometric verification gate: STEP AP242 is measured independently from B-Rep geometry and projected sheet geometry; mismatches refuse release; AI agents over MCP may adjust layout only.">
            <svg viewBox="0 0 760 440" xmlns="http://www.w3.org/2000/svg" class="gate-svg">
              <defs>
                <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" />
                </marker>
              </defs>
              <rect x="20" y="150" width="136" height="82" rx="4" class="g-box" />
              <text x="88" y="182" text-anchor="middle" class="g-title">STEP AP242</text>
              <text x="88" y="203" text-anchor="middle" class="g-sub">3D assembly + PMI</text>
              <text x="88" y="220" text-anchor="middle" class="g-mono">deterministic input</text>

              <path d="M156 176 L212 122" class="g-edge" marker-end="url(#arr)" />
              <path d="M156 206 L212 260" class="g-edge" marker-end="url(#arr)" />

              <rect x="216" y="76" width="174" height="84" rx="4" class="g-box" />
              <text x="303" y="106" text-anchor="middle" class="g-title">Read A · B-Rep</text>
              <text x="303" y="126" text-anchor="middle" class="g-sub">OpenCASCADE faces, holes</text>
              <text x="303" y="144" text-anchor="middle" class="g-mono">source of truth</text>

              <rect x="216" y="222" width="174" height="84" rx="4" class="g-box" />
              <text x="303" y="252" text-anchor="middle" class="g-title">Read B · Sheet</text>
              <text x="303" y="272" text-anchor="middle" class="g-sub">2D projected dimensions</text>
              <text x="303" y="290" text-anchor="middle" class="g-mono">independent re-read</text>

              <path d="M390 118 L442 172" class="g-edge" marker-end="url(#arr)" />
              <path d="M390 264 L442 210" class="g-edge" marker-end="url(#arr)" />

              <rect x="446" y="142" width="124" height="98" rx="4" class="g-box g-box--accent" />
              <text x="508" y="174" text-anchor="middle" class="g-title g-accent">Check Gate</text>
              <text x="508" y="196" text-anchor="middle" class="g-mono">|A − B| ≤ ε</text>
              <text x="508" y="216" text-anchor="middle" class="g-sub">0 invented defaults</text>
              <text x="508" y="232" text-anchor="middle" class="g-sub">all PMI accounted</text>

              <path d="M570 174 L616 116" class="g-edge g-edge--ok" marker-end="url(#arr)" />
              <path d="M570 212 L616 266" class="g-edge g-edge--bad" marker-end="url(#arr)" />

              <rect x="620" y="72" width="124" height="84" rx="4" class="g-box g-box--ok" />
              <text x="682" y="102" text-anchor="middle" class="g-title">Release Pack</text>
              <text x="682" y="122" text-anchor="middle" class="g-sub">ISO + FAI + Quote</text>
              <text x="682" y="140" text-anchor="middle" class="g-mono">signed AP242</text>

              <rect x="620" y="226" width="124" height="84" rx="4" class="g-box g-box--bad" />
              <text x="682" y="256" text-anchor="middle" class="g-title">Refuse Sheet</text>
              <text x="682" y="276" text-anchor="middle" class="g-sub">Blocker report</text>
              <text x="682" y="294" text-anchor="middle" class="g-mono">never released</text>

              <rect x="20" y="346" width="724" height="68" rx="4" class="g-box g-box--dashed" />
              <text x="382" y="372" text-anchor="middle" class="g-mono g-accent">MCP AGENT BOUNDARY</text>
              <text x="382" y="395" text-anchor="middle" class="g-sub">AI agents propose layout via MCP only: never set dimensions or sign off.</text>
            </svg>
          </div>`;
  }

  if (name === 'cairn-cli') {
    return `<div class="sim-widget" data-widget="cairn-cli">
            <div class="sim-bar">
              <div class="sim-modes" role="group" aria-label="Cairn CLI query">
                <button type="button" class="sim-pill active" data-cairn-q="bottleneck" aria-pressed="true">cairn bottleneck</button>
                <button type="button" class="sim-pill" data-cairn-q="refused" aria-pressed="false">unsupported question</button>
              </div>
              <span class="sim-tag sim-tag--ok">1 JSON envelope / call</span>
            </div>
            <div class="sim-panes sim-panes--single">
              <div class="sim-pane">
                <div class="sim-pane-head"><span data-cairn-cmd>$ cairn query --metric extra_cost --format agent-json</span><span class="sim-tag" data-cairn-badge>quotable: true</span></div>
                <pre class="sim-code" data-cairn-out><code>{
  "claim": "Item 22423 incurs 18.00 extra cost before hop 20719",
  "sample_size": 196,
  "basis": "comparable_routes_same_window",
  "quotable": true,
  "evidence_url": "/records?node=22423&amp;next=20719",
  "caveats": ["Excludes 4 jobs missing exit timestamps"],
  "refused_questions": []
}</code></pre>
              </div>
            </div>
          </div>`;
  }
  return '';
}

function renderPreviewStage(pr, eager) {
  const previews = pr.previews || [];
  if (!previews.length) return '';
  const tabs = previews.length > 1
    ? `<div class="pv-tabs" role="tablist" aria-label="${esc(t(pr.name))} views">${previews.map((pv, i) => `<button type="button" class="pv-tab${i === 0 ? ' active' : ''}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-pv-idx="${i}">${esc(pv.label)}</button>`).join('')}</div>`
    : `<span class="pv-label">${esc(previews[0].label)}</span>`;

  const panels = previews.map((pv, i) => {
    const hidden = i === 0 ? '' : ' hidden';
    if (pv.kind === 'interactive') {
      return `<div class="pv-panel" role="tabpanel" data-pv-panel="${i}"${hidden}>${renderWidget(pv.widget)}</div>`;
    }
    const loadAttr = i === 0 ? (eager ? 'loading="eager" fetchpriority="high"' : 'loading="eager"') : 'loading="lazy"';
    const playBtn = pv.anim
      ? `<button type="button" class="pv-play" data-anim-src="${esc(pv.anim)}" data-still-src="${esc(pv.src)}" aria-pressed="false"><span class="pv-play-ic" aria-hidden="true">▶</span> <span class="pv-play-txt">Play walkthrough</span></button>`
      : '';
    return `<div class="pv-panel pv-panel--img" role="tabpanel" data-pv-panel="${i}"${hidden}>
            <img class="pv-img" src="${esc(pv.src)}" width="${pv.width || 1200}" height="${pv.height || 750}" alt="${esc(pv.alt)}" ${loadAttr} decoding="async" data-zoom-src="${esc(pv.src)}" data-zoom-caption="${esc(`${t(pr.name)} — ${pv.label}`)}" />
            <div class="pv-controls">
              ${playBtn}
              <button type="button" class="pv-zoom" aria-label="Expand preview: ${esc(pv.label)}" title="Expand preview">⤢</button>
            </div>
          </div>`;
  }).join('\n          ');

  return `
          <div class="pv-frame" data-pv-group="${esc(pr.id)}">
            <div class="pv-chrome">
              <span class="pv-dots" aria-hidden="true"><i></i><i></i><i></i></span>
              ${tabs}
            </div>
            <div class="pv-viewport">
              ${panels}
            </div>
          </div>`;
}

/* ─── Site regions (index.html) ─── */

function siteRegions(p) {
  const b = p.basics;
  const L = p.labels.en;
  const base = p.meta.canonical;
  const featured = p.projects.filter((x) => x.tier === 'featured');
  const primary = featured.filter((x) => x.layout !== 'secondary');
  const secondary = featured.filter((x) => x.layout === 'secondary');
  const priv = p.projects.filter((x) => x.tier === 'private');
  const earlier = p.projects.filter((x) => x.tier === 'earlier');
  const current = p.work[0];
  const mail = `mailto:${b.email}`;
  const byNet = Object.fromEntries(b.profiles.map((x) => [x.network, x.url]));
  const title = `${b.name} · AI Engineer (LLM, RAG, agents, evals) · Poland`;
  const description = `${t(b.headline)}. ${t(b.availability.text)}.`;

  const person = {
    '@type': 'Person',
    '@id': `${base}#person`,
    name: b.name,
    alternateName: b.asciiName,
    jobTitle: b.label,
    description: t(b.summary),
    url: base,
    email: mail,
    image: abs_url(b.image, base),
    sameAs: b.profiles.map((x) => x.url),
    address: { '@type': 'PostalAddress', addressCountry: b.location.countryCode },
    ...(current.endDate ? {} : { worksFor: { '@type': 'Organization', name: current.company } }),
    ...(b.phone && { telephone: b.phone }),
    hasOccupation: { '@type': 'Occupation', name: b.label, skills: p.skills.slice(0, 4).flatMap((s) => kw(s, 'en')).join(', ') },
    knowsAbout: p.skills.flatMap((s) => kw(s, 'en')),
    knowsLanguage: p.languages.map((l) => ({ '@type': 'Language', name: t(l.language) })),
    alumniOf: p.education.map((e) => ({ '@type': 'CollegeOrUniversity', name: t(e.institution) })),
    award: p.awards.map((a) => t(a.title)),
  };
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'ProfilePage', '@id': `${base}#page`, url: base, name: title, inLanguage: 'en', dateModified: p.meta.updated, mainEntity: { '@id': `${base}#person` } },
      person,
      {
        '@type': 'ItemList',
        '@id': `${base}#projects`,
        name: 'Selected projects',
        itemListElement: featured.map((pr, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: pr.visibility === 'public'
            ? { '@type': 'SoftwareSourceCode', name: t(pr.name), description: t(pr.summary), codeRepository: pr.links[0].url, programmingLanguage: pr.stack[0], author: { '@id': `${base}#person` } }
            : { '@type': 'WebApplication', name: t(pr.name), description: t(pr.summary), url: pr.links[0].url, applicationCategory: 'BusinessApplication', author: { '@id': `${base}#person` } },
        })),
      },
    ],
  };

  const head = `
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="author" content="${esc(b.name)}" />
  <link rel="canonical" href="${base}" />
  <link rel="alternate" type="text/markdown" href="${FILES.mdEn}" title="CV (Markdown)" />
  <link rel="alternate" type="application/json" href="resume.json" title="JSON Resume" />
  <link rel="alternate" type="text/plain" href="llms.txt" title="llms.txt" />
  <meta property="og:type" content="profile" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${base}" />
  <meta property="og:image" content="${abs_url(b.image, base)}" />
  <meta property="profile:first_name" content="Adrian" />
  <meta property="profile:last_name" content="Góra" />
  <meta name="twitter:card" content="summary" />
  <script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>
  `;

  const hero = `
    <section id="top" class="hero">
      <div class="hero-grid">
        <div class="hero-copy">
          <p class="status"><span class="pulse" aria-hidden="true"></span>${esc(t(b.availability.text))}</p>
          <h1 class="hero-name">${esc(b.name)}</h1>
          <p class="hero-role">${esc(b.label)}</p>
          <p class="hero-engagement">${esc(t(b.engagement))}</p>
          <p class="hero-tagline">${esc(t(b.tagline))}</p>
          <div class="hero-cta">
            <a class="btn btn-primary" href="${FILES.pdfEn}" download>CV EN <span class="btn-note">PDF</span></a>
            <a class="btn" href="${mail}">Email</a>
            ${b.phone ? `<a class="btn" href="tel:${esc(b.phone.replace(/\s/g, ''))}">${esc(b.phone)}</a>` : ''}
            ${external(byNet.GitHub, 'GitHub', 'btn btn-ghost')}
            ${external(byNet.LinkedIn, 'LinkedIn', 'btn btn-ghost')}
          </div>
          <p class="hero-alt"><a href="${FILES.pdfPl}" download>CV PL (PDF)</a> · <a href="${FILES.htmlPl}">CV PL online</a> · <a href="#projects">Jump to interactive app previews ↓</a></p>
        </div>
        <aside class="titleblock" aria-label="Profile at a glance">
          <div class="tb-photo"><img src="${esc(b.image)}" alt="Portrait of ${esc(b.name)}" width="600" height="797" /></div>
          <dl class="tb">
            ${b.titleBlock.map((r) => `<div><dt>${esc(r.label)}</dt><dd>${esc(r.value)}</dd></div>`).join('\n            ')}
          </dl>
          <p class="tb-foot"><span>Sheet 1 of 1</span><span>Rev. ${esc(p.meta.updated)}</span></p>
        </aside>
      </div>
    </section>`;

  const { route } = p.about;
  const about = `
    <section id="about" class="about" aria-labelledby="about-title">
      <h2 id="about-title" class="about-label">${esc(p.about.title)}</h2>
      <ol class="route">
        ${route.map((s, i) => `<li class="station${i === route.length - 1 ? ' station--now' : ''}"><a href="${s.href}">
          <span class="st-mark" aria-hidden="true"></span>
          <span class="st-when">${esc(s.when)}</span>
          <span class="st-title">${esc(s.title)}</span>
          <span class="st-text">${esc(s.text)}</span>
        </a></li>`).join('\n        ')}
      </ol>
    </section>`;

  const delivery = `
    <section id="delivery" class="section">
      ${sectionHead('01', current.endDate ? 'Most recent role' : 'Current role', `Built at ${current.company}`,
        `${esc(current.position)}, ${esc(range(current.startDate, current.endDate, 'en', L))}. ${esc(t(current.summary))}`)}
      <ol class="callouts">
        ${current.highlights.map((h, i) => {
          const rel = h.relatedProject ? ` <a class="inline-jump" href="#project-${esc(h.relatedProject)}">Preview below ↓</a>` : '';
          return `<li class="callout">
          <span class="balloon" aria-hidden="true">${i + 1}</span>
          <h3>${esc(t(h.title))}</h3>
          <p>${esc(t(h.text))}${rel}</p>
          ${chips(h.stack)}
        </li>`;
        }).join('\n        ')}
      </ol>
    </section>`;

  const projectCard = (pr, cls, eager = false) => {
    const bullets = pr.bullets ? `<ul class="bullets">${pr.bullets.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    const credit = pr.credit ? `<p class="credit">${esc(pr.credit).replace(/`([^`]+)`/g, '<code>$1</code>')}</p>` : '';
    const badges = [];
    if (pr.visibility !== 'public') badges.push(`<span class="badge">${pr.links?.length ? 'Live demo · private code' : 'Private repo'}</span>`);
    if (pr.ecosystem === 'agent-stack') badges.push('<span class="badge badge--accent">Verified Agent Stack</span>');
    const preview = renderPreviewStage(pr, eager);
    return `<article id="project-${pr.id}" class="project ${cls}">
          <div class="project-head">
            ${badges.length ? `<div class="project-badges">${badges.join('')}</div>` : ''}
            <h3>${esc(t(pr.name))}</h3>
          </div>${preview}
          <p class="project-summary">${esc(t(pr.summary))}</p>
          ${pr.metrics ? `<dl class="metrics">${pr.metrics.map((m) => `<div><dt>${esc(m.value)}</dt><dd>${esc(m.label)}</dd></div>`).join('')}</dl>` : ''}
          ${bullets ? `<details class="fold"><summary>Technical details</summary>${bullets}${credit}</details>` : credit}
          <div class="project-foot">
            ${chips(pr.stack)}
            <div class="project-links">${(pr.links || []).map((l) => renderLink(l)).join('')}</div>
          </div>
        </article>`;
  };

  const projects = `
    <section id="projects" class="section">
      ${sectionHead('02', 'Selected projects', 'Applications & interactive previews',
        'Inspect the working interfaces right here, toggle live views, or open the code and demos directly.')}
      <div class="stack-banner" role="note" aria-label="Connected verified AI agent stack">
        <span class="stack-banner-label">Connected open-source stack</span>
        <div class="stack-flow">
          <a href="#project-deskhand"><strong>Deskhand</strong> <span>Helpdesk agent</span></a>
          <span class="stack-arrow" aria-hidden="true">→</span>
          <a href="#project-auditline"><strong>Auditline</strong> <span>0.6 ms security proxy</span></a>
          <span class="stack-arrow" aria-hidden="true">→</span>
          <a href="#project-intentgauge"><strong>IntentGauge</strong> <span>Regression evals</span></a>
        </div>
      </div>
      <div class="projects-grid projects-primary">
        ${primary.map((pr, i) => projectCard(pr, 'project--primary', i < 2)).join('\n        ')}
      </div>
      <div class="projects-grid projects-secondary">
        ${secondary.map((pr) => projectCard(pr, 'project--secondary', false)).join('\n        ')}
      </div>${alsoLiveBlock(p)}
      <details class="more-projects">
        <summary><span class="more-title">More projects</span><span class="more-meta">${priv.length} private repositories · ${earlier.length} additional projects</span></summary>
        <h3 class="subhead">Private repositories (code shown on a call)</h3>
        <div class="projects-private">
          ${priv.map((pr) => projectCard(pr, 'project--sm', false)).join('\n          ')}
        </div>
        <h3 class="subhead">Additional public projects</h3>
        <ul class="earlier">
          ${earlier.map((pr) => `<li><a href="${esc(pr.links[0].url)}" target="_blank" rel="noopener">${esc(t(pr.name))}</a><span class="earlier-sum">${esc(t(pr.summary))}${pr.links.slice(1).map((l) => ` ${renderLink(l, '')}`).join('')}</span><span class="earlier-stack">${esc(pr.stack.join(' · '))}</span></li>`).join('\n          ')}
        </ul>
      </details>
    </section>`;

  const others = p.work.slice(1).filter((w) => w.group !== 'cad');
  const cad = p.work.filter((w) => w.group === 'cad');
  const experience = `
    <section id="experience" class="section">
      ${sectionHead('03', 'Career', 'Experience')}
      <ol class="timeline">
        <li id="experience-wisniowski" class="tl-item">
          <div class="tl-when">${esc(range(current.startDate, current.endDate, 'en', L))}</div>
          <div class="tl-body">
            <h3>${esc(current.position)} <span class="at">${esc(current.company)}</span></h3>
            <p class="tl-note">${esc(t(current.summary))} <a href="#delivery">See the 5 internal tools above ↑</a>.</p>
          </div>
        </li>
        ${others.map((w) => `<li id="experience-${w.id}" class="tl-item">
          <div class="tl-when">${esc(range(w.startDate, w.endDate, 'en', L))}</div>
          <div class="tl-body">
            <h3>${esc(w.position)} <span class="at">${esc(w.company)}</span></h3>
            <ul>${w.highlights.map((h) => `<li>${esc(t(h.text))}</li>`).join('')}</ul>
          </div>
        </li>`).join('\n        ')}
        <li id="experience-automotive" class="tl-item tl-item--cad">
          <div class="tl-when">${esc(range(cad[cad.length - 1].startDate, cad[0].endDate, 'en', L))}</div>
          <div class="tl-body">
            <h3>Product and CAD engineering <span class="at">${esc(cad.map((w) => w.company).join(' · '))}</span></h3>
            <p class="tl-note">Three and a half years in the automotive supply chain: CATIA V5, Siemens NX, GD&amp;T, BOM and D-FMEA.</p>
            <ul>${cad.map((w) => `<li><strong>${esc(w.position)}, ${esc(w.company)}${w.location ? ` (${esc(w.location)})` : ''}, ${esc(range(w.startDate, w.endDate, 'en', L))}.</strong> ${esc(t(w.highlights[0].text))}</li>`).join('')}</ul>
          </div>
        </li>
      </ol>
    </section>`;

  const skills = `
    <section id="skills" class="section">
      ${sectionHead('04', 'Toolbox', 'Skills')}
      <div class="skill-groups">
        ${p.skills.map((s) => `<div class="skill-group"><h3>${esc(t(s.name))}</h3>${chips(kw(s, 'en'))}</div>`).join('\n        ')}
      </div>
    </section>`;

  const background = `
    <section id="background" class="section">
      ${sectionHead('06', 'Background', 'Education, languages, certificates')}
      <div class="bg-grid">
        <div><h3>${L.education}</h3><ul class="plain">${p.education.map((e) => `<li><strong>${esc(t(e.institution))}</strong><span>${esc(t(e.studyType))}, ${esc(t(e.area))} · ${esc(e.startDate === e.endDate ? e.startDate : `${e.startDate}–${e.endDate}`)}</span></li>`).join('')}</ul></div>
        <div><h3>${L.languages}</h3><ul class="plain">${p.languages.map((l) => `<li><strong>${esc(t(l.language))}</strong><span>${esc(t(l.fluency))}</span></li>`).join('')}</ul></div>
        <div><h3>${L.certificates}</h3><ul class="plain">${p.certificates.map((c) => `<li><strong>${esc(t(c.name))}</strong>${c.issuer ? `<span>${esc(c.issuer)}${c.date ? `, ${esc(c.date)}` : ''}</span>` : ''}</li>`).join('')}</ul></div>
        <div><h3>${L.awards}</h3><ul class="plain">${p.awards.map((a) => `<li><strong>${esc(t(a.title))}</strong><span>${esc(a.date)}</span></li>`).join('')}${p.publications.map((x) => `<li><strong>${esc(x.name)}</strong><span>${esc(t(x.role))}</span></li>`).join('')}</ul></div>
      </div>
    </section>`;

  const recruiters = `
    <section id="recruiters" class="section">
      ${sectionHead('07', 'For recruiters', 'Quick facts', 'Everything a screening call usually asks, in one place.')}
      <div class="recruit-grid">
        <dl class="facts">
          <div><dt>Target roles</dt><dd>${esc(b.targetRoles.join(' · '))}</dd></div>
          <div><dt>${L.availability}</dt><dd>${esc(t(b.availability.text))}</dd></div>
          <div><dt>Location and mode</dt><dd>${esc(t(b.location.region))} · ${esc(t(b.workMode))}</dd></div>
          <div><dt>Contract</dt><dd>${esc(t(b.contract))}</dd></div>
          <div><dt>Languages</dt><dd>${esc(p.languages.map((l) => `${t(l.language)} — ${t(l.fluency)}`).join(' · '))}</dd></div>
          <div><dt>Contact</dt><dd><a href="${mail}">${esc(b.email)}</a>${b.phone ? ` · <a href="tel:${esc(b.phone.replace(/\s/g, ''))}">${esc(b.phone)}</a>` : ''} · <a href="${esc(byNet.GitHub)}" target="_blank" rel="noopener">GitHub</a> · <a href="${esc(byNet.LinkedIn)}" target="_blank" rel="noopener">LinkedIn</a></dd></div>
        </dl>
        <div class="machine">
          <h3>Machine-readable versions</h3>
          <p>The same profile as files, for applicant tracking systems and AI assistants.</p>
          <ul class="files">
            <li><a href="${FILES.pdfEn}" download><code>CV-EN.pdf</code></a><span>Print CV, English (2 A4 pages)</span></li>
            <li><a href="${FILES.pdfPl}" download><code>CV-PL.pdf</code></a><span>Print CV, Polish (2 A4 pages)</span></li>
            <li><a href="${FILES.mdEn}"><code>/cv.md</code></a><span>Full CV in Markdown</span></li>
            <li><a href="${FILES.mdPl}"><code>/cv.pl.md</code></a><span>CV po polsku, Markdown</span></li>
            <li><a href="resume.json"><code>/resume.json</code></a><span>JSON Resume 1.0 schema</span></li>
            <li><a href="llms.txt"><code>/llms.txt</code></a><span>Summary for language models</span></li>
          </ul>
        </div>
      </div>
      <div class="cta-band">
        <p>Hiring for an AI engineering role? Send a note and I will share a brief walkthrough of the most relevant system.</p>
        <a class="btn btn-primary" href="${mail}">Email me</a>
      </div>
    </section>`;

  const footer = `
  <footer class="footer">
    <span>© ${p.meta.updated.slice(0, 4)} ${esc(b.name)} · generated from <a href="https://github.com/adagora/adagora.github.io/blob/master/data/profile.json" target="_blank" rel="noopener">data/profile.json</a> · updated ${esc(p.meta.updated)}</span>
    <span class="footer-links"><a href="${mail}">Email</a>${b.profiles.map((x) => external(x.url, x.network, '')).join('')}</span>
  </footer>
  <dialog id="lightbox" class="lightbox" aria-label="Expanded application preview">
    <div class="lightbox-head">
      <p class="lightbox-cap" id="lightbox-cap"></p>
      <button type="button" class="lightbox-close" id="lightbox-close" aria-label="Close preview">✕</button>
    </div>
    <img id="lightbox-img" alt="" />
  </dialog>`;

  return { head, hero, about, delivery, projects, experience, skills, activity: activitySection(), background, recruiters, footer };
}

function alsoLiveBlock(p) {
  const items = p.alsoLive || [];
  if (!items.length) return '';
  return `
      <div class="also-live">
        <h3 class="also-live-title">Also live (WebGL side projects)</h3>
        <ul class="also-live-list">
          ${items.map((item) => `<li><a href="${esc(item.url)}" target="_blank" rel="noopener">${esc(t(item.name))} <span aria-hidden="true">↗</span></a><span class="also-live-sum">${esc(t(item.summary))}</span></li>`).join('\n          ')}
        </ul>
      </div>`;
}

function readJson(rel) {
  try { return JSON.parse(fs.readFileSync(abs(rel), 'utf8')); }
  catch { return null; }
}

const HEAT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function heatLevel(count) {
  const stops = [0, 1, 3, 6, Infinity];
  return Math.min(4, stops.findIndex((n) => count <= n));
}
function fmtIso(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getUTCDate()} ${HEAT_MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
function grouped(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

function heatmapCells(days) {
  const keys = Object.keys(days || {}).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort();
  if (!keys.length) return [];
  const start = new Date(`${keys[0]}T00:00:00Z`);
  const end = new Date(`${keys[keys.length - 1]}T00:00:00Z`);
  const aligned = new Date(start);
  aligned.setUTCDate(aligned.getUTCDate() - aligned.getUTCDay());
  const cells = [];
  for (let d = new Date(aligned); d.getTime() <= end.getTime(); d.setUTCDate(d.getUTCDate() + 1)) {
    const key = d.toISOString().slice(0, 10);
    if (key < keys[0]) cells.push({ pad: true });
    else cells.push({ key, count: days[key] || 0, level: heatLevel(days[key] || 0) });
  }
  while (cells.length % 7 !== 0) cells.push({ pad: true });
  return cells;
}

function capFeed(items, maxPerRepo = 2, limit = 16) {
  const sorted = [...(items || [])].sort((a, b) => new Date(b.date) - new Date(a.date));
  const seen = new Set();
  const counts = new Map();
  const out = [];
  for (const item of sorted) {
    if (item.private === true) continue;
    const key = item.sha ? `sha:${item.sha}` : `${item.type || 'commit'}|${item.repo}|${item.date}|${item.message || item.title || ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const repo = item.repo || '';
    const n = counts.get(repo) || 0;
    if (n >= maxPerRepo) continue;
    counts.set(repo, n + 1);
    out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}

const ICON_COMMIT = '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M11.93 8.5a4.002 4.002 0 0 1-7.86 0H.75a.75.75 0 0 1 0-1.5h3.32a4.002 4.002 0 0 1 7.86 0h3.32a.75.75 0 0 1 0 1.5H11.93zm-3.93-2.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>';
const ICON_PR = '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854v2.396h.775c1.766 0 3.225 1.312 3.225 2.93v3.188a2.251 2.251 0 1 1-1.5 0V6.18c0-.552-.492-.854-1.225-.854H10v2.396a.25.25 0 0 1-.427.177L7.177 5.427a.25.25 0 0 1 0-.354z"/></svg>';

function activitySection() {
  const stats = readJson('data/commit-stats.json');
  const feed = readJson('data/recent-activity.json');
  assertActivitySafe(feed?.items || []);
  const days = stats?.days && typeof stats.days === 'object' ? stats.days : {};
  const cells = heatmapCells(days);
  const dayKeys = Object.keys(days).sort();
  const total = dayKeys.reduce((sum, key) => sum + (Number(days[key]) || 0), 0);
  const months = new Map();
  for (const key of dayKeys) {
    const month = key.slice(0, 7);
    months.set(month, (months.get(month) || 0) + (Number(days[key]) || 0));
  }
  const weeks = Math.max(1, cells.length / 7);
  const monthLabels = [];
  let lastMonth = -1;
  for (let i = 0; i < cells.length; i += 7) {
    const sample = cells.slice(i, i + 7).find((c) => !c.pad);
    if (!sample) continue;
    const month = Number(sample.key.slice(5, 7)) - 1;
    if (month !== lastMonth) {
      monthLabels.push({ col: i / 7 + 1, text: HEAT_MONTHS[month] });
      lastMonth = month;
    }
  }
  const grid = cells.map((c) => c.pad
    ? '<span class="heat-cell heat-cell--pad"></span>'
    : `<span class="heat-cell l${c.level}" title="${esc(`${c.key}: ${c.count} commit${c.count === 1 ? '' : 's'}`)}"></span>`).join('');
  const monthRow = monthLabels.map((m) => `<span style="grid-column:${m.col}">${m.text}</span>`).join('');
  const monthTable = [...months].map(([month, count]) => {
    const [y, m] = month.split('-');
    const label = `${HEAT_MONTHS[Number(m) - 1]} ${y}`;
    return `<tr><th scope="row">${label}</th><td>${grouped(count)}</td></tr>`;
  }).join('');
  const periodRange = dayKeys.length ? `${fmtIso(dayKeys[0])} to ${fmtIso(dayKeys[dayKeys.length - 1])}` : 'the recorded period';
  const generated = feed?.generated || stats?.generated;
  const items = capFeed(feed?.items);
  const renderRow = (item) => {
    const isPr = item.type === 'pr';
    const text = esc(isPr ? item.title : item.message);
    const url = typeof item.url === 'string' && item.url.startsWith('https://') ? item.url : '';
    const title = url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${text}</a>` : text;
    const repo = esc(String(item.repo || '').replace(/^adagora\//, ''));
    return `<div class="shipstream-item">
          <span class="shipstream-icon ${isPr ? 'pr' : 'commit'}">${isPr ? ICON_PR : ICON_COMMIT}</span>
          <div>
            <div class="shipstream-title">${title}</div>
            <div class="shipstream-meta">
              <span>${repo}</span>
              ${isPr ? '<span class="shipstream-badge merged">merged</span>' : ''}
              <span>${esc(fmtIso(item.date))}</span>
            </div>
          </div>
        </div>`;
  };
  const topRows = items.slice(0, 4).map(renderRow).join('\n        ');
  const moreRows = items.length > 4
    ? `\n        <details class="activity-more"><summary>More public commits (${items.length - 4})</summary>\n        ${items.slice(4).map(renderRow).join('\n        ')}\n        </details>`
    : '';
  const empty = '<div class="shipstream-empty">No recent public commits in the latest snapshot. <a href="https://github.com/adagora?tab=overview">View public activity on GitHub</a>.</div>';

  return `
    <section id="activity" class="section" data-static="true">
      <header class="section-head">
        <p class="kicker"><span class="sheet">05</span>Proof of work</p>
        <h2>Commit activity</h2>
        <p class="lede">Daily commit counts across public and private repositories, refreshed by GitHub Actions. Recent work below lists public repositories only.</p>
      </header>
      <div class="panel graph-panel">
        <div class="graph-header">
          <span class="graph-title">Commit log</span>
          <span class="graph-total"><strong>${grouped(total)}</strong> commits in the last 12 months</span>
        </div>
        <p class="graph-hint" id="graph-hint">One cell is one day. Darker cells are busier days.</p>
        <div class="heatmap" style="--weeks:${weeks}" role="img" aria-label="Daily commits from ${esc(periodRange)}">
          <div class="heatmap-months" aria-hidden="true">${monthRow}</div>
          <div class="heatmap-dow" aria-hidden="true"><span></span><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span></div>
          <div class="heatmap-grid" aria-hidden="true">${grid}</div>
        </div>
        <div class="graph-legend">
          <span>Less</span>
          <span class="swatch l0"></span><span class="swatch l1"></span><span class="swatch l2"></span><span class="swatch l3"></span><span class="swatch l4"></span>
          <span>More</span>
          ${stats?.repoCount ? `<span class="graph-source">across ${esc(String(stats.repoCount))} repositories</span>` : ''}
        </div>
        <p id="graph-summary" role="status">${grouped(total)} commits from ${esc(periodRange)}. Includes aggregate private counts; monthly totals below.</p>
        <details class="monthly-activity"><summary>Monthly totals</summary><table><caption>Commits by month, including partial months</caption><thead><tr><th scope="col">Month</th><th scope="col">Commits</th></tr></thead><tbody>${monthTable}</tbody></table></details>
      </div>
      <div class="panel shipstream">
        <div class="shipstream-head">
          <h3>Recent public work</h3>
          <span class="shipstream-footer">${generated ? `Updated ${esc(fmtIso(generated))} by GitHub Actions` : ''}</span>
        </div>
        <div class="shipstream-feed" id="shipstream-feed" data-static="true">
          ${items.length ? topRows + moreRows : empty}
        </div>
      </div>
    </section>`;
}

function assertActivitySafe(items) {
  for (const item of items) {
    if (item.private === true) {
      throw new Error(`refusing to publish private activity item from ${item.repo}`);
    }
    for (const key of ['files', 'patch', 'diff', 'filename']) {
      if (key in item) throw new Error(`activity item exposes ${key}`);
    }
  }
}

function fillRegions(html, regions) {
  for (const [name, content] of Object.entries(regions)) {
    const re = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?\\n([ \\t]*)<!-- /build:${name} -->`);
    if (!re.test(html)) throw new Error(`index.html has no <!-- build:${name} --> region`);
    html = html.replace(re, (_, open, indent) => `${open}${content.trimEnd()}\n${indent}<!-- /build:${name} -->`);
  }
  return html;
}

/* ─── CV (print HTML) ─── */

function cvProjects(p, variant) {
  const ids = variant?.projects;
  const list = ids ? ids.map((id) => p.projects.find((x) => x.id === id)).filter(Boolean) : p.projects.filter((x) => x.cv);
  return list;
}

function sortByFocus(items, focus) {
  if (!focus?.length) return items;
  const score = (x) => (x.tags || []).filter((tag) => focus.includes(tag)).length;
  return items.map((x, i) => [x, i]).sort((a, b) => score(b[0]) - score(a[0]) || a[1] - b[1]).map(([x]) => x);
}

function cvHtml(p, lang, variant) {
  const b = p.basics;
  const L = p.labels[lang];
  const css = fs.readFileSync(abs('css/cv.css'), 'utf8');
  const showPhoto = variant?.photo !== false;
  const img = abs(b.image);
  const photo = showPhoto && fs.existsSync(img) ? `data:image/jpeg;base64,${fs.readFileSync(img).toString('base64')}` : '';
  const byNet = Object.fromEntries(b.profiles.map((x) => [x.network, x.url]));
  const strip = (u) => u.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
  const focus = variant?.focusTags;
  const current = p.work[0];
  const rest = p.work.slice(1).filter((w) => w.group !== 'cad');
  const cad = p.work.filter((w) => w.group === 'cad');
  const projects = sortByFocus(cvProjects(p, variant), focus);
  const stackLabel = lang === 'pl' ? 'Technologie' : 'Tech';
  const linkText = (u) => {
    const m = strip(u).match(/^(github\.com\/[^/]+\/[^/]+)\/tree\/.*\/([^/]+\/[^/]+)$/);
    return m ? `${m[1]} (${m[2]})` : strip(u).replace(/\?.*$/, '');
  };

  const jobStack = (list) => (list?.length ? `<p class="job-stack"><span>${stackLabel}:</span> ${esc(list.join(', '))}</p>` : '');
  const job = (w, bullets) => `<div class="job">
      <div class="job-head"><h3>${esc(w.position)} <span>· ${esc(w.company)}</span></h3><span class="when">${esc(range(w.startDate, w.endDate, lang, L))}</span></div>
      ${bullets.length ? `<ul>${bullets.map((h) => `<li>${esc(t(h.cvText ?? h.text, lang))}</li>`).join('')}</ul>` : ''}
      ${jobStack(w.stack)}
    </div>`;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(b.name)} · CV${lang === 'pl' ? ' (PL)' : ''}</title>
<meta name="description" content="${esc(t(b.headline, lang))}" />
<link rel="canonical" href="${p.meta.canonical}${lang === 'pl' ? FILES.htmlPl : 'cv/'}" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet" />
<style>
${css}</style>
</head>
<body>
<main class="sheet">
  <header class="cv-head">
    <div class="cv-head-copy">
      <h1>${esc(b.name)}</h1>
      <p class="headline">${esc(t(b.headline, lang))}</p>
      <p class="contact">
        <a href="mailto:${esc(b.email)}">${esc(b.email)}</a>${b.phone ? ` · <a href="tel:${esc(b.phone.replace(/\s/g, ''))}">${esc(b.phone)}</a>` : ''}<br />
        <a href="${esc(b.url)}">${esc(strip(b.url))}</a> ·
        <a href="${esc(byNet.GitHub)}">${esc(strip(byNet.GitHub))}</a> ·
        <a href="${esc(byNet.LinkedIn)}">${esc(strip(byNet.LinkedIn))}</a>
      </p>
      <p class="avail">${esc(t(b.engagement, lang))} · ${esc(t(b.availability.short, lang))}</p>
    </div>
    ${photo ? `<img class="photo" src="${photo}" alt="${esc(b.name)}" />` : ''}
  </header>

  <section>
    <h2>${L.profile}</h2>
    <p class="summary">${esc(t(variant?.summary ?? b.summary, lang))}</p>
  </section>

  <section>
    <h2>${L.experience}</h2>
    <div class="job">
      <div class="job-head"><h3>${esc(current.position)} <span>· ${esc(current.company)}</span></h3><span class="when">${esc(range(current.startDate, current.endDate, lang, L))}</span></div>
      <p class="job-sum">${esc(t(current.summary, lang))}</p>
      <ul>${sortByFocus(current.highlights, focus).map((h) => `<li><strong>${esc(t(h.title, lang))}:</strong> ${esc(t(h.cvText ?? h.text, lang))}</li>`).join('')}</ul>
      ${jobStack(current.stack)}
    </div>
    ${rest.map((w) => job(w, w.highlights)).join('\n    ')}
    <div class="job page-two-start">
      <div class="job-head"><h3>${L.earlierCad} <span>· ${esc(cad.map((w) => w.company).join(', '))}</span></h3><span class="when">${esc(range(cad[cad.length - 1].startDate, cad[0].endDate, lang, L))}</span></div>
      <ul>${cad.map((w) => `<li><strong>${esc(w.position)}, ${esc(w.company)}.</strong> ${esc(t(w.highlights[0].cvText ?? w.highlights[0].text, lang))}</li>`).join('')}</ul>
      ${jobStack(lang === 'pl' ? ['CATIA V5', 'Siemens NX', 'GD&T', 'BOM', 'D-FMEA', 'Tworzywa sztuczne'] : ['CATIA V5', 'Siemens NX', 'GD&T', 'BOM', 'D-FMEA', 'Plastics'])}
    </div>
  </section>

  <section>
    <h2>${L.projects}</h2>
    ${projects.map((pr) => {
      const targetUrl = pr.cvUrl || pr.links?.[0]?.url;
      return `<div class="proj">
      <div class="proj-head">
        <h3>${esc(t(pr.name, lang))}</h3>
        ${targetUrl ? `<a class="proj-link" href="${esc(targetUrl)}">${esc(linkText(targetUrl))}</a>` : ''}
      </div>
      <p>${pr.cvSummary ? esc(t(pr.cvSummary, lang)) : esc(t(pr.summary, lang))} ${cvStackLine(pr)}</p>
    </div>`;
    }).join('\n    ')}
    <p class="more">${L.allProjects}: <a href="${esc(b.url)}#projects">${esc(strip(b.url))}/#projects</a></p>
  </section>

  <section class="avoid-break">
    <h2>${L.skills}</h2>
    <dl class="skills">
      ${p.skills.filter((s) => s.cv !== false).map((s) => `<div><dt>${esc(t(s.name, lang))}</dt><dd>${esc(kw(s, lang).join(', '))}</dd></div>`).join('\n      ')}
    </dl>
  </section>

  <section class="avoid-break">
    <h2>${L.education}</h2>
    <ul class="edu-list">${p.education.map((e) => `<li><span class="edu-main"><strong>${esc(t(e.studyType, lang))}, ${esc(t(e.area, lang))}</strong> · ${esc(t(e.institution, lang))}</span><span class="when">${esc(e.startDate === e.endDate ? e.startDate : `${e.startDate}–${e.endDate}`)}</span></li>`).join('')}</ul>
  </section>

  <section class="avoid-break">
    <h2>${L.additional}</h2>
    <dl class="meta-rows">
      <div><dt>${L.languages}</dt><dd>${p.languages.map((l) => `<strong>${esc(t(l.language, lang))}</strong> ${esc(t(l.fluency, lang))}`).join(' · ')}</dd></div>
      <div><dt>${L.certificates}</dt><dd>${p.certificates.filter((c) => c.cv !== false).map((c) => `${esc(t(c.name, lang))}${c.issuer ? `, ${esc(c.issuer)}` : ''}${c.date ? ` (${esc(c.date)})` : ''}`).join(' · ')}</dd></div>
      <div><dt>${L.awards}</dt><dd>${[...p.awards.map((a) => `${esc(t(a.title, lang))} (${esc(a.date)})`), ...p.publications.map((x) => `${esc(t(x.role, lang))}: <em>${esc(x.name)}</em>`)].join(' · ')}</dd></div>
    </dl>
  </section>

  <p class="consent">${esc(L.consent)}</p>
</main>
</body>
</html>
`;
}

/* ─── Markdown CV ─── */

function cvMarkdown(p, lang, variant) {
  const b = p.basics;
  const L = p.labels[lang];
  const isPl = lang === 'pl';
  const focus = variant?.focusTags;
  const current = p.work[0];
  const out = [];
  const push = (...lines) => out.push(...lines);

  push(`# ${b.name}`, '', t(b.headline, lang), '');
  push(`- Email: ${b.email}${b.phone ? ` · ${isPl ? 'Telefon' : 'Phone'}: ${b.phone}` : ''}`);
  push(`- ${L.portfolio}: ${b.url}`);
  for (const x of b.profiles) push(`- ${x.network}: ${x.url}`);
  push(`- ${isPl ? 'Lokalizacja' : 'Location'}: ${t(b.location.region, lang)} · ${t(b.workMode, lang)}`);
  push(`- ${L.availability}: ${t(b.availability.text, lang)}`);
  push(`- ${isPl ? 'Forma współpracy' : 'Contract'}: ${t(b.contract, lang)}`);
  push(`- ${isPl ? 'Szukane role' : 'Target roles'}: ${b.targetRoles.join(', ')}`, '');

  push(`## ${L.profile}`, '', t(variant?.summary ?? b.summary, lang), '');

  const jobMd = (w) => {
    push(`### ${w.position} · ${w.company}${w.location ? `, ${w.location}` : ''} (${range(w.startDate, w.endDate, lang, L)})`, '');
    if (w.summary) push(t(w.summary, lang), '');
    const hl = w === current ? sortByFocus(w.highlights, focus) : w.highlights;
    for (const h of hl) push(h.title ? `- **${t(h.title, lang)}:** ${t(h.text, lang)}` : `- ${t(h.text, lang)}`);
    if (w.stack?.length) push(`- **${isPl ? 'Technologie' : 'Tech'}:** ${w.stack.join(', ')}`);
    push('');
  };

  push(`## ${L.experience}`, '');
  for (const w of p.work) jobMd(w);

  push(`## ${L.projects}`, '');
  const featured = variant?.projects ? cvProjects(p, variant) : p.projects.filter((x) => x.tier === 'featured');
  for (const pr of sortByFocus(featured, focus)) {
    push(`### ${t(pr.name, lang)}`, '');
    push(t(pr.summary, lang), '');
    if (pr.bullets && !isPl) { for (const x of pr.bullets) push(`- ${x}`); push(''); }
    push(`${isPl ? 'Technologie' : 'Stack'}: ${pr.stack.join(', ')}`);
    if (pr.links?.[0]) push(`${pr.visibility === 'public' ? (isPl ? 'Kod' : 'Code') : linkLabel(pr.links[0], lang)}: ${pr.links[0].url}`);
    push('');
  }
  push(`### ${isPl ? 'Prywatne repozytoria (kod do pokazania na rozmowie)' : 'Private repositories (code shown on request)'}`, '');
  for (const pr of p.projects.filter((x) => x.tier === 'private')) {
    const linkBit = pr.links?.[0] ? ` (${linkLabel(pr.links[0], lang)}: ${pr.links[0].url})` : '';
    push(`- ${t(pr.name, lang)}: ${t(pr.summary, lang)} [${pr.stack.join(', ')}]${linkBit}`);
  }
  push('', `### ${isPl ? 'Dodatkowe projekty publiczne' : 'Additional public projects'}`, '');
  for (const pr of p.projects.filter((x) => x.tier === 'earlier')) {
    push(`- [${t(pr.name, lang)}](${pr.links[0].url}): ${t(pr.summary, lang)} (${pr.stack.join(', ')})${pr.links.slice(1).map((l) => ` ${linkLabel(l, lang)}: ${l.url}`).join('')}`);
  }
  push('');

  push(`## ${L.skills}`, '');
  for (const s of p.skills.filter((x) => x.cv !== false)) push(`- ${t(s.name, lang)}: ${kw(s, lang).join(', ')}`);
  push('', `## ${L.education}`, '');
  for (const e of p.education) push(`- ${t(e.studyType, lang)}, ${t(e.area, lang)}, ${t(e.institution, lang)} (${e.startDate === e.endDate ? e.startDate : `${e.startDate}–${e.endDate}`})`);
  push('', `## ${L.languages}`, '');
  for (const l of p.languages) push(`- ${t(l.language, lang)}: ${t(l.fluency, lang)}`);
  push('', `## ${L.certificates}`, '');
  for (const c of p.certificates.filter((x) => x.cv !== false)) push(`- ${t(c.name, lang)}${c.issuer ? `, ${c.issuer}` : ''}${c.date ? ` (${c.date})` : ''}`);
  push('', `## ${L.awards}`, '');
  for (const a of p.awards) push(`- ${t(a.title, lang)} (${a.date})`);
  for (const x of p.publications) push(`- ${t(x.role, lang)}: ${x.name}`);
  push('', '---', '', L.consent, '');
  return out.join('\n');
}

/* ─── JSON Resume, llms.txt, sitemap, robots ─── */

function resumeJson(p) {
  const b = p.basics;
  const base = p.meta.canonical;
  const out = {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: b.name,
      label: t(b.headline),
      image: abs_url(b.image, base),
      email: b.email,
      ...(b.phone && { phone: b.phone }),
      url: b.url,
      summary: t(b.summary),
      location: { countryCode: b.location.countryCode, region: t(b.location.region) },
      profiles: b.profiles,
    },
    work: p.work.map((w) => ({
      name: w.company,
      position: w.position,
      ...(w.location && { location: w.location }),
      startDate: w.startDate,
      ...(w.endDate && { endDate: w.endDate }),
      ...(w.summary && { summary: t(w.summary) }),
      highlights: w.highlights.map((h) => t(h.text)),
    })),
    education: p.education.map((e) => ({ institution: t(e.institution), area: t(e.area), studyType: t(e.studyType), startDate: e.startDate, endDate: e.endDate })),
    awards: p.awards.map((a) => ({ title: t(a.title), date: a.date })),
    certificates: p.certificates.map((c) => ({ name: t(c.name), ...(c.issuer && { issuer: c.issuer }), ...(c.date && { date: c.date }) })),
    publications: p.publications.map((x) => ({ name: x.name })),
    skills: p.skills.map((s) => ({ name: t(s.name), keywords: kw(s, 'en') })),
    languages: p.languages.map((l) => ({ language: t(l.language), fluency: t(l.fluency) })),
    projects: p.projects.filter((x) => x.tier === 'featured').map((x) => ({
      name: t(x.name),
      description: t(x.summary),
      ...(x.bullets && { highlights: x.bullets }),
      keywords: x.stack,
      ...(x.cvUrl ? { url: x.cvUrl } : x.links ? { url: x.links[0].url } : {}),
      type: x.visibility === 'public' ? 'public repository' : x.links ? 'live demo, private repository' : 'private repository',
    })),
    meta: {
      canonical: `${base}resume.json`,
      version: 'v1.0.0',
      lastModified: p.meta.updated,
      availability: t(b.availability.text),
      workMode: t(b.workMode),
      contract: t(b.contract),
      targetRoles: b.targetRoles,
    },
  };
  return `${JSON.stringify(out, null, 2)}\n`;
}

function llmsTxt(p) {
  const b = p.basics;
  const base = p.meta.canonical;
  const current = p.work[0];
  const pub = p.projects.filter((x) => x.tier === 'featured');
  const lines = [
    `# ${b.name}`,
    '',
    `> ${b.label} in ${t(b.location.region)} building reliable AI systems, RAG, agents and evals for engineering and operations. TypeScript, Python, Go. ${t(b.availability.text)}. ${t(b.workMode)}. ${t(b.contract)}.`,
    '',
    'Key facts:',
    '',
    `- Most recent role: ${current.position} at ${current.company}, ${range(current.startDate, current.endDate, 'en', p.labels.en)}. ${t(current.summary)}`,
    `- Built there: ${current.highlights.map((h) => t(h.title)).join('; ')}.`,
    '- Earlier: four years of TypeScript and React (fintech, web3, React Native), three and a half years of automotive CAD engineering (CATIA V5, Siemens NX, GD&T, D-FMEA).',
    `- Path: ${p.about.route.map((s) => `${s.when}: ${s.title}`).join('; ')}.`,
    `- Languages: ${p.languages.map((l) => `${t(l.language)}: ${t(l.fluency)}`).join('; ')}.`,
    `- Target roles: ${b.targetRoles.join(', ')}.`,
    `- Contact: ${b.email}${b.phone ? ` · ${b.phone}` : ''} · ${b.profiles.map((x) => x.url).join(' · ')}`,
    '',
    '## CV',
    '',
    `- [CV PDF, English](${base}${FILES.pdfEn})`,
    `- [CV PDF, Polish](${base}${FILES.pdfPl})`,
    `- [CV in Markdown, English](${base}${FILES.mdEn}): full experience, projects, skills, education`,
    `- [CV in Markdown, Polish](${base}${FILES.mdPl}): the same CV in Polish`,
    `- [JSON Resume](${base}resume.json): structured data, JSON Resume 1.0 schema`,
    '',
    '## Selected projects',
    '',
    ...pub.map((x) => `- [${t(x.name)}](${x.cvUrl || x.links[0].url})${x.visibility === 'public' ? '' : ' (live demo, code private)'}: ${t(x.summary)}`),
    '',
    '## Optional',
    '',
    `- [Portfolio page](${base}): interactive previews of Wymiar, Auditline, IntentGauge, Cairn, Deskhand and PDF-Insight`,
    ...b.profiles.map((x) => `- [${x.network}](${x.url})`),
    '',
  ];
  return lines.join('\n');
}

function sitemap(p) {
  const base = p.meta.canonical;
  const pages = ['', FILES.htmlEn.replace('index.html', ''), FILES.htmlPl, FILES.mdEn, FILES.mdPl, 'resume.json', 'llms.txt'];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((x) => `  <url><loc>${base}${x}</loc><lastmod>${p.meta.updated}</lastmod></url>`).join('\n')}
</urlset>
`;
}

const robots = (p) => `User-agent: *\nAllow: /\n\nSitemap: ${p.meta.canonical}sitemap.xml\n`;

/* ─── Link check (network) ─── */

async function checkLinks(p) {
  let bad = 0;
  for (const url of collectUrls(p)) {
    let status;
    const timeoutMs = isRenderUrl(url) ? 45000 : 20000;
    try {
      let res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) });
      if (res.status >= 400) res = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) });
      status = res.status;
    } catch {
      try {
        const res = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) });
        status = res.status;
      } catch (e) { status = e.name; }
    }
    const ok = status === 200 || status === 999 || (isRenderUrl(url) && status === 503);
    if (!ok) bad++;
    console.log(`${ok ? 'ok ' : 'BAD'} ${status} ${url}`);
  }
  return bad;
}

/* ─── Main ─── */

function outputs(profile) {
  const p = withLang(profile, 'en');
  const pl = withLang(profile, 'pl');
  const index = fillRegions(fs.readFileSync(abs('index.html'), 'utf8'), siteRegions(p)).replace(/[ \t]+$/gm, '');
  return {
    'index.html': index,
    [FILES.htmlEn]: cvHtml(p, 'en'),
    [FILES.htmlPl]: cvHtml(pl, 'pl'),
    [FILES.mdEn]: cvMarkdown(p, 'en'),
    [FILES.mdPl]: cvMarkdown(pl, 'pl'),
    'resume.json': resumeJson(p),
    'llms.txt': llmsTxt(p),
    'sitemap.xml': sitemap(p),
    'robots.txt': robots(p),
  };
}

async function main() {
  const profile = JSON.parse(fs.readFileSync(abs('data/profile.json'), 'utf8'));
  const errors = validate(profile);
  if (errors.length) {
    console.error(`data/profile.json is invalid:\n  ${errors.join('\n  ')}`);
    process.exit(1);
  }

  const variantPath = arg('--variant');
  if (variantPath) {
    const vp = path.resolve(variantPath);
    const v = JSON.parse(fs.readFileSync(vp, 'utf8'));
    const lang = v.lang || 'en';
    const merged = withLang(deepMerge(profile, v.overrides || {}), lang);
    const name = v.outName || `Adrian-Gora-CV-${lang.toUpperCase()}`;
    const dir = path.dirname(vp);
    fs.writeFileSync(path.join(dir, `${name}.html`), cvHtml(merged, lang, v));
    fs.writeFileSync(path.join(dir, `${name}.md`), cvMarkdown(merged, lang, v));
    console.log(`wrote ${path.relative(ROOT, path.join(dir, name))}.{html,md}; print with: node scripts/cv-pdf.js ${path.relative(ROOT, path.join(dir, `${name}.html`))}`);
    return;
  }

  const files = outputs(profile);
  if (has('--check')) {
    const stale = Object.entries(files).filter(([f, c]) => !fs.existsSync(abs(f)) || fs.readFileSync(abs(f), 'utf8') !== c).map(([f]) => f);
    if (!process.env.CI) {
      for (const [html, pdf] of [[FILES.htmlEn, FILES.pdfEn], [FILES.htmlPl, FILES.pdfPl]]) {
        if (!fs.existsSync(abs(pdf)) || fs.statSync(abs(pdf)).mtimeMs < fs.statSync(abs(html)).mtimeMs) console.warn(`warn: ${pdf} is older than ${html}; run npm run cv:pdf`);
      }
    }
    if (stale.length) {
      console.error(`stale outputs (run npm run build):\n  ${stale.join('\n  ')}`);
      process.exit(1);
    }
    console.log('all outputs match data/profile.json');
  } else {
    const changed = Object.entries(files).filter(([f, c]) => !fs.existsSync(abs(f)) || fs.readFileSync(abs(f), 'utf8') !== c);
    for (const [f, c] of changed) {
      fs.mkdirSync(path.dirname(abs(f)), { recursive: true });
      fs.writeFileSync(abs(f), c);
    }
    console.log(changed.length ? `wrote ${changed.map(([f]) => f).join(', ')}` : 'no changes');
    if (changed.some(([f]) => f.startsWith('cv/'))) console.log('CV changed: run npm run cv:pdf');
  }

  if (has('--links')) {
    const bad = await checkLinks(profile);
    if (bad) { console.error(`${bad} link(s) failed`); process.exit(1); }
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
