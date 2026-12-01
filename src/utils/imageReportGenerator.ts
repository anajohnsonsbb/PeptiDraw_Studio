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
import { IllustrationCustomizations } from '../components/PeptideCanvas';

export type ImageReportFormat = 'tif' | 'png' | 'jpg' | 'svg';
export type ImageReportDpi = 150 | 300 | 600;

export interface CompositeImageReportOptions {
  language: Language;
  residues: ParsedResidue[];
  biophysics: PeptideBiophysicalProperties;
  customizations: IllustrationCustomizations;
  schematicSvgEl: SVGSVGElement | null;
  chemicalWrapMode?: ChemicalWrapMode;
  dpi?: ImageReportDpi;
}

const BASE_WIDTH = 1760;
const BASE_HEIGHT = 1120;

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
  ctx.beginPath();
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
  boxH: number,
  alignX: 'left' | 'center' = 'center',
  alignY: 'top' | 'center' = 'center'
) {
  const iw = img.naturalWidth || img.width || 960;
  const ih = img.naturalHeight || img.height || 540;
  const scale = Math.min(boxW / iw, boxH / ih);
  const drawW = iw * scale;
  const drawH = ih * scale;
  const dx = alignX === 'left' ? boxX : boxX + (boxW - drawW) / 2;
  const dy = alignY === 'top' ? boxY : boxY + (boxH - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

/**
 * Computes the positive, negative, and neutral residue counts and charge sums at the active pH,
 * matching BiophysicalInspector.tsx's Henderson-Hasselbalch charge breakdown.
 */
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
 * Renders the composite scientific image report onto an HTMLCanvasElement.
 * Layout matches the multi-panel publication figure format:
 * - Top-Left: Main visual peptide schematic, molecule name, mass, acid-base chromatic scale,
 *   and 4 Biophysical KPI Cards (Isoelectric Point, Net Charge, GRAVY Hydropathy, Molar Extinction).
 * - Top-Right: Titration Curve & Charge Distribution card (pH 1–13 curve, pI badge, Charge Histogram
 *   with 0–100% proportional bars, Aliphatic Index, Aromaticity, and Hydrophobic Moment <μH>).
 * - Bottom Full-Width: Linear 2D Chemical Structure in monochrome black (#000000 on #FFFFFF).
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
    chemicalWrapMode = 'continuous',
    dpi = 300,
  } = options;

  const isEn = language === 'en';
  const scale = dpi === 600 ? 3.2 : dpi === 300 ? 2.25 : 1.25;
  const widthPx = Math.round(BASE_WIDTH * scale);
  const heightPx = Math.round(BASE_HEIGHT * scale);

  const canvas = document.createElement('canvas');
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  ctx.save();
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Pure White Publication Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  const leftColX = 24;
  const leftColW = 984;

  // 1. TOP-LEFT: Main Visual Schematic Illustration (includes title, length/mass, residue nodes, and chromatic scale)
  if (schematicSvgEl) {
    const serializer = new XMLSerializer();
    const schematicSvgStr = serializer.serializeToString(schematicSvgEl);
    const schematicImg = await loadSvgStringAsImage(schematicSvgStr);
    const reserveLegendH = customizations.showLegendInCanvas ? 0 : 54;
    drawContainedImage(
      ctx,
      schematicImg,
      leftColX,
      12,
      leftColW,
      608 - reserveLegendH,
      'center',
      'top'
    );
  }

  // Fallback Chromatic Scale Bar if showLegendInCanvas was disabled on the main canvas
  if (!customizations.showLegendInCanvas) {
    const legX = leftColX + 18;
    const legY = 568;
    ctx.fillStyle = '#0F2942';
    ctx.font = '700 11.5px "Inter", system-ui, sans-serif';
    ctx.fillText(
      isEn
        ? 'Acid-Base Chromatic Scale (Warm = More Acidic · Cool = More Basic)'
        : 'Escala Cromática Ácido-Base (Quente = Mais Ácido · Frio = Mais Básico)',
      legX,
      legY
    );
    const grad = ctx.createLinearGradient(legX, 0, legX + 460, 0);
    grad.addColorStop(0, '#DC2626');
    grad.addColorStop(0.22, '#EA580C');
    grad.addColorStop(0.45, '#D97706');
    grad.addColorStop(0.68, '#0D9488');
    grad.addColorStop(0.85, '#0284C7');
    grad.addColorStop(1, '#1D4ED8');
    drawRoundedRect(ctx, legX, legY + 6, 460, 11, 5.5, grad);

    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#DC2626';
    ctx.fillText(isEn ? 'Acidic: Asp (D), Glu (E)' : 'Ácidos: Asp (D), Glu (E)', legX, legY + 30);
    ctx.fillStyle = '#475569';
    ctx.fillText(isEn ? 'Polar / Neutral' : 'Polares / Neutros', legX + 178, legY + 30);
    ctx.fillStyle = '#2563EB';
    ctx.fillText(isEn ? 'Basic: His, Lys, Arg' : 'Básicos: His, Lys, Arg', legX + 345, legY + 30);
  }

  // 2. MIDDLE-LEFT: 4 Biophysical Parameter Cards Row (Isoelectric Point, Net Charge, GRAVY, Molar Extinction)
  const kpiStripX = leftColX;
  const kpiStripY = 624;
  const kpiStripW = leftColW;
  const kpiStripH = 136;

  drawRoundedRect(ctx, kpiStripX, kpiStripY, kpiStripW, kpiStripH, 8, '#F8FAFC');
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(kpiStripX, kpiStripY);
  ctx.lineTo(kpiStripX + kpiStripW, kpiStripY);
  ctx.stroke();

  const kpiCards = [
    {
      label: isEn ? 'ISOELECTRIC POINT' : 'PONTO ISOELÉTRICO',
      line2: '',
      value: biophysics.isoelectricPoint.toFixed(2),
      unit: 'pH',
      valueColor: '#0F2942',
      accentColor: '#0F2942',
    },
    {
      label: isEn
        ? `NET CHARGE (PH ${customizations.pH.toFixed(1)})`
        : `CARGA LÍQUIDA (PH ${customizations.pH.toFixed(1)})`,
      line2: '',
      value: `${biophysics.netChargeAtPh > 0 ? '+' : ''}${biophysics.netChargeAtPh.toFixed(2)}`,
      unit: 'e',
      valueColor:
        biophysics.netChargeAtPh > 0.15
          ? '#2563EB'
          : biophysics.netChargeAtPh < -0.15
          ? '#DC2626'
          : '#0F2942',
      accentColor: '#2563EB',
    },
    {
      label: isEn ? 'GRAVY HYDROPATHY' : 'HIDROPATIA GRAVY',
      line2: '',
      value: `${biophysics.gravyHydropathy > 0 ? '+' : ''}${biophysics.gravyHydropathy.toFixed(2)}`,
      unit: 'K-D',
      valueColor: '#0F2942',
      accentColor: '#0F2942',
    },
    {
      label: isEn ? 'MOLAR EXTINCTION (280' : 'EXTINÇÃO MOLAR (280',
      line2: 'NM)',
      value: `${biophysics.extinctionCoeffReduced}`,
      unit: 'M⁻¹cm⁻¹',
      valueColor: '#0F2942',
      accentColor: '#2563EB',
    },
  ];

  const cardGap = 14;
  const cardW = (kpiStripW - 24 - cardGap * 3) / 4;
  const cardH = 108;
  const cardY = kpiStripY + 14;

  kpiCards.forEach((card, idx) => {
    const cx = kpiStripX + 12 + idx * (cardW + cardGap);
    drawRoundedRect(ctx, cx, cardY, cardW, cardH, 8, '#FFFFFF', '#CBD5E1', 1.2);

    // Left vertical accent bar inside card
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cx, cardY, 4, cardH, [8, 0, 0, 8]);
    ctx.fillStyle = card.accentColor;
    ctx.fill();
    ctx.restore();

    // Label
    ctx.fillStyle = '#2563EB';
    ctx.font = '700 10.5px "JetBrains Mono", monospace';
    ctx.fillText(card.label, cx + 16, cardY + 26);
    if (card.line2) {
      ctx.fillText(card.line2, cx + 16, cardY + 41);
    }

    // Value + Unit
    const valY = card.line2 ? cardY + 80 : cardY + 68;
    ctx.fillStyle = card.valueColor;
    ctx.font = '800 24px "JetBrains Mono", monospace';
    ctx.fillText(card.value, cx + 16, valY);
    const valWidth = ctx.measureText(card.value).width;

    ctx.fillStyle = '#475569';
    ctx.font = '600 12.5px "JetBrains Mono", monospace';
    ctx.fillText(card.unit, cx + 16 + valWidth + 6, valY);
  });

  // 3. TOP-RIGHT: Titration Curve & Charge Distribution Card
  const rightX = 1030;
  const rightY = 24;
  const rightW = 706;
  const rightH = 736;

  drawRoundedRect(ctx, rightX, rightY, rightW, rightH, 12, '#FFFFFF', '#CBD5E1', 1.4);

  // Card Title
  ctx.fillStyle = '#0F2942';
  ctx.font = '800 14.5px "JetBrains Mono", monospace';
  if (isEn) {
    ctx.fillText('TITRATION CURVE & CHARGE', rightX + 28, rightY + 40);
    ctx.fillText('DISTRIBUTION', rightX + 28, rightY + 60);
  } else {
    ctx.fillText('CURVA DE TITULAÇÃO & DISTRIBUIÇÃO', rightX + 28, rightY + 40);
    ctx.fillText('DE CARGAS', rightX + 28, rightY + 60);
  }

  // pI Badge on Top-Right
  const piBadgeText = `pI = ${biophysics.isoelectricPoint.toFixed(2)}`;
  ctx.font = '700 13.5px "JetBrains Mono", monospace';
  const piBadgeW = Math.max(110, ctx.measureText(piBadgeText).width + 28);
  const piBadgeX = rightX + rightW - 28 - piBadgeW;
  const piBadgeY = rightY + 26;
  drawRoundedRect(ctx, piBadgeX, piBadgeY, piBadgeW, 34, 6, '#EFF6FF', '#BFDBFE', 1.2);
  ctx.fillStyle = '#2563EB';
  ctx.textAlign = 'center';
  ctx.fillText(piBadgeText, piBadgeX + piBadgeW / 2, piBadgeY + 22);
  ctx.textAlign = 'left';

  // Subtitle
  ctx.fillStyle = '#475569';
  ctx.font = '400 13.5px "Inter", system-ui, sans-serif';
  if (isEn) {
    ctx.fillText(
      'Net charge and histogram of positive and negative residues',
      rightX + 28,
      rightY + 88
    );
    ctx.fillText(
      `at pH ${customizations.pH.toFixed(1)} (Henderson-Hasselbalch).`,
      rightX + 28,
      rightY + 108
    );
  } else {
    ctx.fillText(
      'Carga líquida e histograma de resíduos positivos e negativos',
      rightX + 28,
      rightY + 88
    );
    ctx.fillText(
      `em pH ${customizations.pH.toFixed(1)} (Henderson-Hasselbalch).`,
      rightX + 28,
      rightY + 108
    );
  }

  // Titration Curve Coordinate System
  const plotLeft = rightX + 62;
  const plotRight = rightX + rightW - 36;
  const plotTop = rightY + 140;
  const plotBottom = rightY + 286;
  const plotW = plotRight - plotLeft;
  const plotMidY = (plotTop + plotBottom) / 2;
  const plotHalfH = (plotBottom - plotTop) / 2 - 6;

  const maxAbsCharge = Math.max(
    6,
    ...biophysics.titrationCurve.map((pt) => Math.abs(pt.charge))
  );

  // Y-axis labels (+max, 0, -max)
  ctx.fillStyle = '#475569';
  ctx.font = '600 11.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`+${Math.ceil(maxAbsCharge)}`, plotLeft - 12, plotTop + 8);
  ctx.fillText('0', plotLeft - 12, plotMidY + 4);
  ctx.fillText(`-${Math.ceil(maxAbsCharge)}`, plotLeft - 12, plotBottom);
  ctx.textAlign = 'left';

  // Dashed Zero-Charge Horizontal Reference Line
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(plotLeft, plotMidY);
  ctx.lineTo(plotRight, plotMidY);
  ctx.stroke();
  ctx.restore();

  // Current pH Vertical Marker Line
  const currentPhX = plotLeft + ((customizations.pH - 1) / 12) * plotW;
  ctx.strokeStyle = '#2563EB';
  ctx.lineWidth = 1.85;
  ctx.beginPath();
  ctx.moveTo(currentPhX, plotTop);
  ctx.lineTo(currentPhX, plotBottom);
  ctx.stroke();

  // Henderson-Hasselbalch Titration Curve Polyline
  if (biophysics.titrationCurve.length > 1) {
    ctx.strokeStyle = '#0F2942';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    biophysics.titrationCurve.forEach((pt, idx) => {
      const px = plotLeft + ((pt.pH - 1) / 12) * plotW;
      const py = plotMidY - (pt.charge / maxAbsCharge) * plotHalfH;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }

  // Red Isoelectric Point (pI) Circle on Zero Line
  const piX =
    plotLeft + ((Math.min(13, Math.max(1, biophysics.isoelectricPoint)) - 1) / 12) * plotW;
  ctx.beginPath();
  ctx.arc(piX, plotMidY, 5.8, 0, Math.PI * 2);
  ctx.fillStyle = '#DC2626';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  // Blue Active pH Net Charge Circle
  const currentChargeY = plotMidY - (biophysics.netChargeAtPh / maxAbsCharge) * plotHalfH;
  ctx.beginPath();
  ctx.arc(currentPhX, currentChargeY, 6.4, 0, Math.PI * 2);
  ctx.fillStyle = '#2563EB';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  // X-axis pH labels
  ctx.fillStyle = '#475569';
  ctx.font = '600 12.5px "JetBrains Mono", monospace';
  ctx.fillText('pH 1', plotLeft, plotBottom + 26);
  ctx.textAlign = 'center';
  ctx.fillText('pH 7', plotLeft + plotW / 2, plotBottom + 26);
  ctx.textAlign = 'right';
  ctx.fillText('pH 13', plotRight, plotBottom + 26);
  ctx.textAlign = 'left';

  // Inner Charge Histogram Box
  const histX = rightX + 28;
  const histY = rightY + 340;
  const histW = rightW - 56;
  const histH = 282;
  drawRoundedRect(ctx, histX, histY, histW, histH, 10, '#F8FAFC', '#E2E8F0', 1.2);

  const breakdown = computeChargeBreakdown(residues, customizations.pH);

  // Histogram Header
  ctx.fillStyle = '#0F2942';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillText(
    isEn
      ? `CHARGE HISTOGRAM (PH ${customizations.pH.toFixed(1)})`
      : `HISTOGRAMA DE CARGAS (PH ${customizations.pH.toFixed(1)})`,
    histX + 20,
    histY + 32
  );

  ctx.fillStyle = '#475569';
  ctx.font = '600 12.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(
    `Σq⁻ ${breakdown.negChargeSum.toFixed(2)}e · Σq⁺ +${breakdown.posChargeSum.toFixed(2)}e`,
    histX + histW - 20,
    histY + 32
  );
  ctx.textAlign = 'left';

  const histRows = [
    {
      label: isEn ? 'Negative (−)' : 'Negativos (−)',
      chargeStr: `${breakdown.negChargeSum.toFixed(2)} e`,
      countStr: `${breakdown.negCount} aa (${breakdown.negPct}%)`,
      fillPct: breakdown.negFillWidthPct,
      barColor: '#DC2626',
      badgeBg: '#FEF2F2',
      badgeBorder: '#FECACA',
      badgeText: '#DC2626',
    },
    {
      label: isEn ? 'Positive (+)' : 'Positivos (+)',
      chargeStr: `+${breakdown.posChargeSum.toFixed(2)} e`,
      countStr: `${breakdown.posCount} aa (${breakdown.posPct}%)`,
      fillPct: breakdown.posFillWidthPct,
      barColor: '#2563EB',
      badgeBg: '#EFF6FF',
      badgeBorder: '#BFDBFE',
      badgeText: '#2563EB',
    },
    {
      label: isEn ? 'Neutral (0)' : 'Neutros (0)',
      chargeStr: '0.00 e',
      countStr: `${breakdown.neutralCount} aa (${breakdown.neutralPct}%)`,
      fillPct: breakdown.neutralFillWidthPct,
      barColor: '#64748B',
      badgeBg: '#F1F5F9',
      badgeBorder: '#CBD5E1',
      badgeText: '#334155',
    },
  ];

  const barTrackX = histX + 20;
  const barTrackW = histW - 40;

  histRows.forEach((row, idx) => {
    const ry = histY + 70 + idx * 74;

    // Row title
    ctx.fillStyle = '#0F2942';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.fillText(row.label, barTrackX, ry);

    // Count & percentage on far right
    ctx.fillStyle = '#0F2942';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(row.countStr, barTrackX + barTrackW, ry);
    const countTextW = ctx.measureText(row.countStr).width;

    // Charge pill badge next to count
    ctx.font = '700 12.5px "JetBrains Mono", monospace';
    const badgeW = Math.max(72, ctx.measureText(row.chargeStr).width + 20);
    const badgeX = barTrackX + barTrackW - countTextW - badgeW - 12;
    drawRoundedRect(ctx, badgeX, ry - 16, badgeW, 23, 4, row.badgeBg, row.badgeBorder, 1);
    ctx.fillStyle = row.badgeText;
    ctx.textAlign = 'center';
    ctx.fillText(row.chargeStr, badgeX + badgeW / 2, ry);
    ctx.textAlign = 'left';

    // Proportional 0–100% Progress Bar Track
    const trackY = ry + 13;
    const trackH = 13;
    drawRoundedRect(ctx, barTrackX, trackY, barTrackW, trackH, 4, '#F1F5F9', '#E2E8F0', 1);

    // Filled Portion (strictly proportional to percentage)
    if (row.fillPct > 0) {
      const fillW = Math.max(6, (row.fillPct / 100) * barTrackW);
      drawRoundedRect(ctx, barTrackX, trackY, fillW, trackH, 4, row.barColor);
    }
  });

  // Bottom 3 Metrics inside Right Card (Aliphatic Index, Aromaticity, Moment <μH>)
  const footerDividerY = rightY + 646;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(rightX + 28, footerDividerY);
  ctx.lineTo(rightX + rightW - 28, footerDividerY);
  ctx.stroke();

  const bottomMetrics = [
    {
      label: isEn ? 'Aliphatic Index' : 'Índice Alifático',
      value: biophysics.aliphaticIndex.toFixed(1),
    },
    {
      label: isEn ? 'Aromaticity' : 'Aromaticidade',
      value: `${biophysics.aromaticityPercent.toFixed(1)}%`,
    },
    {
      label: isEn ? 'Moment <μH>' : 'Momento <μH>',
      value: biophysics.hydrophobicMoment.toFixed(2),
    },
  ];

  const colW = (rightW - 56) / 3;
  bottomMetrics.forEach((m, idx) => {
    const mx = rightX + 28 + idx * colW;
    ctx.fillStyle = '#475569';
    ctx.font = '400 14px "Inter", system-ui, sans-serif';
    ctx.fillText(m.label, mx, footerDividerY + 32);

    ctx.fillStyle = '#0F2942';
    ctx.font = '700 19px "JetBrains Mono", monospace';
    ctx.fillText(m.value, mx, footerDividerY + 58);
  });

  // 4. BOTTOM FULL-WIDTH PANEL: Monochrome Black Linear 2D Chemical Structure
  const chemPanelX = 24;
  const chemPanelY = 782;
  const chemPanelW = BASE_WIDTH - 48;
  const chemPanelH = 318;

  // Build dedicated high-clarity chemical SVG in selected wrapMode ('continuous' by default)
  const rawChemSvg = buildLinearChemicalStructureSvg({
    language,
    residues,
    biophysics,
    pH: customizations.pH,
    nTerm: customizations.nTerm,
    cTerm: customizations.cTerm,
    labelFormat: customizations.labelFormat,
    titleText: customizations.titleText,
    wrapMode: chemicalWrapMode,
    residuesPerRow: 10,
    showResidueLabels: true,
    showExplicitBackboneAtoms: false,
    showDisulfideBridges: customizations.showDisulfideBridges,
  });

  // Strip the top title text from the standalone SVG so it matches the sleek reference header line
  const chemImg = await loadSvgStringAsImage(rawChemSvg);

  // Header line above chemical structure matching reference image
  const chemSubLine = isEn
    ? `Linear Primary Polypeptide Chain · ${biophysics.length} Residues · Mass: ${biophysics.molecularWeightDa.toFixed(
        1
      )} Da · pH ${customizations.pH.toFixed(1)} · Net Charge: ${
        biophysics.netChargeAtPh > 0 ? '+' : ''
      }${biophysics.netChargeAtPh.toFixed(2)}`
    : `Cadeia Polipeptídica Primária Linear · ${biophysics.length} Resíduos · Massa: ${biophysics.molecularWeightDa.toFixed(
        1
      )} Da · pH ${customizations.pH.toFixed(1)} · Carga Líquida: ${
        biophysics.netChargeAtPh > 0 ? '+' : ''
      }${biophysics.netChargeAtPh.toFixed(2)}`;

  ctx.fillStyle = '#0F2942';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText(chemSubLine, chemPanelX + 4, chemPanelY + 14);

  // Subtle attribution on far right of divider line
  ctx.fillStyle = '#64748B';
  ctx.font = '500 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(
    `${APP_CREATOR_INFO.appName} · ${isEn ? 'Created by' : 'Criado por'} ${APP_CREATOR_INFO.creatorName} · DOI: ${APP_CREATOR_INFO.doi}`,
    chemPanelX + chemPanelW - 4,
    chemPanelY + 14
  );
  ctx.textAlign = 'left';

  // Crisp Black Horizontal Rule
  ctx.strokeStyle = '#0F2942';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(chemPanelX + 4, chemPanelY + 22);
  ctx.lineTo(chemPanelX + chemPanelW - 4, chemPanelY + 22);
  ctx.stroke();

  // Crop the chemical image vertically to focus on the chemical structure body (skipping its internal header/footer)
  const srcW = chemImg.naturalWidth || chemImg.width || 1200;
  const srcH = chemImg.naturalHeight || chemImg.height || 450;
  const cropTop = Math.min(72, srcH * 0.16);
  const cropBottom = Math.min(42, srcH * 0.1);
  const cropH = Math.max(100, srcH - cropTop - cropBottom);

  const availW = chemPanelW - 8;
  const availH = chemPanelH - 34;
  const fitScale = Math.min(availW / srcW, availH / cropH);
  const targetW = srcW * fitScale;
  const targetH = cropH * fitScale;
  const drawX = chemPanelX + 4 + (availW - targetW) / 2;
  const drawY = chemPanelY + 28 + (availH - targetH) / 2;

  ctx.drawImage(chemImg, 0, cropTop, srcW, cropH, drawX, drawY, targetW, targetH);

  ctx.restore();

  return { canvas, widthPx, heightPx, dpi };
}

