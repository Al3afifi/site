/**
 * Explicit 2D finite-difference heat solver & exact colormap from:
 * parallel-computing-final-project/pngwriter-mpi-cuda/{main.cpp,kernel.cu,pngwriter.cpp}
 */

// Exact 256-entry diverging blue -> white -> red LUT from pngwriter.cpp
export const HEAT_COLORMAP = [
  [59, 76, 192], [59, 76, 192], [60, 78, 194], [61, 80, 195],
  [62, 81, 197], [64, 83, 198], [65, 85, 200], [66, 87, 201],
  [67, 88, 203], [68, 90, 204], [69, 92, 206], [71, 93, 207],
  [72, 95, 209], [73, 97, 210], [74, 99, 211], [75, 100, 213],
  [77, 102, 214], [78, 104, 215], [79, 105, 217], [80, 107, 218],
  [82, 109, 219], [83, 110, 221], [84, 112, 222], [85, 114, 223],
  [87, 115, 224], [88, 117, 225], [89, 119, 227], [90, 120, 228],
  [92, 122, 229], [93, 124, 230], [94, 125, 231], [96, 127, 232],
  [97, 129, 233], [98, 130, 234], [100, 132, 235], [101, 133, 236],
  [102, 135, 237], [103, 137, 238], [105, 138, 239], [106, 140, 240],
  [107, 141, 240], [109, 143, 241], [110, 144, 242], [111, 146, 243],
  [113, 147, 244], [114, 149, 244], [116, 150, 245], [117, 152, 246],
  [118, 153, 246], [120, 155, 247], [121, 156, 248], [122, 157, 248],
  [124, 159, 249], [125, 160, 249], [127, 162, 250], [128, 163, 250],
  [129, 164, 251], [131, 166, 251], [132, 167, 252], [133, 168, 252],
  [135, 170, 252], [136, 171, 253], [138, 172, 253], [139, 174, 253],
  [140, 175, 254], [142, 176, 254], [143, 177, 254], [145, 179, 254],
  [146, 180, 254], [147, 181, 255], [149, 182, 255], [150, 183, 255],
  [152, 185, 255], [153, 186, 255], [154, 187, 255], [156, 188, 255],
  [157, 189, 255], [158, 190, 255], [160, 191, 255], [161, 192, 255],
  [163, 193, 255], [164, 194, 254], [165, 195, 254], [167, 196, 254],
  [168, 197, 254], [169, 198, 254], [171, 199, 253], [172, 200, 253],
  [173, 201, 253], [175, 202, 252], [176, 203, 252], [177, 203, 252],
  [179, 204, 251], [180, 205, 251], [181, 206, 250], [183, 207, 250],
  [184, 207, 249], [185, 208, 249], [186, 209, 248], [188, 209, 247],
  [189, 210, 247], [190, 211, 246], [191, 211, 246], [193, 212, 245],
  [194, 213, 244], [195, 213, 243], [196, 214, 243], [198, 214, 242],
  [199, 215, 241], [200, 215, 240], [201, 216, 239], [202, 216, 239],
  [204, 217, 238], [205, 217, 237], [206, 217, 236], [207, 218, 235],
  [208, 218, 234], [209, 218, 233], [210, 219, 232], [211, 219, 231],
  [212, 219, 230], [214, 220, 229], [215, 220, 228], [216, 220, 227],
  [217, 220, 225], [218, 220, 224], [219, 220, 223], [220, 221, 222],
  [221, 221, 221], [222, 220, 219], [223, 220, 218], [224, 219, 216],
  [225, 219, 215], [226, 218, 214], [227, 218, 212], [228, 217, 211],
  [229, 216, 209], [230, 216, 208], [231, 215, 206], [232, 215, 205],
  [233, 214, 203], [233, 213, 202], [234, 212, 200], [235, 212, 199],
  [236, 211, 197], [237, 210, 196], [237, 209, 194], [238, 208, 193],
  [239, 208, 191], [239, 207, 190], [240, 206, 188], [240, 205, 187],
  [241, 204, 185], [242, 203, 183], [242, 202, 182], [243, 201, 180],
  [243, 200, 179], [243, 199, 177], [244, 198, 176], [244, 197, 174],
  [245, 196, 173], [245, 195, 171], [245, 194, 169], [246, 193, 168],
  [246, 192, 166], [246, 190, 165], [246, 189, 163], [247, 188, 161],
  [247, 187, 160], [247, 186, 158], [247, 184, 157], [247, 183, 155],
  [247, 182, 153], [247, 181, 152], [247, 179, 150], [247, 178, 149],
  [247, 177, 147], [247, 175, 146], [247, 174, 144], [247, 172, 142],
  [247, 171, 141], [247, 170, 139], [247, 168, 138], [247, 167, 136],
  [247, 165, 135], [246, 164, 133], [246, 162, 131], [246, 161, 130],
  [246, 159, 128], [245, 158, 127], [245, 156, 125], [245, 155, 124],
  [244, 153, 122], [244, 151, 121], [243, 150, 119], [243, 148, 117],
  [242, 147, 116], [242, 145, 114], [241, 143, 113], [241, 142, 111],
  [240, 140, 110], [240, 138, 108], [239, 136, 107], [239, 135, 105],
  [238, 133, 104], [237, 131, 102], [237, 129, 101], [236, 128, 99],
  [235, 126, 98], [235, 124, 96], [234, 122, 95], [233, 120, 94],
  [232, 118, 92], [231, 117, 91], [230, 115, 89], [230, 113, 88],
  [229, 111, 86], [228, 109, 85], [227, 107, 84], [226, 105, 82],
  [225, 103, 81], [224, 101, 79], [223, 99, 78], [222, 97, 77],
  [221, 95, 75], [220, 93, 74], [219, 91, 73], [218, 89, 71],
  [217, 87, 70], [215, 85, 69], [214, 82, 67], [213, 80, 66],
  [212, 78, 65], [211, 76, 64], [210, 74, 62], [208, 71, 61],
  [207, 69, 60], [206, 67, 59], [204, 64, 57], [203, 62, 56],
  [202, 59, 55], [200, 57, 54], [199, 54, 53], [198, 52, 51],
  [196, 49, 50], [195, 46, 49], [193, 43, 48], [192, 40, 47],
  [191, 37, 46], [189, 34, 44], [188, 30, 43], [186, 26, 42],
  [185, 22, 41], [183, 17, 40], [182, 11, 39], [180, 4, 38],
];

