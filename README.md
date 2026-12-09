<div align="center">

# 🧬 PeptiDraw Studio — Peptide Illustrator

**IUPAC-IUBMB Biophysical Illustrator & 2D Chemical Structure Studio for Peptides**

[🌐 **Launch Live App**](https://peptidraw-studio-peptide-illustrator-arpja.ai.studio/) · [🇧🇷 **Leia em Português**](README.pt-BR.md)

[![Live App](https://img.shields.io/badge/Live%20App-Google%20AI%20Studio-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://peptidraw-studio-peptide-illustrator-arpja.ai.studio/)
[![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.24663500-007EC6?style=for-the-badge)](https://doi.org/10.5281/zenodo.24663500)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Bilingual](https://img.shields.io/badge/UI-EN%20%7C%20PT--BR-0F766E?style=for-the-badge)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

</div>

---

## ✨ Overview

**PeptiDraw Studio** is a 100% client-side scientific web application for generating publication-ready schematic peptide illustrations, 2D linear Kekulé/ACS chemical structures, interactive chromatic amino acid maps, and real-time biophysical analyses — all directly in the browser with no backend or API keys required.

Designed for biochemists, medicinal chemists, structural biologists, and educators, it bridges **visual scientific communication** (high-DPI vector/raster figures up to 600 DPI) with **quantitative physicochemical modeling** (pH-dependent ionization, titration curves, hydropathy, and helical hydrophobic moment).

<div align="center">
  <img src="docs/screenshots/peptidraw-main-canvas.png" alt="PeptiDraw Studio — Main Schematic Canvas" width="90%" />
  <br />
  <sub><em>Figure 1: Schematic peptide canvas, synchronized sequence tape, and live biophysical metrics.</em></sub>
</div>

---

## 🚀 Key Features

### 1. Flexible Sequence Input & Chemical Modifications
- **1-Letter & 3-Letter IUPAC Support:** Paste raw 1-letter sequences (`HSQGTFTS...`), hyphen/space-separated 3-letter codes (`Ala-Gly-Ser-Cys`), or **FASTA** blocks (headers are stripped automatically).
- **In-Place `1L ↔ 3L` Converter:** Instantly toggle your sequence between 1-letter and hyphenated 3-letter IUPAC notation with a live residue counter.
- **Interactive Residue Builder:** Click any amino acid card in the *Chromatic Map of the 20 Amino Acids* to append it to the C-terminus or cross-highlight all occurrences across both canvases.
- **Terminal Modifications:** Dynamically update molecular mass, isoelectric point (`pI`), net charge, and figure labels:
  - **N-Terminal:** Free (`H₃N⁺—`), Acetylated (`Ac—`), Biotinylated, `FITC—`
  - **C-Terminal:** Free (`—COO⁻`), Amidated (`—CONH₂`), Methyl Ester (`—COOMe`)
- **Disulfide Bridges (`S–S`):** Automatic detection and rendering of intramolecular Cysteine disulfide bonds (`—S–S—`) with toggleable display and mass correction.

### 2. Dual Synchronized Scientific Canvases
- **Illustrator 01 — Schematic Peptide Canvas:** Starts in **Compact Serpentine** by default, with customizable residue sizing (`18–34 px`), spacing (`54–96 px`), font family (`Inter`, `Arial / Helvetica`, `Georgia / Times`, `JetBrains Mono`), independent font sizes (`10–26 px` residues, `9–22 px` termini, `16–40 px` figure title, `10–22 px` legends/subtitle), visual notation (`1-Letter`, `3-Letter`, or `Both`), annotations (residue numbers, `+/-` charges, `S–S` bridges, figure legend), and pan/zoom controls.
- **Illustrator 02 — Linear 2D Chemical Structure:** High-precision Kekulé/ACS 2D linear backbone and side-chain renderer with `Wrapped` (`6`, `8`, `10`, or `12 aa/row`) and `1-Line` modes, toggleable `AA Labels`, and explicit `CαH` display.
- **Synchronized Sequence Tape & Individual Residue Inspector:** Click any residue chip to inspect its chemical formula, residue mass (Da), side-chain `pKa`, charge at the active pH, and Kyte–Doolittle hydropathy while cross-highlighting it on both canvases.

### 3. Topologies, Styles & Chromatic Scales

| Category | Available Options |
| :--- | :--- |
| **Schematic Layouts (3)** | `Compact Serpentine` *(default)* · `Linear Zig-Zag Chain` · `Sinusoidal Alpha Wave` |
| **Figure Font Families (4)** | `Inter (Editorial Sans)` · `Arial / Helvetica (Nature / ACS)` · `Georgia / Times (Classic Serif)` · `JetBrains Mono` |
| **Render Styles (3)** | `3D BioRender Sphere (Specular Glow)` · `Flat Editorial Vector (Nature / Cell)` · `Luminous Double Ring (High Contrast)` |
| **Node Geometries (5)** | `Sphere / Circle` · `Chemical Hexagon` · `Rounded Block` · `Peptide Capsule` · `Diamond` |
| **Figure Backgrounds (3)** | `Lab White` · `Dark Obsidian` · `Transparent (PNG)` |
| **Chromatic Scales (5)** | `Thermodynamic pKa (Red → Blue)` · `High-Contrast Infrared` · `Soft Editorial Publication` · `Dynamic Ionization at Current pH` · `Kyte-Doolittle Hydropathy` |

### 4. Built-In Reference Peptide Library

| Preset Peptide | Sequence | Length | Highlights |
| :--- | :--- | :---: | :--- |
| **Human Glucagon (1–29)** | `HSQGTFTSDYSKYLDSRRAQDFVQWLMNT` | 29 aa | Free N/C termini · Default preset |
| **Melittin (*Apis mellifera*)** | `GIGAVLKVLTTGLPALISWIKRKRQQ` | 26 aa | Amphipathic · C-term Amidated (`—CONH₂`) |
| **Human Oxytocin** | `CYIQNCPLG` | 9 aa | `Cys1–Cys6` S–S bridge · C-term Amidated |
| **Human Insulin (B-Chain)** | `FVNQHLCGSHLVEALYLVCGERGFFYTPKT` | 30 aa | 2 Cysteine residues · Free N/C termini |
| **Magainin-2 (Antimicrobial)** | `GIGKFLHSAKKFGKAFVGEIMNS` | 23 aa | Cationic amphipathic antimicrobial peptide |
| **Vasoactive Bradykinin** | `RPPGFSPFR` | 9 aa | Basic vasoactive nonapeptide · Free termini |

### 5. Publication-Grade Export Suite (Up to 600 DPI)

All exports are generated locally in the browser with zero server round-trips:

| Export Mode | Formats & Resolutions | Contents |
| :--- | :--- | :--- |
| **Customizable Composite Image Studio** | `.tif` (24-bit RGB Baseline TIFF 6.0), `.png`, `.jpg`, `.svg` at **150 / 300 / 600 DPI** | Live-preview publication studio with **3 orientations** (`Landscape 16:10`, `Square 1:1`, `Portrait 3:4`), **3 panel dispositions** (`Side by Side`, `Full-Width Top`, `Inverted`), **3 one-click presets** (`Journal Article`, `Graphical Abstract`, `Slide / Talk`), **6 toggleable non-redundant sections**, **Smart Auto-Wrap 2D chemistry**, GraphPad Prism-style titration plot, BioRender-style soft cards, and global text scaling (`85%–180%`) |
| **PDF Scientific Report** | Multi-page A4 `.pdf` | Figures 1–3, captions, biophysical metrics, filtered Chromatic Map, per-residue table, and 6 bibliography references |
| **High-Resolution Vector & Raster** | `.svg` (infinite vector) · `.png` at **2× (150 DPI)**, **4× (300 DPI)**, **8× (600 DPI)** | Standalone schematic canvas or 2D linear chemical structure |
| **Biophysical Data Table** | `.csv` | Per-residue biophysical dataset (index, 1L/3L code, formula, mass, pKa, charge at pH, hydropathy) |
| **Chromatic Map Export** | `.png`, `.svg`, Print | Standalone reference legend of the 20 standard amino acids (with Zenodo DOI attribution) |

<div align="center">
  <img src="docs/screenshots/peptidraw-linear-chemistry.png" alt="PeptiDraw Studio — 2D Linear Chemical Structure and Biophysical Metrics" width="90%" />
  <br />
  <sub><em>Figure 2: Illustrator 02 — Linear 2D Kekulé/ACS chemical structure and live biophysical summary cards.</em></sub>
</div>

<br />

<div align="center">
  <img src="docs/screenshots/peptidraw-titration-curve.png" alt="PeptiDraw Studio — Individual Residue Inspector and Titration Curve" width="90%" />
  <br />
  <sub><em>Figure 3: Individual residue inspector, pH titration curve, and Henderson–Hasselbalch charge distribution.</em></sub>
</div>

---

## 🔬 Biophysical Methodology & Equations

PeptiDraw Studio computes all physicochemical descriptors in real time across `pH 1.0 – 13.0` (`0.1` step):

- **pH-Dependent Net Charge (Henderson–Hasselbalch):**

  $$Z(\text{pH}) = \sum_{i \in \text{basic}} \frac{1}{1 + 10^{\text{pH} - \text{p}K_{a,i}}} - \sum_{j \in \text{acidic}} \frac{1}{1 + 10^{\text{p}K_{a,j} - \text{pH}}}$$

  The **Isoelectric Point ($\text{pI}$)** is solved numerically as the pH where $Z(\text{pI}) = 0$, accounting for N- and C-terminal blocking modifications.

- **GRAVY Hydropathy (Kyte–Doolittle):**

  $$\text{GRAVY} = \frac{1}{N} \sum_{i=1}^{N} H_i$$

  where $H_i$ is the Kyte–Doolittle hydropathy index of residue $i$ and $N$ is the peptide length.

- **Mean Helical Hydrophobic Moment ($\langle \mu_H \rangle$, Eisenberg):**

  $$\langle \mu_H \rangle = \frac{1}{N} \sqrt{\left( \sum_{i=1}^{N} H_i \sin(i \cdot \delta) \right)^2 + \left( \sum_{i=1}^{N} H_i \cos(i \cdot \delta) \right)^2}$$

  evaluated for canonical $\alpha$-helices ($\delta = 100^\circ$ per residue) and rendered directly as an amphipathic vector on the Schiffer–Edmundson Helical Wheel.

- **Molar Extinction Coefficient at 280 nm ($\varepsilon_{280}$, Pace et al.):**

  $$\varepsilon_{280} = n_{\text{Trp}} \cdot 5500 + n_{\text{Tyr}} \cdot 1490 + n_{\text{S–S}} \cdot 125 \quad (\text{M}^{-1}\text{cm}^{-1})$$

- **Additional Descriptors:** Monoisotopic/Average Molecular Mass (Da, adjusted for termini & `S–S` bridges), **Aliphatic Index** (Ikai, 1980), **Aromaticity (%)**, and full **Titration Curve** ($\Sigma q^+$ / $\Sigma q^-$).

---

## 🛠️ Tech Stack & Local Development

PeptiDraw Studio is built with **React 19**, **TypeScript**, **Tailwind CSS 4**, and **Vite**, running 100% client-side in the browser.

### Prerequisites
- [Node.js](https://nodejs.org/) `v18+`
- `npm` (or `pnpm` / `yarn`)

### Installation & Running Locally

```bash
# 1. Clone the repository
git clone https://github.com/anajohnsonsbb/PeptiDraw_Studio.git
cd PeptiDraw_Studio

# 2. Install dependencies
npm install

# 3. Start the development server (port 3000)
npm run dev
```

Open `http://localhost:3000` in your browser.

### Type Check, Unit Tests & Production Build

```bash
npm run lint
npm test
npm run build
npm run preview
```

---

## 🗺️ Roadmap

- [ ] **UniProt & AlphaFold Integration:** Fetch peptide/protein sequences directly by UniProt accession ID and cross-link structural confidence data.
- [ ] **Custom Post-Translational Modifications (PTMs):** Support for phosphorylation, glycosylation, D-amino acids, and non-canonical residues.
- [ ] **File Import:** Drag-and-drop import for `.fasta`, `.pdb`, and `.cif` files.
- [ ] **Inline Cyclic & Branching Syntax:** Native parser support for `cyclo(...)` notation and branched/stapled peptides.
- [ ] **Session Persistence:** Export/import full project configurations as `.json` presets.

---

## 📚 Scientific References

1. **IUPAC-IUB Joint Commission on Biochemical Nomenclature (JCBN)** (1984). *Nomenclature and Symbolism for Amino Acids and Peptides.* European Journal of Biochemistry, 138(1), 9–37. [doi:10.1111/j.1432-1033.1984.tb07877.x](https://doi.org/10.1111/j.1432-1033.1984.tb07877.x)
2. **Bjellqvist, B., Hughes, G. J., Pasquali, C., Paquet, N., Ravier, F., Sanchez, J.-C., Frutiger, S., & Hochstrasser, D.** (1993). *The focusing positions of polypeptides in immobilized pH gradients can be predicted from their amino acid sequences.* Electrophoresis, 14(1), 1023–1031. [doi:10.1002/elps.11501401163](https://doi.org/10.1002/elps.11501401163)
3. **Po, H. N., & Senozan, N. M.** (2001). *The Henderson-Hasselbalch Equation: Its History and Limitations.* Journal of Chemical Education, 78(11), 1499. [doi:10.1021/ed078p1499](https://doi.org/10.1021/ed078p1499)
4. **Kyte, J., & Doolittle, R. F.** (1982). *A simple method for displaying the hydropathic character of a protein.* Journal of Molecular Biology, 157(1), 105–132. [doi:10.1016/0022-2836(82)90515-0](https://doi.org/10.1016/0022-2836(82)90515-0)
5. **Schiffer, M., & Edmundson, A. B.** (1967). *Use of helical wheels to represent the structures of proteins and to identify segments with helical potential.* Biophysical Journal, 7(2), 121–135. [doi:10.1016/S0006-3495(67)86579-2](https://doi.org/10.1016/S0006-3495(67)86579-2) · **Eisenberg, D., Weiss, R. M., & Terwilliger, T. C.** (1982). *The helical hydrophobic moment: a measure of the amphiphilicity of a helix.* Nature, 299, 371–374. [doi:10.1038/299371a0](https://doi.org/10.1038/299371a0)
6. **Pace, C. N., Vajdos, F., Fee, L., Grimsley, G., & Gray, T.** (1995). *How to measure and predict the molar absorption coefficient of a protein.* Protein Science, 4(11), 2411–2423. [doi:10.1002/pro.5560041120](https://doi.org/10.1002/pro.5560041120) · **Ikai, A.** (1980). *Thermostability and aliphatic index of globular proteins.* Journal of Biochemistry, 88(6), 1895–1898. [doi:10.1093/oxfordjournals.jbchem.a133168](https://doi.org/10.1093/oxfordjournals.jbchem.a133168) · **Gasteiger, E., et al.** (2005). *Protein Identification and Analysis Tools on the ExPASy Server.* The Proteomics Protocols Handbook, 571–607. [doi:10.1385/1-59259-890-0:571](https://doi.org/10.1385/1-59259-890-0:571)

---

## 📖 How to Cite

If you use **PeptiDraw Studio** in a scientific publication, thesis, poster, or presentation, please cite it as:

```bibtex
@software{johnsondosanjos2026peptidraw,
  author       = {{Johnson dos Anjos}, Ana Roberta Pereira},
  title        = {PeptiDraw Studio — Peptide Illustrator},
  year         = {2026},
  publisher    = {Zenodo},
  version      = {v1.1.0},
  doi          = {10.5281/zenodo.24663500},
  url          = {https://doi.org/10.5281/zenodo.24663500},
  note         = {Interactive web application: https://peptidraw-studio-peptide-illustrator-arpja.ai.studio/}
}
```

---

## 📄 License & Credits

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for more information.

Created by **Ana Roberta Pereira Johnson dos Anjos** ([ORCID: `0009-0001-2080-9259`](https://orcid.org/0009-0001-2080-9259)) · Platform: **Google AI Studio**.
