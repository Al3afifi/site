import { useEffect, useRef } from 'react';
import { initHeatGrid, stepHeatGrid, renderHeatToImageData } from './heat2dEngine.js';

const GRID_SIZE = 96;
const STEPS_PER_FRAME = 3;
const LOOP_RESET_STEPS = 4200;

/**
 * Compact live 2D heat-equation preview for the project card.
 * Pauses automatically when scrolled off-screen or when reduced motion is preferred.
 */
function HeatMiniDemo({ onOpen }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    canvas.width = GRID_SIZE;
    canvas.height = GRID_SIZE;
    const imageData = ctx.createImageData(GRID_SIZE, GRID_SIZE);

    let curr = initHeatGrid(GRID_SIZE, 'disc');
    let next = new Float32Array(GRID_SIZE * GRID_SIZE);
    let step = 0;

    // Warm start slightly so the first visible frame shows active diffusion
    for (let k = 0; k < 140; k += 1) {
      stepHeatGrid(curr, next, GRID_SIZE);
      const tmp = curr;
      curr = next;
      next = tmp;
      step += 1;
    }

    const draw = () => {
      renderHeatToImageData(curr, imageData);
      ctx.putImageData(imageData, 0, 0);
    };

    draw();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let visible = true;
    let rafId = null;

    const loop = () => {
      if (!visible) {
        rafId = null;
        return;
      }
      for (let k = 0; k < STEPS_PER_FRAME; k += 1) {
        stepHeatGrid(curr, next, GRID_SIZE);
        const tmp = curr;
        curr = next;
        next = tmp;
        step += 1;
      }
      if (step >= LOOP_RESET_STEPS) {
        curr = initHeatGrid(GRID_SIZE, 'disc');
        step = 0;
      }
      draw();
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (rafId === null && visible) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              visible = Boolean(entries[0]?.isIntersecting);
              if (visible) startLoop();
            },
            { threshold: 0.05 }
          )
        : null;

    if (io) io.observe(wrap);
    startLoop();

    return () => {
      if (io) io.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <button
      ref={wrapRef}
      type="button"
      className="rh-heat-mini"
      onClick={onOpen}
      aria-label="Open interactive 2D Heat Simulation case study and demo"
      title="Open interactive case study & live demo"
    >
      <canvas ref={canvasRef} className="rh-heat-mini-canvas" />
      <span className="rh-heat-mini-label">Live 2D stencil · Open demo →</span>
    </button>
  );
}

export default HeatMiniDemo;
