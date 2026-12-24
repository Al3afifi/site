import { useState, useEffect, useRef, useMemo, Fragment } from 'react';
import {
  initHeatGrid,
  stepHeatGrid,
  stampBrush,
  renderHeatToImageData,
  buildColormapGradient,
  SIM_PRESETS,
} from './heat2dEngine.js';
import {
  HEAT2D_META,
  HEAT2D_METRICS,
  HARDWARE_SPECS,
  IMPLEMENTATIONS,
  SCALING_FINDINGS,
  OUTPUT_GALLERY,
  BENCHMARK_SERIES,
} from './heat2dData.js';
import { NATURE_GALLERY } from '../../editions/portfolioData.js';
import './HeatProjectPage.css';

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

const PAGE_SECTIONS = [
  { id: 'hp-overview', label: 'Overview' },
  { id: 'hp-simulator', label: 'Live Simulator' },
  { id: 'hp-architecture', label: 'Architecture' },
  { id: 'hp-implementations', label: 'Implementations' },
  { id: 'hp-outputs', label: 'Outputs' },
  { id: 'hp-benchmarks', label: 'Benchmarks' },
];

const SIM_SIZE = 140;

function StencilDiagram() {
  return (
    <svg
      className="hp-diagram-svg"
      viewBox="0 0 320 210"
      role="img"
      aria-label="Five-point stencil grid showing center cell c and neighbors u, d, l, r"
    >
      {/* 3x3 stencil grid */}
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => {
          const x = 86 + c * 48;
          const y = 26 + r * 48;
          const isCenter = r === 1 && c === 1;
          const isNeighbor =
            (r === 0 && c === 1) ||
            (r === 2 && c === 1) ||
            (r === 1 && c === 0) ||
            (r === 1 && c === 2);
          const label = isCenter
            ? 'c'
            : r === 0 && c === 1
              ? 'u'
              : r === 2 && c === 1
                ? 'd'
                : r === 1 && c === 0
                  ? 'l'
                  : r === 1 && c === 2
                    ? 'r'
                    : '';

          return (
            <g key={`${r}-${c}`}>
              <rect
                x={x}
                y={y}
                width="48"
                height="48"
                className={
                  isCenter
                    ? 'hp-svg-center'
                    : isNeighbor
                      ? 'hp-svg-neighbor'
                      : 'hp-svg-empty'
                }
              />
              {label && (
                <text
                  x={x + 24}
                  y={y + 30}
                  textAnchor="middle"
                  className={isCenter ? 'hp-svg-label-strong' : 'hp-svg-label'}
                >
                  {label}
                </text>
              )}
            </g>
          );
        })
      )}

      {/* Subtle directional connectors */}
      <line x1="158" y1="74" x2="158" y2="80" className="hp-svg-accent-stroke" />
      <line x1="158" y1="116" x2="158" y2="122" className="hp-svg-accent-stroke" />
      <line x1="134" y1="98" x2="140" y2="98" className="hp-svg-accent-stroke" />
      <line x1="176" y1="98" x2="182" y2="98" className="hp-svg-accent-stroke" />

      <text x="160" y="192" textAnchor="middle" className="hp-svg-caption">
        Explicit 5-point stencil: c = 0.25 · (u + d + l + r) at CFL limit
      </text>
    </svg>
  );
}

