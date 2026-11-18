# A BIOMEDICAL KNOWLEDGE GRAPH FOR DRUG REPURPOSING
## Final Degree Project Defense — Screenplay & Presentation Script
**Institution:** University of Engineering & Management (UEM), Kolkata  
**Department:** Computer Science and Engineering (IoT, CS, BT)  
**Academic Session:** 2025–2026 (5th / Final Semester Evaluation)  
**Supervisor:** Prof. Sayantani Das | **HOD:** Prof. (Dr.) Sandip Mondal  

---

### CAST & ROSTER OF PRESENTERS (In Order of Appearance)

| Order | Speaker | Roll / Enrolment No. | Project Role | Presentation Section |
| :---: | :--- | :---: | :--- | :--- |
| **1** | **Bidya Dutta** | 12024002029031 | Dataset Engineer | **Act I: The Drug Discovery Crisis & Problem Statement** |
| **2** | **Shuvam Bhowmick** | 12024002029073 | Dataset Engineer | **Act II: Multi-Source Data Collection & Entity Resolution** |
| **3** | **Ahana Dutta** | 12024002029017 | NLP Specialist | **Act III: PubMed Literature Mining & Rule-Based Extraction** |
| **4** | **Hriddhita Bhattacharjee** | 12024002029038 | NLP Specialist | **Act IV: Knowledge Graph Assembly & Network Topology** |
| **5** | **Tapodyuti Ghosh** | 12024002029093 | Feature Engineer | **Act V: Feature Engineering & Negative Sampling Strategy** |
| **6** | **Roshan Yadav** | 12024002029059 | GNN & Ensemble Lead | **Act VI: Deep Graph Modeling (GCN, TransE, Node2Vec & Ensemble)** |
| **7** | **Krittika Majumder** | 12024002029043 | XAI & Evaluation Analyst | **Act VII: Model Evaluation, ROC-AUC / AUPRC Benchmarks** |
| **8** | **Subhangi Auddy** | 12024002029087 | XAI & Clinical Analyst | **Act VIII: Multi-Hop Causal Paths & ClinicalTrials.gov Validation** |
| **9** | **Ritam Das Gupta** | 12024002029057 | Frontend & UI/UX Architect | **Act IX: Live Interactive Platform Demo & UI/UX Engineering** |
| **10** | **Shreshta Pal** | 12024002029070 | QA & Documentation Lead | **Act X: Limitations, Future Horizons & Closing Statement** |

---

## SCENE START: THE EVALUATION AUDITORIUM

**SETTING:** Department Seminar Hall, UEM Kolkata. The evaluation committee, including Prof. Sayantani Das, Prof. (Dr.) Sandip Mondal, and external reviewers, are seated at the front desk. Behind the podium, a large projector displays the title slide: **"A BIOMEDICAL KNOWLEDGE GRAPH FOR DRUG REPURPOSING"**. 

The ten team members stand in professional alignment alongside the screen.

---

### ACT I: THE DRUG DISCOVERY CRISIS & PROBLEM STATEMENT
**(00:00 – 01:30)**

*(BIDYA DUTTA steps to the podium, takes the presentation clicker, smiles cordially at the examiners, and establishes eye contact.)*

**BIDYA DUTTA:**  
Good morning, respected Head of the Department Prof. Dr. Sandip Mondal, our respected project guide Prof. Sayantani Das, and esteemed members of the evaluation committee. 

*(Clicks slide: displays staggering drug development statistics — $2.6 Billion cost and 12-to-15 year timeline.)*

Today, developing a single novel pharmaceutical molecule from scratch takes over **12 to 15 years**, costs upwards of **2.6 billion US dollars**, and suffers from a clinical trial failure rate exceeding **90%**. This is why modern pharmacology is turning toward **Drug Repurposing**—identifying new therapeutic indications for medicines that are already FDA-approved and have known human safety and pharmacokinetic profiles.

*(Gestures to a diagram showing siloed databases: ChEMBL, PubMed, Open Targets, FAERS.)*

