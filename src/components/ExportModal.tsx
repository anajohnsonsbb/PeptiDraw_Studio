import React, { useState } from 'react';
import {
  Download,
  CheckCircle2,
  FileImage,
  FileCode,
  FileSpreadsheet,
  FileText,
  X,
} from 'lucide-react';
import {
  Language,
  ParsedResidue,
  PeptideBiophysicalProperties,
  getPresentAminoAcidsSummary,
  APP_CREATOR_INFO,
  SCIENTIFIC_REFERENCES,
} from '../utils/peptideLogic';
import { IllustrationCustomizations } from './PeptideCanvas';
import { generateAndDownloadPdfReport } from '../utils/pdfReportGenerator';

interface ExportModalProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  svgRef: React.RefObject<SVGSVGElement | null>;
  schematicSvgRef?: React.RefObject<SVGSVGElement | null>;
  chemicalSvgRef?: React.RefObject<SVGSVGElement | null>;
  residues: ParsedResidue[];
  biophysics: PeptideBiophysicalProperties;
  customizations: IllustrationCustomizations;
  onOpenImageReportModal?: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  language,
  isOpen,
  onClose,
  svgRef,
  schematicSvgRef,
  chemicalSvgRef,
  residues,
  biophysics,
  customizations,
  onOpenImageReportModal,
}) => {
  const isEn = language === 'en';
  const [scaleFactor, setScaleFactor] = useState<2 | 4 | 8>(4);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  if (!isOpen) return null;

  const presentAAs = getPresentAminoAcidsSummary(
    residues,
    customizations.colorScheme,
    customizations.pH
  );

  const svgEl = svgRef.current;
  const baseWidth = svgEl ? Number(svgEl.getAttribute('width') || 960) : 960;
  const baseHeight = svgEl ? Number(svgEl.getAttribute('height') || 600) : 600;
  const targetWidth = baseWidth * scaleFactor;
  const targetHeight = baseHeight * scaleFactor;

  const sanitizeFilename = (raw: string) =>
    raw
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '') || (isEn ? 'peptide_illustration' : 'peptideo_ilustracao');

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    let svgString = serializer.serializeToString(svgRef.current);
    if (!svgString.includes('xmlns="http://www.w3.org/2000/svg"')) {
      svgString = svgString.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const filename = `${sanitizeFilename(customizations.titleText)}_${customizations.labelFormat}.svg`;
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportStatus(
      isEn
        ? `Vector file ${filename} exported successfully.`
        : `Arquivo vetorial ${filename} exportado com sucesso.`
    );
  };

  const handleExportHighResPng = async () => {
    if (!svgRef.current) return;
    setIsExporting(true);
    setExportStatus(null);

    try {
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svgRef.current);
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      await new Promise<void>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = targetWidth;
          canvas.height = targetHeight;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(url);
            reject(new Error(isEn ? '2D context unavailable' : 'Contexto 2D indisponível'));
            return;
          }

          if (customizations.canvasTheme !== 'transparent') {
            ctx.fillStyle = customizations.canvasTheme === 'dark' ? '#0B0F19' : '#FFFFFF';
            ctx.fillRect(0, 0, targetWidth, targetHeight);
          }

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
          URL.revokeObjectURL(url);

          canvas.toBlob((pngBlob) => {
            if (!pngBlob) {
              reject(new Error(isEn ? 'Failed to generate PNG blob' : 'Falha ao gerar blob PNG'));
              return;
            }
            const pngUrl = URL.createObjectURL(pngBlob);
            const link = document.createElement('a');
            const filename = `${sanitizeFilename(customizations.titleText)}_${targetWidth}x${targetHeight}px_${scaleFactor}x.png`;
            link.href = pngUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(pngUrl);
            const dpiLabel =
              scaleFactor === 8 ? '600 DPI' : scaleFactor === 4 ? '300 DPI' : '150 DPI';
            setExportStatus(
              isEn
                ? `High-Resolution PNG (${targetWidth} × ${targetHeight} px, ${dpiLabel}) generated and downloaded.`
                : `Imagem PNG de Alta Resolução (${targetWidth} × ${targetHeight} px, ${dpiLabel}) gerada e baixada.`
            );
            resolve();
          }, 'image/png');
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(
            new Error(
              isEn
                ? 'Error rendering SVG onto high-resolution canvas'
                : 'Erro ao renderizar SVG no canvas de alta resolução'
            )
          );
        };
        img.src = url;
      });
    } catch (err: any) {
      setExportStatus(
        isEn
          ? `Export warning: ${err?.message || 'Unknown error'}`
          : `Aviso na exportação: ${err?.message || 'Erro desconhecido'}`
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportCsvReport = () => {
    const headers = isEn
      ? [
          'Position',
          'Code_1_Letter',
          'Code_3_Letter',
          'Amino_Acid',
          'Category',
          'Residue_Mass_Da',
          'Side_Chain_pKa',
          'Hydropathy_Kyte_Doolittle',
          'Thermal_Acidity_Score',
        ]
      : [
          'Posicao',
          'Codigo_1_Letra',
          'Codigo_3_Letras',
          'Aminoacido_PT',
          'Categoria',
          'Massa_Residuo_Da',
          'pKa_Cadeia_Lateral',
          'Hidrofilicidade_Kyte_Doolittle',
          'Indice_Acidez_Termica',
        ];
    const rows = residues.map((r) => [
      r.index,
      r.code1,
      r.code3,
      `"${isEn ? r.info.nameEn : r.info.namePt}"`,
      `"${isEn ? r.info.categoryLabelEn : r.info.categoryLabelPt}"`,
      r.info.residueMass.toFixed(2),
      r.info.pKaSideChain !== null ? r.info.pKaSideChain.toFixed(2) : 'N/A',
      r.info.hydropathy.toFixed(2),
      r.info.acidityScore.toFixed(2),
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const filename = `${sanitizeFilename(customizations.titleText)}_${
      isEn ? 'biophysical_data' : 'dados_biofisicos'
    }.csv`;
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportStatus(
      isEn
        ? `Biophysical CSV table (${residues.length} residues) exported successfully.`
        : `Tabela biofísica CSV (${residues.length} resíduos) exportada com sucesso.`
    );
  };

  const handleExportPdfReport = async () => {
    setIsExportingPdf(true);
    setExportStatus(null);
    try {
      const result = await generateAndDownloadPdfReport({
        language,
        residues,
        biophysics,
        customizations,
        schematicSvgEl: schematicSvgRef?.current || svgRef.current,
        chemicalSvgEl: chemicalSvgRef?.current || null,
      });
      setExportStatus(
        isEn
          ? `PDF Report "${result.filename}" (${result.pageCount} A4 pages · ${presentAAs.length} present amino acids in chromatic map · ${SCIENTIFIC_REFERENCES.length} references · Created by ${APP_CREATOR_INFO.creatorName}) downloaded.`
          : `Relatório PDF "${result.filename}" (${result.pageCount} páginas A4 · ${presentAAs.length} aminoácidos presentes no mapa cromático · ${SCIENTIFIC_REFERENCES.length} referências · Criadora: ${APP_CREATOR_INFO.creatorName}) baixado com sucesso.`
      );
    } catch (err: any) {
      setExportStatus(
        isEn
          ? `PDF generation warning: ${err?.message || 'Unknown error'}`
          : `Aviso ao gerar PDF: ${err?.message || 'Erro desconhecido'}`
      );
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
    >
      <div className="w-full max-w-xl max-h-[90vh] flex flex-col bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 shrink-0">
          <div>
            <h2 id="export-modal-title" className="text-base font-bold text-slate-900">
              {isEn ? 'High-Resolution Scientific Export' : 'Exportação Científica em Alta Resolução'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEn
                ? 'Generate publication-grade illustrations (300–600 DPI) or editable vectors.'
                : 'Gere ilustrações em qualidade de publicação (300–600 DPI) ou vetores editáveis.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close export modal' : 'Fechar janela de exportação'}
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Resolution Scale Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              {isEn ? 'Raster Scale Factor (Ultra-HD PNG)' : 'Fator de Escala Raster (PNG Ultra-HD)'}
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  {
                    scale: 2 as const,
                    label: '2× HD (150 DPI)',
                    sub: isEn ? 'Slides / Web' : 'Apresentações / Web',
                  },
                  {
                    scale: 4 as const,
                    label: '4× Ultra-HD (300 DPI)',
                    sub: isEn ? 'Journal Articles' : 'Artigos Científicos',
                  },
                  {
                    scale: 8 as const,
                    label: '8× Master (600 DPI)',
                    sub: isEn ? 'Posters & Covers' : 'Pôsteres & Capas',
                  },
                ]
              ).map((opt) => (
                <button
                  key={opt.scale}
                  type="button"
                  onClick={() => setScaleFactor(opt.scale)}
                  className={`p-3 text-left rounded-lg border transition-colors ${
                    scaleFactor === opt.scale
                      ? 'bg-blue-50/70 border-blue-600 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{opt.sub}</div>
                  <div className="text-[11px] font-mono tabular-nums text-blue-700 mt-1">
                    {baseWidth * opt.scale} × {baseHeight * opt.scale} px
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Summary Telemetry */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 space-y-1">
            <div className="flex justify-between">
              <span>{isEn ? 'PNG Output Dimensions:' : 'Dimensões de Saída PNG:'}</span>
              <strong className="font-mono tabular-nums text-slate-900">
                {targetWidth} × {targetHeight} pixels
              </strong>
            </div>
            <div className="flex justify-between">
              <span>{isEn ? 'Active Amino Acid Notation:' : 'Notação de Aminoácidos Ativa:'}</span>
              <strong className="text-slate-900">
                {customizations.labelFormat === '1-letter'
                  ? isEn
                    ? '1-Letter Code (e.g., D, E, K, R)'
                    : 'Código de 1 Letra (ex: D, E, K, R)'
                  : customizations.labelFormat === '3-letter'
                  ? isEn
                    ? '3-Letter Code (e.g., Asp, Glu, Lys, Arg)'
                    : 'Código de 3 Letras (ex: Asp, Glu, Lys, Arg)'
                  : isEn
                  ? 'Hybrid (3-Letter + 1-Letter)'
                  : 'Híbrido (3 Letras + 1 Letra)'}
              </strong>
            </div>
            <div className="flex justify-between">
              <span>
                {isEn
                  ? `Sequence (${biophysics.length} aa):`
                  : `Sequência (${biophysics.length} aa):`}
              </span>
              <strong className="font-mono tabular-nums text-slate-900 truncate max-w-[260px]">
                {residues.map((r) => r.code1).join('')}
              </strong>
            </div>
          </div>

          {/* Export Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={isExporting}
              onClick={handleExportHighResPng}
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <FileImage className="w-4 h-4 shrink-0" />
              {isExporting
                ? isEn
                  ? 'Rendering...'
                  : 'Renderizando...'
                : isEn
                ? `Download PNG (${scaleFactor}×)`
                : `Baixar PNG (${scaleFactor}×)`}
            </button>

            <button
              type="button"
              onClick={handleExportSvg}
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
            >
              <FileCode className="w-4 h-4 shrink-0" />
              {isEn ? 'Download Vector SVG' : 'Baixar SVG Vetorial'}
            </button>

            <button
              type="button"
              onClick={handleExportCsvReport}
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              {isEn ? 'Export CSV Table' : 'Exportar Tabela CSV'}
            </button>
          </div>

          {/* Complete Scientific PDF Report Export Section */}
          <div className="p-4 bg-[#F8FAFC] border border-[#BFDBFE] rounded-xl space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2942]">
                  <FileText className="w-4 h-4 text-[#2563EB]" />
                  {isEn
                    ? 'Complete Scientific & Biophysical Report (PDF)'
                    : 'Relatório Técnico-Científico Completo em PDF'}
                </div>
                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                  {isEn
                    ? `Multi-page A4 dossier with Figures 1, 2 & 3, captions, calculated biophysical properties, Chromatic Map showing only the ${presentAAs.length} amino acids present in this peptide (${presentAAs.map((a) => a.code3).join(', ')}), residue table, ${SCIENTIFIC_REFERENCES.length} bibliography references, and creator credits (${APP_CREATOR_INFO.creatorName}).`
                    : `Dossiê A4 multipágina contendo as Figuras 1, 2 e 3 com legendas, propriedades biofísicas calculadas, Mapa Cromático exclusivo dos ${presentAAs.length} aminoácidos presentes neste peptídeo (${presentAAs.map((a) => a.code3).join(', ')}), tabela resíduo a resíduo, ${SCIENTIFIC_REFERENCES.length} referências bibliográficas e créditos da criadora (${APP_CREATOR_INFO.creatorName}).`}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                data-testid="btn-export-pdf-report"
                disabled={isExportingPdf}
                onClick={handleExportPdfReport}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-[#0F2942] hover:bg-[#2563EB] rounded-lg transition-colors shadow-2xs cursor-pointer"
              >
                <FileText className="w-4 h-4 shrink-0" />
                {isExportingPdf
                  ? isEn
                    ? 'Generating PDF...'
                    : 'Gerando PDF...'
                  : isEn
                  ? 'Export PDF Report (.pdf)'
                  : 'Relatório em PDF (.pdf)'}
              </button>

              {onOpenImageReportModal && (
                <button
                  type="button"
                  data-testid="btn-open-image-report-from-export"
                  onClick={onOpenImageReportModal}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors shadow-2xs cursor-pointer"
                >
                  <FileImage className="w-4 h-4 shrink-0" />
                  {isEn
                    ? 'Image Report (.tif / .png)'
                    : 'Relatório em Imagem (.tif / .png)'}
                </button>
              )}
            </div>
          </div>

          {exportStatus && (
            <div
              role="status"
              data-testid="export-modal-status"
              className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{exportStatus}</span>
            </div>
          )}
        </div>

        <div className="flex justify-end px-6 py-3 bg-slate-50 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900"
          >
            {isEn ? 'Done' : 'Concluir'}
          </button>
        </div>
      </div>
    </div>
  );
};