function HaloExchangeDiagram() {
  return (
    <svg
      className="hp-diagram-svg"
      viewBox="0 0 600 230"
      role="img"
      aria-label="1D row-wise MPI domain decomposition showing three ranks exchanging halo rows via MPI_Sendrecv"
    >
      {/* Rank r-1 */}
      <rect x="16" y="24" width="232" height="44" className="hp-svg-slab" />
      <rect x="16" y="54" width="232" height="14" className="hp-svg-edge-row" />
      <text x="28" y="42" className="hp-svg-label-sm">Rank r − 1 (GPU slab)</text>
      <text x="238" y="64" textAnchor="end" className="hp-svg-tiny">last real row</text>

      {/* Rank r */}
      <rect x="16" y="84" width="232" height="14" className="hp-svg-halo-row" />
      <rect x="16" y="98" width="232" height="36" className="hp-svg-slab-active" />
      <rect x="16" y="134" width="232" height="14" className="hp-svg-halo-row" />
      <text x="28" y="120" className="hp-svg-label-sm">Rank r · interior (16×16 blocks)</text>
      <text x="238" y="94" textAnchor="end" className="hp-svg-tiny">top halo (recv)</text>
      <text x="238" y="144" textAnchor="end" className="hp-svg-tiny">bottom halo (recv)</text>

      {/* Rank r+1 */}
      <rect x="16" y="164" width="232" height="14" className="hp-svg-edge-row" />
      <rect x="16" y="178" width="232" height="30" className="hp-svg-slab" />
      <text x="28" y="198" className="hp-svg-label-sm">Rank r + 1 (GPU slab)</text>
      <text x="238" y="174" textAnchor="end" className="hp-svg-tiny">first real row</text>

      {/* Exchange brackets */}
      <line x1="256" y1="61" x2="290" y2="61" className="hp-svg-accent-stroke" />
      <line x1="290" y1="61" x2="290" y2="91" className="hp-svg-accent-stroke" />
      <line x1="290" y1="91" x2="260" y2="91" className="hp-svg-accent-stroke" />
      <polygon points="256,91 264,87 264,95" className="hp-svg-accent-fill" />

      <line x1="256" y1="141" x2="290" y2="141" className="hp-svg-accent-stroke" />
      <line x1="290" y1="141" x2="290" y2="171" className="hp-svg-accent-stroke" />
      <line x1="290" y1="171" x2="260" y2="171" className="hp-svg-accent-stroke" />
      <polygon points="256,141 264,137 264,145" className="hp-svg-accent-fill" />

      {/* Right side pipeline explanation */}
      <rect x="314" y="24" width="270" height="184" className="hp-svg-empty" />
      <text x="330" y="50" className="hp-svg-label-sm">Per-Step Hybrid Loop</text>
      <text x="330" y="76" className="hp-svg-tiny">1. cudaMemcpy D→H edge rows</text>
      <text x="330" y="100" className="hp-svg-tiny">2. MPI_Sendrecv top / bottom</text>
      <text x="330" y="124" className="hp-svg-tiny">3. cudaMemcpy H→D halo rows</text>
      <text x="330" y="148" className="hp-svg-tiny">4. Launch evolve_kernel (GPU)</text>
      <text x="330" y="172" className="hp-svg-tiny">5. Swap d_Un ↔ d_Unp1 pointers</text>
      <text x="330" y="196" className="hp-svg-tiny" opacity="0.72">
        Every 10k steps: MPI I/O + PNG
      </text>
    </svg>
  );
}