However, researchers face a critical bottleneck: biomedical evidence is completely fragmented. A chemist studying a compound finds binding targets in ChEMBL, genetic mutations in DisGeNET, clinical trial milestones on ClinicalTrials.gov, and mechanism hypotheses scattered across millions of unindexed PubMed papers. 

Our project, **BioMed Knowledge Graph**, bridges this gap. We construct a multi-relational heterogeneous biological network, train graph representation algorithms on it, and deliver ranked, clinically traceable drug repurposing hypotheses through a production web application.

I now invite **Shuvam** to explain how we gathered and standardized this vast biomedical landscape.

---

### ACT II: MULTI-SOURCE DATA COLLECTION & ENTITY RESOLUTION
**(01:30 – 02:45)**

*(SHUVAM BHOWMICK steps forward, nodding to Bidya, and clicks to the next slide: "Systematic Entity Resolution & Schema Definition".)*

**SHUVAM BHOWMICK:**  
Thank you, Bidya. To build an authoritative graph without noisy synthetic hallucinations, we anchored our study on a curated cohort of **30 FDA-approved seed drugs** and **14 complex disease indications** spanning oncology, autoimmune diseases, and metabolic disorders.

*(Points to the data pipeline graphic on the projection screen.)*

Our first engineering challenge was entity disambiguation. A drug like *Bortezomib* or *Metformin* has dozens of synonyms, trade names, and SMILES strings. We programmatically queried the **Open Targets GraphQL API** and the **ChEMBL REST API**:
1. Every drug was resolved to its unambiguous **ChEMBL ID** and cross-verified with PubChem CIDs.
2. Every target protein was mapped to standard **HGNC Gene Symbols** and **UniProt Accessions**.
3. Diseases were standardized using ontology codes including **MeSH, DOID, and EFO**.

*(Clicks to display the relational schema table.)*

From structured endpoints, we extracted four core relationship types:
- `TARGETS` (Drug $\rightarrow$ Gene) capturing physical binding affinity like $K_d$ and $\text{IC}_{50}$;
- `ASSOCIATED_WITH` (Gene $\rightarrow$ Disease) with normalized association scores from Open Targets;
- `TREATS` for Phase 4 approved indications; and
- `INVESTIGATED_FOR` for active Phase 1 to Phase 3 clinical trials.
- We also integrated post-marketing safety signals from FAERS under the `CAUSES` relation for side effects.

However, the freshest scientific breakthroughs exist not in structured tables, but inside published literature. For that, **Ahana** will walk us through our biomedical text-mining pipeline.

---

### ACT III: PUBMED LITERATURE MINING & RULE-BASED EXTRACTION
**(02:45 – 04:00)**

*(AHANA DUTTA steps forward, clicking to the slide: "Automated NLP Mining via NCBI Entrez E-Utilities".)*

**AHANA DUTTA:**  
Thank you, Shuvam. While structured databases are reliable, they often lag behind recent lab discoveries by months or years. To capture cutting-edge biomedical knowledge, we built an automated natural language processing pipeline querying the **NCBI Entrez E-Utilities API**.

*(Points to the NLP pipeline diagram showing abstract tokenization and dictionary matching.)*

For each of our 30 seed drugs, our scripts retrieved the latest peer-reviewed PubMed abstracts mentioning the compound in conjunction with functional action keywords—such as *inhibition*, *phosphorylation*, *downregulation*, or *activation*.

In our recorded execution run:
- We mined **725 peer-reviewed scientific abstracts**.
- Because biomedical text contains ambiguous terminology, we implemented strict dictionary-based Named Entity Recognition (NER) paired with linguistic trigger-word rules.
- When an abstract sentence verified co-occurrence between an authorized drug and a gene target with an inhibitory verb, a `Drug-TARGETS-Gene` edge was minted. Similarly, co-occurrences between genes and diseases formed `Gene-ASSOCIATED_WITH-Disease` edges.

*(Highlights the provenance metric on screen.)*

Crucially, every single extracted fact was tagged with its exact **PubMed PMID** and assigned a conservative confidence score of 0.6. This literature extraction contributed **45 candidate triples**, of which **19 novel biological edges** were entirely absent from curated databases, directly expanding the frontier of our knowledge base.

