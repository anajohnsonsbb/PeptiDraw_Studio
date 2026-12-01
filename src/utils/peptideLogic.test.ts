import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AMINO_ACIDS,
  parsePeptideSequence,
  formatResidueLabel,
  calculatePeptideNetCharge,
  calculateIsoelectricPoint,
  calculateBiophysicalProperties,
  getResidueColorStyle,
  computePeptideLayout,
  buildChromaticMapSvg,
  computeChemicalStructureLayout,
  buildLinearChemicalStructureSvg,
  getPresentAminoAcidsSummary,
  SCIENTIFIC_REFERENCES,
  APP_CREATOR_INFO,
  encodeJpegCanvasesToPdf,
  encodeRgbaToBaselineTiff,
} from './peptideLogic';

test('parsePeptideSequence handles 1-letter IUPAC sequences accurately', () => {
  const res = parsePeptideSequence('HSQGTFTSDYSKYLDSRRAQDFVQWLMNT');
  assert.equal(res.residues.length, 29);
  assert.equal(res.detectedInputFormat, '1-letter');
  assert.equal(res.residues[0].code1, 'H');
  assert.equal(res.residues[0].code3, 'His');
  assert.equal(res.residues[8].code1, 'D');
  assert.equal(res.residues[8].code3, 'Asp');
  assert.equal(res.cleanSequence3.startsWith('His-Ser-Gln-Gly'), true);
});

test('parsePeptideSequence handles 3-letter hyphenated and space-separated sequences', () => {
  const res = parsePeptideSequence('Asp-Glu-Lys-Arg-His-Cys');
  assert.equal(res.detectedInputFormat, '3-letter');
  assert.equal(res.cleanSequence1, 'DEKRHC');
  assert.equal(res.cleanSequence3, 'Asp-Glu-Lys-Arg-His-Cys');
  assert.equal(res.residues.length, 6);
});

test('parsePeptideSequence handles FASTA formatted input with header', () => {
  const fasta = `>sp|P01275|GLUC_HUMAN Glucagon
HSQGTFTSDY
SKYLDSRRAQ`;
  const res = parsePeptideSequence(fasta);
  assert.equal(res.detectedInputFormat, 'fasta');
  assert.equal(res.fastaHeader, 'sp|P01275|GLUC_HUMAN Glucagon');
  assert.equal(res.cleanSequence1, 'HSQGTFTSDYSKYLDSRRAQ');
  assert.equal(res.residues.length, 20);
});

test('formatResidueLabel switches cleanly between 1-letter and 3-letter codes', () => {
  const parsed = parsePeptideSequence('DEKR');
  assert.equal(formatResidueLabel(parsed.residues[0], '1-letter'), 'D');
  assert.equal(formatResidueLabel(parsed.residues[0], '3-letter'), 'Asp');
  assert.equal(formatResidueLabel(parsed.residues[3], '1-letter'), 'R');
  assert.equal(formatResidueLabel(parsed.residues[3], '3-letter'), 'Arg');
});

test('warm-to-cool acidity color rule maps acidic residues to warm hues and basic to cool hues', () => {
  const parsed = parsePeptideSequence('DEHKR');
  const asp = parsed.residues[0]; // D - most acidic
  const glu = parsed.residues[1]; // E - acidic
  const his = parsed.residues[2]; // H - basic
  const lys = parsed.residues[3]; // K - basic
  const arg = parsed.residues[4]; // R - most basic

  assert.ok(asp.info.acidityScore < glu.info.acidityScore);
  assert.ok(glu.info.acidityScore < 0);
  assert.ok(his.info.acidityScore > 0);
  assert.ok(lys.info.acidityScore > his.info.acidityScore);
  assert.ok(arg.info.acidityScore > lys.info.acidityScore);

  const aspColor = getResidueColorStyle(asp, 'thermal_pka');
  const argColor = getResidueColorStyle(arg, 'thermal_pka');
  assert.equal(aspColor.fill, '#DC2626'); // Warm crimson red
  assert.equal(argColor.fill, '#3730A3'); // Cool deep indigo-blue
});

test('biophysical calculations compute accurate molecular weight, net charge, and pI', () => {
  // Poly-Asp-Glu acidic peptide vs Bradykinin (RPPGFSPFR) basic peptide
  const acidic = parsePeptideSequence('DDDDEEEE');
  const basic = parsePeptideSequence('RPPGFSPFR');

  const acidicProps = calculateBiophysicalProperties(acidic.residues, 7.4);
  const basicProps = calculateBiophysicalProperties(basic.residues, 7.4);

  assert.ok(acidicProps.netChargeAtPh < -6.5, 'Acidic peptide should carry strong negative charge at pH 7.4');
  assert.ok(acidicProps.isoelectricPoint < 4.2, 'Acidic peptide should have low pI');

  assert.ok(basicProps.netChargeAtPh > 1.5, 'Bradykinin should carry positive net charge at pH 7.4');
  assert.ok(basicProps.isoelectricPoint > 10.0, 'Bradykinin should have basic pI');
  assert.ok(basicProps.molecularWeightDa > 1050 && basicProps.molecularWeightDa < 1070);
});

