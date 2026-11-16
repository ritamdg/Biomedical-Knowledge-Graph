export type NodeType = 'Drug' | 'Gene' | 'Disease' | 'Side_Effect';

export type RelationType = 
  | 'TARGETS'
  | 'CAUSES'
  | 'INVESTIGATED_FOR'
  | 'TREATS'
  | 'ASSOCIATED_WITH'
  | 'PREDICTED';

export type InteractionMechanism = 
  | 'Direct Binding'
  | 'Downstream Inhibition'
  | 'Transcriptional Modulation'
  | 'Clinical Investigation'
  | 'ML Predicted Repurposing';

export type EvidenceTier = 'Experimental' | 'Literature Curated' | 'ML Predicted';

export type OrganSystem = 'Oncology' | 'Immunology' | 'Metabolic' | 'Neurologic' | 'Cardiovascular';

export type ViewMode = 'clusters' | 'bipartite' | 'pathway';

export interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  degree: number;
  color: string;
  shape?: string;
  size?: number;
  community?: string;
  organSystem?: OrganSystem;
  accession?: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relation: RelationType | string;
  label?: string;
  mechanism?: InteractionMechanism;
  evidenceTier?: EvidenceTier;
  confidence: number;
  affinity?: string; // e.g. "Kd = 2.4 nM"
  evidence?: string;
  color?: string;
  dashes?: boolean | number[];
  width?: number;
}

export interface PredictionItem {
  drug: string;
  disease: string;
  score: number;
  status: string;
  mechanism: string;
  model_scores: {
    Node2Vec: number;
    TransE: number;
    GCN: number;
  };
  pValue?: string;
}

export interface GraphSummary {
  totalNodes: number;
  totalEdges: number;
  totalPredictions: number;
  nodeTypeCounts: Record<NodeType, number>;
  relationCounts: Record<string, number>;
  clusteringCoefficient: number;
  meanDegree: number;
  density: number;
}

export interface GraphData {
  summary: GraphSummary;
  nodes: GraphNode[];
  edges: GraphEdge[];
  predictions: PredictionItem[];
}