function BenchmarkChartPlaceholder() {
  const [selectedId, setSelectedId] = useState(BENCHMARK_SERIES[0].id);
  const series = BENCHMARK_SERIES.find((s) => s.id === selectedId) || BENCHMARK_SERIES[0];
  const hasData = series.points.length > 0;

  if (!hasData) {
    return (
      <div className="hp-chart-placeholder">
        <div className="hp-chart-tabs" role="tablist" aria-label="Benchmark series">
          {BENCHMARK_SERIES.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={selectedId === s.id}
              className={selectedId === s.id ? 'is-active' : ''}
              onClick={() => setSelectedId(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="hp-chart-empty">
          <strong>{series.label} — chart ready for raw data</strong>
          <span>
            TODO: Add exact rank/timing measurements from SLURM logs into{' '}
            <code>src/projects/heat2d/heat2dData.js</code> (<code>BENCHMARK_SERIES</code>).
            Charts render automatically once populated.
          </span>
        </div>
      </div>
    );
  }

  const pts = series.points;
  const w = 640;
  const h = 230;
  const pad = { top: 20, right: 24, bottom: 36, left: 48 };
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;

  const xs = pts.map((p) => p.ranks);
  const ys = pts.map((p) => p.speedup);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(0, ...ys);
  const maxY = Math.max(...ys) * 1.1 || 1;

  const mapX = (x) => pad.left + ((x - minX) / Math.max(1, maxX - minX)) * innerW;
  const mapY = (y) => pad.top + innerH - ((y - minY) / Math.max(0.0001, maxY - minY)) * innerH;
  const pathD = pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(p.ranks).toFixed(1)} ${mapY(p.speedup).toFixed(1)}`)
    .join(' ');

  return (
    <div className="hp-chart-placeholder">
      <div className="hp-chart-tabs" role="tablist" aria-label="Benchmark series">
        {BENCHMARK_SERIES.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={selectedId === s.id}
            className={selectedId === s.id ? 'is-active' : ''}
            onClick={() => setSelectedId(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <svg className="hp-chart-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${series.label} scaling chart`}>
        <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + innerH} className="hp-svg-axis" />
        <line x1={pad.left} y1={pad.top + innerH} x2={pad.left + innerW} y2={pad.top + innerH} className="hp-svg-axis" />
        <path d={pathD} fill="none" className="hp-svg-line" />
        {pts.map((p) => (
          <g key={p.ranks}>
            <circle cx={mapX(p.ranks)} cy={mapY(p.speedup)} r="4" className="hp-svg-accent-fill" />
            <text x={mapX(p.ranks)} y={pad.top + innerH + 18} textAnchor="middle" className="hp-svg-tiny">
              {p.ranks}
            </text>
          </g>
        ))}
        <text x={pad.left + innerW / 2} y={h - 4} textAnchor="middle" className="hp-svg-tiny">
          MPI Ranks / GPUs
        </text>
        <text x={14} y={pad.top + innerH / 2} textAnchor="middle" transform={`rotate(-90 14 ${pad.top + innerH / 2})`} className="hp-svg-tiny">
          {series.unit}
        </text>
      </svg>
    </div>
  );
}