Now, **Hriddhita** will explain how we merged these disparate streams into a unified topological graph.

---

### ACT IV: KNOWLEDGE GRAPH ASSEMBLY & NETWORK TOPOLOGY
**(04:00 – 05:15)**

*(HRIDDHITA BHATTACHARJEE steps forward with confidence, clicking to display a rich circular network topology chart: "Topological Anatomy of the Knowledge Graph".)*

**HRIDDHITA BHATTACHARJEE:**  
Thank you, Ahana. Once structured API payloads and literature-mined triples were extracted, we merged, deduplicated, and unified them in an in-memory **NetworkX** graph engine.

*(Gestures to the topological metrics callout boxes on the slide.)*

Here is the exact anatomy of our integrated knowledge graph:
- **Total Entities ($|\mathcal{V}|$):** Exactly **433 nodes**, distributed across 30 drugs, 381 protein targets, 14 diseases, and 8 clinical side effects.
- **Total Relational Triples ($|\mathcal{E}|$):** **1,184 directed, typed edges**.
- Specifically: 684 `TARGETS` links, 312 `ASSOCIATED_WITH` links, 42 approved `TREATS` links, 56 investigational `INVESTIGATED_FOR` links, and 90 adverse event `CAUSES` links.

*(Points to the mathematical properties of the network.)*

From a network science perspective, our graph exhibits two vital biological characteristics:
1. **Network Density of 0.012**: This confirms the graph is sparse, perfectly reflecting real-world molecular biology where proteins do not connect arbitrarily.
2. **Average Clustering Coefficient of 0.64**: This high modularity indicates dense biological communities—such as proteasome subunits or kinase signaling cascades—which provides rich topological signal for representation learning.

To prepare this graph for machine learning, **Tapodyuti** will explain our feature engineering and negative sampling framework.

---

### ACT V: FEATURE ENGINEERING & NEGATIVE SAMPLING STRATEGY
**(05:15 – 06:30)**

*(TAPODYUTI GHOSH steps up, clicking to the slide: "Feature Vector Formulation & Filtered Negative Sampling".)*

**TAPODYUTI GHOSH:**  
Thank you, Hriddhita. Respected committee, converting graph topology into machine-learning features for link prediction requires resolving a fundamental paradox: biomedical graphs only document *positive* knowledge. Databases state which drugs treat a disease; they rarely record confirmed non-treatments.

*(Points to the mathematical equation on the slide: $x_{(d, t)} = [ \mathbf{z}_d \,\|\, \mathbf{z}_t \,\|\, \mathbf{z}_d \odot \mathbf{z}_t ]$.)*

To build robust feature vectors for any candidate drug-disease pair $(d, t)$:
1. We extract the latent embedding vector $\mathbf{z}_d$ for the drug and $\mathbf{z}_t$ for the disease.
2. We construct a 3X dimension feature vector by concatenating:
   - The drug embedding $\mathbf{z}_d$,
   - The disease embedding $\mathbf{z}_t$, and
   - Their Hadamard element-wise product $\mathbf{z}_d \odot \mathbf{z}_t$, which explicitly captures non-linear feature interactions.

*(Points to the Negative Sampling diagram.)*

Next, for training, we implemented a **Filtered Negative Sampling Protocol**. For every true positive treatment edge, we generated 5 pseudo-negative pairs by uniformly corrupting the head or tail entities. Crucially, any corrupted pair that already existed in the verified graph was immediately filtered out to eliminate false-negative contamination.

These feature vectors then fed into our downstream classifiers. Now, my colleague **Roshan** will present the heart of our machine learning system: our Graph Neural Networks and the Triad Ensemble.

---

### ACT VI: DEEP GRAPH MODELING (GCN, TransE, Node2Vec & ENSEMBLE)
**(06:30 – 08:15)**

*(ROSHAN YADAV steps to the center podium with enthusiasm. He addresses the examiners directly, gesturing to the architectural schema: "The Triad Representation Learning Paradigm".)*

**ROSHAN YADAV:**  
Thank you, Tapodyuti. Respected professors, no single graph embedding technique is sufficient for the complexity of human biology. Random walks capture local neighborhoods, translation models understand relational geometry, while neural networks capture non-linear message passing. 

