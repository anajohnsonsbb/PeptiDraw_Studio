export type Language = 'pt' | 'en';

export type AminoAcidCategory =
  | 'acidic'
  | 'polar_acidic_leaning'
  | 'polar_neutral'
  | 'nonpolar_aliphatic'
  | 'nonpolar_aromatic'
  | 'basic';

export type ColorSchemeId =
  | 'thermal_pka'
  | 'infrared_contrast'
  | 'editorial_pastel'
  | 'ph_dynamic_charge'
  | 'hydropathy_warm_cool';

export type LayoutMode =
  | 'zigzag'
  | 'serpentine'
  | 'helical_wheel'
  | 'circular'
  | 'ribbon_backbone';

export type LabelFormat = '1-letter' | '3-letter' | 'both';

export type NodeShape = 'circle' | 'hexagon' | 'rounded_rect' | 'diamond' | 'capsule';

export type NTerminalMod = 'free' | 'acetyl' | 'biotin' | 'fitc';
export type CTerminalMod = 'free' | 'amide' | 'methyl_ester';

export interface AminoAcidInfo {
  code1: string;
  code3: string;
  namePt: string;
  nameEn: string;
  category: AminoAcidCategory;
  categoryLabelPt: string;
  categoryLabelEn: string;
  residueMass: number; // monoisotopic/average residue mass (minus H2O) in Da
  pKaSideChain: number | null;
  pKaNH2: number;
  pKaCOOH: number;
  hydropathy: number; // Kyte-Doolittle scale (-4.5 to +4.5)
  acidityScore: number; // -1.0 (most acidic, warmest) to +1.0 (most basic, coolest)
  formula: string;
  colors: {
    thermal_pka: { fill: string; border: string; text: string; badge: string };
    infrared_contrast: { fill: string; border: string; text: string; badge: string };
    editorial_pastel: { fill: string; border: string; text: string; badge: string };
  };
}

export const AMINO_ACIDS: Record<string, AminoAcidInfo> = {
  D: {
    code1: 'D',
    code3: 'Asp',
    namePt: 'Ácido Aspártico',
    nameEn: 'Aspartic Acid',
    category: 'acidic',
    categoryLabelPt: 'Ácido Forte (pKa 3,65)',
    categoryLabelEn: 'Strong Acidic (pKa 3.65)',
    residueMass: 115.09,
    pKaSideChain: 3.65,
    pKaNH2: 9.6,
    pKaCOOH: 1.88,
    hydropathy: -3.5,
    acidityScore: -1.0,
    formula: 'C4H5NO3',
    colors: {
      thermal_pka: { fill: '#DC2626', border: '#991B1B', text: '#FFFFFF', badge: '#FEF2F2' },
      infrared_contrast: { fill: '#E11D48', border: '#881337', text: '#FFFFFF', badge: '#FFF1F2' },
      editorial_pastel: { fill: '#FEE2E2', border: '#DC2626', text: '#7F1D1D', badge: '#FEF2F2' },
    },
  },
  E: {
    code1: 'E',
    code3: 'Glu',
    namePt: 'Ácido Glutâmico',
    nameEn: 'Glutamic Acid',
    category: 'acidic',
    categoryLabelPt: 'Ácido (pKa 4,25)',
    categoryLabelEn: 'Acidic (pKa 4.25)',
    residueMass: 129.12,
    pKaSideChain: 4.25,
    pKaNH2: 9.67,
    pKaCOOH: 2.19,
    hydropathy: -3.5,
    acidityScore: -0.88,
    formula: 'C5H7NO3',
    colors: {
      thermal_pka: { fill: '#EA580C', border: '#9A3412', text: '#FFFFFF', badge: '#FFF7ED' },
      infrared_contrast: { fill: '#F97316', border: '#9A3412', text: '#FFFFFF', badge: '#FFF7ED' },
      editorial_pastel: { fill: '#FFEDD5', border: '#EA580C', text: '#7C2D12', badge: '#FFF7ED' },
    },
  },
  C: {
    code1: 'C',
    code3: 'Cys',
    namePt: 'Cisteína',
    nameEn: 'Cysteine',
    category: 'polar_acidic_leaning',
    categoryLabelPt: 'Tiol Fracamente Ácido (pKa 8,18)',
    categoryLabelEn: 'Weakly Acidic Thiol (pKa 8.18)',
    residueMass: 103.14,
    pKaSideChain: 8.18,
    pKaNH2: 10.28,
    pKaCOOH: 1.96,
    hydropathy: 2.5,
    acidityScore: -0.58,
    formula: 'C3H5NOS',
    colors: {
      thermal_pka: { fill: '#D97706', border: '#92400E', text: '#FFFFFF', badge: '#FFFBEB' },
      infrared_contrast: { fill: '#F59E0B', border: '#78350F', text: '#0F172A', badge: '#FFFBEB' },
      editorial_pastel: { fill: '#FEF3C7', border: '#D97706', text: '#78350F', badge: '#FFFBEB' },
    },
  },
  Y: {
    code1: 'Y',
    code3: 'Tyr',
    namePt: 'Tirosina',
    nameEn: 'Tyrosine',
    category: 'polar_acidic_leaning',
    categoryLabelPt: 'Fenol Ionizável (pKa 10,07)',
    categoryLabelEn: 'Ionizable Phenol (pKa 10.07)',
    residueMass: 163.18,
    pKaSideChain: 10.07,
    pKaNH2: 9.11,
    pKaCOOH: 2.2,
    hydropathy: -1.3,
    acidityScore: -0.45,
    formula: 'C9H9NO2',
    colors: {
      thermal_pka: { fill: '#CA8A04', border: '#854D0E', text: '#FFFFFF', badge: '#FEFCE8' },
      infrared_contrast: { fill: '#EAB308', border: '#713F12', text: '#0F172A', badge: '#FEFCE8' },
      editorial_pastel: { fill: '#FEF9C3', border: '#CA8A04', text: '#713F12', badge: '#FEFCE8' },
    },
  },
  S: {
    code1: 'S',
    code3: 'Ser',
    namePt: 'Serina',
    nameEn: 'Serine',
    category: 'polar_neutral',
    categoryLabelPt: 'Polar Hidroxila (Neutro-Quente)',
    categoryLabelEn: 'Polar Hydroxyl (Warm-Neutral)',
    residueMass: 87.08,
    pKaSideChain: null,
    pKaNH2: 9.15,
    pKaCOOH: 2.21,
    hydropathy: -0.8,
    acidityScore: -0.32,
    formula: 'C3H5NO2',
    colors: {
      thermal_pka: { fill: '#E07A38', border: '#9A3412', text: '#FFFFFF', badge: '#FFF7ED' },
      infrared_contrast: { fill: '#FB923C', border: '#9A3412', text: '#0F172A', badge: '#FFF7ED' },
      editorial_pastel: { fill: '#FFEDD5', border: '#C2410C', text: '#7C2D12', badge: '#FFF7ED' },
    },
  },
  T: {
    code1: 'T',
    code3: 'Thr',
    namePt: 'Treonina',
    nameEn: 'Threonine',
    category: 'polar_neutral',
    categoryLabelPt: 'Polar Hidroxila (Neutro-Quente)',
    categoryLabelEn: 'Polar Hydroxyl (Warm-Neutral)',
    residueMass: 101.11,
    pKaSideChain: null,
    pKaNH2: 9.1,
    pKaCOOH: 2.09,
    hydropathy: -0.7,
    acidityScore: -0.26,
    formula: 'C4H7NO2',
    colors: {
      thermal_pka: { fill: '#D4882A', border: '#854D0E', text: '#FFFFFF', badge: '#FEFCE8' },
      infrared_contrast: { fill: '#FBBF24', border: '#78350F', text: '#0F172A', badge: '#FEFCE8' },
      editorial_pastel: { fill: '#FEF3C7', border: '#B45309', text: '#78350F', badge: '#FEFCE8' },
    },
  },
  N: {
    code1: 'N',
    code3: 'Asn',
    namePt: 'Asparagina',
    nameEn: 'Asparagine',
    category: 'polar_neutral',
    categoryLabelPt: 'Polar Amida (Neutro)',
    categoryLabelEn: 'Polar Amide (Neutral)',
    residueMass: 114.1,
    pKaSideChain: null,
    pKaNH2: 8.8,
    pKaCOOH: 2.02,
    hydropathy: -3.5,
    acidityScore: -0.16,
    formula: 'C4H6N2O2',
    colors: {
      thermal_pka: { fill: '#B48A3E', border: '#713F12', text: '#FFFFFF', badge: '#FEFCE8' },
      infrared_contrast: { fill: '#A3A336', border: '#4D7C0F', text: '#FFFFFF', badge: '#F7FEE7' },
      editorial_pastel: { fill: '#F5F5DC', border: '#A16207', text: '#422006', badge: '#FEFCE8' },
    },
  },
  Q: {
    code1: 'Q',
    code3: 'Gln',
    namePt: 'Glutamina',
    nameEn: 'Glutamine',
    category: 'polar_neutral',
    categoryLabelPt: 'Polar Amida (Neutro)',
    categoryLabelEn: 'Polar Amide (Neutral)',
    residueMass: 128.13,
    pKaSideChain: null,
    pKaNH2: 9.13,
    pKaCOOH: 2.17,
    hydropathy: -3.5,
    acidityScore: -0.1,
    formula: 'C5H8N2O2',
    colors: {
      thermal_pka: { fill: '#8C9248', border: '#4D7C0F', text: '#FFFFFF', badge: '#F7FEE7' },
      infrared_contrast: { fill: '#84CC16', border: '#3F6212', text: '#0F172A', badge: '#F7FEE7' },
      editorial_pastel: { fill: '#ECFCCB', border: '#65A30D', text: '#365314', badge: '#F7FEE7' },
    },
  },
  G: {
    code1: 'G',
    code3: 'Gly',
    namePt: 'Glicina',
    nameEn: 'Glycine',
    category: 'nonpolar_aliphatic',
    categoryLabelPt: 'Apolar Alifático (Neutro)',
    categoryLabelEn: 'Nonpolar Aliphatic (Neutral)',
    residueMass: 57.05,
    pKaSideChain: null,
    pKaNH2: 9.6,
    pKaCOOH: 2.34,
    hydropathy: -0.4,
    acidityScore: -0.02,
    formula: 'C2H3NO',
    colors: {
      thermal_pka: { fill: '#64748B', border: '#334155', text: '#FFFFFF', badge: '#F8FAFC' },
      infrared_contrast: { fill: '#64748B', border: '#334155', text: '#FFFFFF', badge: '#F8FAFC' },
      editorial_pastel: { fill: '#E2E8F0', border: '#64748B', text: '#1E293B', badge: '#F8FAFC' },
    },
  },
  A: {
    code1: 'A',
    code3: 'Ala',
    namePt: 'Alanina',
    nameEn: 'Alanine',
    category: 'nonpolar_aliphatic',
    categoryLabelPt: 'Apolar Alifático (Neutro)',
    categoryLabelEn: 'Nonpolar Aliphatic (Neutral)',
    residueMass: 71.08,
    pKaSideChain: null,
    pKaNH2: 9.69,
    pKaCOOH: 2.34,
    hydropathy: 1.8,
    acidityScore: 0.02,
    formula: 'C3H5NO',
    colors: {
      thermal_pka: { fill: '#52796F', border: '#2F3E46', text: '#FFFFFF', badge: '#F0FDF4' },
      infrared_contrast: { fill: '#10B981', border: '#065F46', text: '#FFFFFF', badge: '#ECFDF5' },
      editorial_pastel: { fill: '#D1FAE5', border: '#059669', text: '#064E3B', badge: '#ECFDF5' },
    },
  },
  V: {
    code1: 'V',
    code3: 'Val',
    namePt: 'Valina',
    nameEn: 'Valine',
    category: 'nonpolar_aliphatic',
    categoryLabelPt: 'Apolar Alifático (Neutro)',
    categoryLabelEn: 'Nonpolar Aliphatic (Neutral)',
    residueMass: 99.13,
    pKaSideChain: null,
    pKaNH2: 9.62,
    pKaCOOH: 2.32,
    hydropathy: 4.2,
    acidityScore: 0.08,
    formula: 'C5H9NO',
    colors: {
      thermal_pka: { fill: '#3B7A57', border: '#1B4332', text: '#FFFFFF', badge: '#F0FDF4' },
      infrared_contrast: { fill: '#059669', border: '#064E3B', text: '#FFFFFF', badge: '#ECFDF5' },
      editorial_pastel: { fill: '#DCFCE7', border: '#16A34A', text: '#14532D', badge: '#F0FDF4' },
    },
  },
  L: {
    code1: 'L',
    code3: 'Leu',
    namePt: 'Leucina',
    nameEn: 'Leucine',
    category: 'nonpolar_aliphatic',
    categoryLabelPt: 'Apolar Alifático (Neutro-Frio)',
    categoryLabelEn: 'Nonpolar Aliphatic (Cool-Neutral)',
    residueMass: 113.16,
    pKaSideChain: null,
    pKaNH2: 9.6,
    pKaCOOH: 2.36,
    hydropathy: 3.8,
    acidityScore: 0.14,
    formula: 'C6H11NO',
    colors: {
      thermal_pka: { fill: '#2D8A6E', border: '#115E59', text: '#FFFFFF', badge: '#F0FDFA' },
      infrared_contrast: { fill: '#0D9488', border: '#134E4A', text: '#FFFFFF', badge: '#F0FDFA' },
      editorial_pastel: { fill: '#CCFBF1', border: '#0D9488', text: '#134E4A', badge: '#F0FDFA' },
    },
  },
  I: {
    code1: 'I',
    code3: 'Ile',
    namePt: 'Isoleucina',
    nameEn: 'Isoleucine',
    category: 'nonpolar_aliphatic',
    categoryLabelPt: 'Apolar Alifático (Neutro-Frio)',
    categoryLabelEn: 'Nonpolar Aliphatic (Cool-Neutral)',
    residueMass: 113.16,
    pKaSideChain: null,
    pKaNH2: 9.6,
    pKaCOOH: 2.36,
    hydropathy: 4.5,
    acidityScore: 0.18,
    formula: 'C6H11NO',
    colors: {
      thermal_pka: { fill: '#1F8A70', border: '#134E4A', text: '#FFFFFF', badge: '#F0FDFA' },
      infrared_contrast: { fill: '#14B8A6', border: '#115E59', text: '#FFFFFF', badge: '#F0FDFA' },
      editorial_pastel: { fill: '#CCFBF1', border: '#0F766E', text: '#134E4A', badge: '#F0FDFA' },
    },
  },
  M: {
    code1: 'M',
    code3: 'Met',
    namePt: 'Metionina',
    nameEn: 'Methionine',
    category: 'nonpolar_aliphatic',
    categoryLabelPt: 'Tioéter Apolar (Neutro-Frio)',
    categoryLabelEn: 'Nonpolar Thioether (Cool-Neutral)',
    residueMass: 131.2,
    pKaSideChain: null,
    pKaNH2: 9.21,
    pKaCOOH: 2.28,
    hydropathy: 1.9,
    acidityScore: 0.24,
    formula: 'C5H9NOS',
    colors: {
      thermal_pka: { fill: '#148287', border: '#164E63', text: '#FFFFFF', badge: '#ECFEFF' },
      infrared_contrast: { fill: '#0891B2', border: '#164E63', text: '#FFFFFF', badge: '#ECFEFF' },
      editorial_pastel: { fill: '#CFFAFE', border: '#0891B2', text: '#164E63', badge: '#ECFEFF' },
    },
  },
  P: {
    code1: 'P',
    code3: 'Pro',
    namePt: 'Prolina',
    nameEn: 'Proline',
    category: 'nonpolar_aliphatic',
    categoryLabelPt: 'Anel Pirrolidina Cíclico',
    categoryLabelEn: 'Cyclic Pyrrolidine Ring',
    residueMass: 97.12,
    pKaSideChain: null,
    pKaNH2: 10.6,
    pKaCOOH: 1.99,
    hydropathy: -1.6,
    acidityScore: 0.3,
    formula: 'C5H7NO',
    colors: {
      thermal_pka: { fill: '#0E7490', border: '#164E63', text: '#FFFFFF', badge: '#ECFEFF' },
      infrared_contrast: { fill: '#06B6D4', border: '#155E75', text: '#0F172A', badge: '#ECFEFF' },
      editorial_pastel: { fill: '#E0F2FE', border: '#0284C7', text: '#0C4A6E', badge: '#F0F9FF' },
    },
  },
  F: {
    code1: 'F',
    code3: 'Phe',
    namePt: 'Fenilalanina',
    nameEn: 'Phenylalanine',
    category: 'nonpolar_aromatic',
    categoryLabelPt: 'Aromático Apolar (Frio Suave)',
    categoryLabelEn: 'Nonpolar Aromatic (Soft Cool)',
    residueMass: 147.18,
    pKaSideChain: null,
    pKaNH2: 9.13,
    pKaCOOH: 1.83,
    hydropathy: 2.8,
    acidityScore: 0.38,
    formula: 'C9H9NO',
    colors: {
      thermal_pka: { fill: '#0369A1', border: '#0C4A6E', text: '#FFFFFF', badge: '#F0F9FF' },
      infrared_contrast: { fill: '#0284C7', border: '#0C4A6E', text: '#FFFFFF', badge: '#F0F9FF' },
      editorial_pastel: { fill: '#E0F2FE', border: '#0369A1', text: '#0C4A6E', badge: '#F0F9FF' },
    },
  },
  W: {
    code1: 'W',
    code3: 'Trp',
    namePt: 'Triptofano',
    nameEn: 'Tryptophan',
    category: 'nonpolar_aromatic',
    categoryLabelPt: 'Indol Aromático (Frio)',
    categoryLabelEn: 'Aromatic Indole (Cool)',
    residueMass: 186.21,
    pKaSideChain: null,
    pKaNH2: 9.39,
    pKaCOOH: 2.83,
    hydropathy: -0.9,
    acidityScore: 0.46,
    formula: 'C11H10N2O',
    colors: {
      thermal_pka: { fill: '#0284C7', border: '#075985', text: '#FFFFFF', badge: '#F0F9FF' },
      infrared_contrast: { fill: '#38BDF8', border: '#0369A1', text: '#0F172A', badge: '#F0F9FF' },
      editorial_pastel: { fill: '#BAE6FD', border: '#0284C7', text: '#0C4A6E', badge: '#F0F9FF' },
    },
  },
  H: {
    code1: 'H',
    code3: 'His',
    namePt: 'Histidina',
    nameEn: 'Histidine',
    category: 'basic',
    categoryLabelPt: 'Básico Imidazol (pKa 6,00)',
    categoryLabelEn: 'Basic Imidazole (pKa 6.00)',
    residueMass: 137.14,
    pKaSideChain: 6.0,
    pKaNH2: 9.17,
    pKaCOOH: 1.82,
    hydropathy: -3.2,
    acidityScore: 0.65,
    formula: 'C6H7N3O',
    colors: {
      thermal_pka: { fill: '#2563EB', border: '#1E3A8A', text: '#FFFFFF', badge: '#EFF6FF' },
      infrared_contrast: { fill: '#3B82F6', border: '#1D4ED8', text: '#FFFFFF', badge: '#EFF6FF' },
      editorial_pastel: { fill: '#DBEAFE', border: '#2563EB', text: '#1E3A8A', badge: '#EFF6FF' },
    },
  },
  K: {
    code1: 'K',
    code3: 'Lys',
    namePt: 'Lisina',
    nameEn: 'Lysine',
    category: 'basic',
    categoryLabelPt: 'Básico Forte ε-Amino (pKa 10,53)',
    categoryLabelEn: 'Strong Basic ε-Amino (pKa 10.53)',
    residueMass: 128.17,
    pKaSideChain: 10.53,
    pKaNH2: 8.95,
    pKaCOOH: 2.18,
    hydropathy: -3.9,
    acidityScore: 0.85,
    formula: 'C6H12N2O',
    colors: {
      thermal_pka: { fill: '#1D4ED8', border: '#1E3A8A', text: '#FFFFFF', badge: '#EFF6FF' },
      infrared_contrast: { fill: '#1D4ED8', border: '#172554', text: '#FFFFFF', badge: '#EFF6FF' },
      editorial_pastel: { fill: '#C7D2FE', border: '#4338CA', text: '#1E1B4B', badge: '#EEF2FF' },
    },
  },
  R: {
    code1: 'R',
    code3: 'Arg',
    namePt: 'Arginina',
    nameEn: 'Arginine',
    category: 'basic',
    categoryLabelPt: 'Superbásico Guanidínio (pKa 12,48)',
    categoryLabelEn: 'Superbasic Guanidinium (pKa 12.48)',
    residueMass: 156.19,
    pKaSideChain: 12.48,
    pKaNH2: 9.04,
    pKaCOOH: 2.17,
    hydropathy: -4.5,
    acidityScore: 1.0,
    formula: 'C6H12N4O',
    colors: {
      thermal_pka: { fill: '#3730A3', border: '#1E1B4B', text: '#FFFFFF', badge: '#EEF2FF' },
      infrared_contrast: { fill: '#4338CA', border: '#1E1B4B', text: '#FFFFFF', badge: '#EEF2FF' },
      editorial_pastel: { fill: '#E0E7FF', border: '#3730A3', text: '#1E1B4B', badge: '#EEF2FF' },
    },
  },
};

