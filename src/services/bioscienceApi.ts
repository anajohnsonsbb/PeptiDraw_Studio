export async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  maxRetries = 3,
  baseDelayMs = 600
): Promise<Response> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const response = await fetch(url, options);
    if (response.ok) {
      return response;
    }
    if (
      (response.status === 429 || response.status >= 500) &&
      attempt < maxRetries
    ) {
      const retryAfter = Number(response.headers.get('Retry-After'));
      const delay =
        !Number.isNaN(retryAfter) && retryAfter > 0
          ? retryAfter * 1000
          : baseDelayMs * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delay));
      continue;
    }
    const errorBody = await response.text().catch(() => '');
    throw new Error(
      `HTTP ${response.status} (${response.statusText}) de ${url}: ${errorBody.slice(0, 240)}`
    );
  }
  throw new Error(`Tentativas esgotadas para ${url}`);
}

export interface UniProtPeptideFeature {
  type: string;
  description: string;
  start: number;
  end: number;
  sequenceSlice?: string;
}

export interface UniProtEntrySummary {
  accession: string;
  id: string;
  proteinName: string;
  geneName: string;
  organismName: string;
  sequence: string;
  length: number;
  functionText: string;
  subcellularLocation: string;
  features: UniProtPeptideFeature[];
  pdbIds: string[];
  uniprotUrl: string;
}

export interface AlphaFoldPredictionSummary {
  entryId: string;
  uniprotAccession: string;
  gene: string;
  meanPlddt: number;
  fractionVeryHigh: number;
  fractionConfident: number;
  fractionLow: number;
  fractionVeryLow: number;
  cifUrl: string;
  pdbUrl: string;
  paeImageUrl: string;
  alphafoldUrl: string;
}

/**
 * Fetches curated sequence, mature peptide chains, disulfide bridges, and functional annotations from UniProtKB.
 */
export async function fetchUniProtEntry(accessionOrQuery: string): Promise<UniProtEntrySummary> {
  const clean = accessionOrQuery.trim().toUpperCase();
  const isAccession = /^[OPQ][0-9][A-Z0-9]{3}[0-9]|[A-NR-Z][0-9]([A-Z][A-Z0-9]{2}[0-9]){1,2}$/i.test(clean);

  let data: any;
  if (isAccession) {
    const res = await fetchWithRetry(`https://rest.uniprot.org/uniprotkb/${clean}.json`);
    data = await res.json();
  } else {
    const searchUrl = `https://rest.uniprot.org/uniprotkb/search?query=${encodeURIComponent(
      clean
    )}+AND+reviewed:true&size=1&format=json`;
    const res = await fetchWithRetry(searchUrl);
    const json = await res.json();
    if (!json.results || json.results.length === 0) {
      throw new Error(`Nenhum registro UniProtKB revisado encontrado para "${accessionOrQuery}".`);
    }
    data = json.results[0];
  }

  const accession: string = data.primaryAccession || clean;
  const id: string = data.uniProtkbId || accession;
  const proteinName: string =
    data.proteinDescription?.recommendedName?.fullName?.value ||
    data.proteinDescription?.submissionNames?.[0]?.fullName?.value ||
    'Proteína / Peptídeo UniProt';
  const geneName: string = data.genes?.[0]?.geneName?.value || 'N/D';
  const organismName: string = data.organism?.scientificName || 'Organismo desconhecido';
  const sequence: string = data.sequence?.value || '';
  const length: number = data.sequence?.length || sequence.length;

  let functionText = '';
  let subcellularLocation = '';
  if (Array.isArray(data.comments)) {
    const fnComment = data.comments.find((c: any) => c.commentType === 'FUNCTION');
    if (fnComment?.texts?.[0]?.value) {
      functionText = fnComment.texts[0].value;
    }
    const locComment = data.comments.find((c: any) => c.commentType === 'SUBCELLULAR LOCATION');
    if (locComment?.subcellularLocations?.[0]?.location?.value) {
      subcellularLocation = locComment.subcellularLocations[0].location.value;
    }
  }

  const features: UniProtPeptideFeature[] = [];
  if (Array.isArray(data.features)) {
    for (const f of data.features) {
      const start = f.location?.start?.value;
      const end = f.location?.end?.value;
      if (
        typeof start === 'number' &&
        typeof end === 'number' &&
        ['Peptide', 'Chain', 'Propeptide', 'Active site', 'Binding site', 'Disulfide bond', 'Domain', 'Helix', 'Beta strand'].includes(
          f.type
        )
      ) {
        features.push({
          type: f.type,
          description: f.description || f.type,
          start,
          end,
          sequenceSlice:
            start >= 1 && end <= sequence.length ? sequence.slice(start - 1, end) : undefined,
        });
      }
    }
  }

  const pdbIds: string[] = [];
  if (Array.isArray(data.uniProtKBCrossReferences)) {
    for (const xref of data.uniProtKBCrossReferences) {
      if (xref.database === 'PDB' && xref.id) {
        pdbIds.push(xref.id);
      }
    }
  }

  return {
    accession,
    id,
    proteinName,
    geneName,
    organismName,
    sequence,
    length,
    functionText,
    subcellularLocation,
    features,
    pdbIds: pdbIds.slice(0, 6),
    uniprotUrl: `https://www.uniprot.org/uniprotkb/${accession}/entry`,
  };
}

/**
 * Fetches AlphaFold DB structure prediction metadata and global pLDDT metrics.
 */
export async function fetchAlphaFoldSummary(
  uniprotAccession: string
): Promise<AlphaFoldPredictionSummary | null> {
  const clean = uniprotAccession.trim().toUpperCase();
  try {
    const res = await fetchWithRetry(`https://alphafold.ebi.ac.uk/api/prediction/${clean}`);
    const models = await res.json();
    const primary = Array.isArray(models) ? models[0] : null;
    if (!primary) return null;

    return {
      entryId: primary.entryId || `AF-${clean}-F1`,
      uniprotAccession: primary.uniprotAccession || clean,
      gene: primary.gene || '',
      meanPlddt: typeof primary.globalMetricValue === 'number' ? primary.globalMetricValue : 0,
      fractionVeryHigh:
        typeof primary.fractionPlddtVeryHigh === 'number' ? primary.fractionPlddtVeryHigh : 0,
      fractionConfident:
        typeof primary.fractionPlddtConfident === 'number' ? primary.fractionPlddtConfident : 0,
      fractionLow: typeof primary.fractionPlddtLow === 'number' ? primary.fractionPlddtLow : 0,
      fractionVeryLow:
        typeof primary.fractionPlddtVeryLow === 'number' ? primary.fractionPlddtVeryLow : 0,
      cifUrl: primary.cifUrl || '',
      pdbUrl: primary.pdbUrl || '',
      paeImageUrl: primary.paeImageUrl || '',
      alphafoldUrl: `https://alphafold.ebi.ac.uk/entry/${clean}`,
    };
  } catch {
    return null;
  }
}