/**
 * Exports and triggers a browser file download of the Composite Scientific Image Report
 * in TIFF (.tif), PNG (.png), JPEG (.jpg), or Vector-Embedded SVG (.svg) format.
 */
export async function exportCompositeImageReport(
  options: CompositeImageReportOptions & { format: ImageReportFormat }
): Promise<{ filename: string; widthPx: number; heightPx: number; format: ImageReportFormat; dpi: ImageReportDpi }> {
  const { format, language, customizations, dpi = 300 } = options;
  const isEn = language === 'en';
  const { canvas, widthPx, heightPx } = await renderCompositeImageReportToCanvas(options);
  const baseName = sanitizeFilename(customizations.titleText, isEn);
  const suffix = isEn ? 'image_report' : 'relatorio_imagem';

  if (format === 'tif') {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for TIFF encoding');
    const imageData = ctx.getImageData(0, 0, widthPx, heightPx);
    const tiffBytes = encodeRgbaToBaselineTiff(imageData.data, widthPx, heightPx, dpi);
    const tiffBuffer = tiffBytes.buffer.slice(
      tiffBytes.byteOffset,
      tiffBytes.byteOffset + tiffBytes.byteLength
    ) as ArrayBuffer;
    const blob = new Blob([tiffBuffer], { type: 'image/tiff' });
    const filename = `${baseName}_${suffix}_${dpi}dpi_${widthPx}x${heightPx}.tif`;
    triggerBlobDownload(blob, filename);
    return { filename, widthPx, heightPx, format, dpi };
  }

  if (format === 'svg') {
    const dataUrl = canvas.toDataURL('image/png');
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${widthPx} ${heightPx}" width="${widthPx}" height="${heightPx}">
  <title>${customizations.titleText} — Scientific Image Report (${dpi} DPI)</title>
  <rect width="${widthPx}" height="${heightPx}" fill="#FFFFFF" />
  <image href="${dataUrl}" x="0" y="0" width="${widthPx}" height="${heightPx}" />
</svg>`;
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const filename = `${baseName}_${suffix}_${dpi}dpi.svg`;
    triggerBlobDownload(blob, filename);
    return { filename, widthPx, heightPx, format, dpi };
  }

  const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
  const ext = format === 'jpg' ? 'jpg' : 'png';
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error(`Failed to encode ${ext.toUpperCase()} blob`));
      },
      mimeType,
      0.96
    );
  });
  const filename = `${baseName}_${suffix}_${dpi}dpi_${widthPx}x${heightPx}.${ext}`;
  triggerBlobDownload(blob, filename);
  return { filename, widthPx, heightPx, format, dpi };
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 3000);
}
