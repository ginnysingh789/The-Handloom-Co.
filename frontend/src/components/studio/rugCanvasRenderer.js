/**
 * Procedural HTML5 Canvas textile renderer for the Custom Rug Studio.
 * Renders woven pile/flatweave/braided textures, abrash dye variation,
 * material-specific sheen, bevelled edge thickness, serged binding,
 * organic hand-tied fringes, and macro fiber close-ups with zero external deps.
 */

export const MATERIAL_PROFILES = {
  wool: {
    kind: 'pile',
    knotSize: 3.0,
    grain: 22,
    abrash: 10,
    sheen: 0.04,
    motifSheenBoost: 0,
    thickness: 5.5,
    tuftJitter: 1.0,
  },
  'wool-silk': {
    kind: 'pile',
    knotSize: 2.5,
    grain: 17,
    abrash: 9,
    sheen: 0.08,
    motifSheenBoost: 0.28,
    thickness: 4.8,
    tuftJitter: 0.85,
  },
  silk: {
    kind: 'pile',
    knotSize: 1.8,
    grain: 11,
    abrash: 7,
    sheen: 0.28,
    motifSheenBoost: 0.12,
    thickness: 3.2,
    tuftJitter: 0.55,
  },
  bamboo: {
    kind: 'pile',
    knotSize: 2.3,
    grain: 14,
    abrash: 8,
    sheen: 0.22,
    motifSheenBoost: 0.08,
    thickness: 4.2,
    tuftJitter: 0.7,
  },
  cotton: {
    kind: 'flatweave',
    knotSize: 3.2,
    grain: 14,
    abrash: 6,
    sheen: 0.02,
    motifSheenBoost: 0,
    thickness: 2.6,
    tuftJitter: 0.5,
  },
  jute: {
    kind: 'braided',
    knotSize: 5.2,
    grain: 26,
    abrash: 12,
    sheen: 0.03,
    motifSheenBoost: 0,
    thickness: 5.0,
    tuftJitter: 1.1,
  },
};

/* ── Deterministic Fast Hashing & Color Utilities ───────────────────────── */

