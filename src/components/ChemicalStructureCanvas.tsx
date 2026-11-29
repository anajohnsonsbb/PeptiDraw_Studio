import React, { useState } from 'react';
import {
  Language,
  ParsedResidue,
  PeptideBiophysicalProperties,
  LabelFormat,
  NTerminalMod,
  CTerminalMod,
  ChemicalWrapMode,
  computeChemicalStructureLayout,
  buildLinearChemicalStructureSvg,
} from '../utils/peptideLogic';
import { ZoomIn, ZoomOut, RotateCcw, FileCode, ImageDown, Check, Maximize2 } from 'lucide-react';

interface ChemicalStructureCanvasProps {
  language: Language;
  residues: ParsedResidue[];
  biophysics: PeptideBiophysicalProperties;
  pH: number;
  nTerm: NTerminalMod;
  cTerm: CTerminalMod;
  labelFormat: LabelFormat;
  titleText: string;
  showDisulfideBridges: boolean;
  selectedResidueIndex: number | null;
  highlightedAminoAcidCode: string | null;
  onSelectResidue: (index: number) => void;
  chemSvgRef: React.RefObject<SVGSVGElement | null>;
  onOpenExportModalForChem: () => void;
}

export const ChemicalStructureCanvas: React.FC<ChemicalStructureCanvasProps> = ({
  language,
  residues,
  biophysics,
  pH,
  nTerm,
  cTerm,
  labelFormat,
  titleText,
  showDisulfideBridges,
  selectedResidueIndex,
  highlightedAminoAcidCode,
  onSelectResidue,
  chemSvgRef,
  onOpenExportModalForChem,
}) => {
  const isEn = language === 'en';
  const [wrapMode, setWrapMode] = useState<ChemicalWrapMode>('wrapped');
  const [residuesPerRow, setResiduesPerRow] = useState<number>(10);
  const [showResidueLabels, setShowResidueLabels] = useState<boolean>(true);
  const [showExplicitBackboneAtoms, setShowExplicitBackboneAtoms] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredResidue, setHoveredResidue] = useState<ParsedResidue | null>(null);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);

  const layout = computeChemicalStructureLayout(residues, {
    wrapMode,
    residuesPerRow,
    pH,
    nTerm,
    cTerm,
    labelFormat,
    showResidueLabels,
    showExplicitBackboneAtoms,
    showDisulfideBridges,
  });

  const headerH = 74;
  const footerH = 44;
  const totalWidth = layout.width;
  const totalHeight = layout.height + headerH + footerH;

  const triggerFeedback = (msg: string) => {
    setDownloadFeedback(msg);
    window.setTimeout(() => {
      setDownloadFeedback((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      (e.target as HTMLElement).closest('button') ||
      (e.target as HTMLElement).closest('[data-chem-residue]')
    ) {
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

  const handleDirectDownloadSvg = () => {
    const svgString = buildLinearChemicalStructureSvg({
      language,
      residues,
      biophysics,
      pH,
      nTerm,
      cTerm,
      labelFormat,
      titleText: titleText
        ? `${titleText} — ${isEn ? 'Linear Chemical Structure' : 'Estrutura Química Linear'}`
        : undefined,
      wrapMode,
      residuesPerRow,
      showResidueLabels,
      showExplicitBackboneAtoms,
      showDisulfideBridges,
    });
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = isEn
      ? 'peptidraw-linear-chemical-structure-black.svg'
      : 'peptidraw-estrutura-quimica-linear-preto.svg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerFeedback(isEn ? 'SVG Saved!' : 'SVG Salvo!');
  };

  const handleDirectDownloadPng = () => {
    const svgString = buildLinearChemicalStructureSvg({
      language,
      residues,
      biophysics,
      pH,
      nTerm,
      cTerm,
      labelFormat,
      titleText: titleText
        ? `${titleText} — ${isEn ? 'Linear Chemical Structure' : 'Estrutura Química Linear'}`
        : undefined,
      wrapMode,
      residuesPerRow,
      showResidueLabels,
      showExplicitBackboneAtoms,
      showDisulfideBridges,
    });
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const scale = 3; // 300+ DPI crisp monochrome black
      const canvas = document.createElement('canvas');
      canvas.width = totalWidth * scale;
      canvas.height = totalHeight * scale;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, totalWidth, totalHeight);
        canvas.toBlob((pngBlob) => {
          if (pngBlob) {
            const pngUrl = URL.createObjectURL(pngBlob);
            const link = document.createElement('a');
            link.href = pngUrl;
            link.download = isEn
              ? 'peptidraw-linear-chemical-structure-black.png'
              : 'peptidraw-estrutura-quimica-linear-preto.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(pngUrl);
          }
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
      triggerFeedback(isEn ? 'PNG Saved!' : 'PNG Salvo!');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const figTitle = titleText
    ? `${titleText} — ${
        isEn ? 'Linear 2D Chemical Structure' : 'Estrutura Química Linear 2D'
      }`
    : isEn
    ? 'Linear 2D Chemical Structure'
    : 'Estrutura Química Linear 2D';

  const subText = isEn
    ? `Linear Primary Polypeptide Backbone · ${biophysics.length} Residues · MW: ${biophysics.molecularWeightDa.toFixed(
        1
      )} Da · pH ${pH.toFixed(1)} · Net Charge: ${
        biophysics.netChargeAtPh > 0 ? '+' : ''
      }${biophysics.netChargeAtPh.toFixed(2)}`
    : `Cadeia Polipeptídica Primária Linear · ${biophysics.length} Resíduos · Massa: ${biophysics.molecularWeightDa.toFixed(
        1
      )} Da · pH ${pH.toFixed(1)} · Carga Líquida: ${
        biophysics.netChargeAtPh > 0 ? '+' : ''
      }${biophysics.netChargeAtPh.toFixed(2)}`;

  const footerText = isEn
    ? 'PeptiDraw Studio · IUPAC-IUBMB & ACS 1996 Skeletal Chemical Formula'
    : 'PeptiDraw Studio · Fórmula Estrutural Química IUPAC-IUBMB & ACS 1996';

  return (
    <div
      id="ilustrador-quimico-linear"
      className="relative flex flex-col bg-white border-t-2 border-[#CBD5E1] shrink-0"
    >
      {/* Window Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-2.5 bg-[#F8FAFC] border-b border-[#CBD5E1] font-mono text-[11px] uppercase tracking-[0.04em] text-[#475569]">
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-block w-2.5 h-2.5 rounded-xs bg-black shrink-0" aria-hidden="true" />
          <span className="font-bold text-[#0F2942] whitespace-nowrap">
            {isEn
              ? 'Illustrator 02: Linear Chemical Structure'
              : 'Ilustrador 02: Estrutura Química Linear'}
          </span>
          <span aria-hidden="true" className="hidden xl:inline text-[#94A3B8]">
            ·
          </span>
          <span className="hidden xl:inline text-[#1E3A5F] font-semibold whitespace-nowrap">
            {isEn ? 'ACS / Kekulé 2D' : 'Kekulé / ACS 2D'}
          </span>
        </div>

        {/* Mode & Export Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Wrapped vs Continuous 1-Line Toggle */}
          <div
            role="group"
            aria-label={
              isEn ? 'Chemical chain layout mode' : 'Modo de disposição da cadeia química'
            }
            className="inline-flex items-center bg-white border border-[#CBD5E1] rounded-[5px] p-0.5 text-[10px]"
          >
            <button
              type="button"
              onClick={() => {
                setWrapMode('wrapped');
                handleResetView();
              }}
              className={`px-2 py-0.5 rounded-[3px] font-mono font-bold transition-colors cursor-pointer whitespace-nowrap ${
                wrapMode === 'wrapped'
                  ? 'bg-black text-white'
                  : 'text-[#1E3A5F] hover:text-black'
              }`}
            >
              {isEn ? 'Wrapped' : 'Em Linhas'}
            </button>
            <button
              type="button"
              onClick={() => {
                setWrapMode('continuous');
                handleResetView();
              }}
              className={`px-2 py-0.5 rounded-[3px] font-mono font-bold transition-colors cursor-pointer whitespace-nowrap ${
                wrapMode === 'continuous'
                  ? 'bg-black text-white'
                  : 'text-[#1E3A5F] hover:text-black'
              }`}
            >
              {isEn ? '1-Line' : 'Contínuo'}
            </button>
          </div>

          {wrapMode === 'wrapped' && (
            <select
              aria-label={isEn ? 'Residues per row' : 'Resíduos por linha'}
              value={residuesPerRow}
              onChange={(e) => setResiduesPerRow(Number(e.target.value))}
              className="px-1.5 py-1 text-[10px] font-mono font-bold bg-white border border-[#CBD5E1] rounded-[5px] text-[#0F2942]"
            >
              <option value={6}>6 aa/{isEn ? 'row' : 'lin'}</option>
              <option value={8}>8 aa/{isEn ? 'row' : 'lin'}</option>
              <option value={10}>10 aa/{isEn ? 'row' : 'lin'}</option>
              <option value={12}>12 aa/{isEn ? 'row' : 'lin'}</option>
            </select>
          )}

          <button
            type="button"
            onClick={() => setShowResidueLabels((v) => !v)}
            aria-pressed={showResidueLabels}
            className={`px-2 py-1 text-[10px] font-mono font-bold rounded-[5px] border transition-colors cursor-pointer ${
              showResidueLabels
                ? 'bg-black text-white border-black'
                : 'bg-white text-[#1E3A5F] border-[#CBD5E1] hover:border-black'
            }`}
          >
            {isEn ? 'AA Labels' : 'Rótulos AA'}
          </button>

          <button
            type="button"
            onClick={() => setShowExplicitBackboneAtoms((v) => !v)}
            aria-pressed={showExplicitBackboneAtoms}
            className={`px-2 py-1 text-[10px] font-mono font-bold rounded-[5px] border transition-colors cursor-pointer ${
              showExplicitBackboneAtoms
                ? 'bg-black text-white border-black'
                : 'bg-white text-[#1E3A5F] border-[#CBD5E1] hover:border-black'
            }`}
          >
            {isEn ? 'Explicit CαH' : 'CαH Explícito'}
          </button>

          <div className="h-3.5 w-[1px] bg-[#CBD5E1] mx-0.5" aria-hidden="true" />

          {/* Zoom Controls */}
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.15).toFixed(2))))}
            aria-label={
              isEn ? 'Zoom out chemical structure' : 'Diminuir zoom da estrutura química'
            }
            className="p-1 text-[#1E3A5F] hover:text-black hover:bg-slate-100 rounded transition-colors"
            title={isEn ? 'Zoom Out' : 'Diminuir Zoom'}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono tabular-nums font-semibold text-[#0F2942] min-w-[40px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.15).toFixed(2))))}
            aria-label={
              isEn ? 'Zoom in chemical structure' : 'Aumentar zoom da estrutura química'
            }
            className="p-1 text-[#1E3A5F] hover:text-black hover:bg-slate-100 rounded transition-colors"
            title={isEn ? 'Zoom In' : 'Aumentar Zoom'}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#1E3A5F] bg-white border border-[#CBD5E1] hover:border-black hover:text-black rounded-[5px] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            {isEn ? 'Center' : 'Centralizar'}
          </button>

          {/* Direct SVG & PNG Export + High-Res Modal Trigger */}
          <button
            type="button"
            onClick={handleDirectDownloadSvg}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-black bg-white border border-black hover:bg-black hover:text-white rounded-[5px] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileCode className="w-3 h-3" />
            SVG
          </button>
          <button
            type="button"
            onClick={handleDirectDownloadPng}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-white bg-black hover:bg-neutral-800 rounded-[5px] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ImageDown className="w-3 h-3" />
            PNG
          </button>
          <button
            type="button"
            onClick={onOpenExportModalForChem}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-white bg-[#1E3A5F] hover:bg-[#2563EB] rounded-[5px] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title={
              isEn
                ? 'Open High-Resolution Export Modal for Chemical Structure'
                : 'Abrir Exportação em Alta Resolução (300–600 DPI) da Estrutura Química'
            }
          >
            <Maximize2 className="w-3 h-3" />
            300/600 DPI
          </button>

          {downloadFeedback && (
            <span
              role="status"
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-neutral-900 text-white rounded text-[10px] font-mono font-bold"
            >
              <Check className="w-3 h-3" />
              {downloadFeedback}
            </span>
          )}
        </div>
      </div>

      {/* Floating Monochrome Chemical Residue Tooltip on Hover */}
      {hoveredResidue && (
        <div className="pointer-events-none absolute top-14 right-4 z-20 bg-white text-black px-3.5 py-2.5 rounded-md shadow-md border-2 border-black text-xs space-y-1 max-w-xs">
          <div className="flex items-center justify-between gap-4">
            <span className="font-bold text-black">
              #{hoveredResidue.index}{' '}
              {isEn ? hoveredResidue.info.nameEn : hoveredResidue.info.namePt}
            </span>
            <span className="font-mono font-bold text-black">
              {hoveredResidue.code3} ({hoveredResidue.code1})
            </span>
          </div>
          <div className="text-[11px] font-mono text-black">
            {isEn ? 'Residue Formula' : 'Fórmula do Resíduo'}:{' '}
            <strong>{hoveredResidue.info.formula}</strong>
          </div>
          <div className="flex items-center gap-3 pt-1 border-t border-black/20 font-mono text-[10.5px] text-black">
            <span>
              {isEn ? 'Mass' : 'Massa'}: {hoveredResidue.info.residueMass.toFixed(2)} Da
            </span>
            <span>·</span>
            <span>
              pKa:{' '}
              {hoveredResidue.info.pKaSideChain !== null
                ? hoveredResidue.info.pKaSideChain.toFixed(2)
                : isEn
                ? 'Non-ionizable'
                : 'Não ionizável'}
            </span>
          </div>
        </div>
      )}

      {/* Main Monochrome Black Linear Chemical SVG Viewport */}
      <div
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`relative w-full overflow-auto select-none bg-white ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{ minHeight: '380px', maxHeight: '640px' }}
      >
        <div
          className="flex items-start justify-center w-full p-4 transition-transform duration-75"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'top center',
          }}
        >
          <svg
            ref={chemSvgRef}
            data-testid="peptide-chemical-structure-svg"
            data-base-width={totalWidth}
            data-base-height={totalHeight}
            xmlns="http://www.w3.org/2000/svg"
            viewBox={`0 0 ${totalWidth} ${totalHeight}`}
            width={totalWidth}
            height={totalHeight}
            className="w-full h-auto block"
          >
            {/* Pure White Publication Canvas Background */}
            <rect x="0" y="0" width={totalWidth} height={totalHeight} fill="#FFFFFF" />

            {/* Monochrome Black Header */}
            <g transform="translate(32, 32)">
              <text
                x="0"
                y="0"
                fill="#000000"
                fontFamily="'Inter', system-ui, sans-serif"
                fontSize="18"
                fontWeight="700"
              >
                {figTitle}
              </text>
              <text
                x="0"
                y="20"
                fill="#000000"
                fontFamily="'JetBrains Mono', monospace"
                fontSize="11"
                fontWeight="500"
              >
                {subText}
              </text>
              <line
                x1="0"
                y1="30"
                x2={totalWidth - 64}
                y2="30"
                stroke="#000000"
                strokeWidth="1"
              />
            </g>

            {/* Linear Chemical Structure Diagram Body (Strictly #000000 Black) */}
            <g transform={`translate(0, ${headerH})`}>
              {/* Row wrap connectors */}
              {layout.rowConnectors.map((rc, idx) => (
                <path
                  key={`row-conn-${idx}`}
                  d={rc.pathD}
                  fill="none"
                  stroke="#000000"
                  strokeWidth="1.35"
                  strokeDasharray="5 4"
                />
              ))}

              {/* Selected or Highlighted Residue Monochrome Bracket Indicator */}
              {layout.residueBoxes.map((box) => {
                const isSelected = selectedResidueIndex === box.residue.index;
                const isHighlighted =
                  highlightedAminoAcidCode !== null &&
                  box.residue.code1 === highlightedAminoAcidCode;
                if (!isSelected && !isHighlighted) return null;

                return (
                  <g key={`sel-box-${box.residue.index}`} pointerEvents="none">
                    <rect
                      x={box.caX - 36}
                      y={box.y + 8}
                      width={72}
                      height={box.height - 16}
                      rx="4"
                      fill="none"
                      stroke="#000000"
                      strokeWidth={isSelected ? '1.6' : '1.1'}
                      strokeDasharray={isSelected ? '4 2' : '2 3'}
                    />
                  </g>
                );
              })}

              {/* Chemical Bonds (Single, Double & Aromatic Ring Kekulé Bonds in Pure Black) */}
              {layout.bonds.map((b, idx) => {
                const isDimmed =
                  highlightedAminoAcidCode !== null &&
                  b.residueIndex !== undefined &&
                  residues[b.residueIndex - 1]?.code1 !== highlightedAminoAcidCode;
                const opacity = isDimmed ? 0.25 : 1;

                const dx = b.x2 - b.x1;
                const dy = b.y2 - b.y1;
                const len = Math.sqrt(dx * dx + dy * dy) || 1;
                const nx = -dy / len;
                const ny = dx / len;

                if (b.order === 2 && b.isRingDouble && b.ringCenter) {
                  const mx = (b.x1 + b.x2) / 2;
                  const my = (b.y1 + b.y2) / 2;
                  const toCenterX = b.ringCenter.x - mx;
                  const toCenterY = b.ringCenter.y - my;
                  const sign = nx * toCenterX + ny * toCenterY >= 0 ? 1 : -1;
                  const offset = 3.4 * sign;
                  const sx1 = b.x1 + dx * 0.16 + nx * offset;
                  const sy1 = b.y1 + dy * 0.16 + ny * offset;
                  const sx2 = b.x2 - dx * 0.16 + nx * offset;
                  const sy2 = b.y2 - dy * 0.16 + ny * offset;

                  return (
                    <g key={`chem-bond-${idx}`} opacity={opacity}>
                      <line
                        x1={b.x1}
                        y1={b.y1}
                        x2={b.x2}
                        y2={b.y2}
                        stroke="#000000"
                        strokeWidth="1.85"
                        strokeLinecap="round"
                      />
                      <line
                        x1={sx1}
                        y1={sy1}
                        x2={sx2}
                        y2={sy2}
                        stroke="#000000"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </g>
                  );
                }

                if (b.order === 2) {
                  const off = 2.1;
                  return (
                    <g key={`chem-bond-${idx}`} opacity={opacity}>
                      <line
                        x1={b.x1 + nx * off}
                        y1={b.y1 + ny * off}
                        x2={b.x2 + nx * off}
                        y2={b.y2 + ny * off}
                        stroke="#000000"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                      />
                      <line
                        x1={b.x1 - nx * off}
                        y1={b.y1 - ny * off}
                        x2={b.x2 - nx * off}
                        y2={b.y2 - ny * off}
                        stroke="#000000"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                      />
                    </g>
                  );
                }

                return (
                  <line
                    key={`chem-bond-${idx}`}
                    x1={b.x1}
                    y1={b.y1}
                    x2={b.x2}
                    y2={b.y2}
                    stroke="#000000"
                    strokeWidth="1.85"
                    strokeLinecap="round"
                    opacity={opacity}
                  />
                );
              })}

              {/* Intramolecular Disulfide Bridges (—S–S— in Pure Black) */}
              {layout.disulfideBridges.map((ss, idx) => (
                <g key={`chem-ss-${idx}`}>
                  <path
                    d={ss.pathD}
                    fill="none"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                  <rect
                    x={ss.midX - 20}
                    y={ss.midY - 8}
                    width="40"
                    height="15"
                    rx="3"
                    fill="#FFFFFF"
                    stroke="#000000"
                    strokeWidth="1"
                  />
                  <text
                    x={ss.midX}
                    y={ss.midY + 2.5}
                    textAnchor="middle"
                    fill="#000000"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize="9"
                    fontWeight="700"
                  >
                    –S–S–
                  </text>
                </g>
              ))}

              {/* Heteroatom & Terminal Group Labels (Pure Black #000000 on White Mask) */}
              {layout.labels.map((lbl, idx) => {
                const isDimmed =
                  highlightedAminoAcidCode !== null &&
                  lbl.residueIndex !== undefined &&
                  residues[lbl.residueIndex - 1]?.code1 !== highlightedAminoAcidCode;
                const opacity = isDimmed ? 0.25 : 1;

                const mw = lbl.maskW ?? 16;
                const mh = lbl.maskH ?? 14;
                const maskX =
                  lbl.anchor === 'start'
                    ? lbl.x - 2
                    : lbl.anchor === 'end'
                    ? lbl.x - mw + 2
                    : lbl.x - mw / 2;
                const maskY = lbl.y - mh / 2;

                const isSelectedTag =
                  lbl.isResidueTag && selectedResidueIndex === lbl.residueIndex;

                return (
                  <g key={`chem-lbl-${idx}`} opacity={opacity}>
                    <rect
                      x={maskX}
                      y={maskY}
                      width={mw}
                      height={mh}
                      fill="#FFFFFF"
                      rx="2"
                      stroke={isSelectedTag ? '#000000' : 'none'}
                      strokeWidth={isSelectedTag ? '1' : '0'}
                    />
                    <text
                      x={lbl.x}
                      y={lbl.y}
                      textAnchor={lbl.anchor || 'middle'}
                      dominantBaseline="central"
                      fill="#000000"
                      fontFamily="'JetBrains Mono', monospace"
                      fontSize={lbl.fontSize || 11}
                      fontWeight={lbl.fontWeight || '700'}
                    >
                      {lbl.text}
                    </text>
                  </g>
                );
              })}

              {/* Interactive Clickable Hitboxes for Each Residue */}
              {layout.residueBoxes.map((box) => (
                <rect
                  key={`chem-hit-${box.residue.index}`}
                  data-chem-residue={box.residue.index}
                  x={box.caX - 38}
                  y={box.y}
                  width={76}
                  height={box.height}
                  fill="transparent"
                  className="cursor-pointer"
                  onClick={() => onSelectResidue(box.residue.index)}
                  onMouseEnter={() => setHoveredResidue(box.residue)}
                  onMouseLeave={() => setHoveredResidue(null)}
                />
              ))}
            </g>

            {/* Monochrome Black Footer */}
            <g transform={`translate(32, ${totalHeight - 20})`}>
              <line
                x1="0"
                y1="-14"
                x2={totalWidth - 64}
                y2="-14"
                stroke="#000000"
                strokeWidth="0.8"
              />
              <text
                x="0"
                y="0"
                fill="#000000"
                fontFamily="'JetBrains Mono', monospace"
                fontSize="10"
                fontWeight="600"
              >
                {footerText}
              </text>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};