// Map 3-letter uppercase code to 1-letter code
export const THREE_TO_ONE_MAP: Record<string, string> = Object.values(AMINO_ACIDS).reduce(
  (acc, aa) => {
    acc[aa.code3.toUpperCase()] = aa.code1;
    return acc;
  },
  {} as Record<string, string>
);

export interface ParsedResidue {
  index: number; // 1-based position
  code1: string;
  code3: string;
  info: AminoAcidInfo;
  plddt?: number; // Optional AlphaFold confidence score
}

export interface ParseSequenceResult {
  residues: ParsedResidue[];
  cleanSequence1: string;
  cleanSequence3: string;
  detectedInputFormat: '1-letter' | '3-letter' | 'fasta' | 'empty';
  ignoredTokens: string[];
  fastaHeader: string | null;
}

/**
 * Parses an amino acid sequence provided in 1-letter, 3-letter, or FASTA format.
 */
export function parsePeptideSequence(
  rawInput: string,
  plddtScores?: number[]
): ParseSequenceResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      residues: [],
      cleanSequence1: '',
      cleanSequence3: '',
      detectedInputFormat: 'empty',
      ignoredTokens: [],
      fastaHeader: null,
    };
  }

  let fastaHeader: string | null = null;
  let body = trimmed;
  let isFasta = false;

  if (trimmed.startsWith('>')) {
    isFasta = true;
    const lines = trimmed.split(/\r?\n/);
    fastaHeader = lines[0].slice(1).trim();
    body = lines.slice(1).join(' ').trim();
  }

  // Strip common terminal labels like H2N-, Ac-, -OH, -NH2
  const cleanedBody = body
    .replace(/^(H2N|NH2|Ac|For|Bio|FITC)\s*-\s*/i, '')
    .replace(/\s*-\s*(OH|NH2|OMe|COOH)$/i, '')
    .trim();

  // Detect whether input is 3-letter format (e.g., "His-Ser-Gln" or "Ala Arg Asn")
  const tokens = cleanedBody
    .split(/[\s\-,;·/]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const threeLetterMatches = tokens.filter(
    (t) => t.length === 3 && THREE_TO_ONE_MAP[t.toUpperCase()] !== undefined
  );

  const isThreeLetter =
    !isFasta &&
    tokens.length >= 1 &&
    threeLetterMatches.length >= Math.ceil(tokens.length * 0.6) &&
    cleanedBody.length >= 3 &&
    (cleanedBody.includes('-') ||
      cleanedBody.includes(' ') ||
      (cleanedBody.length === 3 && THREE_TO_ONE_MAP[cleanedBody.toUpperCase()] !== undefined) ||
      thisLooksLikeConcatenatedThreeLetter(cleanedBody));

  const residues: ParsedResidue[] = [];
  const ignoredTokens: string[] = [];

  if (isThreeLetter) {
    for (const token of tokens) {
      const mapped = THREE_TO_ONE_MAP[token.toUpperCase()];
      if (mapped && AMINO_ACIDS[mapped]) {
        const idx = residues.length + 1;
        residues.push({
          index: idx,
          code1: mapped,
          code3: AMINO_ACIDS[mapped].code3,
          info: AMINO_ACIDS[mapped],
          plddt: plddtScores?.[idx - 1],
        });
      } else {
        ignoredTokens.push(token);
      }
    }
    return {
      residues,
      cleanSequence1: residues.map((r) => r.code1).join(''),
      cleanSequence3: residues.map((r) => r.code3).join('-'),
      detectedInputFormat: '3-letter',
      ignoredTokens,
      fastaHeader,
    };
  }

  // Also check if someone pasted concatenated 3-letter codes like "HisSerGlnGly"
  if (!isFasta && thisLooksLikeConcatenatedThreeLetter(cleanedBody)) {
    const chunks = cleanedBody.match(/.{1,3}/g) || [];
    for (const chunk of chunks) {
      const mapped = THREE_TO_ONE_MAP[chunk.toUpperCase()];
      if (mapped && AMINO_ACIDS[mapped]) {
        const idx = residues.length + 1;
        residues.push({
          index: idx,
          code1: mapped,
          code3: AMINO_ACIDS[mapped].code3,
          info: AMINO_ACIDS[mapped],
          plddt: plddtScores?.[idx - 1],
        });
      }
    }
    return {
      residues,
      cleanSequence1: residues.map((r) => r.code1).join(''),
      cleanSequence3: residues.map((r) => r.code3).join('-'),
      detectedInputFormat: '3-letter',
      ignoredTokens,
      fastaHeader,
    };
  }

  // Otherwise parse as 1-letter IUPAC sequence
  for (const ch of cleanedBody) {
    if (/[\s\-\d*]/.test(ch)) continue;
    const upper = ch.toUpperCase();
    if (AMINO_ACIDS[upper]) {
      const idx = residues.length + 1;
      residues.push({
        index: idx,
        code1: upper,
        code3: AMINO_ACIDS[upper].code3,
        info: AMINO_ACIDS[upper],
        plddt: plddtScores?.[idx - 1],
      });
    } else {
      ignoredTokens.push(ch);
    }
  }

  return {
    residues,
    cleanSequence1: residues.map((r) => r.code1).join(''),
    cleanSequence3: residues.map((r) => r.code3).join('-'),
    detectedInputFormat: isFasta ? 'fasta' : '1-letter',
    ignoredTokens,
    fastaHeader,
  };
}

function thisLooksLikeConcatenatedThreeLetter(str: string): boolean {
  if (str.length < 6 || str.length % 3 !== 0 || /[\s\-]/.test(str)) return false;
  // Check if mixed case like "AlaArgAsn" or all chunks valid 3-letter codes
  const hasLowercase = /[a-z]/.test(str);
  if (!hasLowercase) return false;
  const chunks = str.match(/.{1,3}/g) || [];
  return chunks.every((c) => THREE_TO_ONE_MAP[c.toUpperCase()] !== undefined);
}

/**
 * Formats a sequence string into either 1-letter or 3-letter notation.
 */
export function formatResidueLabel(residue: ParsedResidue, format: LabelFormat): string {
  if (format === '1-letter') return residue.code1;
  if (format === '3-letter') return residue.code3;
  return `${residue.code3} (${residue.code1})`;
}

/**
 * Calculates the partial electrostatic charge of an individual amino acid side chain at a given pH.
 */
export function calculateResidueSideChainCharge(code1: string, pH: number): number {
  const aa = AMINO_ACIDS[code1];
  if (!aa || aa.pKaSideChain === null) return 0;

  if (code1 === 'D' || code1 === 'E' || code1 === 'C' || code1 === 'Y') {
    // Acidic deprotonation: -1 / (1 + 10^(pKa - pH))
    return -1 / (1 + Math.pow(10, aa.pKaSideChain - pH));
  }
  if (code1 === 'H' || code1 === 'K' || code1 === 'R') {
    // Basic protonation: +1 / (1 + 10^(pH - pKa))
    return 1 / (1 + Math.pow(10, pH - aa.pKaSideChain));
  }
  return 0;
}

/**
 * Calculates net charge of the entire peptide at a specific pH, taking terminal modifications into account.
 */
export function calculatePeptideNetCharge(
  residues: ParsedResidue[],
  pH: number,
  nTerm: NTerminalMod = 'free',
  cTerm: CTerminalMod = 'free',
  disulfidePairs: [number, number][] = []
): number {
  if (residues.length === 0) return 0;

  let charge = 0;

  // N-terminus contribution (only if 'free')
  if (nTerm === 'free') {
    const pKaN = residues[0].info.pKaNH2;
    charge += 1 / (1 + Math.pow(10, pH - pKaN));
  }

  // C-terminus contribution (free carboxyl or weak high-pH ionizable terminus)
  if (cTerm === 'free') {
    const pKaC = residues[residues.length - 1].info.pKaCOOH;
    charge += -1 / (1 + Math.pow(10, pKaC - pH));
  } else {
    // Amidated / esterified C-terminus exhibits weak deprotonation at extreme alkaline pH (~12.6)
    charge += -1 / (1 + Math.pow(10, 12.6 - pH));
  }

  // Cysteine indices locked in disulfide bridges cannot ionize
  const oxidizedCysIndices = new Set<number>();
  for (const [a, b] of disulfidePairs) {
    oxidizedCysIndices.add(a);
    oxidizedCysIndices.add(b);
  }

  for (const res of residues) {
    if (res.code1 === 'C' && oxidizedCysIndices.has(res.index)) {
      continue;
    }
    charge += calculateResidueSideChainCharge(res.code1, pH);
  }

  return charge;
}