Therefore, we designed and implemented a **Triad Representation Learning Framework** integrating three mathematically orthogonal architectures:

*(Clicks slide: displays the GCN mathematical formulation.)*

**1. First, our Graph Convolutional Network (GCN) Autoencoder:**  
Implemented using **PyTorch Geometric**. We formulated a 2-layer spectral GCN encoder:
$$H^{(l+1)} = \text{LeakyReLU}\left(\tilde{D}^{-\frac{1}{2}} \tilde{A} \tilde{D}^{-\frac{1}{2}} H^{(l)} W^{(l)}\right)$$
- The first layer compresses the input identity features into 128 hidden dimensions, and the second layer maps them into a 64-dimensional latent embedding space with a 0.20 dropout rate.
- The decoder reconstructs adjacency connectivity via inner-product message passing: $\sigma(h_d^T h_t)$.

*(Clicks slide: displays TransE vector geometric diagram $\mathbf{h} + \mathbf{r} \approx \mathbf{t}$.)*

**2. Second, TransE (Translational Distance Embedding):**  
Trained via **PyKEEN** across 500 epochs with an $L_2$ Euclidean distance metric and margin $\gamma = 1.0$. TransE treats relation types as vector translations: $\mathbf{h} + \mathbf{r} \approx \mathbf{t}$. This forces the embedding space to respect specific directed biological semantics.

**3. Third, Node2Vec (2nd-Order Biased Random Walks):**  
Using $p = 1.0$ and $q = 0.5$ across 10 walks of length 80 per node, intentionally biasing walks toward Depth-First Search (DFS) to explore macro-structural role equivalence across disease pathways.

*(Clicks slide: displays the calibrated ensemble equation.)*

**4. The Calibrated Triad Ensemble:**  
Because raw scores from different algorithms sit on different scales, we developed an out-of-fold rank-averaging ensemble. The final prediction score is calibrated as:
$$S_{\text{Ensemble}} = 0.45 \cdot S_{\text{GCN}} + 0.35 \cdot S_{\text{TransE}} + 0.20 \cdot S_{\text{Node2Vec}}$$

This ensemble leverages the neighborhood aggregation of GCN, the relational geometry of TransE, and the structural walk paths of Node2Vec.

Now, **Krittika** will show the rigorous empirical validation and comparative benchmark results of these models.

---

### ACT VII: MODEL EVALUATION & COMPARATIVE BENCHMARKS
**(08:15 – 09:30)**

*(KRITTIKA MAJUMDER steps forward, presenting the evaluation metrics and benchmark tables on screen: "Rigorous Held-Out Evaluation Results".)*

**KRITTIKA MAJUMDER:**  
Thank you, Roshan. To ensure our models were not merely memorizing graph connections, we established a strict **Held-Out Treatment Validation Protocol**.

*(Points to the split diagram: 80% train, 10% validation, 10% held-out test.)*

We held out 20% of known approved `TREATS` edges, completely removed them from the training graph, and retrained the embeddings from scratch over **three independent random splits**. We compared our models against a strong domain baseline: the **Gene-Overlap Baseline**, which scores drug-disease pairs by summing the association scores of shared target genes.

*(Points to the comparative evaluation table on screen.)*

Here are our empirical findings across repeated splits:
- **Baseline (Gene Overlap):** Achieved an ROC-AUC of 0.809, confirming that shared genetics carries substantial signal, but collapsed on **AUPRC with only 0.040**.
- **Node2Vec:** Reached an ROC-AUC of $0.758 \pm 0.108$ and AUPRC of $0.167$.
- **TransE:** Reached an ROC-AUC of $0.768 \pm 0.063$ and AUPRC of $0.102$.
- **GCN Autoencoder:** Was the **clear top-performing architecture**, achieving the highest average **ROC-AUC of 0.857** and an **AUPRC of 0.232**, alongside a Mean Reciprocal Rank (MRR) of $0.203$ and a Hits@20 of $0.417$.

*(Draws attention to the standard deviation metric.)*

