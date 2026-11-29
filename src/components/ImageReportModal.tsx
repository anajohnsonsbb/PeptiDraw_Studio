import React, { useState, useEffect } from 'react';
import {
  FileImage,
  Download,
  CheckCircle2,
  X,
  Layers,
  Sparkles,
  FileCode,
} from 'lucide-react';
import {
  Language,
  ParsedResidue,
  PeptideBiophysicalProperties,
  ChemicalWrapMode,
} from '../utils/peptideLogic';
import { IllustrationCustomizations } from './PeptideCanvas';
import {
  ImageReportDpi,
  ImageReportFormat,
  renderCompositeImageReportToCanvas,
  exportCompositeImageReport,
} from '../utils/imageReportGenerator';

interface ImageReportModalProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  schematicSvgRef: React.RefObject<SVGSVGElement | null>;
  residues: ParsedResidue[];
  biophysics: PeptideBiophysicalProperties;
  customizations: IllustrationCustomizations;
}

export const ImageReportModal: React.FC<ImageReportModalProps> = ({
  language,
  isOpen,
  onClose,
  schematicSvgRef,
  residues,
  biophysics,
  customizations,
}) => {
  const isEn = language === 'en';
  const [dpi, setDpi] = useState<ImageReportDpi>(300);
  const [chemicalWrapMode, setChemicalWrapMode] = useState<ChemicalWrapMode>('continuous');
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [isRenderingPreview, setIsRenderingPreview] = useState<boolean>(false);
  const [activeExportFormat, setActiveExportFormat] = useState<ImageReportFormat | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setIsRenderingPreview(true);

    renderCompositeImageReportToCanvas({
      language,
      residues,
      biophysics,
      customizations,
      schematicSvgEl: schematicSvgRef.current,
      chemicalWrapMode,
      dpi: 150, // Fast crisp preview
    })
      .then(({ canvas }) => {
        if (cancelled) return;
        setPreviewDataUrl(canvas.toDataURL('image/png'));
      })
      .catch(() => {
        if (!cancelled) setPreviewDataUrl(null);
      })
      .finally(() => {
        if (!cancelled) setIsRenderingPreview(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, language, residues, biophysics, customizations, schematicSvgRef, chemicalWrapMode]);

  if (!isOpen) return null;

  const scaleForDpi = dpi === 600 ? 3.2 : dpi === 300 ? 2.25 : 1.25;
  const targetW = Math.round(1760 * scaleForDpi);
  const targetH = Math.round(1120 * scaleForDpi);

  const handleDownload = async (format: ImageReportFormat) => {
    setActiveExportFormat(format);
    setStatusMessage(null);
    try {
      const result = await exportCompositeImageReport({
        language,
        residues,
        biophysics,
        customizations,
        schematicSvgEl: schematicSvgRef.current,
        chemicalWrapMode,
        dpi,
        format,
      });

      const formatLabel =
        format === 'tif'
          ? 'TIFF 6.0 (.tif)'
          : format === 'png'
          ? 'PNG Ultra-HD (.png)'
          : format === 'jpg'
          ? 'JPEG (.jpg)'
          : 'SVG (.svg)';

      setStatusMessage(
        isEn
          ? `Composite Scientific Image Report exported in ${formatLabel} (${result.widthPx} × ${result.heightPx} px · ${result.dpi} DPI): ${result.filename}`
          : `Relatório em Imagem Científica exportado em ${formatLabel} (${result.widthPx} × ${result.heightPx} px · ${result.dpi} DPI): ${result.filename}`
      );
    } catch (err: any) {
      setStatusMessage(
        isEn
          ? `Error generating image report: ${err?.message || 'Unknown error'}`
          : `Erro ao gerar relatório em imagem: ${err?.message || 'Erro desconhecido'}`
      );
    } finally {
      setActiveExportFormat(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="image-report-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-5xl bg-white border border-[#CBD5E1] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#CBD5E1] bg-[#F8FAFC] shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#2563EB] text-white">
                <FileImage className="w-3.5 h-3.5" />
              </span>
              <h2
                id="image-report-modal-title"
                className="text-base font-bold text-[#0F2942]"
              >
                {isEn
                  ? 'Scientific Composite Image Report (Slides, Articles & Theses)'
                  : 'Relatório em Imagem Científica (Slides, Artigos & Textos Acadêmicos)'}
              </h2>
            </div>
            <p className="text-xs text-[#475569] mt-0.5">
              {isEn
                ? 'Single high-resolution multi-panel figure combining main peptide schematic, chromatic scale, biophysical metrics (pI, Net Charge, GRAVY, ε280), titration curve & charge histogram, and linear 2D chemical structure.'
                : 'Figura científica multipainel em alta resolução reunindo representação visual principal, escala cromática, parâmetros biofísicos (pI, Carga, GRAVY, ε280), curva de titulação com histograma de cargas e estrutura química linear 2D.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close image report modal' : 'Fechar janela de relatório em imagem'}
            className="p-1.5 text-[#475569] hover:text-[#0F2942] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Live Composite Preview Box */}
          <div className="border border-[#CBD5E1] rounded-xl bg-[#F8FAFC] p-3 shadow-inner">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#1E3A5F] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                {isEn
                  ? 'Live Multi-Panel Scientific Figure Preview'
                  : 'Pré-Visualização em Tempo Real do Relatório em Imagem'}
              </span>
              <span className="text-[11px] font-mono text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 rounded font-semibold">
                {customizations.titleText} · {biophysics.length} aa · {biophysics.molecularWeightDa.toFixed(1)} Da · pH {customizations.pH.toFixed(1)}
              </span>
            </div>

            <div className="relative w-full bg-white border border-[#CBD5E1] rounded-lg overflow-hidden flex items-center justify-center min-h-[210px] max-h-[295px]">
              {isRenderingPreview && (
                <div className="absolute inset-0 bg-white/75 flex items-center justify-center z-10 text-xs font-mono font-semibold text-[#1E3A5F]">
                  {isEn ? 'Rendering composite figure preview...' : 'Renderizando prévia da figura composta...'}
                </div>
              )}
              {previewDataUrl ? (
                <img
                  src={previewDataUrl}
                  alt={
                    isEn
                      ? `Composite Scientific Image Report for ${customizations.titleText}`
                      : `Relatório em Imagem Científica de ${customizations.titleText}`
                  }
                  data-testid="composite-image-report-preview"
                  className="w-full h-auto max-h-[285px] object-contain"
                />
              ) : (
                <div className="py-12 text-xs font-mono text-slate-400">
                  {isEn ? 'Preparing scientific illustration...' : 'Preparando ilustração científica...'}
                </div>
              )}
            </div>
          </div>

          {/* Configuration Controls: DPI Scale + Linear Chemical Structure Mode */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* DPI Resolution Selector (2 columns span) */}
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-[#0F2942] mb-1.5">
                {isEn
                  ? '01. Export Resolution & DPI (Publication Standard)'
                  : '01. Resolução & Densidade DPI (Padrão de Publicação)'}
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    {
                      dpiVal: 150 as const,
                      title: '150 DPI (HD)',
                      subtitle: isEn ? 'Slides & Presentations' : 'Slides & Apresentações',
                      dims: '2200 × 1400 px',
                    },
                    {
                      dpiVal: 300 as const,
                      title: '300 DPI (Ultra-HD)',
                      subtitle: isEn ? 'Scientific Articles & Papers' : 'Artigos Científicos & Teses',
                      dims: '3960 × 2520 px',
                    },
                    {
                      dpiVal: 600 as const,
                      title: '600 DPI (Master)',
                      subtitle: isEn ? 'Journals, Posters & Print' : 'Periódicos, Pôsteres & Impressão',
                      dims: '5632 × 3584 px',
                    },
                  ]
                ).map((item) => (
                  <button
                    key={item.dpiVal}
                    type="button"
                    onClick={() => setDpi(item.dpiVal)}
                    className={`p-3 text-left rounded-lg border transition-colors cursor-pointer ${
                      dpi === item.dpiVal
                        ? 'bg-[#EFF6FF] border-[#2563EB] text-[#0F2942] shadow-2xs'
                        : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-[#2563EB]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#0F2942]">{item.title}</div>
                    <div className="text-[11px] text-[#475569] mt-0.5">{item.subtitle}</div>
                    <div className="text-[11px] font-mono font-semibold text-[#2563EB] mt-1">
                      {item.dims}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Chemical Structure Strip Mode */}
            <div>
              <label className="block text-xs font-bold text-[#0F2942] mb-2">
                {isEn
                  ? '02. Bottom Chemical Structure Layout'
                  : '02. Layout da Estrutura Química Inferior'}
              </label>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => setChemicalWrapMode('continuous')}
                  className={`p-2.5 text-left rounded-lg border transition-colors cursor-pointer flex items-center justify-between ${
                    chemicalWrapMode === 'continuous'
                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#0F2942]'
                      : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-[#2563EB]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold">
                      {isEn ? 'Continuous Horizontal Strip' : 'Cadeia Horizontal Contínua'}
                    </div>
                    <div className="text-[10.5px] text-[#475569]">
                      {isEn
                        ? 'Full linear panoramic view (Recommended for slides/articles)'
                        : 'Faixa panorâmica contínua (Ideal para slides e artigos)'}
                    </div>
                  </div>
                  <Layers className="w-4 h-4 text-[#2563EB] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => setChemicalWrapMode('wrapped')}
                  className={`p-2.5 text-left rounded-lg border transition-colors cursor-pointer flex items-center justify-between ${
                    chemicalWrapMode === 'wrapped'
                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#0F2942]'
                      : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-[#2563EB]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold">
                      {isEn ? 'Multi-Line Wrapped Chain' : 'Quebra Multilinha (10 aa/linha)'}
                    </div>
                    <div className="text-[10.5px] text-[#475569]">
                      {isEn
                        ? 'Folds long sequences into rows'
                        : 'Dobra sequências longas em linhas'}
                    </div>
                  </div>
                  <Layers className="w-4 h-4 text-[#1E3A5F] shrink-0" />
                </button>
              </div>
            </div>
          </div>

          {/* Format Export Buttons (TIFF, PNG, JPEG, SVG) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#0F2942]">
                {isEn
                  ? `03. Download Composite Image Report (${targetW} × ${targetH} px · ${dpi} DPI)`
                  : `03. Baixar Relatório em Imagem (${targetW} × ${targetH} px · ${dpi} DPI)`}
              </span>
              <span className="text-[11px] font-mono text-[#475569]">
                {isEn
                  ? 'Formats for PowerPoint, LaTeX, Word & Nature/ACS/Elsevier submissions'
                  : 'Formatos para PowerPoint, LaTeX, Word e submissão em periódicos'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {/* TIFF (.tif) */}
              <button
                type="button"
                data-testid="btn-download-image-report-tif"
                disabled={activeExportFormat !== null}
                onClick={() => handleDownload('tif')}
                className="flex flex-col items-start justify-between p-3.5 rounded-xl bg-[#0F2942] hover:bg-[#1E3A5F] text-white transition-colors shadow-xs cursor-pointer text-left"
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#93C5FD]">
                    <FileImage className="w-4 h-4" />
                    TIFF (.tif)
                  </span>
                  <Download className="w-4 h-4 text-[#93C5FD]" />
                </div>
                <div className="text-xs font-bold">
                  {activeExportFormat === 'tif'
                    ? isEn
                      ? 'Encoding TIFF...'
                      : 'Codificando TIFF...'
                    : isEn
                    ? `Download TIFF (${dpi} DPI)`
                    : `Baixar TIFF (${dpi} DPI)`}
                </div>
                <div className="text-[10.5px] text-slate-300 mt-0.5">
                  {isEn
                    ? 'Uncompressed 24-bit RGB Baseline TIFF 6.0 for journals'
                    : 'TIFF 6.0 RGB 24-bit sem perda para artigos científicos'}
                </div>
              </button>

              {/* PNG (.png) */}
              <button
                type="button"
                data-testid="btn-download-image-report-png"
                disabled={activeExportFormat !== null}
                onClick={() => handleDownload('png')}
                className="flex flex-col items-start justify-between p-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors shadow-xs cursor-pointer text-left"
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-blue-100">
                    <FileImage className="w-4 h-4" />
                    PNG (.png)
                  </span>
                  <Download className="w-4 h-4 text-blue-100" />
                </div>
                <div className="text-xs font-bold">
                  {activeExportFormat === 'png'
                    ? isEn
                      ? 'Rendering PNG...'
                      : 'Renderizando PNG...'
                    : isEn
                    ? `Download PNG (${dpi} DPI)`
                    : `Baixar PNG (${dpi} DPI)`}
                </div>
                <div className="text-[10.5px] text-blue-100 mt-0.5">
                  {isEn
                    ? 'Lossless crisp raster for slides, Word & academic texts'
                    : 'Qualidade máxima sem perda para slides e textos acadêmicos'}
                </div>
              </button>

              {/* JPEG (.jpg) */}
              <button
                type="button"
                data-testid="btn-download-image-report-jpg"
                disabled={activeExportFormat !== null}
                onClick={() => handleDownload('jpg')}
                className="flex flex-col items-start justify-between p-3.5 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#0F2942] border border-[#CBD5E1] hover:border-[#2563EB] transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#2563EB]">
                    <FileImage className="w-4 h-4" />
                    JPEG (.jpg)
                  </span>
                  <Download className="w-4 h-4 text-[#2563EB]" />
                </div>
                <div className="text-xs font-bold">
                  {activeExportFormat === 'jpg'
                    ? isEn
                      ? 'Rendering JPEG...'
                      : 'Renderizando JPEG...'
                    : isEn
                    ? `Download JPEG (${dpi} DPI)`
                    : `Baixar JPEG (${dpi} DPI)`}
                </div>
                <div className="text-[10.5px] text-[#475569] mt-0.5">
                  {isEn
                    ? 'Compact high-fidelity figure for fast embedding'
                    : 'Arquivo leve de alta fidelidade para inserção rápida'}
                </div>
              </button>

              {/* SVG (.svg) */}
              <button
                type="button"
                data-testid="btn-download-image-report-svg"
                disabled={activeExportFormat !== null}
                onClick={() => handleDownload('svg')}
                className="flex flex-col items-start justify-between p-3.5 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#0F2942] border border-[#CBD5E1] hover:border-[#2563EB] transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#1E3A5F]">
                    <FileCode className="w-4 h-4" />
                    SVG (.svg)
                  </span>
                  <Download className="w-4 h-4 text-[#1E3A5F]" />
                </div>
                <div className="text-xs font-bold">
                  {activeExportFormat === 'svg'
                    ? isEn
                      ? 'Generating SVG...'
                      : 'Gerando SVG...'
                    : isEn
                    ? 'Download SVG Container'
                    : 'Baixar Container SVG'}
                </div>
                <div className="text-[10.5px] text-[#475569] mt-0.5">
                  {isEn
                    ? 'Scalable SVG figure wrapper for vector layout tools'
                    : 'Figura encapsulada em SVG para editores científicos'}
                </div>
              </button>
            </div>
          </div>

          {statusMessage && (
            <div
              role="status"
              data-testid="image-report-status"
              className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 bg-[#F8FAFC] border-t border-[#CBD5E1] shrink-0">
          <span className="text-[11px] font-mono text-[#475569]">
            {isEn
              ? 'Includes: Visual Schematic · Chromatic Scale · pI / Charge / GRAVY / ε280 · Titration & Histogram · Linear 2D Chemical Structure'
              : 'Inclui: Esquema Visual · Escala Cromática · pI / Carga / GRAVY / ε280 · Titulação & Histograma · Estrutura Química Linear 2D'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-[#0F2942] hover:text-[#2563EB] cursor-pointer"
          >
            {isEn ? 'Close' : 'Fechar'}
          </button>
        </div>
      </div>
    </div>
  );
};
