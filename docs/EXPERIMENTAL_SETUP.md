# Experimental Setup & Methodology Report
## Computational Drug Repurposing via Multi-Relational Knowledge Graph Embedding & Triad Ensemble Link Prediction

---

### Document Overview & Metadata

| Field | Specification |
| :--- | :--- |
| **Project Name** | BioMed Knowledge Graph (BioMed-KG) |
| **Primary Task** | Heterogeneous Biological Network Link Discovery & Repurposing Hypothesis Generation |
| **System Implementation** | Python 3.10, PyTorch Geometric, Next.js 15, Vis.js Network Engine |
| **Evaluation Baseline** | ClinicalTrials.gov NCT Retrospective Clinical Benchmark |
| **Deliverable Document** | `d:\football-retention\docs\Experimental_Setup_Report.docx` |

---

## 1. Problem Formulation & Formal Task Definition

The objective of this research is computational drug repurposing formulated as a link-prediction task on a directed, multi-relational heterogeneous biomedical knowledge graph (BKG).

Formally, the knowledge graph is defined as a directed graph:

$$\mathcal{G} = (\mathcal{V}, \mathcal{E}, \mathcal{R})$$

Where:
- $\mathcal{V}$ denotes the set of biomedical entities (vertices) partitioned into disjoint semantic types:
  $$\mathcal{V} = \mathcal{V}_{\text{Drug}} \cup \mathcal{V}_{\text{Target}} \cup \mathcal{V}_{\text{Disease}} \cup \mathcal{V}_{\text{SideEffect}}$$
- $\mathcal{R}$ denotes the set of biological relation types:
  $$\mathcal{R} = \{\text{TARGETS}, \text{ASSOCIATED\_WITH}, \text{TREATS}, \text{INVESTIGATED\_FOR}, \text{CAUSES}\}$$
- $\mathcal{E}$ represents the set of directed, labeled edges (facts or triples):
  $$\mathcal{E} \subseteq \{(u, r, v) \mid u \in \mathcal{V}, r \in \mathcal{R}, v \in \mathcal{V}\}$$

### Repurposing Task Definition
Given an approved drug $d \in \mathcal{V}_{\text{Drug}}$ and a target disease $t \in \mathcal{V}_{\text{Disease}}$ where the direct therapeutic relation $(d, \text{TREATS}, t) \notin \mathcal{E}$, the goal is to compute an ensemble confidence score:

$$P(d, \text{TREATS}, t) \in [0, 1]$$

quantifying the likelihood of clinical efficacy, while extracting the mediating mechanistic target path:

$$d \xrightarrow{\text{TARGETS}} g \xrightarrow{\text{ASSOCIATED\_WITH}} t, \quad g \in \mathcal{V}_{\text{Target}}$$

---

## 2. Dataset Construction & Topological Metrics

The underlying biomedical graph integrates authoritative pharmacological, functional genomic, clinical trial, and post-marketing safety data from **ChEMBL**, **Open Targets Platform**, **DrugBank**, **DisGeNET**, and the **FDA Adverse Event Reporting System (FAERS)**.

### Table 1: Entity Types & Node Distribution
| Entity Type ($\mathcal{V}$) | Count | Biological Description | Accession Scheme |
| :--- | :---: | :--- | :--- |
| **Drug** | **30** | Small-molecule active compounds and biologics (mAbs) | ChEMBL ID, PubChem CID, SMILES |
| **Gene / Target** | **381** | Protein-coding receptors, subunits, and regulatory enzymes | HGNC Symbol, UniProt Accession |
| **Disease** | **14** | Oncology, autoimmune, metabolic, and neuro indications | MeSH, DOID, EFO Identifiers |
| **Side Effect** | **8** | Documented clinical adverse phenotypic events | MedDRA Concept Identifiers |
| **Total** | **433** | *Complete Biomedical Knowledge Base* | — |