/**
 * Computes the Isoelectric Point (pI) using binary search between pH 0.5 and 13.5.
 */
export function calculateIsoelectricPoint(
  residues: ParsedResidue[],
  nTerm: NTerminalMod = 'free',
  cTerm: CTerminalMod = 'free',
  disulfidePairs: [number, number][] = []
): number {
  if (residues.length === 0) return 7.0;

  let low = 0.5;
  let high = 13.5;
  for (let iter = 0; iter < 40; iter++) {
    const mid = (low + high) / 2;
    const net = calculatePeptideNetCharge(residues, mid, nTerm, cTerm, disulfidePairs);
    if (net > 0) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return Number(((low + high) / 2).toFixed(2));
}

export interface PeptideBiophysicalProperties {
  length: number;
  molecularWeightDa: number;
  isoelectricPoint: number;
  netChargeAtPh: number;
  gravyHydropathy: number;
  extinctionCoeffReduced: number;
  extinctionCoeffOxidized: number;
  aliphaticIndex: number;
  aromaticityPercent: number;
  hydrophobicMoment: number;
  countsByCategory: {
    acidic: number; // D, E
    basic: number; // H, K, R
    polar: number; // C, Y, S, T, N, Q
    nonpolar: number; // G, A, V, L, I, M, P, F, W
  };
  autoDisulfidePairs: [number, number][];
  titrationCurve: { pH: number; charge: number }[];
}

export function calculateBiophysicalProperties(
  residues: ParsedResidue[],
  pH = 7.4,
  nTerm: NTerminalMod = 'free',
  cTerm: CTerminalMod = 'free'
): PeptideBiophysicalProperties {
  const n = residues.length;
  if (n === 0) {
    return {
      length: 0,
      molecularWeightDa: 0,
      isoelectricPoint: 7.0,
      netChargeAtPh: 0,
      gravyHydropathy: 0,
      extinctionCoeffReduced: 0,
      extinctionCoeffOxidized: 0,
      aliphaticIndex: 0,
      aromaticityPercent: 0,
      hydrophobicMoment: 0,
      countsByCategory: { acidic: 0, basic: 0, polar: 0, nonpolar: 0 },
      autoDisulfidePairs: [],
      titrationCurve: [],
    };
  }

  // Pair up Cysteines sequentially for potential disulfide bridges
  const cysPositions = residues.filter((r) => r.code1 === 'C').map((r) => r.index);
  const autoDisulfidePairs: [number, number][] = [];
  for (let i = 0; i + 1 < cysPositions.length; i += 2) {
    autoDisulfidePairs.push([cysPositions[i], cysPositions[i + 1]]);
  }

  // Molecular weight calculation
  let mass = 18.015; // H2O for unmodified termini
  for (const r of residues) {
    mass += r.info.residueMass;
  }

  // Terminal modification mass deltas
  if (nTerm === 'acetyl') mass += 42.037;
  if (nTerm === 'biotin') mass += 226.3;
  if (nTerm === 'fitc') mass += 389.38;
  if (cTerm === 'amide') mass -= 0.984; // -OH (17.007) replaced by -NH2 (16.023)
  if (cTerm === 'methyl_ester') mass += 14.027;

  // Disulfide bridge loss of 2H per bridge
  mass -= autoDisulfidePairs.length * 2.016;

  // GRAVY, composition, extinction, aliphatic index
  let hydroSum = 0;
  let trpCount = 0;
  let tyrCount = 0;
  let pheCount = 0;
  let alaCount = 0;
  let valCount = 0;
  let ileCount = 0;
  let leuCount = 0;

  const countsByCategory = { acidic: 0, basic: 0, polar: 0, nonpolar: 0 };

  // Schiffer-Edmundson alpha-helix hydrophobic moment (100 deg per residue)
  let sumSin = 0;
  let sumCos = 0;

  for (let i = 0; i < n; i++) {
    const r = residues[i];
    hydroSum += r.info.hydropathy;
    const angleRad = ((i * 100) * Math.PI) / 180;
    sumCos += r.info.hydropathy * Math.cos(angleRad);
    sumSin += r.info.hydropathy * Math.sin(angleRad);

    if (r.code1 === 'W') trpCount++;
    if (r.code1 === 'Y') tyrCount++;
    if (r.code1 === 'F') pheCount++;
    if (r.code1 === 'A') alaCount++;
    if (r.code1 === 'V') valCount++;
    if (r.code1 === 'I') ileCount++;
    if (r.code1 === 'L') leuCount++;

    if (r.info.category === 'acidic') countsByCategory.acidic++;
    else if (r.info.category === 'basic') countsByCategory.basic++;
    else if (
      r.info.category === 'polar_acidic_leaning' ||
      r.info.category === 'polar_neutral'
    ) {
      countsByCategory.polar++;
    } else {
      countsByCategory.nonpolar++;
    }
  }

  const gravyHydropathy = Number((hydroSum / n).toFixed(2));
  const hydrophobicMoment = Number((Math.sqrt(sumCos * sumCos + sumSin * sumSin) / n).toFixed(2));
  const extinctionCoeffReduced = trpCount * 5500 + tyrCount * 1490;
  const extinctionCoeffOxidized =
    extinctionCoeffReduced + autoDisulfidePairs.length * 125;

  const aliphaticIndex = Number(
    (((alaCount + 2.9 * valCount + 3.9 * (ileCount + leuCount)) / n) * 100).toFixed(1)
  );
  const aromaticityPercent = Number(
    (((trpCount + tyrCount + pheCount) / n) * 100).toFixed(1)
  );

  const isoelectricPoint = calculateIsoelectricPoint(
    residues,
    nTerm,
    cTerm,
    autoDisulfidePairs
  );
  const netChargeAtPh = Number(
    calculatePeptideNetCharge(residues, pH, nTerm, cTerm, autoDisulfidePairs).toFixed(2)
  );

  const titrationCurve: { pH: number; charge: number }[] = [];
  for (let p = 1; p <= 13; p += 0.5) {
    titrationCurve.push({
      pH: p,
      charge: Number(
        calculatePeptideNetCharge(residues, p, nTerm, cTerm, autoDisulfidePairs).toFixed(2)
      ),
    });
  }

  return {
    length: n,
    molecularWeightDa: Number(mass.toFixed(2)),
    isoelectricPoint,
    netChargeAtPh,
    gravyHydropathy,
    extinctionCoeffReduced,
    extinctionCoeffOxidized,
    aliphaticIndex,
    aromaticityPercent,
    hydrophobicMoment,
    countsByCategory,
    autoDisulfidePairs,
    titrationCurve,
  };
}

/**
 * Resolves the fill, border, and text color for a residue according to the active color scheme.
 * Enforces the rule: Warm colors for more acidic residues, Cool colors for more basic residues.
 */
export function getResidueColorStyle(
  residue: ParsedResidue,
  scheme: ColorSchemeId,
  pH = 7.4
): { fill: string; border: string; text: string; thermalLabel: string } {
  const aa = residue.info;

  if (scheme === 'thermal_pka' || scheme === 'infrared_contrast' || scheme === 'editorial_pastel') {
    const palette = aa.colors[scheme];
    return {
      fill: palette.fill,
      border: palette.border,
      text: palette.text,
      thermalLabel: aa.categoryLabelPt,
    };
  }

  if (scheme === 'ph_dynamic_charge') {
    const q = calculateResidueSideChainCharge(residue.code1, pH);
    if (q <= -0.7) {
      return {
        fill: '#DC2626',
        border: '#991B1B',
        text: '#FFFFFF',
        thermalLabel: `Carga ${q.toFixed(2)} (Ácido Ionizado)`,
      };
    }
    if (q < -0.15) {
      return {
        fill: '#EA580C',
        border: '#9A3412',
        text: '#FFFFFF',
        thermalLabel: `Carga ${q.toFixed(2)} (Parcialmente Ácido)`,
      };
    }
    if (q >= 0.7) {
      return {
        fill: '#1D4ED8',
        border: '#1E3A8A',
        text: '#FFFFFF',
        thermalLabel: `Carga +${q.toFixed(2)} (Básico Protonado)`,
      };
    }
    if (q > 0.15) {
      return {
        fill: '#0284C7',
        border: '#075985',
        text: '#FFFFFF',
        thermalLabel: `Carga +${q.toFixed(2)} (Parcialmente Básico)`,
      };
    }
    // Neutral sidechain at this pH: tint softly by intrinsic acidityScore
    if (aa.acidityScore < -0.2) {
      return {
        fill: '#D97706',
        border: '#92400E',
        text: '#FFFFFF',
        thermalLabel: `Carga 0.00 (Polar Quente)`,
      };
    }
    if (aa.acidityScore > 0.25) {
      return {
        fill: '#0E7490',
        border: '#164E63',
        text: '#FFFFFF',
        thermalLabel: `Carga 0.00 (Neutro Frio)`,
      };
    }
    return {
      fill: '#64748B',
      border: '#334155',
      text: '#FFFFFF',
      thermalLabel: `Carga 0.00 (Neutro)`,
    };
  }

  // hydropathy_warm_cool: blends acidity warm/cool with hydropathy
  if (aa.acidityScore <= -0.75) {
    return { fill: '#DC2626', border: '#991B1B', text: '#FFFFFF', thermalLabel: 'Ácido Hidrofílico' };
  }
  if (aa.acidityScore >= 0.6) {
    return { fill: '#1D4ED8', border: '#1E3A8A', text: '#FFFFFF', thermalLabel: 'Básico Hidrofílico' };
  }
  if (aa.hydropathy >= 2.0) {
    return { fill: '#0F766E', border: '#134E4A', text: '#FFFFFF', thermalLabel: 'Hidrofóbico Forte' };
  }
  if (aa.hydropathy <= -1.0) {
    return { fill: '#D97706', border: '#92400E', text: '#FFFFFF', thermalLabel: 'Polar Hidrofílico' };
  }
  return { fill: '#475569', border: '#1E293B', text: '#FFFFFF', thermalLabel: 'Anfipático Moderado' };
}

export interface ResidueNodeCoord {
  residue: ParsedResidue;
  x: number;
  y: number;
  angleDeg?: number;
}

export interface PeptideLayoutGeometry {
  width: number;
  height: number;
  nodes: ResidueNodeCoord[];
  bonds: { fromIndex: number; toIndex: number; x1: number; y1: number; x2: number; y2: number; type: 'backbone' | 'helical_step' | 'disulfide' }[];
  nTermPos: { x: number; y: number };
  cTermPos: { x: number; y: number };
}

/**
 * Computes deterministic 2D coordinates for the selected peptide illustration topology.
 */
export function computePeptideLayout(
  residues: ParsedResidue[],
  mode: LayoutMode,
  nodeSpacing = 68,
  columnsPerRow = 10,
  showDisulfides = true
): PeptideLayoutGeometry {
  const n = residues.length;
  if (n === 0) {
    return {
      width: 800,
      height: 460,
      nodes: [],
      bonds: [],
      nTermPos: { x: 80, y: 230 },
      cTermPos: { x: 720, y: 230 },
    };
  }

  const nodes: ResidueNodeCoord[] = [];
  const bonds: PeptideLayoutGeometry['bonds'] = [];
  let width = 960;
  let height = 520;

  if (mode === 'zigzag') {
    const padX = 120;
    const padY = 160;
    const amplitude = 28;
    const cols = Math.min(Math.max(columnsPerRow, 6), Math.max(n, 6));
    const rows = Math.ceil(n / cols);
    width = Math.max(880, padX * 2 + (cols - 1) * nodeSpacing);
    height = Math.max(440, padY * 2 + (rows - 1) * 130);

    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols);
      const colInRow = i % cols;
      const isReverse = row % 2 === 1;
      const col = isReverse ? cols - 1 - colInRow : colInRow;
      const x = padX + col * nodeSpacing;
      const zigOffset = (i % 2 === 0 ? -1 : 1) * amplitude;
      const y = padY + row * 130 + zigOffset;
      nodes.push({ residue: residues[i], x, y });
    }
  } else if (mode === 'serpentine') {
    const padX = 125;
    const padY = 140;
    const cols = Math.max(5, Math.min(columnsPerRow, 12));
    const rows = Math.ceil(n / cols);
    const rowGap = 115;
    width = Math.max(880, padX * 2 + (cols - 1) * nodeSpacing);
    height = Math.max(440, padY * 2 + (rows - 1) * rowGap);

    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols);
      const colInRow = i % cols;
      const isReverse = row % 2 === 1;
      const col = isReverse ? cols - 1 - colInRow : colInRow;
      const x = padX + col * nodeSpacing;
      const y = padY + row * rowGap;
      nodes.push({ residue: residues[i], x, y });
    }
  } else if (mode === 'helical_wheel') {
    // Schiffer-Edmundson alpha-helical wheel: 100 degrees per residue, expanding concentric rings every 18 residues
    width = 880;
    height = 640;
    const cx = width / 2;
    const cy = height / 2;
    const baseRadius = Math.max(135, nodeSpacing * 2.1);

    for (let i = 0; i < n; i++) {
      const shell = Math.floor(i / 18);
      const radius = baseRadius + shell * (nodeSpacing * 0.82);
      const angleDeg = -90 + i * 100;
      const angleRad = (angleDeg * Math.PI) / 180;
      const x = cx + radius * Math.cos(angleRad);
      const y = cy + radius * Math.sin(angleRad);
      nodes.push({ residue: residues[i], x, y, angleDeg });
    }
  } else if (mode === 'circular') {
    const circumference = Math.max(n * (nodeSpacing * 0.92), 480);
    const radius = Math.max(145, circumference / (2 * Math.PI));
    width = Math.max(880, Math.ceil(radius * 2 + 260));
    height = Math.max(560, Math.ceil(radius * 2 + 220));
    const cx = width / 2;
    const cy = height / 2;

    for (let i = 0; i < n; i++) {
      const angleDeg = -90 + (i * 360) / n;
      const angleRad = (angleDeg * Math.PI) / 180;
      const x = cx + radius * Math.cos(angleRad);
      const y = cy + radius * Math.sin(angleRad);
      nodes.push({ residue: residues[i], x, y, angleDeg });
    }
  } else {
    // ribbon_backbone: Smooth sinusoidal alpha-wave peptide trace
    const padX = 120;
    const padY = 165;
    const cols = Math.max(6, Math.min(columnsPerRow, 12));
    const rows = Math.ceil(n / cols);
    const rowGap = 140;
    width = Math.max(880, padX * 2 + (cols - 1) * nodeSpacing);
    height = Math.max(460, padY * 2 + (rows - 1) * rowGap);

    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols);
      const colInRow = i % cols;
      const isReverse = row % 2 === 1;
      const col = isReverse ? cols - 1 - colInRow : colInRow;
      const x = padX + col * nodeSpacing;
      const waveY = Math.sin((colInRow / 1.8) * Math.PI) * 32;
      const y = padY + row * rowGap + waveY;
      nodes.push({ residue: residues[i], x, y });
    }
  }

  // Add consecutive backbone bonds
  for (let i = 0; i < n - 1; i++) {
    bonds.push({
      fromIndex: nodes[i].residue.index,
      toIndex: nodes[i + 1].residue.index,
      x1: nodes[i].x,
      y1: nodes[i].y,
      x2: nodes[i + 1].x,
      y2: nodes[i + 1].y,
      type: mode === 'helical_wheel' ? 'helical_step' : 'backbone',
    });
  }

  // Add disulfide bonds between pairs of Cysteines
  if (showDisulfides) {
    const cysNodes = nodes.filter((node) => node.residue.code1 === 'C');
    for (let i = 0; i + 1 < cysNodes.length; i += 2) {
      const a = cysNodes[i];
      const b = cysNodes[i + 1];
      bonds.push({
        fromIndex: a.residue.index,
        toIndex: b.residue.index,
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        type: 'disulfide',
      });
    }
  }

  const first = nodes[0];
  const last = nodes[n - 1];
  const nTermPos = { x: first.x - 58, y: first.y };
  const cTermPos = { x: last.x + 58, y: last.y };

  return { width, height, nodes, bonds, nTermPos, cTermPos };
}

