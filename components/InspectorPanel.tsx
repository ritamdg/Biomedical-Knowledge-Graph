'use client';

import React, { useMemo } from 'react';
import { GraphData, GraphNode, GraphEdge, NodeType } from '@/types/graph';
import { 
  Pill, Dna, Activity, AlertTriangle, ArrowRight, ExternalLink, 
  Sparkles, CheckCircle2, FlaskConical, Target, ShieldCheck, X
} from 'lucide-react';

interface InspectorPanelProps {
  data: GraphData;
  selectedNode: GraphNode | null;
  selectedEdge: GraphEdge | null;
  onClose: () => void;
  onSelectNodeById: (nodeId: string) => void;
  onViewPredictionPathway: (drug: string, disease: string) => void;
}

const TYPE_ICONS: Record<NodeType, any> = {
  Drug: Pill,
  Disease: Activity,
  Gene: Dna,
  Side_Effect: AlertTriangle
};

const TYPE_COLORS: Record<NodeType, { text: string; bg: string; border: string }> = {
  Drug: { text: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30' },
  Disease: { text: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30' },
  Gene: { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
  Side_Effect: { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' }
};

export default function InspectorPanel({
  data,
  selectedNode,
  selectedEdge,
  onClose,
  onSelectNodeById,
  onViewPredictionPathway
}: InspectorPanelProps) {

  // Compute connections for selected node
  const connections = useMemo(() => {
    if (!selectedNode) return null;

    const id = selectedNode.id;
    const targets: { node: GraphNode; relation: string; evidence?: string }[] = [];
    const diseasesTreated: { node: GraphNode; relation: string; evidence?: string }[] = [];
    const clinicalTrials: { node: GraphNode; relation: string; evidence?: string }[] = [];
    const sideEffects: { node: GraphNode; relation: string; evidence?: string }[] = [];
    const targetingDrugs: { node: GraphNode; relation: string; evidence?: string }[] = [];
    const associatedDiseases: { node: GraphNode; relation: string; evidence?: string }[] = [];

    data.edges.forEach(e => {
      let otherId: string | null = null;
      let isOutgoing = false;

      if (e.source === id) {
        otherId = e.target;
        isOutgoing = true;
      } else if (e.target === id) {
        otherId = e.source;
        isOutgoing = false;
      }

      if (!otherId) return;
      const otherNode = data.nodes.find(n => n.id === otherId);
      if (!otherNode) return;

      if (selectedNode.type === 'Drug') {
        if (otherNode.type === 'Gene' && e.relation === 'TARGETS') {
          targets.push({ node: otherNode, relation: e.relation, evidence: e.evidence });
        } else if (otherNode.type === 'Disease') {
          if (e.relation === 'TREATS') {
            diseasesTreated.push({ node: otherNode, relation: e.relation, evidence: e.evidence });
          } else if (e.relation === 'INVESTIGATED_FOR') {
            clinicalTrials.push({ node: otherNode, relation: e.label || e.relation, evidence: e.evidence });
          }
        } else if (otherNode.type === 'Side_Effect' && e.relation === 'CAUSES') {
          sideEffects.push({ node: otherNode, relation: e.relation, evidence: e.evidence });
        }
      } else if (selectedNode.type === 'Gene') {
        if (otherNode.type === 'Drug') {
          targetingDrugs.push({ node: otherNode, relation: e.relation, evidence: e.evidence });
        } else if (otherNode.type === 'Disease') {
          associatedDiseases.push({ node: otherNode, relation: e.relation, evidence: e.evidence });
        }
      } else if (selectedNode.type === 'Disease') {
        if (otherNode.type === 'Drug') {
          if (e.relation === 'TREATS') {
            diseasesTreated.push({ node: otherNode, relation: e.relation, evidence: e.evidence });
          } else if (e.relation === 'INVESTIGATED_FOR') {
            clinicalTrials.push({ node: otherNode, relation: e.label || e.relation, evidence: e.evidence });
          }
        } else if (otherNode.type === 'Gene') {
          targets.push({ node: otherNode, relation: e.relation, evidence: e.evidence });
        }
      } else if (selectedNode.type === 'Side_Effect') {
        if (otherNode.type === 'Drug') {
          targetingDrugs.push({ node: otherNode, relation: e.relation, evidence: e.evidence });
        }
      }
    });

    // Check relevant predictions
    const predictions = data.predictions.filter(p => 
      p.drug.toLowerCase() === id.toLowerCase() || 
      p.disease.toLowerCase() === id.toLowerCase()
    );

    return {
      targets,
      diseasesTreated,
      clinicalTrials,
      sideEffects,
      targetingDrugs,
      associatedDiseases,
      predictions
    };
  }, [selectedNode, data]);

  // If edge selected
  if (selectedEdge) {
    const sourceNode = data.nodes.find(n => n.id === selectedEdge.source);
    const targetNode = data.nodes.find(n => n.id === selectedEdge.target);

    return (
      <div className="w-full h-full bg-[#111827] border-l border-slate-800 p-5 flex flex-col overflow-y-auto text-slate-200">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: selectedEdge.color || '#a29bfe' }}></span>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Relation Inspector</span>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#1a2336] border border-slate-700/60 rounded-xl p-4 mb-4">
          <div className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider mb-2">Connected Entities</div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <button
              onClick={() => onSelectNodeById(selectedEdge.source)}
              className="px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-cyan-500/20 border border-slate-700 hover:border-cyan-500/40 text-left font-medium transition"
            >
              <div className="text-[10px] text-slate-400 uppercase">{sourceNode?.type || 'Source'}</div>
              <div className="text-slate-100 font-semibold">{selectedEdge.source}</div>
            </button>

            <div className="flex flex-col items-center">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-amber-300">
                {selectedEdge.relation}
              </span>
              <ArrowRight className="w-4 h-4 text-slate-500 my-1" />
            </div>

            <button
              onClick={() => onSelectNodeById(selectedEdge.target)}
              className="px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-rose-500/20 border border-slate-700 hover:border-rose-500/40 text-left font-medium transition"
            >
              <div className="text-[10px] text-slate-400 uppercase">{targetNode?.type || 'Target'}</div>
              <div className="text-slate-100 font-semibold">{selectedEdge.target}</div>
            </button>
          </div>
        </div>

        {/* Evidence & Confidence */}
        <div className="space-y-3">
          <div className="bg-[#162032] border border-slate-800 rounded-xl p-3.5">
            <div className="text-[11px] font-semibold text-slate-400 uppercase mb-1">Confidence Score</div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-lg font-bold text-emerald-400">
                {Math.round((selectedEdge.confidence ?? 1.0) * 100)}%
              </span>
              <span className="text-xs text-slate-400">Normalized Weight</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-2 rounded-full" 
                style={{ width: `${Math.round((selectedEdge.confidence ?? 1.0) * 100)}%` }}
              />
            </div>
          </div>

          {selectedEdge.evidence && (
            <div className="bg-[#162032] border border-slate-800 rounded-xl p-3.5">
              <div className="text-[11px] font-semibold text-slate-400 uppercase mb-1">Source & Evidence</div>
              <p className="text-xs text-slate-300 font-mono leading-relaxed">{selectedEdge.evidence}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // If node selected
  if (selectedNode && connections) {
    const IconComponent = TYPE_ICONS[selectedNode.type] || Target;
    const style = TYPE_COLORS[selectedNode.type] || TYPE_COLORS.Drug;

    return (
      <div className="w-full h-full bg-[#111827] border-l border-slate-800 p-5 flex flex-col overflow-y-auto text-slate-200">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4 mb-4">
          <div className="flex items-start gap-3">
            <div className={`p-2.5 rounded-xl border ${style.bg} ${style.border} ${style.text}`}>
              <IconComponent className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-tight">{selectedNode.label}</h2>
                <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${style.bg} ${style.border} ${style.text}`}>
                  {selectedNode.type}
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Degree: <strong className="text-slate-200">{selectedNode.degree}</strong> direct connections
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Tabs / Groups based on Type */}
        <div className="space-y-4 flex-1">

          {/* AI Repurposing Predictions (Highlighted) */}
          {connections.predictions.length > 0 && (
            <div className="bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 rounded-xl p-3.5 shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>AI Repurposing Predictions ({connections.predictions.length})</span>
                </div>
              </div>
              <div className="space-y-2">
                {connections.predictions.slice(0, 3).map((pred, i) => (
                  <div key={i} className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5 text-xs">
                    <div className="flex items-center justify-between font-medium">
                      <span className="text-white">
                        {pred.drug} ➔ {pred.disease}
                      </span>
                      <span className="text-amber-400 font-mono font-bold">
                        {(pred.score * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">{pred.mechanism}</div>
                    <button
                      onClick={() => onViewPredictionPathway(pred.drug, pred.disease)}
                      className="mt-2 text-[10px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-medium"
                    >
                      <span>Highlight Pathway in Graph</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* For Drug: Target Genes */}
          {connections.targets.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Target Genes ({connections.targets.length})
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                {connections.targets.map(({ node, evidence }) => (
                  <button
                    key={node.id}
                    onClick={() => onSelectNodeById(node.id)}
                    title={`Evidence: ${evidence || 'Known Target'}`}
                    className="px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-emerald-300 text-xs font-mono transition flex items-center gap-1"
                  >
                    <Dna className="w-3 h-3" />
                    <span>{node.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* For Drug: Investigated For Clinical Trials */}
          {connections.clinicalTrials.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Investigated Trials ({connections.clinicalTrials.length})
                </span>
              </div>
              <div className="space-y-1.5">
                {connections.clinicalTrials.map(({ node, relation }) => (
                  <button
                    key={node.id}
                    onClick={() => onSelectNodeById(node.id)}
                    className="w-full text-left px-2.5 py-1.5 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 rounded-lg text-xs transition flex items-center justify-between"
                  >
                    <span className="text-slate-200 font-medium">{node.label}</span>
                    <span className="text-[10px] font-mono text-purple-300 bg-purple-900/40 px-2 py-0.5 rounded">
                      {relation}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* For Drug: Diseases Treated */}
          {connections.diseasesTreated.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Approved Indications ({connections.diseasesTreated.length})
                </span>
              </div>
              <div className="space-y-1.5">
                {connections.diseasesTreated.map(({ node }) => (
                  <button
                    key={node.id}
                    onClick={() => onSelectNodeById(node.id)}
                    className="w-full text-left px-2.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-lg text-xs transition flex items-center justify-between"
                  >
                    <span className="text-rose-200 font-medium">{node.label}</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* For Drug: Side Effects */}
          {connections.sideEffects.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Associated Side Effects ({connections.sideEffects.length})
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {connections.sideEffects.map(({ node }) => (
                  <button
                    key={node.id}
                    onClick={() => onSelectNodeById(node.id)}
                    className="px-2 py-1 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg text-amber-300 text-xs transition flex items-center gap-1"
                  >
                    <AlertTriangle className="w-3 h-3" />
                    <span>{node.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* For Gene / Side Effect: Targeting Drugs */}
          {connections.targetingDrugs.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Connected Drugs ({connections.targetingDrugs.length})
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                {connections.targetingDrugs.map(({ node }) => (
                  <button
                    key={node.id}
                    onClick={() => onSelectNodeById(node.id)}
                    className="px-2 py-1 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-cyan-300 text-xs transition flex items-center gap-1"
                  >
                    <Pill className="w-3 h-3" />
                    <span>{node.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* For Gene: Associated Diseases */}
          {connections.associatedDiseases.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Associated Diseases ({connections.associatedDiseases.length})
                </span>
              </div>
              <div className="space-y-1.5">
                {connections.associatedDiseases.map(({ node }) => (
                  <button
                    key={node.id}
                    onClick={() => onSelectNodeById(node.id)}
                    className="w-full text-left px-2.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-lg text-xs transition"
                  >
                    <span className="text-rose-200 font-medium">{node.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Default state when nothing selected
  return (
    <div className="w-full h-full bg-[#111827] border-l border-slate-800 p-5 flex flex-col justify-center items-center text-center text-slate-400">
      <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-3">
        <Target className="w-7 h-7" />
      </div>
      <h3 className="text-sm font-semibold text-slate-200 mb-1">Interactive Inspector</h3>
      <p className="text-xs text-slate-400 max-w-xs leading-relaxed mb-4">
        Click any Drug, Gene, Disease node or relation edge on the graph to inspect biological connections, clinical trial phases, and evidence.
      </p>
      <div className="space-y-2 text-left w-full max-w-xs text-xs bg-slate-900/60 border border-slate-800 rounded-xl p-3">
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-2 h-2 rounded-full bg-cyan-400" />
          <span>Drugs (30 compound nodes)</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Genes / Protein Targets (381)</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-2 h-2 rounded-full bg-rose-400" />
          <span>Diseases & Indications (14)</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span>Side Effects (8)</span>
        </div>
      </div>
    </div>
  );
}
