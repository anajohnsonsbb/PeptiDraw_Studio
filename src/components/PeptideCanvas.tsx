import React, { useState } from 'react';
import {
  Language,
  ParsedResidue,
  ColorSchemeId,
  LayoutMode,
  LabelFormat,
  NodeShape,
  NTerminalMod,
  CTerminalMod,
  PeptideBiophysicalProperties,
  computePeptideLayout,
  getResidueColorStyle,
  formatResidueLabel,
  calculateResidueSideChainCharge,
} from '../utils/peptideLogic';
import { ZoomIn, ZoomOut, RotateCcw, Maximize2 } from 'lucide-react';
import { motion } from 'motion/react';

export type RenderStyleMode = 'biorender_3d' | 'flat_editorial' | 'halo_ring';
export type FigureFontFamily = 'inter' | 'arial' | 'serif' | 'mono';

export function resolveFigureFontCss(family: FigureFontFamily = 'inter'): {
  sans: string;
  mono: string;
} {
  switch (family) {
    case 'arial':
      return {
        sans: "Arial, Helvetica, 'Liberation Sans', sans-serif",
        mono: "Arial, Helvetica, 'Liberation Sans', sans-serif",
      };
    case 'serif':
      return {
        sans: "Georgia, 'Times New Roman', Times, serif",
        mono: "Georgia, 'Times New Roman', Times, serif",
      };
    case 'mono':
      return {
        sans: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
        mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
      };
    case 'inter':
    default:
      return {
        sans: "'Inter', 'Plus Jakarta Sans', system-ui, sans-serif",
        mono: "'JetBrains Mono', ui-monospace, monospace",
      };
  }
}

export interface IllustrationCustomizations {
  labelFormat: LabelFormat;
  layoutMode: LayoutMode;
  colorScheme: ColorSchemeId;
  renderStyle: RenderStyleMode;
  nodeShape: NodeShape;
  nodeRadius: number;
  residueFontSize: number;
  terminalFontSize: number;
  titleFontSize?: number;
  legendFontSize?: number;
  figureFontFamily?: FigureFontFamily;
  nodeSpacing: number;
  columnsPerRow: number;
  bondThickness: number;
  showResidueNumbers: boolean;
  showChargeBadges: boolean;
  showDisulfideBridges: boolean;
  showTerminalCaps: boolean;
  showLegendInCanvas: boolean;
  canvasTheme: 'light' | 'dark' | 'transparent';
  pH: number;
  nTerm: NTerminalMod;
  cTerm: CTerminalMod;
  titleText: string;
}

interface PeptideCanvasProps {
  language: Language;
  residues: ParsedResidue[];
  customizations: IllustrationCustomizations;
  biophysics: PeptideBiophysicalProperties;
  selectedResidueIndex: number | null;
  highlightedAminoAcidCode: string | null;
  onSelectResidue: (index: number) => void;
  svgRef: React.RefObject<SVGSVGElement | null>;
  onOpenExportModal: () => void;
}

const N_TERM_LABELS_PT: Record<NTerminalMod, string> = {
  free: 'H₃N⁺',
  acetyl: 'Ac-HN',
  biotin: 'Biotina-HN',
  fitc: 'FITC-HN',
};

const N_TERM_LABELS_EN: Record<NTerminalMod, string> = {
  free: 'H₃N⁺',
  acetyl: 'Ac-HN',
  biotin: 'Biotin-HN',
  fitc: 'FITC-HN',
};

const C_TERM_LABELS: Record<CTerminalMod, string> = {
  free: 'COO⁻',
  amide: 'CONH₂',
  methyl_ester: 'COOMe',
};

function renderPolygonPoints(cx: number, cy: number, r: number, sides: number, rotationDeg = -90): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const angle = ((rotationDeg + (i * 360) / sides) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
}