export interface BiologicalPeptidePreset {
  id: string;
  name: string;
  nameEn: string;
  subtitle: string;
  subtitleEn: string;
  uniprotAccession: string;
  pdbId?: string;
  organism: string;
  sequence: string;
  nTerm: NTerminalMod;
  cTerm: CTerminalMod;
  recommendedLayout: LayoutMode;
  descriptionPt: string;
  descriptionEn: string;
}

export const BIOLOGICAL_PEPTIDE_PRESETS: BiologicalPeptidePreset[] = [
  {
    id: 'glucagon',
    name: 'Glucagon Humano (1–29)',
    nameEn: 'Human Glucagon (1–29)',
    subtitle: 'Hormônio Peptídico Pancreático',
    subtitleEn: 'Pancreatic Peptide Hormone',
    uniprotAccession: 'P01275',
    pdbId: '1GCN',
    organism: 'Homo sapiens',
    sequence: 'HSQGTFTSDYSKYLDSRRAQDFVQWLMNT',
    nTerm: 'free',
    cTerm: 'free',
    recommendedLayout: 'zigzag',
    descriptionPt:
      'Peptídeo hormonal de 29 aminoácidos secretado pelas células alfa pancreáticas. Apresenta resíduos ácidos (Asp9, Asp15, Asp21) e um cluster básico (Arg17-Arg18, Lys12) essenciais para ativação do receptor GCGR.',
    descriptionEn:
      '29-residue peptide hormone secreted by pancreatic alpha cells. Features acidic residues (Asp9, Asp15, Asp21) and a basic cluster (Arg17-Arg18, Lys12) essential for GCGR receptor activation.',
  },
  {
    id: 'melittin',
    name: 'Melitina (Apis mellifera)',
    nameEn: 'Melittin (Apis mellifera)',
    subtitle: 'Peptídeo α-Helicoidal Anfipático',
    subtitleEn: 'Amphipathic α-Helical Peptide',
    uniprotAccession: 'P01501',
    pdbId: '2MLT',
    organism: 'Apis mellifera',
    sequence: 'GIGAVLKVLTTGLPALISWIKRKRQQ',
    nTerm: 'free',
    cTerm: 'amide',
    recommendedLayout: 'helical_wheel',
    descriptionPt:
      'Principal peptídeo citolítico do veneno de abelha (26 aa). Possui face hidrofóbica N-terminal e cauda fortemente catiônica básica C-terminal (Lys-Arg-Lys-Arg-Gln-Gln-NH2).',
    descriptionEn:
      'Principal cytolytic peptide of honeybee venom (26 aa). Combines an N-terminal hydrophobic face with a strongly cationic basic C-terminal tail (Lys-Arg-Lys-Arg-Gln-Gln-NH2).',
  },
  {
    id: 'oxytocin',
    name: 'Oxitocina Humana',
    nameEn: 'Human Oxytocin',
    subtitle: 'Neuropeptídeo Cíclico Dissulfeto',
    subtitleEn: 'Cyclic Disulfide Neuropeptide',
    uniprotAccession: 'P01178',
    pdbId: '1XY1',
    organism: 'Homo sapiens',
    sequence: 'CYIQNCPLG',
    nTerm: 'free',
    cTerm: 'amide',
    recommendedLayout: 'circular',
    descriptionPt:
      'Nonapeptídeo neuro-hipofisário estabilizado por uma ponte dissulfeto intramolecular entre Cys1 e Cys6 e C-terminal amidado.',
    descriptionEn:
      'Neurohypophyseal nonapeptide stabilized by an intramolecular disulfide bridge between Cys1 and Cys6 with an amidated C-terminus.',
  },
  {
    id: 'insulin_b',
    name: 'Insulina Humana (Cadeia B)',
    nameEn: 'Human Insulin (B-Chain)',
    subtitle: 'Regulador Glicêmico Metabólico',
    subtitleEn: 'Metabolic Glycemic Regulator',
    uniprotAccession: 'P01308',
    pdbId: '4INS',
    organism: 'Homo sapiens',
    sequence: 'FVNQHLCGSHLVEALYLVCGERGFFYTPKT',
    nTerm: 'free',
    cTerm: 'free',
    recommendedLayout: 'serpentine',
    descriptionPt:
      'Cadeia B de 30 resíduos da insulina humana contendo dois resíduos de ácido glutâmico (Glu13, Glu21), histidinas coordenadoras de zinco (His5, His10) e duas cisteínas intercadeia (Cys7, Cys19).',
    descriptionEn:
      '30-residue human insulin B-chain containing two glutamic acid residues (Glu13, Glu21), zinc-coordinating histidines (His5, His10), and two interchain cysteines (Cys7, Cys19).',
  },
  {
    id: 'magainin2',
    name: 'Magainina-2 Antimicrobiana',
    nameEn: 'Antimicrobial Magainin-2',
    subtitle: 'Defensina Anfipática de Membrana',
    subtitleEn: 'Membrane-Active Amphipathic Defensin',
    uniprotAccession: 'P11006',
    pdbId: '2MAG',
    organism: 'Xenopus laevis',
    sequence: 'GIGKFLHSAKKFGKAFVGEIMNS',
    nTerm: 'free',
    cTerm: 'free',
    recommendedLayout: 'ribbon_backbone',
    descriptionPt:
      'Peptídeo antimicrobiano catiônico de 23 resíduos que adota conformação α-helicoidal anfipática ao interagir com bicamadas lipídicas bacterianas aniônicas.',
    descriptionEn:
      '23-residue cationic antimicrobial peptide that adopts an amphipathic α-helical conformation upon binding anionic bacterial lipid bilayers.',
  },
  {
    id: 'bradykinin',
    name: 'Bradicinina Vasoativa',
    nameEn: 'Vasoactive Bradykinin',
    subtitle: 'Mediador Inflamatório Catiônico',
    subtitleEn: 'Cationic Inflammatory Mediator',
    uniprotAccession: 'P01042',
    pdbId: '1BBI',
    organism: 'Homo sapiens',
    sequence: 'RPPGFSPFR',
    nTerm: 'free',
    cTerm: 'free',
    recommendedLayout: 'zigzag',
    descriptionPt:
      'Nonapeptídeo vasodilatador flanqueado por argininas extremas superbásicas (Arg1 e Arg9, pKa 12,48) e rico em prolinas estruturais.',
    descriptionEn:
      'Vasodilatory nonapeptide flanked by superbasic terminal arginines (Arg1 and Arg9, pKa 12.48) and enriched in structural prolines.',
  },
];

function escapeXmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates a standalone, publication-grade SVG string of the 20-Amino-Acid Chromatic Map
 * ordered from warmest (most acidic) to coolest (most basic), suitable for PNG rasterization,
 * SVG vector download, or high-resolution printing.
 */
export function buildChromaticMapSvg(options: {
  language: Language;
  colorScheme: ColorSchemeId;
  pH: number;
  residues: ParsedResidue[];
  labelFormat?: LabelFormat;
  peptideTitle?: string;
  onlyPresentResidues?: boolean;
}): string {
  const {
    language,
    colorScheme,
    pH,
    residues,
    labelFormat = '3-letter',
    peptideTitle,
    onlyPresentResidues = false,
  } = options;
  const isEn = language === 'en';

  const allOrderedAAs = Object.values(AMINO_ACIDS).sort(
    (a, b) => a.acidityScore - b.acidityScore
  );
  const orderedAAs = onlyPresentResidues
    ? allOrderedAAs.filter((aa) => residues.some((r) => r.code1 === aa.code1))
    : allOrderedAAs;

  const schemeNamesPt: Record<ColorSchemeId, string> = {
    thermal_pka: 'Termodinâmico pKa (Vermelho → Azul)',
    infrared_contrast: 'Infravermelho de Alto Contraste',
    editorial_pastel: 'Publicação Editorial Suave',
    ph_dynamic_charge: 'Ionização Dinâmica no pH Atual',
    hydropathy_warm_cool: 'Hidropatia Kyte-Doolittle',
  };

  const schemeNamesEn: Record<ColorSchemeId, string> = {
    thermal_pka: 'Thermodynamic pKa (Red → Blue)',
    infrared_contrast: 'High-Contrast Infrared',
    editorial_pastel: 'Soft Editorial Publication',
    ph_dynamic_charge: 'Dynamic Ionization at Current pH',
    hydropathy_warm_cool: 'Kyte-Doolittle Hydropathy',
  };

  const width = 1200;
  const cols = 5;
  const cardW = 216;
  const cardH = 104;
  const gapX = 16;
  const gapY = 14;
  const startX = 28;
  const startY = 114;
  const numRows = Math.max(1, Math.ceil(orderedAAs.length / cols));
  const height = onlyPresentResidues ? startY + numRows * (cardH + gapY) + 50 : 620;

  const titleText = onlyPresentResidues
    ? isEn
      ? `CHROMATIC MAP OF PRESENT AMINO ACIDS (${orderedAAs.length} OF 20 AA · WARM ACIDIC → COOL BASIC)`
      : `MAPA CROMÁTICO DOS AMINOÁCIDOS PRESENTES (${orderedAAs.length} DE 20 AA · ÁCIDOS QUENTES → BÁSICOS FRIOS)`
    : isEn
    ? 'CHROMATIC MAP OF THE 20 AMINO ACIDS (WARM ACIDIC → COOL BASIC)'
    : 'MAPA CROMÁTICO DOS 20 AMINOÁCIDOS (ÁCIDOS QUENTES → BÁSICOS FRIOS)';

  const schemeLabel = isEn ? schemeNamesEn[colorScheme] : schemeNamesPt[colorScheme];
  const seqContext = peptideTitle
    ? `${peptideTitle} (${residues.length} aa)`
    : `${residues.length} aa`;

  const subtitleText = isEn
    ? `Scale: ${schemeLabel} · Solution pH: ${pH.toFixed(1)} · Reference Sequence: ${seqContext}`
    : `Escala: ${schemeLabel} · pH da Solução: ${pH.toFixed(1)} · Sequência ativa: ${seqContext}`;

  const cardsSvg = orderedAAs
    .map((aa, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);

      const dummyRes: ParsedResidue = {
        index: idx + 1,
        code1: aa.code1,
        code3: aa.code3,
        info: aa,
      };
      const style = getResidueColorStyle(dummyRes, colorScheme, pH);
      const countInSeq = residues.filter((r) => r.code1 === aa.code1).length;
      const aaName = isEn ? aa.nameEn : aa.namePt;
      const categoryText = isEn ? aa.categoryLabelEn : aa.categoryLabelPt;
      const badgeLabel =
        labelFormat === '1-letter'
          ? aa.code1
          : labelFormat === 'both'
          ? `${aa.code3}/${aa.code1}`
          : aa.code3;
      const badgeW = labelFormat === 'both' ? 58 : 44;
      const pKaLabel =
        aa.pKaSideChain !== null
          ? `pKa ${aa.pKaSideChain.toFixed(2)}`
          : isEn
          ? 'Neutral'
          : 'Neutro';
      const hydroLabel = `K-D ${aa.hydropathy > 0 ? '+' : ''}${aa.hydropathy.toFixed(1)}`;

      return `
    <g transform="translate(${x}, ${y})">
      <rect width="${cardW}" height="${cardH}" rx="7" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.25" />
      <rect x="10" y="10" width="${badgeW}" height="28" rx="5" fill="${style.fill}" stroke="${style.border}" stroke-width="1.5" />
      <text x="${10 + badgeW / 2}" y="28" text-anchor="middle" fill="${style.text}" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700">${escapeXmlText(badgeLabel)}</text>
      <text x="${cardW - 12}" y="24" text-anchor="end" fill="#2563EB" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700">${countInSeq}× (${aa.code3}/${aa.code1})</text>
      <text x="10" y="54" fill="#0F2942" font-family="'Inter', system-ui, sans-serif" font-size="13" font-weight="700">${escapeXmlText(aaName)}</text>
      <text x="10" y="70" fill="#475569" font-family="'Inter', system-ui, sans-serif" font-size="10" font-weight="500">${escapeXmlText(categoryText)}</text>
      <line x1="10" y1="79" x2="${cardW - 10}" y2="79" stroke="#E2E8F0" stroke-width="1" />
      <text x="10" y="94" fill="#1E3A5F" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="600">${escapeXmlText(pKaLabel)} · ${aa.residueMass.toFixed(1)} Da · ${escapeXmlText(hydroLabel)}</text>
    </g>`;
    })
    .join('\n');

  const gradTitle = isEn
    ? 'Thermodynamic Acidity Gradient (Warm → Cool)'
    : 'Gradiente Termodinâmico de Acidez (Quente → Frio)';
  const gradLeft = isEn ? 'Acidic (Asp, Glu)' : 'Ácidos (Asp, Glu)';
  const gradMid = isEn ? 'Polar / Neutral' : 'Polares / Neutros';
  const gradRight = isEn ? 'Basic (His, Lys, Arg)' : 'Básicos (His, Lys, Arg)';
  const footerLeft = isEn
    ? 'PeptiDraw Studio · IUPAC-IUBMB (1984) · Bjellqvist pKa (1993) · Kyte-Doolittle (1982)'
    : 'PeptiDraw Studio · IUPAC-IUBMB (1984) · Escala pKa Bjellqvist (1993) · Kyte-Doolittle (1982)';
  const footerRight = isEn
    ? `Created by ${APP_CREATOR_INFO.creatorName} · DOI: ${APP_CREATOR_INFO.doi}`
    : `Criado por ${APP_CREATOR_INFO.creatorName} · DOI: ${APP_CREATOR_INFO.doi}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <linearGradient id="chromatic-map-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#DC2626" />
      <stop offset="18%" stop-color="#EA580C" />
      <stop offset="38%" stop-color="#D97706" />
      <stop offset="60%" stop-color="#0D9488" />
      <stop offset="82%" stop-color="#0284C7" />
      <stop offset="100%" stop-color="#1D4ED8" />
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="#F8FAFC" />
  <rect x="12" y="12" width="${width - 24}" height="${height - 24}" rx="10" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5" />

  <!-- Header -->
  <text x="28" y="44" fill="#0F2942" font-family="'JetBrains Mono', monospace" font-size="14.5" font-weight="800" letter-spacing="0.06em">${escapeXmlText(titleText)}</text>
  <text x="28" y="66" fill="#475569" font-family="'Inter', system-ui, sans-serif" font-size="11.5" font-weight="500">${escapeXmlText(subtitleText)}</text>

  <!-- Top-Right Gradient Key -->
  <g transform="translate(${width - 412}, 28)">
    <text x="0" y="10" fill="#0F2942" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700">${escapeXmlText(gradTitle)}</text>
    <rect x="0" y="16" width="384" height="10" rx="5" fill="url(#chromatic-map-grad)" />
    <text x="0" y="39" fill="#DC2626" font-family="'JetBrains Mono', monospace" font-size="9" font-weight="700">${escapeXmlText(gradLeft)}</text>
    <text x="184" y="39" text-anchor="middle" fill="#475569" font-family="'JetBrains Mono', monospace" font-size="9" font-weight="600">${escapeXmlText(gradMid)}</text>
    <text x="384" y="39" text-anchor="end" fill="#1D4ED8" font-family="'JetBrains Mono', monospace" font-size="9" font-weight="700">${escapeXmlText(gradRight)}</text>
  </g>

  <line x1="28" y1="94" x2="${width - 28}" y2="94" stroke="#CBD5E1" stroke-width="1" />

  <!-- 20 Amino Acid Cards (5x4 Matrix) -->
  ${cardsSvg}

  <!-- Footer -->
  <line x1="28" y1="${height - 42}" x2="${width - 28}" y2="${height - 42}" stroke="#CBD5E1" stroke-width="1" />
  <text x="28" y="${height - 23}" fill="#475569" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="600">${escapeXmlText(footerLeft)}</text>
  <text x="${width - 28}" y="${height - 23}" text-anchor="end" fill="#1E3A5F" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700">${escapeXmlText(footerRight)}</text>
</svg>`;
}