In the spirit of honest scientific reporting, our report highlights that AUPRC exhibited a standard deviation of $0.288$. Because the positive approved cohort in this seed network contains 23 treatment pairs, metric sensitivity is high across splits. Nevertheless, our GCN and ensemble significantly outperform random chance (AUC 0.50) and baseline heuristics.

Now, **Subhangi** will demonstrate how we translate these raw numbers into explainable biological mechanisms.

---

### ACT VIII: MULTI-HOP CAUSAL PATHS & CLINICAL VALIDATION
**(09:30 – 10:45)**

*(SUBHANGI AUDDY steps forward, clicking to the slide: "Explainable AI (XAI) & Clinical Trial Grounding".)*

**SUBHANGI AUDDY:**  
Thank you, Krittika. Respected committee, in medical science, a high probability score without biological rationale is useless to a clinician. A black-box prediction will never be approved for laboratory validation.

*(Points to the multi-hop causal chain diagram: Drug $\rightarrow$ Target $\rightarrow$ Disease.)*

Therefore, our system implements **Multi-Hop Mechanistic Causal Path Extraction**:
Instead of simply predicting that a drug works, our engine traces the mediating biological path:
$$\text{Drug } (d) \xrightarrow{\text{TARGETS}} \text{Protein Target } (g) \xrightarrow{\text{ASSOCIATED\_WITH}} \text{Disease Indication } (t)$$

For instance, look at our top candidate predictions:
1. **Methotrexate $\rightarrow$ Ulcerative Colitis (Ensemble Score: 0.983):**  
   The system traced the exact mechanistic path through **TNF** (Tumor Necrosis Factor) with 456 co-mentions in PubMed.
2. **Tocilizumab $\rightarrow$ Psoriasis (Ensemble Score: 0.982):**  
   Traced directly through the interleukin-6 receptor **IL6R**.
3. **Dexamethasone $\rightarrow$ COVID-19 (Ensemble Score: 0.955):**  
   Traced via the glucocorticoid receptor **NR3C1**, supported by over 2,013 PubMed citations.

*(Points to the ClinicalTrials.gov badge icons on the slide.)*

Furthermore, we validated our top hypotheses retrospectively against active clinical registries on **ClinicalTrials.gov**:
- Methotrexate for Ulcerative Colitis is currently active in **Phase 2 trials**.
- Dexamethasone is confirmed in **Phase 3 trials**.
- For oncology, our model repurposed *Bortezomib* for Mantle Cell Lymphoma (`NCT03247075`, Phase 3) and AL Amyloidosis (`NCT02482311`, Phase 2/3).

Having proved the data and modeling rigor, **Ritam** will now demonstrate how all of this is delivered through our interactive, full-stack visual platform.

---

### ACT IX: LIVE INTERACTIVE PLATFORM DEMO & UI/UX ENGINEERING
**(10:45 – 13:00)**

*(RITAM DAS GUPTA steps up to the main podium. He plugs his laptop into the projector feed. The screen switches from slides to the crisp, modern Next.js web application running live on `http://localhost:3000`. The interface displays the deep slate canvas, glowing interactive nodes, and real-time inspector dossier.)*

**RITAM DAS GUPTA:**  
Respected professors, everything my team members have described—the 1,184 graph edges, the PyG graph convolutional embeddings, and the multi-hop paths—must be usable by a computational biologist, not trapped inside static CSV files. 

*(Points to the live browser window.)*

I designed and engineered the interactive platform using **Next.js 15 App Router**, **React 19**, **TypeScript 5**, **Tailwind CSS**, and the **Vis.js canvas rendering engine**.

*(Interacts with the Top Application Bar on screen.)*

Let us examine the live architecture:
1. **Top Application Bar & Graph HUD:**  
   At the top, we see the real-time graph metrics: Node density $0.012$, Clustering coefficient $0.64$, and active breadcrumbs. 
   Notice the view switchers: we can toggle seamlessly between **Community Walktrap Clusters**, a **Bipartite Drug-Target View**, and a **Linear Pathway Map**.

*(Types "Bortezomib" into the search bar. The autocomplete dropdown displays the SMILES formula and ChEMBL ID. He hits Enter. The canvas smoothly glides and focuses directly on the Bortezomib cluster while gently dimming unrelated nodes.)*