function HeatProjectPage({ onBack }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [themeOpen, setThemeOpen] = useState(false);
  const [showBgOverlay, setShowBgOverlay] = useState(true);
  const [activeSection, setActiveSection] = useState('hp-overview');

  const backdropPhoto = useMemo(
    () => NATURE_GALLERY.find((p) => p.id === 'rainier') || NATURE_GALLERY[0],
    []
  );

  // Interactive simulator state
  const [preset, setPreset] = useState('disc');
  const [running, setRunning] = useState(true);
  const [stepsPerFrame, setStepsPerFrame] = useState(6);
  const [brushMode, setBrushMode] = useState('hot');
  const [stepCount, setStepCount] = useState(0);

  const canvasRef = useRef(null);
  const simRef = useRef(null);
  const drawingRef = useRef(false);
  const runningRef = useRef(running);
  const speedRef = useRef(stepsPerFrame);
  const brushRef = useRef(brushMode);
  const stepDisplayTimerRef = useRef(0);

  const colormapGradient = useMemo(() => buildColormapGradient(), []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  useEffect(() => {
    speedRef.current = stepsPerFrame;
  }, [stepsPerFrame]);

  useEffect(() => {
    brushRef.current = brushMode;
  }, [brushMode]);

  useEffect(() => {
    const els = PAGE_SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
    if (!els.length || typeof IntersectionObserver === 'undefined') return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: 0 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Initialize simulation buffers & run animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    canvas.width = SIM_SIZE;
    canvas.height = SIM_SIZE;
    const imageData = ctx.createImageData(SIM_SIZE, SIM_SIZE);

    const state = {
      curr: initHeatGrid(SIM_SIZE, preset),
      next: new Float32Array(SIM_SIZE * SIM_SIZE),
      steps: 0,
      ctx,
      imageData,
    };
    simRef.current = state;
    setStepCount(0);

    renderHeatToImageData(state.curr, state.imageData);
    state.ctx.putImageData(state.imageData, 0, 0);

    let rafId = null;
    const tick = (now) => {
      if (runningRef.current) {
        const spf = speedRef.current;
        for (let k = 0; k < spf; k += 1) {
          stepHeatGrid(state.curr, state.next, SIM_SIZE);
          const tmp = state.curr;
          state.curr = state.next;
          state.next = tmp;
          state.steps += 1;
        }
        renderHeatToImageData(state.curr, state.imageData);
        state.ctx.putImageData(state.imageData, 0, 0);
        if (now - stepDisplayTimerRef.current > 100) {
          stepDisplayTimerRef.current = now;
          setStepCount(state.steps);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [preset]);

  const handleReset = () => {
    const state = simRef.current;
    if (!state) return;
    state.curr = initHeatGrid(SIM_SIZE, preset);
    state.next = new Float32Array(SIM_SIZE * SIM_SIZE);
    state.steps = 0;
    renderHeatToImageData(state.curr, state.imageData);
    state.ctx.putImageData(state.imageData, 0, 0);
    setStepCount(0);
  };

  const handleStepBurst = (amount = 50) => {
    const state = simRef.current;
    if (!state) return;
    for (let k = 0; k < amount; k += 1) {
      stepHeatGrid(state.curr, state.next, SIM_SIZE);
      const tmp = state.curr;
      state.curr = state.next;
      state.next = tmp;
      state.steps += 1;
    }
    renderHeatToImageData(state.curr, state.imageData);
    state.ctx.putImageData(state.imageData, 0, 0);
    setStepCount(state.steps);
  };

  const applyPointerBrush = (e) => {
    const canvas = canvasRef.current;
    const state = simRef.current;
    if (!canvas || !state) return;
    const rect = canvas.getBoundingClientRect();
    const nx = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    const ny = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
    const temp = brushRef.current === 'hot' ? 95 : 5;
    stampBrush(state.curr, SIM_SIZE, nx, ny, 7, temp);
    stampBrush(state.next, SIM_SIZE, nx, ny, 7, temp);
    renderHeatToImageData(state.curr, state.imageData);
    state.ctx.putImageData(state.imageData, 0, 0);
  };

  return (
    <div className="heat-page">
      {/* Matching Ridge Home backdrop photo (rainier, same as Projects section) */}
      <div className={`hp-backdrop ${showBgOverlay ? '' : 'is-off'}`} aria-hidden="true">
        <img src={backdropPhoto.src} alt="" />
        <div className="hp-backdrop-wash" />
      </div>

      {/* Prominent sticky top bar so Back to Projects is always in view */}
      <header className="hp-topbar">
        <div className="hp-topbar-inner">
          <button type="button" className="hp-topbar-back" onClick={onBack}>
            ← Back to Projects
          </button>
          <span className="hp-topbar-title">{HEAT2D_META.title}</span>
          <span className="hp-topbar-date">{HEAT2D_META.timeframe}</span>
        </div>
      </header>

      <div className="hp-layout">
        <aside className="hp-sidebar" aria-label="Case study navigation">
          <button type="button" className="hp-back-btn" onClick={onBack}>
            ← Back to Projects
          </button>

          <div className="hp-sidebar-head">
            <strong>2D Heat Simulation</strong>
            <span>MPI · CUDA · MPI I/O</span>
          </div>

          <nav className="hp-nav" aria-label="Sections">
            {PAGE_SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={activeSection === s.id ? 'is-active' : ''}
              >
                {s.label}
              </a>
            ))}
          </nav>

          <div className="hp-theme-wrap">
            <button
              type="button"
              className="hp-theme-toggle"
              onClick={() => setThemeOpen((o) => !o)}
              aria-expanded={themeOpen}
            >
              <span>Theme &amp; Backdrop</span>
              <span aria-hidden="true">{themeOpen ? '▲' : '▼'}</span>
            </button>
            {themeOpen && (
              <div className="hp-theme-panel">
                <div className="hp-setting-row">
                  <span>Background Photo</span>
                  <button
                    type="button"
                    className={`hp-switch ${showBgOverlay ? 'is-on' : ''}`}
                    onClick={() => setShowBgOverlay((v) => !v)}
                    aria-pressed={showBgOverlay}
                  >
                    {showBgOverlay ? 'On' : 'Off'}
                  </button>
                </div>
                <div className="hp-theme-list">
                  {ALL_THEMES.map((t, index) => (
                    <Fragment key={t.id}>
                      {index === 3 && <hr className="hp-theme-divider" />}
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
            )}
          </div>
        </aside>

        <main className="hp-main">
          {/* Overview */}
          <section id="hp-overview" className="hp-panel">
            <h1 className="hp-title">{HEAT2D_META.title}</h1>
            <div className="hp-meta-row">
              <span className="hp-subtitle">{HEAT2D_META.subtitle}</span>
              <span className="hp-date-badge">{HEAT2D_META.timeframe}</span>
            </div>
            <p className="hp-body">
              We developed and benchmarked a parallel 2D heat dissipation solver using the explicit
              finite-difference method and a 5-point stencil. Starting from a serial C++ reference,
              we built standalone CUDA, MPI, hybrid MPI/CUDA, and parallel MPI I/O versions to
              study how memory layout, halo communication, and parallel file writes scale across up
              to 12 GPUs on RPI’s AiMOS supercomputer.
            </p>

            <div className="hp-tags">
              {HEAT2D_META.skills.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>

            <div className="hp-metrics">
              {HEAT2D_METRICS.map((m) => (
                <div key={m.label} className="hp-metric">
                  <strong>{m.value}</strong>
                  <span className="hp-metric-label">{m.label}</span>
                  <span className="hp-metric-detail">{m.detail}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Interactive Browser Simulator */}
          <section id="hp-simulator" className="hp-panel">
            <h2 className="hp-section-title">Live 2D Heat Simulator</h2>
            <p className="hp-body">
              Runs the same explicit 5-point stencil update and exact 256-entry diverging colormap
              from our <code>pngwriter.cpp</code> renderer directly in your browser (scaled down to{' '}
              <code>{SIM_SIZE}×{SIM_SIZE}</code> for real-time frame rates). Click and drag on the
              plate to paint hot or cold sources.
            </p>

            <div className="hp-sim-grid">
              <div className="hp-sim-canvas-wrap">
                <canvas
                  ref={canvasRef}
                  className="hp-sim-canvas"
                  onPointerDown={(e) => {
                    drawingRef.current = true;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    applyPointerBrush(e);
                  }}
                  onPointerMove={(e) => {
                    if (drawingRef.current) applyPointerBrush(e);
                  }}
                  onPointerUp={() => {
                    drawingRef.current = false;
                  }}
                  onPointerCancel={() => {
                    drawingRef.current = false;
                  }}
                />
                <div className="hp-colorbar">
                  <div className="hp-colorbar-ramp" style={{ background: colormapGradient }} />
                  <div className="hp-colorbar-labels">
                    <span>0° (Cold)</span>
                    <span>50°</span>
                    <span>100° (Hot)</span>
                  </div>
                </div>
              </div>

              <div className="hp-sim-controls">
                <div className="hp-control-group">
                  <span className="hp-control-label">Initial Setup</span>
                  <div className="hp-preset-list">
                    {SIM_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={preset === p.id ? 'is-active' : ''}
                        onClick={() => setPreset(p.id)}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="hp-control-group">
                  <span className="hp-control-label">Playback</span>
                  <div className="hp-btn-row">
                    <button
                      type="button"
                      className={running ? 'is-active' : ''}
                      onClick={() => setRunning((r) => !r)}
                    >
                      {running ? 'Pause' : 'Play'}
                    </button>
                    <button type="button" onClick={() => handleStepBurst(50)}>
                      +50 Steps
                    </button>
                    <button type="button" onClick={handleReset}>
                      Reset
                    </button>
                  </div>
                </div>

                <div className="hp-control-group">
                  <label htmlFor="hp-speed" className="hp-control-label">
                    Speed ({stepsPerFrame} steps / frame)
                  </label>
                  <input
                    id="hp-speed"
                    type="range"
                    min="1"
                    max="20"
                    value={stepsPerFrame}
                    onChange={(e) => setStepsPerFrame(Number(e.target.value))}
                    className="hp-range"
                  />
                </div>

                <div className="hp-control-group">
                  <span className="hp-control-label">Paint Brush</span>
                  <div className="hp-btn-row">
                    <button
                      type="button"
                      className={brushMode === 'hot' ? 'is-active' : ''}
                      onClick={() => setBrushMode('hot')}
                    >
                      Hot (95°)
                    </button>
                    <button
                      type="button"
                      className={brushMode === 'cold' ? 'is-active' : ''}
                      onClick={() => setBrushMode('cold')}
                    >
                      Cold (5°)
                    </button>
                  </div>
                </div>

                <div className="hp-sim-readout">
                  <span>Step count</span>
                  <strong>{stepCount.toLocaleString()}</strong>
                </div>
              </div>
            </div>
          </section>

          {/* Architecture Diagrams */}
          <section id="hp-architecture" className="hp-panel">
            <h2 className="hp-section-title">Equation &amp; Parallel Architecture</h2>
            <p className="hp-body">
              The 2D heat equation <code>∂U/∂t = α(∂²U/∂x² + ∂²U/∂y²)</code> is discretized via
              central finite differences into an explicit 5-point stencil. We chose 1D row-wise
              domain decomposition so each MPI rank exchanges only two contiguous boundary rows
              with its neighbors instead of four sides plus corners.
            </p>

            <div className="hp-diagrams">
              <div className="hp-diagram-card">
                <h3>5-Point Finite-Difference Stencil</h3>
                <StencilDiagram />
              </div>
              <div className="hp-diagram-card">
                <h3>1D Row Decomposition &amp; Halo Exchange</h3>
                <HaloExchangeDiagram />
              </div>
            </div>

            <div className="hp-hw-block">
              <h3>Cluster &amp; Test Environment</h3>
              <dl className="hp-spec-list">
                {HARDWARE_SPECS.map((spec) => (
                  <div key={spec.label} className={`hp-spec-row ${spec.isTodo ? 'is-todo' : ''}`}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* Implementations */}
          <section id="hp-implementations" className="hp-panel">
            <h2 className="hp-section-title">Implementations Compared</h2>
            <div className="hp-table-wrap">
              <table className="hp-table">
                <thead>
                  <tr>
                    <th>Variant</th>
                    <th>Decomposition</th>
                    <th>Memory Strategy</th>
                    <th>Comms / I/O</th>
                    <th>Key Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {IMPLEMENTATIONS.map((row) => (
                    <tr key={row.name}>
                      <td><strong>{row.name}</strong></td>
                      <td>{row.decomposition}</td>
                      <td>{row.memory}</td>
                      <td>{row.commsAndIo}</td>
                      <td>{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Original Outputs Gallery (Placeholders + TODO) */}
          <section id="hp-outputs" className="hp-panel">
            <h2 className="hp-section-title">Original Simulation Outputs</h2>
            <p className="hp-body">
              Snapshots below are reserved for the original <code>libpng</code> /{' '}
              <code>pngwriter</code> renders produced during our runs (TODO: add exported PNGs to{' '}
              <code>src/assets/projects/heat-2d/</code>).
            </p>
            <div className="hp-gallery">
              {OUTPUT_GALLERY.map((item) => (
                <figure key={item.id} className="hp-gallery-card">
                  {item.src ? (
                    <img src={item.src} alt={item.label} className="hp-gallery-img" />
                  ) : (
                    <div className="hp-gallery-placeholder">
                      <span>Pending original PNG</span>
                    </div>
                  )}
                  <figcaption>
                    <strong>{item.label}</strong>
                    <span>{item.caption}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>

          {/* Benchmarks */}
          <section id="hp-benchmarks" className="hp-panel">
            <h2 className="hp-section-title">Scaling &amp; Benchmark Summary</h2>
            <div className="hp-findings-grid">
              {SCALING_FINDINGS.map((f) => (
                <div key={f.title} className="hp-finding-card">
                  <h3>{f.title}</h3>
                  <p>{f.body}</p>
                </div>
              ))}
            </div>

            <BenchmarkChartPlaceholder />
          </section>
        </main>
      </div>
    </div>
  );
}

export default HeatProjectPage;