export type ChemicalWrapMode = 'wrapped' | 'continuous';

export interface ChemicalBond {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  order: 1 | 2;
  isRingDouble?: boolean;
  ringCenter?: { x: number; y: number };
  residueIndex?: number;
}

export interface ChemicalAtomLabel {
  x: number;
  y: number;
  text: string;
  anchor?: 'start' | 'middle' | 'end';
  fontSize?: number;
  fontWeight?: string;
  maskW?: number;
  maskH?: number;
  residueIndex?: number;
  isResidueTag?: boolean;
}

export interface ChemicalResidueHitbox {
  residue: ParsedResidue;
  x: number;
  y: number;
  width: number;
  height: number;
  caX: number;
  caY: number;
  dir: -1 | 1;
}

export interface ChemicalStructureLayout {
  width: number;
  height: number;
  bonds: ChemicalBond[];
  labels: ChemicalAtomLabel[];
  residueBoxes: ChemicalResidueHitbox[];
  rowConnectors: { pathD: string }[];
  disulfideBridges: {
    pathD: string;
    midX: number;
    midY: number;
    fromIndex: number;
    toIndex: number;
  }[];
}

export interface ChemicalStructureOptions {
  wrapMode?: ChemicalWrapMode;
  residuesPerRow?: number;
  pH?: number;
  nTerm?: NTerminalMod;
  cTerm?: CTerminalMod;
  labelFormat?: LabelFormat;
  showResidueLabels?: boolean;
  showExplicitBackboneAtoms?: boolean;
  showDisulfideBridges?: boolean;
}

/**
 * Computes deterministic 2D ChemDraw/ACS-grade skeletal coordinates for the linear
 * chemical structure of a peptide (backbone + all 20 side chains + terminal modifications).
 */