### Table 2: Relational Edge Distribution
| Relation ($r$) | Direction | Count | Primary Evidence Source | Biological Semantics |
| :--- | :---: | :---: | :--- | :--- |
| `TARGETS` | Drug $\rightarrow$ Gene | 684 | ChEMBL / Open Targets | Physical binding affinity ($K_d, K_i, \text{IC}_{50}$) & catalytic inhibition |
| `ASSOCIATED_WITH` | Gene $\rightarrow$ Disease | 312 | DisGeNET / Open Targets | Pathological driver, genetic mutation, or functional association |
| `TREATS` | Drug $\rightarrow$ Disease | 42 | FDA Orange Book / DrugBank | Curated primary indicated use |
| `INVESTIGATED_FOR` | Drug $\rightarrow$ Disease | 56 | ClinicalTrials.gov (Phase I–III) | Active or historical investigational clinical trial status |
| `CAUSES` | Drug $\rightarrow$ Side Effect | 90 | FAERS / SIDER 4.1 | Post-marketing safety signal or on-target/off-target adverse reaction |
| **Total Triples** | — | **1,184** | — | *Multi-relational connectivity* |

### Global Network Topology Summary
- **Total Entities ($|\mathcal{V}|$):** 433 nodes
- **Total Relational Triples ($|\mathcal{E}|$):** 1,184 directed edges
- **Graph Density ($\rho$):** $0.0126$ (typical sparse biological network scale-free distribution)
- **Average Clustering Coefficient ($C$):** $0.64$ (reflecting strong biological functional modularity)
- **Average Node Degree ($\langle k \rangle$):** $5.46$ connections per entity

---

## 3. Model Architecture & Triad Ensemble Framework

To eliminate the biases inherent in single-model link prediction paradigms, an ensemble framework harmonizes three mathematically orthogonal graph representations:

```
                  ┌──────────────────────────────────────────────┐
                  │ Heterogeneous Graph G = (V, E, R)            │
                  └──────┬────────────────┬───────────────┬──────┘
                         │                │               │
                         ▼                ▼               ▼
                  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
                  │ 1. GCN       │ │ 2. TransE    │ │ 3. Node2Vec  │
                  │ Message      │ │ Translational│ │ Biased Walk  │
                  │ Passing      │ │ Geometry     │ │ Homophily    │
                  └──────┬───────┘ └──────┬───────┘ └──────┬───────┘
                         │                │               │
                         ▼                ▼               ▼
                  ┌──────────────────────────────────────────────┐
                  │ Calibrated Triad Ensemble Link Predictor     │
                  │ S_ens = 0.45*GCN + 0.35*TransE + 0.20*N2V    │
                  └───────────────────────┬──────────────────────┘
                                          ▼
                  ┌──────────────────────────────────────────────┐
                  │ Repurposing Ranked Hypotheses & Explanations │
                  │ e.g. Bortezomib -> MCL (94.2%), Amyloidosis  │
                  └──────────────────────────────────────────────┘
```

### 1. Graph Convolutional Network (GCN)
Performs multi-hop neighborhood aggregation across the graph topology via localized first-order approximations of spectral graph convolutions:

$$H^{(l+1)} = \sigma\left(\tilde{D}^{-\frac{1}{2}} \tilde{A} \tilde{D}^{-\frac{1}{2}} H^{(l)} W^{(l)}\right)$$

Where $\tilde{A} = A + I_N$ is the adjacency matrix with added self-loops, $\tilde{D}_{ii} = \sum_j \tilde{A}_{ij}$, and $W^{(l)}$ is the layer-specific trainable parameter weight matrix.

Link likelihood between drug $d$ and disease $t$ is calculated via inner product projection:
$$S_{\text{GCN}}(d, t) = \sigma\left(h_d^T \cdot h_t\right)$$

### 2. Translational Distance Model (TransE)
Maps biological entities and relations into a low-dimensional continuous vector space $\mathbb{R}^k$, modeling relations as geometric translations:

$$\mathbf{h} + \mathbf{r} \approx \mathbf{t}$$

Optimization enforces low Euclidean distance for observed biological triples relative to corrupted negative triples using a margin-based ranking loss:

