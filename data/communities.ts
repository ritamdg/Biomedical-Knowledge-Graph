export interface BiologicalCommunity {
  id: string;
  name: string;
  description: string;
  hullColor: string;
  badgeBg: string;
  badgeText: string;
  borderCol: string;
  drugs: string[];
  genesPrefix: string[];
  keyDiseases: string[];
}

export const BIOLOGICAL_COMMUNITIES: BiologicalCommunity[] = [
  {
    id: 'comm_proteasome',
    name: 'Proteasome Degradation & Ubiquitin',
    description: '26S/20S proteasome core particles, immunoproteasome subunits, and CRL4-CRBN ubiquitin ligase machinery.',
    hullColor: 'rgba(14, 165, 233, 0.12)', // Slate Sky / Indigo
    badgeBg: 'bg-sky-500/10 dark:bg-sky-500/20',
    badgeText: 'text-sky-700 dark:text-sky-300',
    borderCol: 'border-sky-500/40',
    drugs: ['Bortezomib', 'Thalidomide', 'Lenalidomide'],
    genesPrefix: ['PSM', 'ADRM1', 'SEM1', 'CRBN', 'CUL4'],
    keyDiseases: ['plasma cell myeloma']
  },
  {
    id: 'comm_mitochondria',
    name: 'Mitochondrial Bioenergetics & Flux',
    description: 'Respiratory Complex I (NADH dehydrogenase), glycerol-3-phosphate dehydrogenase, and AMPK metabolic energy sensing.',
    hullColor: 'rgba(16, 185, 129, 0.12)', // Emerald
    badgeBg: 'bg-emerald-500/10 dark:bg-emerald-500/20',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    borderCol: 'border-emerald-500/40',
    drugs: ['Metformin', 'Empagliflozin', 'Sitagliptin', 'Liraglutide'],
    genesPrefix: ['MT-ND', 'NDUF', 'GPD2', 'COXFA', 'PRKA'],
    keyDiseases: ['type 2 diabetes mellitus', 'obesity disorder', 'breast carcinoma']
  },
  {
    id: 'comm_cytokine',
    name: 'JAK-STAT & Cytokine Signaling',
    description: 'Transmembrane cytokine receptor complexes, Janus kinases (JAK1/2/3), STAT transcription, and pleiotropic interleukin signaling.',
    hullColor: 'rgba(239, 68, 68, 0.12)', // Crimson / Rose
    badgeBg: 'bg-rose-500/10 dark:bg-rose-500/20',
    badgeText: 'text-rose-700 dark:text-rose-300',
    borderCol: 'border-rose-500/40',
    drugs: ['Baricitinib', 'Tofacitinib', 'Ruxolitinib', 'Tocilizumab', 'Adalimumab', 'Methotrexate'],
    genesPrefix: ['JAK', 'STAT', 'IL6', 'TNF', 'TYK2', 'DHFR'],
    keyDiseases: ['rheumatoid arthritis', 'psoriasis', 'ulcerative colitis', 'COVID-19']
  },
  {
    id: 'comm_tyrosine',
    name: 'Tyrosine Kinase Oncogenic Cascades',
    description: 'Constitutively active fusion kinases (BCR-ABL1), receptor tyrosine kinases (KIT, PDGFRA), and PI3K/mTOR downstream growth survival.',
    hullColor: 'rgba(168, 85, 247, 0.12)', // Purple
    badgeBg: 'bg-purple-500/10 dark:bg-purple-500/20',
    badgeText: 'text-purple-700 dark:text-purple-300',
    borderCol: 'border-purple-500/40',
    drugs: ['Imatinib', 'Sirolimus', 'Tamoxifen', 'Rituximab'],
    genesPrefix: ['ABL', 'KIT', 'PDGFR', 'MTOR', 'ESR1', 'MS4A1', 'DDR'],
    keyDiseases: ['chronic myeloid leukemia', 'breast carcinoma']
  },
  {
    id: 'comm_cyclooxygenase',
    name: 'Cyclooxygenase & Eicosanoid Biosynthesis',
    description: 'Prostaglandin-endoperoxide synthases (COX-1/2), leukotriene receptor signaling, and arachidonic acid inflammatory cascades.',
    hullColor: 'rgba(245, 158, 11, 0.12)', // Amber
    badgeBg: 'bg-amber-500/10 dark:bg-amber-500/20',
    badgeText: 'text-amber-700 dark:text-amber-300',
    borderCol: 'border-amber-500/40',
    drugs: ['Celecoxib', 'Ibuprofen', 'Aspirin', 'Montelukast'],
    genesPrefix: ['PTGS', 'CYP2C', 'ALOX', 'LTB4R', 'CYSLTR'],
    keyDiseases: ['asthma', 'hypertensive disorder']
  },
  {
    id: 'comm_neuro',
    name: 'Cholinergic & Neurodegenerative Axis',
    description: 'Acetylcholinesterase synaptic clearance, NMDA ionotropic glutamate receptor excitotoxicity, and dopaminergic homeostasis.',
    hullColor: 'rgba(99, 102, 241, 0.12)', // Indigo
    badgeBg: 'bg-indigo-500/10 dark:bg-indigo-500/20',
    badgeText: 'text-indigo-700 dark:text-indigo-300',
    borderCol: 'border-indigo-500/40',
    drugs: ['Donepezil', 'Memantine', 'Levodopa'],
    genesPrefix: ['ACHE', 'BCHE', 'GRIN', 'DRD', 'SLC6A'],
    keyDiseases: ['Alzheimer disease', 'Parkinson disease']
  },
  {
    id: 'comm_vascular',
    name: 'Vascular Hemodynamics & Phosphodiesterase',
    description: 'cGMP-specific phosphodiesterase type 5 regulation, renin-angiotensin-aldosterone tone, and beta-adrenergic cardiac signaling.',
    hullColor: 'rgba(20, 184, 166, 0.12)', // Teal
    badgeBg: 'bg-teal-500/10 dark:bg-teal-500/20',
    badgeText: 'text-teal-700 dark:text-teal-300',
    borderCol: 'border-teal-500/40',
    drugs: ['Sildenafil', 'Losartan', 'Propranolol', 'Atorvastatin'],
    genesPrefix: ['PDE5', 'AGTR', 'ADRB', 'HMGCR', 'KCN'],
    keyDiseases: ['pulmonary arterial hypertension', 'hypertensive disorder']
  }
];

export function getNodeCommunity(nodeId: string, nodeType: string): BiologicalCommunity {
  // Check drugs directly
  for (const comm of BIOLOGICAL_COMMUNITIES) {
    if (comm.drugs.some(d => d.toLowerCase() === nodeId.toLowerCase())) {
      return comm;
    }
  }

  // Check genes by prefix
  for (const comm of BIOLOGICAL_COMMUNITIES) {
    if (comm.genesPrefix.some(p => nodeId.toUpperCase().startsWith(p))) {
      return comm;
    }
  }

  // Check diseases
  for (const comm of BIOLOGICAL_COMMUNITIES) {
    if (comm.keyDiseases.some(kd => kd.toLowerCase() === nodeId.toLowerCase())) {
      return comm;
    }
  }

  // Default to general cytokine/signaling
  return BIOLOGICAL_COMMUNITIES[2];
}