export function computeChemicalStructureLayout(
  residues: ParsedResidue[],
  options: ChemicalStructureOptions = {}
): ChemicalStructureLayout {
  const {
    wrapMode = 'wrapped',
    residuesPerRow = 10,
    pH = 7.4,
    nTerm = 'free',
    cTerm = 'free',
    labelFormat = '3-letter',
    showResidueLabels = true,
    showExplicitBackboneAtoms = false,
    showDisulfideBridges = true,
  } = options;

  const n = residues.length;
  if (n === 0) {
    return {
      width: 920,
      height: 320,
      bonds: [],
      labels: [],
      residueBoxes: [],
      rowConnectors: [],
      disulfideBridges: [],
    };
  }

  const effectiveCols = wrapMode === 'continuous' ? n : Math.max(4, Math.min(residuesPerRow, 12));
  const numRows = Math.ceil(n / effectiveCols);
  const dx = 28; // horizontal step per backbone bond (3 bonds per residue = 84px)
  const hz = 8.5; // half-height of trans-backbone zig-zag
  const padLeft = 108;
  const padRight = 108;
  const rowHeight = 286;
  const topOffset = 148;

  const maxColsInAnyRow = Math.min(n, effectiveCols);
  const width = Math.max(920, padLeft + padRight + maxColsInAnyRow * 3 * dx);
  const height = Math.max(340, numRows * rowHeight + 48);

  const bonds: ChemicalBond[] = [];
  const labels: ChemicalAtomLabel[] = [];
  const residueBoxes: ChemicalResidueHitbox[] = [];
  const rowConnectors: { pathD: string }[] = [];
  const cysSulfurCoords = new Map<number, { x: number; y: number; dir: -1 | 1 }>();

  // Pair cysteines for disulfide bridges if enabled
  const oxidizedCysIndices = new Set<number>();
  const cysResidues = residues.filter((r) => r.code1 === 'C');
  const disulfidePairs: [number, number][] = [];
  if (showDisulfideBridges) {
    for (let i = 0; i + 1 < cysResidues.length; i += 2) {
      oxidizedCysIndices.add(cysResidues[i].index);
      oxidizedCysIndices.add(cysResidues[i + 1].index);
      disulfidePairs.push([cysResidues[i].index, cysResidues[i + 1].index]);
    }
  }

  const addRingPolygon = (
    pts: { x: number; y: number }[],
    doubleEdges: number[],
    resIdx: number
  ) => {
    const cx = pts.reduce((acc, p) => acc + p.x, 0) / pts.length;
    const cy = pts.reduce((acc, p) => acc + p.y, 0) / pts.length;
    for (let k = 0; k < pts.length; k++) {
      const p1 = pts[k];
      const p2 = pts[(k + 1) % pts.length];
      bonds.push({
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        order: doubleEdges.includes(k) ? 2 : 1,
        isRingDouble: doubleEdges.includes(k),
        ringCenter: { x: cx, y: cy },
        residueIndex: resIdx,
      });
    }
  };

  for (let i = 0; i < n; i++) {
    const residue = residues[i];
    const row = Math.floor(i / effectiveCols);
    const col = i % effectiveCols;
    const yRow = topOffset + row * rowHeight;

    // 3 backbone vertices per residue: N, CA, C'
    const isEvenCol = col % 2 === 0;
    const dirN: -1 | 1 = isEvenCol ? 1 : -1;
    const dirCA: -1 | 1 = isEvenCol ? -1 : 1;
    const dirC: -1 | 1 = isEvenCol ? 1 : -1;

    const xN = padLeft + col * 3 * dx;
    const yN = yRow + dirN * hz;

    const xCA = xN + dx;
    const yCA = yRow + dirCA * hz;

    const xC = xN + 2 * dx;
    const yC = yRow + dirC * hz;

    // Backbone bonds N -> CA and CA -> C'
    bonds.push({ x1: xN, y1: yN, x2: xCA, y2: yCA, order: 1, residueIndex: residue.index });
    bonds.push({ x1: xCA, y1: yCA, x2: xC, y2: yC, order: 1, residueIndex: residue.index });

    // Peptide bond C' -> next N in same row
    const isLastInRow = col === effectiveCols - 1 || i === n - 1;
    if (!isLastInRow) {
      const nextXN = xN + 3 * dx;
      const nextYN = yRow + -dirN * hz;
      bonds.push({ x1: xC, y1: yC, x2: nextXN, y2: nextYN, order: 1, residueIndex: residue.index });
    } else if (i < n - 1) {
      // Row continuation stub and connector to next row
      const stubX = xC + dx * 0.85;
      const stubY = yC - dirC * hz;
      bonds.push({ x1: xC, y1: yC, x2: stubX, y2: stubY, order: 1, residueIndex: residue.index });

      const nextRowY = topOffset + (row + 1) * rowHeight;
      const nextXN = padLeft;
      const nextYN = nextRowY + hz;
      const preNextX = nextXN - dx * 0.85;
      const preNextY = nextYN - hz;
      bonds.push({
        x1: preNextX,
        y1: preNextY,
        x2: nextXN,
        y2: nextYN,
        order: 1,
        residueIndex: residues[i + 1].index,
      });

      const midY = (yRow + nextRowY) / 2;
      rowConnectors.push({
        pathD: `M ${stubX} ${stubY} L ${stubX + 18} ${stubY} L ${stubX + 18} ${midY} L ${
          preNextX - 18
        } ${midY} L ${preNextX - 18} ${preNextY} L ${preNextX} ${preNextY}`,
      });
    }

    // N-Terminus cap on first residue (i === 0)
    if (i === 0) {
      if (nTerm === 'free') {
        const termText =
          residue.code1 === 'P'
            ? pH < 8.5
              ? 'H₂N⁺'
              : 'HN'
            : pH < 8.5
            ? 'H₃N⁺'
            : 'H₂N';
        labels.push({
          x: xN - 4,
          y: yN,
          text: termText,
          anchor: 'end',
          fontSize: 12,
          fontWeight: '700',
          maskW: 38,
          maskH: 16,
          residueIndex: residue.index,
        });
      } else {
        const capX = xN - dx;
        const capY = yN - dirN * 2 * hz;
        bonds.push({ x1: capX, y1: capY, x2: xN, y2: yN, order: 1, residueIndex: residue.index });
        const modLabel =
          nTerm === 'acetyl' ? 'H₃C–(O=)C' : nTerm === 'biotin' ? 'Biotin–(O=)C' : 'FITC–NH–(S=)C';
        labels.push({
          x: capX - 4,
          y: capY,
          text: modLabel,
          anchor: 'end',
          fontSize: 11,
          fontWeight: '700',
          maskW: 54,
          maskH: 16,
          residueIndex: residue.index,
        });
        labels.push({
          x: xN,
          y: yN,
          text: 'N',
          anchor: 'middle',
          fontSize: 11.5,
          fontWeight: '700',
          maskW: 13,
          maskH: 14,
          residueIndex: residue.index,
        });
        if (residue.code1 !== 'P') {
          labels.push({
            x: xN,
            y: yN + dirN * 12,
            text: 'H',
            anchor: 'middle',
            fontSize: 11,
            fontWeight: '600',
            maskW: 11,
            maskH: 12,
            residueIndex: residue.index,
          });
        }
      }
    } else {
      // Internal amide Nitrogen
      labels.push({
        x: xN,
        y: yN,
        text: 'N',
        anchor: 'middle',
        fontSize: 11.5,
        fontWeight: '700',
        maskW: 13,
        maskH: 14,
        residueIndex: residue.index,
      });
      if (residue.code1 !== 'P') {
        labels.push({
          x: xN,
          y: yN + dirN * 12,
          text: 'H',
          anchor: 'middle',
          fontSize: 11,
          fontWeight: '600',
          maskW: 11,
          maskH: 12,
          residueIndex: residue.index,
        });
      }
    }

    // Optional explicit alpha-carbon label
    if (showExplicitBackboneAtoms) {
      labels.push({
        x: xCA,
        y: yCA,
        text: residue.code1 === 'G' ? 'CH₂' : 'CH',
        anchor: 'middle',
        fontSize: 10,
        fontWeight: '600',
        maskW: residue.code1 === 'G' ? 22 : 17,
        maskH: 13,
        residueIndex: residue.index,
      });
    }

    // Carbonyl C'=O double bond
    const yO = yC + dirC * 23;
    bonds.push({
      x1: xC,
      y1: yC,
      x2: xC,
      y2: yO,
      order: 2,
      residueIndex: residue.index,
    });
    labels.push({
      x: xC,
      y: yC + dirC * 28,
      text: 'O',
      anchor: 'middle',
      fontSize: 11.5,
      fontWeight: '700',
      maskW: 13,
      maskH: 14,
      residueIndex: residue.index,
    });

    // C-Terminus group on final residue (i === n - 1)
    if (i === n - 1) {
      const xTerm = xC + dx;
      const yTerm = yC - dirC * 2 * hz;
      bonds.push({ x1: xC, y1: yC, x2: xTerm, y2: yTerm, order: 1, residueIndex: residue.index });
      const cTermText =
        cTerm === 'free'
          ? pH > 3.0
            ? 'O⁻'
            : 'OH'
          : cTerm === 'amide'
          ? 'NH₂'
          : 'OCH₃';
      labels.push({
        x: xTerm + 4,
        y: yTerm,
        text: cTermText,
        anchor: 'start',
        fontSize: 12,
        fontWeight: '700',
        maskW: 32,
        maskH: 16,
        residueIndex: residue.index,
      });
    }

    // Side-chain 2D chemical structure from (xCA, yCA) in direction d = dirCA
    const d = dirCA;
    const L = 22;
    const dxs = 19;
    const dys = 11;
    const code = residue.code1;
    const rIdx = residue.index;

    const xCB = xCA;
    const yCB = yCA + d * L;

    if (code === 'G') {
      // Glycine has no side-chain heavy atoms
    } else if (code === 'A') {
      bonds.push({ x1: xCA, y1: yCA, x2: xCB, y2: yCB, order: 1, residueIndex: rIdx });
    } else if (code === 'S') {
      bonds.push({ x1: xCA, y1: yCA, x2: xCB, y2: yCB, order: 1, residueIndex: rIdx });
      const xOG = xCB + dxs;
      const yOG = yCB + d * dys;
      bonds.push({ x1: xCB, y1: yCB, x2: xOG, y2: yOG, order: 1, residueIndex: rIdx });
      labels.push({
        x: xOG + 3,
        y: yOG + d * 2,
        text: 'OH',
        anchor: 'start',
        fontSize: 11,
        fontWeight: '700',
        maskW: 20,
        maskH: 13,
        residueIndex: rIdx,
      });
    } else if (code === 'C') {
      bonds.push({ x1: xCA, y1: yCA, x2: xCB, y2: yCB, order: 1, residueIndex: rIdx });
      const xSG = xCB + dxs;
      const ySG = yCB + d * dys;
      bonds.push({ x1: xCB, y1: yCB, x2: xSG, y2: ySG, order: 1, residueIndex: rIdx });
      const isOxidized = oxidizedCysIndices.has(rIdx);
      const thiolText = isOxidized ? 'S' : pH > 8.4 ? 'S⁻' : 'SH';
      labels.push({
        x: xSG + (isOxidized ? 0 : 3),
        y: ySG + d * 2,
        text: thiolText,
        anchor: isOxidized ? 'middle' : 'start',
        fontSize: 11,
        fontWeight: '700',
        maskW: isOxidized ? 13 : 20,
        maskH: 13,
        residueIndex: rIdx,
      });
      cysSulfurCoords.set(rIdx, { x: xSG, y: ySG + d * 2, dir: d });
    } else if (code === 'T') {
      bonds.push({ x1: xCA, y1: yCA, x2: xCB, y2: yCB, order: 1, residueIndex: rIdx });
      bonds.push({
        x1: xCB,
        y1: yCB,
        x2: xCB - dxs,
        y2: yCB + d * dys,
        order: 1,
        residueIndex: rIdx,
      });
      const xOG = xCB + dxs;
      const yOG = yCB + d * dys;
      bonds.push({ x1: xCB, y1: yCB, x2: xOG, y2: yOG, order: 1, residueIndex: rIdx });
      labels.push({
        x: xOG + 3,
        y: yOG + d * 2,
        text: 'OH',
        anchor: 'start',
        fontSize: 11,
        fontWeight: '700',
        maskW: 20,
        maskH: 13,
        residueIndex: rIdx,
      });
    } else if (code === 'V') {
      bonds.push({ x1: xCA, y1: yCA, x2: xCB, y2: yCB, order: 1, residueIndex: rIdx });
      bonds.push({
        x1: xCB,
        y1: yCB,
        x2: xCB - dxs,
        y2: yCB + d * dys,
        order: 1,
        residueIndex: rIdx,
      });
      bonds.push({
        x1: xCB,
        y1: yCB,
        x2: xCB + dxs,
        y2: yCB + d * dys,
        order: 1,
        residueIndex: rIdx,
      });
    } else if (code === 'L') {
      bonds.push({ x1: xCA, y1: yCA, x2: xCB, y2: yCB, order: 1, residueIndex: rIdx });
      const xCG = xCB + dxs;
      const yCG = yCB + d * dys;
      bonds.push({ x1: xCB, y1: yCB, x2: xCG, y2: yCG, order: 1, residueIndex: rIdx });
      bonds.push({
        x1: xCG,
        y1: yCG,
        x2: xCG,
        y2: yCG + d * L,
        order: 1,
        residueIndex: rIdx,
      });
      bonds.push({
        x1: xCG,
        y1: yCG,
        x2: xCG + dxs,
        y2: yCG - d * dys,
        order: 1,
        residueIndex: rIdx,
      });
    } else if (code === 'I') {
      bonds.push({ x1: xCA, y1: yCA, x2: xCB, y2: yCB, order: 1, residueIndex: rIdx });
      bonds.push({
        x1: xCB,
        y1: yCB,
        x2: xCB - dxs,
        y2: yCB + d * dys,
        order: 1,
        residueIndex: rIdx,
      });
      const xCG1 = xCB + dxs;
      const yCG1 = yCB + d * dys;
      bonds.push({ x1: xCB, y1: yCB, x2: xCG1, y2: yCG1, order: 1, residueIndex: rIdx });
      bonds.push({
        x1: xCG1,
        y1: yCG1,
        x2: xCG1,
        y2: yCG1 + d * L,
        order: 1,
        residueIndex: rIdx,
      });
    } else if (code === 'M') {
      bonds.push({ x1: xCA, y1: yCA, x2: xCB, y2: yCB, order: 1, residueIndex: rIdx });
      const xCG = xCB + dxs;
      const yCG = yCB + d * dys;
      const xSD = xCG;
      const ySD = yCG + d * L;
      const xCE = xSD + dxs;
      const yCE = ySD + d * dys;
      bonds.push({ x1: xCB, y1: yCB, x2: xCG, y2: yCG, order: 1, residueIndex: rIdx });
      bonds.push({ x1: xCG, y1: yCG, x2: xSD, y2: ySD, order: 1, residueIndex: rIdx });
      bonds.push({ x1: xSD, y1: ySD, x2: xCE, y2: yCE, order: 1, residueIndex: rIdx });
      labels.push({
        x: xSD,
        y: ySD,
        text: 'S',
        anchor: 'middle',
        fontSize: 11,
        fontWeight: '700',
        maskW: 12,
        maskH: 13,
        residueIndex: rIdx,
      });
    } else if (code === 'D' || code === 'N') {
      bonds.push({ x1: xCA, y1: yCA, x2: xCB, y2: yCB, order: 1, residueIndex: rIdx });
      const xCG = xCB + dxs;
      const yCG = yCB + d * dys;
      bonds.push({ x1: xCB, y1: yCB, x2: xCG, y2: yCG, order: 1, residueIndex: rIdx });
      const xO1 = xCG + dxs;
      const yO1 = yCG - d * dys;
      const xO2 = xCG;
      const yO2 = yCG + d * L;
      bonds.push({ x1: xCG, y1: yCG, x2: xO1, y2: yO1, order: 2, residueIndex: rIdx });
      bonds.push({ x1: xCG, y1: yCG, x2: xO2, y2: yO2, order: 1, residueIndex: rIdx });
      labels.push({
        x: xO1 + 2,
        y: yO1,
        text: 'O',
        anchor: 'start',
        fontSize: 11,
        fontWeight: '700',
        maskW: 13,
        maskH: 13,
        residueIndex: rIdx,
      });
      const termGroup = code === 'N' ? 'NH₂' : pH > 4.0 ? 'O⁻' : 'OH';
      labels.push({
        x: xO2,
        y: yO2 + d * 6,
        text: termGroup,
        anchor: 'middle',
        fontSize: 11,
        fontWeight: '700',
        maskW: 24,
        maskH: 13,
        residueIndex: rIdx,
      });
    } else if (code === 'E' || code === 'Q') {
      bonds.push({ x1: xCA, y1: yCA, x2: xCB, y2: yCB, order: 1, residueIndex: rIdx });
      const xCG = xCB + dxs;
      const yCG = yCB + d * dys;
      const xCD = xCG;
      const yCD = yCG + d * L;
      bonds.push({ x1: xCB, y1: yCB, x2: xCG, y2: yCG, order: 1, residueIndex: rIdx });
      bonds.push({ x1: xCG, y1: yCG, x2: xCD, y2: yCD, order: 1, residueIndex: rIdx });
      const xO1 = xCD - dxs;
      const yO1 = yCD + d * dys;
      const xO2 = xCD + dxs;
      const yO2 = yCD + d * dys;
      bonds.push({ x1: xCD, y1: yCD, x2: xO1, y2: yO1, order: 2, residueIndex: rIdx });
      bonds.push({ x1: xCD, y1: yCD, x2: xO2, y2: yO2, order: 1, residueIndex: rIdx });
      labels.push({
        x: xO1 - 2,
        y: yO1 + d * 3,
        text: 'O',
        anchor: 'end',
        fontSize: 11,
        fontWeight: '700',
        maskW: 13,
        maskH: 13,
        residueIndex: rIdx,
      });
      const termGroup = code === 'Q' ? 'NH₂' : pH > 4.5 ? 'O⁻' : 'OH';
      labels.push({
        x: xO2 + 2,
        y: yO2 + d * 3,
        text: termGroup,
        anchor: 'start',
        fontSize: 11,
        fontWeight: '700',
        maskW: 24,
        maskH: 13,
        residueIndex: rIdx,
      });
    } else if (code === 'F' || code === 'Y') {
      const xB = xCA + 12;
      const yB = yCA + d * 13;
      const xG = xB;
      const yG = yB + d * 19;
      bonds.push({ x1: xCA, y1: yCA, x2: xB, y2: yB, order: 1, residueIndex: rIdx });
      bonds.push({ x1: xB, y1: yB, x2: xG, y2: yG, order: 1, residueIndex: rIdx });
      const rx = 15;
      const ry = 8.8;
      const ringPts = [
        { x: xG, y: yG },
        { x: xG + rx, y: yG + d * ry },
        { x: xG + rx, y: yG + d * 3 * ry },
        { x: xG, y: yG + d * 4 * ry },
        { x: xG - rx, y: yG + d * 3 * ry },
        { x: xG - rx, y: yG + d * ry },
      ];
      addRingPolygon(ringPts, [0, 2, 4], rIdx);
      if (code === 'Y') {
        const para = ringPts[3];
        const yOH = para.y + d * 18;
        bonds.push({ x1: para.x, y1: para.y, x2: para.x, y2: yOH, order: 1, residueIndex: rIdx });
        labels.push({
          x: para.x,
          y: yOH + d * 6,
          text: pH > 10.1 ? 'O⁻' : 'OH',
          anchor: 'middle',
          fontSize: 11,
          fontWeight: '700',
          maskW: 20,
          maskH: 13,
          residueIndex: rIdx,
        });
      }
    } else if (code === 'H') {
      const xB = xCA + 12;
      const yB = yCA + d * 13;
      const xG = xB;
      const yG = yB + d * 19;
      bonds.push({ x1: xCA, y1: yCA, x2: xB, y2: yB, order: 1, residueIndex: rIdx });
      bonds.push({ x1: xB, y1: yB, x2: xG, y2: yG, order: 1, residueIndex: rIdx });
      const p1 = { x: xG, y: yG };
      const p2 = { x: xG + 15, y: yG + d * 11 };
      const p3 = { x: xG + 10, y: yG + d * 28 };
      const p4 = { x: xG - 10, y: yG + d * 28 };
      const p5 = { x: xG - 15, y: yG + d * 11 };
      addRingPolygon([p1, p2, p3, p4, p5], [2, 4], rIdx);
      labels.push({
        x: p2.x + 2,
        y: p2.y,
        text: pH < 6.0 ? 'NH⁺' : 'NH',
        anchor: 'middle',
        fontSize: 9.5,
        fontWeight: '700',
        maskW: 19,
        maskH: 11,
        residueIndex: rIdx,
      });
      labels.push({
        x: p4.x,
        y: p4.y + d * 2,
        text: 'N',
        anchor: 'middle',
        fontSize: 10,
        fontWeight: '700',
        maskW: 11,
        maskH: 11,
        residueIndex: rIdx,
      });
    } else if (code === 'W') {
      const xB = xCA - 3;
      const yB = yCA + d * 16;
      const xG = xB;
      const yG = yB + d * 18;
      bonds.push({ x1: xCA, y1: yCA, x2: xB, y2: yB, order: 1, residueIndex: rIdx });
      bonds.push({ x1: xB, y1: yB, x2: xG, y2: yG, order: 1, residueIndex: rIdx });
      // Pyrrole 5-ring + fused Benzene 6-ring (Indole)
      const cGamma = { x: xG, y: yG };
      const cDelta1 = { x: xG - 13, y: yG + d * 14 };
      const nEps1 = { x: xG, y: yG + d * 29 };
      const f2 = { x: xG + 14, y: yG + d * 23 };
      const f1 = { x: xG + 14, y: yG + d * 5 };
      addRingPolygon([cGamma, cDelta1, nEps1, f2, f1], [0], rIdx);
      labels.push({
        x: nEps1.x - 2,
        y: nEps1.y + d * 3,
        text: 'NH',
        anchor: 'middle',
        fontSize: 9.5,
        fontWeight: '700',
        maskW: 17,
        maskH: 11,
        residueIndex: rIdx,
      });
      // Fused benzene ring on right side of f1-f2
      const b1 = { x: xG + 28, y: yG - d * 3 };
      const b2 = { x: xG + 42, y: yG + d * 5 };
      const b3 = { x: xG + 42, y: yG + d * 23 };
      const b4 = { x: xG + 28, y: yG + d * 31 };
      addRingPolygon([f1, b1, b2, b3, b4, f2], [1, 3, 5], rIdx);
    } else if (code === 'P') {
      // 5-membered pyrrolidine ring closing onto backbone N
      const pBeta = { x: xCA + 4, y: yCA + d * 21 };
      const pGamma = { x: (xN + xCA) / 2, y: yCA + d * 31 };
      const pDelta = { x: xN - 4, y: yCA + d * 16 };
      bonds.push({ x1: xCA, y1: yCA, x2: pBeta.x, y2: pBeta.y, order: 1, residueIndex: rIdx });
      bonds.push({ x1: pBeta.x, y1: pBeta.y, x2: pGamma.x, y2: pGamma.y, order: 1, residueIndex: rIdx });
      bonds.push({ x1: pGamma.x, y1: pGamma.y, x2: pDelta.x, y2: pDelta.y, order: 1, residueIndex: rIdx });
      bonds.push({ x1: pDelta.x, y1: pDelta.y, x2: xN, y2: yN, order: 1, residueIndex: rIdx });
    } else if (code === 'K') {
      const p1 = { x: xCA, y: yCA + d * 19 };
      const p2 = { x: xCA + 15, y: yCA + d * 29 };
      const p3 = { x: xCA, y: yCA + d * 39 };
      const p4 = { x: xCA + 15, y: yCA + d * 49 };
      const p5 = { x: xCA + 15, y: yCA + d * 67 };
      bonds.push({ x1: xCA, y1: yCA, x2: p1.x, y2: p1.y, order: 1, residueIndex: rIdx });
      bonds.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, order: 1, residueIndex: rIdx });
      bonds.push({ x1: p2.x, y1: p2.y, x2: p3.x, y2: p3.y, order: 1, residueIndex: rIdx });
      bonds.push({ x1: p3.x, y1: p3.y, x2: p4.x, y2: p4.y, order: 1, residueIndex: rIdx });
      bonds.push({ x1: p4.x, y1: p4.y, x2: p5.x, y2: p5.y, order: 1, residueIndex: rIdx });
      labels.push({
        x: p5.x,
        y: p5.y + d * 6,
        text: pH < 10.5 ? 'NH₃⁺' : 'NH₂',
        anchor: 'middle',
        fontSize: 11,
        fontWeight: '700',
        maskW: 32,
        maskH: 13,
        residueIndex: rIdx,
      });
    } else if (code === 'R') {
      const p1 = { x: xCA, y: yCA + d * 18 };
      const p2 = { x: xCA + 15, y: yCA + d * 27 };
      const p3 = { x: xCA, y: yCA + d * 36 };
      const pNE = { x: xCA + 15, y: yCA + d * 46 };
      const pCZ = { x: xCA + 15, y: yCA + d * 64 };
      const pNH1 = { x: xCA, y: yCA + d * 75 };
      const pNH2 = { x: xCA + 30, y: yCA + d * 75 };
      bonds.push({ x1: xCA, y1: yCA, x2: p1.x, y2: p1.y, order: 1, residueIndex: rIdx });
      bonds.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, order: 1, residueIndex: rIdx });
      bonds.push({ x1: p2.x, y1: p2.y, x2: p3.x, y2: p3.y, order: 1, residueIndex: rIdx });
      bonds.push({ x1: p3.x, y1: p3.y, x2: pNE.x, y2: pNE.y, order: 1, residueIndex: rIdx });
      bonds.push({ x1: pNE.x, y1: pNE.y, x2: pCZ.x, y2: pCZ.y, order: 1, residueIndex: rIdx });
      bonds.push({ x1: pCZ.x, y1: pCZ.y, x2: pNH1.x, y2: pNH1.y, order: 2, residueIndex: rIdx });
      bonds.push({ x1: pCZ.x, y1: pCZ.y, x2: pNH2.x, y2: pNH2.y, order: 1, residueIndex: rIdx });
      labels.push({
        x: pNE.x + 2,
        y: pNE.y,
        text: 'NH',
        anchor: 'middle',
        fontSize: 10,
        fontWeight: '700',
        maskW: 18,
        maskH: 12,
        residueIndex: rIdx,
      });
      labels.push({
        x: pNH1.x - 2,
        y: pNH1.y + d * 5,
        text: pH < 12.0 ? 'NH₂⁺' : 'NH',
        anchor: 'end',
        fontSize: 10.5,
        fontWeight: '700',
        maskW: 28,
        maskH: 13,
        residueIndex: rIdx,
      });
      labels.push({
        x: pNH2.x + 2,
        y: pNH2.y + d * 5,
        text: 'NH₂',
        anchor: 'start',
        fontSize: 10.5,
        fontWeight: '700',
        maskW: 24,
        maskH: 13,
        residueIndex: rIdx,
      });
    }

    // Residue Position & Code Tag (opposite to carbonyl or near outer tip)
    if (showResidueLabels) {
      const codeStr = formatResidueLabel(residue, labelFormat);
      labels.push({
        x: xCA,
        y: yCA - d * 24,
        text: `${residue.index}·${codeStr}`,
        anchor: 'middle',
        fontSize: 9.5,
        fontWeight: '700',
        maskW: 36,
        maskH: 12,
        residueIndex: rIdx,
        isResidueTag: true,
      });
    }

    residueBoxes.push({
      residue,
      x: xN - 10,
      y: yRow - 118,
      width: 3 * dx + 16,
      height: 236,
      caX: xCA,
      caY: yCA,
      dir: d,
    });
  }

  // Disulfide bridges between paired Cysteines
  const disulfideBridges: ChemicalStructureLayout['disulfideBridges'] = [];
  for (const [idxA, idxB] of disulfidePairs) {
    const sA = cysSulfurCoords.get(idxA);
    const sB = cysSulfurCoords.get(idxB);
    if (sA && sB) {
      const midX = (sA.x + sB.x) / 2;
      const midY = Math.min(sA.y, sB.y) - 34;
      disulfideBridges.push({
        pathD: `M ${sA.x} ${sA.y} Q ${midX} ${midY} ${sB.x} ${sB.y}`,
        midX,
        midY: midY + 12,
        fromIndex: idxA,
        toIndex: idxB,
      });
    }
  }

  return {
    width,
    height,
    bonds,
    labels,
    residueBoxes,
    rowConnectors,
    disulfideBridges,
  };
}