function hash2d(x, y) {
  let n = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function hexToRgb(hex, fallback = [235, 226, 210]) {
  if (typeof hex !== 'string') return fallback;
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (/^[0-9a-f]{6}$/i.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return fallback;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function rgbStr([r, g, b], alpha = 1) {
  return alpha < 1 ? `rgba(${r | 0},${g | 0},${b | 0},${alpha})` : `rgb(${r | 0},${g | 0},${b | 0})`;
}

function mixRgb(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

/* ── Shape Geometry ─────────────────────────────────────────────────────── */

export function traceShapePath(ctx, shapeId, x, y, w, h) {
  ctx.beginPath();
  switch (shapeId) {
    case 'round': {
      const r = Math.min(w, h) / 2;
      ctx.arc(x + w / 2, y + h / 2, r, 0, Math.PI * 2);
      break;
    }
    case 'oval': {
      ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      break;
    }
    case 'octagon': {
      const dx = w * 0.27;
      const dy = h * 0.27;
      ctx.moveTo(x + dx, y);
      ctx.lineTo(x + w - dx, y);
      ctx.lineTo(x + w, y + dy);
      ctx.lineTo(x + w, y + h - dy);
      ctx.lineTo(x + w - dx, y + h);
      ctx.lineTo(x + dx, y + h);
      ctx.lineTo(x, y + h - dy);
      ctx.lineTo(x, y + dy);
      ctx.closePath();
      break;
    }
    case 'arch': {
      const r = w / 2;
      ctx.moveTo(x, y + h);
      ctx.lineTo(x, y + r);
      ctx.arc(x + r, y + r, r, Math.PI, 0, false);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      break;
    }
    case 'organic': {
      ctx.moveTo(x + w * 0.22, y + h * 0.08);
      ctx.bezierCurveTo(x + w * 0.48, y, x + w * 0.86, y + h * 0.06, x + w * 0.94, y + h * 0.34);
      ctx.bezierCurveTo(x + w * 1.01, y + h * 0.66, x + w * 0.78, y + h * 0.96, x + w * 0.44, y + h * 0.96);
      ctx.bezierCurveTo(x + w * 0.14, y + h * 0.96, x + w * 0.02, y + h * 0.72, x + w * 0.05, y + h * 0.42);
      ctx.bezierCurveTo(x + w * 0.07, y + h * 0.24, x + w * 0.12, y + h * 0.12, x + w * 0.22, y + h * 0.08);
      ctx.closePath();
      break;
    }
    default: {
      const r = Math.min(4, w * 0.015, h * 0.015);
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      break;
    }
  }
}

/* ── Motif Pattern Drawing (onto pattern buffer before weaving) ─────────── */

function drawPatternBuffer(ctx, patternId, w, h, rgb1, rgb2, borderStyle) {
  const c1 = rgbStr(rgb1);
  const c2 = rgbStr(rgb2);
  const cMid = rgbStr(mixRgb(rgb1, rgb2, 0.42));
  const cSoft = rgbStr(mixRgb(rgb1, rgb2, 0.2));

  ctx.fillStyle = c1;
  ctx.fillRect(0, 0, w, h);

  if (patternId === 'medallion') {
    const padX = Math.max(12, w * 0.085);
    const padY = Math.max(12, h * 0.085);
    const innerX = padX * 1.65;
    const innerY = padY * 1.65;

    // Outer guard band
    ctx.strokeStyle = c2;
    ctx.lineWidth = Math.max(2.5, Math.min(w, h) * 0.016);
    ctx.strokeRect(padX, padY, w - padX * 2, h - padY * 2);

    // Inner floral vine band
    ctx.strokeStyle = cMid;
    ctx.lineWidth = Math.max(1.2, Math.min(w, h) * 0.007);
    ctx.strokeRect(innerX, innerY, w - innerX * 2, h - innerY * 2);

    // Repeating border dots
    const dotStep = Math.max(10, Math.min(w, h) * 0.045);
    ctx.fillStyle = c2;
    for (let x = padX + dotStep * 0.5; x < w - padX; x += dotStep) {
      ctx.beginPath();
      ctx.arc(x, (padY + innerY) / 2, 1.8, 0, Math.PI * 2);
      ctx.arc(x, h - (padY + innerY) / 2, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let y = padY + dotStep * 0.5; y < h - padY; y += dotStep) {
      ctx.beginPath();
      ctx.arc((padX + innerX) / 2, y, 1.8, 0, Math.PI * 2);
      ctx.arc(w - (padX + innerX) / 2, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Corner spandrels
    const sp = Math.min(w, h) * 0.14;
    ctx.fillStyle = cSoft;
    [
      [innerX, innerY, 1, 1],
      [w - innerX, innerY, -1, 1],
      [innerX, h - innerY, 1, -1],
      [w - innerX, h - innerY, -1, -1],
    ].forEach(([cx, cy, sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + sx * sp, cy);
      ctx.quadraticCurveTo(cx + sx * sp * 0.35, cy + sy * sp * 0.35, cx, cy + sy * sp);
      ctx.closePath();
      ctx.fill();
    });

    // Central lobed Kashmiri medallion
    const cx = w / 2;
    const cy = h / 2;
    const rx = Math.min(w, h) * 0.24;
    const ry = Math.min(w, h) * 0.28;

    ctx.fillStyle = cSoft;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const lobe = i % 2 === 0 ? 1.08 : 0.92;
      const px = cx + Math.cos(a) * rx * lobe;
      const py = cy + Math.sin(a) * ry * lobe;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c2;
    ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.011);
    ctx.stroke();

    // Inner star & pendant finials
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry * 0.56);
    ctx.lineTo(cx + rx * 0.52, cy);
    ctx.lineTo(cx, cy + ry * 0.56);
    ctx.lineTo(cx - rx * 0.52, cy);
    ctx.closePath();
    ctx.fill();

    // Pendants top & bottom
    [cy - ry * 1.18, cy + ry * 1.18].forEach((py) => {
      if (py > innerY + 8 && py < h - innerY - 8) {
        ctx.beginPath();
        ctx.ellipse(cx, py, rx * 0.16, ry * 0.14, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Center floral eye
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(rx, ry) * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(rx, ry) * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else if (patternId === 'geometric') {
    const cell = Math.max(26, Math.min(w, h) * 0.13);
    ctx.lineWidth = Math.max(1.8, cell * 0.065);
    for (let y = -cell; y < h + cell; y += cell) {
      for (let x = -cell; x < w + cell; x += cell) {
        const cx = x + cell / 2;
        const cy = y + cell / 2;
        ctx.fillStyle = cSoft;
        ctx.beginPath();
        ctx.moveTo(cx, y + 4);
        ctx.lineTo(x + cell - 4, cy);
        ctx.lineTo(cx, y + cell - 4);
        ctx.lineTo(x + 4, cy);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = c2;
        ctx.beginPath();
        ctx.moveTo(cx, y + 2);
        ctx.lineTo(x + cell - 2, cy);
        ctx.lineTo(cx, y + cell - 2);
        ctx.lineTo(x + 2, cy);
        ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = c2;
        ctx.beginPath();
        ctx.moveTo(cx, cy - cell * 0.16);
        ctx.lineTo(cx + cell * 0.16, cy);
        ctx.lineTo(cx, cy + cell * 0.16);
        ctx.lineTo(cx - cell * 0.16, cy);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else if (patternId === 'berber') {
    const cell = Math.max(34, Math.min(w, h) * 0.17);
    ctx.strokeStyle = c2;
    ctx.lineWidth = Math.max(2.2, cell * 0.055);
    ctx.lineCap = 'round';
    let idx = 0;
    for (let y = -cell; y < h + cell; y += cell) {
      for (let x = -cell; x < w + cell; x += cell) {
        const j1 = (hash2d(idx++, 3) - 0.5) * 2.2;
        const j2 = (hash2d(idx++, 7) - 0.5) * 2.2;
        const cx = x + cell / 2 + j1;
        const cy = y + cell / 2 + j2;
        ctx.beginPath();
        ctx.moveTo(cx, y);
        ctx.lineTo(x + cell, cy);
        ctx.lineTo(cx, y + cell);
        ctx.lineTo(x, cy);
        ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = cMid;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(2, cell * 0.05), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (patternId === 'striped') {
    const band = Math.max(18, h * 0.075);
    for (let y = 0; y < h; y += band * 2) {
      ctx.fillStyle = c2;
      ctx.fillRect(0, y, w, band * 0.52);
      ctx.fillStyle = cMid;
      ctx.fillRect(0, y + band * 0.7, w, band * 0.14);
      ctx.fillStyle = cSoft;
      ctx.fillRect(0, y + band * 1.15, w, band * 0.22);
    }
  } else if (patternId === 'floral') {
    const step = Math.max(34, Math.min(w, h) * 0.16);
    for (let row = 0; row * step < h + step; row++) {
      const offset = row % 2 === 0 ? 0 : step / 2;
      for (let col = -1; col * step < w + step; col++) {
        const cx = col * step + offset;
        const cy = row * step;
        // Connecting vine
        ctx.strokeStyle = cSoft;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(cx + step * 0.25, cy + step * 0.35, cx + step * 0.5, cy + step);
        ctx.stroke();

        // 6-petal botanical rosette
        const pr = step * 0.14;
        ctx.fillStyle = c2;
        for (let p = 0; p < 6; p++) {
          const a = (p / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(
            cx + Math.cos(a) * pr * 1.15,
            cy + Math.sin(a) * pr * 1.15,
            pr * 0.65,
            pr * 0.4,
            a,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        ctx.fillStyle = c1;
        ctx.beginPath();
        ctx.arc(cx, cy, pr * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (patternId === 'solid') {
    // Subtle recessed tonal frame for quiet luxury solid rugs
    const inset = Math.max(14, Math.min(w, h) * 0.08);
    ctx.strokeStyle = cSoft;
    ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.014);
    ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
  }

  // Contrast frame border woven directly into the textile before pile pass
  if (borderStyle === 'bordered') {
    const bw = Math.max(10, Math.min(w, h) * 0.055);
    ctx.strokeStyle = c2;
    ctx.lineWidth = bw;
    ctx.strokeRect(bw / 2, bw / 2, w - bw, h - bw);
    ctx.strokeStyle = cMid;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bw + 3, bw + 3, w - (bw + 3) * 2, h - (bw + 3) * 2);
  }
}

/* ── Pixel-Level Textile Weaving Pass ───────────────────────────────────── */

function applyTextileWeave(ctx, w, h, materialId, rgb1, rgb2) {
  const prof = MATERIAL_PROFILES[materialId] || MATERIAL_PROFILES.wool;
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Color distance helper to detect motif pixels (for wool-silk lustre contrast)
  const diff12 =
    Math.abs(rgb1[0] - rgb2[0]) +
    Math.abs(rgb1[1] - rgb2[1]) +
    Math.abs(rgb1[2] - rgb2[2]);

  const ks = prof.knotSize;

  for (let y = 0; y < h; y++) {
    // Organic horizontal weft abrash (subtle hand-dyed wool/silk dye lot bands)
    const abrashBand =
      (Math.sin(y * 0.045) * 0.5 +
        Math.sin(y * 0.13 + 1.4) * 0.35 +
        (hash2d(11, Math.floor(y / 5)) - 0.5) * 0.6) *
      prof.abrash;

    const rowIdx = Math.floor(y / ks);
    const rowFrac = (y / ks) - rowIdx;

    // Gentle studio lighting from upper-left to lower-right
    const ny = y / h;

    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      const nx = x / w;
      const colIdx = Math.floor(x / ks);
      const colFrac = (x / ks) - colIdx;

      let delta = abrashBand;

      if (prof.kind === 'pile') {
        // Individual hand-knotted pile tufts with directional nap + micro-crevices
        const knotNoise = (hash2d(colIdx, rowIdx) - 0.5) * prof.grain;
        const fineFiber = (hash2d(x, y) - 0.5) * (prof.grain * 0.55);
        // Subtle shadow at bottom-right of each tuft cluster
        const tuftShade =
          (Math.sin(rowFrac * Math.PI) * Math.sin(colFrac * Math.PI) - 0.45) *
          (prof.grain * 0.42);
        delta += knotNoise + fineFiber + tuftShade;

        // Directional silk / bamboo lustre sheen (stronger on diagonal light sweep)
        let sheenAmt = prof.sheen;
        if (prof.motifSheenBoost > 0 && diff12 > 30) {
          const distToC2 = Math.abs(r - rgb2[0]) + Math.abs(g - rgb2[1]) + Math.abs(b - rgb2[2]);
          const motifWeight = Math.max(0, 1 - distToC2 / (diff12 * 0.75));
          sheenAmt += prof.motifSheenBoost * motifWeight;
        }
        if (sheenAmt > 0.02) {
          const diagLight = Math.exp(-Math.pow((nx * 0.75 + ny * 0.55) - 0.48, 2) / 0.16);
          const fiberGlint = hash2d(colIdx * 3, rowIdx * 2) > 0.72 ? 1.25 : 0.85;
          delta += diagLight * sheenAmt * 42 * fiberGlint;
        }
      } else if (prof.kind === 'flatweave') {
        // Interlocking horizontal weft cords over vertical warp ridges
        const warpPhase = ((colIdx + (rowIdx % 2)) % 2 === 0 ? 1 : -1);
        const rib = Math.sin(rowFrac * Math.PI) * 11 - 5;
        const cross = warpPhase * Math.sin(colFrac * Math.PI) * 7;
        const slub = (hash2d(colIdx, rowIdx) - 0.5) * prof.grain;
        delta += rib + cross + slub;
      } else if (prof.kind === 'braided') {
        // Chunky natural jute braided herringbone cords + organic flecks
        const braidRow = Math.floor(y / ks);
        const dir = braidRow % 2 === 0 ? 1 : -1;
        const diag = ((x * dir + y * 1.4) % (ks * 2)) / (ks * 2);
        const cordProfile = Math.sin(rowFrac * Math.PI) * 18 - 9;
        const plait = Math.sin(diag * Math.PI * 2) * 10;
        const fleck = hash2d(x, y) > 0.92 ? -18 : (hash2d(colIdx, rowIdx) - 0.5) * 18;
        delta += cordProfile + plait + fleck;
        // Subtle warm organic golden-straw undertone for jute
        r += 5;
        g += 2;
        b -= 4;
      }

      // Soft studio directional lighting (warm upper-left, grounded lower-right)
      const studioLight = (0.5 - (nx * 0.55 + ny * 0.45)) * 16;
      delta += studioLight;

      data[i] = clampByte(r + delta);
      data[i + 1] = clampByte(g + delta);
      data[i + 2] = clampByte(b + delta);
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

/* ── Organic Hand-Tied Fringe & Serged Binding ──────────────────────────── */

function drawOrganicFringe(ctx, shapeId, rx, ry, rw, rh) {
  const topFringe = ['rectangle', 'square', 'runner'].includes(shapeId);
  const bottomFringe = ['rectangle', 'square', 'runner', 'arch'].includes(shapeId);
  if (!topFringe && !bottomFringe) return;

  const fringeLen = Math.max(11, Math.min(18, rh * 0.045));
  const strandStep = 4.2;
  const count = Math.max(14, Math.floor((rw - 12) / strandStep));

  const drawSide = (edgeY, dir) => {
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const sx = rx + 6 + t * (rw - 12);
      const jitterX = (hash2d(i, dir > 0 ? 19 : 37) - 0.5) * 1.4;
      const sway = (hash2d(i, dir > 0 ? 53 : 71) - 0.5) * 4.2;
      const len = fringeLen * (0.86 + hash2d(i, dir > 0 ? 89 : 101) * 0.24);
      const ex = sx + sway;
      const ey = edgeY + dir * len;

      // Soft floor shadow under each tassel
      ctx.strokeStyle = 'rgba(44, 24, 20, 0.14)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx + 1, edgeY + 1.5);
      ctx.quadraticCurveTo(sx + sway * 0.45 + 1.2, edgeY + dir * len * 0.55 + 1.5, ex + 1.4, ey + 1.8);
      ctx.stroke();

      // Natural twisted cotton warp yarn strand
      const shade = 216 + Math.round((hash2d(i, 131) - 0.5) * 20);
      ctx.strokeStyle = `rgb(${shade}, ${shade - 9}, ${shade - 22})`;
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx + jitterX, edgeY);
      ctx.quadraticCurveTo(sx + sway * 0.45, edgeY + dir * len * 0.55, ex, ey);
      ctx.stroke();

      // Tiny hand-tied selvedge knot at the base
      if (i % 2 === 0) {
        ctx.fillStyle = `rgb(${shade - 18}, ${shade - 26}, ${shade - 38})`;
        ctx.beginPath();
        ctx.arc(sx + jitterX, edgeY + dir * 1.5, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  if (topFringe) drawSide(ry + 1, -1);
  if (bottomFringe) drawSide(ry + rh - 1, 1);
}

/* ── Main Studio Flatlay Renderer ───────────────────────────────────────── */

export function renderRugFlatlay(canvas, config) {
  if (!canvas) return;
  const {
    shapeId = 'rectangle',
    patternId = 'medallion',
    c1 = '#EFE8DA',
    c2 = '#B5945B',
    materialId = 'wool-silk',
    borderStyle = 'fringed',
    rugWidth = 260,
    rugHeight = 320,
    transparentBg = false,
    fluid = false,
  } = config;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const padX = 36;
  const padY = 40;
  const cssW = rugWidth + padX * 2;
  const cssH = rugHeight + padY * 2;

  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  if (fluid) {
    canvas.style.width = '100%';
    canvas.style.height = 'auto';
  } else {
    canvas.style.width = `${cssW}px`;
    canvas.style.maxWidth = '100%';
    canvas.style.height = 'auto';
  }

  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, cssW, cssH);

  if (!transparentBg) {
    ctx.clearRect(0, 0, cssW, cssH);
  }

  const rgb1 = hexToRgb(c1);
  const rgb2 = hexToRgb(c2);
  const prof = MATERIAL_PROFILES[materialId] || MATERIAL_PROFILES.wool;

  // 1. Build woven textile on an offscreen buffer at crisp resolution
  const texW = Math.round(rugWidth * dpr);
  const texH = Math.round(rugHeight * dpr);
  const off = document.createElement('canvas');
  off.width = texW;
  off.height = texH;
  const offCtx = off.getContext('2d');
  drawPatternBuffer(offCtx, patternId, texW, texH, rgb1, rgb2, borderStyle);
  applyTextileWeave(offCtx, texW, texH, materialId, rgb1, rgb2);

  // 2. Dual-layer realistic floor contact + ambient shadow
  ctx.save();
  ctx.shadowColor = 'rgba(34, 20, 14, 0.22)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetX = 6;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = 'rgba(34, 20, 14, 0.16)';
  traceShapePath(ctx, shapeId, padX, padY, rugWidth, rugHeight);
  ctx.fill();
  ctx.restore();

  // Tight dark contact shadow directly under the rug pile
  ctx.save();
  ctx.shadowColor = 'rgba(28, 16, 12, 0.34)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = Math.max(2.5, prof.thickness * 0.75);
  ctx.fillStyle = rgbStr(mixRgb(rgb1, [30, 18, 14], 0.55));
  traceShapePath(ctx, shapeId, padX, padY, rugWidth, rugHeight);
  ctx.fill();
  ctx.restore();

  // 3. Hand-tied fringe behind/emerging from the rug edge
  if (borderStyle === 'fringed') {
    drawOrganicFringe(ctx, shapeId, padX, padY, rugWidth, rugHeight);
  }

  // 4. Physical pile thickness skirt (subtle 3D edge visible along bottom & right)
  ctx.save();
  traceShapePath(ctx, shapeId, padX + 1.2, padY + prof.thickness * 0.55, rugWidth, rugHeight);
  ctx.fillStyle = rgbStr(mixRgb(rgb1, [24, 15, 11], 0.48));
  ctx.fill();
  ctx.restore();

  // 5. Clipped woven rug surface
  ctx.save();
  traceShapePath(ctx, shapeId, padX, padY, rugWidth, rugHeight);
  ctx.clip();
  ctx.drawImage(off, padX, padY, rugWidth, rugHeight);

  // Soft bevel highlight (top-left) & pile roll shadow (bottom-right) inside edge
  const edgeGrad = ctx.createLinearGradient(padX, padY, padX + rugWidth, padY + rugHeight);
  edgeGrad.addColorStop(0, 'rgba(255, 252, 245, 0.12)');
  edgeGrad.addColorStop(0.15, 'rgba(255, 255, 255, 0)');
  edgeGrad.addColorStop(0.85, 'rgba(0, 0, 0, 0)');
  edgeGrad.addColorStop(1, 'rgba(20, 12, 8, 0.16)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(padX, padY, rugWidth, rugHeight);
  ctx.restore();

  // 6. Hand-serged edge binding (crisp woven yarn lip around perimeter)
  ctx.save();
  traceShapePath(ctx, shapeId, padX + 0.75, padY + 0.75, rugWidth - 1.5, rugHeight - 1.5);
  ctx.strokeStyle = rgbStr(mixRgb(borderStyle === 'bordered' ? rgb2 : rgb1, [35, 22, 16], 0.35), 0.75);
  ctx.lineWidth = 2.2;
  ctx.setLineDash([2.5, 1.5]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(255, 250, 242, 0.25)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/* ── True Macro Weave Detail Renderer ───────────────────────────────────── */

export function renderWeaveMacro(canvas, { materialId = 'wool-silk', c1 = '#EFE8DA', c2 = '#B5945B' }) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = 480;
  const cssH = 290;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  canvas.style.width = '100%';
  canvas.style.height = '100%';

  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);

  const rgb1 = hexToRgb(c1);
  const rgb2 = hexToRgb(c2);
  const prof = MATERIAL_PROFILES[materialId] || MATERIAL_PROFILES.wool;

  // Deep warp backing in crevices
  ctx.fillStyle = rgbStr(mixRgb(rgb1, [20, 14, 10], 0.72));
  ctx.fillRect(0, 0, cssW, cssH);

  // Diagonal motif boundary so user sees BOTH yarns & weave transition in macro
  const isMotifZone = (x, y) => {
    const d = (x / cssW) * 0.72 + (y / cssH) * 0.45;
    return d > 0.56 && d < 0.88;
  };

  if (prof.kind === 'pile') {
    const stepX = materialId === 'silk' ? 6.5 : materialId === 'wool' ? 10 : 8;
    const stepY = stepX * 0.82;
    const rows = Math.ceil(cssH / stepY) + 2;
    const cols = Math.ceil(cssW / stepX) + 2;

    for (let r = -1; r < rows; r++) {
      for (let c = -1; c < cols; c++) {
        const jx = (hash2d(c, r) - 0.5) * stepX * 0.32 * prof.tuftJitter;
        const jy = (hash2d(c + 41, r + 17) - 0.5) * stepY * 0.32 * prof.tuftJitter;
        const x = c * stepX + (r % 2 ? stepX * 0.45 : 0) + jx;
        const y = r * stepY + jy;
        const motif = isMotifZone(x, y);
        const base = motif ? rgb2 : rgb1;
        const toneShift = (hash2d(c * 3, r * 5) - 0.5) * 26;
        const tuftRgb = [
          clampByte(base[0] + toneShift),
          clampByte(base[1] + toneShift),
          clampByte(base[2] + toneShift),
        ];

        // Crevice shadow behind tuft
        ctx.fillStyle = 'rgba(20, 12, 8, 0.38)';
        ctx.beginPath();
        ctx.ellipse(x + 1.4, y + 1.8, stepX * 0.52, stepY * 0.44, -0.35, 0, Math.PI * 2);
        ctx.fill();

        // Main knotted yarn tuft
        const grad = ctx.createRadialGradient(
          x - stepX * 0.16,
          y - stepY * 0.16,
          0.5,
          x,
          y,
          stepX * 0.62
        );
        const sheenBoost =
          materialId === 'silk' || materialId === 'bamboo' || (materialId === 'wool-silk' && motif)
            ? 56
            : 20;
        grad.addColorStop(
          0,
          rgbStr([
            clampByte(tuftRgb[0] + sheenBoost),
            clampByte(tuftRgb[1] + sheenBoost),
            clampByte(tuftRgb[2] + sheenBoost),
          ])
        );
        grad.addColorStop(0.55, rgbStr(tuftRgb));
        grad.addColorStop(
          1,
          rgbStr([
            clampByte(tuftRgb[0] - 32),
            clampByte(tuftRgb[1] - 32),
            clampByte(tuftRgb[2] - 32),
          ])
        );
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(x, y, stepX * 0.54, stepY * 0.46, -0.35 + (hash2d(c, r + 9) - 0.5) * 0.3, 0, Math.PI * 2);
        ctx.fill();

        // Micro ply twist lines inside each tuft
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(x - stepX * 0.22, y + stepY * 0.14);
        ctx.lineTo(x + stepX * 0.22, y - stepY * 0.14);
        ctx.stroke();
      }
    }
  } else if (prof.kind === 'flatweave') {
    const warpW = 14;
    const weftH = 9;
    for (let row = 0; row * weftH < cssH + weftH; row++) {
      for (let col = 0; col * warpW < cssW + warpW; col++) {
        const x = col * warpW;
        const y = row * weftH;
        const motif = isMotifZone(x, y);
        const base = motif ? rgb2 : rgb1;
        const over = (row + col) % 2 === 0;
        const shade = over ? 14 : -14;
        const jitter = (hash2d(col, row) - 0.5) * 14;

        const g = ctx.createLinearGradient(x, y, x, y + weftH);
        g.addColorStop(0, rgbStr([clampByte(base[0] + shade + 16 + jitter), clampByte(base[1] + shade + 16 + jitter), clampByte(base[2] + shade + 16 + jitter)]));
        g.addColorStop(0.5, rgbStr([clampByte(base[0] + shade + jitter), clampByte(base[1] + shade + jitter), clampByte(base[2] + shade + jitter)]));
        g.addColorStop(1, rgbStr([clampByte(base[0] + shade - 22 + jitter), clampByte(base[1] + shade - 22 + jitter), clampByte(base[2] + shade - 22 + jitter)]));

        ctx.fillStyle = g;
        ctx.fillRect(x + 0.6, y + 0.7, warpW - 1.2, weftH - 1.4);
      }
    }
  } else {
    // Braided Natural Jute macro
    const rowH = 18;
    const segW = 20;
    for (let row = 0; row * rowH < cssH + rowH; row++) {
      const dir = row % 2 === 0 ? 1 : -1;
      for (let col = -1; col * segW < cssW + segW * 2; col++) {
        const x = col * segW;
        const y = row * rowH;
        const motif = isMotifZone(x, y);
        const raw = motif ? rgb2 : rgb1;
        // Blend slightly with natural golden jute straw tone
        const base = mixRgb(raw, [186, 152, 108], 0.35);
        const j = (hash2d(col + 13, row + 7) - 0.5) * 24;

        ctx.save();
        ctx.translate(x + segW / 2, y + rowH / 2);
        ctx.rotate(dir * 0.42);
        const g = ctx.createLinearGradient(0, -rowH * 0.45, 0, rowH * 0.45);
        g.addColorStop(0, rgbStr([clampByte(base[0] + 24 + j), clampByte(base[1] + 20 + j), clampByte(base[2] + 12 + j)]));
        g.addColorStop(0.55, rgbStr([clampByte(base[0] + j), clampByte(base[1] + j), clampByte(base[2] + j)]));
        g.addColorStop(1, rgbStr([clampByte(base[0] - 36 + j), clampByte(base[1] - 34 + j), clampByte(base[2] - 28 + j)]));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, 0, segW * 0.68, rowH * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();

        // Fibrous jute strands
        ctx.strokeStyle = 'rgba(65, 42, 20, 0.25)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-segW * 0.45, -2);
        ctx.lineTo(segW * 0.45, -1);
        ctx.moveTo(-segW * 0.4, 2.5);
        ctx.lineTo(segW * 0.4, 3);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // Subtle macro depth-of-field vignette + directional light
  const vig = ctx.createRadialGradient(cssW * 0.45, cssH * 0.42, cssH * 0.2, cssW * 0.5, cssH * 0.5, cssW * 0.72);
  vig.addColorStop(0, 'rgba(255,252,245,0.08)');
  vig.addColorStop(0.7, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(24,14,10,0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, cssW, cssH);

  ctx.restore();
}

/* ── Woven Pattern Thumbnail & Textured Yarn Swatch Renderers ───────────── */

export function renderPatternThumbnail(canvas, { patternId, c1, c2, materialId = 'wool' }) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = 160;
  const h = 104;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  const rgb1 = hexToRgb(c1);
  const rgb2 = hexToRgb(c2);
  drawPatternBuffer(ctx, patternId, canvas.width, canvas.height, rgb1, rgb2, 'none');
  applyTextileWeave(ctx, canvas.width, canvas.height, materialId, rgb1, rgb2);
}

export function renderYarnSwatch(canvas, { c1, c2, materialId = 'wool' }) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = 120;
  const h = 36;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  const rgb1 = hexToRgb(c1);
  const rgb2 = hexToRgb(c2);
  const half = Math.floor(canvas.width / 2);

  ctx.fillStyle = rgbStr(rgb1);
  ctx.fillRect(0, 0, half, canvas.height);
  ctx.fillStyle = rgbStr(rgb2);
  ctx.fillRect(half, 0, canvas.width - half, canvas.height);

  applyTextileWeave(ctx, canvas.width, canvas.height, materialId, rgb1, rgb2);

  // Subtle twisted-yarn divider highlight
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(half - 1, 0, 2, canvas.height);
}
