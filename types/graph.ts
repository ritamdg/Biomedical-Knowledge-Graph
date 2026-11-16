export type NodeType = 'Drug' | 'Gene' | 'Disease' | 'Side_Effect';

export type RelationType = 
  | 'TARGETS'
  | 'CAUSES'
  | 'INVESTIGATED_FOR'
  | 'TREATS'
  | 'ASSOCIATED_WITH'
  | 'PREDICTED';

export interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  degree: number;
  color: string;
  shape?: string;
  size?: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relation: RelationType | string;
  label?: string;
  confidence: number;
  evidence?: string;
  color?: string;
  dashes?: boolean;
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
}

export interface GraphSummary {
  totalNodes: number;
  totalEdges: number;
  totalPredictions: number;
  nodeTypeCounts: Record<NodeType, number>;
  relationCounts: Record<string, number>;
}

export interface GraphData {
  summary: GraphSummary;
  nodes: GraphNode[];
  edges: GraphEdge[];
  predictions: PredictionItem[];
}