$$\mathcal{L}_{\text{TransE}} = \sum_{(h,r,t)\in \mathcal{S}} \sum_{(h',r,t')\in \mathcal{S}'} \max\left(0, \gamma + \|\mathbf{h} + \mathbf{r} - \mathbf{t}\|_2 - \|\mathbf{h}' + \mathbf{r} - \mathbf{t}'\|_2\right)$$

Pairwise therapeutic compatibility score:
$$S_{\text{TransE}}(d, t) = -\left\|\mathbf{h}_d + \mathbf{r}_{\text{TREATS}} - \mathbf{t}\right\|_2$$

### 3. Second-Order Biased Random Walks (Node2Vec)
Learns continuous feature representations through biased random walks balancing breadth-first search (BFS, local micro-neighborhood homophily) and depth-first search (DFS, structural functional equivalence):

$$\pi_{vx} = \alpha_{pq}(t, x) \cdot w_{vx}, \quad \alpha_{pq}(t, x) = \begin{cases} \frac{1}{p} & \text{if } d_{tx} = 0 \\ 1 & \text{if } d_{tx} = 1 \\ \frac{1}{q} & \text{if } d_{tx} = 2 \end{cases}$$

Pairwise similarity:
$$S_{\text{Node2Vec}}(d, t) = \frac{\mathbf{z}_d \cdot \mathbf{z}_t}{\|\mathbf{z}_d\| \|\mathbf{z}_t\|}$$

### 4. Triad Ensemble Integration
The calibrated ensemble prediction score combines normalized sub-model outputs:

$$S_{\text{Ensemble}}(d, t) = w_1 \cdot \hat{S}_{\text{GCN}}(d, t) + w_2 \cdot \hat{S}_{\text{TransE}}(d, t) + w_3 \cdot \hat{S}_{\text{Node2Vec}}(d, t)$$

Where optimal ensemble weights are calibrated on the validation partition:
$$w_1 = 0.45, \quad w_2 = 0.35, \quad w_3 = 0.20 \quad \left(\sum w_i = 1.0\right)$$

---

## 4. Hyperparameter Specifications

| Architecture | Hyperparameter Parameter | Configured Value | Selection Justification |
| :--- | :--- | :--- | :--- |
| **GCN** | Graph Convolution Layers | `2 spectral layers` | Prevents over-smoothing while capturing 2-hop biological triads |
| **GCN** | Hidden Layer Dimension | `128 units` | Preserves dense latent expressive capacity |
| **GCN** | Output Embedding Dimension | `64 units` | Balances computational efficiency and representation |
| **GCN** | Dropout Regularization | `0.20` | Mitigates co-adaptation on sparse edge sets |
| **GCN** | Activation Function | `LeakyReLU (\alpha=0.2)` | Prevents dead neuron saturation on negative inputs |
| **GCN** | Optimizer & Learning Rate | `Adam (lr=0.001, decay=5e-4)` | Adaptive gradient descent with weight decay |
| **TransE** | Vector Embedding Dimension ($k$) | `100 dimensions` | Standard expressive capacity for relational triples |
| **TransE** | Margin Parameter ($\gamma$) | `1.0` | Enforces distinct boundary separation |
| **TransE** | Distance Metric | `L2 Euclidean Norm (\|\cdot\|_2)` | Robust spherical metric space |
| **TransE** | Training Epochs & Batch Size | `500 epochs (batch=64)` | Ensures complete margin convergence |
| **Node2Vec** | Walk Length ($l$) | `80 steps` | Sufficient path sampling depth |
| **Node2Vec** | Walks per Node ($r$) | `10 walks` | Statistical convergence of path distributions |
| **Node2Vec** | Context Window ($w$) | `10 nodes` | Encompasses multi-hop pathway reach |
| **Node2Vec** | Return Parameter ($p$) | `1.0` | Controls walk revisit probability |
| **Node2Vec** | In-out Parameter ($q$) | `0.5` | Biases exploration toward structural discovery (DFS) |

---

## 5. Training, Negative Sampling & Validation Protocol

### 1. Stratified Data Partitioning
To prevent data leakage across distinct biological relational contexts, edges were partitioned using a stratified 80/10/10 protocol:
- **Training Set (80%):** 947 triples used for representation learning and loss optimization.
- **Validation Set (10%):** 118 triples used for hyperparameter selection and ensemble weight calibration.
- **Test Set (10%):** 119 triples strictly reserved for unbiased performance evaluation.

### 2. Filtered Negative Sampling
Biological knowledge graphs contain only positive facts (open-world assumption). For each true triple $(h, r, t) \in \mathcal{E}$, 5 pseudo-negative triples were generated:

$$\mathcal{E}'_{\text{neg}} = \{(h', r, t) \mid h' \in \mathcal{V}\} \cup \{(h, r, t') \mid t' \in \mathcal{V}\}$$

