import React, { useState, useRef, useMemo } from 'react';
import {
  Language,
  APP_CREATOR_INFO,
  BIOLOGICAL_PEPTIDE_PRESETS,
  BiologicalPeptidePreset,
  parsePeptideSequence,
  calculateBiophysicalProperties,
  LayoutMode,
  ColorSchemeId,
  NodeShape,
  NTerminalMod,
  CTerminalMod,
} from './utils/peptideLogic';
import { PeptideCanvas, IllustrationCustomizations, RenderStyleMode, FigureFontFamily } from './components/PeptideCanvas';
import { ChemicalStructureCanvas } from './components/ChemicalStructureCanvas';
import { BiophysicalInspector } from './components/BiophysicalInspector';
import { ExportModal } from './components/ExportModal';
import { ImageReportModal } from './components/ImageReportModal';
import { generateAndDownloadPdfReport } from './utils/pdfReportGenerator';
import { Download, ArrowLeftRight, Globe, FileText, FileImage, Check } from 'lucide-react';

export default function App() {
  const defaultPreset = BIOLOGICAL_PEPTIDE_PRESETS[0]; // Glucagon P01275
  const [language, setLanguage] = useState<Language>('pt');
  const isEn = language === 'en';

  const [sequenceInput, setSequenceInput] = useState<string>(defaultPreset.sequence);
  const [activePresetId, setActivePresetId] = useState<string>(defaultPreset.id);

  const [customizations, setCustomizations] = useState<IllustrationCustomizations>({
    labelFormat: '3-letter',
    layoutMode: 'serpentine',
    colorScheme: 'thermal_pka',
    renderStyle: 'biorender_3d',
    nodeShape: 'circle',
    nodeRadius: 24,
    residueFontSize: 15,
    terminalFontSize: 12,
    titleFontSize: 22,
    legendFontSize: 12,
    figureFontFamily: 'inter',
    nodeSpacing: 72,
    columnsPerRow: 10,
    bondThickness: 2.5,
    showResidueNumbers: true,
    showChargeBadges: true,
    showDisulfideBridges: true,
    showTerminalCaps: true,
    showLegendInCanvas: true,
    canvasTheme: 'light',
    pH: 7.4,
    nTerm: defaultPreset.nTerm,
    cTerm: defaultPreset.cTerm,
    titleText: defaultPreset.name,
  });

  const [selectedResidueIndex, setSelectedResidueIndex] = useState<number | null>(1);
  const [highlightedAminoAcidCode, setHighlightedAminoAcidCode] = useState<string | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [isImageReportModalOpen, setIsImageReportModalOpen] = useState<boolean>(false);
  const [exportSource, setExportSource] = useState<'schematic' | 'chemical'>('schematic');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);
  const [activeNav, setActiveNav] = useState<
    'ilustrador' | 'quimica' | 'escala' | 'biofisica' | 'referencias'
  >('ilustrador');

  const svgRef = useRef<SVGSVGElement | null>(null);
  const chemSvgRef = useRef<SVGSVGElement | null>(null);
  const viewportRef = useRef<HTMLElement | null>(null);

  const parsed = useMemo(() => parsePeptideSequence(sequenceInput), [sequenceInput]);
  const biophysics = useMemo(
    () =>
      calculateBiophysicalProperties(
        parsed.residues,
        customizations.pH,
        customizations.nTerm,
        customizations.cTerm
      ),
    [parsed.residues, customizations.pH, customizations.nTerm, customizations.cTerm]
  );

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    setCustomizations((prev) => {
      const matchedPreset = BIOLOGICAL_PEPTIDE_PRESETS.find(
        (p) => p.name === prev.titleText || p.nameEn === prev.titleText
      );
      if (matchedPreset) {
        return {
          ...prev,
          titleText: nextLang === 'en' ? matchedPreset.nameEn : matchedPreset.name,
        };
      }
      return prev;
    });
  };

  const handleSelectPreset = (preset: BiologicalPeptidePreset) => {
    setActivePresetId(preset.id);
    setSequenceInput(preset.sequence);
    setSelectedResidueIndex(1);
    setHighlightedAminoAcidCode(null);
    setCustomizations((prev) => ({
      ...prev,
      nTerm: preset.nTerm,
      cTerm: preset.cTerm,
      titleText: language === 'en' ? preset.nameEn : preset.name,
    }));
  };

  const handleConvertInputTextFormat = () => {
    if (parsed.residues.length === 0) return;
    if (sequenceInput.includes('-')) {
      setSequenceInput(parsed.cleanSequence1);
    } else {
      setSequenceInput(parsed.cleanSequence3);
    }
  };

  const handleAppendAminoAcid = (code1: string) => {
    if (sequenceInput.includes('-')) {
      const next = parsePeptideSequence(parsed.cleanSequence1 + code1);
      setSequenceInput(next.cleanSequence3);
      setSelectedResidueIndex(next.residues.length);
    } else {
      const updated = parsed.cleanSequence1 + code1;
      setSequenceInput(updated);
      setSelectedResidueIndex(updated.length);
    }
    setActivePresetId('custom');
  };

  const updateCustom = <K extends keyof IllustrationCustomizations>(
    key: K,
    value: IllustrationCustomizations[K]
  ) => {
    setCustomizations((prev) => ({ ...prev, [key]: value }));
  };

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId:
      | 'ilustrador-canvas'
      | 'ilustrador-quimico-linear'
      | 'escala-cromatica'
      | 'propriedades-biofisicas'
      | 'referencias-cientificas',
    navKey: 'ilustrador' | 'quimica' | 'escala' | 'biofisica' | 'referencias'
  ) => {
    e.preventDefault();
    setActiveNav(navKey);

    const container = viewportRef.current;
    const targetEl = document.getElementById(targetId);

    if (targetId === 'ilustrador-canvas') {
      if (container) {
        container.scrollTo({ top: 0, behavior: 'smooth' });
      }
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleViewportScroll = () => {
    const container = viewportRef.current;
    if (!container) return;
    const quimicaEl = document.getElementById('ilustrador-quimico-linear');
    const escalaEl = document.getElementById('escala-cromatica');
    const bioEl = document.getElementById('propriedades-biofisicas');
    const refEl = document.getElementById('referencias-cientificas');
    const containerRect = container.getBoundingClientRect();

    const isAtBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight <= 48;

    if (refEl) {
      const refRect = refEl.getBoundingClientRect();
      if (isAtBottom || refRect.top - containerRect.top <= 360) {
        setActiveNav('referencias');
        return;
      }
    }
    if (bioEl) {
      const bioRect = bioEl.getBoundingClientRect();
      if (bioRect.top - containerRect.top <= 220) {
        setActiveNav('biofisica');
        return;
      }
    }
    if (escalaEl) {
      const escalaRect = escalaEl.getBoundingClientRect();
      if (escalaRect.top - containerRect.top <= 220) {
        setActiveNav('escala');
        return;
      }
    }
    if (quimicaEl) {
      const quimicaRect = quimicaEl.getBoundingClientRect();
      if (quimicaRect.top - containerRect.top <= 220) {
        setActiveNav('quimica');
        return;
      }
    }
    setActiveNav('ilustrador');
  };

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#F8FAFC] text-[#0F2942] lg:overflow-hidden">
      {/* Top Navigation Header with Navy & Medium Blue Theme */}
      <header className="px-3 sm:px-4 py-2 border-b border-[#CBD5E1] flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5 bg-white shadow-2xs z-50 shrink-0">
        <div className="flex items-center gap-2.5 xl:gap-4 min-w-0 flex-wrap">
          <a
            href="#ilustrador-canvas"
            onClick={(e) => handleNavClick(e, 'ilustrador-canvas', 'ilustrador')}
            className="flex items-center gap-1.5 font-syne text-[13.5px] xl:text-base font-extrabold tracking-[-0.04em] uppercase text-[#0F2942] whitespace-nowrap shrink-0"
          >
            <span className="w-2 h-4.5 rounded-xs bg-[#2563EB]" aria-hidden="true" />
            <span>
              PeptiDraw <span className="text-[#2563EB]">Studio</span>
            </span>
          </a>

          <nav className="flex items-center gap-2 xl:gap-3.5 flex-wrap">
            <a
              href="#ilustrador-canvas"
              onClick={(e) => handleNavClick(e, 'ilustrador-canvas', 'ilustrador')}
              className={`text-[10px] xl:text-[11px] font-semibold uppercase tracking-[0.03em] xl:tracking-[0.06em] transition-colors whitespace-nowrap pb-0.5 border-b-2 ${
                activeNav === 'ilustrador'
                  ? 'text-[#0F2942] border-[#2563EB]'
                  : 'text-[#475569] border-transparent hover:text-[#2563EB]'
              }`}
            >
              {isEn ? 'Illustrator' : 'Ilustrador'}
            </a>
            <a
              href="#ilustrador-quimico-linear"
              onClick={(e) => handleNavClick(e, 'ilustrador-quimico-linear', 'quimica')}
              className={`text-[10px] xl:text-[11px] font-semibold uppercase tracking-[0.03em] xl:tracking-[0.06em] transition-colors whitespace-nowrap pb-0.5 border-b-2 ${
                activeNav === 'quimica'
                  ? 'text-[#0F2942] border-[#2563EB]'
                  : 'text-[#475569] border-transparent hover:text-[#2563EB]'
              }`}
            >
              {isEn ? 'Linear Chemistry' : 'Química Linear'}
            </a>
            <a
              href="#escala-cromatica"
              onClick={(e) => handleNavClick(e, 'escala-cromatica', 'escala')}
              className={`text-[10px] xl:text-[11px] font-semibold uppercase tracking-[0.03em] xl:tracking-[0.06em] transition-colors whitespace-nowrap pb-0.5 border-b-2 ${
                activeNav === 'escala'
                  ? 'text-[#0F2942] border-[#2563EB]'
                  : 'text-[#475569] border-transparent hover:text-[#2563EB]'
              }`}
            >
              {isEn ? 'Scale' : 'Escala'}
            </a>
            <a
              href="#propriedades-biofisicas"
              onClick={(e) => handleNavClick(e, 'propriedades-biofisicas', 'biofisica')}
              className={`text-[10px] xl:text-[11px] font-semibold uppercase tracking-[0.03em] xl:tracking-[0.06em] transition-colors whitespace-nowrap pb-0.5 border-b-2 ${
                activeNav === 'biofisica'
                  ? 'text-[#0F2942] border-[#2563EB]'
                  : 'text-[#475569] border-transparent hover:text-[#2563EB]'
              }`}
            >
              {isEn ? 'Properties' : 'Propriedades'}
            </a>
            <a
              href="#referencias-cientificas"
              onClick={(e) => handleNavClick(e, 'referencias-cientificas', 'referencias')}
              className={`text-[10px] xl:text-[11px] font-semibold uppercase tracking-[0.03em] xl:tracking-[0.06em] transition-colors whitespace-nowrap pb-0.5 border-b-2 ${
                activeNav === 'referencias'
                  ? 'text-[#0F2942] border-[#2563EB]'
                  : 'text-[#475569] border-transparent hover:text-[#2563EB]'
              }`}
            >
              {isEn ? 'References' : 'Referências'}
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap shrink-0 ml-auto">
          {/* Language Switcher (PT | EN) */}
          <div
            role="group"
            aria-label={isEn ? 'Interface language' : 'Idioma da interface'}
            className="inline-flex items-center bg-[#F8FAFC] border border-[#CBD5E1] rounded-md p-0.5 font-mono text-[10px] font-bold"
          >
            <Globe className="w-3 h-3 text-[#2563EB] ml-1 mr-0.5 shrink-0" aria-hidden="true" />
            <button
              type="button"
              onClick={() => handleLanguageChange('pt')}
              aria-pressed={language === 'pt'}
              className={`px-1.5 py-0.5 rounded-[3px] transition-colors cursor-pointer ${
                language === 'pt'
                  ? 'bg-[#1E3A5F] text-white shadow-2xs'
                  : 'text-[#475569] hover:text-[#0F2942]'
              }`}
              title="Português (PT-BR)"
            >
              PT
            </button>
            <button
              type="button"
              onClick={() => handleLanguageChange('en')}
              aria-pressed={language === 'en'}
              className={`px-1.5 py-0.5 rounded-[3px] transition-colors cursor-pointer ${
                language === 'en'
                  ? 'bg-[#1E3A5F] text-white shadow-2xs'
                  : 'text-[#475569] hover:text-[#0F2942]'
              }`}
              title="English (EN)"
            >
              EN
            </button>
          </div>

          {pdfFeedback && (
            <span
              data-testid="header-pdf-status"
              className="hidden 2xl:inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono font-semibold text-[#1E3A5F] bg-[#EFF6FF] border border-[#BFDBFE] rounded-md"
            >
              <Check className="w-3 h-3 text-[#2563EB]" />
              {pdfFeedback}
            </span>
          )}

          <button
            type="button"
            data-testid="btn-header-pdf-report"
            disabled={isGeneratingPdf}
            onClick={async () => {
              setIsGeneratingPdf(true);
              try {
                const res = await generateAndDownloadPdfReport({
                  language,
                  residues: parsed.residues,
                  biophysics,
                  customizations,
                  schematicSvgEl: svgRef.current,
                  chemicalSvgEl: chemSvgRef.current,
                });
                const msg = isEn
                  ? `PDF Report saved (${res.pageCount} pages)`
                  : `Relatório PDF salvo (${res.pageCount} pág.)`;
                setPdfFeedback(msg);
                window.setTimeout(() => {
                  setPdfFeedback((prev) => (prev === msg ? null : prev));
                }, 4000);
              } finally {
                setIsGeneratingPdf(false);
              }
            }}
            title={
              isEn
                ? 'Export complete multi-page scientific PDF report (Figures, Properties, Present Amino Acids Chromatic Map, Bibliography & Creator Credits)'
                : 'Exportar relatório científico completo em PDF (Figuras, Propriedades, Mapa Cromático dos Aminoácidos Presentes, Bibliografia e Créditos da Criadora)'
            }
            className="inline-flex items-center gap-1 px-2 xl:px-2.5 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-md text-[10px] xl:text-[11px] font-bold uppercase tracking-[0.02em] shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileText className="w-3 h-3 xl:w-3.5 xl:h-3.5 shrink-0" />
            {isGeneratingPdf
              ? isEn
                ? 'Generating PDF...'
                : 'Gerando PDF...'
              : isEn
              ? 'PDF Report'
              : 'Relatório PDF'}
          </button>

          <button
            type="button"
            data-testid="btn-header-image-report"
            onClick={() => setIsImageReportModalOpen(true)}
            title={
              isEn
                ? 'Generate high-resolution composite scientific image report (TIFF, PNG, JPEG, SVG) for slides, journal articles, and academic texts'
                : 'Gerar relatório em imagem científica composta em alta resolução (TIFF, PNG, JPEG, SVG) para apresentações de slides, artigos científicos e textos acadêmicos'
            }
            className="inline-flex items-center gap-1 px-2 xl:px-2.5 py-1.5 bg-[#0F2942] hover:bg-[#2563EB] text-white rounded-md text-[10px] xl:text-[11px] font-bold uppercase tracking-[0.02em] shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileImage className="w-3 h-3 xl:w-3.5 xl:h-3.5 text-[#93C5FD] shrink-0" />
            {isEn ? 'Image Report' : 'Relatório Imagem'}
          </button>

          <button
            type="button"
            data-testid="btn-header-vector-export"
            onClick={() => {
              setExportSource('schematic');
              setIsExportModalOpen(true);
            }}
            className="inline-flex items-center gap-1 px-2 xl:px-2.5 py-1.5 bg-[#1E3A5F] hover:bg-[#2563EB] text-white rounded-md text-[10px] xl:text-[11px] font-bold uppercase tracking-[0.02em] shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3 h-3 xl:w-3.5 xl:h-3.5 shrink-0" />
            {isEn ? 'Vector Export' : 'Exportar Vetorial'}
          </button>
        </div>
      </header>

      {/* Split Grid Workbench (420px Left Controls + 1fr Right Viewport) */}
      <main
        id="bancada-ilustracao"
        className="flex-1 grid grid-cols-1 lg:grid-cols-[420px_1fr] lg:overflow-hidden min-h-0"
      >
        {/* Left Controls Sidebar (.controls) */}
        <aside className="border-b lg:border-b-0 lg:border-r border-[#CBD5E1] p-6 lg:overflow-y-auto bg-[#F8FAFC] flex flex-col gap-7">
          {/* 01. Dados de Entrada / Input Data */}
          <div>
            <span className="section-title-mono">
              {isEn ? '01. Input Data' : '01. Dados de Entrada'}
            </span>

            {/* Reference Peptide Presets */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F2942] mb-1.5">
                <span>{isEn ? 'Reference Peptide' : 'Peptídeo de Referência'}</span>
                <span className="font-mono text-[11px] text-[#2563EB]">
                  {isEn ? 'Library' : 'Biblioteca'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {BIOLOGICAL_PEPTIDE_PRESETS.map((preset) => {
                  const displayPresetLabel = (isEn ? preset.nameEn : preset.name).split(' (')[0];
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`px-2.5 py-1 text-[11px] font-mono font-medium rounded-md border transition-colors ${
                        activePresetId === preset.id
                          ? 'bg-[#1E3A5F] text-white border-[#1E3A5F] shadow-2xs'
                          : 'bg-white text-[#1E3A5F] border-[#CBD5E1] hover:border-[#2563EB] hover:text-[#2563EB]'
                      }`}
                    >
                      {displayPresetLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sequence Textarea */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F2942] mb-1.5">
                <label htmlFor="peptide-sequence-input">
                  {isEn ? 'Amino Acid Sequence' : 'Sequência de Aminoácidos'}
                </label>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleConvertInputTextFormat}
                    className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[#2563EB] hover:underline"
                    title={
                      isEn
                        ? 'Toggle input text between 1-letter and 3-letter format'
                        : 'Alternar texto de entrada entre 1 letra e 3 letras'
                    }
                  >
                    <ArrowLeftRight className="w-3 h-3" />
                    1L ↔ 3L
                  </button>
                  <span className="font-mono tabular-nums text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE] px-1.5 py-0.2 rounded text-[11px]">
                    {parsed.residues.length} aa
                  </span>
                </div>
              </div>
              <textarea
                id="peptide-sequence-input"
                rows={3}
                value={sequenceInput}
                onChange={(e) => {
                  setSequenceInput(e.target.value);
                  setActivePresetId('custom');
                }}
                placeholder={
                  isEn
                    ? 'Enter 1-letter codes (e.g., HSQGTF...) or 3-letter codes (e.g., His-Ser-Gln...)'
                    : 'Digite códigos de 1 letra (ex: HSQGTF...) ou 3 letras (ex: His-Ser-Gln...)'
                }
                className="v5-input leading-relaxed"
              />
              {parsed.ignoredTokens.length > 0 && (
                <p className="mt-1 text-[11px] font-mono text-amber-700">
                  {isEn ? 'Ignored characters:' : 'Caracteres ignorados:'}{' '}
                  {parsed.ignoredTokens.slice(0, 8).join(', ')}
                </p>
              )}
            </div>

            {/* 1-Letter vs 3-Letter Display Mode Toggle */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F2942] mb-1.5">
                <span>{isEn ? 'Visual Code in Schematics' : 'Código Visual nos Esquemas'}</span>
                <span className="font-mono text-[11px] text-[#2563EB]">1L vs. 3L</span>
              </div>
              <div
                role="group"
                aria-label={
                  isEn
                    ? 'Amino acid code display mode'
                    : 'Modo de exibição dos códigos de aminoácidos'
                }
                className="grid grid-cols-3 gap-1.5"
              >
                {(
                  [
                    { id: '1-letter', label: isEn ? '1-Letter (D, K)' : '1 Letra (D, K)' },
                    { id: '3-letter', label: isEn ? '3-Letter (Asp)' : '3 Letras (Asp)' },
                    { id: 'both', label: isEn ? 'Both (Asp/D)' : 'Ambos (Asp/D)' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => updateCustom('labelFormat', mode.id)}
                    className={`px-2 py-2 text-[11px] font-mono font-bold rounded-md border transition-colors whitespace-nowrap ${
                      customizations.labelFormat === mode.id
                        ? 'bg-[#1E3A5F] text-white border-[#1E3A5F] shadow-2xs'
                        : 'bg-white text-[#1E3A5F] border-[#CBD5E1] hover:border-[#2563EB] hover:text-[#2563EB]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Residue Font Size Control */}
            <div className="mb-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F2942] mb-1.5">
                <label htmlFor="residue-font-size-slider">
                  {isEn ? 'Amino Acid Font Size' : 'Tamanho das Letras nos Aminoácidos'}
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCustomizations((prev) => ({
                        ...prev,
                        residueFontSize: Math.max(10, prev.residueFontSize - 1),
                      }))
                    }
                    aria-label={
                      isEn
                        ? 'Decrease amino acid font size'
                        : 'Diminuir tamanho das letras dos aminoácidos'
                    }
                    className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#1E3A5F] bg-white border border-[#CBD5E1] rounded hover:bg-[#1E3A5F] hover:text-white hover:border-[#1E3A5F] transition-colors"
                  >
                    A−
                  </button>
                  <span className="font-mono tabular-nums font-bold text-[#2563EB] min-w-[34px] text-center">
                    {customizations.residueFontSize}px
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCustomizations((prev) => ({
                        ...prev,
                        residueFontSize: Math.min(26, prev.residueFontSize + 1),
                      }))
                    }
                    aria-label={
                      isEn
                        ? 'Increase amino acid font size'
                        : 'Aumentar tamanho das letras dos aminoácidos'
                    }
                    className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#1E3A5F] bg-white border border-[#CBD5E1] rounded hover:bg-[#1E3A5F] hover:text-white hover:border-[#1E3A5F] transition-colors"
                  >
                    A+
                  </button>
                </div>
              </div>
              <input
                id="residue-font-size-slider"
                type="range"
                min={10}
                max={26}
                step={1}
                value={customizations.residueFontSize}
                onChange={(e) => updateCustom('residueFontSize', Number(e.target.value))}
                className="v5-range"
              />
            </div>

            {/* Terminal Groups Font Size Control */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F2942] mb-1.5">
                <label htmlFor="terminal-font-size-slider">
                  {isEn ? 'Terminal Groups Font Size' : 'Tamanho das Letras nos Grupos Terminais'}
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCustomizations((prev) => ({
                        ...prev,
                        terminalFontSize: Math.max(9, prev.terminalFontSize - 1),
                      }))
                    }
                    aria-label={
                      isEn
                        ? 'Decrease terminal groups font size'
                        : 'Diminuir tamanho das letras dos grupos terminais'
                    }
                    className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#1E3A5F] bg-white border border-[#CBD5E1] rounded hover:bg-[#1E3A5F] hover:text-white hover:border-[#1E3A5F] transition-colors"
                  >
                    A−
                  </button>
                  <span className="font-mono tabular-nums font-bold text-[#2563EB] min-w-[34px] text-center">
                    {customizations.terminalFontSize}px
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCustomizations((prev) => ({
                        ...prev,
                        terminalFontSize: Math.min(22, prev.terminalFontSize + 1),
                      }))
                    }
                    aria-label={
                      isEn
                        ? 'Increase terminal groups font size'
                        : 'Aumentar tamanho das letras dos grupos terminais'
                    }
                    className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#1E3A5F] bg-white border border-[#CBD5E1] rounded hover:bg-[#1E3A5F] hover:text-white hover:border-[#1E3A5F] transition-colors"
                  >
                    A+
                  </button>
                </div>
              </div>
              <input
                id="terminal-font-size-slider"
                type="range"
                min={9}
                max={22}
                step={1}
                value={customizations.terminalFontSize}
                onChange={(e) => updateCustom('terminalFontSize', Number(e.target.value))}
                className="v5-range"
              />
            </div>

            {/* Fonte e Tamanho do Título & Legendas */}
            <div className="mb-3">
              <label
                htmlFor="figure-font-family-select"
                className="block text-xs font-semibold text-[#0F2942] mb-1.5"
              >
                {isEn ? 'Title & Legends Font Family' : 'Fonte do Título e Legendas'}
              </label>
              <select
                id="figure-font-family-select"
                value={customizations.figureFontFamily ?? 'inter'}
                onChange={(e) => updateCustom('figureFontFamily', e.target.value as FigureFontFamily)}
                className="v5-input"
              >
                <option value="inter">
                  {isEn ? 'Inter (Modern Editorial Sans)' : 'Inter (Sans Editorial Moderna)'}
                </option>
                <option value="arial">
                  {isEn ? 'Arial / Helvetica (Nature / ACS)' : 'Arial / Helvetica (Nature / ACS)'}
                </option>
                <option value="serif">
                  {isEn ? 'Georgia / Times (Classic Serif)' : 'Georgia / Times (Serifada Clássica)'}
                </option>
                <option value="mono">
                  {isEn ? 'JetBrains Mono (Technical Mono)' : 'JetBrains Mono (Técnica Monoespaçada)'}
                </option>
              </select>
            </div>

            <div className="mb-3">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F2942] mb-1.5">
                <label htmlFor="title-font-size-slider">
                  {isEn ? 'Figure Title Font Size' : 'Tamanho do Título da Figura'}
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setCustomizations((prev) => ({
                        ...prev,
                        titleFontSize: Math.max(16, (prev.titleFontSize ?? 22) - 1),
                      }))
                    }
                    className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#1E3A5F] bg-white border border-[#CBD5E1] rounded hover:bg-[#1E3A5F] hover:text-white transition-colors"
                  >
                    A−
                  </button>
                  <span className="font-mono tabular-nums font-bold text-[#2563EB] min-w-[34px] text-center">
                    {customizations.titleFontSize ?? 22}px
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCustomizations((prev) => ({
                        ...prev,
                        titleFontSize: Math.min(40, (prev.titleFontSize ?? 22) + 1),
                      }))
                    }
                    className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#1E3A5F] bg-white border border-[#CBD5E1] rounded hover:bg-[#1E3A5F] hover:text-white transition-colors"
                  >
                    A+
                  </button>
                </div>
              </div>
              <input
                id="title-font-size-slider"
                type="range"
                min={16}
                max={40}
                step={1}
                value={customizations.titleFontSize ?? 22}
                onChange={(e) => updateCustom('titleFontSize', Number(e.target.value))}
                className="v5-range"
              />
            </div>

            <div className="mb-1">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F2942] mb-1.5">
                <label htmlFor="legend-font-size-slider">
                  {isEn ? 'Legends & Subtitle Font Size' : 'Tamanho das Legendas e Subtítulo'}
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setCustomizations((prev) => ({
                        ...prev,
                        legendFontSize: Math.max(10, (prev.legendFontSize ?? 12) - 1),
                      }))
                    }
                    className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#1E3A5F] bg-white border border-[#CBD5E1] rounded hover:bg-[#1E3A5F] hover:text-white transition-colors"
                  >
                    A−
                  </button>
                  <span className="font-mono tabular-nums font-bold text-[#2563EB] min-w-[34px] text-center">
                    {customizations.legendFontSize ?? 12}px
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCustomizations((prev) => ({
                        ...prev,
                        legendFontSize: Math.min(22, (prev.legendFontSize ?? 12) + 1),
                      }))
                    }
                    className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#1E3A5F] bg-white border border-[#CBD5E1] rounded hover:bg-[#1E3A5F] hover:text-white transition-colors"
                  >
                    A+
                  </button>
                </div>
              </div>
              <input
                id="legend-font-size-slider"
                type="range"
                min={10}
                max={22}
                step={1}
                value={customizations.legendFontSize ?? 12}
                onChange={(e) => updateCustom('legendFontSize', Number(e.target.value))}
                className="v5-range"
              />
            </div>
          </div>

          {/* 02. Topologia & Estilo / Topology & Style */}
          <div>
            <span className="section-title-mono">
              {isEn ? '02. Topology & Style' : '02. Topologia & Estilo'}
            </span>

            <div className="mb-4">
              <label
                htmlFor="layout-mode-select"
                className="block text-xs font-semibold text-[#0F2942] mb-1.5"
              >
                {isEn ? 'Schematic Layout' : 'Layout do Esquema'}
              </label>
              <select
                id="layout-mode-select"
                value={customizations.layoutMode}
                onChange={(e) => updateCustom('layoutMode', e.target.value as LayoutMode)}
                className="v5-input"
              >
                <option value="serpentine">
                  {isEn ? 'Compact Serpentine' : 'Serpentina Compacta'}
                </option>
                <option value="zigzag">
                  {isEn ? 'Linear Zig-Zag Chain' : 'Cadeia Linear em Zig-Zag'}
                </option>
                <option value="ribbon_backbone">
                  {isEn ? 'Sinusoidal Alpha Wave' : 'Onda Alfa Sinusoidal'}
                </option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-[#0F2942] mb-1.5">
                  <label htmlFor="node-radius-slider">
                    {isEn ? 'Residue Size' : 'Tamanho Resíduo'}
                  </label>
                  <span className="font-mono tabular-nums text-[#2563EB]">{customizations.nodeRadius}px</span>
                </div>
                <input
                  id="node-radius-slider"
                  type="range"
                  min={18}
                  max={34}
                  step={1}
                  value={customizations.nodeRadius}
                  onChange={(e) => updateCustom('nodeRadius', Number(e.target.value))}
                  className="v5-range"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-[#0F2942] mb-1.5">
                  <label htmlFor="node-spacing-slider">
                    {isEn ? 'Spacing' : 'Espaçamento'}
                  </label>
                  <span className="font-mono tabular-nums text-[#2563EB]">{customizations.nodeSpacing}px</span>
                </div>
                <input
                  id="node-spacing-slider"
                  type="range"
                  min={54}
                  max={96}
                  step={2}
                  value={customizations.nodeSpacing}
                  onChange={(e) => updateCustom('nodeSpacing', Number(e.target.value))}
                  className="v5-range"
                />
              </div>
            </div>

            <div className="mb-4">
              <label
                htmlFor="render-style-select"
                className="block text-xs font-semibold text-[#0F2942] mb-1.5"
              >
                {isEn ? 'Render Style' : 'Estilo de Renderização'}
              </label>
              <select
                id="render-style-select"
                value={customizations.renderStyle}
                onChange={(e) =>
                  updateCustom('renderStyle', e.target.value as RenderStyleMode)
                }
                className="v5-input"
              >
                <option value="biorender_3d">
                  {isEn
                    ? '3D BioRender Sphere (Specular Glow)'
                    : 'Esfera 3D BioRender (Brilho Especular)'}
                </option>
                <option value="flat_editorial">
                  {isEn
                    ? 'Flat Editorial Vector (Nature / Cell)'
                    : 'Vetor Flat Editorial (Nature / Cell)'}
                </option>
                <option value="halo_ring">
                  {isEn
                    ? 'Luminous Double Ring (High Contrast)'
                    : 'Anel Duplo Luminoso (Alto Contraste)'}
                </option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="node-shape-select"
                  className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                >
                  {isEn ? 'Geometry' : 'Geometria'}
                </label>
                <select
                  id="node-shape-select"
                  value={customizations.nodeShape}
                  onChange={(e) => updateCustom('nodeShape', e.target.value as NodeShape)}
                  className="v5-input"
                >
                  <option value="circle">{isEn ? 'Sphere / Circle' : 'Esfera / Círculo'}</option>
                  <option value="hexagon">
                    {isEn ? 'Chemical Hexagon' : 'Hexágono Químico'}
                  </option>
                  <option value="rounded_rect">
                    {isEn ? 'Rounded Block' : 'Bloco Arredondado'}
                  </option>
                  <option value="capsule">
                    {isEn ? 'Peptide Capsule' : 'Cápsula Peptídica'}
                  </option>
                  <option value="diamond">{isEn ? 'Diamond' : 'Diamante'}</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="canvas-theme-select"
                  className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                >
                  {isEn ? 'Figure Background' : 'Fundo da Figura'}
                </label>
                <select
                  id="canvas-theme-select"
                  value={customizations.canvasTheme}
                  onChange={(e) =>
                    updateCustom(
                      'canvasTheme',
                      e.target.value as 'light' | 'dark' | 'transparent'
                    )
                  }
                  className="v5-input"
                >
                  <option value="light">{isEn ? 'Lab White' : 'Branco Laboratorial'}</option>
                  <option value="dark">{isEn ? 'Dark Obsidian' : 'Obsidiana Escuro'}</option>
                  <option value="transparent">
                    {isEn ? 'Transparent (PNG)' : 'Transparente (PNG)'}
                  </option>
                </select>
              </div>
            </div>
          </div>

          {/* 03. Ambiente Biofísico / Biophysical Environment */}
          <div>
            <span className="section-title-mono">
              {isEn ? '03. Biophysical Environment' : '03. Ambiente Biofísico'}
            </span>

            <div className="mb-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F2942] mb-1.5">
                <label htmlFor="ph-slider">{isEn ? 'Solution pH' : 'pH da Solução'}</label>
                <span className="font-mono tabular-nums font-bold text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE] px-1.5 py-0.2 rounded">
                  pH {customizations.pH.toFixed(1)}
                </span>
              </div>
              <input
                id="ph-slider"
                type="range"
                min={1.0}
                max={13.0}
                step={0.1}
                value={customizations.pH}
                onChange={(e) => updateCustom('pH', Number(e.target.value))}
                className="v5-range"
              />
              <div className="flex justify-between text-[10px] font-mono text-[#475569] mt-0.5">
                <span>{isEn ? 'Acidic (1.0)' : 'Ácido (1.0)'}</span>
                <span>{isEn ? 'Physiological (7.4)' : 'Fisiológico (7.4)'}</span>
                <span>{isEn ? 'Basic (13.0)' : 'Básico (13.0)'}</span>
              </div>
            </div>

            <div className="mb-4">
              <label
                htmlFor="color-scheme-select"
                className="block text-xs font-semibold text-[#0F2942] mb-1.5"
              >
                {isEn
                  ? 'Chromatic Scale (Warm Acidic → Cool Basic)'
                  : 'Escala Cromática (Ácidos Quentes → Básicos Frios)'}
              </label>
              <select
                id="color-scheme-select"
                value={customizations.colorScheme}
                onChange={(e) =>
                  updateCustom('colorScheme', e.target.value as ColorSchemeId)
                }
                className="v5-input"
              >
                <option value="thermal_pka">
                  {isEn
                    ? 'Thermodynamic pKa (Red → Blue)'
                    : 'Termodinâmico pKa (Vermelho → Azul)'}
                </option>
                <option value="infrared_contrast">
                  {isEn ? 'High-Contrast Infrared' : 'Infravermelho de Alto Contraste'}
                </option>
                <option value="editorial_pastel">
                  {isEn ? 'Soft Editorial Publication' : 'Publicação Editorial Suave'}
                </option>
                <option value="ph_dynamic_charge">
                  {isEn ? 'Dynamic Ionization at Current pH' : 'Ionização Dinâmica no pH Atual'}
                </option>
                <option value="hydropathy_warm_cool">
                  {isEn ? 'Kyte-Doolittle Hydropathy' : 'Hidropatia Kyte-Doolittle'}
                </option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label
                  htmlFor="nterm-select"
                  className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                >
                  {isEn ? 'N-Terminal Group' : 'Grupo N-Terminal'}
                </label>
                <select
                  id="nterm-select"
                  value={customizations.nTerm}
                  onChange={(e) => updateCustom('nTerm', e.target.value as NTerminalMod)}
                  className="v5-input"
                >
                  <option value="free">{isEn ? 'Free (H₃N⁺—)' : 'Livre (H₃N⁺—)'}</option>
                  <option value="acetyl">{isEn ? 'Acetylated (Ac—)' : 'Acetilado (Ac—)'}</option>
                  <option value="biotin">{isEn ? 'Biotinylated' : 'Biotinilado'}</option>
                  <option value="fitc">FITC—</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="cterm-select"
                  className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                >
                  {isEn ? 'C-Terminal Group' : 'Grupo C-Terminal'}
                </label>
                <select
                  id="cterm-select"
                  value={customizations.cTerm}
                  onChange={(e) => updateCustom('cTerm', e.target.value as CTerminalMod)}
                  className="v5-input"
                >
                  <option value="free">{isEn ? 'Free (—COO⁻)' : 'Livre (—COO⁻)'}</option>
                  <option value="amide">{isEn ? 'Amidated (—CONH₂)' : 'Amidado (—CONH₂)'}</option>
                  <option value="methyl_ester">
                    {isEn ? 'Methyl Ester (—COOMe)' : 'Éster (—COOMe)'}
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-medium text-[#1E3A5F] mb-4">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={customizations.showResidueNumbers}
                  onChange={(e) => updateCustom('showResidueNumbers', e.target.checked)}
                  className="accent-[#2563EB]"
                />
                <span>{isEn ? 'Number Residues' : 'Numerar Resíduos'}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={customizations.showChargeBadges}
                  onChange={(e) => updateCustom('showChargeBadges', e.target.checked)}
                  className="accent-[#2563EB]"
                />
                <span>{isEn ? 'Charges (+/-)' : 'Cargas (+/-)'}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={customizations.showDisulfideBridges}
                  onChange={(e) => updateCustom('showDisulfideBridges', e.target.checked)}
                  className="accent-[#2563EB]"
                />
                <span>{isEn ? 'S–S Bridges (Cys)' : 'Pontes S–S (Cys)'}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={customizations.showLegendInCanvas}
                  onChange={(e) => updateCustom('showLegendInCanvas', e.target.checked)}
                  className="accent-[#2563EB]"
                />
                <span>{isEn ? 'Legend in Figure' : 'Legenda na Figura'}</span>
              </label>
            </div>

            <div>
              <label
                htmlFor="figure-title-input"
                className="block text-xs font-semibold text-[#0F2942] mb-1.5"
              >
                {isEn ? 'Scientific Figure Title' : 'Título da Figura Científica'}
              </label>
              <input
                id="figure-title-input"
                type="text"
                value={customizations.titleText}
                onChange={(e) => updateCustom('titleText', e.target.value)}
                className="v5-input"
              />
            </div>
          </div>
        </aside>

        {/* Right Interactive Viewport (.viewport) */}
        <section
          ref={viewportRef}
          onScroll={handleViewportScroll}
          className="bg-white flex flex-col lg:overflow-y-auto min-h-0 scroll-smooth"
        >
          {/* Interactive Vector Peptide Schematic Canvas */}
          <PeptideCanvas
            language={language}
            residues={parsed.residues}
            customizations={customizations}
            biophysics={biophysics}
            selectedResidueIndex={selectedResidueIndex}
            highlightedAminoAcidCode={highlightedAminoAcidCode}
            onSelectResidue={(index) => setSelectedResidueIndex(index)}
            svgRef={svgRef}
            onOpenExportModal={() => {
              setExportSource('schematic');
              setIsExportModalOpen(true);
            }}
          />

          {/* Second Illustrator Window: Monochrome Black Linear 2D Chemical Structure */}
          <ChemicalStructureCanvas
            language={language}
            residues={parsed.residues}
            biophysics={biophysics}
            pH={customizations.pH}
            nTerm={customizations.nTerm}
            cTerm={customizations.cTerm}
            labelFormat={customizations.labelFormat}
            titleText={customizations.titleText}
            showDisulfideBridges={customizations.showDisulfideBridges}
            selectedResidueIndex={selectedResidueIndex}
            highlightedAminoAcidCode={highlightedAminoAcidCode}
            onSelectResidue={(index) => setSelectedResidueIndex(index)}
            chemSvgRef={chemSvgRef}
            onOpenExportModalForChem={() => {
              setExportSource('chemical');
              setIsExportModalOpen(true);
            }}
          />

          {/* Stats Grid, Amino Tape, 20-AA Chromatic Matrix & Titration Inspector */}
          <BiophysicalInspector
            language={language}
            residues={parsed.residues}
            biophysics={biophysics}
            selectedResidueIndex={selectedResidueIndex}
            highlightedAminoAcidCode={highlightedAminoAcidCode}
            colorScheme={customizations.colorScheme}
            labelFormat={customizations.labelFormat}
            pH={customizations.pH}
            onSelectResidue={(idx) => setSelectedResidueIndex(idx)}
            onToggleHighlightAminoAcid={(code) => setHighlightedAminoAcidCode(code)}
            onAppendAminoAcid={handleAppendAminoAcid}
          />
        </section>
      </main>

      {/* Footer with Navy & Medium Blue Theme */}
      <footer className="border-t border-[#CBD5E1] px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#475569] bg-white shrink-0">
        <div className="text-[#1E3A5F] font-medium">
          {isEn
            ? 'PeptiDraw Studio · IUPAC-IUBMB Biophysical Illustrator'
            : 'PeptiDraw Studio · Biofísico IUPAC-IUBMB'}
        </div>
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <span>
            {isEn ? 'Created by ' : 'Criado por '}
            <a
              href={APP_CREATOR_INFO.orcidUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0F2942] hover:underline"
              title={`ORCID: ${APP_CREATOR_INFO.orcid}`}
            >
              Ana R. Johnson
            </a>
          </span>
          <span>·</span>
          <span>
            {isEn ? 'Platform: ' : 'Plataforma: '}
            <span className="font-semibold text-[#2563EB]">{APP_CREATOR_INFO.platform}</span>
          </span>
          <span>·</span>
          <a
            href={APP_CREATOR_INFO.doiUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#1D4ED8] hover:underline"
          >
            DOI: {APP_CREATOR_INFO.doi}
          </a>
        </div>
      </footer>

      {/* High-Resolution PNG / SVG / CSV / PDF Export Modal */}
      <ExportModal
        language={language}
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        svgRef={exportSource === 'chemical' ? chemSvgRef : svgRef}
        schematicSvgRef={svgRef}
        chemicalSvgRef={chemSvgRef}
        residues={parsed.residues}
        biophysics={biophysics}
        customizations={customizations}
        onOpenImageReportModal={() => {
          setIsExportModalOpen(false);
          setIsImageReportModalOpen(true);
        }}
      />

      {/* Multi-Panel Composite Scientific Image Report Modal (TIFF / PNG / JPEG / SVG) */}
      <ImageReportModal
        language={language}
        isOpen={isImageReportModalOpen}
        onClose={() => setIsImageReportModalOpen(false)}
        schematicSvgRef={svgRef}
        residues={parsed.residues}
        biophysics={biophysics}
        customizations={customizations}
      />
    </div>
  );
}
