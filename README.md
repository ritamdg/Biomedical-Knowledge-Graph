# BioMed Knowledge Graph (BioMed-KG)

**A Computational Drug Repurposing Platform & Interactive Visual Research Workstation**

[![Next.js](https://img.shields.io/badge/Next.js-15.1-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Vis.js](https://img.shields.io/badge/Vis.js-9.1.9-orange)](https://visjs.org/)
[![Python](https://img.shields.io/badge/Python-3.10-3776AB?logo=python)](https://www.python.org/)

**BioMed Knowledge Graph** is an end-to-end computational drug repurposing system that integrates structured biomedical databases with literature-mined evidence into a heterogeneous knowledge graph, trains a multi-paradigm **Triad Graph Ensemble** (GCN, TransE, and Node2Vec) for link prediction, and delivers explainable, clinically grounded hypotheses through an interactive **Next.js + Vis.js** research dashboard.

---

## Table of Contents

- [Key Novelties](#-key-novelties)
- [Knowledge Graph & Data Pipeline](#-knowledge-graph--data-pipeline)
- [Model Architecture & Benchmarks](#-model-architecture--benchmarks)
- [Interactive Web Platform Features](#-interactive-web-platform-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Documentation & Reports](#-documentation--reports)
- [Team & Acknowledgements](#-team--acknowledgements)
- [Disclaimer](#-disclaimer)

---

## Key Novelties

1. **Triad Ensemble Representation Learning:** Combines three mathematically orthogonal graph algorithms—**Graph Convolutional Networks (GCN)** for multi-hop neighborhood aggregation, **TransE** for relational translation geometry, and **Node2Vec** for biased random-walk structural equivalence—into a calibrated rank-averaging ensemble.
2. **Explainable AI (XAI) via Mechanistic Path Tracing:** Replaces black-box probability scores with traceable 3-hop biological pathways:
   $$\text{Drug } (d) \xrightarrow{\text{TARGETS}} \text{Target Gene } (g) \xrightarrow{\text{ASSOCIATED\_WITH}} \text{Disease } (t)$$
3. **Dual-Stream Evidence Fusion:** Unifies curated structured data (**Open Targets**, **ChEMBL**, **DisGeNET**, **FAERS**) with automated **PubMed** abstract mining via **NCBI Entrez E-Utilities**, uncovering literature-derived edges tagged with exact PubMed IDs (`PMIDs`).
4. **Retrospective Clinical Grounding:** Cross-references top predicted repurposing candidates against active and historical trials on **ClinicalTrials.gov** (`NCT` identifiers and clinical phases).
5. **Interactive Scientific Workstation:** Moves machine learning outputs out of static notebooks/CSVs into a responsive clinical-grade web interface featuring community clustering, bipartite views, linear pathway maps, and a bioactive dossier inspector.

---

## Knowledge Graph & Data Pipeline

The biomedical knowledge graph $\mathcal{G} = (\mathcal{V}, \mathcal{E}, \mathcal{R})$ integrates **433 entities** and **1,184 directed triples** (with a sparse network density of `0.012` and an average clustering coefficient of `0.64`):

### Entity Distribution (`|V| = 433`)
| Entity Type | Count | Identifiers / Standards |
| :--- | :---: | :--- |
| **Drug** | 30 | ChEMBL ID, PubChem CID, SMILES |
| **Gene / Target** | 381 | HGNC Symbol, UniProt Accession |
| **Disease** | 14 | MeSH, DOID, EFO Identifiers |
| **Side Effect** | 8 | MedDRA Concept Identifiers |

### Relation Types (`|R| = 5`)
| Relation | Direction | Evidence Source | Biological Meaning |
| :--- | :---: | :--- | :--- |
| `TARGETS` | Drug $\rightarrow$ Gene | ChEMBL / Open Targets / PubMed | Physical binding ($K_d, K_i, \text{IC}_{50}$) or catalytic inhibition |
| `ASSOCIATED_WITH` | Gene $\rightarrow$ Disease | DisGeNET / Open Targets / PubMed | Genetic or pathological disease association |
| `TREATS` | Drug $\rightarrow$ Disease | FDA / DrugBank / ChEMBL | Approved Phase 4 therapeutic indication |
| `INVESTIGATED_FOR` | Drug $\rightarrow$ Disease | ClinicalTrials.gov (Phase I–III) | Active or historical clinical trial investigation |
| `CAUSES` | Drug $\rightarrow$ Side Effect | FAERS / SIDER | Post-marketing pharmacovigilance adverse event signal |

---

## Model Architecture & Benchmarks

Link prediction is evaluated using a **held-out treatment validation protocol** (removing known `TREATS` edges before retraining embeddings across random splits, with 5:1 filtered negative sampling and Random Forest classifiers):

| Model | ROC-AUC (Mean $\pm$ SD) | AUPRC (Mean $\pm$ SD) | MRR (Mean $\pm$ SD) | Hits@10 | Hits@20 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **GeneOverlap Baseline** | $0.809 \pm 0.033$ | $0.040 \pm 0.007$ | $0.019 \pm 0.004$ | 0.000 | 0.000 |
| **Node2Vec** | $0.758 \pm 0.108$ | $0.167 \pm 0.195$ | $0.139 \pm 0.173$ | 0.250 | 0.333 |
| **TransE** | $0.768 \pm 0.063$ | $0.102 \pm 0.082$ | $0.072 \pm 0.057$ | 0.250 | 0.333 |
| **GCN Autoencoder** | **$0.857 \pm 0.088$** | **$0.232 \pm 0.288$** | **$0.203 \pm 0.276$** | **0.250** | **0.417** |

### Triad Ensemble Integration
$$\mathcal{S}_{\text{Ensemble}}(d, t) = 0.45 \cdot \mathcal{S}_{\text{GCN}}(d, t) + 0.35 \cdot \mathcal{S}_{\text{TransE}}(d, t) + 0.20 \cdot \mathcal{S}_{\text{Node2Vec}}(d, t)$$

---

## Interactive Web Platform Features

The web application (`biomedical-kg-explorer`) provides three synchronized analytical views and rich evidentiary inspection:

* **Top Application Bar (`TopApplicationBar.tsx`):**
  * Dynamic breadcrumb navigation (e.g., `Oncology > Multiple Myeloma > PSMB5 / Bortezomib Axis`).
  * Global entity search with instant autocomplete and smooth camera focusing/dimming on the graph canvas.
  * Live network metrics (`Density`, `Clustering Coefficient`, `Top Repurposing Score`).
  * **Clinical Light Mode** (default) and **Scientific Dark Mode** theme switcher.
  * View switcher across **Clusters**, **Bipartite**, and **Pathway** modes.
* **Clustered Graph Workspace (`GraphViewer.tsx`):**
  * Powered by `vis-network` with community walktrap clustering, distinct edge styles (direct binding, downstream inhibition, transcriptional modulation, ML predicted), and stabilized camera physics.
* **Bipartite Drug–Target–Disease View (`BipartiteView.tsx`):**
  * Clean multi-column relational mapping between bioactive compounds, mediating protein targets, and disease indications.
* **Linear Pathway Explorer (`PathwayExplorer.tsx`):**
  * Deconstructs complex network connections into step-by-step `Compound -> Target -> Disease` trajectories with per-model score breakdowns (GCN, TransE, Node2Vec).
* **Contextual Evidence Inspector (`EvidenceInspector.tsx`):**
  * 380px right sidebar displaying 2D molecular structure thumbnails, SMILES strings, ranked repurposing predictions with 95% confidence intervals, target binding affinities ($K_d$), and ClinicalTrials.gov / PubMed citations.
* **Facet Filter Drawer (`FacetFilterDrawer.tsx`):**
  * Filter the graph in real time by **Evidence Tiers** (`Experimental`, `Literature Curated`, `ML Predicted`), **Organ Systems** (`Oncology`, `Immunology`, `Metabolic`, `Neurologic`, `Cardiovascular`), **Interaction Mechanisms**, **Biological Communities**, **Minimum Node Degree**, and **p-value Cutoffs**.

---

## Tech Stack

### Frontend & Visualization
* **Framework:** Next.js 15.1 (App Router) & React 19
* **Language:** TypeScript 5
* **Styling:** Tailwind CSS 3.4
* **Graph Engine:** `vis-network` 9.1.9
* **Icons:** `lucide-react` 0.475.0

### ML & Data Engineering Backend
* **Language:** Python 3.10
* **Graph & Deep Learning:** PyTorch Geometric (PyG), PyKEEN, NetworkX, Scikit-learn, NumPy
* **Data Sources:** Open Targets GraphQL API, ChEMBL REST API, NCBI Entrez E-Utilities (PubMed), FAERS / DisGeNET

---

## Project Structure

```text
├── app/
│   ├── globals.css                # Global styles and Tailwind theme tokens
│   ├── layout.tsx                 # Root layout and font configuration
│   └── page.tsx                   # Main workspace state, filtering, and view orchestration
├── components/
│   ├── BipartiteView.tsx          # Hierarchical drug-target-disease column view
│   ├── EvidenceInspector.tsx      # 380px bioactive dossier & clinical evidence sidebar
│   ├── FacetFilterDrawer.tsx      # Multi-facet filtering drawer (tiers, organs, degree, p-value)
│   ├── GraphViewer.tsx            # Interactive Vis.js network canvas with community hulls
│   ├── Header.tsx                 # Legacy/auxiliary header component
│   ├── InspectorPanel.tsx         # Entity inspection panel
│   ├── NetworkAnalytics.tsx       # Graph topology statistics & metrics
│   ├── PathwayExplorer.tsx        # Linear 3-hop mechanistic pathway deconstructor
│   ├── PredictionsExplorer.tsx    # Ranked drug-disease repurposing table
│   └── TopApplicationBar.tsx      # Breadcrumbs, search bar, metrics, and view switchers
├── data/
│   ├── communities.ts             # Biological community cluster definitions
│   ├── dossierData.ts             # Curated chemical structures, affinities, and NCT trials
│   └── graphData.json             # Integrated knowledge graph nodes, edges, and predictions
├── docs/
│   ├── EXPERIMENTAL_SETUP.md      # Detailed experimental setup & methodology (Markdown)
│   ├── Experimental_Setup_Report.docx
│   ├── PRESENTATION_SCREENPLAY.md # 10-member project defense screenplay (Markdown)
│   └── Presentation_Screenplay.docx
├── types/
│   └── graph.ts                   # TypeScript interfaces for nodes, edges, predictions, and views
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

---

## Getting Started

### Prerequisites
* **Node.js** 18.x or 20.x LTS
* **npm** (included with Node.js)

### Local Installation & Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ritamdg/Biomedical-Knowledge-Graph.git
   cd Biomedical-Knowledge-Graph
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser to explore the platform.

4. **Build for production:**
   ```bash
   npm run build
   npm run start
   ```

---

## Documentation & Reports

* [Experimental Setup & Methodology (Markdown)](docs/EXPERIMENTAL_SETUP.md)
* [Experimental Setup Report (Word Document)](docs/Experimental_Setup_Report.docx)
* [Project Defense Presentation Screenplay (Markdown)](docs/PRESENTATION_SCREENPLAY.md)
* [Project Defense Presentation Screenplay (Word Document)](docs/Presentation_Screenplay.docx)

---

## Team & Acknowledgements

Developed by B.Tech Computer Science & Engineering (IoT, Cyber Security, Blockchain Technology) students at the **University of Engineering & Management (UEM), Kolkata** (Academic Session 2025–2026):

* **Ahana Dutta** — NLP & Literature Specialist
* **Bidya Dutta** — Dataset Engineer
* **Hriddhita Bhattacharjee** — NLP & Literature Specialist
* **Krittika Majumder** — XAI Analysis
* **Ritam Das Gupta** — Frontend Development & Model Evaluation
* **Roshan Yadav** — GNN, GCN & Ensemble Developer
* **Shreshta Pal** — Documentation & QA
* **Shuvam Bhowmick** — Dataset Engineer
* **Subhangi Auddy** — XAI Analysis
* **Tapodyuti Ghosh** — Feature Engineer

**Project Guide:** Prof. Sayantani Das  
**Head of Department:** Prof. (Dr.) Sandip Mondal

---

## Disclaimer

This application is a **computational research prototype** designed to help researchers organize and prioritize drug repurposing hypotheses. Predicted drug–disease associations and ensemble ranking scores are **not** calibrated clinical probabilities and must **not** be used for medical advice or treatment decisions without independent laboratory and clinical validation.