test('computePeptideLayout generates valid coordinates and disulfide bridges across all 5 modes', () => {
  const oxytocin = parsePeptideSequence('CYIQNCPLG');
  const modes = ['zigzag', 'serpentine', 'helical_wheel', 'circular', 'ribbon_backbone'] as const;

  for (const mode of modes) {
    const geom = computePeptideLayout(oxytocin.residues, mode, 68, 10, true);
    assert.equal(geom.nodes.length, 9, `Mode ${mode} should produce 9 residue nodes`);
    // 8 backbone bonds + 1 disulfide bond between Cys1 and Cys6
    assert.equal(geom.bonds.length, 9, `Mode ${mode} should produce 8 backbone + 1 disulfide bond`);
    const disulfide = geom.bonds.find((b) => b.type === 'disulfide');
    assert.ok(disulfide, `Mode ${mode} should include Cys1-Cys6 disulfide bridge`);
    assert.equal(disulfide.fromIndex, 1);
    assert.equal(disulfide.toIndex, 6);
  }
});

test('buildChromaticMapSvg generates complete standalone SVG for all 20 amino acids in PT and EN', () => {
  const glucagon = parsePeptideSequence('HSQGTFTSDYSKYLDSRRAQDFVQWLMNT');
  const svgPt = buildChromaticMapSvg({
    language: 'pt',
    colorScheme: 'thermal_pka',
    pH: 7.4,
    residues: glucagon.residues,
    labelFormat: '3-letter',
  });
  assert.ok(svgPt.startsWith('<svg'));
  assert.ok(svgPt.includes('MAPA CROMÁTICO DOS 20 AMINOÁCIDOS'));
  assert.ok(svgPt.includes('Ácido Aspártico'));
  assert.ok(svgPt.includes('3× (Asp/D)'));

  const svgEn = buildChromaticMapSvg({
    language: 'en',
    colorScheme: 'thermal_pka',
    pH: 7.4,
    residues: glucagon.residues,
    labelFormat: '3-letter',
  });
  assert.ok(svgEn.includes('CHROMATIC MAP OF THE 20 AMINO ACIDS'));
  assert.ok(svgEn.includes('Aspartic Acid'));
  assert.ok(svgEn.includes('Arginine'));
});

