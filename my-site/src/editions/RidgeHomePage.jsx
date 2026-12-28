import { useState, useEffect, useRef, Fragment } from 'react';
import ParticlesBackground from '../components/ParticlesBackground.jsx';
import HeatMiniDemo from '../projects/heat2d/HeatMiniDemo.jsx';
// TODO: Re-enable ProjectMiniPreview once remaining mini demos are finished
import {
  PROFILE,
  PHOTOS,
  NATURE_GALLERY,
  SKILLS_GROUPS,
  EXPERIENCES,
  PROJECTS,
  EDUCATIONS,
} from './portfolioData.js';
import './RidgeHomePage.css';

const ALL_THEMES = [
  { id: 'dark', label: 'Forest (Dark)' },
  { id: 'light', label: 'Sage (Light)' },
  { id: 'sand', label: 'Sand (Warm)' },
  { id: 'espresso', label: 'Charcoal (Darker)' },
  { id: 'mojave', label: 'Streetlight (Darkest)' },
  { id: 'slate', label: 'Glacier (Lighter)' },
  { id: 'hotdog', label: 'Hotdog Stand 🌭' },
  { id: 'bubblegum', label: 'Bubblegum Pop 🫧' },
];

const NAV_ITEMS = [
  { id: 'rh-about', label: 'About' },
  { id: 'rh-skills', label: 'Skills' },
  { id: 'rh-experience', label: 'Experience' },
  { id: 'rh-projects', label: 'Projects' },
  { id: 'rh-education', label: 'Education' },
  { id: 'rh-contact', label: 'Contact' },
];

const SECTION_PHOTO_MAP = {
  'rh-about': 'sunset2',
  'rh-skills': 'chania',
  'rh-experience': 'petra',
  'rh-projects': 'rainier',
  'rh-education': 'yosemite',
  'rh-contact': 'cascade',
};

const PORTFOLIO_BTN_PARTICLES = {
  particles: {
    number: { value: 2, density: { enable: false } },
    opacity: { value: 0.5 },
    size: { value: { min: 0.8, max: 1.8 } },
    links: { enable: true, distance: 34, opacity: 0.45, width: 0.8 },
    move: { enable: true, speed: 0.75, direction: 'none', outModes: { default: 'out' } },
  },
  interactivity: {
    events: {
      onHover: { enable: true, mode: 'grab' },
      onClick: { enable: false },
    },
    modes: {
      grab: { distance: 45, links: { opacity: 0.85 } },
    },
  },
};

const SKILL_ALIASES = {
  react: 'react',
  'react.js': 'react',
  oop: 'oop',
  'object-oriented prog.': 'oop',
  'functional prog.': 'functional programming',
  'functional programming': 'functional programming',
  'concurrent prog.': 'concurrent programming',
  'concurrent programming': 'concurrent programming',
  'machine learning from data': 'machine learning',
  'deep learning algorithms': 'deep learning',
  'cloud computing & virtualization': 'cloud computing',
  'distributed systems & algorithms': 'distributed systems',
};

function normalizeSkill(raw) {
  const s = String(raw || '').trim().toLowerCase();
  return SKILL_ALIASES[s] || s;
}

function skillsMatch(selected, candidate) {
  if (!selected || !candidate) return false;
  const a = normalizeSkill(selected);
  const b = normalizeSkill(candidate);
  if (a === b) return true;
  const aParts = a.split('/').map((p) => p.trim());
  const bParts = b.split('/').map((p) => p.trim());
  return aParts.some((p) => bParts.includes(p));
}

function ResumeIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  );
}

/**
 * Edition 20 — Ridge Home
 * Built on Ridge Overlay (18) with:
 *  - Minimal full-screen Home hero that scrolls down into the sharp 0px split layout
 *  - Simple On/Off switch for the background photo overlay (replacing slider)
 *  - Unnumbered, larger Classic-style section headings
 *  - Order: About -> Skills -> Experience -> Projects -> Education -> Contact & more
 *  - Nav bar prioritizes key info; Display panel (collapsed by default) holds
 *    bg photo toggle, image swapper, and all 8 Classic themes
 */
