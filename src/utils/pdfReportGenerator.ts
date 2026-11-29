import {
  Language,
  ParsedResidue,
  PeptideBiophysicalProperties,
  ColorSchemeId,
  LabelFormat,
  LayoutMode,
  NTerminalMod,
  CTerminalMod,
  calculateResidueSideChainCharge,
  getResidueColorStyle,
  getPresentAminoAcidsSummary,
  buildLinearChemicalStructureSvg,
  SCIENTIFIC_REFERENCES,
  APP_CREATOR_INFO,
  encodeJpegCanvasesToPdf,
} from './peptideLogic';
import { IllustrationCustomizations } from '../components/PeptideCanvas';

export interface GeneratePdfReportOptions {
  language: Language;
  residues: ParsedResidue[];
  biophysics: PeptideBiophysicalProperties;
  customizations: IllustrationCustomizations;
  schematicSvgEl: SVGSVGElement | null;
  chemicalSvgEl?: SVGSVGElement | null;
}

const PAGE_W = 1654; // A4 width at 200 DPI
const PAGE_H = 2339; // A4 height at 200 DPI
const MARGIN_X = 72;
const CONTENT_W = PAGE_W - MARGIN_X * 2;

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill?: string,
  stroke?: string,
  lineWidth = 1.5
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
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // If a single long string (like a 1-letter sequence) exceeds maxWidth, slice by character
      if (ctx.measureText(word).width > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function svgStringToImage(svgString: string): Promise<HTMLImageElement> {
  let normalized = svgString;
  if (!normalized.includes('xmlns="http://www.w3.org/2000/svg"')) {
    normalized = normalized.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  const blob = new Blob([normalized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function drawImageContained(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  bgColor = '#FFFFFF'
) {
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 8, bgColor, '#CBD5E1', 1.5);
  const natW = img.naturalWidth || img.width || 960;
  const natH = img.naturalHeight || img.height || 540;
  const pad = 14;
  const availW = boxW - pad * 2;
  const availH = boxH - pad * 2;
  const scale = Math.min(availW / natW, availH / natH);
  const drawW = natW * scale;
  const drawH = natH * scale;
  const drawX = boxX + (boxW - drawW) / 2;
  const drawY = boxY + (boxH - drawH) / 2;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();
}

function drawPageHeaderAndFooter(
  ctx: CanvasRenderingContext2D,
  pageNumber: number,
  totalPages: number,
  isEn: boolean,
  peptideTitle: string
) {
  // White A4 background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Top header banner
  drawRoundedRect(ctx, MARGIN_X, 42, CONTENT_W, 88, 10, '#0F2942');
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(MARGIN_X + 20, 60, 8, 52);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 24px "Syne", "Inter", system-ui, sans-serif';
  ctx.fillText('PEPTIDRAW STUDIO — PEPTIDE ILLUSTRATOR', MARGIN_X + 40, 82);

  ctx.fillStyle = '#93C5FD';
  ctx.font = '600 13.5px "JetBrains Mono", monospace';
  ctx.fillText(
    isEn
      ? `SCIENTIFIC BIOPHYSICAL & STRUCTURAL DOSSIER · ${peptideTitle.toUpperCase()}`
      : `RELATÓRIO TÉCNICO-CIENTÍFICO BIOFÍSICO E ESTRUTURAL · ${peptideTitle.toUpperCase()}`,
    MARGIN_X + 40,
    108
  );

  // Right-aligned Creator & Date info inside header
  const dateStr = new Date().toLocaleDateString(isEn ? 'en-US' : 'pt-BR', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 13.5px "Inter", system-ui, sans-serif';
  ctx.fillText(
    isEn
      ? `Created by ${APP_CREATOR_INFO.creatorName}`
      : `Criado por ${APP_CREATOR_INFO.creatorName}`,
    PAGE_W - MARGIN_X - 22,
    80
  );
  ctx.fillStyle = '#BFDBFE';
  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.fillText(
    `${isEn ? 'Platform' : 'Plataforma'}: ${APP_CREATOR_INFO.platform} · ${dateStr}`,
    PAGE_W - MARGIN_X - 22,
    106
  );
  ctx.textAlign = 'left';

  // Bottom footer bar
  const footerY = PAGE_H - 72;
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, footerY);
  ctx.lineTo(PAGE_W - MARGIN_X, footerY);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = '600 12px "JetBrains Mono", monospace';
  ctx.fillText(
    'PeptiDraw Studio — Peptide Illustrator · IUPAC-IUBMB (1984) · Bjellqvist (1993) · Kyte-Doolittle (1982)',
    MARGIN_X,
    footerY + 26
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F2942';
  ctx.font = '700 12.5px "JetBrains Mono", monospace';
  ctx.fillText(
    `${isEn ? 'Author' : 'Autora'}: ${APP_CREATOR_INFO.creatorName} (${APP_CREATOR_INFO.platform}) · ${
      isEn ? `Page ${pageNumber} of ${totalPages}` : `Página ${pageNumber} de ${totalPages}`
    }`,
    PAGE_W - MARGIN_X,
    footerY + 26
  );
  ctx.textAlign = 'left';
}

function getLayoutLabel(mode: LayoutMode, isEn: boolean): string {
  const mapPt: Record<LayoutMode, string> = {
    zigzag: 'Cadeia Linear em Zig-Zag (Trans-Peptídica)',
    serpentine: 'Serpentina Compacta Multilinha',
    helical_wheel: 'Projeção Axial em Roda Helicoidal α-Hélice (100°/aa)',
    circular: 'Colar Macrocíclico Circular',
    ribbon_backbone: 'Onda Alfa Sinusoidal',
  };
  const mapEn: Record<LayoutMode, string> = {
    zigzag: 'Linear Zig-Zag Chain (Trans-Peptide)',
    serpentine: 'Compact Multi-Row Serpentine',
    helical_wheel: 'α-Helix Helical Wheel Axial Projection (100°/aa)',
    circular: 'Circular Macrocyclic Ring',
    ribbon_backbone: 'Sinusoidal Alpha Wave',
  };
  return isEn ? mapEn[mode] : mapPt[mode];
}

function computePeptideEmpiricalFormula(residues: ParsedResidue[]): string {
  if (residues.length === 0) return 'H2O';
  const counts: Record<string, number> = { C: 0, H: 2, N: 0, O: 1, S: 0 };
  for (const r of residues) {
    const matches = r.info.formula.match(/([A-Z])(\d*)/g) || [];
    for (const token of matches) {
      const el = token[0];
      const numStr = token.slice(1);
      const qty = numStr ? parseInt(numStr, 10) : 1;
      counts[el] = (counts[el] || 0) + qty;
    }
  }
  return ['C', 'H', 'N', 'O', 'S']
    .filter((el) => (counts[el] || 0) > 0)
    .map((el) => `${el}${counts[el] > 1 ? counts[el] : ''}`)
    .join('');
}

function getColorSchemeLabel(scheme: ColorSchemeId, isEn: boolean): string {
  const mapPt: Record<ColorSchemeId, string> = {
    thermal_pka: 'Termodinâmico pKa (Ácidos Quentes Vermelhos → Básicos Frios Azuis)',
    infrared_contrast: 'Infravermelho de Alto Contraste',
    editorial_pastel: 'Publicação Editorial Suave',
    ph_dynamic_charge: 'Ionização Eletrostática Dinâmica no pH Atual',
    hydropathy_warm_cool: 'Hidropatia Termodinâmica Kyte-Doolittle',
  };
  const mapEn: Record<ColorSchemeId, string> = {
    thermal_pka: 'Thermodynamic pKa (Warm Red Acidic → Cool Blue Basic)',
    infrared_contrast: 'High-Contrast Infrared',
    editorial_pastel: 'Soft Editorial Publication',
    ph_dynamic_charge: 'Dynamic Electrostatic Ionization at Current pH',
    hydropathy_warm_cool: 'Kyte-Doolittle Thermodynamic Hydropathy',
  };
  return isEn ? mapEn[scheme] : mapPt[scheme];
}

function getTerminiLabel(nTerm: NTerminalMod, cTerm: CTerminalMod): string {
  const nMap: Record<NTerminalMod, string> = {
    free: 'H₃N⁺—',
    acetyl: 'Ac— (CH₃CO—)',
    biotin: 'Biotin—',
    fitc: 'FITC—',
  };
  const cMap: Record<CTerminalMod, string> = {
    free: '—COO⁻',
    amide: '—CONH₂',
    methyl_ester: '—COOCH₃',
  };
  return `N-Term: ${nMap[nTerm]}  |  C-Term: ${cMap[cTerm]}`;
}

function canvasToJpegBytes(canvas: HTMLCanvasElement, quality = 0.94): Uint8Array {
  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  const base64 = dataUrl.split(',')[1] || '';
  const binaryStr = atob(base64);
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return bytes;
}

/**
 * Generates and downloads a multi-page A4 scientific PDF report containing:
 * - Page 1: Peptide sequence overview, Figure 1 (Schematic Illustration + Caption), Figure 2 (Linear 2D Chemical Structure + Caption)
 * - Page 2: Calculated Biophysical Properties, Figure 3 (Titration Curve + 0-100% Proportional Charge Histogram + Caption),
 *           and Chromatic Map showing ONLY the amino acids present in the current peptide
 * - Page 3+: Residue-by-residue thermodynamic table, complete Scientific Bibliography (6 references), and Creator Attribution (Ana Roberta Johnson)
 */
export async function generateAndDownloadPdfReport(
  options: GeneratePdfReportOptions
): Promise<{ filename: string; pageCount: number }> {
  const {
    language,
    residues,
    biophysics,
    customizations,
    schematicSvgEl,
    chemicalSvgEl,
  } = options;
  const isEn = language === 'en';
  const serializer = new XMLSerializer();

  // Prepare Figure 1 (Schematic SVG)
  let schematicSvgStr = '';
  if (schematicSvgEl) {
    schematicSvgStr = serializer.serializeToString(schematicSvgEl);
  }

  // Prepare Figure 2 (Linear Chemical Structure SVG)
  let chemicalSvgStr = '';
  if (chemicalSvgEl) {
    chemicalSvgStr = serializer.serializeToString(chemicalSvgEl);
  } else {
    chemicalSvgStr = buildLinearChemicalStructureSvg({
      language,
      residues,
      biophysics,
      pH: customizations.pH,
      nTerm: customizations.nTerm,
      cTerm: customizations.cTerm,
      labelFormat: customizations.labelFormat,
      wrapMode: 'wrapped',
      residuesPerRow: 10,
      showResidueLabels: true,
      showExplicitBackboneAtoms: false,
      titleText: `${customizations.titleText} — ${
        isEn ? 'Linear 2D Chemical Structure' : 'Estrutura Química Linear 2D'
      }`,
    });
  }

  const empiricalFormula = computePeptideEmpiricalFormula(residues);

  const [fig1Img, fig2Img] = await Promise.all([
    schematicSvgStr ? svgStringToImage(schematicSvgStr) : Promise.resolve(null),
    svgStringToImage(chemicalSvgStr),
  ]);

  const presentAAs = getPresentAminoAcidsSummary(
    residues,
    customizations.colorScheme,
    customizations.pH
  );

  // Determine how many pages are needed for Page 3+ (residue table + references)
  const MAX_RESIDUES_PAGE3_WITH_REFS = 30;
  const needsSeparateRefsPage = residues.length > MAX_RESIDUES_PAGE3_WITH_REFS;
  const totalPages = needsSeparateRefsPage ? 4 : 3;

  const pageCanvases: HTMLCanvasElement[] = [];

  // =========================================================================
  // PAGE 1: Peptide Identification + Figure 1 (Schematic) + Figure 2 (Linear 2D Chemical)
  // =========================================================================
  {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext('2d')!;

    drawPageHeaderAndFooter(ctx, 1, totalPages, isEn, customizations.titleText);

    // Section 01: Peptide Identification Summary Box
    const box1Y = 148;
    const box1H = 158;
    drawRoundedRect(ctx, MARGIN_X, box1Y, CONTENT_W, box1H, 8, '#F8FAFC', '#CBD5E1', 1.5);
    ctx.fillStyle = '#2563EB';
    ctx.fillRect(MARGIN_X, box1Y + 12, 5, box1H - 24);

    ctx.fillStyle = '#1E3A5F';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(
      isEn
        ? '01 · PRIMARY SEQUENCE & MOLECULAR IDENTIFICATION'
        : '01 · IDENTIFICAÇÃO MOLECULAR E SEQUÊNCIA PRIMÁRIA (IUPAC-IUBMB)',
      MARGIN_X + 20,
      box1Y + 28
    );

    ctx.fillStyle = '#0F2942';
    ctx.font = '700 18px "Inter", system-ui, sans-serif';
    ctx.fillText(
      `${customizations.titleText}  (${biophysics.length} ${isEn ? 'residues' : 'resíduos'} · ${biophysics.molecularWeightDa.toFixed(2)} Da · ${empiricalFormula})`,
      MARGIN_X + 20,
      box1Y + 56
    );

    const seq1L = residues.map((r) => r.code1).join('');
    const seq3L = residues.map((r) => r.code3).join('-');

    ctx.fillStyle = '#334155';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    const seq1Prefix = isEn ? '1-Letter (1L): ' : 'Código 1 Letra (1L): ';
    ctx.fillText(
      `${seq1Prefix}${seq1L.length > 88 ? seq1L.slice(0, 88) + '...' : seq1L}`,
      MARGIN_X + 20,
      box1Y + 84
    );

    ctx.font = '500 12px "JetBrains Mono", monospace';
    const seq3Prefix = isEn ? '3-Letter (3L): ' : 'Código 3 Letras (3L): ';
    const wrapped3L = wrapTextLines(ctx, `${seq3Prefix}${seq3L}`, CONTENT_W - 40);
    wrapped3L.slice(0, 2).forEach((line, idx) => {
      ctx.fillText(line, MARGIN_X + 20, box1Y + 110 + idx * 20);
    });

    // Section 02: Figure 1 (Biophysical Schematic Illustration + Caption)
    const fig1BoxY = 324;
    const fig1BoxH = 928;
    drawRoundedRect(ctx, MARGIN_X, fig1BoxY, CONTENT_W, fig1BoxH, 10, '#F8FAFC', '#CBD5E1', 1.5);

    ctx.fillStyle = '#0F2942';
    ctx.font = '800 15px "JetBrains Mono", monospace';
    ctx.fillText(
      isEn
        ? 'FIGURE 1 · BIOPHYSICAL SCHEMATIC ILLUSTRATION & ACID-BASE CHROMATIC TOPOLOGY'
        : 'FIGURA 1 · ILUSTRAÇÃO ESQUEMÁTICA BIOFÍSICA E TOPOLOGIA CROMÁTICA ÁCIDO-BASE',
      MARGIN_X + 20,
      fig1BoxY + 30
    );

    const fig1ImgBg = customizations.canvasTheme === 'dark' ? '#0B0F19' : '#FFFFFF';
    if (fig1Img) {
      drawImageContained(
        ctx,
        fig1Img,
        MARGIN_X + 18,
        fig1BoxY + 44,
        CONTENT_W - 36,
        742,
        fig1ImgBg
      );
    }

    // Legend / Caption for Figure 1
    const leg1Y = fig1BoxY + 802;
    drawRoundedRect(ctx, MARGIN_X + 18, leg1Y, CONTENT_W - 36, 110, 6, '#EFF6FF', '#BFDBFE', 1.2);
    ctx.fillStyle = '#1E3A5F';
    ctx.font = '700 13px "Inter", system-ui, sans-serif';
    ctx.fillText(
      isEn
        ? `Figure 1 Caption — ${customizations.titleText}:`
        : `Legenda da Figura 1 — ${customizations.titleText}:`,
      MARGIN_X + 32,
      leg1Y + 24
    );

    const caption1Text = isEn
      ? `Schematic peptide representation projected in "${getLayoutLabel(customizations.layoutMode, true)}" topology using the "${getColorSchemeLabel(customizations.colorScheme, true)}" chromatic scale at pH ${customizations.pH.toFixed(1)}. Termini: ${getTerminiLabel(customizations.nTerm, customizations.cTerm)}. Acidic residues (Asp, Glu) are mapped to warm red/orange hues, polar/neutral residues to intermediate green/teal tones, and basic residues (His, Lys, Arg) to cool royal/navy blue hues. Net charge: ${biophysics.netChargeAtPh > 0 ? '+' : ''}${biophysics.netChargeAtPh.toFixed(2)} e; Isoelectric point (pI): ${biophysics.isoelectricPoint.toFixed(2)}.`
      : `Representação esquemática do peptídeo projetada em topologia "${getLayoutLabel(customizations.layoutMode, false)}" utilizando a escala cromática "${getColorSchemeLabel(customizations.colorScheme, false)}" em pH ${customizations.pH.toFixed(1)}. Grupos terminais: ${getTerminiLabel(customizations.nTerm, customizations.cTerm)}. Resíduos ácidos (Asp, Glu) são mapeados em tons quentes (vermelho/laranja), polares e neutros em tons intermediários (âmbar/verde-esmeralda) e básicos (His, Lys, Arg) em tons frios (azul royal/marinho). Carga líquida: ${biophysics.netChargeAtPh > 0 ? '+' : ''}${biophysics.netChargeAtPh.toFixed(2)} e; Ponto isoelétrico (pI): ${biophysics.isoelectricPoint.toFixed(2)}.`;

    ctx.fillStyle = '#334155';
    ctx.font = '400 12.5px "Inter", system-ui, sans-serif';
    const cap1Lines = wrapTextLines(ctx, caption1Text, CONTENT_W - 64);
    cap1Lines.slice(0, 4).forEach((line, idx) => {
      ctx.fillText(line, MARGIN_X + 32, leg1Y + 46 + idx * 18);
    });

    // Section 03: Figure 2 (Linear 2D Chemical Structure + Caption)
    const fig2BoxY = 1270;
    const fig2BoxH = 968;
    drawRoundedRect(ctx, MARGIN_X, fig2BoxY, CONTENT_W, fig2BoxH, 10, '#F8FAFC', '#CBD5E1', 1.5);

    ctx.fillStyle = '#0F2942';
    ctx.font = '800 15px "JetBrains Mono", monospace';
    ctx.fillText(
      isEn
        ? 'FIGURE 2 · LINEAR 2D CHEMICAL STRUCTURE (IUPAC-IUBMB & ACS 1996 SKELETAL FORMULA)'
        : 'FIGURA 2 · ESTRUTURA QUÍMICA LINEAR 2D (FÓRMULA ESQUELÉTICA IUPAC-IUBMB & ACS 1996)',
      MARGIN_X + 20,
      fig2BoxY + 30
    );

    if (fig2Img) {
      drawImageContained(
        ctx,
        fig2Img,
        MARGIN_X + 18,
        fig2BoxY + 44,
        CONTENT_W - 36,
        782,
        '#FFFFFF'
      );
    }

    // Legend / Caption for Figure 2
    const leg2Y = fig2BoxY + 842;
    drawRoundedRect(ctx, MARGIN_X + 18, leg2Y, CONTENT_W - 36, 110, 6, '#F1F5F9', '#CBD5E1', 1.2);
    ctx.fillStyle = '#0F2942';
    ctx.font = '700 13px "Inter", system-ui, sans-serif';
    ctx.fillText(
      isEn
        ? `Figure 2 Caption — Linear 2D Chemical Structure (${biophysics.length} aa):`
        : `Legenda da Figura 2 — Estrutura Química Linear 2D (${biophysics.length} aa):`,
      MARGIN_X + 32,
      leg2Y + 24
    );

    const caption2Text = isEn
      ? `Complete 2D Kekulé skeletal chemical formula of the primary polypeptide chain rendered according to American Chemical Society (ACS 1996) and IUPAC-IUBMB conventions. Displays the N-terminal group (${customizations.nTerm}), sequential trans-peptide amide bonds (—C(=O)—NH—), alpha-carbon stereocenters (Cα), full atomic side chains (R) with ionization states adjusted to pH ${customizations.pH.toFixed(1)}, disulfide bridges (${biophysics.autoDisulfidePairs.length} S–S pairs), and the C-terminal group (${customizations.cTerm}).`
      : `Fórmula estrutural química esquelética 2D (Kekulé) completa da cadeia polipeptídica primária renderizada segundo as convenções da American Chemical Society (ACS 1996) e IUPAC-IUBMB. Explicita o grupo N-terminal (${customizations.nTerm}), as ligações peptídicas amida sequenciais (—C(=O)—NH—), os carbonos alfa quirais (Cα), todas as cadeias laterais atômicas (R) com estados de protonação ajustados para pH ${customizations.pH.toFixed(1)}, pontes dissulfeto (${biophysics.autoDisulfidePairs.length} pares S–S) e o grupo C-terminal (${customizations.cTerm}).`;

    ctx.fillStyle = '#334155';
    ctx.font = '400 12.5px "Inter", system-ui, sans-serif';
    const cap2Lines = wrapTextLines(ctx, caption2Text, CONTENT_W - 64);
    cap2Lines.slice(0, 4).forEach((line, idx) => {
      ctx.fillText(line, MARGIN_X + 32, leg2Y + 46 + idx * 18);
    });

    pageCanvases.push(canvas);
  }

  // =========================================================================
  // PAGE 2: Biophysical Properties + Figure 3 (Titration & Charge Histogram) + Present Amino Acids Chromatic Map
  // =========================================================================
  {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext('2d')!;

    drawPageHeaderAndFooter(ctx, 2, totalPages, isEn, customizations.titleText);

    // Section 04: Calculated Biophysical & Thermodynamic Properties (12-Card Grid)
    const propSecY = 148;
    ctx.fillStyle = '#0F2942';
    ctx.font = '800 15.5px "JetBrains Mono", monospace';
    ctx.fillText(
      isEn
        ? '02 · CALCULATED BIOPHYSICAL, THERMODYNAMIC & SPECTROSCOPIC PROPERTIES'
        : '02 · PROPRIEDADES BIOFÍSICAS, TERMODINÂMICAS E ESPECTROSCÓPICAS CALCULADAS',
      MARGIN_X,
      propSecY + 18
    );

    const metrics = [
      {
        label: isEn ? 'CHAIN LENGTH' : 'COMPRIMENTO DA CADEIA',
        value: `${biophysics.length} aa`,
        sub: isEn ? 'Amino acid residues' : 'Resíduos de aminoácidos',
      },
      {
        label: isEn ? 'MOLECULAR WEIGHT' : 'MASSA MOLECULAR',
        value: `${biophysics.molecularWeightDa.toFixed(2)} Da`,
        sub: isEn ? 'Average isotopic mass (g/mol)' : 'Massa isotópica média (g/mol)',
      },
      {
        label: isEn ? 'ISOELECTRIC POINT (pI)' : 'PONTO ISOELÉTRICO (pI)',
        value: `pH ${biophysics.isoelectricPoint.toFixed(2)}`,
        sub: isEn ? 'Zero net electrostatic charge' : 'Carga eletrostática líquida nula',
      },
      {
        label: isEn
          ? `NET CHARGE (pH ${customizations.pH.toFixed(1)})`
          : `CARGA LÍQUIDA (pH ${customizations.pH.toFixed(1)})`,
        value: `${biophysics.netChargeAtPh > 0 ? '+' : ''}${biophysics.netChargeAtPh.toFixed(2)} e`,
        sub: isEn ? 'Henderson-Hasselbalch sum' : 'Somatório Henderson-Hasselbalch',
      },
      {
        label: isEn ? 'GRAVY HYDROPATHY' : 'HIDROPATIA GRAVY',
        value: `${biophysics.gravyHydropathy > 0 ? '+' : ''}${biophysics.gravyHydropathy.toFixed(2)} K-D`,
        sub: isEn ? 'Kyte-Doolittle grand average' : 'Média Kyte-Doolittle (−4,5 a +4,5)',
      },
      {
        label: isEn ? 'EXTINCTION ε280 (REDUCED)' : 'EXTINÇÃO ε280 (REDUZIDO)',
        value: `${biophysics.extinctionCoeffReduced} M⁻¹cm⁻¹`,
        sub: isEn ? 'Trp (5500) + Tyr (1490)' : 'Trp (5500) + Tyr (1490) · Cys livre',
      },
      {
        label: isEn ? 'EXTINCTION ε280 (OXIDIZED)' : 'EXTINÇÃO ε280 (OXIDADO)',
        value: `${biophysics.extinctionCoeffOxidized} M⁻¹cm⁻¹`,
        sub: isEn
          ? `Includes ${biophysics.autoDisulfidePairs.length} cystine S–S (+125)`
          : `Inclui ${biophysics.autoDisulfidePairs.length} pontes cistina S–S (+125)`,
      },
      {
        label: isEn ? 'ALIPHATIC INDEX' : 'ÍNDICE ALIFÁTICO (IKAI)',
        value: `${biophysics.aliphaticIndex.toFixed(1)}`,
        sub: isEn ? 'Ala, Val, Ile, Leu volume fraction' : 'Fração volumétrica Ala, Val, Ile, Leu',
      },
      {
        label: isEn ? 'AROMATICITY' : 'AROMATICIDADE',
        value: `${biophysics.aromaticityPercent.toFixed(1)}%`,
        sub: isEn ? 'Fraction of Phe, Tyr, Trp' : 'Porcentagem de Phe, Tyr e Trp',
      },
      {
        label: isEn ? 'HYDROPHOBIC MOMENT <μH>' : 'MOMENTO HIDROFÓBICO <μH>',
        value: `${biophysics.hydrophobicMoment.toFixed(2)}`,
        sub: isEn ? 'Eisenberg α-helix (δ = 100°)' : 'Anfipaticidade α-hélice (δ = 100°)',
      },
      {
        label: isEn ? 'MOLECULAR FORMULA' : 'FÓRMULA MOLECULAR BRUTA',
        value: empiricalFormula,
        sub: isEn ? 'Elemental stoichiometry' : 'Estequiometria elementar total',
      },
      {
        label: isEn ? 'BIOCHEMICAL COMPOSITION' : 'COMPOSIÇÃO POR CATEGORIA',
        value: `${biophysics.countsByCategory.acidic} Ác / ${biophysics.countsByCategory.basic} Bás`,
        sub: isEn
          ? `Polar: ${biophysics.countsByCategory.polar} · Apolar: ${biophysics.countsByCategory.nonpolar}`
          : `Polares: ${biophysics.countsByCategory.polar} · Apolares: ${biophysics.countsByCategory.nonpolar}`,
      },
    ];

    const gridCols = 4;
    const cardGap = 14;
    const cardW = (CONTENT_W - cardGap * (gridCols - 1)) / gridCols;
    const cardH = 88;
    const gridStartY = propSecY + 34;

    metrics.forEach((m, idx) => {
      const col = idx % gridCols;
      const row = Math.floor(idx / gridCols);
      const x = MARGIN_X + col * (cardW + cardGap);
      const y = gridStartY + row * (cardH + 12);

      drawRoundedRect(ctx, x, y, cardW, cardH, 7, '#F8FAFC', '#CBD5E1', 1.2);
      ctx.fillStyle = col % 2 === 0 ? '#1E3A5F' : '#2563EB';
      ctx.fillRect(x, y + 10, 4, cardH - 20);

      ctx.fillStyle = '#2563EB';
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillText(m.label, x + 14, y + 24);

      ctx.fillStyle = '#0F2942';
      ctx.font = '800 18px "JetBrains Mono", monospace';
      ctx.fillText(m.value, x + 14, y + 52);

      ctx.fillStyle = '#475569';
      ctx.font = '500 11px "Inter", system-ui, sans-serif';
      ctx.fillText(m.sub, x + 14, y + 73);
    });

    // Section 05: Figure 3 (Titration Curve + Proportional 0-100% Charge Histogram + Caption)
    const fig3Y = 500;
    const fig3H = 510;
    drawRoundedRect(ctx, MARGIN_X, fig3Y, CONTENT_W, fig3H, 10, '#F8FAFC', '#CBD5E1', 1.5);

    ctx.fillStyle = '#0F2942';
    ctx.font = '800 15px "JetBrains Mono", monospace';
    ctx.fillText(
      isEn
        ? `FIGURE 3 · ELECTROSTATIC TITRATION CURVE (pH 1–13) & PROPORTIONAL CHARGE HISTOGRAM (pH ${customizations.pH.toFixed(1)})`
        : `FIGURA 3 · CURVA DE TITULAÇÃO ELETROSTÁTICA (pH 1–13) E HISTOGRAMA PROPORCIONAL DE CARGAS (pH ${customizations.pH.toFixed(1)})`,
      MARGIN_X + 20,
      fig3Y + 30
    );

    // Left panel: Titration Curve Chart
    const chartBoxX = MARGIN_X + 20;
    const chartBoxY = fig3Y + 46;
    const chartBoxW = 720;
    const chartBoxH = 336;
    drawRoundedRect(ctx, chartBoxX, chartBoxY, chartBoxW, chartBoxH, 8, '#FFFFFF', '#CBD5E1', 1.2);

    ctx.fillStyle = '#1E3A5F';
    ctx.font = '700 12.5px "JetBrains Mono", monospace';
    ctx.fillText(
      isEn
        ? `Theoretical Henderson-Hasselbalch Titration Curve (pI = ${biophysics.isoelectricPoint.toFixed(2)})`
        : `Curva de Titulação Teórica de Henderson-Hasselbalch (pI = ${biophysics.isoelectricPoint.toFixed(2)})`,
      chartBoxX + 18,
      chartBoxY + 26
    );

    const plotX = chartBoxX + 66;
    const plotY = chartBoxY + 48;
    const plotW = chartBoxW - 96;
    const plotH = chartBoxH - 92;

    const charges = biophysics.titrationCurve.map((pt) => pt.charge);
    const maxAbsCharge = Math.max(4, ...charges.map((c) => Math.abs(c)));
    const phToX = (val: number) => plotX + ((val - 1) / 12) * plotW;
    const chargeToY = (val: number) => plotY + plotH / 2 - (val / maxAbsCharge) * (plotH / 2);

    // Axes & zero baseline
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.strokeRect(plotX, plotY, plotW, plotH);

    // Dashed zero line
    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(plotX, chargeToY(0));
    ctx.lineTo(plotX + plotW, chargeToY(0));
    ctx.stroke();
    ctx.restore();

    // Active pH vertical line
    ctx.strokeStyle = '#2563EB';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(phToX(customizations.pH), plotY);
    ctx.lineTo(phToX(customizations.pH), plotY + plotH);
    ctx.stroke();

    // Titration Curve Polyline
    ctx.strokeStyle = '#0F2942';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    biophysics.titrationCurve.forEach((pt, idx) => {
      const px = phToX(pt.pH);
      const py = chargeToY(pt.charge);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Isoelectric Point (pI) dot
    const piX = phToX(biophysics.isoelectricPoint);
    const piY = chargeToY(0);
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(piX, piY, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Active pH dot
    const curX = phToX(customizations.pH);
    const curY = chargeToY(biophysics.netChargeAtPh);
    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.arc(curX, curY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Chart Axis labels
    ctx.fillStyle = '#475569';
    ctx.font = '600 11.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`+${maxAbsCharge.toFixed(0)} e`, plotX - 10, plotY + 10);
    ctx.fillText('0 e', plotX - 10, chargeToY(0) + 4);
    ctx.fillText(`−${maxAbsCharge.toFixed(0)} e`, plotX - 10, plotY + plotH);

    ctx.textAlign = 'left';
    ctx.fillText('pH 1.0', plotX, plotY + plotH + 22);
    ctx.textAlign = 'center';
    ctx.fillText('pH 7.0', phToX(7), plotY + plotH + 22);
    ctx.textAlign = 'right';
    ctx.fillText('pH 13.0', plotX + plotW, plotY + plotH + 22);
    ctx.textAlign = 'left';

    // Legend dots inside chart
    ctx.fillStyle = '#DC2626';
    ctx.fillText(`● pI = ${biophysics.isoelectricPoint.toFixed(2)}`, plotX + 12, plotY + plotH - 12);
    ctx.fillStyle = '#2563EB';
    ctx.fillText(
      `● pH ${customizations.pH.toFixed(1)} (${biophysics.netChargeAtPh > 0 ? '+' : ''}${biophysics.netChargeAtPh.toFixed(2)} e)`,
      plotX + 140,
      plotY + plotH - 12
    );

    // Right panel: Proportional Charge Histogram (0-100%)
    const histBoxX = chartBoxX + chartBoxW + 20;
    const histBoxY = chartBoxY;
    const histBoxW = CONTENT_W - chartBoxW - 60;
    const histBoxH = chartBoxH;
    drawRoundedRect(ctx, histBoxX, histBoxY, histBoxW, histBoxH, 8, '#FFFFFF', '#CBD5E1', 1.2);

    let negativeCount = 0;
    let positiveCount = 0;
    let neutralCount = 0;
    let sumNegativeCharge = 0;
    let sumPositiveCharge = 0;

    for (const r of residues) {
      const q = calculateResidueSideChainCharge(r.code1, customizations.pH);
      if (q <= -0.05) {
        negativeCount++;
        sumNegativeCharge += q;
      } else if (q >= 0.05) {
        positiveCount++;
        sumPositiveCharge += q;
      } else {
        neutralCount++;
      }
    }

    const totalRes = Math.max(1, residues.length);
    const negPct = Math.round((negativeCount / totalRes) * 100);
    const posPct = Math.round((positiveCount / totalRes) * 100);
    const neuPct = Math.round((neutralCount / totalRes) * 100);

    ctx.fillStyle = '#1E3A5F';
    ctx.font = '700 12.5px "JetBrains Mono", monospace';
    ctx.fillText(
      isEn
        ? `CHARGE HISTOGRAM (pH ${customizations.pH.toFixed(1)})`
        : `HISTOGRAMA DE CARGAS (pH ${customizations.pH.toFixed(1)})`,
      histBoxX + 20,
      histBoxY + 28
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = '#475569';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText(
      `Σq⁻ ${sumNegativeCharge.toFixed(2)}e · Σq⁺ +${sumPositiveCharge.toFixed(2)}e`,
      histBoxX + histBoxW - 20,
      histBoxY + 28
    );
    ctx.textAlign = 'left';

    const histBins = [
      {
        label: isEn ? 'Negative (−)' : 'Negativos (−)',
        chargeText: `${sumNegativeCharge.toFixed(2)} e`,
        count: negativeCount,
        pct: negPct,
        barWidthPct: negativeCount > 0 ? Math.max(1, negPct) : 0,
        color: '#DC2626',
        badgeBg: '#FEF2F2',
        badgeBorder: '#FECACA',
        badgeText: '#B91C1C',
      },
      {
        label: isEn ? 'Positive (+)' : 'Positivos (+)',
        chargeText: `+${sumPositiveCharge.toFixed(2)} e`,
        count: positiveCount,
        pct: posPct,
        barWidthPct: positiveCount > 0 ? Math.max(1, posPct) : 0,
        color: '#2563EB',
        badgeBg: '#EFF6FF',
        badgeBorder: '#BFDBFE',
        badgeText: '#1D4ED8',
      },
      {
        label: isEn ? 'Neutral (0)' : 'Neutros (0)',
        chargeText: '0.00 e',
        count: neutralCount,
        pct: neuPct,
        barWidthPct: neutralCount > 0 ? Math.max(1, neuPct) : 0,
        color: '#64748B',
        badgeBg: '#F1F5F9',
        badgeBorder: '#CBD5E1',
        badgeText: '#334155',
      },
    ];

    const trackW = histBoxW - 40;
    histBins.forEach((b, idx) => {
      const rowY = histBoxY + 66 + idx * 88;

      ctx.fillStyle = '#0F2942';
      ctx.font = '700 14px "JetBrains Mono", monospace';
      ctx.fillText(b.label, histBoxX + 20, rowY);

      // Right side count + pct and charge badge
      ctx.textAlign = 'right';
      ctx.fillStyle = '#0F2942';
      ctx.font = '700 14px "JetBrains Mono", monospace';
      const countLabel = `${b.count} aa (${b.pct}%)`;
      ctx.fillText(countLabel, histBoxX + histBoxW - 20, rowY);

      const countW = ctx.measureText(countLabel).width;
      const badgeW = 86;
      const badgeX = histBoxX + histBoxW - 20 - countW - badgeW - 14;
      drawRoundedRect(ctx, badgeX, rowY - 17, badgeW, 24, 5, b.badgeBg, b.badgeBorder, 1.2);
      ctx.textAlign = 'center';
      ctx.fillStyle = b.badgeText;
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText(b.chargeText, badgeX + badgeW / 2, rowY - 1);
      ctx.textAlign = 'left';

      // Proportional 0-100% progress bar track
      const barY = rowY + 14;
      const barH = 18;
      drawRoundedRect(ctx, histBoxX + 20, barY, trackW, barH, 4, '#F1F5F9', '#E2E8F0', 1);

      if (b.barWidthPct > 0) {
        const fillW = Math.max(6, (trackW * b.barWidthPct) / 100);
        drawRoundedRect(ctx, histBoxX + 20, barY, fillW, barH, 4, b.color);
      }
    });

    // Caption for Figure 3
    const leg3Y = fig3Y + 394;
    drawRoundedRect(ctx, MARGIN_X + 20, leg3Y, CONTENT_W - 40, 98, 6, '#EFF6FF', '#BFDBFE', 1.2);
    ctx.fillStyle = '#1E3A5F';
    ctx.font = '700 12.5px "Inter", system-ui, sans-serif';
    ctx.fillText(
      isEn
        ? 'Figure 3 Caption — Electrostatic Titration & Proportional Charge Distribution:'
        : 'Legenda da Figura 3 — Titulação Eletrostática e Distribuição Proporcional de Cargas:',
      MARGIN_X + 34,
      leg3Y + 22
    );

    const caption3Text = isEn
      ? `Left: Theoretical net charge titration curve across pH 1.0–13.0 computed via the Henderson-Hasselbalch equation using Bjellqvist pKa constants (red dot: isoelectric point pI = ${biophysics.isoelectricPoint.toFixed(2)}; blue line/dot: active solution pH = ${customizations.pH.toFixed(1)}). Right: Proportional charge histogram at pH ${customizations.pH.toFixed(1)} showing Negative (${negativeCount} aa, ${negPct}%), Positive (${positiveCount} aa, ${posPct}%), and Neutral (${neutralCount} aa, ${neuPct}%) side chains with bar fill widths strictly proportional (0–100%) to each category's percentage.`
      : `Esquerda: Curva de titulação teórica da carga líquida entre pH 1,0 e 13,0 calculada pela equação de Henderson-Hasselbalch com constantes pKa de Bjellqvist (ponto vermelho: ponto isoelétrico pI = ${biophysics.isoelectricPoint.toFixed(2)}; linha/ponto azul: pH ativo da solução = ${customizations.pH.toFixed(1)}). Direita: Histograma proporcional de cargas em pH ${customizations.pH.toFixed(1)} exibindo cadeias laterais Negativas (${negativeCount} aa, ${negPct}%), Positivas (${positiveCount} aa, ${posPct}%) e Neutras (${neutralCount} aa, ${neuPct}%) com preenchimento de barra estritamente proporcional (0–100%) à porcentagem de cada classe.`;

    ctx.fillStyle = '#334155';
    ctx.font = '400 12px "Inter", system-ui, sans-serif';
    const cap3Lines = wrapTextLines(ctx, caption3Text, CONTENT_W - 68);
    cap3Lines.slice(0, 3).forEach((line, idx) => {
      ctx.fillText(line, MARGIN_X + 34, leg3Y + 44 + idx * 18);
    });

    // Section 06: Chromatic Map of ONLY the Amino Acids Present in the Peptide
    const mapSecY = 1032;
    const mapSecH = 1204;
    drawRoundedRect(ctx, MARGIN_X, mapSecY, CONTENT_W, mapSecH, 10, '#F8FAFC', '#CBD5E1', 1.5);

    ctx.fillStyle = '#0F2942';
    ctx.font = '800 15.5px "JetBrains Mono", monospace';
    ctx.fillText(
      isEn
        ? `03 · CHROMATIC MAP OF AMINO ACIDS PRESENT IN THIS PEPTIDE (${presentAAs.length} OF 20 STANDARD AA)`
        : `03 · MAPA CROMÁTICO DOS AMINOÁCIDOS PRESENTES NESTE PEPTÍDEO (${presentAAs.length} DE 20 AA PADRÃO)`,
      MARGIN_X + 20,
      mapSecY + 32
    );

    ctx.fillStyle = '#475569';
    ctx.font = '500 12.5px "Inter", system-ui, sans-serif';
    ctx.fillText(
      isEn
        ? `Displays exclusively the ${presentAAs.length} distinct amino acid species occurring in "${customizations.titleText}", ordered from Warm Acidic to Cool Basic.`
        : `Exibe exclusivamente os ${presentAAs.length} tipos distintos de aminoácidos presentes em "${customizations.titleText}", ordenados do Mais Ácido (Quente) ao Mais Básico (Frio).`,
      MARGIN_X + 20,
      mapSecY + 56
    );

    // Warm-to-Cool Gradient Legend Bar on top right of Section 03
    const gradX = PAGE_W - MARGIN_X - 380;
    const gradY = mapSecY + 20;
    const gradW = 360;
    const gradObj = ctx.createLinearGradient(gradX, 0, gradX + gradW, 0);
    gradObj.addColorStop(0, '#DC2626');
    gradObj.addColorStop(0.22, '#EA580C');
    gradObj.addColorStop(0.45, '#D97706');
    gradObj.addColorStop(0.68, '#0D9488');
    gradObj.addColorStop(1, '#1D4ED8');
    drawRoundedRect(ctx, gradX, gradY, gradW, 12, 6);
    ctx.fillStyle = gradObj;
    ctx.fill();

    ctx.font = '700 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#DC2626';
    ctx.fillText(isEn ? 'Warm Acidic (Asp, Glu)' : 'Ácidos Quentes (Asp, Glu)', gradX, gradY + 28);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#1D4ED8';
    ctx.fillText(
      isEn ? 'Cool Basic (His, Lys, Arg)' : 'Básicos Frios (His, Lys, Arg)',
      gradX + gradW,
      gradY + 28
    );
    ctx.textAlign = 'left';

    // Grid of Present Amino Acids Only (4 columns x up to 5 rows)
    const aaCols = 4;
    const aaGapX = 16;
    const aaGapY = 14;
    const aaCardW = (CONTENT_W - 40 - aaGapX * (aaCols - 1)) / aaCols;
    const aaCardH = 206;
    const aaStartY = mapSecY + 76;

    presentAAs.forEach((item, idx) => {
      const col = idx % aaCols;
      const row = Math.floor(idx / aaCols);
      const x = MARGIN_X + 20 + col * (aaCardW + aaGapX);
      const y = aaStartY + row * (aaCardH + aaGapY);

      drawRoundedRect(ctx, x, y, aaCardW, aaCardH, 8, '#FFFFFF', '#CBD5E1', 1.3);

      // Color Swatch Badge matching the active ColorScheme & pH
      const badgeW = 78;
      const badgeH = 36;
      drawRoundedRect(
        ctx,
        x + 14,
        y + 14,
        badgeW,
        badgeH,
        6,
        item.colorStyle.fill,
        item.colorStyle.border,
        2
      );
      ctx.textAlign = 'center';
      ctx.fillStyle = item.colorStyle.text;
      ctx.font = '800 14.5px "JetBrains Mono", monospace';
      ctx.fillText(`${item.code3} (${item.code1})`, x + 14 + badgeW / 2, y + 37);

      // Count & Percentage Badge on Top Right
      ctx.textAlign = 'right';
      ctx.fillStyle = '#2563EB';
      ctx.font = '800 15px "JetBrains Mono", monospace';
      ctx.fillText(`${item.count}× (${item.percentage}%)`, x + aaCardW - 14, y + 36);
      ctx.textAlign = 'left';

      // Full Amino Acid Name
      const aaName = isEn ? item.info.nameEn : item.info.namePt;
      ctx.fillStyle = '#0F2942';
      ctx.font = '700 16px "Inter", system-ui, sans-serif';
      ctx.fillText(aaName, x + 14, y + 74);

      // Category Label
      const catLabel = isEn ? item.info.categoryLabelEn : item.info.categoryLabelPt;
      ctx.fillStyle = '#475569';
      ctx.font = '500 12px "Inter", system-ui, sans-serif';
      ctx.fillText(catLabel, x + 14, y + 96);

      // Positions in Sequence
      const posList = item.positions.map((p) => `#${p}`).join(', ');
      const posPrefix = isEn ? 'Positions: ' : 'Posições: ';
      const posDisplay =
        (posPrefix + posList).length > 36
          ? (posPrefix + posList).slice(0, 35) + '…'
          : posPrefix + posList;
      ctx.fillStyle = '#1E3A5F';
      ctx.font = '600 11.5px "JetBrains Mono", monospace';
      ctx.fillText(posDisplay, x + 14, y + 120);

      // Divider
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 14, y + 134);
      ctx.lineTo(x + aaCardW - 14, y + 134);
      ctx.stroke();

      // Thermodynamic Details (pKa, Side-chain charge at pH, Mass, Hydropathy)
      const pkaStr =
        item.info.pKaSideChain !== null
          ? `pKa ${item.info.pKaSideChain.toFixed(2)}`
          : isEn
          ? 'pKa: Non-ionizable'
          : 'pKa: Não ionizável';
      const qStr = `${isEn ? 'Charge' : 'Carga'}: ${
        item.sideChainChargeAtPh > 0 ? '+' : ''
      }${item.sideChainChargeAtPh.toFixed(2)}e`;

      ctx.fillStyle = '#334155';
      ctx.font = '600 11.5px "JetBrains Mono", monospace';
      ctx.fillText(`${pkaStr}  ·  ${qStr}`, x + 14, y + 158);
      ctx.fillText(
        `${isEn ? 'Mass' : 'Massa'}: ${item.info.residueMass.toFixed(1)} Da  ·  K-D: ${
          item.info.hydropathy > 0 ? '+' : ''
        }${item.info.hydropathy.toFixed(1)}`,
        x + 14,
        y + 182
      );
    });

    pageCanvases.push(canvas);
  }

  // =========================================================================
  // PAGE 3 (and PAGE 4 if >30 residues): Residue Table + Scientific Bibliography + Creator Credits
  // =========================================================================
  const drawBibliographyAndCreatorSection = (
    ctx: CanvasRenderingContext2D,
    startY: number
  ) => {
    // Bibliography Section Box
    const bibH = 664;
    drawRoundedRect(ctx, MARGIN_X, startY, CONTENT_W, bibH, 10, '#F8FAFC', '#CBD5E1', 1.5);

    ctx.fillStyle = '#0F2942';
    ctx.font = '800 15.5px "JetBrains Mono", monospace';
    ctx.fillText(
      isEn
        ? '05 · SCIENTIFIC REFERENCES & BIOPHYSICAL METHODOLOGY (BIBLIOGRAPHY)'
        : '05 · REFERÊNCIAS CIENTÍFICAS E METODOLOGIA BIOFÍSICA (BIBLIOGRAFIA UTILIZADA)',
      MARGIN_X + 20,
      startY + 30
    );

    const refCols = 2;
    const refGapX = 18;
    const refGapY = 14;
    const refCardW = (CONTENT_W - 40 - refGapX) / refCols;
    const refCardH = 186;
    const refStartY = startY + 48;

    SCIENTIFIC_REFERENCES.forEach((ref, idx) => {
      const col = idx % refCols;
      const row = Math.floor(idx / refCols);
      const x = MARGIN_X + 20 + col * (refCardW + refGapX);
      const y = refStartY + row * (refCardH + refGapY);

      drawRoundedRect(ctx, x, y, refCardW, refCardH, 7, '#FFFFFF', '#CBD5E1', 1.2);

      // Badge
      const badgeText = isEn ? ref.badgeEn : ref.badgePt;
      drawRoundedRect(
        ctx,
        x + 14,
        y + 12,
        290,
        24,
        4,
        idx % 2 === 0 ? '#1E3A5F' : '#2563EB'
      );
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(badgeText, x + 22, y + 28);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#475569';
      ctx.font = '700 11.5px "JetBrains Mono", monospace';
      ctx.fillText(ref.year, x + refCardW - 14, y + 28);
      ctx.textAlign = 'left';

      // Authors
      ctx.fillStyle = '#0F2942';
      ctx.font = '700 12.5px "Inter", system-ui, sans-serif';
      const authorLines = wrapTextLines(ctx, ref.authors, refCardW - 28);
      ctx.fillText(authorLines[0] || ref.authors, x + 14, y + 56);

      // Citation & Journal
      ctx.fillStyle = '#334155';
      ctx.font = '400 11.5px "Inter", system-ui, sans-serif';
      const citText = `"${ref.titleCitation}" ${ref.journal}, ${ref.volumePages}.`;
      const citLines = wrapTextLines(ctx, citText, refCardW - 28);
      citLines.slice(0, 3).forEach((line, lIdx) => {
        ctx.fillText(line, x + 14, y + 78 + lIdx * 17);
      });

      // Scope & DOI
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 14, y + 142);
      ctx.lineTo(x + refCardW - 14, y + 142);
      ctx.stroke();

      ctx.fillStyle = '#475569';
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      const scopeStr = isEn ? ref.scopeEn : ref.scopePt;
      ctx.fillText(
        scopeStr.length > 52 ? scopeStr.slice(0, 51) + '…' : scopeStr,
        x + 14,
        y + 164
      );

      ctx.textAlign = 'right';
      ctx.fillStyle = '#2563EB';
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillText(`DOI: ${ref.doi}`, x + refCardW - 14, y + 164);
      ctx.textAlign = 'left';
    });

    // Creator & Authorship Attribution Box
    const authY = startY + bibH + 18;
    const authH = 148;
    drawRoundedRect(ctx, MARGIN_X, authY, CONTENT_W, authH, 10, '#EFF6FF', '#2563EB', 2);

    ctx.fillStyle = '#0F2942';
    ctx.font = '800 15px "JetBrains Mono", monospace';
    ctx.fillText(
      isEn
        ? '06 · APPLICATION AUTHORSHIP, CREATOR CREDITS & RECOMMENDED CITATION'
        : '06 · CRÉDITOS DE AUTORIA, CRIADORA DO APLICATIVO E CITAÇÃO RECOMENDADA',
      MARGIN_X + 22,
      authY + 30
    );

    ctx.fillStyle = '#1E3A5F';
    ctx.font = '700 15px "Inter", system-ui, sans-serif';
    ctx.fillText(
      isEn
        ? `Application Creator & Author: ${APP_CREATOR_INFO.creatorName}  ·  Software: ${APP_CREATOR_INFO.appName} (${APP_CREATOR_INFO.version})  ·  DOI: ${APP_CREATOR_INFO.doi}`
        : `Criadora e Autora do Aplicativo: ${APP_CREATOR_INFO.creatorName}  ·  Software: ${APP_CREATOR_INFO.appName} (${APP_CREATOR_INFO.version})  ·  DOI: ${APP_CREATOR_INFO.doi}`,
      MARGIN_X + 22,
      authY + 62
    );

    const citeText = isEn
      ? `Recommended Technical Citation: Johnson, A. R. (${new Date().getFullYear()}). ${APP_CREATOR_INFO.appName} (${APP_CREATOR_INFO.version}): High-Resolution Schematic, Linear 2D Chemical Structure, and Thermodynamic Analysis Report for "${customizations.titleText}". Zenodo. ${APP_CREATOR_INFO.doiUrl}`
      : `Citação Técnica Recomendada: Johnson, A. R. (${new Date().getFullYear()}). ${APP_CREATOR_INFO.appName} (${APP_CREATOR_INFO.version}): Relatório Técnico-Científico de Ilustração Esquemática, Estrutura Química Linear 2D e Análise Termodinâmica para "${customizations.titleText}". Zenodo. ${APP_CREATOR_INFO.doiUrl}`;

    ctx.fillStyle = '#334155';
    ctx.font = '500 12.5px "Inter", system-ui, sans-serif';
    const citeLines = wrapTextLines(ctx, citeText, CONTENT_W - 44);
    citeLines.slice(0, 3).forEach((line, idx) => {
      ctx.fillText(line, MARGIN_X + 22, authY + 90 + idx * 20);
    });
  };

  const drawResidueTable = (
    ctx: CanvasRenderingContext2D,
    sliceResidues: ParsedResidue[],
    startY: number,
    tableBoxH: number,
    isContinuation = false
  ) => {
    drawRoundedRect(ctx, MARGIN_X, startY, CONTENT_W, tableBoxH, 10, '#F8FAFC', '#CBD5E1', 1.5);

    ctx.fillStyle = '#0F2942';
    ctx.font = '800 15.5px "JetBrains Mono", monospace';
    ctx.fillText(
      isEn
        ? `04 · RESIDUE-BY-RESIDUE THERMODYNAMIC & STRUCTURAL TABLE (${residues.length} AA)${
            isContinuation ? ' — CONTINUED' : ''
          }`
        : `04 · TABELA TERMODINÂMICA E ESTRUTURAL RESÍDUO A RESÍDUO (${residues.length} AA)${
            isContinuation ? ' — CONTINUAÇÃO' : ''
          }`,
      MARGIN_X + 20,
      startY + 30
    );

    const tableX = MARGIN_X + 18;
    const tableY = startY + 46;
    const tableW = CONTENT_W - 36;
    const rowH = 34;

    // Table Header
    drawRoundedRect(ctx, tableX, tableY, tableW, 36, 6, '#0F2942');
    const cols = [
      { x: tableX + 16, label: '#' },
      { x: tableX + 86, label: isEn ? 'CODE (3L/1L)' : 'CÓDIGO (3L/1L)' },
      { x: tableX + 250, label: isEn ? 'AMINO ACID' : 'AMINOÁCIDO' },
      { x: tableX + 490, label: isEn ? 'BIOCHEMICAL CATEGORY' : 'CATEGORIA BIOQUÍMICA' },
      { x: tableX + 830, label: isEn ? 'FORMULA' : 'FÓRMULA' },
      { x: tableX + 990, label: isEn ? 'MASS (Da)' : 'MASSA (Da)' },
      { x: tableX + 1140, label: 'pKa' },
      {
        x: tableX + 1255,
        label: isEn
          ? `CHARGE (pH ${customizations.pH.toFixed(1)})`
          : `CARGA (pH ${customizations.pH.toFixed(1)})`,
      },
      { x: tableX + 1410, label: 'K-D' },
    ];

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 11.5px "JetBrains Mono", monospace';
    cols.forEach((c) => {
      ctx.fillText(c.label, c.x, tableY + 23);
    });

    sliceResidues.forEach((res, idx) => {
      const ry = tableY + 38 + idx * rowH;
      const bg = idx % 2 === 0 ? '#FFFFFF' : '#F1F5F9';
      ctx.fillStyle = bg;
      ctx.fillRect(tableX, ry, tableW, rowH);

      const style = getResidueColorStyle(res, customizations.colorScheme, customizations.pH);
      const q = calculateResidueSideChainCharge(res.code1, customizations.pH);

      ctx.fillStyle = '#475569';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText(`#${res.index}`, cols[0].x, ry + 22);

      // Color badge for Code
      drawRoundedRect(
        ctx,
        cols[1].x,
        ry + 5,
        84,
        24,
        4,
        style.fill,
        style.border,
        1.2
      );
      ctx.textAlign = 'center';
      ctx.fillStyle = style.text;
      ctx.font = '700 11.5px "JetBrains Mono", monospace';
      ctx.fillText(`${res.code3} (${res.code1})`, cols[1].x + 42, ry + 21);
      ctx.textAlign = 'left';

      // Amino Acid Name
      ctx.fillStyle = '#0F2942';
      ctx.font = '700 12.5px "Inter", system-ui, sans-serif';
      ctx.fillText(isEn ? res.info.nameEn : res.info.namePt, cols[2].x, ry + 22);

      // Category
      ctx.fillStyle = '#334155';
      ctx.font = '500 12px "Inter", system-ui, sans-serif';
      ctx.fillText(
        isEn ? res.info.categoryLabelEn : res.info.categoryLabelPt,
        cols[3].x,
        ry + 22
      );

      // Formula
      ctx.fillStyle = '#1E3A5F';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(res.info.formula, cols[4].x, ry + 22);

      // Mass
      ctx.fillStyle = '#0F2942';
      ctx.fillText(res.info.residueMass.toFixed(2), cols[5].x, ry + 22);

      // pKa
      ctx.fillStyle = '#475569';
      ctx.fillText(
        res.info.pKaSideChain !== null ? res.info.pKaSideChain.toFixed(2) : '—',
        cols[6].x,
        ry + 22
      );

      // Charge at pH
      ctx.fillStyle =
        q <= -0.05 ? '#DC2626' : q >= 0.05 ? '#2563EB' : '#475569';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText(`${q > 0 ? '+' : ''}${q.toFixed(2)} e`, cols[7].x, ry + 22);

      // Hydropathy K-D
      ctx.fillStyle = '#0F2942';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(
        `${res.info.hydropathy > 0 ? '+' : ''}${res.info.hydropathy.toFixed(1)}`,
        cols[8].x,
        ry + 22
      );
    });
  };

  if (!needsSeparateRefsPage) {
    // 3-Page Layout: Page 3 contains Residue Table (up to 30 aa) + Bibliography + Creator Attribution
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext('2d')!;

    drawPageHeaderAndFooter(ctx, 3, 3, isEn, customizations.titleText);

    const tableH = Math.max(240, 102 + residues.length * 34);
    drawResidueTable(ctx, residues, 148, tableH, false);
    drawBibliographyAndCreatorSection(ctx, 1400);

    pageCanvases.push(canvas);
  } else {
    // 4-Page Layout for longer peptides (>30 residues, e.g. Human Insulin 51 aa)
    const page3Residues = residues.slice(0, 56);
    const canvas3 = document.createElement('canvas');
    canvas3.width = PAGE_W;
    canvas3.height = PAGE_H;
    const ctx3 = canvas3.getContext('2d')!;
    drawPageHeaderAndFooter(ctx3, 3, 4, isEn, customizations.titleText);
    drawResidueTable(ctx3, page3Residues, 148, 2040, false);
    pageCanvases.push(canvas3);

    const remainingResidues = residues.slice(56);
    const canvas4 = document.createElement('canvas');
    canvas4.width = PAGE_W;
    canvas4.height = PAGE_H;
    const ctx4 = canvas4.getContext('2d')!;
    drawPageHeaderAndFooter(ctx4, 4, 4, isEn, customizations.titleText);
    if (remainingResidues.length > 0) {
      const remTableH = Math.min(1220, 102 + remainingResidues.length * 34);
      drawResidueTable(ctx4, remainingResidues, 148, remTableH, true);
    }
    drawBibliographyAndCreatorSection(ctx4, 1400);
    pageCanvases.push(canvas4);
  }

  // Encode all rendered A4 canvases into an ISO-32000 PDF 1.4 binary document
  const encodedPages = pageCanvases.map((c) => ({
    jpegBytes: canvasToJpegBytes(c, 0.94),
    widthPx: c.width,
    heightPx: c.height,
  }));

  const pdfBytes = encodeJpegCanvasesToPdf(encodedPages);
  const pdfArrayBuffer = pdfBytes.buffer.slice(
    pdfBytes.byteOffset,
    pdfBytes.byteOffset + pdfBytes.byteLength
  ) as ArrayBuffer;
  const pdfBlob = new Blob([pdfArrayBuffer], { type: 'application/pdf' });
  const pdfUrl = URL.createObjectURL(pdfBlob);

  const sanitizedTitle =
    customizations.titleText
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'peptideo';

  const filename = `${sanitizedTitle}_${
    isEn ? 'scientific_report' : 'relatorio_cientifico'
  }.pdf`;

  const link = document.createElement('a');
  link.href = pdfUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 5000);

  return { filename, pageCount: pageCanvases.length };
}
