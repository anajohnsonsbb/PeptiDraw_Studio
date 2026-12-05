import {
  Language,
  ParsedResidue,
  PeptideBiophysicalProperties,
  ChemicalWrapMode,
  calculateResidueSideChainCharge,
  buildLinearChemicalStructureSvg,
  encodeRgbaToBaselineTiff,
  APP_CREATOR_INFO,
} from './peptideLogic';
import {
  IllustrationCustomizations,
  FigureFontFamily,
  resolveFigureFontCss,
} from '../components/PeptideCanvas';

export type ImageReportFormat = 'tif' | 'png' | 'jpg' | 'svg';
export type ImageReportDpi = 150 | 300 | 600;
export type ImageReportAspect = 'landscape' | 'square' | 'portrait';
export type ImageReportArrangement = 'editorial' | 'stacked' | 'inverted';
export type ImageReportChemMode = 'auto' | ChemicalWrapMode;

export interface CompositeImageReportConfig {
  aspect: ImageReportAspect;
  arrangement: ImageReportArrangement;
  fontFamily: FigureFontFamily;
  fontScale: number; // 0.85 to 1.80
  showHeader: boolean;
  showChromaticScale: boolean;
  showMetrics: boolean;
  showTitration: boolean;
  showChemistry: boolean;
  showFooter: boolean;
  chemicalWrapMode: ImageReportChemMode;
}

export const DEFAULT_IMAGE_REPORT_CONFIG: CompositeImageReportConfig = {
  aspect: 'landscape',
  arrangement: 'editorial',
  fontFamily: 'inter',
  fontScale: 1.2,
  showHeader: true,
  showChromaticScale: true,
  showMetrics: true,
  showTitration: true,
  showChemistry: true,
  showFooter: true,
  chemicalWrapMode: 'auto',
};

export interface CompositeImageReportOptions {
  language: Language;
  residues: ParsedResidue[];
  biophysics: PeptideBiophysicalProperties;
  customizations: IllustrationCustomizations;
  schematicSvgEl: SVGSVGElement | null;
  chemicalWrapMode?: ChemicalWrapMode;
  dpi?: ImageReportDpi;
  config?: Partial<CompositeImageReportConfig>;
}

export function getImageReportBaseDimensions(aspect: ImageReportAspect): {
  width: number;
  height: number;
} {
  switch (aspect) {
    case 'square':
      return { width: 1500, height: 1500 };
    case 'portrait':
      return { width: 1320, height: 1760 };
    case 'landscape':
    default:
      return { width: 1840, height: 1150 };
  }
}

export function getImageReportScaleForDpi(dpi: ImageReportDpi): number {
  return dpi === 600 ? 3.0 : dpi === 300 ? 2.15 : 1.25;
}

function sanitizeFilename(raw: string, isEn: boolean): string {
  return (
    raw
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '') || (isEn ? 'peptide_image_report' : 'relatorio_imagem_peptideo')
  );
}

