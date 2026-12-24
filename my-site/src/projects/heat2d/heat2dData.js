/**
 * Curated public metadata & TODO placeholders for the 2D Heat Dissipation case study.
 * Note: The source repository and full final report PDF are intentionally kept private.
 */

export const HEAT2D_META = {
  slug: 'heat-2d',
  title: '2D Heat Dissipation Using MPI & CUDA',
  subtitle: 'Parallel Explicit Finite-Difference Solver on the AiMOS Supercomputer',
  timeframe: 'Spring 2025',
  skills: ['C++', 'C', 'MPI', 'CUDA', 'MPI I/O', 'Parallel Computing', 'Distributed Systems'],
};

export const HEAT2D_METRICS = [
  {
    value: '864.94×',
    label: 'vs. local serial C++',
    detail: '5224.24 s → ~6.04 s on 12 AiMOS GPUs (disc)',
  },
  {
    value: '1.48×',
    label: '1 → 12 GPU strong scaling',
    detail: 'Efficiency E₄ = 0.33 · E₁₂ = 0.12 (Amdahl’s Law)',
  },
  {
    value: '~7×',
    label: 'MPI I/O parallel write speedup',
    detail: '12 MPI ranks vs. 1 rank using ordered writes',
  },
  {
    value: '2000²',
    label: 'grid · 50,000 steps',
    detail: 'α = 0.5, dx = dy = 0.01, explicit 5-point stencil',
  },
];

// Public AiMOS (RPI CCI) IBM Power System AC922 node specs
export const HARDWARE_SPECS = [
  { label: 'Cluster', value: 'AiMOS (RPI Center for Computational Innovations)' },
  { label: 'Node Architecture', value: 'IBM Power System AC922' },
  { label: 'CPUs / Node', value: '2 × IBM POWER9 (40 cores total, 512 MHz mftb timer)' },
  { label: 'GPUs / Node', value: '6 × NVIDIA Tesla V100 (32 GB HBM2, NVLink)' },
  { label: 'Memory / Interconnect', value: '512 GB DRAM · Dual-rail 100 Gb/s EDR InfiniBand' },
  { label: 'Software Stack', value: 'IBM XL (xl_r), Spectrum MPI (GDRCopy), CUDA 11.2' },
  // TODO: Fill in the local CPU/machine used for the 5224.24 s serial baseline run
  { label: 'Serial Baseline Host', value: 'TODO — local CPU model not yet recorded', isTodo: true },
];

export const IMPLEMENTATIONS = [
  {
    name: 'Serial C++',
    decomposition: 'Single process, nested loops',
    memory: 'Host RAM (1D flattened)',
    commsAndIo: 'None (optional libpng)',
    notes: 'Baseline reference (5224.24 s on local host, disc setup)',
  },
  {
    name: 'Standalone CUDA',
    decomposition: '2D thread blocks (16×16)',
    memory: 'Shared memory (18×18 tile + halos)',
    commsAndIo: 'Host ↔ Device only',
    notes: 'Reduces global memory reads via __shared__ + __syncthreads()',
  },
  {
    name: 'MPI (C)',
    decomposition: '1D row-wise slabs',
    memory: 'Host RAM + 2 ghost rows',
    commsAndIo: 'MPI_Sendrecv boundary rows',
    notes: 'Minimizes message count vs. 2D tiling; text output',
  },
  {
    name: 'Hybrid MPI / CUDA',
    decomposition: 'Row slabs per rank → 16×16 CUDA blocks',
    memory: 'Direct global GPU reads in final hybrid kernel',
    commsAndIo: 'Device → Host → MPI_Sendrecv → Host → Device',
    notes: 'One GPU assigned per rank; scales across up to 12 GPUs (2 nodes)',
  },
  {
    name: 'Hybrid + MPI I/O',
    decomposition: 'Row slabs + subarray datatype',
    memory: 'Per-rank text buffer (%.6f)',
    commsAndIo: 'MPI_Type_create_subarray + MPI_File_write_ordered',
    notes: 'Achieved ~7× faster output at 12 ranks; optional serial pngwriter',
  },
];

export const SCALING_FINDINGS = [
  {
    title: 'Strong Scaling — Disc (Intel Setup)',
    body: 'Fixed 2000×2000 grid over 50,000 steps. Moving from 1 to 4 ranks delivered a 1.33× speedup (E₄ = 0.3325), while scaling out to 12 ranks reached 1.48× (E₁₂ ≈ 0.1233) — clearly illustrating diminishing returns and Amdahl’s Law once per-step host-device halo copies dominate.',
  },
  {
    title: 'Strong Scaling — Checkerboard & Gradient',
    body: 'Checkerboard peaked at 4 ranks before communication overhead slowed 6–12 rank runs slightly. Gradient jumped sharply from 1 to 4 ranks, dipped at 6, and edged slightly higher by 12 ranks.',
  },
  {
    title: 'Weak Scaling (+2,000 rows per rank)',
    body: 'Our weak-scaling flag scales nx_global = 2000 × ranks while holding ny = 2000 fixed. Total runtime rose monotonically with rank count across all three initial states due to added global problem size and halo synchronization.',
  },
  {
    title: 'MPI I/O & Baseline Caveat',
    body: 'Parallel ordered writes (MPI_File_write_ordered) showed ~7× speedup comparing 12 ranks to 1 rank. Importantly, the 864.94× headline compares a local serial CPU run against 12 AiMOS V100 GPUs — multi-GPU scaling alone accounts for 1.48× of that jump.',
  },
];