2. **Graph Interaction & Precision Camera Physics:**  
   When I search for a drug or click any entity, notice the physics engine. We decoupled the selection state from the graph re-render pipeline, completely resolving camera-zoom jitter. Unselected nodes are rendered in translucent muted slate, while direct 1-hop and 2-hop binding targets glow in category-specific hues: **Teal** for Drugs, **Amber** for Genes, **Rose** for Diseases, and **Purple** for Side Effects.

*(Gestures to the Right Sidebar: Contextual Evidence Inspector.)*

3. **The 380px Bioactive Dossier Inspector:**  
   On the right, selecting *Bortezomib* opens its full evidentiary dossier:
   - Here is its exact 2D chemical structure, molecular weight (384.24 g/mol), and SMILES string.
   - Below, our **Repurposing Predictions** display candidate indications: *Mantle Cell Lymphoma* at **94.2% confidence**, and *Systematic AL Amyloidosis* at **87.5%**, complete with $95\%$ bootstrap confidence intervals.
   - Clicking into the **Targets Tab** reveals the exact molecular binding affinities—such as proteasome subunit `PSMB5` with a binding constant $K_d = 2.4 \text{ nM}$.
   - The **Literature & Trials Tab** surfaces clickable **ClinicalTrials.gov NCT identifiers** and verified PubMed DOIs.

*(Switches view to the "Linear Pathway Map".)*

4. **Linear Pathway Deconstruction:**  
   Here, the user can deconstruct complex network hairballs into clean 3-step linear trajectories: Compound $\rightarrow$ Binding Target $\rightarrow$ Phenotypic Endpoint. 

Every single visualization you see here is backed by real model inferences exported directly from our Python pipeline.

I now invite **Shreshta** to present our project's limitations, future roadmap, and conclusion.

---

### ACT X: LIMITATIONS, FUTURE HORIZONS & CLOSING STATEMENT
**(13:00 – 14:30)**

*(SHRESHTA PAL steps forward to conclude the presentation. The slide switches back to "Limitations, Future Scope & Conclusions".)*

**SHRESHTA PAL:**  
Thank you, Ritam. Respected faculty, in computational medicine, acknowledging engineering limitations is just as critical as highlighting our achievements.

*(Walks through the limitations with academic transparency.)*

We document four clear boundaries in our report:
1. **Seed Set Scope:** The current prototype is anchored on 30 drugs and 14 diseases. While statistically robust for a benchmark, scaling will require larger knowledge graphs.
2. **Open-World Negative Labels:** As noted earlier, unannotated drug-disease pairs are treated as negatives during evaluation, which conservatively lowers our observed AUPRC.
3. **Correlation vs. Causation:** A high graph link prediction score constitutes a prioritized *computational hypothesis*—it is not yet clinical proof of efficacy.
4. **Abstract-Level NLP:** Our literature mining parsed abstracts rather than full-text papers, which we plan to expand with BioBERT and transformer-based relation extractors.

*(Clicks to the "Future Scope" roadmap.)*

**Future Scope:**
Moving forward, we will expand our data integration with **STRING DB** for protein-protein interactomes and **Reactome** for biological pathway hierarchies. We also plan to migrate from in-memory NetworkX to a distributed **Neo4j** graph database cluster and evaluate Graph Attention Networks (GAT).

*(Gathers the entire team together with a polite bow.)*

**CONCLUSION:**  
In summary, our team has built an end-to-end, reproducible computational pipeline that extracts multi-source biomedical evidence, builds a 1,184-edge knowledge graph, achieves an **ROC-AUC of 0.857** using Graph Convolutional Networks, and delivers explainable hypotheses through an interactive web platform.

We express our heartfelt gratitude to our guide, **Prof. Sayantani Das**, our HOD, **Prof. Dr. Sandip Mondal**, and the entire department for their continuous mentorship.

We are now open to questions from the honorable evaluation committee. Thank you!

---

*(THE ENTIRE TEAM APPLAUDS POLITELY, TURNING TO FACE THE EXAMINERS FOR THE Q&A DEFENSE.)*

## SCENE END
