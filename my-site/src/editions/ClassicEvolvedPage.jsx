import { useState, useEffect, useRef, Fragment } from 'react';
import headshot from '../assets/headshot.jpg';
import headshot2 from '../assets/headshot2.jpg';
import sunset from '../imgs/sunset2.webp';
import Header from '../header/Header.jsx';
import About from '../about/About.jsx';
import Experiences from '../experiences/Experiences.jsx';
import Projects from '../projects/Projects.jsx';
import Educations from '../educations/Educations.jsx';
import ParticlesBackground from '../components/ParticlesBackground.jsx';
import './ClassicEvolvedPage.css';
import '../App.css';
import '../Contact.css';

const THEMES = [
  { id: 'dark', label: 'Forest (Dark)' },
  { id: 'light', label: 'Sage (Light)' },
  { id: 'espresso', label: 'Charcoal (Darker)' },
  { id: 'sand', label: 'Sand (Warm)' },
  { id: 'mojave', label: 'Streetlight (Darkest)' },
  { id: 'slate', label: 'Glacier (Lighter)' },
  { id: 'hotdog', label: 'Hotdog Stand 🌭' },
  { id: 'bubblegum', label: 'Bubblegum Pop 🫧' },
];

const NAV_SECTIONS = [
  { id: 'about_page', label: 'About' },
  { id: 'experiences_page', label: 'Experience' },
  { id: 'projects_page', label: 'Projects' },
  { id: 'educations_page', label: 'Education' },
  { id: 'contact_page', label: 'Contact' },
];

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

function getShrinkDistance() {
  return Math.max(260, Math.min(460, window.innerHeight * 0.56));
}