/**
 * Generates a standalone publication-grade monochrome black SVG string of the peptide's
 * linear 2D chemical structure.
 */
export function buildLinearChemicalStructureSvg(params: {
  language: Language;
  residues: ParsedResidue[];
  biophysics: PeptideBiophysicalProperties;
  pH: number;
  nTerm: NTerminalMod;
  cTerm: CTerminalMod;
  labelFormat: LabelFormat;
  titleText?: string;
  wrapMode?: ChemicalWrapMode;
  residuesPerRow?: number;
  showResidueLabels?: boolean;
  showExplicitBackboneAtoms?: boolean;
  showDisulfideBridges?: boolean;
  includeChrome?: boolean;
}): string {
  const {
    language,
    residues,
    biophysics,
    pH,
    nTerm,
    cTerm,
    labelFormat,
    titleText,
    wrapMode = 'wrapped',
    residuesPerRow = 8,
    showResidueLabels = true,
    showExplicitBackboneAtoms = false,
    showDisulfideBridges = true,
    includeChrome = true,
  } = params;

  const isEn = language === 'en';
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
  const totalW = layout.width;
  const totalH = layout.height + headerH + footerH;

  const bondsMarkup = layout.bonds
    .map((b) => {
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
        return `<line x1="${b.x1.toFixed(1)}" y1="${b.y1.toFixed(1)}" x2="${b.x2.toFixed(1)}" y2="${b.y2.toFixed(1)}" stroke="#000000" stroke-width="1.8" stroke-linecap="round" /><line x1="${sx1.toFixed(1)}" y1="${sy1.toFixed(1)}" x2="${sx2.toFixed(1)}" y2="${sy2.toFixed(1)}" stroke="#000000" stroke-width="1.5" stroke-linecap="round" />`;
      }

      if (b.order === 2) {
        const off = 2.1;
        return `<line x1="${(b.x1 + nx * off).toFixed(1)}" y1="${(b.y1 + ny * off).toFixed(1)}" x2="${(b.x2 + nx * off).toFixed(1)}" y2="${(b.y2 + ny * off).toFixed(1)}" stroke="#000000" stroke-width="1.75" stroke-linecap="round" /><line x1="${(b.x1 - nx * off).toFixed(1)}" y1="${(b.y1 - ny * off).toFixed(1)}" x2="${(b.x2 - nx * off).toFixed(1)}" y2="${(b.y2 - ny * off).toFixed(1)}" stroke="#000000" stroke-width="1.75" stroke-linecap="round" />`;
      }

      return `<line x1="${b.x1.toFixed(1)}" y1="${b.y1.toFixed(1)}" x2="${b.x2.toFixed(1)}" y2="${b.y2.toFixed(1)}" stroke="#000000" stroke-width="1.85" stroke-linecap="round" />`;
    })
    .join('\n    ');

  const connectorsMarkup = layout.rowConnectors
    .map(
      (rc) =>
        `<path d="${rc.pathD}" fill="none" stroke="#000000" stroke-width="1.35" stroke-dasharray="5 4" />`
    )
    .join('\n    ');

  const disulfidesMarkup = layout.disulfideBridges
    .map(
      (ss) =>
        `<path d="${ss.pathD}" fill="none" stroke="#000000" stroke-width="1.5" stroke-dasharray="4 3" /><rect x="${(
          ss.midX - 20
        ).toFixed(1)}" y="${(ss.midY - 8).toFixed(1)}" width="40" height="15" rx="3" fill="#FFFFFF" stroke="#000000" stroke-width="1" /><text x="${ss.midX.toFixed(
          1
        )}" y="${(ss.midY + 2.5).toFixed(
          1
        )}" text-anchor="middle" fill="#000000" font-family="'JetBrains Mono', monospace" font-size="9" font-weight="700">–S–S–</text>`
    )
    .join('\n    ');

  const labelsMarkup = layout.labels
    .map((lbl) => {
      const mw = lbl.maskW ?? 16;
      const mh = lbl.maskH ?? 14;
      const maskX =
        lbl.anchor === 'start'
          ? lbl.x - 2
          : lbl.anchor === 'end'
          ? lbl.x - mw + 2
          : lbl.x - mw / 2;
      const maskY = lbl.y - mh / 2;
      return `<rect x="${maskX.toFixed(1)}" y="${maskY.toFixed(1)}" width="${mw}" height="${mh}" fill="#FFFFFF" rx="2" /><text x="${lbl.x.toFixed(
        1
      )}" y="${lbl.y.toFixed(1)}" text-anchor="${
        lbl.anchor || 'middle'
      }" dominant-baseline="central" fill="#000000" font-family="'JetBrains Mono', monospace" font-size="${
        lbl.fontSize || 11
      }" font-weight="${lbl.fontWeight || '700'}">${escapeXmlText(lbl.text)}</text>`;
    })
    .join('\n    ');

  const figTitle =
    titleText ||
    (isEn
      ? 'Linear 2D Chemical Structure'
      : 'Estrutura Química Linear 2D');
  const subText = isEn
    ? `Linear Primary Structure · ${biophysics.length} Residues · MW: ${biophysics.molecularWeightDa.toFixed(
        1
      )} Da · pH ${pH.toFixed(1)} · Net Charge: ${
        biophysics.netChargeAtPh > 0 ? '+' : ''
      }${biophysics.netChargeAtPh.toFixed(2)}`
    : `Estrutura Primária Linear · ${biophysics.length} Resíduos · Massa: ${biophysics.molecularWeightDa.toFixed(
        1
      )} Da · pH ${pH.toFixed(1)} · Carga Líquida: ${
        biophysics.netChargeAtPh > 0 ? '+' : ''
      }${biophysics.netChargeAtPh.toFixed(2)}`;

  const footerText = isEn
    ? 'PeptiDraw Studio · IUPAC-IUBMB & ACS 1996 Skeletal Chemical Formula'
    : 'PeptiDraw Studio · Fórmula Estrutural Química IUPAC-IUBMB & ACS 1996';

  if (!includeChrome) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const b of layout.bonds) {
      if (b.x1 < minX) minX = b.x1;
      if (b.x2 < minX) minX = b.x2;
      if (b.y1 < minY) minY = b.y1;
      if (b.y2 < minY) minY = b.y2;
      if (b.x1 > maxX) maxX = b.x1;
      if (b.x2 > maxX) maxX = b.x2;
      if (b.y1 > maxY) maxY = b.y1;
      if (b.y2 > maxY) maxY = b.y2;
    }
    for (const lbl of layout.labels) {
      const hw = (lbl.maskW ?? 18) / 2 + 4;
      const hh = (lbl.maskH ?? 14) / 2 + 3;
      const lx1 = lbl.anchor === 'start' ? lbl.x - 2 : lbl.anchor === 'end' ? lbl.x - hw * 2 : lbl.x - hw;
      const lx2 = lbl.anchor === 'start' ? lbl.x + hw * 2 : lbl.anchor === 'end' ? lbl.x + 2 : lbl.x + hw;
      if (lx1 < minX) minX = lx1;
      if (lx2 > maxX) maxX = lx2;
      if (lbl.y - hh < minY) minY = lbl.y - hh;
      if (lbl.y + hh > maxY) maxY = lbl.y + hh;
    }
    const pad = 10;
    const vx = Number.isFinite(minX) ? Math.max(0, Math.floor(minX - pad)) : 0;
    const vy = Number.isFinite(minY) ? Math.max(0, Math.floor(minY - pad)) : 0;
    const vw = Number.isFinite(maxX) ? Math.max(100, Math.ceil(maxX - minX + pad * 2)) : layout.width;
    const vh = Number.isFinite(maxY) ? Math.max(60, Math.ceil(maxY - minY + pad * 2)) : layout.height;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${vw}" height="${vh}">
  <g>
    ${connectorsMarkup}
    ${bondsMarkup}
    ${disulfidesMarkup}
    ${labelsMarkup}
  </g>
</svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}">
  <rect width="${totalW}" height="${totalH}" fill="#FFFFFF" />
  <g transform="translate(32, 32)">
    <text x="0" y="0" fill="#000000" font-family="'Inter', system-ui, sans-serif" font-size="18" font-weight="700">${escapeXmlText(figTitle)}</text>
    <text x="0" y="20" fill="#000000" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="500">${escapeXmlText(subText)}</text>
    <line x1="0" y1="30" x2="${totalW - 64}" y2="30" stroke="#000000" stroke-width="1" />
  </g>
  <g transform="translate(0, ${headerH})">
    ${connectorsMarkup}
    ${bondsMarkup}
    ${disulfidesMarkup}
    ${labelsMarkup}
  </g>
  <g transform="translate(32, ${totalH - 20})">
    <line x1="0" y1="-14" x2="${totalW - 64}" y2="-14" stroke="#000000" stroke-width="0.8" />
    <text x="0" y="0" fill="#000000" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="600">${escapeXmlText(footerText)}</text>
  </g>