export const SIM_PRESETS = [
  { id: 'disc', label: 'Disc (Intel Setup)' },
  { id: 'checkerboard', label: 'Checkerboard' },
  { id: 'gradient', label: '50-50 Gradient' },
];

/**
 * Initialize a square 2D temperature field matching main.cpp.
 * Temperature scale is 0..100 to match pngwriter.cpp (scaling = 2.55).
 */
export function initHeatGrid(size, preset = 'disc') {
  const grid = new Float32Array(size * size);

  if (preset === 'checkerboard') {
    const tile = Math.max(4, Math.round((100 / 2000) * size));
    for (let i = 0; i < size; i += 1) {
      for (let j = 0; j < size; j += 1) {
        const isHot = (Math.floor(i / tile) + Math.floor(j / tile)) % 2 === 0;
        grid[i * size + j] = isHot ? 85 : 30;
      }
    }
    return grid;
  }

  if (preset === 'gradient') {
    for (let i = 0; i < size; i += 1) {
      const val = 20 + (60 * i) / size;
      const rowOffset = i * size;
      for (let j = 0; j < size; j += 1) {
        grid[rowOffset + j] = val;
      }
    }
    return grid;
  }

  // Default: Disc setup (Intel paper reference in main.cpp)
  const half = size / 2;
  const radius2 = (size / 6) * (size / 6);
  for (let i = 0; i < size; i += 1) {
    for (let j = 0; j < size; j += 1) {
      const di = i - half;
      const dj = j - half;
      let temp = di * di + dj * dj < radius2 ? 5 : 65;

      if (i === 0) temp = 70;
      if (i === size - 1) temp = 20;
      if (j === 0) temp = 5;
      if (j === size - 1) temp = 85;

      grid[i * size + j] = temp;
    }
  }
  return grid;
}

/**
 * Advance one explicit 5-point stencil step at the CFL stability limit
 * (a * dt / dx^2 = 0.25 when dx === dy and dt = dx^2*dy^2 / (2*a*(dx^2+dy^2))).
 * Matches kernel.cu: top/bottom rows stay fixed; left/right columns clamp.
 */
export function stepHeatGrid(curr, next, size) {
  // Keep fixed top & bottom boundary rows
  for (let j = 0; j < size; j += 1) {
    next[j] = curr[j];
    const lastRow = (size - 1) * size;
    next[lastRow + j] = curr[lastRow + j];
  }

  for (let i = 1; i < size - 1; i += 1) {
    const row = i * size;
    const prevRow = row - size;
    const nextRow = row + size;

    for (let j = 0; j < size; j += 1) {
      const up = curr[prevRow + j];
      const down = curr[nextRow + j];
      const left = curr[row + (j > 0 ? j - 1 : 0)];
      const right = curr[row + (j < size - 1 ? j + 1 : size - 1)];
      next[row + j] = 0.25 * (up + down + left + right);
    }
  }
}

/**
 * Paint a circular temperature brush onto both active buffers so changes persist.
 */
export function stampBrush(grid, size, normX, normY, radiusCells, tempValue) {
  const cx = normX * size;
  const cy = normY * size;
  const r2 = radiusCells * radiusCells;
  const minI = Math.max(1, Math.floor(cy - radiusCells));
  const maxI = Math.min(size - 2, Math.ceil(cy + radiusCells));
  const minJ = Math.max(0, Math.floor(cx - radiusCells));
  const maxJ = Math.min(size - 1, Math.ceil(cx + radiusCells));

  for (let i = minI; i <= maxI; i += 1) {
    for (let j = minJ; j <= maxJ; j += 1) {
      const di = i - cy;
      const dj = j - cx;
      if (di * di + dj * dj <= r2) {
        grid[i * size + j] = tempValue;
      }
    }
  }
}

/**
 * Map temperature values (0..100) into ImageData pixels using pngwriter.cpp's LUT.
 */
export function renderHeatToImageData(grid, imageData) {
  const pixels = imageData.data;
  const len = grid.length;

  for (let idx = 0; idx < len; idx += 1) {
    const raw = Math.floor(grid[idx] * 2.55);
    const p = idx * 4;
    if (raw < 0) {
      pixels[p] = 0;
      pixels[p + 1] = 0;
      pixels[p + 2] = 255;
    } else if (raw > 255) {
      pixels[p] = 255;
      pixels[p + 1] = 0;
      pixels[p + 2] = 0;
    } else {
      const rgb = HEAT_COLORMAP[raw];
      pixels[p] = rgb[0];
      pixels[p + 1] = rgb[1];
      pixels[p + 2] = rgb[2];
    }
    pixels[p + 3] = 255;
  }
}

/**
 * CSS gradient matching HEAT_COLORMAP for the legend bar.
 */
export function buildColormapGradient() {
  const stops = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const rgb = HEAT_COLORMAP[Math.round(t * 255)];
    return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]}) ${Math.round(t * 100)}%`;
  });
  return `linear-gradient(to right, ${stops.join(', ')})`;
}