function ClassicEvolvedPage({ edition, onSelectEdition }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [themeOpen, setThemeOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('about_page');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [projectsBand, setProjectsBand] = useState({ top: 0, height: 0 });
  const pageRef = useRef(null);
  const heroRef = useRef(null);
  const splitOuterRef = useRef(null);

  const handleToggleSkill = (skill) => {
    setSelectedSkills((prev) => {
      const exists = prev.some((s) => skillsMatch(s, skill));
      if (exists) {
        return prev.filter((s) => !skillsMatch(s, skill));
      }
      return [...prev, skill];
    });
  };

  const isSkillMatched = (skill) => selectedSkills.some((sel) => skillsMatch(sel, skill));

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const pageEl = pageRef.current;
    const heroEl = heroRef.current;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let shrinkDistance = getShrinkDistance();
    let heroHeight = heroEl ? heroEl.offsetHeight : window.innerHeight;
    let lastWidth = window.innerWidth;
    let rafId = null;

    const applyProgress = () => {
      rafId = null;
      const y = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
      const raw = Math.min(y / shrinkDistance, 1);
      const progress = motionQuery.matches ? (raw > 0.25 ? 1 : 0) : raw;

      // Smoothly hide desktop header right as the user scrolls past the hero image
      const hideStart = Math.max(shrinkDistance * 0.85, heroHeight - 200);
      const hideEnd = Math.max(hideStart + 120, heroHeight - 36);
      const rawHide = Math.min(Math.max((y - hideStart) / (hideEnd - hideStart), 0), 1);
      const hideProgress = motionQuery.matches ? (rawHide > 0.5 ? 1 : 0) : rawHide;

      if (pageEl) {
        pageEl.style.setProperty('--ce-p', progress.toFixed(4));
        pageEl.style.setProperty('--ce-hdr-hide', hideProgress.toFixed(4));
        pageEl.classList.toggle('is-past-hero', hideProgress >= 0.99);
      }
      const nextScrolled = y > 300;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
    };

    const scheduleUpdate = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyProgress);
      }
    };

    const onResize = () => {
      if (window.innerWidth !== lastWidth) {
        lastWidth = window.innerWidth;
        shrinkDistance = getShrinkDistance();
        heroHeight = heroEl ? heroEl.offsetHeight : window.innerHeight;
      }
      scheduleUpdate();
    };

    const onOrientationChange = () => {
      shrinkDistance = getShrinkDistance();
      heroHeight = heroEl ? heroEl.offsetHeight : window.innerHeight;
      lastWidth = window.innerWidth;
      scheduleUpdate();
    };

    applyProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onOrientationChange, { passive: true });
    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrientationChange);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  useEffect(() => {
    const elements = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
    if (!elements.length || typeof IntersectionObserver === 'undefined') return undefined;

    let atBottom = false;
    let lastObserved = 'about_page';

    const checkBottom = () => {
      const scrollBottom = (window.scrollY || document.documentElement.scrollTop || 0) + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      const nextAtBottom = scrollBottom >= docHeight - 24;
      if (nextAtBottom) {
        if (!atBottom) {
          atBottom = true;
          setActiveSection('contact_page');
        }
      } else if (atBottom) {
        atBottom = false;
        setActiveSection(lastObserved);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          lastObserved = visible[0].target.id;
          if (!atBottom) {
            setActiveSection(lastObserved);
          }
        }
      },
      { rootMargin: '-22% 0px -55% 0px', threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    window.addEventListener('scroll', checkBottom, { passive: true });
    checkBottom();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', checkBottom);
    };
  }, []);

  useEffect(() => {
    const outerEl = splitOuterRef.current;
    const projectsEl = document.getElementById('projects_page');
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
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (resizeObserver) {
      resizeObserver.observe(outerEl);
      resizeObserver.observe(projectsEl);
    }
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <div id="top" className="classic-evolved" ref={pageRef}>
      <Header />

      <div className="ce-hero" ref={heroRef}>
        <div className="ce-hero-media">
          <img src={sunset} className="ce-hero-img" alt="background" />
        </div>

        <div className="ce-home">
          <div className="title-container ce-title-container">
            <img src={scrolled ? headshot2 : headshot} className="headshot" alt="Me" />
            <div className="title ce-title">
              <h1>Muhammad Alafifi</h1>
              <h1>Software Engineer</h1>
              <div className="home-quick-access ce-quick-access">
                <a
                  href="https://www.linkedin.com/in/muhammad-alafifi/"
                  target="_blank"
                  rel="noreferrer"
                  className="home-quick-access-buttons"
                >
                  LinkedIn
                </a>
                <a
                  href="https://github.com/al3afifi"
                  target="_blank"
                  rel="noreferrer"
                  className="home-quick-access-buttons"
                >
                  GitHub
                </a>
                <a
                  href={`${import.meta.env.BASE_URL}Muhammad Alafifi resume.pdf`}
                  target="_blank"
                  rel="noreferrer"
                  className="home-quick-access-buttons"
                >
                  Resume
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="ce-credit-row">
        <span className="sunset-credit ce-sunset-credit">
          Photo by Me! @ The Mojave Desert
        </span>
      </div>

      <div className="ce-split-outer" ref={splitOuterRef}>
        {projectsBand.height > 0 && (
          <div
            className="ce-full-particles-band"
            style={{ top: `${projectsBand.top}px`, height: `${projectsBand.height}px` }}
            aria-hidden="true"
          >
            <ParticlesBackground id="ce-projects-particles" theme={theme} />
          </div>
        )}

        <div className="ce-split-body">
          <aside className="ce-sidebar-col" aria-label="Section navigation">
            <div className="ce-nav-card">
              <div className="ce-nav-identity">
                <img
                  src={scrolled ? headshot2 : headshot}
                  className="ce-nav-avatar"
                  alt="Muhammad Alafifi"
                />
                <div className="ce-nav-name-wrap">
                  <strong className="ce-nav-name">Muhammad Alafifi</strong>
                  <span className="ce-nav-role">Software Engineer</span>
                </div>
              </div>

              <nav className="ce-nav-links" aria-label="Jump to section">
                <a href="#top" className="ce-nav-link">
                  Home
                </a>
                {NAV_SECTIONS.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className={`ce-nav-link ${activeSection === sec.id ? 'is-active' : ''}`}
                  >
                    {sec.label}
                  </a>
                ))}
              </nav>

              {selectedSkills.length > 0 && (
                <>
                  <div className="ce-skill-filters" aria-label="Active skill highlights">
                  <span className="ce-skill-hi">Highlighted:</span>
                  {selectedSkills.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      className="ce-skill-filter"
                      onClick={() => handleToggleSkill(skill)}
                      title={`Remove ${skill} highlight`}
                    >
                      <span>{skill}</span>
                      <span aria-hidden="true">×</span>
                    </button>
                  ))}
                  {selectedSkills.length > 1 && (
                    <button
                      type="button"
                      className="ce-skill-clear-all"
                      onClick={() => setSelectedSkills([])}
                    >
                      Clear all
                    </button>
                  )}
                </div>
                </>
              )}

              <div className="ce-nav-quick">
                <a
                  href={`${import.meta.env.BASE_URL}Muhammad Alafifi resume.pdf`}
                  target="_blank"
                  rel="noreferrer"
                  className="ce-nav-quick-btn"
                >
                  <svg
                    className="ce-nav-quick-icon"
                    width="14"
                    height="14"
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
                  <span>Resume</span>
                </a>
              </div>
            </div>
          </aside>

          <div className="ce-main-col">
            {selectedSkills.length > 0 && (
              <div className="ce-mobile-skill-filter">
                <div className="ce-skill-filters" aria-label="Active skill highlights">
                  {selectedSkills.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      className="ce-skill-filter"
                      onClick={() => handleToggleSkill(skill)}
                    >
                      <span>{skill}</span>
                      <span aria-hidden="true">×</span>
                    </button>
                  ))}
                  {selectedSkills.length > 1 && (
                    <button
                      type="button"
                      className="ce-skill-clear-all"
                      onClick={() => setSelectedSkills([])}
                    >
                      Clear all
                    </button>
                  )}
                </div>
              </div>
            )}
            <About onSelectSkill={handleToggleSkill} matchesSkill={isSkillMatched} />
            <Experiences onSelectSkill={handleToggleSkill} matchesSkill={isSkillMatched} />
            <Projects
              theme={theme}
              showParticles={false}
              onSelectSkill={handleToggleSkill}
              matchesSkill={isSkillMatched}
            />
            <Educations onSelectSkill={handleToggleSkill} matchesSkill={isSkillMatched} />

            <div id="contact_page">
              <hr className="contact-divider" />
              <h2 className="contact-header">Contact & more</h2>
              <span className="contact-section">
                <p className="contact-item">
                  Email: <a href="mailto:alafifiofficial@gmail.com">alafifiofficial@gmail.com</a>
                </p>
              </span>
              <span className="contact-section">
                <p className="contact-item">
                  LinkedIn:{' '}
                  <a
                    href="https://www.linkedin.com/in/muhammad-alafifi/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    linkedin.com/in/muhammad-alafifi/
                  </a>
                </p>
                <p className="contact-item">
                  Github:{' '}
                  <a
                    href="https://github.com/Al3afifi?tab=overview&from=2023-12-01&to=2023-12-31"
                    target="_blank"
                    rel="noreferrer"
                  >
                    github.com/al3afifi/
                  </a>
                </p>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="card bottom-controls">
        <div className="theme-dropup">
          {themeOpen && (
            <div className="theme-menu">
              {THEMES.map((t, index) => (
                <Fragment key={t.id}>
                  {index === 3 && <hr className="theme-divider" />}
                  <button
                    type="button"
                    className={`theme-option ${theme === t.id ? 'active' : ''}`}
                    onClick={() => {
                      setTheme(t.id);
                      setThemeOpen(false);
                    }}
                  >
                    {t.label}
                  </button>
                </Fragment>
              ))}
            </div>
          )}
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={() => setThemeOpen((prev) => !prev)}
          >
            Theme: {THEMES.find((t) => t.id === theme)?.label} ▲
          </button>
        </div>
      </div>


    </div>
  );
}

export default ClassicEvolvedPage;