</svg>`;
}

export interface PresentAminoAcidSummary {
  code1: string;
  code3: string;
  info: AminoAcidInfo;
  count: number;
  percentage: number;
  positions: number[];
  sideChainChargeAtPh: number;
  colorStyle: { fill: string; border: string; text: string };
}

/**
 * Returns ONLY the amino acids present (count >= 1) in the provided peptide sequence,
 * ordered along the thermodynamic acidity gradient from warmest (most acidic) to coolest (most basic).
 */
export function getPresentAminoAcidsSummary(
  residues: ParsedResidue[],
  colorScheme: ColorSchemeId,
  pH: number
): PresentAminoAcidSummary[] {
  const orderedAAs = Object.values(AMINO_ACIDS).sort(
    (a, b) => a.acidityScore - b.acidityScore
  );
  const total = Math.max(1, residues.length);
  const result: PresentAminoAcidSummary[] = [];

  for (const aa of orderedAAs) {
    const matching = residues.filter((r) => r.code1 === aa.code1);
    if (matching.length === 0) continue;

    const dummyRes: ParsedResidue = {
      index: matching[0].index,
      code1: aa.code1,
      code3: aa.code3,
      info: aa,
    };

    result.push({
      code1: aa.code1,
      code3: aa.code3,
      info: aa,
      count: matching.length,
      percentage: Math.round((matching.length / total) * 100),
      positions: matching.map((r) => r.index),
      sideChainChargeAtPh: calculateResidueSideChainCharge(aa.code1, pH),
      colorStyle: getResidueColorStyle(dummyRes, colorScheme, pH),
    });
  }

  return result;
}

export interface ScientificReferenceItem {
  id: string;
  badgePt: string;
  badgeEn: string;
  year: string;
  authors: string;
  titleCitation: string;
  journal: string;
  volumePages: string;
  scopePt: string;
  scopeEn: string;
  doi: string;
  url: string;
}

export const APP_CREATOR_INFO = {
  appName: 'PeptiDraw Studio — Peptide Illustrator',
  creatorName: 'Ana Roberta Pereira Johnson dos Anjos',
  citationAuthor: 'Johnson dos Anjos, A. R. P.',
  bibtexAuthor: '{Johnson dos Anjos}, Ana Roberta Pereira',
  orcid: '0009-0001-2080-9259',
  orcidUrl: 'https://orcid.org/0009-0001-2080-9259',
  platform: 'Google AI Studio',
  version: 'v1.0.0',
  doi: '10.5281/zenodo.24663500',
  doiUrl: 'https://doi.org/10.5281/zenodo.24663500',
  appUrl: 'https://peptidraw-studio-peptide-illustrator-arpja.ai.studio/',
} as const;

export const SCIENTIFIC_REFERENCES: ScientificReferenceItem[] = [
  {
    id: '01',
    badgePt: '01 · Nomenclatura 1L / 3L',
    badgeEn: '01 · 1L / 3L Nomenclature',
    year: '1984',
    authors: 'IUPAC-IUB Joint Commission on Biochemical Nomenclature (JCBN)',
    titleCitation: 'Nomenclature and Symbolism for Amino Acids and Peptides.',
    journal: 'Eur. J. Biochem.',
    volumePages: '138(1), 9–37',
    scopePt: 'Códigos de 1 e 3 Letras, Modificações Terminais e Numeração Sequencial',
    scopeEn: '1-Letter & 3-Letter Codes, Terminal Modifications, and Sequence Numbering',
    doi: '10.1111/j.1432-1033.1984.tb07877.x',
    url: 'https://doi.org/10.1111/j.1432-1033.1984.tb07877.x',
  },
  {
    id: '02',
    badgePt: '02 · Escala pKa & Ponto Isoelétrico (pI)',
    badgeEn: '02 · pKa Scale & Isoelectric Point (pI)',
    year: '1993',
    authors: 'Bjellqvist, B., Hughes, G. J., Pasquali, C., Paquet, N., Ravier, F., Sanchez, J.-C., Frutiger, S., & Hochstrasser, D.',
    titleCitation:
      'The focusing positions of polypeptides in immobilized pH gradients can be predicted from their amino acid sequences.',
    journal: 'Electrophoresis',
    volumePages: '14(1), 1023–1031',
    scopePt: 'Constantes de Dissociação pKa e Gradiente Cromático Ácido-Base (Quente → Frio)',
    scopeEn: 'Dissociation Constants pKa and Warm-to-Cool Acid-Base Chromatic Gradient',
    doi: '10.1002/elps.11501401163',
    url: 'https://doi.org/10.1002/elps.11501401163',
  },
  {
    id: '03',
    badgePt: '03 · Titulação Eletrostática',
    badgeEn: '03 · Electrostatic Titration',
    year: '2001',
    authors: 'Po, H. N., & Senozan, N. M.',
    titleCitation: 'The Henderson-Hasselbalch Equation: Its History and Limitations.',
    journal: 'J. Chem. Educ.',
    volumePages: '78(11), 1499–1503',
    scopePt: 'Curva de Titulação de Carga Líquida (pH 1,0–13,0) e Estado de Protonação',
    scopeEn: 'Net Charge Titration Curve (pH 1.0–13.0) and Protonation States',
    doi: '10.1021/ed078p1499',
    url: 'https://doi.org/10.1021/ed078p1499',
  },
  {
    id: '04',
    badgePt: '04 · Hidropatia GRAVY',
    badgeEn: '04 · GRAVY Hydropathy',
    year: '1982',
    authors: 'Kyte, J., & Doolittle, R. F.',
    titleCitation: 'A simple method for displaying the hydropathic character of a protein.',
    journal: 'J. Mol. Biol.',
    volumePages: '157(1), 105–132',
    scopePt: 'Índice de Hidropatia Média GRAVY e Escala Kyte-Doolittle (−4,5 a +4,5)',
    scopeEn: 'Grand Average of Hydropathy (GRAVY) and Kyte-Doolittle Scale (−4.5 to +4.5)',
    doi: '10.1016/0022-2836(82)90515-0',
    url: 'https://doi.org/10.1016/0022-2836(82)90515-0',
  },
  {
    id: '05',
    badgePt: '05 · Roda Helicoidal & Momento <μH>',
    badgeEn: '05 · Helical Wheel & Moment <μH>',
    year: '1967 / 1982',
    authors: 'Schiffer, M. & Edmundson, A. B. (1967) · Eisenberg, D., Weiss, R. M., & Terwilliger, T. C. (1982)',
    titleCitation:
      'Use of helical wheels to represent the structures of proteins (Biophys. J., 7, 121–135) & The helical hydrophobic moment (Nature, 299, 371–374).',
    journal: 'Biophys. J. / Nature',
    volumePages: '7, 121–135 / 299, 371–374',
    scopePt: 'Projeção Axial de α-Hélice (100°/resíduo) e Vetor Momento Hidrofóbico <μH>',
    scopeEn: 'Axial α-Helix Projection (100°/residue) and Hydrophobic Moment Vector <μH>',
    doi: '10.1038/299371a0',
    url: 'https://doi.org/10.1038/299371a0',
  },
  {
    id: '06',
    badgePt: '06 · Extinção Molar ε280 & Índice Alifático',
    badgeEn: '06 · Molar Extinction ε280 & Aliphatic Index',
    year: '1980 / 1995',
    authors: 'Pace, C. N., Vajdos, F., Fee, L., Grimsley, G., & Gray, T. (1995) · Ikai, A. (1980) · Gasteiger, E. et al. (2005)',
    titleCitation:
      'How to measure and predict the molar absorption coefficient of a protein (Protein Sci., 4, 2411–2423) & Thermostability and aliphatic index of globular proteins (J. Biochem., 88, 1895–1898).',
    journal: 'Protein Sci. / J. Biochem.',
    volumePages: '4, 2411–2423 / 88, 1895–1898',
    scopePt: 'Absorbância UV em 280 nm (Trp, Tyr, Cistina) e Índice Alifático',
    scopeEn: 'UV Absorbance at 280 nm (Trp, Tyr, Cystine) and Aliphatic Index',
    doi: '10.1002/pro.5560041120',
    url: 'https://doi.org/10.1002/pro.5560041120',
  },
];

/**
 * Packs one or more JPEG-encoded page images into a standards-compliant ISO-32000 PDF 1.4
 * multi-page document (A4 portrait: 595.28 x 841.89 pt) with accurate xref byte offsets.
 */
export function encodeJpegCanvasesToPdf(
  pages: { jpegBytes: Uint8Array; widthPx: number; heightPx: number }[]
): Uint8Array {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let currentOffset = 0;

  const pushString = (str: string) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    currentOffset += bytes.length;
  };

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    currentOffset += bytes.length;
  };

  const numPages = pages.length;
  const totalObjects = 2 + numPages * 3;
  const offsets: number[] = new Array(totalObjects + 1).fill(0);

  // PDF Header with binary comment marker
  pushString('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  // Object 1: Catalog
  offsets[1] = currentOffset;
  pushString('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // Object 2: Pages
  const kidsRefs = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  offsets[2] = currentOffset;
  pushString(
    `2 0 obj\n<< /Type /Pages /Kids [ ${kidsRefs} ] /Count ${numPages} >>\nendobj\n`
  );

  const pageWidthPt = 595.28;
  const pageHeightPt = 841.89;

  for (let i = 0; i < numPages; i++) {
    const page = pages[i];
    const pageObjId = 3 + i * 3;
    const contentObjId = 4 + i * 3;
    const imgObjId = 5 + i * 3;

    // Page Object
    offsets[pageObjId] = currentOffset;
    pushString(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt} ${pageHeightPt}] /Resources << /XObject << /Im${i} ${imgObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );

    // Content Stream Object
    const contentStream = `q ${pageWidthPt} 0 0 ${pageHeightPt} 0 0 cm /Im${i} Do Q\n`;
    offsets[contentObjId] = currentOffset;
    pushString(
      `${contentObjId} 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
    );

    // JPEG Image XObject (/DCTDecode)
    offsets[imgObjId] = currentOffset;
    pushString(
      `${imgObjId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${page.widthPx} /Height ${page.heightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpegBytes.length} >>\nstream\n`
    );
    pushBytes(page.jpegBytes);
    pushString('\nendstream\nendobj\n');
  }

  // Cross-reference table (xref)
  const xrefOffset = currentOffset;
  pushString(`xref\n0 ${totalObjects + 1}\n`);
  pushString('0000000000 65535 f \n');
  for (let objId = 1; objId <= totalObjects; objId++) {
    const padded = String(offsets[objId]).padStart(10, '0');
    pushString(`${padded} 00000 n \n`);
  }

  // Trailer
  pushString(
    `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  // Concatenate all chunks
  const output = new Uint8Array(currentOffset);
  let writePos = 0;
  for (const chunk of chunks) {
    output.set(chunk, writePos);
    writePos += chunk.length;
  }

  return output;
}

/**
 * Encodes raw RGBA pixel data (from Canvas 2D ImageData) into an uncompressed 24-bit RGB
 * Baseline TIFF 6.0 binary (little-endian "II") with embedded XResolution / YResolution DPI tags.
 * Ideal for scientific journals, manuscripts, and academic publications requiring .tif/.tiff figures.
 */
export function encodeRgbaToBaselineTiff(
  rgba: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  dpi = 300
): Uint8Array {
  const numPixels = width * height;
  const rgbByteLength = numPixels * 3;
  const headerAndIfdSize = 180; // 8-byte header + 2-byte count + 12*12 IFD + 4-byte nextIFD + 6-byte BitsPerSample + 16-byte X/Y rational
  const buffer = new ArrayBuffer(headerAndIfdSize + rgbByteLength);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // 1. TIFF Little-Endian Header ("II", magic 42, first IFD offset 8)
  view.setUint8(0, 0x49); // 'I'
  view.setUint8(1, 0x49); // 'I'
  view.setUint16(2, 42, true);
  view.setUint32(4, 8, true);

  // 2. IFD Entry Count = 12 tags (sorted in ascending order by tag ID)
  const numEntries = 12;
  view.setUint16(8, numEntries, true);

  let entryOffset = 10;
  const writeIfdEntry = (tag: number, type: number, count: number, valueOrOffset: number) => {
    view.setUint16(entryOffset, tag, true);
    view.setUint16(entryOffset + 2, type, true);
    view.setUint32(entryOffset + 4, count, true);
    if (type === 3 && count === 1) {
      // SHORT (2 bytes) left-justified in 4-byte value field
      view.setUint16(entryOffset + 8, valueOrOffset, true);
      view.setUint16(entryOffset + 10, 0, true);
    } else {
      view.setUint32(entryOffset + 8, valueOrOffset, true);
    }
    entryOffset += 12;
  };

  // Tag 256: ImageWidth (LONG)
  writeIfdEntry(256, 4, 1, width);
  // Tag 257: ImageLength (LONG)
  writeIfdEntry(257, 4, 1, height);
  // Tag 258: BitsPerSample (SHORT x 3 -> offset 158)
  writeIfdEntry(258, 3, 3, 158);
  // Tag 259: Compression (SHORT = 1, Uncompressed)
  writeIfdEntry(259, 3, 1, 1);
  // Tag 262: PhotometricInterpretation (SHORT = 2, RGB)
  writeIfdEntry(262, 3, 1, 2);
  // Tag 273: StripOffsets (LONG = 180)
  writeIfdEntry(273, 4, 1, headerAndIfdSize);
  // Tag 277: SamplesPerPixel (SHORT = 3)
  writeIfdEntry(277, 3, 1, 3);
  // Tag 278: RowsPerStrip (LONG = height)
  writeIfdEntry(278, 4, 1, height);
  // Tag 279: StripByteCounts (LONG = rgbByteLength)
  writeIfdEntry(279, 4, 1, rgbByteLength);
  // Tag 282: XResolution (RATIONAL -> offset 164)
  writeIfdEntry(282, 5, 1, 164);
  // Tag 283: YResolution (RATIONAL -> offset 172)
  writeIfdEntry(283, 5, 1, 172);
  // Tag 296: ResolutionUnit (SHORT = 2, Inch / DPI)
  writeIfdEntry(296, 3, 1, 2);

  // Next IFD Offset = 0 (single image)
  view.setUint32(154, 0, true);

  // BitsPerSample values [8, 8, 8] at offset 158
  view.setUint16(158, 8, true);
  view.setUint16(160, 8, true);
  view.setUint16(162, 8, true);

  // XResolution rational [dpi, 1] at offset 164
  const cleanDpi = Math.max(72, Math.round(dpi));
  view.setUint32(164, cleanDpi, true);
  view.setUint32(168, 1, true);

  // YResolution rational [dpi, 1] at offset 172
  view.setUint32(172, cleanDpi, true);
  view.setUint32(176, 1, true);

  // 3. Convert RGBA pixels to 24-bit RGB (compositing over white background if alpha < 255)
  let dst = headerAndIfdSize;
  for (let i = 0; i < numPixels; i++) {
    const src = i * 4;
    const r = rgba[src];
    const g = rgba[src + 1];
    const b = rgba[src + 2];
    const a = rgba[src + 3];
    if (a === 255) {
      bytes[dst] = r;
      bytes[dst + 1] = g;
      bytes[dst + 2] = b;
    } else if (a === 0) {
      bytes[dst] = 255;
      bytes[dst + 1] = 255;
      bytes[dst + 2] = 255;
    } else {
      const alpha = a / 255;
      const inv = 1 - alpha;
      bytes[dst] = Math.round(r * alpha + 255 * inv);
      bytes[dst + 1] = Math.round(g * alpha + 255 * inv);
      bytes[dst + 2] = Math.round(b * alpha + 255 * inv);
    }
    dst += 3;
  }

  return bytes;
}




