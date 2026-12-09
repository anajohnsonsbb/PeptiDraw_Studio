<div align="center">

# 🧬 PeptiDraw Studio — Ilustrador Científico de Peptídeos

**Ilustrador Biofísico IUPAC-IUBMB & Estúdio de Estruturas Químicas 2D para Peptídeos**

[🌐 **Abrir Aplicação Online**](https://peptidraw-studio-peptide-illustrator-arpja.ai.studio/) · [🇺🇸 **Read in English**](README.md)

[![Live App](https://img.shields.io/badge/App%20Online-Google%20AI%20Studio-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://peptidraw-studio-peptide-illustrator-arpja.ai.studio/)
[![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.24663500-007EC6?style=for-the-badge)](https://doi.org/10.5281/zenodo.24663500)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Bilíngue](https://img.shields.io/badge/Interface-PT--BR%20%7C%20EN-0F766E?style=for-the-badge)](#)
[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-F59E0B?style=for-the-badge)](LICENSE)

</div>

---

## ✨ Visão Geral

O **PeptiDraw Studio** é uma aplicação web científica 100% *client-side* para criação de ilustrações esquemáticas de peptídeos com qualidade de publicação, renderização de estruturas químicas lineares 2D (padrão Kekulé/ACS), mapeamento cromático interativo de aminoácidos e cálculo biofísico em tempo real — tudo diretamente no navegador, sem necessidade de servidor ou chaves de API.

Desenvolvido para bioquímicos, químicos medicinais, biólogos estruturais e docentes, o estúdio une **comunicação científica visual** (figuras vetoriais e raster em até 600 DPI) com **modelagem físico-química quantitativa** (ionização dependente de pH, curva de titulação, hidropatia e momento hidrofóbico helicoidal).

<div align="center">
  <img src="docs/screenshots/peptidraw-main-canvas.png" alt="PeptiDraw Studio — Canvas Esquemático Principal" width="90%" />
  <br />
  <sub><em>Figura 1: Canvas esquemático de peptídeos, fita de sequência sincronizada e métricas biofísicas em tempo real.</em></sub>
</div>

---

## 🚀 Principais Funcionalidades

### 1. Entrada Flexível de Sequências & Modificações Químicas
- **Suporte IUPAC 1-Letra e 3-Letras:** Cole sequências em código de 1 letra (`HSQGTFTS...`), códigos de 3 letras separados por hífen ou espaço (`Ala-Gly-Ser-Cys`) ou blocos **FASTA** (cabeçalhos são removidos automaticamente).
- **Conversor `1L ↔ 3L` Instantâneo:** Alterne a sequência diretamente no campo de texto entre notação de 1 letra e 3 letras hifenizadas, com contador de resíduos ao vivo.
- **Construtor Interativo de Resíduos:** Clique em qualquer cartão do *Mapa Cromático dos 20 Aminoácidos* para inserir o resíduo no C-terminal ou destacar todas as suas ocorrências simultaneamente nos dois canvases.
- **Modificações Terminais:** Recalculam automaticamente massa molecular, ponto isoelétrico (`pI`), carga líquida e rótulos da figura:
  - **Grupo N-Terminal:** Livre (`H₃N⁺—`), Acetilado (`Ac—`), Biotinilado, `FITC—`
  - **Grupo C-Terminal:** Livre (`—COO⁻`), Amidado (`—CONH₂`), Éster Metílico (`—COOMe`)
- **Pontes Dissulfeto (`S–S`):** Detecção e renderização automática de ligações dissulfeto intramoleculares entre Cisteínas (`—S–S—`), com controle de exibição e correção de massa.

### 2. Dois Canvases Científicos Sincronizados
- **Ilustrador 01 — Canvas Esquemático:** Inicia em **Serpentina Compacta** por padrão, com controle fino de tamanho dos resíduos (`18–34 px`), espaçamento (`54–96 px`), família tipográfica (`Inter`, `Arial / Helvetica`, `Georgia / Times`, `JetBrains Mono`), tamanhos independentes (`10–26 px` aminoácidos, `9–22 px` grupos terminais, `16–40 px` título da figura, `10–22 px` legendas/subtítulo), notação visual (`1-Letra`, `3-Letras` ou `Ambos`), anotações (numeração, cargas `+/-`, pontes `S–S`, legenda embutida) e zoom/centralização.
- **Ilustrador 02 — Estrutura Química Linear 2D:** Renderizador químico linear Kekulé/ACS com modos `Quebra em Linhas` (`6`, `8`, `10` ou `12 aa/linha`) e `Linha Única`, alternância de `Rótulos AA` e exibição de hidrogênios `CαH` explícitos.
- **Fita de Sequência Sincronizada & Inspetor Individual:** Clique em qualquer resíduo para inspecionar fórmula química, massa do resíduo (Da), `pKa` da cadeia lateral, carga no pH atual e hidropatia de Kyte–Doolittle, destacando-o em ambos os ilustradores.

### 3. Topologias, Estilos & Escalas Cromáticas

| Categoria | Opções Disponíveis |
| :--- | :--- |
| **Topologias Esquemáticas (3)** | `Serpentina Compacta` *(padrão)* · `Cadeia Linear em Zig-Zag` · `Onda Alfa Sinusoidal` |
| **Famílias Tipográficas (4)** | `Inter (Sans Editorial)` · `Arial / Helvetica (Nature / ACS)` · `Georgia / Times (Serifada Clássica)` · `JetBrains Mono` |
| **Estilos de Renderização (3)** | `Esfera 3D BioRender (Brilho Especular)` · `Vetor Editorial Flat (Nature / Cell)` · `Anel Duplo Luminoso (Alto Contraste)` |
| **Geometria dos Nós (5)** | `Esfera / Círculo` · `Hexágono Químico` · `Bloco Arredondado` · `Cápsula Peptídica` · `Diamante` |
| **Fundos da Figura (3)** | `Branco Laboratorial` · `Obsidiana Escura` · `Transparente (PNG)` |
| **Escalas Cromáticas (5)** | `pKa Termodinâmico (Vermelho → Azul)` · `Infravermelho Alto Contraste` · `Editorial Suave de Publicação` · `Ionização Dinâmica no pH Atual` · `Hidropatia de Kyte-Doolittle` |

### 4. Biblioteca Integrada de Peptídeos de Referência

| Peptídeo de Referência | Sequência | Tamanho | Destaques |
| :--- | :--- | :---: | :--- |
| **Glucagon Humano (1–29)** | `HSQGTFTSDYSKYLDSRRAQDFVQWLMNT` | 29 aa | Terminais N/C livres · Preset padrão |
| **Melitina (*Apis mellifera*)** | `GIGAVLKVLTTGLPALISWIKRKRQQ` | 26 aa | Anfipático · C-terminal amidado (`—CONH₂`) |
| **Oxitocina Humana** | `CYIQNCPLG` | 9 aa | Ponte `Cys1–Cys6` (`S–S`) · C-terminal amidado |
| **Insulina Humana (Cadeia B)** | `FVNQHLCGSHLVEALYLVCGERGFFYTPKT` | 30 aa | 2 resíduos de Cisteína · Terminais N/C livres |
| **Magainina-2 Antimicrobiana** | `GIGKFLHSAKKFGKAFVGEIMNS` | 23 aa | Peptídeo antimicrobiano catiônico anfipático |
| **Bradicinina Vasoativa** | `RPPGFSPFR` | 9 aa | Nonapeptídeo básico vasoativo · Terminais livres |

### 5. Suíte de Exportação Científica (Até 600 DPI)

Todas as exportações são processadas localmente no navegador:

| Modo de Exportação | Formatos & Resoluções | Conteúdo |
| :--- | :--- | :--- |
| **Estúdio de Relatório em Imagem Científica** | `.tif` (TIFF 6.0 Baseline 24-bit RGB), `.png`, `.jpg`, `.svg` em **150 / 300 / 600 DPI** | Preview em tempo real com **3 formatos** (`Paisagem 16:10`, `Quadrado 1:1`, `Retrato 3:4`), **3 disposições** (`Lado a Lado`, `Empilhado`, `Invertido`), **3 presets rápidos** (`Artigo Científico`, `Graphical Abstract`, `Slide / Pôster`), **6 seções opcionais sem redundância**, **Química 2D Auto Inteligente**, curva de titulação estilo GraphPad Prism, cartões suaves estilo BioRender e escala global de texto (`85%–180%`) |
| **Relatório Científico em PDF** | `.pdf` A4 multipágina | Figuras 1–3, legendas, métricas biofísicas, Mapa Cromático filtrado, tabela por resíduo e 6 referências bibliográficas |
| **Exportação Vetorial & Alta Resolução** | `.svg` (vetorial infinito) · `.png` em **2× (150 DPI)**, **4× (300 DPI)**, **8× (600 DPI)** | Canvas esquemático isolado ou estrutura química linear 2D |
| **Tabela Biofísica** | `.csv` | Conjunto de dados por resíduo (posição, código 1L/3L, fórmula, massa, pKa, carga no pH, hidropatia) |
| **Mapa Cromático** | `.png`, `.svg`, Impressão | Legenda científica independente dos 20 aminoácidos padrão (com atribuição DOI Zenodo) |

<div align="center">
  <img src="docs/screenshots/peptidraw-linear-chemistry.png" alt="PeptiDraw Studio — Estrutura Química Linear 2D e Métricas Biofísicas" width="90%" />
  <br />
  <sub><em>Figura 2: Ilustrador 02 — Estrutura química linear 2D Kekulé/ACS e cartões de métricas biofísicas em tempo real.</em></sub>
</div>

<br />

<div align="center">
  <img src="docs/screenshots/peptidraw-titration-curve.png" alt="PeptiDraw Studio — Inspetor Individual de Resíduos e Curva de Titulação" width="90%" />
  <br />
  <sub><em>Figura 3: Inspetor individual de resíduos, curva de titulação de pH e distribuição de cargas de Henderson–Hasselbalch.</em></sub>
</div>

---

## 🔬 Metodologia Biofísica & Equações

O PeptiDraw Studio calcula todos os descritores físico-químicos em tempo real na faixa de `pH 1.0 – 13.0` (passo de `0.1`):

- **Carga Líquida Dependente de pH (Henderson–Hasselbalch):**

  $$Z(\text{pH}) = \sum_{i \in \text{básicos}} \frac{1}{1 + 10^{\text{pH} - \text{p}K_{a,i}}} - \sum_{j \in \text{ácidos}} \frac{1}{1 + 10^{\text{p}K_{a,j} - \text{pH}}}$$

  O **Ponto Isoelétrico ($\text{pI}$)** é obtido numericamente como o valor de pH em que $Z(\text{pI}) = 0$, considerando as modificações dos grupos N- e C-terminais.

- **Hidropatia GRAVY (Kyte–Doolittle):**

  $$\text{GRAVY} = \frac{1}{N} \sum_{i=1}^{N} H_i$$

  onde $H_i$ é o índice de hidropatia de Kyte–Doolittle do resíduo $i$ e $N$ é o comprimento da cadeia.

- **Momento Hidrofóbico Helicoidal Médio ($\langle \mu_H \rangle$, Eisenberg):**

  $$\langle \mu_H \rangle = \frac{1}{N} \sqrt{\left( \sum_{i=1}^{N} H_i \sin(i \cdot \delta) \right)^2 + \left( \sum_{i=1}^{N} H_i \cos(i \cdot \delta) \right)^2}$$

  avaliado para $\alpha$-hélices canônicas ($\delta = 100^\circ$ por resíduo) e plotado como vetor anfipático na Roda Helicoidal de Schiffer–Edmundson.

- **Coeficiente de Extinção Molar a 280 nm ($\varepsilon_{280}$, Pace et al.):**

  $$\varepsilon_{280} = n_{\text{Trp}} \cdot 5500 + n_{\text{Tyr}} \cdot 1490 + n_{\text{S–S}} \cdot 125 \quad (\text{M}^{-1}\text{cm}^{-1})$$

- **Descritores Adicionais:** Massa Molecular (Da, corrigida para terminais e pontes `S–S`), **Índice Alifático** (Ikai, 1980), **Aromaticidade (%)** e **Curva de Titulação** completa ($\Sigma q^+$ / $\Sigma q^-$).

---

## 🛠️ Stack Técnica & Execução Local

O PeptiDraw Studio é desenvolvido com **React 19**, **TypeScript**, **Tailwind CSS 4** e **Vite**, executando 100% no cliente (*browser*).

### Pré-requisitos
- [Node.js](https://nodejs.org/) `v18+`
- `npm` (ou `pnpm` / `yarn`)

### Instalação e Execução

```bash
# 1. Clone o repositório
git clone https://github.com/anajohnsonsbb/PeptiDraw_Studio.git
cd PeptiDraw_Studio

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento (porta 3000)
npm run dev
```

Acesse `http://localhost:3000` no navegador.

### Verificação de Tipos, Testes & Build de Produção

```bash
npm run lint
npm test
npm run build
npm run preview
```

---

## 🗺️ Roadmap

- [ ] **Integração UniProt & AlphaFold:** Busca direta de sequências por código de acesso UniProt e integração com métricas de confiança estrutural.
- [ ] **Modificações Pós-Traducionais (PTMs) Customizadas:** Suporte a fosforilação, glicosilação, D-aminoácidos e resíduos não canônicos.
- [ ] **Importação de Arquivos:** Upload por *drag-and-drop* de arquivos `.fasta`, `.pdb` e `.cif`.
- [ ] **Sintaxe Cíclica e Ramificada:** Suporte nativo no parser para notação `cyclo(...)` e peptídeos ramificados/grampeados (*stapled*).
- [ ] **Persistência de Sessão:** Exportação e importação da configuração completa do projeto em `.json`.

---

## 📚 Referências Científicas

1. **IUPAC-IUB Joint Commission on Biochemical Nomenclature (JCBN)** (1984). *Nomenclature and Symbolism for Amino Acids and Peptides.* European Journal of Biochemistry, 138(1), 9–37. [doi:10.1111/j.1432-1033.1984.tb07877.x](https://doi.org/10.1111/j.1432-1033.1984.tb07877.x)
2. **Bjellqvist, B., Hughes, G. J., Pasquali, C., Paquet, N., Ravier, F., Sanchez, J.-C., Frutiger, S., & Hochstrasser, D.** (1993). *The focusing positions of polypeptides in immobilized pH gradients can be predicted from their amino acid sequences.* Electrophoresis, 14(1), 1023–1031. [doi:10.1002/elps.11501401163](https://doi.org/10.1002/elps.11501401163)
3. **Po, H. N., & Senozan, N. M.** (2001). *The Henderson-Hasselbalch Equation: Its History and Limitations.* Journal of Chemical Education, 78(11), 1499. [doi:10.1021/ed078p1499](https://doi.org/10.1021/ed078p1499)
4. **Kyte, J., & Doolittle, R. F.** (1982). *A simple method for displaying the hydropathic character of a protein.* Journal of Molecular Biology, 157(1), 105–132. [doi:10.1016/0022-2836(82)90515-0](https://doi.org/10.1016/0022-2836(82)90515-0)
5. **Schiffer, M., & Edmundson, A. B.** (1967). *Use of helical wheels to represent the structures of proteins and to identify segments with helical potential.* Biophysical Journal, 7(2), 121–135. [doi:10.1016/S0006-3495(67)86579-2](https://doi.org/10.1016/S0006-3495(67)86579-2) · **Eisenberg, D., Weiss, R. M., & Terwilliger, T. C.** (1982). *The helical hydrophobic moment: a measure of the amphiphilicity of a helix.* Nature, 299, 371–374. [doi:10.1038/299371a0](https://doi.org/10.1038/299371a0)
6. **Pace, C. N., Vajdos, F., Fee, L., Grimsley, G., & Gray, T.** (1995). *How to measure and predict the molar absorption coefficient of a protein.* Protein Science, 4(11), 2411–2423. [doi:10.1002/pro.5560041120](https://doi.org/10.1002/pro.5560041120) · **Ikai, A.** (1980). *Thermostability and aliphatic index of globular proteins.* Journal of Biochemistry, 88(6), 1895–1898. [doi:10.1093/oxfordjournals.jbchem.a133168](https://doi.org/10.1093/oxfordjournals.jbchem.a133168) · **Gasteiger, E., et al.** (2005). *Protein Identification and Analysis Tools on the ExPASy Server.* The Proteomics Protocols Handbook, 571–607. [doi:10.1385/1-59259-890-0:571](https://doi.org/10.1385/1-59259-890-0:571)

---

## 📖 Como Citar

Se você utilizar o **PeptiDraw Studio** em artigos científicos, teses, pôsteres ou apresentações, por favor cite como:

```bibtex
@software{johnsondosanjos2026peptidraw,
  author       = {{Johnson dos Anjos}, Ana Roberta Pereira},
  title        = {PeptiDraw Studio — Peptide Illustrator},
  year         = {2026},
  publisher    = {Zenodo},
  version      = {v1.1.0},
  doi          = {10.5281/zenodo.24663500},
  url          = {https://doi.org/10.5281/zenodo.24663500},
  note         = {Aplicação web interativa: https://peptidraw-studio-peptide-illustrator-arpja.ai.studio/}
}
```

---

## 📄 Licença & Créditos

Distribuído sob a **Licença MIT**. Consulte o arquivo [`LICENSE`](LICENSE) para mais informações.

Criado por **Ana Roberta Pereira Johnson dos Anjos** ([ORCID: `0009-0001-2080-9259`](https://orcid.org/0009-0001-2080-9259)) · Plataforma: **Google AI Studio**.
