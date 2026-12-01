import React, { useState } from 'react';
import {
  Language,
  AMINO_ACIDS,
  APP_CREATOR_INFO,
  ParsedResidue,
  PeptideBiophysicalProperties,
  ColorSchemeId,
  LabelFormat,
  getResidueColorStyle,
  calculateResidueSideChainCharge,
  buildChromaticMapSvg,
} from '../utils/peptideLogic';
import { PlusCircle, ImageDown, FileCode, Printer, Check, Copy } from 'lucide-react';

interface BiophysicalInspectorProps {
  language: Language;
  residues: ParsedResidue[];
  biophysics: PeptideBiophysicalProperties;
  selectedResidueIndex: number | null;
  highlightedAminoAcidCode: string | null;
  colorScheme: ColorSchemeId;
  labelFormat: LabelFormat;
  pH: number;
  onSelectResidue: (index: number) => void;
  onToggleHighlightAminoAcid: (code1: string | null) => void;
  onAppendAminoAcid: (code1: string) => void;
}

// Ordered from warmest (most acidic) to coolest (most basic)
const ORDERED_AMINO_ACIDS = Object.values(AMINO_ACIDS).sort(
  (a, b) => a.acidityScore - b.acidityScore
);

export const BiophysicalInspector: React.FC<BiophysicalInspectorProps> = ({
  language,
  residues,
  biophysics,
  selectedResidueIndex,
  highlightedAminoAcidCode,
  colorScheme,
  labelFormat,
  pH,
  onSelectResidue,
  onToggleHighlightAminoAcid,
  onAppendAminoAcid,
}) => {
  const isEn = language === 'en';
  const [scaleExportStatus, setScaleExportStatus] = useState<string | null>(null);
  const [copiedCitation, setCopiedCitation] = useState<'text' | 'bibtex' | null>(null);

  const citationText = `${APP_CREATOR_INFO.citationAuthor} (2026). ${APP_CREATOR_INFO.appName} (${APP_CREATOR_INFO.version}). Zenodo. ${APP_CREATOR_INFO.doiUrl}`;
  const citationBibtex = `@software{johnsondosanjos2026peptidraw,\n  author       = {${APP_CREATOR_INFO.bibtexAuthor}},\n  title        = {${APP_CREATOR_INFO.appName}},\n  year         = {2026},\n  publisher    = {Zenodo},\n  version      = {${APP_CREATOR_INFO.version}},\n  doi          = {${APP_CREATOR_INFO.doi}},\n  url          = {${APP_CREATOR_INFO.doiUrl}}\n}`;

  const handleCopyCitation = async (mode: 'text' | 'bibtex') => {
    const content = mode === 'bibtex' ? citationBibtex : citationText;
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = content;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedCitation(mode);
    window.setTimeout(() => {
      setCopiedCitation((prev) => (prev === mode ? null : prev));
    }, 2500);
  };

  const triggerScaleFeedback = (msg: string) => {
    setScaleExportStatus(msg);
    window.setTimeout(() => {
      setScaleExportStatus((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleSaveChromaticSvg = () => {
    const svgString = buildChromaticMapSvg({
      language,
      colorScheme,
      pH,
      residues,
      labelFormat,
    });
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = isEn
      ? 'peptidraw-20aa-chromatic-map.svg'
      : 'peptidraw-mapa-cromatico-20aa.svg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerScaleFeedback(isEn ? 'Vector SVG saved!' : 'SVG vetorial salvo!');
  };

  const handleSaveChromaticPng = () => {
    const svgString = buildChromaticMapSvg({
      language,
      colorScheme,
      pH,
      residues,
      labelFormat,
    });
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const scale = 2; // 2400 x 1240 high-DPI PNG
      const canvas = document.createElement('canvas');
      canvas.width = 1200 * scale;
      canvas.height = 620 * scale;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, 1200, 620);
        canvas.toBlob((pngBlob) => {
          if (pngBlob) {
            const pngUrl = URL.createObjectURL(pngBlob);
            const link = document.createElement('a');
            link.href = pngUrl;
            link.download = isEn
              ? 'peptidraw-20aa-chromatic-map.png'
              : 'peptidraw-mapa-cromatico-20aa.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(pngUrl);
          }
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
      triggerScaleFeedback(isEn ? 'High-res PNG saved!' : 'Imagem PNG salva!');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handlePrintChromaticMap = () => {
    const svgString = buildChromaticMapSvg({
      language,
      colorScheme,
      pH,
      residues,
      labelFormat,
    });

    const existingIframe = document.getElementById(
      'peptidraw-print-chromatic-iframe'
    ) as HTMLIFrameElement | null;
    if (existingIframe) {
      existingIframe.remove();
    }

    const iframe = document.createElement('iframe');
    iframe.id = 'peptidraw-print-chromatic-iframe';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.setAttribute('aria-hidden', 'true');
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(`<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'pt-BR'}">
<head>
  <meta charset="UTF-8" />
  <title>${
    isEn
      ? 'PeptiDraw Studio — Chromatic Map of the 20 Amino Acids'
      : 'PeptiDraw Studio — Mapa Cromático dos 20 Aminoácidos'
  }</title>
  <style>
    @page { size: landscape; margin: 10mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body {
      background: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 8px;
      font-family: 'Inter', system-ui, sans-serif;
    }
    svg {
      width: 100%;
      max-width: 1200px;
      height: auto;
      display: block;
    }
  </style>
</head>
<body>
  ${svgString}
</body>
</html>`);
      doc.close();

      window.setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch {
          window.print();
        }
      }, 200);
    }

    triggerScaleFeedback(
      isEn ? 'Print dialog opened!' : 'Painel de impressão aberto!'
    );
  };

  const selectedResidue =
    residues.find((r) => r.index === selectedResidueIndex) || residues[0] || null;

  // Render pH titration curve SVG coordinates
  const chartW = 360;
  const chartH = 128;
  const padL = 36;
  const padR = 16;
  const padT = 14;
  const padB = 24;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const charges = biophysics.titrationCurve.map((pt) => pt.charge);
  const maxAbsCharge = Math.max(4, ...charges.map((c) => Math.abs(c)));

  const phToX = (val: number) => padL + ((val - 1) / 12) * plotW;
  const chargeToY = (val: number) =>
    padT + plotH / 2 - (val / maxAbsCharge) * (plotH / 2);

  const polylinePoints = biophysics.titrationCurve
    .map((pt) => `${phToX(pt.pH).toFixed(1)},${chargeToY(pt.charge).toFixed(1)}`)
    .join(' ');

  return (
    <div className="flex flex-col bg-white shrink-0">
      {/* Biophysical Stats Grid with Navy & Medium Blue Accents */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 px-6 py-5 border-t border-[#CBD5E1] bg-[#F8FAFC]">
        <div className="p-3.5 border border-[#CBD5E1] border-l-[3px] border-l-[#1E3A5F] rounded-md bg-white shadow-2xs">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#2563EB]">
            {isEn ? 'Isoelectric Point' : 'Ponto Isoelétrico'}
          </div>
          <div className="text-xl font-bold tabular-nums text-[#0F2942] mt-1">
            {biophysics.isoelectricPoint.toFixed(2)}{' '}
            <span className="text-xs font-medium text-[#475569]">pH</span>
          </div>
        </div>

        <div className="p-3.5 border border-[#CBD5E1] border-l-[3px] border-l-[#2563EB] rounded-md bg-white shadow-2xs">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#2563EB]">
            {isEn ? `Net Charge (pH ${pH.toFixed(1)})` : `Carga Líquida (pH ${pH.toFixed(1)})`}
          </div>
          <div
            className={`text-xl font-bold tabular-nums mt-1 ${
              biophysics.netChargeAtPh < -0.5
                ? 'text-red-600'
                : biophysics.netChargeAtPh > 0.5
                ? 'text-[#2563EB]'
                : 'text-[#0F2942]'
            }`}
          >
            {biophysics.netChargeAtPh > 0 ? '+' : ''}
            {biophysics.netChargeAtPh.toFixed(2)}{' '}
            <span className="text-xs font-medium text-[#475569]">e</span>
          </div>
        </div>

        <div className="p-3.5 border border-[#CBD5E1] border-l-[3px] border-l-[#1E3A5F] rounded-md bg-white shadow-2xs">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#2563EB]">
            {isEn ? 'GRAVY Hydropathy' : 'Hidropatia GRAVY'}
          </div>
          <div className="text-xl font-bold tabular-nums text-[#0F2942] mt-1">
            {biophysics.gravyHydropathy > 0 ? '+' : ''}
            {biophysics.gravyHydropathy.toFixed(2)}{' '}
            <span className="text-xs font-medium text-[#475569]">K-D</span>
          </div>
        </div>

        <div className="p-3.5 border border-[#CBD5E1] border-l-[3px] border-l-[#2563EB] rounded-md bg-white shadow-2xs">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#2563EB]">
            {isEn ? 'Molar Extinction (280 nm)' : 'Extinção Molar (280 nm)'}
          </div>
          <div className="text-xl font-bold tabular-nums text-[#0F2942] mt-1">
            {biophysics.extinctionCoeffReduced}{' '}
            <span className="text-xs font-medium text-[#475569]">M⁻¹cm⁻¹</span>
          </div>
        </div>
      </div>

      {/* Synchronized Dual-Code Sequence Strip (.amino-tape) */}
      <section className="px-6 py-4 border-t border-[#CBD5E1] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#1E3A5F]">
            {isEn
              ? 'Synchronized Sequence Tape (1-Letter & 3-Letter IUPAC)'
              : 'Fita de Sequência Sincronizada (1 Letra & 3 Letras IUPAC)'}
          </span>
          <span className="font-mono text-[11px] text-[#475569]">
            {isEn ? 'Selected:' : 'Selecionado:'}{' '}
            <strong className="text-[#0F2942]">
              {selectedResidue
                ? `#${selectedResidue.index} (${selectedResidue.code3} / ${selectedResidue.code1})`
                : isEn
                  ? 'None'
                  : 'Nenhum'}
            </strong>{' '}
            ·{' '}
            <strong className="text-red-600">
              {biophysics.countsByCategory.acidic} {isEn ? 'Acidic' : 'Ác'}
            </strong>{' '}
            /{' '}
            <strong className="text-[#2563EB]">
              {biophysics.countsByCategory.basic} {isEn ? 'Basic' : 'Bás'}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1.5">
          {residues.map((res) => {
            const style = getResidueColorStyle(res, colorScheme, pH);
            const isSelected = selectedResidue?.index === res.index;
            return (
              <button
                key={`strip-${res.index}`}
                type="button"
                onClick={() => onSelectResidue(res.index)}
                className={`shrink-0 w-[50px] h-[64px] rounded-md border flex flex-col items-center justify-center font-mono transition-transform ${
                  isSelected
                    ? 'ring-2 ring-[#2563EB] ring-offset-1 -translate-y-0.5'
                    : 'hover:-translate-y-0.5'
                }`}
                style={{
                  backgroundColor: style.fill,
                  borderColor: style.border,
                  color: style.text,
                }}
              >
                <span className="text-[8.5px] opacity-85 leading-none">#{res.index}</span>
                <strong className="text-xs font-bold leading-tight mt-0.5">
                  {res.code3}
                </strong>
                <span className="text-[9.5px] opacity-95 leading-none mt-0.5">
                  ({res.code1})
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Row 1: 20 Amino Acid Warm-to-Cool Thermal Acidity Reference Matrix */}
      <section
        id="escala-cromatica"
        className="px-6 py-5 border-t border-[#CBD5E1] bg-[#F8FAFC]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F2942]">
              {isEn
                ? 'Chromatic Map of the 20 Amino Acids (Warm Acidic → Cool Basic)'
                : 'Mapa Cromático dos 20 Aminoácidos (Ácidos Quentes → Básicos Frios)'}
            </h2>
            <p className="text-xs text-[#475569] mt-0.5">
              {isEn
                ? 'Click any amino acid to highlight all occurrences in the schematic or click Insert to append it to the C-terminus.'
                : 'Clique em um aminoácido para destacar todas as ocorrências no esquema ou em Inserir para adicioná-lo ao C-terminal.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {scaleExportStatus && (
              <span
                data-testid="chromatic-map-export-status"
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[10.5px] font-mono font-semibold text-[#1E3A5F] bg-[#EFF6FF] border border-[#BFDBFE] rounded-md"
              >
                <Check className="w-3 h-3 text-[#2563EB]" />
                {scaleExportStatus}
              </span>
            )}

            {highlightedAminoAcidCode && (
              <button
                type="button"
                onClick={() => onToggleHighlightAminoAcid(null)}
                className="px-2.5 py-1.5 text-[10.5px] font-mono font-bold uppercase tracking-wider text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-md transition-colors cursor-pointer"
              >
                {isEn
                  ? `Clear Filter (${highlightedAminoAcidCode})`
                  : `Limpar Filtro (${highlightedAminoAcidCode})`}
              </button>
            )}

            <button
              type="button"
              data-testid="btn-save-chromatic-png"
              onClick={handleSaveChromaticPng}
              title={
                isEn
                  ? 'Save high-resolution PNG image of the 20-amino-acid chromatic map'
                  : 'Salvar imagem PNG em alta resolução do mapa cromático dos 20 aminoácidos'
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[10.5px] font-mono font-bold uppercase tracking-wider text-white bg-[#1E3A5F] hover:bg-[#2563EB] rounded-md transition-colors shadow-2xs cursor-pointer"
            >
              <ImageDown className="w-3.5 h-3.5" />
              {isEn ? 'Save PNG' : 'Salvar PNG'}
            </button>

            <button
              type="button"
              data-testid="btn-save-chromatic-svg"
              onClick={handleSaveChromaticSvg}
              title={
                isEn
                  ? 'Save editable vector SVG of the 20-amino-acid chromatic map'
                  : 'Salvar arquivo vetorial SVG do mapa cromático dos 20 aminoácidos'
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[10.5px] font-mono font-semibold uppercase tracking-wider text-[#0F2942] bg-white hover:bg-[#EFF6FF] hover:border-[#2563EB] border border-[#CBD5E1] rounded-md transition-colors cursor-pointer"
            >
              <FileCode className="w-3.5 h-3.5 text-[#2563EB]" />
              {isEn ? 'Save SVG' : 'Salvar SVG'}
            </button>

            <button
              type="button"
              data-testid="btn-print-chromatic-map"
              onClick={handlePrintChromaticMap}
              title={
                isEn
                  ? 'Print the 20-amino-acid chromatic map'
                  : 'Imprimir o mapa cromático dos 20 aminoácidos'
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[10.5px] font-mono font-semibold uppercase tracking-wider text-[#0F2942] bg-white hover:bg-[#EFF6FF] hover:border-[#2563EB] border border-[#CBD5E1] rounded-md transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#2563EB]" />
              {isEn ? 'Print' : 'Imprimir'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-10 gap-2">
          {ORDERED_AMINO_ACIDS.map((aa) => {
            const dummyRes: ParsedResidue = {
              index: 1,
              code1: aa.code1,
              code3: aa.code3,
              info: aa,
            };
            const style = getResidueColorStyle(dummyRes, colorScheme, pH);
            const countInSeq = residues.filter((r) => r.code1 === aa.code1).length;
            const isHighlighted = highlightedAminoAcidCode === aa.code1;
            const aaDisplayName = isEn ? aa.nameEn : aa.namePt;

            return (
              <div
                key={aa.code1}
                className={`flex flex-col justify-between p-2 rounded-md border transition-all ${
                  isHighlighted
                    ? 'border-[#2563EB] ring-2 ring-[#2563EB]/25 bg-[#EFF6FF]/60'
                    : 'border-[#CBD5E1] bg-white hover:border-[#3B82F6]'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    onToggleHighlightAminoAcid(isHighlighted ? null : aa.code1)
                  }
                  className="text-left w-full"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className="inline-flex items-center justify-center w-8 h-7 rounded font-mono text-xs font-bold border"
                      style={{
                        backgroundColor: style.fill,
                        borderColor: style.border,
                        color: style.text,
                      }}
                    >
                      {labelFormat === '1-letter' ? aa.code1 : aa.code3}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums font-medium text-[#2563EB]">
                      {countInSeq}×
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs font-semibold text-[#0F2942] truncate">
                    {aaDisplayName}
                  </div>
                  <div className="text-[10px] font-mono tabular-nums text-[#475569]">
                    {aa.code3} ({aa.code1}) ·{' '}
                    {aa.pKaSideChain !== null
                      ? `pKa ${aa.pKaSideChain}`
                      : isEn
                      ? 'Neutral'
                      : 'Neutro'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onAppendAminoAcid(aa.code1)}
                  aria-label={
                    isEn
                      ? `Add ${aaDisplayName} to sequence`
                      : `Adicionar ${aaDisplayName} à sequência`
                  }
                  className="mt-2 pt-1.5 border-t border-[#E2E8F0] flex items-center justify-center gap-1 text-[10.5px] font-mono font-semibold text-[#1E3A5F] hover:text-[#2563EB] transition-colors"
                >
                  <PlusCircle className="w-3 h-3 text-[#2563EB]" />
                  {isEn ? 'Insert' : 'Inserir'} {labelFormat === '1-letter' ? aa.code1 : aa.code3}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Row 2: Selected Residue Inspector + Titration Curve */}
      <div
        id="propriedades-biofisicas"
        className="grid grid-cols-1 lg:grid-cols-2 gap-5 px-6 py-5 border-t border-[#CBD5E1] bg-white items-stretch"
      >
        {/* Card 1: Selected Residue Detailed Inspector */}
        <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-md p-4 flex flex-col justify-between">
          <div>
            <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#2563EB] mb-1">
              {isEn ? 'Individual Residue Inspector' : 'Inspeção de Resíduo Individual'}
            </div>
            {selectedResidue ? (
              <>
                {(() => {
                  const style = getResidueColorStyle(selectedResidue, colorScheme, pH);
                  const q = calculateResidueSideChainCharge(selectedResidue.code1, pH);
                  return (
                    <div>
                      <div className="flex items-center gap-3 mt-2">
                        <div
                          className="w-12 h-12 rounded-md flex items-center justify-center font-mono text-base font-bold border-2 shrink-0 shadow-2xs"
                          style={{
                            backgroundColor: style.fill,
                            borderColor: style.border,
                            color: style.text,
                          }}
                        >
                          {labelFormat === '1-letter'
                            ? selectedResidue.code1
                            : selectedResidue.code3}
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-[#0F2942]">
                            {isEn ? selectedResidue.info.nameEn : selectedResidue.info.namePt}{' '}
                            <span className="font-mono text-xs text-[#2563EB]">
                              #{selectedResidue.index}
                            </span>
                          </h3>
                          <p className="text-xs text-[#475569]">
                            {isEn
                              ? selectedResidue.info.categoryLabelEn
                              : selectedResidue.info.categoryLabelPt}
                          </p>
                        </div>
                      </div>

                      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs border-t border-[#CBD5E1] pt-3">
                        <div>
                          <dt className="text-[#475569]">
                            {isEn ? '1 / 3-Letter Notation' : 'Notação 1 / 3 Letras'}
                          </dt>
                          <dd className="font-mono font-semibold text-[#0F2942] mt-0.5">
                            {selectedResidue.code1} / {selectedResidue.code3}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#475569]">
                            {isEn ? 'Residue Formula' : 'Fórmula do Resíduo'}
                          </dt>
                          <dd className="font-mono font-semibold text-[#0F2942] mt-0.5">
                            {selectedResidue.info.formula}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#475569]">
                            {isEn ? 'Residue Mass' : 'Massa Residual'}
                          </dt>
                          <dd className="font-mono tabular-nums font-semibold text-[#0F2942] mt-0.5">
                            {selectedResidue.info.residueMass.toFixed(2)} Da
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#475569]">
                            {isEn ? 'Side-Chain pKa' : 'pKa Cadeia Lateral'}
                          </dt>
                          <dd className="font-mono tabular-nums font-semibold text-[#0F2942] mt-0.5">
                            {selectedResidue.info.pKaSideChain !== null
                              ? selectedResidue.info.pKaSideChain.toFixed(2)
                              : isEn
                              ? 'Non-ionizable'
                              : 'Não ionizável'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#475569]">
                            {isEn
                              ? `Side-Chain Charge (pH ${pH.toFixed(1)})`
                              : `Carga Lateral (pH ${pH.toFixed(1)})`}
                          </dt>
                          <dd className="font-mono tabular-nums font-semibold text-[#0F2942] mt-0.5">
                            {q > 0 ? `+${q.toFixed(2)}` : q.toFixed(2)} e
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#475569]">
                            {isEn ? 'Hydropathy (K-D)' : 'Hidropatia (K-D)'}
                          </dt>
                          <dd className="font-mono tabular-nums font-semibold text-[#0F2942] mt-0.5">
                            {selectedResidue.info.hydropathy > 0 ? '+' : ''}
                            {selectedResidue.info.hydropathy.toFixed(1)}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  );
                })()}
              </>
            ) : (
              <p className="text-xs text-[#475569] mt-2">
                {isEn
                  ? 'No residue available in the current sequence.'
                  : 'Nenhum resíduo disponível na sequência atual.'}
              </p>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#CBD5E1] text-[11px] text-[#475569]">
            {isEn
              ? 'Click any node in the illustration or synchronized sequence tape to inspect its thermodynamic properties.'
              : 'Clique em qualquer nó na ilustração ou na fita sincronizada para inspecionar suas propriedades termodinâmicas.'}
          </div>
        </div>

        {/* Card 2: pH Titration & Electrostatic Charge Histogram */}
        <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-md p-4 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#0F2942]">
                {isEn
                  ? 'Titration Curve & Charge Distribution'
                  : 'Curva de Titulação & Distribuição de Cargas'}
              </h3>
              <span className="text-xs font-mono tabular-nums text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 rounded font-bold whitespace-nowrap shrink-0">
                pI = {biophysics.isoelectricPoint.toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-[#475569] mt-0.5">
              {isEn
                ? `Net charge and histogram of positive and negative residues at pH ${pH.toFixed(1)} (Henderson-Hasselbalch).`
                : `Carga líquida e histograma de resíduos positivos e negativos em pH ${pH.toFixed(1)} (Henderson-Hasselbalch).`}
            </p>

            <div className="mt-2.5">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-auto overflow-visible"
              >
                {/* Zero net charge baseline */}
                <line
                  x1={padL}
                  y1={chargeToY(0)}
                  x2={chartW - padR}
                  y2={chargeToY(0)}
                  stroke="#94A3B8"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                {/* Current pH vertical marker */}
                <line
                  x1={phToX(pH)}
                  y1={padT}
                  x2={phToX(pH)}
                  y2={chartH - padB}
                  stroke="#2563EB"
                  strokeWidth="1.5"
                />
                {/* Titration polyline in deep Navy Blue */}
                {polylinePoints && (
                  <polyline
                    fill="none"
                    stroke="#1E3A5F"
                    strokeWidth="2.4"
                    points={polylinePoints}
                  />
                )}
                {/* Isoelectric point dot */}
                <circle
                  cx={phToX(biophysics.isoelectricPoint)}
                  cy={chargeToY(0)}
                  r="4"
                  fill="#DC2626"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                {/* Active pH dot */}
                <circle
                  cx={phToX(pH)}
                  cy={chargeToY(biophysics.netChargeAtPh)}
                  r="4.5"
                  fill="#2563EB"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                {/* Axis labels */}
                <text
                  x={padL - 6}
                  y={padT + 6}
                  textAnchor="end"
                  className="fill-[#475569] font-mono text-[9.5px]"
                >
                  +{maxAbsCharge.toFixed(0)}
                </text>
                <text
                  x={padL - 6}
                  y={chargeToY(0) + 3}
                  textAnchor="end"
                  className="fill-[#1E3A5F] font-mono text-[9.5px]"
                >
                  0
                </text>
                <text
                  x={padL - 6}
                  y={chartH - padB}
                  textAnchor="end"
                  className="fill-[#475569] font-mono text-[9.5px]"
                >
                  −{maxAbsCharge.toFixed(0)}
                </text>
                <text
                  x={padL}
                  y={chartH - 6}
                  className="fill-[#475569] font-mono text-[9.5px]"
                >
                  pH 1
                </text>
                <text
                  x={phToX(7)}
                  y={chartH - 6}
                  textAnchor="middle"
                  className="fill-[#475569] font-mono text-[9.5px]"
                >
                  pH 7
                </text>
                <text
                  x={chartW - padR}
                  y={chartH - 6}
                  textAnchor="end"
                  className="fill-[#475569] font-mono text-[9.5px]"
                >
                  pH 13
                </text>
              </svg>
            </div>

            {/* Histogram of Positive, Neutral, and Negative Residues at Current pH */}
            {(() => {
              let negativeCount = 0;
              let positiveCount = 0;
              let neutralCount = 0;
              let sumNegativeCharge = 0;
              let sumPositiveCharge = 0;

              for (const r of residues) {
                const q = calculateResidueSideChainCharge(r.code1, pH);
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

              const negativePct = Math.round((negativeCount / totalRes) * 100);
              const positivePct = Math.round((positiveCount / totalRes) * 100);
              const neutralPct = Math.round((neutralCount / totalRes) * 100);

              const bins = [
                {
                  id: 'negative',
                  label: isEn ? 'Negative (−)' : 'Negativos (−)',
                  sublabel: `${sumNegativeCharge.toFixed(2)} e`,
                  count: negativeCount,
                  pct: negativePct,
                  barWidthPct: negativeCount > 0 ? Math.max(1, negativePct) : 0,
                  color: '#DC2626',
                  badgeBg: '#FEF2F2',
                  badgeBorder: '#FECACA',
                  badgeText: '#B91C1C',
                },
                {
                  id: 'positive',
                  label: isEn ? 'Positive (+)' : 'Positivos (+)',
                  sublabel: `+${sumPositiveCharge.toFixed(2)} e`,
                  count: positiveCount,
                  pct: positivePct,
                  barWidthPct: positiveCount > 0 ? Math.max(1, positivePct) : 0,
                  color: '#2563EB',
                  badgeBg: '#EFF6FF',
                  badgeBorder: '#BFDBFE',
                  badgeText: '#1D4ED8',
                },
                {
                  id: 'neutral',
                  label: isEn ? 'Neutral (0)' : 'Neutros (0)',
                  sublabel: '0.00 e',
                  count: neutralCount,
                  pct: neutralPct,
                  barWidthPct: neutralCount > 0 ? Math.max(1, neutralPct) : 0,
                  color: '#64748B',
                  badgeBg: '#F1F5F9',
                  badgeBorder: '#CBD5E1',
                  badgeText: '#334155',
                },
              ];

              return (
                <div
                  data-testid="ph-charge-histogram"
                  className="mt-3 pt-3 border-t border-[#CBD5E1] bg-white rounded-md p-3 border"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#1E3A5F] whitespace-nowrap">
                      {isEn
                        ? `Charge Histogram (pH ${pH.toFixed(1)})`
                        : `Histograma de Cargas (pH ${pH.toFixed(1)})`}
                    </span>
                    <span className="font-mono text-[10px] text-[#475569] whitespace-nowrap shrink-0">
                      Σq⁻ {sumNegativeCharge.toFixed(2)}e · Σq⁺ +{sumPositiveCharge.toFixed(2)}e
                    </span>
                  </div>

                  <div className="space-y-2">
                    {bins.map((bin) => (
                      <div key={bin.id} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="font-semibold text-[#0F2942]">{bin.label}</span>
                          <div className="flex items-center gap-2 tabular-nums">
                            <span
                              className="px-1.5 py-0.2 rounded text-[10px] font-bold border"
                              style={{
                                backgroundColor: bin.badgeBg,
                                borderColor: bin.badgeBorder,
                                color: bin.badgeText,
                              }}
                            >
                              {bin.sublabel}
                            </span>
                            <span className="font-bold text-[#0F2942] min-w-[54px] text-right">
                              {bin.count} aa ({bin.pct}%)
                            </span>
                          </div>
                        </div>
                        <div className="w-full h-2.5 bg-[#F1F5F9] rounded-xs overflow-hidden border border-[#E2E8F0]">
                          <div
                            data-testid={`charge-bar-${bin.id}`}
                            className="h-full rounded-xs transition-all duration-200"
                            style={{
                              width: `${bin.barWidthPct}%`,
                              backgroundColor: bin.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#CBD5E1] text-xs">
            <div>
              <span className="text-[#475569] block text-[11px]">
                {isEn ? 'Aliphatic Index' : 'Índice Alifático'}
              </span>
              <strong className="font-mono tabular-nums text-[#0F2942]">
                {biophysics.aliphaticIndex}
              </strong>
            </div>
            <div>
              <span className="text-[#475569] block text-[11px]">
                {isEn ? 'Aromaticity' : 'Aromaticidade'}
              </span>
              <strong className="font-mono tabular-nums text-[#0F2942]">
                {biophysics.aromaticityPercent}%
              </strong>
            </div>
            <div>
              <span className="text-[#475569] block text-[11px]">
                {isEn ? 'Moment <μH>' : 'Momento <μH>'}
              </span>
              <strong className="font-mono tabular-nums text-[#0F2942]">
                {biophysics.hydrophobicMoment.toFixed(2)}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Scientific References & Biochemical Methodology */}
      <section
        id="referencias-cientificas"
        className="px-6 py-6 border-t border-[#CBD5E1] bg-[#F8FAFC]"
      >
        <div className="mb-4">
          <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F2942]">
            {isEn
              ? 'Scientific References & Biophysical Methodology'
              : 'Referências Científicas & Metodologia Biofísica'}
          </h2>
          <p className="text-xs text-[#475569] mt-0.5">
            {isEn
              ? 'Primary literature used for nomenclature, thermodynamic calculations, chromatic scales, and topological projections in this application.'
              : 'Literatura primária utilizada para nomenclatura, cálculos termodinâmicos, escalas cromáticas e projeções topológicas neste aplicativo.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {/* Reference 1: IUPAC-IUB */}
          <article className="bg-white border border-[#CBD5E1] hover:border-[#3B82F6] rounded-md p-3.5 flex flex-col justify-between transition-colors">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[9.5px] font-mono font-bold uppercase tracking-wider bg-[#1E3A5F] text-white rounded whitespace-nowrap">
                  {isEn ? '01 · 1L / 3L Nomenclature' : '01 · Nomenclatura 1L / 3L'}
                </span>
                <span className="font-mono text-[10px] text-[#475569]">1984</span>
              </div>
              <h3 className="text-xs font-bold text-[#0F2942] leading-snug">
                IUPAC-IUB Joint Commission on Biochemical Nomenclature (JCBN)
              </h3>
              <p className="text-[11px] text-[#475569] mt-1 leading-relaxed">
                &ldquo;Nomenclature and Symbolism for Amino Acids and Peptides.&rdquo;{' '}
                <em className="font-medium text-[#1E3A5F]">Eur. J. Biochem.</em>, 138(1), 9–37.
              </p>
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-[10px] font-mono text-[#475569]">
              <span className="truncate">
                {isEn ? '1L, 3L Codes & Termini' : 'Códigos 1L, 3L & Terminais'}
              </span>
              <a
                href="https://doi.org/10.1111/j.1432-1033.1984.tb07877.x"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                DOI: 10.1111/j.1432-1033
              </a>
            </div>
          </article>

          {/* Reference 2: Bjellqvist pKa & Isoelectric Point */}
          <article className="bg-white border border-[#CBD5E1] hover:border-[#3B82F6] rounded-md p-3.5 flex flex-col justify-between transition-colors">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[9.5px] font-mono font-bold uppercase tracking-wider bg-[#2563EB] text-white rounded whitespace-nowrap">
                  {isEn ? '02 · pKa Scale & pI' : '02 · Escala pKa & pI'}
                </span>
                <span className="font-mono text-[10px] text-[#475569]">1993</span>
              </div>
              <h3 className="text-xs font-bold text-[#0F2942] leading-snug">
                Bjellqvist, B., Hughes, G. J., Pasquali, C., et al.
              </h3>
              <p className="text-[11px] text-[#475569] mt-1 leading-relaxed">
                &ldquo;The focusing positions of polypeptides in immobilized pH gradients can be predicted from their amino acid sequences.&rdquo;{' '}
                <em className="font-medium text-[#1E3A5F]">Electrophoresis</em>, 14(1), 1023–1031.
              </p>
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-[10px] font-mono text-[#475569]">
              <span className="truncate">
                {isEn ? 'pKa Constants (Warm→Cool)' : 'Constantes pKa (Quente→Frio)'}
              </span>
              <a
                href="https://doi.org/10.1002/elps.11501401163"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                DOI: 10.1002/elps.11501401163
              </a>
            </div>
          </article>

          {/* Reference 3: Henderson-Hasselbalch Titration */}
          <article className="bg-white border border-[#CBD5E1] hover:border-[#3B82F6] rounded-md p-3.5 flex flex-col justify-between transition-colors">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[9.5px] font-mono font-bold uppercase tracking-wider bg-[#1E3A5F] text-white rounded whitespace-nowrap">
                  {isEn ? '03 · Electrostatic Titration' : '03 · Titulação Eletrostática'}
                </span>
                <span className="font-mono text-[10px] text-[#475569]">2001</span>
              </div>
              <h3 className="text-xs font-bold text-[#0F2942] leading-snug">
                Po, H. N., &amp; Senozan, N. M.
              </h3>
              <p className="text-[11px] text-[#475569] mt-1 leading-relaxed">
                &ldquo;The Henderson-Hasselbalch Equation: Its History and Limitations.&rdquo;{' '}
                <em className="font-medium text-[#1E3A5F]">J. Chem. Educ.</em>, 78(11), 1499–1503.
              </p>
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-[10px] font-mono text-[#475569]">
              <span className="truncate">
                {isEn ? 'Net Charge (pH 1–13)' : 'Carga Líquida (pH 1–13)'}
              </span>
              <a
                href="https://doi.org/10.1021/ed078p1499"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                DOI: 10.1021/ed078p1499
              </a>
            </div>
          </article>

          {/* Reference 4: Kyte & Doolittle Hydropathy */}
          <article className="bg-white border border-[#CBD5E1] hover:border-[#3B82F6] rounded-md p-3.5 flex flex-col justify-between transition-colors">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[9.5px] font-mono font-bold uppercase tracking-wider bg-[#2563EB] text-white rounded whitespace-nowrap">
                  {isEn ? '04 · GRAVY Hydropathy' : '04 · Hidropatia GRAVY'}
                </span>
                <span className="font-mono text-[10px] text-[#475569]">1982</span>
              </div>
              <h3 className="text-xs font-bold text-[#0F2942] leading-snug">
                Kyte, J., &amp; Doolittle, R. F.
              </h3>
              <p className="text-[11px] text-[#475569] mt-1 leading-relaxed">
                &ldquo;A simple method for displaying the hydropathic character of a protein.&rdquo;{' '}
                <em className="font-medium text-[#1E3A5F]">J. Mol. Biol.</em>, 157(1), 105–132.
              </p>
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-[10px] font-mono text-[#475569]">
              <span className="truncate">
                {isEn ? 'K-D Scale (−4.5 to +4.5)' : 'Escala K-D (−4,5 a +4,5)'}
              </span>
              <a
                href="https://doi.org/10.1016/0022-2836(82)90515-0"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                DOI: 10.1016/0022-2836
              </a>
            </div>
          </article>

          {/* Reference 5: Schiffer-Edmundson & Eisenberg Helical Wheel */}
          <article className="bg-white border border-[#CBD5E1] hover:border-[#3B82F6] rounded-md p-3.5 flex flex-col justify-between transition-colors">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[9.5px] font-mono font-bold uppercase tracking-wider bg-[#1E3A5F] text-white rounded whitespace-nowrap">
                  {isEn ? '05 · Helical Wheel & <μH>' : '05 · Roda Helicoidal & <μH>'}
                </span>
                <span className="font-mono text-[10px] text-[#475569]">1967 / 1982</span>
              </div>
              <h3 className="text-xs font-bold text-[#0F2942] leading-snug">
                Schiffer, M. &amp; Edmundson, A. B. (1967) · Eisenberg, D. et al. (1982)
              </h3>
              <p className="text-[11px] text-[#475569] mt-1 leading-relaxed">
                &ldquo;Use of helical wheels to represent the structures of proteins&rdquo; (<em className="font-medium text-[#1E3A5F]">Biophys. J.</em>, 7, 121–135) &amp; &ldquo;The helical hydrophobic moment&rdquo; (<em className="font-medium text-[#1E3A5F]">Nature</em>, 299, 371–374).
              </p>
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-[10px] font-mono text-[#475569]">
              <span className="truncate">
                {isEn ? 'α-Helix (100°/aa) & <μH> Vector' : 'α-Hélice (100°/aa) & Vetor <μH>'}
              </span>
              <a
                href="https://doi.org/10.1038/299371a0"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                DOI: 10.1038/299371a0
              </a>
            </div>
          </article>

          {/* Reference 6: Pace (Extinction Coefficient) & Ikai (Aliphatic Index) */}
          <article className="bg-white border border-[#CBD5E1] hover:border-[#3B82F6] rounded-md p-3.5 flex flex-col justify-between transition-colors">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[9.5px] font-mono font-bold uppercase tracking-wider bg-[#2563EB] text-white rounded whitespace-nowrap">
                  {isEn ? '06 · Extinction ε280 & Aliphatic' : '06 · Extinção ε280 & Alifático'}
                </span>
                <span className="font-mono text-[10px] text-[#475569]">1980 / 1995</span>
              </div>
              <h3 className="text-xs font-bold text-[#0F2942] leading-snug">
                Pace, C. N. et al. (1995) · Ikai, A. (1980) · Gasteiger, E. et al. (2005)
              </h3>
              <p className="text-[11px] text-[#475569] mt-1 leading-relaxed">
                &ldquo;How to measure and predict the molar absorption coefficient of a protein&rdquo; (<em className="font-medium text-[#1E3A5F]">Protein Sci.</em>, 4, 2411–2423) &amp; &ldquo;Thermostability and aliphatic index&rdquo; (<em className="font-medium text-[#1E3A5F]">J. Biochem.</em>, 88, 1895–1898).
              </p>
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-[10px] font-mono text-[#475569]">
              <span className="truncate">
                {isEn ? '280 nm Absorbance & Aliphatic' : 'Absorbância 280 nm & Alifático'}
              </span>
              <a
                href="https://doi.org/10.1002/pro.5560041120"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                DOI: 10.1002/pro.5560041120
              </a>
            </div>
          </article>
        </div>

        {/* How to Cite PeptiDraw Studio (Zenodo DOI) */}
        <article className="mt-4 bg-[#EFF6FF] border border-[#2563EB]/40 rounded-md p-4 flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 text-[9.5px] font-mono font-bold uppercase tracking-wider bg-[#0F2942] text-white rounded whitespace-nowrap">
                {isEn ? 'How to Cite' : 'Como Citar'}
              </span>
              <h3 className="text-xs font-bold text-[#0F2942]">
                {isEn
                  ? 'Cite PeptiDraw Studio in your publication or presentation'
                  : 'Cite o PeptiDraw Studio em seu artigo, tese ou apresentação'}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={APP_CREATOR_INFO.orcidUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 text-[10.5px] font-mono font-semibold text-[#15803D] bg-white border border-[#86EFAC] hover:border-[#16A34A] hover:bg-[#DCFCE7]/40 rounded transition-colors whitespace-nowrap"
              >
                ORCID: {APP_CREATOR_INFO.orcid}
              </a>
              <a
                href={APP_CREATOR_INFO.doiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 text-[10.5px] font-mono font-semibold text-[#1D4ED8] bg-white border border-[#93C5FD] hover:border-[#2563EB] hover:bg-[#DBEAFE]/40 rounded transition-colors whitespace-nowrap"
              >
                DOI: {APP_CREATOR_INFO.doi}
              </a>
            </div>
          </div>

          <p className="text-[11.5px] font-mono text-[#1E3A5F] bg-white/90 border border-[#CBD5E1] rounded px-3 py-2 leading-relaxed select-all">
            {citationText}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <span className="text-[10.5px] text-[#475569]">
              {isEn
                ? `Archived on Zenodo (${APP_CREATOR_INFO.version}) · MIT License`
                : `Arquivado no Zenodo (${APP_CREATOR_INFO.version}) · Licença MIT`}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopyCitation('text')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono font-semibold bg-[#0F2942] hover:bg-[#1E3A5F] text-white rounded transition-colors cursor-pointer"
              >
                {copiedCitation === 'text' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedCitation === 'text'
                  ? isEn
                    ? 'Citation Copied!'
                    : 'Citação Copiada!'
                  : isEn
                    ? 'Copy Citation'
                    : 'Copiar Citação'}
              </button>
              <button
                type="button"
                onClick={() => handleCopyCitation('bibtex')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono font-semibold bg-white hover:bg-[#DBEAFE]/50 text-[#0F2942] border border-[#93C5FD] rounded transition-colors cursor-pointer"
              >
                {copiedCitation === 'bibtex' ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5 text-[#2563EB]" />}
                {copiedCitation === 'bibtex'
                  ? isEn
                    ? 'BibTeX Copied!'
                    : 'BibTeX Copiado!'
                  : isEn
                    ? 'Copy BibTeX'
                    : 'Copiar BibTeX'}
              </button>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
};