export const PeptideCanvas: React.FC<PeptideCanvasProps> = ({
  language,
  residues,
  customizations,
  biophysics,
  selectedResidueIndex,
  highlightedAminoAcidCode,
  onSelectResidue,
  svgRef,
  onOpenExportModal,
}) => {
  const isEn = language === 'en';
  const nTermLabels = isEn ? N_TERM_LABELS_EN : N_TERM_LABELS_PT;
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredResidue, setHoveredResidue] = useState<ParsedResidue | null>(null);

  const {
    labelFormat,
    layoutMode,
    colorScheme,
    renderStyle = 'biorender_3d',
    nodeShape,
    nodeRadius,
    residueFontSize = 15,
    terminalFontSize = 12,
    titleFontSize = 22,
    legendFontSize = 12,
    figureFontFamily = 'inter',
    nodeSpacing,
    columnsPerRow,
    bondThickness,
    showResidueNumbers,
    showChargeBadges,
    showDisulfideBridges,
    showTerminalCaps,
    showLegendInCanvas,
    canvasTheme,
    pH,
    nTerm,
    cTerm,
    titleText,
  } = customizations;

  const geometry = computePeptideLayout(
    residues,
    layoutMode,
    nodeSpacing,
    columnsPerRow,
    showDisulfideBridges
  );

  const effectiveNodeR = Math.max(nodeRadius, Math.round(residueFontSize * 1.45));
  const nLabel = nTermLabels[nTerm];
  const cLabel = C_TERM_LABELS[cTerm];
  const nBoxW = Math.max(58, Math.round(nLabel.length * terminalFontSize * 0.68 + 20));
  const nBoxH = Math.max(28, Math.round(terminalFontSize * 1.85 + 8));
  const cBoxW = Math.max(58, Math.round(cLabel.length * terminalFontSize * 0.68 + 20));
  const cBoxH = Math.max(28, Math.round(terminalFontSize * 1.85 + 8));
  const extraPadX =
    showTerminalCaps && layoutMode !== 'circular' && layoutMode !== 'helical_wheel'
      ? Math.max(0, Math.max(nBoxW, cBoxW) + effectiveNodeR - 82)
      : 0;

  const fontStacks = resolveFigureFontCss(figureFontFamily);
  const legendHeight = showLegendInCanvas ? Math.max(108, Math.round(legendFontSize * 6.5 + 34)) : 24;
  const headerHeight = Math.max(78, Math.round(titleFontSize * 1.55 + legendFontSize * 2.1 + 26));
  const totalWidth = geometry.width + extraPadX * 2;
  const totalHeight = geometry.height + headerHeight + legendHeight;

  const isDark = canvasTheme === 'dark';
  const bgFill =
    canvasTheme === 'transparent'
      ? 'none'
      : isDark
      ? '#0B0F19'
      : '#FFFFFF';
  const primaryTextFill = isDark ? '#F8FAFC' : '#0F172A';
  const mutedTextFill = isDark ? '#94A3B8' : '#475569';
  const bondOuterStroke = isDark ? '#475569' : '#334155';
  const bondInnerStroke = isDark ? '#94A3B8' : '#CBD5E1';
  const gridStroke = isDark ? '#1E293B' : '#F1F5F9';

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('[data-residue-node]')) {
      return;
    }
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Compute hydrophobic moment vector for helical wheel
  let momentVecX = 0;
  let momentVecY = 0;
  if (layoutMode === 'helical_wheel' && residues.length > 0) {
    for (let i = 0; i < residues.length; i++) {
      const angleRad = ((-90 + i * 100) * Math.PI) / 180;
      momentVecX += residues[i].info.hydropathy * Math.cos(angleRad);
      momentVecY += residues[i].info.hydropathy * Math.sin(angleRad);
    }
  }

  return (
    <div id="ilustrador-canvas" className="relative flex flex-col bg-white shrink-0">
      {/* Viewport Header HUD with Navy & Medium Blue Accents */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-[#F8FAFC] border-b border-[#CBD5E1] font-mono text-[11px] uppercase tracking-[0.05em] text-[#475569]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-block w-2 h-2 rounded-full bg-[#2563EB]" aria-hidden="true" />
          <span className="font-bold text-[#0F2942]">
            Peptide Canvas: {titleText || (isEn ? 'Custom Sequence' : 'Sequência Personalizada')}
          </span>
          <span aria-hidden="true" className="text-[#94A3B8]">·</span>
          <span className="tabular-nums text-[#1E3A5F]">
            {residues.length} {isEn ? 'Residues' : 'Resíduos'} · {biophysics.molecularWeightDa.toFixed(1)} Da · pI{' '}
            <strong className="text-[#2563EB]">{biophysics.isoelectricPoint.toFixed(2)}</strong>
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-[#94A3B8]">·</span>
          <span className="hidden sm:inline">
            {isEn ? 'Notation:' : 'Notação:'}{' '}
            <strong className="text-[#0F2942] bg-[#EFF6FF] border border-[#BFDBFE] px-1.5 py-0.5 rounded text-[10px]">
              {labelFormat === '1-letter'
                ? '1L'
                : labelFormat === '3-letter'
                ? '3L'
                : '3L+1L'}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))}
            aria-label={isEn ? 'Zoom out illustration' : 'Diminuir zoom da ilustração'}
            className="p-1 text-[#1E3A5F] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded transition-colors"
            title={isEn ? 'Zoom Out' : 'Diminuir Zoom'}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono tabular-nums font-semibold text-[#0F2942] min-w-[42px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.15).toFixed(2))))}
            aria-label={isEn ? 'Zoom in illustration' : 'Aumentar zoom da ilustração'}
            className="p-1 text-[#1E3A5F] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded transition-colors"
            title={isEn ? 'Zoom In' : 'Aumentar Zoom'}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label={isEn ? 'Reset default view' : 'Restaurar enquadramento padrão'}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#1E3A5F] bg-white border border-[#CBD5E1] hover:border-[#2563EB] hover:text-[#2563EB] rounded-[5px] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            {isEn ? 'Center' : 'Centralizar'}
          </button>
          <button
            type="button"
            onClick={onOpenExportModal}
            className="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-white bg-[#1E3A5F] hover:bg-[#2563EB] rounded-[5px] shadow-2xs transition-colors whitespace-nowrap shrink-0"
          >
            <Maximize2 className="w-3 h-3" />
            PNG / SVG
          </button>
        </div>
      </div>

      {/* Floating Interactive Residue Hover HUD */}
      {hoveredResidue && (
        <div className="pointer-events-none absolute top-14 right-4 z-20 bg-[#0F2942]/95 text-white px-3.5 py-2.5 rounded-md shadow-md border border-[#1E3A5F] text-xs space-y-1 max-w-xs">
          <div className="flex items-center justify-between gap-4">
            <span className="font-bold text-white">
              #{hoveredResidue.index} {isEn ? hoveredResidue.info.nameEn : hoveredResidue.info.namePt}
            </span>
            <span className="font-mono font-semibold text-[#93C5FD]">
              {hoveredResidue.code3} ({hoveredResidue.code1})
            </span>
          </div>
          <div className="text-[11px] text-slate-200">
            {isEn ? hoveredResidue.info.categoryLabelEn : hoveredResidue.info.categoryLabelPt}
          </div>
          <div className="flex items-center gap-3 pt-1 border-t border-white/15 font-mono text-[10.5px] text-slate-200">
            <span>{isEn ? 'Mass' : 'Massa'}: {hoveredResidue.info.residueMass.toFixed(1)} Da</span>
            <span>·</span>
            <span>{isEn ? 'Hydropathy' : 'Hidropatia'}: {hoveredResidue.info.hydropathy.toFixed(1)}</span>
          </div>
        </div>
      )}

      {/* Main SVG Viewport (.canvas-area with 32px radial dot grid) */}
      <div
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`relative w-full overflow-auto select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        } ${
          canvasTheme === 'dark'
            ? 'bg-[#0B0F19]'
            : canvasTheme === 'transparent'
            ? 'bg-[radial-gradient(#CBD5E1_1px,transparent_1px)] [background-size:16px_16px] bg-slate-50'
            : 'bg-white canvas-dot-grid'
        }`}
        style={{ minHeight: '420px', maxHeight: '580px' }}
      >
        <div
          className="flex items-center justify-center w-full p-6 transition-transform duration-75"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          <svg
            ref={svgRef}
            data-testid="peptide-illustration-svg"
            data-base-width={totalWidth}
            data-base-height={totalHeight}
            data-diagram-top={headerHeight}
            data-diagram-height={geometry.height}
            xmlns="http://www.w3.org/2000/svg"
            viewBox={`0 0 ${totalWidth} ${totalHeight}`}
            width={totalWidth}
            height={totalHeight}
            className="w-full h-auto max-h-[540px]"
          >
            <defs>
              <linearGradient id="thermalAcidityGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#DC2626" />
                <stop offset="22%" stopColor="#EA580C" />
                <stop offset="42%" stopColor="#D97706" />
                <stop offset="58%" stopColor="#64748B" />
                <stop offset="76%" stopColor="#0D9488" />
                <stop offset="90%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#3730A3" />
              </linearGradient>

              {/* 3D Specular Highlight Overlay for BioRender-grade spheres */}
              <radialGradient id="specular3DOverlay" cx="32%" cy="28%" r="65%" fx="28%" fy="24%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.46" />
                <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0.12" />
                <stop offset="82%" stopColor="#000000" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.24" />
              </radialGradient>

              {/* Soft elevation shadow for molecular nodes */}
              <filter id="nodeElevationShadow" x="-20%" y="-20%" width="140%" height="145%">
                <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#0F172A" floodOpacity="0.18" />
              </filter>

              <marker
                id="hydrophobicArrow"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0D9488" />
              </marker>
            </defs>

            {/* Background Surface */}
            {bgFill !== 'none' && (
              <rect
                x="0"
                y="0"
                width={totalWidth}
                height={totalHeight}
                fill={bgFill}
                rx="8"
              />
            )}

            {/* Subtle scientific calibration dot/grid matrix */}
            <g stroke={gridStroke} strokeWidth="1">
              {Array.from({ length: Math.floor(totalWidth / 80) }).map((_, idx) => (
                <line
                  key={`vgrid-${idx}`}
                  x1={(idx + 1) * 80}
                  y1={headerHeight}
                  x2={(idx + 1) * 80}
                  y2={totalHeight - legendHeight}
                />
              ))}
              {Array.from({ length: Math.floor((totalHeight - headerHeight - legendHeight) / 80) }).map(
                (_, idx) => (
                  <line
                    key={`hgrid-${idx}`}
                    x1="24"
                    y1={headerHeight + (idx + 1) * 80}
                    x2={totalWidth - 24}
                    y2={headerHeight + (idx + 1) * 80}
                  />
                )
              )}
            </g>

            {/* Figure Title & Biophysical Metadata Header */}
            <g data-report-strip="header" transform={`translate(32, ${Math.round(titleFontSize * 1.35 + 10)})`}>
              <text
                x="0"
                y="0"
                fill={primaryTextFill}
                fontFamily={fontStacks.sans}
                fontSize={titleFontSize}
                fontWeight="700"
              >
                {titleText ||
                  (isEn
                    ? 'Peptide Structural & Electrostatic Schematic'
                    : 'Esquema Estrutural e Eletrostático do Peptídeo')}
              </text>
              <text
                x="0"
                y={Math.round(legendFontSize * 1.65 + 6)}
                fill={mutedTextFill}
                fontFamily={fontStacks.mono}
                fontSize={legendFontSize}
                fontWeight="500"
              >
                {isEn
                  ? `Length: ${biophysics.length} aa  ·  Mass: ${biophysics.molecularWeightDa.toFixed(
                      1
                    )} Da  ·  pI: ${biophysics.isoelectricPoint.toFixed(
                      2
                    )}  ·  Net Charge (pH ${pH.toFixed(1)}): ${
                      biophysics.netChargeAtPh > 0 ? '+' : ''
                    }${biophysics.netChargeAtPh.toFixed(2)}  ·  GRAVY: ${biophysics.gravyHydropathy.toFixed(
                      2
                    )}`
                  : `Comprimento: ${biophysics.length} aa  ·  Massa: ${biophysics.molecularWeightDa.toFixed(
                      1
                    )} Da  ·  pI: ${biophysics.isoelectricPoint.toFixed(
                      2
                    )}  ·  Carga Líquida (pH ${pH.toFixed(1)}): ${
                      biophysics.netChargeAtPh > 0 ? '+' : ''
                    }${biophysics.netChargeAtPh.toFixed(2)}  ·  GRAVY: ${biophysics.gravyHydropathy.toFixed(
                      2
                    )}`}
              </text>
            </g>

            {/* Main Diagram Offset Group */}
            <g transform={`translate(${extraPadX}, ${headerHeight})`}>
              {/* Helical Wheel Guide Rings & Moment Vector */}
              {layoutMode === 'helical_wheel' && residues.length > 0 && (
                <g>
                  <circle
                    cx={geometry.width / 2}
                    cy={geometry.height / 2}
                    r={Math.max(135, nodeSpacing * 2.1)}
                    fill={isDark ? '#1E293B22' : '#F8FAFC88'}
                    stroke={isDark ? '#334155' : '#CBD5E1'}
                    strokeWidth="1.5"
                    strokeDasharray="6 4"
                  />
                  {residues.length > 18 && (
                    <circle
                      cx={geometry.width / 2}
                      cy={geometry.height / 2}
                      r={Math.max(135, nodeSpacing * 2.1) + nodeSpacing * 0.82}
                      fill="none"
                      stroke={isDark ? '#1E293B' : '#E2E8F0'}
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                  )}
                  {/* Hydrophobic Moment Vector */}
                  <line
                    x1={geometry.width / 2}
                    y1={geometry.height / 2}
                    x2={geometry.width / 2 + momentVecX * 6}
                    y2={geometry.height / 2 + momentVecY * 6}
                    stroke="#0D9488"
                    strokeWidth="2.8"
                    markerEnd="url(#hydrophobicArrow)"
                  />
                  <rect
                    x={geometry.width / 2 - 42}
                    y={geometry.height / 2 - 11}
                    width="84"
                    height="20"
                    rx="5"
                    fill={isDark ? '#0F172A' : '#FFFFFF'}
                    stroke={isDark ? '#334155' : '#CBD5E1'}
                    strokeWidth="1"
                  />
                  <text
                    x={geometry.width / 2}
                    y={geometry.height / 2 + 3}
                    textAnchor="middle"
                    fill={primaryTextFill}
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize="10.5"
                    fontWeight="700"
                  >
                    {`<μH> ${biophysics.hydrophobicMoment.toFixed(2)}`}
                  </text>
                </g>
              )}

              {/* Circular Mode Guide Ring */}
              {layoutMode === 'circular' && residues.length > 2 && (
                <circle
                  cx={geometry.width / 2}
                  cy={geometry.height / 2}
                  r={Math.max(
                    145,
                    Math.max(residues.length * (nodeSpacing * 0.92), 480) / (2 * Math.PI)
                  )}
                  fill="none"
                  stroke={isDark ? '#334155' : '#CBD5E1'}
                  strokeWidth="1.5"
                />
              )}

              {/* Backbone & Disulfide Bonds */}
              {geometry.bonds.map((b, idx) => {
                if (b.type === 'disulfide') {
                  const midX = (b.x1 + b.x2) / 2;
                  const midY = (b.y1 + b.y2) / 2 - 52;
                  const pathD = `M ${b.x1} ${b.y1} Q ${midX} ${midY} ${b.x2} ${b.y2}`;
                  return (
                    <g key={`bond-ss-${idx}`}>
                      <path
                        d={pathD}
                        fill="none"
                        stroke="#F59E0B"
                        strokeWidth={bondThickness + 2.5}
                        strokeOpacity="0.25"
                      />
                      <path
                        d={pathD}
                        fill="none"
                        stroke="#D97706"
                        strokeWidth={bondThickness + 0.5}
                        strokeDasharray="6 4"
                      />
                      <rect
                        x={midX - 26}
                        y={midY + 14}
                        width="52"
                        height="18"
                        rx="5"
                        fill={isDark ? '#451A03' : '#FEF3C7'}
                        stroke="#D97706"
                        strokeWidth="1.2"
                      />
                      <text
                        x={midX}
                        y={midY + 26}
                        textAnchor="middle"
                        fill={isDark ? '#FDE68A' : '#92400E'}
                        fontFamily="'JetBrains Mono', monospace"
                        fontSize="9.5"
                        fontWeight="700"
                      >
                        —S–S—
                      </text>
                    </g>
                  );
                }

                // Double-layered molecular cylinder bond for backbone
                return (
                  <g key={`bond-${idx}`}>
                    <line
                      x1={b.x1}
                      y1={b.y1}
                      x2={b.x2}
                      y2={b.y2}
                      stroke={bondOuterStroke}
                      strokeWidth={b.type === 'helical_step' ? bondThickness : bondThickness + 2.4}
                      strokeDasharray={b.type === 'helical_step' ? '4 4' : undefined}
                      strokeLinecap="round"
                    />
                    {b.type !== 'helical_step' && renderStyle === 'biorender_3d' && (
                      <line
                        x1={b.x1}
                        y1={b.y1}
                        x2={b.x2}
                        y2={b.y2}
                        stroke={bondInnerStroke}
                        strokeWidth={Math.max(1.2, bondThickness * 0.55)}
                        strokeLinecap="round"
                      />
                    )}
                  </g>
                );
              })}

              {/* Terminal Chemical Group Callouts (for linear/serpentine/ribbon modes) */}
              {showTerminalCaps &&
                geometry.nodes.length > 0 &&
                layoutMode !== 'circular' &&
                layoutMode !== 'helical_wheel' && (
                  <g>
                    {/* N-Terminus (always strictly 26px to the left of residue 1) */}
                    {(() => {
                      const firstNode = geometry.nodes[0];
                      const nLineX2 = firstNode.x - effectiveNodeR;
                      const nLineX1 = nLineX2 - 26;
                      const nRectX = nLineX1 - nBoxW;
                      const nTextX = nRectX + nBoxW / 2;

                      return (
                        <>
                          <line
                            x1={nLineX1}
                            y1={firstNode.y}
                            x2={nLineX2}
                            y2={firstNode.y}
                            stroke={bondOuterStroke}
                            strokeWidth={bondThickness + 1}
                          />
                          <rect
                            x={nRectX}
                            y={firstNode.y - nBoxH / 2}
                            width={nBoxW}
                            height={nBoxH}
                            rx="6"
                            fill={isDark ? '#1E293B' : '#F8FAFC'}
                            stroke={isDark ? '#475569' : '#94A3B8'}
                            strokeWidth="1.4"
                          />
                          <text
                            x={nTextX}
                            y={firstNode.y}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={primaryTextFill}
                            fontFamily="'JetBrains Mono', monospace"
                            fontSize={terminalFontSize}
                            fontWeight="700"
                          >
                            {nLabel}
                          </text>
                        </>
                      );
                    })()}

                    {/* C-Terminus (always strictly 26px outside the final residue) */}
                    {(() => {
                      const n = geometry.nodes.length;
                      const lastNode = geometry.nodes[n - 1];
                      const prevNode = n > 1 ? geometry.nodes[n - 2] : null;
                      const placeLeft = prevNode !== null && lastNode.x < prevNode.x;

                      const lineX1 = placeLeft
                        ? lastNode.x - effectiveNodeR - 26
                        : lastNode.x + effectiveNodeR;
                      const lineX2 = placeLeft
                        ? lastNode.x - effectiveNodeR
                        : lastNode.x + effectiveNodeR + 26;
                      const rectX = placeLeft ? lineX1 - cBoxW : lineX2;
                      const textX = rectX + cBoxW / 2;

                      return (
                        <>
                          <line
                            x1={lineX1}
                            y1={lastNode.y}
                            x2={lineX2}
                            y2={lastNode.y}
                            stroke={bondOuterStroke}
                            strokeWidth={bondThickness + 1}
                          />
                          <rect
                            x={rectX}
                            y={lastNode.y - cBoxH / 2}
                            width={cBoxW}
                            height={cBoxH}
                            rx="6"
                            fill={isDark ? '#1E293B' : '#F8FAFC'}
                            stroke={isDark ? '#475569' : '#94A3B8'}
                            strokeWidth="1.4"
                          />
                          <text
                            x={textX}
                            y={lastNode.y}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={primaryTextFill}
                            fontFamily="'JetBrains Mono', monospace"
                            fontSize={terminalFontSize}
                            fontWeight="700"
                          >
                            {cLabel}
                          </text>
                        </>
                      );
                    })()}
                  </g>
                )}

              {/* Amino Acid Residue Nodes */}
              {geometry.nodes.map(({ residue, x, y }) => {
                const style = getResidueColorStyle(residue, colorScheme, pH);
                const labelText = formatResidueLabel(residue, labelFormat);
                const isSelected = selectedResidueIndex === residue.index;
                const isHighlighted =
                  highlightedAminoAcidCode !== null &&
                  residue.code1 === highlightedAminoAcidCode;
                const isDimmed =
                  highlightedAminoAcidCode !== null &&
                  residue.code1 !== highlightedAminoAcidCode;

                const effectiveFontSize =
                  labelFormat === '1-letter'
                    ? residueFontSize + 2
                    : labelFormat === '3-letter'
                    ? residueFontSize
                    : Math.max(10, residueFontSize - 2);

                const minRadiusForFont =
                  labelFormat === 'both'
                    ? Math.ceil(effectiveFontSize * 2.35)
                    : labelFormat === '3-letter'
                    ? Math.ceil(effectiveFontSize * 1.48)
                    : Math.ceil(effectiveFontSize * 1.15);

                const r = Math.max(
                  labelFormat === 'both'
                    ? Math.max(nodeRadius + 7, 29)
                    : labelFormat === '3-letter'
                    ? Math.max(nodeRadius + 2, 23)
                    : nodeRadius,
                  minRadiusForFont
                );

                const sideChainQ = calculateResidueSideChainCharge(residue.code1, pH);
                const hasSignificantCharge = Math.abs(sideChainQ) >= 0.25;
                const use3D = renderStyle === 'biorender_3d';
                const useHalo = renderStyle === 'halo_ring';

                return (
                  <g
                    key={`res-node-${residue.index}`}
                    data-residue-node={residue.index}
                    data-selected={isSelected ? 'true' : 'false'}
                    transform={`translate(${x}, ${y})`}
                    onClick={() => onSelectResidue(residue.index)}
                    onMouseEnter={() => setHoveredResidue(residue)}
                    onMouseLeave={() => setHoveredResidue(null)}
                    className="cursor-pointer"
                    opacity={isDimmed ? 0.28 : 1}
                  >
                    <motion.g
                      initial={false}
                      animate={{ scale: isSelected ? 1.12 : 1 }}
                      whileHover={{ scale: isSelected ? 1.15 : 1.06 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    >
                      {/* Selected Residue Pulsing Aura & Breathing Border */}
                      {isSelected && (
                        <>
                          <motion.circle
                            cx={0}
                            cy={0}
                            r={r + 5}
                            fill="none"
                            stroke={isDark ? '#60A5FA' : '#2563EB'}
                            strokeWidth="2.2"
                            initial={{ r: r + 4.5, strokeOpacity: 0.65 }}
                            animate={{
                              r: [r + 4.5, r + 12.5, r + 4.5],
                              strokeOpacity: [0.65, 0, 0.65],
                            }}
                            transition={{
                              duration: 2.1,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }}
                            pointerEvents="none"
                          />
                          <motion.circle
                            cx={0}
                            cy={0}
                            r={r + 5}
                            fill={isDark ? 'rgba(59, 130, 246, 0.14)' : 'rgba(37, 99, 235, 0.08)'}
                            stroke={isDark ? '#93C5FD' : '#1E3A5F'}
                            initial={{ strokeWidth: 2.2, strokeOpacity: 0.9 }}
                            animate={{
                              strokeWidth: [2.2, 3.2, 2.2],
                              strokeOpacity: [0.85, 1, 0.85],
                            }}
                            transition={{
                              duration: 1.6,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }}
                            pointerEvents="none"
                          />
                        </>
                      )}

                      {/* Highlighted Amino Acid Halo (when filtered from chromatic scale) */}
                      {!isSelected && isHighlighted && (
                        <circle
                          cx={0}
                          cy={0}
                          r={r + 6.5}
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="2.5"
                          strokeDasharray="4 2"
                        />
                      )}

                      {/* Node Geometry Shape */}
                      {nodeShape === 'circle' && (
                        <>
                          <circle
                            cx={0}
                            cy={0}
                            r={r}
                            fill={style.fill}
                            stroke={style.border}
                            strokeWidth={useHalo ? '3.5' : '2'}
                            filter={use3D ? 'url(#nodeElevationShadow)' : undefined}
                          />
                          {use3D && (
                            <circle
                              cx={0}
                              cy={0}
                              r={r - 1}
                              fill="url(#specular3DOverlay)"
                              pointerEvents="none"
                            />
                          )}
                          {useHalo && (
                            <circle
                              cx={0}
                              cy={0}
                              r={r - 4.5}
                              fill="none"
                              stroke="#FFFFFF"
                              strokeOpacity="0.45"
                              strokeWidth="1.5"
                              pointerEvents="none"
                            />
                          )}
                        </>
                      )}
                      {nodeShape === 'hexagon' && (
                        <>
                          <polygon
                            points={renderPolygonPoints(0, 0, r + 2, 6, -90)}
                            fill={style.fill}
                            stroke={style.border}
                            strokeWidth="2"
                            filter={use3D ? 'url(#nodeElevationShadow)' : undefined}
                          />
                          {use3D && (
                            <polygon
                              points={renderPolygonPoints(0, 0, r + 1, 6, -90)}
                              fill="url(#specular3DOverlay)"
                              pointerEvents="none"
                            />
                          )}
                        </>
                      )}
                      {nodeShape === 'diamond' && (
                        <>
                          <polygon
                            points={renderPolygonPoints(0, 0, r + 4, 4, -90)}
                            fill={style.fill}
                            stroke={style.border}
                            strokeWidth="2"
                            filter={use3D ? 'url(#nodeElevationShadow)' : undefined}
                          />
                          {use3D && (
                            <polygon
                              points={renderPolygonPoints(0, 0, r + 3, 4, -90)}
                              fill="url(#specular3DOverlay)"
                              pointerEvents="none"
                            />
                          )}
                        </>
                      )}
                      {nodeShape === 'rounded_rect' && (
                        <>
                          <rect
                            x={-r}
                            y={-r * 0.82}
                            width={r * 2}
                            height={r * 1.64}
                            rx="8"
                            fill={style.fill}
                            stroke={style.border}
                            strokeWidth="2"
                            filter={use3D ? 'url(#nodeElevationShadow)' : undefined}
                          />
                          {use3D && (
                            <rect
                              x={-r + 1}
                              y={-r * 0.82 + 1}
                              width={r * 2 - 2}
                              height={r * 1.64 - 2}
                              rx="7"
                              fill="url(#specular3DOverlay)"
                              pointerEvents="none"
                            />
                          )}
                        </>
                      )}
                      {nodeShape === 'capsule' && (
                        <>
                          <rect
                            x={-r * 1.15}
                            y={-r * 0.75}
                            width={r * 2.3}
                            height={r * 1.5}
                            rx={r * 0.75}
                            fill={style.fill}
                            stroke={style.border}
                            strokeWidth="2"
                            filter={use3D ? 'url(#nodeElevationShadow)' : undefined}
                          />
                          {use3D && (
                            <rect
                              x={-r * 1.15 + 1}
                              y={-r * 0.75 + 1}
                              width={r * 2.3 - 2}
                              height={r * 1.5 - 2}
                              rx={r * 0.75}
                              fill="url(#specular3DOverlay)"
                              pointerEvents="none"
                            />
                          )}
                        </>
                      )}

                      {/* Primary Residue Code Label (1-letter, 3-letter, or both) */}
                      <text
                        x={0}
                        y={0}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={style.text}
                        fontFamily="'JetBrains Mono', monospace"
                        fontSize={effectiveFontSize}
                        fontWeight="700"
                      >
                        {labelText}
                      </text>

                      {/* Electrostatic Charge Badge (+ / -) */}
                      {showChargeBadges && hasSignificantCharge && (
                        <g transform={`translate(${r * 0.72}, ${-r * 0.72})`}>
                          <circle
                            cx="0"
                            cy="0"
                            r="9"
                            fill={sideChainQ > 0 ? '#1E3A8A' : '#7F1D1D'}
                            stroke="#FFFFFF"
                            strokeWidth="1.6"
                          />
                          <text
                            x="0"
                            y="3.5"
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontFamily="'JetBrains Mono', monospace"
                            fontSize="10"
                            fontWeight="700"
                          >
                            {sideChainQ > 0 ? '+' : '−'}
                          </text>
                        </g>
                      )}
                    </motion.g>

                    {/* Residue Position Number (kept outside scale group for steady baseline alignment) */}
                    {showResidueNumbers && (
                      <text
                        x={0}
                        y={r + (isSelected ? 22 : 15)}
                        textAnchor="middle"
                        fill={isSelected ? (isDark ? '#93C5FD' : '#2563EB') : mutedTextFill}
                        fontFamily="'JetBrains Mono', monospace"
                        fontSize="10"
                        fontWeight={isSelected ? '700' : '600'}
                      >
                        {residue.index}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>

            {/* Built-in Publication Thermal Acidity-Basicity Legend */}
            {showLegendInCanvas && (
              <g data-report-strip="legend" transform={`translate(32, ${totalHeight - legendHeight + 22})`}>
                <line
                  x1="0"
                  y1="-14"
                  x2={totalWidth - 64}
                  y2="-14"
                  stroke={isDark ? '#1E293B' : '#E2E8F0'}
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="4"
                  fill={primaryTextFill}
                  fontFamily={fontStacks.sans}
                  fontSize={legendFontSize}
                  fontWeight="700"
                >
                  {isEn
                    ? 'Acid–Base Chromatic Scale (Warm = Most Acidic · Cool = Most Basic)'
                    : 'Escala Cromática Ácido–Base (Quente = Mais Ácido · Frio = Mais Básico)'}
                </text>

                {/* Gradient Bar (415px wide for clean separation) */}
                <rect
                  x="0"
                  y={Math.round(legendFontSize * 0.9 + 6)}
                  width="415"
                  height="12"
                  rx="6"
                  fill="url(#thermalAcidityGradient)"
                  stroke={isDark ? '#334155' : '#CBD5E1'}
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y={Math.round(legendFontSize * 2.1 + 20)}
                  textAnchor="start"
                  fill="#DC2626"
                  fontFamily={fontStacks.mono}
                  fontSize={Math.max(9.5, legendFontSize - 1.5)}
                  fontWeight="700"
                >
                  {isEn ? 'Acidic: Asp (D), Glu (E)' : 'Ácidos: Asp (D), Glu (E)'}
                </text>
                <text
                  x="212"
                  y={Math.round(legendFontSize * 2.1 + 20)}
                  textAnchor="middle"
                  fill={mutedTextFill}
                  fontFamily={fontStacks.mono}
                  fontSize={Math.max(9.5, legendFontSize - 1.5)}
                  fontWeight="600"
                >
                  {isEn ? 'Polar / Neutral' : 'Polares / Neutros'}
                </text>
                <text
                  x="415"
                  y={Math.round(legendFontSize * 2.1 + 20)}
                  textAnchor="end"
                  fill="#2563EB"
                  fontFamily={fontStacks.mono}
                  fontSize={Math.max(9.5, legendFontSize - 1.5)}
                  fontWeight="700"
                >
                  {isEn ? 'Basic: His, Lys, Arg' : 'Básicos: His, Lys, Arg'}
                </text>

                {/* Category Breakdown Summary Right-Aligned */}
                <g transform={`translate(${totalWidth - 64}, 6)`}>
                  <text
                    x="0"
                    y="10"
                    textAnchor="end"
                    fill={mutedTextFill}
                    fontFamily={fontStacks.mono}
                    fontSize={Math.max(10, legendFontSize - 1)}
                    fontWeight="500"
                  >
                    {isEn
                      ? `Acidic (D,E): ${biophysics.countsByCategory.acidic} · Polar: ${biophysics.countsByCategory.polar} · Nonpolar: ${biophysics.countsByCategory.nonpolar} · Basic (H,K,R): ${biophysics.countsByCategory.basic}`
                      : `Ácidos (D,E): ${biophysics.countsByCategory.acidic} · Polares: ${biophysics.countsByCategory.polar} · Apolares: ${biophysics.countsByCategory.nonpolar} · Básicos (H,K,R): ${biophysics.countsByCategory.basic}`}
                  </text>
                  <text
                    x="0"
                    y={Math.round(legendFontSize * 1.5 + 16)}
                    textAnchor="end"
                    fill={mutedTextFill}
                    fontFamily={fontStacks.mono}
                    fontSize={Math.max(9.5, legendFontSize - 1.5)}
                  >
                    {isEn
                      ? `Termini: ${nTermLabels[nTerm]} / ${C_TERM_LABELS[cTerm]} · S–S Bridges: ${biophysics.autoDisulfidePairs.length} · ε280: ${biophysics.extinctionCoeffOxidized} M⁻¹cm⁻¹`
                      : `Terminais: ${nTermLabels[nTerm]} / ${C_TERM_LABELS[cTerm]} · Pontes S–S: ${biophysics.autoDisulfidePairs.length} · ε280: ${biophysics.extinctionCoeffOxidized} M⁻¹cm⁻¹`}
                  </text>
                </g>
              </g>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};