export const NEXT_IMPROVEMENTS = [
  {
    title: 'Add shared-memory tiling to the final hybrid kernel',
    detail: 'The standalone CUDA build already tiles into an 18×18 __shared__ block with halos, while the final MPI/CUDA kernel reads neighbors straight from global memory. Porting that tiling over would cut memory traffic on each rank.',
  },
  {
    title: 'Switch MPI I/O from formatted ASCII to raw binary',
    detail: 'Currently each rank runs sprintf("%.6f ") into a text buffer before calling MPI_File_write_ordered. Writing raw float32 bytes eliminates CPU formatting overhead and shrinks output files.',
  },
  {
    title: 'Overlap halo exchange with interior computation',
    detail: 'Using non-blocking MPI_Isend / MPI_Irecv (and CUDA-aware MPI / GPUDirect directly between GPU buffers) would let interior grid points evolve while boundary rows travel between nodes.',
  },
  {
    title: 'Extend to a 3D 6-point stencil',
    detail: 'Moving from 2D plates to 3D volumes turns the update into a 6-neighbor stencil with planar face halo exchanges — better representing real-world thermal objects.',
  },
];

/**
 * TODO: Replace `src: null` with imported PNG files once pulled from your local archive.
 * Example:
 *   import discInit from '../../assets/projects/heat-2d/disc-init.png';
 * Place images inside `Site/my-site/src/assets/projects/heat-2d/`.
 */
export const OUTPUT_GALLERY = [
  {
    id: 'disc-init',
    label: 'Disc — Initial State (Step 0)',
    caption: '5° center disc (r = nx/6) inside 65° plate; edges fixed at 70°/20°/5°/85°.',
    src: null, // TODO: attach original heat_0000.png (disc)
  },
  {
    id: 'disc-final',
    label: 'Disc — After 50,000 Steps',
    caption: 'Missing from the final PDF report — check local archives if saved.',
    src: null, // TODO: attach original heat_50000.png (disc) if available
  },
  {
    id: 'checker-init',
    label: 'Checkerboard — Initial State',
    caption: '100×100 alternating tiles at 85° (warm) and 30° (cool).',
    src: null, // TODO: attach original checkerboard step 0 PNG
  },
  {
    id: 'checker-500',
    label: 'Checkerboard — Step 500',
    caption: 'Early diffusion blurring sharp tile boundaries.',
    src: null, // TODO: attach original checkerboard step 500 PNG
  },
  {
    id: 'checker-final',
    label: 'Checkerboard — After 50,000 Steps',
    caption: 'Interior converges near uniform temperature while edge seams cool.',
    src: null, // TODO: attach original checkerboard step 50000 PNG
  },
  {
    id: 'gradient-init',
    label: '50-50 Gradient — Initial State',
    caption: 'Linear vertical ramp from 20° (top) to 80° (bottom).',
    src: null, // TODO: attach original gradient step 0 PNG
  },
  {
    id: 'gradient-final',
    label: '50-50 Gradient — After 50,000 Steps',
    caption: 'Smoothed gradient equilibrium after 50,000 iterations.',
    src: null, // TODO: attach original gradient step 50000 PNG
  },
];

/**
 * TODO: Paste exact benchmark arrays from your SLURM logs / CSV / plotting scripts.
 * Once any series below has real points, the Benchmarks section will render live
 * theme-aware SVG line charts automatically.
 *
 * Expected shape per series:
 *   points: [
 *     { ranks: 1, seconds: 9.0, ticks: 4.6e9, speedup: 1.0 },
 *     { ranks: 2, seconds: ..., ticks: ..., speedup: ... },
 *     { ranks: 4, seconds: ..., ticks: ..., speedup: ... },
 *     { ranks: 6, seconds: ..., ticks: ..., speedup: ... },
 *     { ranks: 8, seconds: ..., ticks: ..., speedup: ... },
 *     { ranks: 12, seconds: ..., ticks: ..., speedup: ... },
 *   ]
 */
export const BENCHMARK_SERIES = [
  { id: 'disc-strong', label: 'Strong · Disc', unit: 'Speedup', points: [] },
  { id: 'checker-strong', label: 'Strong · Checkerboard', unit: 'Speedup', points: [] },
  { id: 'gradient-strong', label: 'Strong · Gradient', unit: 'Speedup', points: [] },
  { id: 'disc-weak', label: 'Weak · Disc', unit: 'Speedup', points: [] },
  { id: 'mpi-io', label: 'MPI I/O', unit: 'Speedup', points: [] },
];