test('computeChemicalStructureLayout and buildLinearChemicalStructureSvg render all 20 amino acids strictly in monochrome black', () => {
  const all20 = parsePeptideSequence('DECYSTNQGAVLIMPFWHKR');
  assert.equal(all20.residues.length, 20);

  const wrappedLayout = computeChemicalStructureLayout(all20.residues, {
    wrapMode: 'wrapped',
    residuesPerRow: 8,
    pH: 7.4,
    nTerm: 'free',
    cTerm: 'free',
    showResidueLabels: true,
    showExplicitBackboneAtoms: true,
    showDisulfideBridges: true,
  });

  assert.equal(wrappedLayout.residueBoxes.length, 20);
  assert.equal(wrappedLayout.rowConnectors.length, 2); // 3 rows of 8, 8, 4 -> 2 row connectors
  assert.ok(wrappedLayout.bonds.length > 100);
  assert.ok(wrappedLayout.bonds.some((b) => b.order === 2 && b.isRingDouble));

  const continuousLayout = computeChemicalStructureLayout(all20.residues, {
    wrapMode: 'continuous',
    pH: 7.4,
  });
  assert.equal(continuousLayout.rowConnectors.length, 0);
  assert.ok(continuousLayout.width > wrappedLayout.width);

  const biophysics = calculateBiophysicalProperties(all20.residues, 7.4, 'free', 'free');
  const chemSvg = buildLinearChemicalStructureSvg({
    language: 'pt',
    residues: all20.residues,
    biophysics,
    pH: 7.4,
    nTerm: 'free',
    cTerm: 'free',
    labelFormat: '3-letter',
  });

  assert.ok(chemSvg.startsWith('<svg'));
  assert.ok(chemSvg.includes('stroke="#000000"'));
  assert.ok(chemSvg.includes('fill="#000000"'));
  // Ensure no non-black/non-white hex colors exist anywhere in the monochrome chemical SVG
  const hexColors = chemSvg.match(/#[0-9A-Fa-f]{6}/g) || [];
  for (const hex of hexColors) {
    assert.ok(
      hex.toUpperCase() === '#000000' || hex.toUpperCase() === '#FFFFFF',
      `Expected only #000000 or #FFFFFF in monochrome chemical structure SVG, found ${hex}`
    );
  }
});

test('PDF report helpers filter chromatic map to present amino acids only and encode valid multi-page PDF 1.4', () => {
  // Oxytocin: CYIQNCPLG (9 residues, 8 distinct amino acids: C, Y, I, Q, N, P, L, G)
  const oxytocin = parsePeptideSequence('CYIQNCPLG');
  const present = getPresentAminoAcidsSummary(oxytocin.residues, 'thermal_pka', 7.4);

  assert.equal(present.length, 8);
  assert.ok(present.every((item) => item.count >= 1));
  const presentCodes = present.map((item) => item.code1);
  assert.deepEqual(presentCodes.includes('C'), true);
  assert.deepEqual(presentCodes.includes('D'), false); // Asp not in Oxytocin
  assert.deepEqual(presentCodes.includes('K'), false); // Lys not in Oxytocin

  const cysItem = present.find((item) => item.code1 === 'C')!;
  assert.equal(cysItem.count, 2);
  assert.deepEqual(cysItem.positions, [1, 6]);

  // Verify buildChromaticMapSvg with onlyPresentResidues=true excludes absent amino acids
  const filteredSvg = buildChromaticMapSvg({
    language: 'pt',
    colorScheme: 'thermal_pka',
    pH: 7.4,
    residues: oxytocin.residues,
    onlyPresentResidues: true,
  });
  assert.ok(filteredSvg.includes('MAPA CROMÁTICO DOS AMINOÁCIDOS PRESENTES (8 DE 20 AA'));
  assert.ok(filteredSvg.includes('Cisteína'));
  assert.ok(!filteredSvg.includes('Ácido Aspártico'));
  assert.ok(!filteredSvg.includes('Arginina'));

  // Verify creator info, Zenodo DOI, ORCID, and bibliography list
  assert.equal(APP_CREATOR_INFO.creatorName, 'Ana Roberta Pereira Johnson dos Anjos');
  assert.equal(APP_CREATOR_INFO.doi, '10.5281/zenodo.24663500');
  assert.equal(APP_CREATOR_INFO.orcid, '0009-0001-2080-9259');
  assert.equal(SCIENTIFIC_REFERENCES.length, 6);

  // Verify multi-page PDF 1.4 encoder
  const dummyJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
  const pdfBytes = encodeJpegCanvasesToPdf([
    { jpegBytes: dummyJpeg, widthPx: 1654, heightPx: 2339 },
    { jpegBytes: dummyJpeg, widthPx: 1654, heightPx: 2339 },
    { jpegBytes: dummyJpeg, widthPx: 1654, heightPx: 2339 },
  ]);
  const pdfText = new TextDecoder().decode(pdfBytes);
  assert.ok(pdfText.startsWith('%PDF-1.4'));
  assert.ok(pdfText.includes('/Type /Catalog'));
  assert.ok(pdfText.includes('/Count 3'));
  assert.ok(pdfText.includes('/Filter /DCTDecode'));
  assert.ok(pdfText.trimEnd().endsWith('%%EOF'));
});

test('encodeRgbaToBaselineTiff encodes valid 24-bit RGB Baseline TIFF 6.0 with embedded DPI tags', () => {
  const width = 4;
  const height = 3;
  const rgba = new Uint8Array(width * height * 4);
  // Pixel 0: pure red opaque (255, 0, 0, 255)
  rgba[0] = 255;
  rgba[1] = 0;
  rgba[2] = 0;
  rgba[3] = 255;
  // Pixel 1: pure blue opaque (37, 99, 235, 255)
  rgba[4] = 37;
  rgba[5] = 99;
  rgba[6] = 235;
  rgba[7] = 255;

  const tiff = encodeRgbaToBaselineTiff(rgba, width, height, 300);
  assert.equal(tiff.byteLength, 180 + width * height * 3);

  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
  // Little-endian "II" + magic 42 + IFD offset 8
  assert.equal(view.getUint8(0), 0x49);
  assert.equal(view.getUint8(1), 0x49);
  assert.equal(view.getUint16(2, true), 42);
  assert.equal(view.getUint32(4, true), 8);

  // 12 IFD entries
  assert.equal(view.getUint16(8, true), 12);
  // Tag 256 (ImageWidth) = 4
  assert.equal(view.getUint16(10, true), 256);
  assert.equal(view.getUint32(18, true), width);
  // Tag 257 (ImageLength) = 3
  assert.equal(view.getUint16(22, true), 257);
  assert.equal(view.getUint32(30, true), height);
  // XResolution rational at offset 164 = 300 / 1
  assert.equal(view.getUint32(164, true), 300);
  assert.equal(view.getUint32(168, true), 1);

  // Verify RGB pixel data starts at offset 180
  assert.equal(tiff[180], 255);
  assert.equal(tiff[181], 0);
  assert.equal(tiff[182], 0);
  assert.equal(tiff[183], 37);
  assert.equal(tiff[184], 99);
  assert.equal(tiff[185], 235);
});