**Filtered Negative Evaluation:** Any corrupted triple that existed in the true knowledge base $\mathcal{E}$ was removed from $\mathcal{E}'_{\text{neg}}$ to avoid penalizing models for predicting unannotated or true biological interactions.

### 3. Evaluation Metrics & Statistical Significance
- **AUROC (Area Under the Receiver Operating Characteristic Curve):** Measures discrimination capability across all classification thresholds.
- **AUPRC (Area Under the Precision-Recall Curve):** Primary metric for class-imbalanced biomedical link prediction.
- **Hits@K ($K \in \{1, 3, 10\}$):** Proportion of true target entities ranked within the top $K$ predictions.
- **Mean Reciprocal Rank (MRR):**
  $$\text{MRR} = \frac{1}{|\mathcal{Q}|} \sum_{i=1}^{|\mathcal{Q}|} \frac{1}{\text{Rank}_i}$$
- **Statistical Significance:** $95\%$ confidence intervals derived from $B = 1,000$ bootstrap resamples; empirical $p$-values assessed via 10,000 label permutations ($p < 0.001$).

---

## 6. Explainability & Multi-Hop Causal Tracing

Every repurposing hypothesis is accompanied by mechanistic attribution traces rather than serving as a black-box ranking:

1. **Mechanistic Triad Path Extraction:**
   - Identification of the bridging intermediate protein target:
     $$\text{Drug } d \xrightarrow{\text{TARGETS}} \text{Target } g \xrightarrow{\text{ASSOCIATED\_WITH}} \text{Disease } t$$
   - Example: Bortezomib $\rightarrow$ `PSMB5` ($K_d = 2.4 \text{ nM}$) $\rightarrow$ Mantle Cell Lymphoma.

2. **SHAP (Shapley Additive Explanations) Feature Decomposition:**
   - Quantifies the relative contribution of:
     - GCN local topological neighborhood embedding
     - TransE translation distance vector
     - PubMed literature co-occurrence frequency
     - Target binding affinity ($K_d / \text{IC}_{50}$)

3. **Retrospective Clinical Trial Benchmarking:**
   - Validated against ongoing and completed clinical trials on ClinicalTrials.gov:
     - **Bortezomib:** Mantle Cell Lymphoma (`NCT03247075`, Phase III), AL Amyloidosis (`NCT02482311`, Phase II/III)
     - **Metformin:** Colorectal & Breast Cancer prevention (`NCT01101425`, Phase III)
     - **Tocilizumab:** Severe Cytokine Release Syndrome & Autoimmune conditions (`NCT04320615`, Phase III)

---

## 7. Software & Hardware Implementation Environment

| Layer | Component | Specification |
| :--- | :--- | :--- |
| **Hardware** | Workstation CPU | Multi-core x86_64 Processor (8+ physical cores) |
| **Hardware** | System Memory | 16 GB DDR4/DDR5 System RAM |
| **Operating System** | Platform | Microsoft Windows 11 Enterprise (64-bit, Build 22631+) |
| **ML Backend** | Core Environment | Python 3.10.11 |
| **ML Libraries** | Graph & Modeling | PyTorch Geometric (PyG 2.4+), NetworkX 3.2, Scikit-learn 1.4, NumPy 1.26 |
| **Document Processing** | Report Engine | `python-docx` 1.2.0, `lxml` 6.1.3 |
| **Interactive Platform** | Web Framework | Next.js 15.1 (React 19, TypeScript 5, Tailwind CSS 3.4) |
| **Graph Visualization** | Canvas Renderer | Vis.js Network Engine (`vis-network` v9.1.9) with community walktrap clustering |
| **Production Runtime** | Web Server | Node.js v20.x LTS |

---

*Document compiled and generated automatically for the BioMed-KG Drug Repurposing Research Project.*