async function loadSvgStringAsImage(svgString: string): Promise<HTMLImageElement> {
  let normalized = svgString;
  if (!normalized.includes('xmlns="http://www.w3.org/2000/svg"')) {
    normalized = normalized.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  const blob = new Blob([normalized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to rasterize SVG into Image'));
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Produces a clean, tightly-cropped schematic SVG string containing ONLY the peptide diagram
 * (stripping the internal title, subtitle, grid background, and bottom legend so the amino acid
 * chain fills its panel at maximum size with zero wasted margin or redundancy).
 */
function extractCleanSchematicSvg(schematicSvgEl: SVGSVGElement): string {
  const clone = schematicSvgEl.cloneNode(true) as SVGSVGElement;
  clone.querySelectorAll('[data-report-strip]').forEach((el) => el.remove());

  const totalW =
    Number(schematicSvgEl.getAttribute('data-base-width')) ||
    Number(schematicSvgEl.getAttribute('width')) ||
    960;
  const diagramTop = Number(schematicSvgEl.getAttribute('data-diagram-top')) || 76;
  const diagramHeight =
    Number(schematicSvgEl.getAttribute('data-diagram-height')) ||
    Math.max(240, (Number(schematicSvgEl.getAttribute('height')) || 460) - diagramTop - 100);

  // Measure the real bounding box of the live diagram group when available for a razor-tight crop
  let cropX = 16;
  let cropY = Math.max(0, diagramTop + 4);
  let cropW = Math.max(200, totalW - 32);
  let cropH = Math.max(160, diagramHeight - 8);

  try {
    // The main diagram offset <g> sits right after the header <g>
    const groups = Array.from(schematicSvgEl.children).filter(
      (el) => el.tagName.toLowerCase() === 'g' && !el.hasAttribute('data-report-strip')
    ) as SVGGElement[];
    // Pick the diagram group (the one containing residue nodes)
    const diagramGroup =
      groups.find((g) => g.querySelector('[data-residue-node]')) || groups[groups.length - 1];
    if (diagramGroup && typeof diagramGroup.getBBox === 'function') {
      const bb = diagramGroup.getBBox();
      if (bb.width > 40 && bb.height > 40) {
        // Account for the translate(extraPadX, headerHeight) on diagramGroup
        const tr = diagramGroup.getAttribute('transform') || '';
        const match = tr.match(/translate\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/);
        const tx = match ? Number(match[1]) : 0;
        const ty = match ? Number(match[2]) : diagramTop;
        const pad = 16;
        cropX = Math.max(0, tx + bb.x - pad);
        cropY = Math.max(0, ty + bb.y - pad);
        cropW = Math.max(120, bb.width + pad * 2);
        cropH = Math.max(100, bb.height + pad * 2);
      }
    }
  } catch {
    // Fallback to attribute-based crop
  }

  clone.setAttribute('viewBox', `${cropX} ${cropY} ${cropW} ${cropH}`);
  clone.setAttribute('width', String(Math.round(cropW)));
  clone.setAttribute('height', String(Math.round(cropH)));

  const serializer = new XMLSerializer();
  return serializer.serializeToString(clone);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fillStyle?: string | CanvasGradient,
  strokeStyle?: string,
  lineWidth = 1
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawContainedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
) {
  const iw = img.naturalWidth || img.width || 960;
  const ih = img.naturalHeight || img.height || 420;
  const scale = Math.min(boxW / iw, boxH / ih);
  const drawW = iw * scale;
  const drawH = ih * scale;
  const dx = boxX + (boxW - drawW) / 2;
  const dy = boxY + (boxH - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function computeChargeBreakdown(residues: ParsedResidue[], pH: number) {
  let posCount = 0;
  let negCount = 0;
  let neutralCount = 0;
  let posChargeSum = 0;
  let negChargeSum = 0;

  for (const r of residues) {
    const q = calculateResidueSideChainCharge(r.code1, pH);
    if (q > 0.05) {
      posCount++;
      posChargeSum += q;
    } else if (q < -0.05) {
      negCount++;
      negChargeSum += q;
    } else {
      neutralCount++;
    }
  }

  const total = Math.max(1, residues.length);
  return {
    posCount,
    negCount,
    neutralCount,
    posChargeSum,
    negChargeSum,
    posPct: Math.round((posCount / total) * 100),
    negPct: Math.round((negCount / total) * 100),
    neutralPct: Math.round((neutralCount / total) * 100),
    posFillWidthPct: Math.min(100, Math.max(0, (posCount / total) * 100)),
    negFillWidthPct: Math.min(100, Math.max(0, (negCount / total) * 100)),
    neutralFillWidthPct: Math.min(100, Math.max(0, (neutralCount / total) * 100)),
  };
}

/**
 * Renders a deduplicated, high-legibility composite scientific figure onto an HTMLCanvasElement.
 * Adapts cleanly across Landscape (16:10), Square (1:1), and Portrait (3:4), with 3 layout
 * arrangements and 6 independent module toggles.
 */
export async function renderCompositeImageReportToCanvas(
  options: CompositeImageReportOptions
): Promise<{ canvas: HTMLCanvasElement; widthPx: number; heightPx: number; dpi: ImageReportDpi }> {
  const {
    language,
    residues,
    biophysics,
    customizations,
    schematicSvgEl,
    chemicalWrapMode: legacyWrapMode,
    dpi = 300,
    config: rawConfig,
  } = options;

  const cfg: CompositeImageReportConfig = {
    ...DEFAULT_IMAGE_REPORT_CONFIG,
    fontFamily: customizations.figureFontFamily ?? 'inter',
    ...(rawConfig || {}),
    chemicalWrapMode:
      rawConfig?.chemicalWrapMode ?? legacyWrapMode ?? DEFAULT_IMAGE_REPORT_CONFIG.chemicalWrapMode,
  };

  const isEn = language === 'en';
  const fonts = resolveFigureFontCss(cfg.fontFamily);
  const fs = (base: number) => Math.round(base * cfg.fontScale * 10) / 10;

  const { width: baseW, height: baseH } = getImageReportBaseDimensions(cfg.aspect);
  // Expand canvas gently when fontScale > 1.0 so larger typography NEVER squeezes the hero peptide chain
  const extraFontBoost = Math.max(0, cfg.fontScale - 1.0);
  const W = Math.round(baseW * (1 + extraFontBoost * 0.22));
  const H = Math.round(baseH * (1 + extraFontBoost * 0.28));
  const scale = getImageReportScaleForDpi(dpi);
  const widthPx = Math.round(W * scale);
  const heightPx = Math.round(H * scale);

  const canvas = document.createElement('canvas');
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.save();
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Pure White Publication Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  const PAD = 32;
  const GAP = 18;
  const innerW = W - PAD * 2;
  let cursorY = PAD;

  // 1. HEADER (single-row title on left + right-aligned composition summary)
  if (cfg.showHeader) {
    const titleSize = Math.min(54, Math.max(24, fs(32)));
    const subSize = Math.min(26, Math.max(15, fs(17.5)));

    const titleStr =
      customizations.titleText ||
      (isEn ? 'Peptide Biophysical Profile' : 'Perfil Biofísico do Peptídeo');

    const nLabel =
      customizations.nTerm === 'free'
        ? 'H₃N⁺—'
        : customizations.nTerm === 'acetyl'
          ? 'Ac—'
          : customizations.nTerm === 'biotin'
            ? 'Biotin—'
            : 'FITC—';
    const cLabel =
      customizations.cTerm === 'free'
        ? '—COO⁻'
        : customizations.cTerm === 'amide'
          ? '—CONH₂'
          : '—COOMe';

    const subtitle = isEn
      ? `${biophysics.length} aa  ·  ${biophysics.molecularWeightDa.toFixed(1)} Da  ·  pH ${customizations.pH.toFixed(1)}  ·  Termini: ${nLabel} / ${cLabel}${biophysics.autoDisulfidePairs.length > 0 ? `  ·  S–S: ${biophysics.autoDisulfidePairs.length}` : ''}`
      : `${biophysics.length} aa  ·  ${biophysics.molecularWeightDa.toFixed(1)} Da  ·  pH ${customizations.pH.toFixed(1)}  ·  Terminais: ${nLabel} / ${cLabel}${biophysics.autoDisulfidePairs.length > 0 ? `  ·  Pontes S–S: ${biophysics.autoDisulfidePairs.length}` : ''}`;

    ctx.font = `800 ${titleSize}px ${fonts.sans}`;
    const titleW = ctx.measureText(titleStr).width;
    ctx.font = `600 ${subSize}px ${fonts.sans}`;
    const subW = ctx.measureText(subtitle).width;

    const fitsSameRow = titleW + subW + 32 <= innerW;
    const headerH = fitsSameRow
      ? Math.round(titleSize + 24)
      : Math.round(titleSize + subSize + 30);

    // Title (top-left)
    ctx.fillStyle = '#0F2942';
    ctx.font = `800 ${titleSize}px ${fonts.sans}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(titleStr, PAD, cursorY + titleSize + 2);

    // Composition summary (top-right, same baseline when space allows, or right-aligned below if title is very long)
    ctx.fillStyle = '#334155';
    ctx.font = `600 ${subSize}px ${fonts.sans}`;
    ctx.textAlign = 'right';
    ctx.fillText(
      subtitle,
      W - PAD,
      fitsSameRow ? cursorY + titleSize + 2 : cursorY + titleSize + subSize + 14
    );

    // Subtle accent divider
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(PAD, cursorY + headerH - 4);
    ctx.lineTo(W - PAD, cursorY + headerH - 4);
    ctx.stroke();

    cursorY += headerH + 10;
  }

  // Reserve Footer height at bottom
  const footerH = cfg.showFooter ? Math.round(30 + cfg.fontScale * 12) : 0;
  const bottomLimit = H - PAD - footerH - (cfg.showFooter ? 8 : 0);

  // 2. UNIFIED SOFT METRICS STRIP (1 clean card divided into 4 hairline columns — BioRender / Editorial style)
  if (cfg.showMetrics) {
    const lblSize = Math.min(24, Math.max(14.5, fs(16.5)));
    const valSize = Math.min(38, Math.max(22, fs(27)));
    const unitSize = Math.min(20, Math.max(13, fs(15)));
    const metricsH = Math.round(lblSize + valSize + 40);
    const cols = 4;
    const colW = innerW / cols;

    drawRoundedRect(ctx, PAD, cursorY, innerW, metricsH, 14, '#F8FAFC', '#E2E8F0', 1);

    const kpiCards = [
      {
        label: isEn ? 'ISOELECTRIC POINT' : 'PONTO ISOELÉTRICO',
        value: biophysics.isoelectricPoint.toFixed(2),
        unit: 'pH',
        accent: '#0F2942',
      },
      {
        label: isEn
          ? `NET CHARGE (pH ${customizations.pH.toFixed(1)})`
          : `CARGA LÍQUIDA (pH ${customizations.pH.toFixed(1)})`,
        value: `${biophysics.netChargeAtPh > 0 ? '+' : ''}${biophysics.netChargeAtPh.toFixed(2)}`,
        unit: 'e',
        accent:
          biophysics.netChargeAtPh > 0.25
            ? '#1D4ED8'
            : biophysics.netChargeAtPh < -0.25
              ? '#DC2626'
              : '#0F2942',
      },
      {
        label: isEn ? 'GRAVY HYDROPATHY' : 'HIDROPATIA GRAVY',
        value: biophysics.gravyHydropathy.toFixed(2),
        unit: 'K-D',
        accent: '#0F2942',
      },
      {
        label: isEn ? 'MOLAR EXTINCTION (280 nm)' : 'EXTINÇÃO MOLAR (280 nm)',
        value: `${biophysics.extinctionCoeffOxidized}`,
        unit: 'M⁻¹cm⁻¹',
        accent: '#0F2942',
      },
    ];

    kpiCards.forEach((card, i) => {
      const cx = PAD + i * colW;
      if (i > 0) {
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx, cursorY + 14);
        ctx.lineTo(cx, cursorY + metricsH - 14);
        ctx.stroke();
      }

      let actualLblSize = lblSize;
      ctx.font = `700 ${actualLblSize}px ${fonts.sans}`;
      while (ctx.measureText(card.label).width > colW - 36 && actualLblSize > 11) {
        actualLblSize -= 1;
        ctx.font = `700 ${actualLblSize}px ${fonts.sans}`;
      }
      ctx.fillStyle = '#475569';
      ctx.textAlign = 'left';
      ctx.fillText(card.label, cx + 22, cursorY + actualLblSize + 13);

      ctx.fillStyle = card.accent;
      ctx.font = `800 ${valSize}px ${fonts.sans}`;
      ctx.fillText(card.value, cx + 22, cursorY + metricsH - 14);
      const valW = ctx.measureText(card.value).width;

      ctx.fillStyle = '#64748B';
      ctx.font = `600 ${unitSize}px ${fonts.sans}`;
      ctx.fillText(card.unit, cx + 30 + valW, cursorY + metricsH - 16);
    });

    cursorY += metricsH + GAP;
  }

  // Reserve Chromatic Scale height (placed cleanly at bottom of visual area)
  const scaleBarH = cfg.showChromaticScale ? Math.round(62 + cfg.fontScale * 22) : 0;
  const remainingH = Math.max(
    260,
    bottomLimit - cursorY - (cfg.showChromaticScale ? scaleBarH + GAP : 0)
  );

  // Helper to draw clean BioRender-style panel header badge (A / B / C)
  const drawPanelHeader = (x: number, y: number, letter: string, title: string, labelSize: number) => {
    const badgeSize = Math.round(labelSize + 10);
    drawRoundedRect(ctx, x + 18, y + 12, badgeSize, badgeSize, 7, '#0F2942');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${labelSize}px ${fonts.sans}`;
    ctx.textAlign = 'center';
    ctx.fillText(letter, x + 18 + badgeSize / 2, y + 12 + badgeSize - 6);

    ctx.fillStyle = '#0F2942';
    ctx.font = `700 ${labelSize}px ${fonts.sans}`;
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 28 + badgeSize, y + 12 + badgeSize - 6);
    return badgeSize + 20;
  };

  // Helper to draw Schematic Panel (Soft BioRender Card)
  const drawSchematicPanel = async (x: number, y: number, w: number, h: number) => {
    drawRoundedRect(ctx, x, y, w, h, 14, '#F8FAFC', '#E2E8F0', 1);
    const labelSize = Math.min(22, Math.max(13.5, fs(15)));
    const topPad = drawPanelHeader(
      x,
      y,
      'A',
      isEn ? 'Peptide Schematic Representation' : 'Representação Esquemática do Peptídeo',
      labelSize
    );

    // Pure white inner stage so 3D spheres pop cleanly
    drawRoundedRect(ctx, x + 14, y + topPad, w - 28, h - topPad - 14, 10, '#FFFFFF');

    if (schematicSvgEl) {
      const cleanSvg = extractCleanSchematicSvg(schematicSvgEl);
      const img = await loadSvgStringAsImage(cleanSvg);
      drawContainedImage(ctx, img, x + 22, y + topPad + 8, w - 44, h - topPad - 30);
    }
  };

  // Helper to draw Titration Curve & Charge Distribution Panel (GraphPad Prism L-axes + soft area fill)
  const drawTitrationPanel = (
    x: number,
    y: number,
    w: number,
    h: number,
    panelLetter: string
  ) => {
    drawRoundedRect(ctx, x, y, w, h, 14, '#F8FAFC', '#E2E8F0', 1);

    const headerSize = Math.min(22, Math.max(13.5, fs(15)));
    const tickSize = Math.min(21, Math.max(13, fs(14.5)));
    const barLabelSize = Math.min(22, Math.max(13.5, fs(15.5)));
    const subLabelSize = Math.min(20, Math.max(12.5, fs(14.5)));
    const subValSize = Math.min(28, Math.max(17, fs(20)));

    const headerUsed = drawPanelHeader(
      x,
      y,
      panelLetter,
      isEn ? 'Titration Curve & Charges' : 'Curva de Titulação & Cargas',
      headerSize
    );

    // Clean pI Tag on right
    const piText = `pI = ${biophysics.isoelectricPoint.toFixed(2)}`;
    ctx.font = `700 ${tickSize}px ${fonts.sans}`;
    const piW = ctx.measureText(piText).width + 22;
    const piH = Math.round(tickSize + 12);
    drawRoundedRect(ctx, x + w - piW - 18, y + 12, piW, piH, 7, '#FFFFFF', '#BFDBFE', 1);
    ctx.fillStyle = '#1D4ED8';
    ctx.textAlign = 'center';
    ctx.fillText(piText, x + w - piW / 2 - 18, y + 12 + piH - 7);

    // Dynamic vertical budget for plot + histogram + bottom sub-metrics
    const plotTop = y + Math.max(headerUsed + 8, piH + 22);
    const footerStripH = Math.round(subLabelSize + subValSize + 24);
    const rowStep = Math.max(barLabelSize + 13, Math.min(42, Math.round(barLabelSize * 1.8)));
    const histH = rowStep * 3 + 12;
    const plotH = Math.max(115, h - (plotTop - y) - histH - footerStripH - 18);

    const plotLeft = x + Math.max(58, Math.round(tickSize * 3.4));
    const plotRight = x + w - 26;
    const plotW = Math.max(120, plotRight - plotLeft);
    const plotBottom = plotTop + plotH - (tickSize + 14);
    const plotInnerH = Math.max(70, plotBottom - plotTop);

    const curve = biophysics.titrationCurve;
    const maxAbsQ = Math.max(4, ...curve.map((pt) => Math.ceil(Math.abs(pt.charge) + 1)));
    const mapX = (phVal: number) => plotLeft + ((phVal - 1) / 12) * plotW;
    const mapY = (qVal: number) =>
      plotBottom - ((qVal + maxAbsQ) / (2 * maxAbsQ)) * plotInnerH;
    const zeroY = mapY(0);

    // Subtle horizontal gridlines (GraphPad Prism clean look — no closed box!)
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    [maxAbsQ / 2, -maxAbsQ / 2].forEach((val) => {
      const gy = mapY(val);
      ctx.beginPath();
      ctx.moveTo(plotLeft, gy);
      ctx.lineTo(plotRight, gy);
      ctx.stroke();
    });

    // Dashed Zero Charge Reference Line
    ctx.save();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(plotLeft, zeroY);
    ctx.lineTo(plotRight, zeroY);
    ctx.stroke();
    ctx.restore();

    // Soft translucent area shading between curve and zero line (blue for +, red for -)
    if (curve.length > 1) {
      // Positive area clip (above zeroY)
      ctx.save();
      ctx.beginPath();
      ctx.rect(plotLeft, plotTop, plotW, Math.max(0, zeroY - plotTop));
      ctx.clip();
      ctx.beginPath();
      ctx.moveTo(mapX(curve[0].pH), zeroY);
      curve.forEach((pt) => ctx.lineTo(mapX(pt.pH), mapY(pt.charge)));
      ctx.lineTo(mapX(curve[curve.length - 1].pH), zeroY);
      ctx.closePath();
      ctx.fillStyle = 'rgba(37, 99, 235, 0.10)';
      ctx.fill();
      ctx.restore();

      // Negative area clip (below zeroY)
      ctx.save();
      ctx.beginPath();
      ctx.rect(plotLeft, zeroY, plotW, Math.max(0, plotBottom - zeroY));
      ctx.clip();
      ctx.beginPath();
      ctx.moveTo(mapX(curve[0].pH), zeroY);
      curve.forEach((pt) => ctx.lineTo(mapX(pt.pH), mapY(pt.charge)));
      ctx.lineTo(mapX(curve[curve.length - 1].pH), zeroY);
      ctx.closePath();
      ctx.fillStyle = 'rgba(220, 38, 38, 0.08)';
      ctx.fill();
      ctx.restore();

      // Crisp Titration Curve Stroke
      ctx.beginPath();
      curve.forEach((pt, idx) => {
        const px = mapX(pt.pH);
        const py = mapY(pt.charge);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 3.2;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    // Classic L-Axes (Left Y-axis + Bottom X-axis in dark slate)
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(plotLeft, plotTop);
    ctx.lineTo(plotLeft, plotBottom);
    ctx.lineTo(plotRight, plotBottom);
    ctx.stroke();

    // Y-Axis Labels (+max, 0, -max)
    ctx.fillStyle = '#334155';
    ctx.font = `700 ${tickSize}px ${fonts.sans}`;
    ctx.textAlign = 'right';
    ctx.fillText(`+${maxAbsQ}`, plotLeft - 10, plotTop + tickSize);
    ctx.fillText('0', plotLeft - 10, zeroY + Math.round(tickSize * 0.35));
    ctx.fillText(`−${maxAbsQ}`, plotLeft - 10, plotBottom - 2);

    // X-Axis Labels (pH 1, 4, 7, 10, 13)
    ctx.textAlign = 'center';
    [1, 4, 7, 10, 13].forEach((phTick) => {
      const tx = mapX(phTick);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(tx, plotBottom);
      ctx.lineTo(tx, plotBottom + 5);
      ctx.stroke();
      ctx.fillText(`pH ${phTick}`, tx, plotBottom + tickSize + 9);
    });

    // Active pH Vertical Marker & Dot + Direct Callout
    const activeX = mapX(customizations.pH);
    const activeY = mapY(biophysics.netChargeAtPh);
    ctx.save();
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(activeX, plotTop);
    ctx.lineTo(activeX, plotBottom);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(activeX, activeY, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#DC2626';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    // Charge Distribution Horizontal Bars
    const breakdown = computeChargeBreakdown(residues, customizations.pH);
    const histTop = plotBottom + tickSize + 24;
    const barRows = [
      {
        label: isEn ? `Negative (${breakdown.negCount})` : `Negativos (${breakdown.negCount})`,
        pct: breakdown.negPct,
        fillPct: breakdown.negFillWidthPct,
        color: '#DC2626',
      },
      {
        label: isEn ? `Positive (${breakdown.posCount})` : `Positivos (${breakdown.posCount})`,
        pct: breakdown.posPct,
        fillPct: breakdown.posFillWidthPct,
        color: '#2563EB',
      },
      {
        label: isEn ? `Neutral (${breakdown.neutralCount})` : `Neutros (${breakdown.neutralCount})`,
        pct: breakdown.neutralPct,
        fillPct: breakdown.neutralFillWidthPct,
        color: '#64748B',
      },
    ];

    ctx.font = `700 ${barLabelSize}px ${fonts.sans}`;
    const maxLblW = Math.max(...barRows.map((r) => ctx.measureText(r.label).width));
    const lblColW = Math.min(Math.round(w * 0.42), Math.ceil(maxLblW + 18));
    const pctColW = Math.ceil(ctx.measureText('100%').width + 16);
    const barTrackW = Math.max(60, w - 40 - lblColW - pctColW);

    barRows.forEach((row, idx) => {
      const ry = histTop + idx * rowStep;
      ctx.fillStyle = '#0F172A';
      ctx.font = `700 ${barLabelSize}px ${fonts.sans}`;
      ctx.textAlign = 'left';
      ctx.fillText(row.label, x + 20, ry + barLabelSize);

      const bx = x + 20 + lblColW;
      const bh = Math.max(12, Math.min(18, Math.round(barLabelSize * 0.78)));
      const by = ry + Math.round((barLabelSize - bh) / 2) + 2;
      drawRoundedRect(ctx, bx, by, barTrackW, bh, 6, '#E2E8F0');
      if (row.fillPct > 0) {
        drawRoundedRect(
          ctx,
          bx,
          by,
          Math.max(10, (barTrackW * row.fillPct) / 100),
          bh,
          6,
          row.color
        );
      }

      ctx.fillStyle = '#0F2942';
      ctx.font = `800 ${barLabelSize}px ${fonts.sans}`;
      ctx.textAlign = 'right';
      ctx.fillText(`${row.pct}%`, x + w - 20, ry + barLabelSize);
    });

    // Bottom Summary Strip (Aliphatic Index · Aromaticity · Hydrophobic Moment)
    const stripY = y + h - footerStripH;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 18, stripY);
    ctx.lineTo(x + w - 18, stripY);
    ctx.stroke();

    const subMetrics = [
      {
        lbl: isEn ? 'Aliphatic' : 'Alifático',
        val: biophysics.aliphaticIndex.toFixed(1),
      },
      {
        lbl: isEn ? 'Aromaticity' : 'Aromaticidade',
        val: `${biophysics.aromaticityPercent.toFixed(1)}%`,
      },
      {
        lbl: '⟨μH⟩',
        val: biophysics.hydrophobicMoment.toFixed(2),
      },
    ];
    const colWSub = (w - 36) / 3;
    subMetrics.forEach((m, i) => {
      const mx = x + 18 + colWSub * i + colWSub / 2;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#475569';
      ctx.font = `700 ${subLabelSize}px ${fonts.sans}`;
      ctx.fillText(m.lbl, mx, stripY + subLabelSize + 8);
      ctx.fillStyle = '#0F2942';
      ctx.font = `800 ${subValSize}px ${fonts.sans}`;
      ctx.fillText(m.val, mx, stripY + subLabelSize + subValSize + 15);
    });
  };

  // Helper to draw Linear 2D Chemical Structure Panel (Smart Auto-Wrap for ~2x larger atoms on long peptides)
  const drawChemistryPanel = async (
    x: number,
    y: number,
    w: number,
    h: number,
    panelLetter: string
  ) => {
    drawRoundedRect(ctx, x, y, w, h, 14, '#F8FAFC', '#E2E8F0', 1);
    const labelSize = Math.min(22, Math.max(13.5, fs(15)));
    const topPad = drawPanelHeader(
      x,
      y,
      panelLetter,
      isEn
        ? 'Linear 2D Chemical Structure (Kekulé / ACS)'
        : 'Estrutura Química Linear 2D (Kekulé / ACS)',
      labelSize
    );

    drawRoundedRect(ctx, x + 14, y + topPad, w - 28, h - topPad - 14, 10, '#FFFFFF');

    const resolvedWrapMode: ChemicalWrapMode =
      cfg.chemicalWrapMode === 'auto'
        ? residues.length > 14
          ? 'wrapped'
          : 'continuous'
        : cfg.chemicalWrapMode;

    const balancedPerRow =
      cfg.aspect === 'portrait'
        ? Math.min(10, Math.max(6, Math.ceil(residues.length / 3)))
        : Math.min(15, Math.max(8, Math.ceil(residues.length / 2)));

    const chemSvg = buildLinearChemicalStructureSvg({
      language,
      residues,
      biophysics,
      pH: customizations.pH,
      nTerm: customizations.nTerm,
      cTerm: customizations.cTerm,
      labelFormat: customizations.labelFormat,
      titleText: '',
      residuesPerRow: balancedPerRow,
      showExplicitBackboneAtoms: false,
      showResidueLabels: true,
      showDisulfideBridges: customizations.showDisulfideBridges,
      wrapMode: resolvedWrapMode,
      includeChrome: false,
    });
    const chemImg = await loadSvgStringAsImage(chemSvg);
    drawContainedImage(ctx, chemImg, x + 20, y + topPad + 6, w - 40, h - topPad - 26);
  };

  // 3. ADAPTIVE MULTI-PANEL LAYOUT ALLOCATION
  const isPortrait = cfg.aspect === 'portrait';
  const hasTitration = cfg.showTitration;
  const hasChem = cfg.showChemistry;

  if (cfg.arrangement === 'stacked' || isPortrait) {
    // Vertical stacked flow (with optional inverted chemistry-first in portrait/inverted)
    const activeBlocks: Array<'schematic' | 'titration' | 'chemistry'> = [];
    if (cfg.arrangement === 'inverted') {
      if (hasChem) activeBlocks.push('chemistry');
      activeBlocks.push('schematic');
      if (hasTitration) activeBlocks.push('titration');
    } else {
      activeBlocks.push('schematic');
      if (hasTitration) activeBlocks.push('titration');
      if (hasChem) activeBlocks.push('chemistry');
    }

    // In Landscape + Stacked with both titration & chemistry, place titration + chemistry side-by-side in bottom row for maximum clarity
    if (cfg.arrangement === 'stacked' && cfg.aspect === 'landscape' && hasTitration && hasChem) {
      const topH = Math.round((remainingH - GAP) * 0.52);
      const botH = remainingH - GAP - topH;
      await drawSchematicPanel(PAD, cursorY, innerW, topH);
      const botY = cursorY + topH + GAP;
      const titW = Math.round((innerW - GAP) * 0.44);
      const chemW = innerW - GAP - titW;
      drawTitrationPanel(PAD, botY, titW, botH, 'B');
      await drawChemistryPanel(PAD + titW + GAP, botY, chemW, botH, 'C');
    } else {
      const weights: Record<'schematic' | 'titration' | 'chemistry', number> = {
        schematic: activeBlocks.length === 1 ? 1 : activeBlocks.length === 2 ? 0.56 : 0.40,
        titration: activeBlocks.length === 2 ? 0.44 : 0.34,
        chemistry: activeBlocks.length === 2 ? 0.44 : 0.26,
      };
      const totalWeight = activeBlocks.reduce((acc, b) => acc + weights[b], 0);
      const availH = remainingH - GAP * (activeBlocks.length - 1);
      let yPos = cursorY;
      const letters = ['A', 'B', 'C'];
      for (let i = 0; i < activeBlocks.length; i++) {
        const blk = activeBlocks[i];
        const bh = Math.round((availH * weights[blk]) / totalWeight);
        if (blk === 'schematic') {
          await drawSchematicPanel(PAD, yPos, innerW, bh);
        } else if (blk === 'titration') {
          drawTitrationPanel(PAD, yPos, innerW, bh, letters[i]);
        } else {
          await drawChemistryPanel(PAD, yPos, innerW, bh, letters[i]);
        }
        yPos += bh + GAP;
      }
    }
  } else {
    // Editorial or Inverted in Landscape / Square: 2-column top row (Hero 64% schematic + 36% titration) + generous bottom chemistry strip
    const topRowH = hasChem
      ? Math.round((remainingH - GAP) * (cfg.aspect === 'square' ? 0.62 : 0.63))
      : remainingH;
    const botRowH = hasChem ? remainingH - GAP - topRowH : 0;

    if (hasTitration) {
      const schemW = Math.round((innerW - GAP) * 0.64);
      const titW = innerW - GAP - schemW;
      if (cfg.arrangement === 'inverted') {
        drawTitrationPanel(PAD, cursorY, titW, topRowH, 'A');
        await drawSchematicPanel(PAD + titW + GAP, cursorY, schemW, topRowH);
      } else {
        await drawSchematicPanel(PAD, cursorY, schemW, topRowH);
        drawTitrationPanel(PAD + schemW + GAP, cursorY, titW, topRowH, 'B');
      }
    } else {
      await drawSchematicPanel(PAD, cursorY, innerW, topRowH);
    }

    if (hasChem) {
      const chemLetter = hasTitration ? 'C' : 'B';
      await drawChemistryPanel(PAD, cursorY + topRowH + GAP, innerW, botRowH, chemLetter);
    }
  }

  // 4. CHROMATIC SCALE BAR (single clean soft card, zero duplication)
  if (cfg.showChromaticScale) {
    const sy = cursorY + remainingH + GAP;
    drawRoundedRect(ctx, PAD, sy, innerW, scaleBarH, 14, '#F8FAFC', '#E2E8F0', 1);

    const lblSize = Math.min(22, Math.max(13.5, fs(15)));
    ctx.fillStyle = '#0F2942';
    ctx.font = `700 ${lblSize}px ${fonts.sans}`;
    ctx.textAlign = 'left';
    ctx.fillText(
      isEn
        ? 'Acid–Base Chromatic Scale (Warm = Acidic · Cool = Basic)'
        : 'Escala Cromática Ácido–Base (Quente = Ácido · Frio = Básico)',
      PAD + 18,
      sy + lblSize + 10
    );

    // Right-aligned residue breakdown counts
    const countsText = isEn
      ? `Acidic (D,E): ${biophysics.countsByCategory.acidic}  ·  Polar: ${biophysics.countsByCategory.polar}  ·  Nonpolar: ${biophysics.countsByCategory.nonpolar}  ·  Basic (H,K,R): ${biophysics.countsByCategory.basic}`
      : `Ácidos (D,E): ${biophysics.countsByCategory.acidic}  ·  Polares: ${biophysics.countsByCategory.polar}  ·  Apolares: ${biophysics.countsByCategory.nonpolar}  ·  Básicos (H,K,R): ${biophysics.countsByCategory.basic}`;
    ctx.fillStyle = '#334155';
    ctx.font = `600 ${Math.max(12.5, lblSize - 1)}px ${fonts.sans}`;
    ctx.textAlign = 'right';
    ctx.fillText(countsText, W - PAD - 18, sy + lblSize + 10);

    // Gradient Bar
    const barX = PAD + 18;
    const barW = innerW - 36;
    const barY = sy + lblSize + 18;
    const barH = 14;
    const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    grad.addColorStop(0, '#DC2626');
    grad.addColorStop(0.22, '#EA580C');
    grad.addColorStop(0.42, '#D97706');
    grad.addColorStop(0.62, '#0D9488');
    grad.addColorStop(0.82, '#0284C7');
    grad.addColorStop(1, '#1D4ED8');
    drawRoundedRect(ctx, barX, barY, barW, barH, 7, grad, '#CBD5E1', 0.8);

    const endSize = Math.min(20, Math.max(12.5, lblSize - 1));
    ctx.font = `700 ${endSize}px ${fonts.sans}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#DC2626';
    ctx.fillText(isEn ? 'Acidic: Asp (D), Glu (E)' : 'Ácidos: Asp (D), Glu (E)', barX, barY + barH + endSize + 5);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#334155';
    ctx.fillText(isEn ? 'Polar / Neutral' : 'Polares / Neutros', barX + barW / 2, barY + barH + endSize + 5);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#1D4ED8';
    ctx.fillText(isEn ? 'Basic: His, Lys, Arg' : 'Básicos: His, Lys, Arg', barX + barW, barY + barH + endSize + 5);
  }

  // 5. FOOTER (Software & Zenodo DOI)
  if (cfg.showFooter) {
    const fy = H - PAD - 4;
    const fSize = Math.min(20, Math.max(13, fs(14.5)));
    ctx.fillStyle = '#475569';
    ctx.font = `600 ${fSize}px ${fonts.sans}`;
    ctx.textAlign = 'left';
    ctx.fillText(
      `${APP_CREATOR_INFO.appName} (${APP_CREATOR_INFO.version})`,
      PAD,
      fy
    );
    ctx.textAlign = 'right';
    ctx.fillStyle = '#1D4ED8';
    ctx.fillText(`DOI: ${APP_CREATOR_INFO.doi}`, W - PAD, fy);
  }

  ctx.restore();
  return { canvas, widthPx, heightPx, dpi };
}

export async function exportCompositeImageReport(
  options: CompositeImageReportOptions & { format: ImageReportFormat }
): Promise<{ filename: string; widthPx: number; heightPx: number; dpi: ImageReportDpi }> {
  const { format, language, customizations } = options;
  const isEn = language === 'en';
  const aspectTag = options.config?.aspect ?? 'landscape';

  const { canvas, widthPx, heightPx, dpi } = await renderCompositeImageReportToCanvas(options);
  const baseName = sanitizeFilename(customizations.titleText, isEn);
  const filenameBase = `${baseName}_report_${aspectTag}_${dpi}dpi_${widthPx}x${heightPx}`;

  let blob: Blob;
  let ext = format;

  if (format === 'tif') {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable for TIFF encoding');
    const imgData = ctx.getImageData(0, 0, widthPx, heightPx);
    const tiffBytes = encodeRgbaToBaselineTiff(imgData.data, widthPx, heightPx, dpi);
    blob = new Blob([tiffBytes.buffer as ArrayBuffer], { type: 'image/tiff' });
  } else if (format === 'jpg') {
    blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode JPEG'))),
        'image/jpeg',
        0.96
      );
    });
  } else if (format === 'svg') {
    const pngDataUrl = canvas.toDataURL('image/png');
    const svgWrapper = `<svg xmlns="http://www.w3.org/2000/svg" width="${widthPx}" height="${heightPx}" viewBox="0 0 ${widthPx} ${heightPx}"><image href="${pngDataUrl}" width="${widthPx}" height="${heightPx}" /></svg>`;
    blob = new Blob([svgWrapper], { type: 'image/svg+xml;charset=utf-8' });
  } else {
    blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode PNG'))),
        'image/png'
      );
    });
  }

  const filename = `${filenameBase}.${ext}`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return { filename, widthPx, heightPx, dpi };
}