function RidgeHomePage({ edition, onSelectEdition, onOpenProject }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('rh-about');
  const [showBgOverlay, setShowBgOverlay] = useState(true);
  const [photoChoice, setPhotoChoice] = useState('auto');
  const [displayOpen, setDisplayOpen] = useState(false);
  const [photoViewOpen, setPhotoViewOpen] = useState(false);
  const [outroGapHeight, setOutroGapHeight] = useState(null);
  const [projectsBand, setProjectsBand] = useState({ top: 0, height: 0 });

  const bgRef = useRef(null);
  const bodyOuterRef = useRef(null);
  const contactRef = useRef(null);
  const pendingPhotoScrollRef = useRef(false);

  const isPhotoView = showBgOverlay && photoViewOpen;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    let rafId = null;
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        setScrolled((prev) => (prev === (y > 500) ? prev : y > 500));
        if (bgRef.current) {
          const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          const ratio = Math.min(Math.max(y / maxScroll, 0), 1);
          bgRef.current.style.setProperty('--rh-shift', `${(ratio * -40).toFixed(1)}px`);
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const els = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!els.length || typeof IntersectionObserver === 'undefined') return undefined;

    let atBottom = false;
    let lastObserved = 'rh-about';

    const checkBottom = () => {
      const bottom = (window.scrollY || document.documentElement.scrollTop || 0) + window.innerHeight;
      const nextAtBottom = bottom >= document.documentElement.scrollHeight - 24;
      if (nextAtBottom && !atBottom) {
        atBottom = true;
        setActiveSection('rh-contact');
      } else if (!nextAtBottom && atBottom) {
        atBottom = false;
        setActiveSection(lastObserved);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          lastObserved = visible[0].target.id;
          if (!atBottom) setActiveSection(lastObserved);
        }
      },
      { rootMargin: '-24% 0px -55% 0px', threshold: 0 }
    );

    els.forEach((el) => io.observe(el));
    window.addEventListener('scroll', checkBottom, { passive: true });
    checkBottom();
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', checkBottom);
    };
  }, []);

  useEffect(() => {
    const outerEl = bodyOuterRef.current;
    const projectsEl = document.getElementById('rh-projects');
    if (!outerEl || !projectsEl) return undefined;

    const measure = () => {
      const outerRect = outerEl.getBoundingClientRect();
      const projRect = projectsEl.getBoundingClientRect();
      const top = Math.round(projRect.top - outerRect.top);
      const height = Math.round(projRect.height);
      setProjectsBand((prev) =>
        prev.top === top && prev.height === height ? prev : { top, height }
      );
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) {
      ro.observe(outerEl);
      ro.observe(projectsEl);
    }
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    if (!isPhotoView) {
      setOutroGapHeight(null);
      pendingPhotoScrollRef.current = false;
      return undefined;
    }

    const contactEl = contactRef.current;
    if (!contactEl) return undefined;

    const measureGap = () => {
      const contactRect = contactEl.getBoundingClientRect();
      const topOffset = parseFloat(window.getComputedStyle(contactEl).scrollMarginTop) || 0;
      const layoutEl = contactEl.closest('.rh-layout');
      const layoutBottomPad = layoutEl
        ? parseFloat(window.getComputedStyle(layoutEl).paddingBottom) || 0
        : 0;
      const needed = Math.max(
        0,
        Math.round(window.innerHeight - contactRect.height - layoutBottomPad - topOffset)
      );
      setOutroGapHeight(needed);
    };

    measureGap();
    window.addEventListener('resize', measureGap, { passive: true });
    return () => window.removeEventListener('resize', measureGap);
  }, [isPhotoView]);

  useEffect(() => {
    if (!isPhotoView || outroGapHeight === null || !pendingPhotoScrollRef.current) return;
    pendingPhotoScrollRef.current = false;
    contactRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [isPhotoView, outroGapHeight]);

  const togglePhotoView = () => {
    if (!showBgOverlay) return;
    setPhotoViewOpen((open) => {
      const next = !open;
      if (next) pendingPhotoScrollRef.current = true;
      return next;
    });
  };

  const toggleSkill = (skill) => {
    setSelectedSkills((prev) => {
      const exists = prev.some((s) => skillsMatch(s, skill));
      return exists ? prev.filter((s) => !skillsMatch(s, skill)) : [...prev, skill];
    });
  };

  const isMatched = (skill) => selectedSkills.some((sel) => skillsMatch(sel, skill));
  const itemMatches = (skills = []) => skills.some((s) => isMatched(s));

  const activePhotoId =
    photoChoice === 'auto' ? SECTION_PHOTO_MAP[activeSection] || 'sunset2' : photoChoice;
  const activePhoto =
    NATURE_GALLERY.find((p) => p.id === activePhotoId) || NATURE_GALLERY[0];

  const heroPhotoId = photoChoice === 'auto' ? 'sunset2' : photoChoice;
  const heroPhoto =
    NATURE_GALLERY.find((p) => p.id === heroPhotoId) || NATURE_GALLERY[0];

  return (
    <div id="rh-top" className="ridge-home">
      {/* Optional full-viewport scroll-crossfading background overlay */}
      <div
        className={`rh-backdrop ${showBgOverlay ? '' : 'is-off'} ${isPhotoView ? 'is-photo-view' : ''}`}
        ref={bgRef}
        aria-hidden="true"
      >
        {NATURE_GALLERY.map((photo) => (
          <img
            key={photo.id}
            src={photo.src}
            alt=""
            className={photo.id === activePhotoId ? 'is-visible' : ''}
          />
        ))}
        <div className="rh-backdrop-wash" />
      </div>

      {/* Minimal full-screen Home hero that scrolls down to the rest */}
      <section className="rh-hero" aria-label="Home">
        <div className="rh-hero-media" aria-hidden="true">
          {NATURE_GALLERY.map((photo) => (
            <img
              key={photo.id}
              src={photo.src}
              alt=""
              className={photo.id === heroPhotoId ? 'is-visible' : ''}
            />
          ))}
          <div className="rh-hero-scrim" />
        </div>

        <div className="rh-hero-content">
          <div className="rh-hero-identity">
            <img
              src={scrolled ? PHOTOS.headshot2 : PHOTOS.headshot}
              alt={PROFILE.name}
              className="rh-hero-avatar"
            />
            <div className="rh-hero-text">
              <h1>{PROFILE.name}</h1>
              <p className="rh-hero-role">{PROFILE.role}</p>
              <div className="rh-hero-links">
                <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
                <a href={PROFILE.github} target="_blank" rel="noreferrer">GitHub</a>
                <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="rh-hero-resume">
                  <ResumeIcon />
                  <span>Resume</span>
                </a>
              </div>
            </div>
          </div>

          <div className="rh-hero-footer">
            <a href="#rh-about" className="rh-scroll-hint">
              <ParticlesBackground
                id="rh-portfolio-btn-particles"
                className="rh-scroll-hint-particles"
                theme={theme}
                optionsOverride={PORTFOLIO_BTN_PARTICLES}
              />
              <span className="rh-scroll-hint-label">Portfolio ↓</span>
            </a>
            <span className="rh-hero-credit">
              {heroPhoto.id === 'sunset2'
                ? 'Photo by Me! @ The Mojave Desert'
                : `Photo by Me! @ ${heroPhoto.location}`}
            </span>
          </div>
        </div>
      </section>

      {/* Split Layout with full-width particles band locked vertically to Projects */}
      <div className="rh-body-outer" ref={bodyOuterRef}>
        {projectsBand.height > 0 && (
          <div
            className="rh-particles-band"
            style={{ top: `${projectsBand.top}px`, height: `${projectsBand.height}px` }}
            aria-hidden="true"
          >
            <ParticlesBackground id="rh-projects-particles" theme={theme} />
          </div>
        )}

      <div className="rh-layout">
        <aside
          className={`rh-sidebar ${isPhotoView ? 'is-photo-view' : ''}`}
          aria-label="Primary navigation"
        >
          <div className="rh-identity">
            <img
              src={scrolled ? PHOTOS.headshot2 : PHOTOS.headshot}
              alt={PROFILE.name}
              className="rh-avatar"
            />
            <div>
              <strong className="rh-name">{PROFILE.name}</strong>
              <span className="rh-role">{PROFILE.role}</span>
            </div>
          </div>

          <nav className="rh-nav" aria-label="Sections">
            <a href="#rh-top">Home</a>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={activeSection === item.id ? 'is-active' : ''}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {selectedSkills.length > 0 && (
            <div className="rh-filters" aria-label="Active skill highlights">
            {/* <div style={{fontSize: '0.7em', opacity: '0.7', marginTop: '-8px'}}>Highlighted skills:</div> */}
              {selectedSkills.map((sk) => (
                <button key={sk} type="button" onClick={() => toggleSkill(sk)}>
                  {sk} ×
                </button>
              ))}
              {selectedSkills.length > 1 && (
                <button
                  type="button"
                  className="rh-clear"
                  onClick={() => setSelectedSkills([])}
                >
                  Clear all
                </button>
              )}
            </div>
          )}

          <div className="rh-links">
            {/* <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer">GitHub</a> */}
            <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="rh-resume">
              <ResumeIcon />
              <span>Resume</span>
            </a>
          </div>

          {/* Secondary display settings collapsed by default to keep nav focused */}
          <div className="rh-display-wrap">
            <button
              type="button"
              className="rh-display-toggle"
              onClick={() => setDisplayOpen((o) => !o)}
              aria-expanded={displayOpen}
            >
              <span>Theme &amp; Backdrop</span>
              <span aria-hidden="true">{displayOpen ? '▲' : '▼'}</span>
            </button>

            {displayOpen && (
              <div className="rh-display-panel">
                <div className="rh-setting-row">
                  <span>Background Photo</span>
                  <button
                    type="button"
                    className={`rh-switch ${showBgOverlay ? 'is-on' : ''}`}
                    onClick={() => {
                      setShowBgOverlay((v) => {
                        const next = !v;
                        if (!next) setPhotoViewOpen(false);
                        return next;
                      });
                    }}
                    aria-pressed={showBgOverlay}
                  >
                    {showBgOverlay ? 'On' : 'Off'}
                  </button>
                </div>

                {showBgOverlay && (
                  <div className="rh-bg-control">
                    <div className="rh-bg-head">
                      <span>{activePhoto.location}</span>
                      <button
                        type="button"
                        className={photoChoice === 'auto' ? 'is-active' : ''}
                        onClick={() => setPhotoChoice('auto')}
                      >
                        Auto
                      </button>
                    </div>
                    <div className="rh-bg-thumbs" role="group" aria-label="Choose photo">
                      {NATURE_GALLERY.map((photo) => (
                        <button
                          key={photo.id}
                          type="button"
                          className={
                            activePhotoId === photo.id && photoChoice !== 'auto'
                              ? 'is-active'
                              : ''
                          }
                          onClick={() => setPhotoChoice(photo.id)}
                          title={photo.title}
                        >
                          <img src={photo.src} alt="" />
                        </button>
                      ))}
                    </div>
                    <span className='rh-hero-credit' style={{fontSize: '0.6em', color: 'currentColor'}}>all photos taken by me!</span>
                    <button
                      type="button"
                      className={`rh-photo-view-btn rh-photo-view-btn--sidebar ${isPhotoView ? 'is-active' : ''}`}
                      onClick={togglePhotoView}
                      aria-pressed={isPhotoView}
                    >
                      {isPhotoView ? 'Lock photo view' : 'View photo below'}
                    </button>
                  </div>
                )}

                <div className="rh-theme-block">
                  <span className="rh-theme-label">Theme</span>
                  <div className="rh-theme-list">
                    {ALL_THEMES.map((t, index) => (
                      <Fragment key={t.id}>
                        {index === 3 && <hr className="rh-theme-divider" />}
                        <button
                          type="button"
                          className={theme === t.id ? 'is-active' : ''}
                          onClick={() => setTheme(t.id)}
                        >
                          {t.label}
                        </button>
                      </Fragment>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>

        <main className="rh-main">
          {/* About */}
          <section id="rh-about" className="rh-panel">
            <h2 className="rh-section-title">About Me</h2>
            <p className="rh-lead">{PROFILE.bio[0]}</p>
            <p className="rh-body">{PROFILE.bio[1]}</p>
            <div className="rh-metrics">
              {PROFILE.highlights.map((h) => (
                <div key={h.metric} className="rh-metric">
                  <strong>{h.metric}</strong>
                  <span>{h.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Skills placed directly before Experience & Projects for fast highlighting */}
          <section id="rh-skills" className="rh-panel">
            <h2 className="rh-section-title">Skills</h2>
            <div className="rh-skill-matrix">
              {SKILLS_GROUPS.map((g) => (
                <div key={g.key} className="rh-skill-row">
                  <h3>{g.label}</h3>
                  <div className="rh-tags">
                    {g.items.map((sk) => (
                      <button
                        key={sk}
                        type="button"
                        className={isMatched(sk) ? 'is-active' : ''}
                        onClick={() => toggleSkill(sk)}
                        aria-pressed={isMatched(sk)}
                      >
                        {sk}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <p className="rh-skills-hint">Click any skill to highlight matching roles and projects below.</p>
          </section>

          {/* Experience */}
          <section id="rh-experience" className="rh-panel">
            <h2 className="rh-section-title">Experience</h2>
            <div className="rh-exp-list">
              {EXPERIENCES.map((exp) => {
                const matched = itemMatches(exp.skills);
                return (
                  <article key={exp.id} className={`rh-exp ${matched ? 'is-matched' : ''}`}>
                    <div className="rh-exp-side">
                      <strong>{exp.company}</strong>
                      <span>{exp.startDate} — {exp.endDate}</span>
                    </div>
                    <div>
                      <h3>{exp.role}</h3>
                      <ul>
                        {exp.description.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                      <div className="rh-tags">
                        {exp.skills.map((s) => (
                          <button
                            key={s}
                            type="button"
                            className={isMatched(s) ? 'is-active' : ''}
                            onClick={() => toggleSkill(s)}
                            aria-pressed={isMatched(s)}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Projects */}
          <section id="rh-projects" className="rh-panel">
            <h2 className="rh-section-title">Projects</h2>
            <div className="rh-proj-list">
              {PROJECTS.map((proj) => {
                const matched = itemMatches(proj.skills);
                const isHeatDemo = proj.slug === 'heat-2d';
                return (
                  <article
                    key={proj.id}
                    className={`rh-proj ${matched ? 'is-matched' : ''} ${isHeatDemo ? 'has-demo' : ''}`}
                  >
                    {isHeatDemo && (
                      <HeatMiniDemo onOpen={() => onOpenProject?.('heat-2d')} />
                    )}
                    <div>
                      <div className="rh-meta">
                        <span>{proj.myTitle}</span>
                        <div className="rh-proj-links-col">
                          {(proj.links?.github || proj.links?.live || proj.link) && (
                            <div className="rh-proj-links">
                              {proj.links?.github && (
                                <a href={proj.links.github} target="_blank" rel="noreferrer">
                                  GitHub
                                </a>
                              )}
                              {proj.links?.live && (
                                <a href={proj.links.live} target="_blank" rel="noreferrer">
                                  Live Demo
                                </a>
                              )}
                              {proj.link && !proj.links && (
                                <a href={proj.link} target="_blank" rel="noreferrer">
                                  View Project
                                </a>
                              )}
                            </div>
                          )}
                          {isHeatDemo && (
                            <button
                              type="button"
                              className="rh-proj-case-btn"
                              onClick={() => onOpenProject?.('heat-2d')}
                            >
                              Case Study &amp; Live Demo →
                            </button>
                          )}
                        </div>
                      </div>
                      <h3>{proj.title}</h3>
                      <ul>
                        {proj.description.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                      <div className="rh-tags">
                        {proj.skills.map((s) => (
                          <button
                            key={s}
                            type="button"
                            className={isMatched(s) ? 'is-active' : ''}
                            onClick={() => toggleSkill(s)}
                            aria-pressed={isMatched(s)}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Education */}
          <section id="rh-education" className="rh-panel">
            <h2 className="rh-section-title">Education</h2>
            <div className="rh-edu-list">
              {EDUCATIONS.map((edu) => (
                <div key={edu.id} className="rh-edu-row">
                  <div className="rh-edu-side">
                    <span>{edu.startDate} — {edu.endDate}</span>
                    {edu.gpa && <strong>GPA {edu.gpa}</strong>}
                  </div>
                  <div className="rh-edu-main">
                    <h3>{edu.school}</h3>
                    <p>{edu.degree}</p>
                    <div className="rh-tags">
                      {edu.courses.map((c) => (
                        <button
                          key={c}
                          type="button"
                          className={isMatched(c) ? 'is-active' : ''}
                          onClick={() => toggleSkill(c)}
                          aria-pressed={isMatched(c)}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Contact & more (matches Classic Evolved) */}
          <section
            id="rh-contact"
            ref={contactRef}
            className={`rh-panel rh-contact-panel ${isPhotoView ? 'is-photo-view' : ''}`}
          >
            <hr className="rh-contact-divider" />
            <h2 className="rh-section-title rh-contact-title">Contact &amp; more</h2>
            <div className="rh-contact-row">
              <p>
                Email: <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
              </p>
            </div>
            <div className={`rh-contact-row ${showBgOverlay ? 'rh-contact-row--links' : ''}`}>
              {showBgOverlay && <div className="rh-contact-row-spacer" aria-hidden="true" />}
              <div className="rh-contact-links-group">
                <p>
                  LinkedIn:{' '}
                  <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                    linkedin.com/in/muhammad-alafifi/
                  </a>
                </p>
                <p>
                  GitHub:{' '}
                  <a
                    href="https://github.com/Al3afifi?tab=overview&from=2023-12-01&to=2023-12-31"
                    target="_blank"
                    rel="noreferrer"
                  >
                    github.com/al3afifi/
                  </a>
                </p>
              </div>
              {showBgOverlay && (
                <button
                  type="button"
                  className={`rh-photo-view-btn rh-photo-view-btn--contact ${isPhotoView ? 'is-active' : ''}`}
                  onClick={togglePhotoView}
                  aria-pressed={isPhotoView}
                >
                  {isPhotoView ? 'Lock photo' : 'View photo'}
                </button>
              )}
            </div>
          </section>
        </main>
      </div>
      </div>

      {/* Scenic gap after Contact unlocked by the photo view button */}
      {isPhotoView && outroGapHeight !== null && (
        <div
          className="rh-outro-gap"
          style={{ height: `${outroGapHeight}px` }}
          aria-hidden="true"
        />
      )}

    </div>
  );
}

export default RidgeHomePage;
