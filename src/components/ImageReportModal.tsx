import React, { useState, useEffect } from 'react';
import {
  FileImage,
  Download,
  CheckCircle2,
  X,
  Sparkles,
  FileCode,
  LayoutGrid,
  Type,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Language,
  ParsedResidue,
  PeptideBiophysicalProperties,
} from '../utils/peptideLogic';
import { IllustrationCustomizations, FigureFontFamily } from './PeptideCanvas';
import {
  ImageReportDpi,
  ImageReportFormat,
  ImageReportAspect,
  ImageReportArrangement,
  ImageReportChemMode,
  CompositeImageReportConfig,
  DEFAULT_IMAGE_REPORT_CONFIG,
  getImageReportBaseDimensions,
  getImageReportScaleForDpi,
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
  const [config, setConfig] = useState<CompositeImageReportConfig>({
    ...DEFAULT_IMAGE_REPORT_CONFIG,
    fontFamily: customizations.figureFontFamily ?? 'inter',
  });
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [isRenderingPreview, setIsRenderingPreview] = useState<boolean>(false);
  const [activeExportFormat, setActiveExportFormat] = useState<ImageReportFormat | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const updateCfg = <K extends keyof CompositeImageReportConfig>(
    key: K,
    value: CompositeImageReportConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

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
      dpi: 150,
      config,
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
  }, [isOpen, language, residues, biophysics, customizations, schematicSvgRef, config]);

  if (!isOpen) return null;

  const baseDims = getImageReportBaseDimensions(config.aspect);
  const scaleForDpi = getImageReportScaleForDpi(dpi);
  const targetW = Math.round(baseDims.width * scaleForDpi);
  const targetH = Math.round(baseDims.height * scaleForDpi);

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
        dpi,
        format,
        config,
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
      <div className="w-full max-w-6xl bg-white border border-[#CBD5E1] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#CBD5E1] bg-[#F8FAFC] shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#2563EB] text-white">
                <FileImage className="w-3.5 h-3.5" />
              </span>
              <h2 id="image-report-modal-title" className="text-base font-bold text-[#0F2942]">
                {isEn
                  ? 'Scientific Composite Image Studio (Customizable Preview)'
                  : 'Estúdio de Relatório em Imagem Científica (Preview Customizável)'}
              </h2>
            </div>
            <p className="text-xs text-[#475569] mt-0.5">
              {isEn
                ? 'Choose orientation (Landscape, Square, Portrait), arrange panels, toggle sections without redundancy, and tune typography for publication clarity.'
                : 'Escolha o formato (Paisagem, Quadrado ou Retrato), organize a disposição dos painéis, oculte seções sem redundância e ajuste a tipografia para máxima legibilidade.'}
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

        {/* Body: 2-Column Interactive Studio (Left Controls + Right Live Preview) */}
        <div className="p-5 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* LEFT: Customization Controls */}
          <div className="lg:col-span-5 space-y-3.5">
            {/* Quick 1-Click Publication Presets */}
            <div className="p-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/60 space-y-2">
              <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#1E3A5F]">
                {isEn ? 'Quick Publication Presets' : 'Presets Rápidos de Publicação'}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDpi(300);
                    setConfig((prev) => ({
                      ...prev,
                      aspect: 'landscape',
                      arrangement: 'editorial',
                      fontScale: 1.2,
                      showHeader: true,
                      showMetrics: true,
                      showTitration: true,
                      showChemistry: true,
                      showChromaticScale: true,
                      showFooter: true,
                      chemicalWrapMode: 'auto',
                    }));
                  }}
                  className="px-2 py-1.5 rounded-lg bg-white border border-[#93C5FD] hover:bg-[#0F2942] hover:text-white text-[#0F2942] text-[11px] font-bold transition-colors cursor-pointer"
                >
                  {isEn ? 'Journal Article' : 'Artigo Científico'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDpi(300);
                    setConfig((prev) => ({
                      ...prev,
                      aspect: 'square',
                      arrangement: 'stacked',
                      fontScale: 1.25,
                      showHeader: true,
                      showMetrics: true,
                      showTitration: false,
                      showChemistry: false,
                      showChromaticScale: true,
                      showFooter: false,
                    }));
                  }}
                  className="px-2 py-1.5 rounded-lg bg-white border border-[#93C5FD] hover:bg-[#0F2942] hover:text-white text-[#0F2942] text-[11px] font-bold transition-colors cursor-pointer"
                >
                  Graphical Abstract
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDpi(150);
                    setConfig((prev) => ({
                      ...prev,
                      aspect: 'landscape',
                      arrangement: 'editorial',
                      fontScale: 1.35,
                      showHeader: true,
                      showMetrics: true,
                      showTitration: true,
                      showChemistry: false,
                      showChromaticScale: true,
                      showFooter: true,
                    }));
                  }}
                  className="px-2 py-1.5 rounded-lg bg-white border border-[#93C5FD] hover:bg-[#0F2942] hover:text-white text-[#0F2942] text-[11px] font-bold transition-colors cursor-pointer"
                >
                  {isEn ? 'Slide / Talk' : 'Slide / Pôster'}
                </button>
              </div>
            </div>

            {/* 01. Orientation & Layout Arrangement */}
            <div className="p-3.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] space-y-3">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#1E3A5F]">
                <LayoutGrid className="w-3.5 h-3.5 text-[#2563EB]" />
                {isEn ? '01. Orientation & Panel Layout' : '01. Formato & Disposição dos Itens'}
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-[#0F2942] mb-1.5">
                  {isEn ? 'Aspect Ratio / Format' : 'Proporção da Figura'}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'landscape' as ImageReportAspect, label: isEn ? 'Landscape' : 'Paisagem', sub: '16:10' },
                      { id: 'square' as ImageReportAspect, label: isEn ? 'Square' : 'Quadrado', sub: '1:1' },
                      { id: 'portrait' as ImageReportAspect, label: isEn ? 'Portrait' : 'Retrato', sub: '3:4' },
                    ]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateCfg('aspect', opt.id)}
                      className={`px-2.5 py-2 rounded-lg border text-center transition-colors cursor-pointer ${
                        config.aspect === opt.id
                          ? 'bg-[#EFF6FF] border-[#2563EB] text-[#0F2942] font-bold'
                          : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-[#2563EB]'
                      }`}
                    >
                      <div className="text-xs leading-tight">{opt.label}</div>
                      <div className="text-[10px] font-mono text-[#2563EB] mt-0.5">{opt.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-[#0F2942] mb-1.5">
                  {isEn ? 'Panel Disposition' : 'Disposição dos Painéis'}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'editorial' as ImageReportArrangement, label: isEn ? 'Side by Side' : 'Lado a Lado' },
                      { id: 'stacked' as ImageReportArrangement, label: isEn ? 'Full-Width Top' : 'Empilhado' },
                      { id: 'inverted' as ImageReportArrangement, label: isEn ? 'Inverted' : 'Invertido' },
                    ]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateCfg('arrangement', opt.id)}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                        config.arrangement === opt.id
                          ? 'bg-[#0F2942] border-[#0F2942] text-white'
                          : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-[#2563EB]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 02. Modular Sections Toggle */}
            <div className="p-3.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] space-y-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#1E3A5F]">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB]" />
                {isEn ? '02. Included Sections (Zero Redundancy)' : '02. Seções Exibidas (Sem Redundância)'}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {(
                  [
                    { key: 'showHeader' as const, label: isEn ? 'Title & Summary' : 'Título & Resumo' },
                    { key: 'showMetrics' as const, label: isEn ? 'Biophysical KPIs' : 'Métricas Biofísicas' },
                    { key: 'showTitration' as const, label: isEn ? 'Titration & Charges' : 'Curva de Titulação' },
                    { key: 'showChemistry' as const, label: isEn ? '2D Linear Chemistry' : 'Estrutura Química 2D' },
                    { key: 'showChromaticScale' as const, label: isEn ? 'Chromatic Scale' : 'Escala Cromática' },
                    { key: 'showFooter' as const, label: isEn ? 'Credits & DOI' : 'Créditos & DOI' },
                  ]
                ).map((item) => (
                  <label
                    key={item.key}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border cursor-pointer transition-colors ${
                      config[item.key]
                        ? 'bg-white border-[#93C5FD] text-[#0F2942] font-semibold'
                        : 'bg-slate-100/70 border-[#E2E8F0] text-[#64748B]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={config[item.key]}
                      onChange={(e) => updateCfg(item.key, e.target.checked)}
                      className="rounded border-[#94A3B8] text-[#2563EB] focus:ring-[#2563EB]"
                    />
                    <span className="truncate">{item.label}</span>
                  </label>
                ))}
              </div>

              {config.showChemistry && (
                <div className="pt-1">
                  <span className="block text-[11px] font-semibold text-[#0F2942] mb-1">
                    {isEn ? '2D Chemical Structure Wrap' : 'Formato da Estrutura Química 2D'}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'auto' as ImageReportChemMode, label: isEn ? 'Smart Auto' : 'Auto Inteligente' },
                        { id: 'continuous' as ImageReportChemMode, label: isEn ? '1-Line' : '1 Linha' },
                        { id: 'wrapped' as ImageReportChemMode, label: isEn ? 'Multi-Line' : 'Multilinha' },
                      ]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateCfg('chemicalWrapMode', opt.id)}
                        className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                          config.chemicalWrapMode === opt.id
                            ? 'bg-[#EFF6FF] border-[#2563EB] text-[#0F2942]'
                            : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-[#2563EB]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 03. Typography & Legibility */}
            <div className="p-3.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] space-y-3">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#1E3A5F]">
                <Type className="w-3.5 h-3.5 text-[#2563EB]" />
                {isEn ? '03. Typography & Text Scale' : '03. Tipografia & Legibilidade'}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#0F2942] mb-1">
                  {isEn ? 'Font Style' : 'Estilo da Fonte'}
                </label>
                <select
                  value={config.fontFamily}
                  onChange={(e) => updateCfg('fontFamily', e.target.value as FigureFontFamily)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg text-[#0F2942] font-medium"
                >
                  <option value="inter">{isEn ? 'Inter (Modern Editorial Sans)' : 'Inter (Sans Editorial Moderna)'}</option>
                  <option value="arial">{isEn ? 'Arial / Helvetica (Nature / ACS)' : 'Arial / Helvetica (Nature / ACS)'}</option>
                  <option value="serif">{isEn ? 'Georgia / Times (Classic Serif)' : 'Georgia / Times (Serifada Clássica)'}</option>
                  <option value="mono">{isEn ? 'JetBrains Mono (Technical Mono)' : 'JetBrains Mono (Técnica Monoespaçada)'}</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#0F2942] mb-1">
                  <span>{isEn ? 'Global Text Size' : 'Tamanho Geral das Letras'}</span>
                  <span className="font-mono font-bold text-[#2563EB]">
                    {Math.round(config.fontScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.85}
                  max={1.8}
                  step={0.05}
                  value={config.fontScale}
                  onChange={(e) => updateCfg('fontScale', Number(e.target.value))}
                  className="v5-range"
                />
              </div>
            </div>
          </div>

          {/* RIGHT: Live Preview + DPI & Download Buttons */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Live Preview */}
            <div className="border border-[#CBD5E1] rounded-xl bg-[#F8FAFC] p-3 shadow-inner flex-1 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#1E3A5F] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                  {isEn ? 'Live Publication Preview' : 'Pré-Visualização ao Vivo'}
                </span>
                <span className="text-[11px] font-mono text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 rounded font-semibold">
                  {targetW} × {targetH} px · {dpi} DPI
                </span>
              </div>

              <div className="relative flex-1 bg-white border border-[#CBD5E1] rounded-lg overflow-hidden flex items-center justify-center min-h-[300px] max-h-[460px] p-2">
                {isRenderingPreview && (
                  <div className="absolute inset-0 bg-white/75 flex items-center justify-center z-10 text-xs font-mono font-semibold text-[#1E3A5F]">
                    {isEn ? 'Updating preview...' : 'Atualizando prévia...'}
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
                    className="max-w-full max-h-[440px] object-contain"
                  />
                ) : (
                  <div className="py-12 text-xs font-mono text-slate-400">
                    {isEn ? 'Preparing scientific illustration...' : 'Preparando ilustração científica...'}
                  </div>
                )}
              </div>
            </div>

            {/* DPI Selector + Export Format Buttons */}
            <div className="p-3.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { dpiVal: 150 as const, title: '150 DPI (HD)', sub: isEn ? 'Slides' : 'Slides' },
                    { dpiVal: 300 as const, title: '300 DPI (Ultra-HD)', sub: isEn ? 'Articles' : 'Artigos' },
                    { dpiVal: 600 as const, title: '600 DPI (Master)', sub: isEn ? 'Print / Posters' : 'Impressão' },
                  ]
                ).map((item) => (
                  <button
                    key={item.dpiVal}
                    type="button"
                    onClick={() => setDpi(item.dpiVal)}
                    className={`px-3 py-2 text-left rounded-lg border transition-colors cursor-pointer ${
                      dpi === item.dpiVal
                        ? 'bg-[#EFF6FF] border-[#2563EB] text-[#0F2942]'
                        : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-[#2563EB]'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.title}</div>
                    <div className="text-[10px] font-mono text-[#2563EB]">{item.sub}</div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { fmt: 'png' as const, label: 'PNG Ultra-HD', primary: true },
                    { fmt: 'tif' as const, label: 'TIFF 6.0 (.tif)', primary: false },
                    { fmt: 'jpg' as const, label: 'JPEG (.jpg)', primary: false },
                    { fmt: 'svg' as const, label: 'SVG (.svg)', primary: false },
                  ]
                ).map((btn) => (
                  <button
                    key={btn.fmt}
                    type="button"
                    disabled={activeExportFormat !== null}
                    onClick={() => handleDownload(btn.fmt)}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                      btn.primary
                        ? 'bg-[#0F2942] hover:bg-[#1E3A5F] text-white'
                        : 'bg-white hover:bg-[#EFF6FF] text-[#0F2942] border border-[#93C5FD]'
                    }`}
                  >
                    {btn.fmt === 'svg' ? <FileCode className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                    {activeExportFormat === btn.fmt ? '...' : btn.label}
                  </button>
                ))}
              </div>

              {statusMessage && (
                <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-[#DCFCE7] border border-[#86EFAC] text-[#166534] text-xs font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{statusMessage}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#CBD5E1] bg-[#F8FAFC] flex items-center justify-between shrink-0">
          <span className="text-[11px] font-mono text-[#64748B]">
            {targetW} × {targetH} px · {dpi} DPI · {config.aspect.toUpperCase()} · {config.arrangement.toUpperCase()}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-bold text-[#0F2942] bg-white border border-[#CBD5E1] hover:border-[#2563EB] rounded-lg cursor-pointer"
          >
            {isEn ? 'Done' : 'Concluir'}
          </button>
        </div>
      </div>
    </div>
  );
};
