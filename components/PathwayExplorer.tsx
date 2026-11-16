'use client';

import React, { useState } from 'react';
import { PredictionItem, GraphData } from '@/types/graph';
import { 
  Dna, Pill, Activity, ArrowRight, Sparkles, CheckCircle2, 
  HelpCircle, Eye, Info, FlaskConical, Network, Zap
} from 'lucide-react';

interface PathwayExplorerProps {
  data: GraphData;
  onNavigateToGraph: (drug: string, disease: string) => void;
}

export default function PathwayExplorer({
  data,
  onNavigateToGraph
}: PathwayExplorerProps) {
  const [selectedPredictionIndex, setSelectedPredictionIndex] = useState<number>(0);

  const currentPred = data.predictions[selectedPredictionIndex] || data.predictions[0];

  // Parse mechanism string: e.g. "Methotrexate -> TNF -> ulcerative colitis (assoc 0.63)"
  // or "Methotrexate -> TNF -> asthma (assoc 0.37) | Methotrexate -> DHFR -> asthma (assoc 0.26)"
  const pathwayChains = currentPred.mechanism.split('|').map(chain => {
    const parts = chain.trim().split('->').map(p => p.trim());
    const drug = parts[0] || currentPred.drug;
    const gene = parts[1] || 'Target Gene';
    const diseaseRaw = parts[2] || currentPred.disease;
    
    // Extract association score if in parentheses
    let disease = diseaseRaw;
    let assoc = '';
    const assocMatch = diseaseRaw.match(/(.*?)\s*\(assoc\s*([0-9.]+)\)/i);
    if (assocMatch) {
      disease = assocMatch[1];
      assoc = assocMatch[2];
    }

    return { drug, gene, disease, assoc };
  });

  // Find drug node and disease node details
  const drugNode = data.nodes.find(n => n.id.toLowerCase() === currentPred.drug.toLowerCase());
  const diseaseNode = data.nodes.find(n => n.id.toLowerCase() === currentPred.disease.toLowerCase());

  return (
    <div className="w-full h-full bg-[#0b101e] flex flex-col overflow-hidden text-slate-200">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-slate-800 bg-[#111827]/80 backdrop-blur-md shrink-0">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-bold text-white">Biological Mechanism Pathway Visualizer</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Deep-dive into multi-hop paths explaining how an AI prediction connects a compound to a disease through biological targets.
            </p>
          </div>

          {/* Quick Dropdown Picker */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-slate-400 shrink-0">Select Pair:</span>
            <select
              value={selectedPredictionIndex}
              onChange={(e) => setSelectedPredictionIndex(Number(e.target.value))}
              className="bg-[#162032] border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 outline-none cursor-pointer focus:border-cyan-400 w-full sm:w-72"
            >
              {data.predictions.slice(0, 30).map((p, idx) => (
                <option key={idx} value={idx} className="bg-slate-900 text-slate-200">
                  {p.drug} ➔ {p.disease} ({(p.score * 100).toFixed(1)}%)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Pathway Canvas */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
        
        {/* Highlight Card */}
        <div className="bg-gradient-to-r from-cyan-950/40 via-slate-900/60 to-rose-950/40 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 bg-amber-400/10 border border-amber-400/20 px-2.5 py-1 rounded-full">
                AI Repurposing Hypothesis
              </span>
              <span className="text-xs text-slate-400">
                Confidence: <strong className="text-white">{(currentPred.score * 100).toFixed(1)}%</strong>
              </span>
            </div>

            <button
              onClick={() => onNavigateToGraph(currentPred.drug, currentPred.disease)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-400/40 rounded-xl text-xs font-semibold transition"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Explore in Graph View</span>
            </button>
          </div>

          {/* Interactive Multi-hop Diagram */}
          <div className="space-y-6">
            {pathwayChains.map((chain, chainIdx) => (
              <div key={chainIdx} className="bg-[#131b2e]/90 border border-slate-800 rounded-xl p-5">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-4">
                  Pathway Route #{chainIdx + 1}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center relative">
                  
                  {/* Step 1: Drug */}
                  <div className="bg-[#19243a] border border-cyan-500/30 rounded-xl p-4 relative group hover:border-cyan-400 transition">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Compound / Drug</span>
                      <Pill className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div className="text-lg font-bold text-white">{chain.drug}</div>
                    <div className="text-xs text-slate-400 mt-1">
                      {drugNode ? `${drugNode.degree} network connections` : 'Known active compound'}
                    </div>
                    <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                      Relation: <span className="text-emerald-400 font-mono font-semibold">TARGETS ➔</span>
                    </div>
                  </div>

                  {/* Step 2: Target Protein / Gene */}
                  <div className="bg-[#19243a] border border-emerald-500/30 rounded-xl p-4 relative group hover:border-emerald-400 transition">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Mediating Target (Gene)</span>
                      <Dna className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="text-lg font-bold text-emerald-300 font-mono">{chain.gene}</div>
                    <div className="text-xs text-slate-400 mt-1">
                      Key biomolecular hub & functional target
                    </div>
                    <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                      Relation: <span className="text-rose-400 font-mono font-semibold">ASSOCIATED_WITH ➔</span>
                    </div>
                  </div>

                  {/* Step 3: Disease */}
                  <div className="bg-[#19243a] border border-rose-500/30 rounded-xl p-4 relative group hover:border-rose-400 transition">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">Predicted Indication</span>
                      <Activity className="w-4 h-4 text-rose-400" />
                    </div>
                    <div className="text-lg font-bold text-white capitalize">{chain.disease}</div>
                    <div className="text-xs text-slate-400 mt-1">
                      Status: <strong className="text-indigo-300">{currentPred.status}</strong>
                    </div>
                    {chain.assoc && (
                      <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                        <span>Target-Disease Assoc:</span>
                        <span className="text-amber-400 font-mono font-bold">{chain.assoc}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Model Confidence Breakdown Box */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800 text-xs">
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
              <div className="text-slate-400 font-semibold mb-1">GCN Graph Convolution</div>
              <div className="text-lg font-bold text-emerald-400 font-mono">
                {currentPred.model_scores.GCN.toFixed(3)}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Local neighborhood aggregations & target embeddings</p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
              <div className="text-slate-400 font-semibold mb-1">TransE Translational</div>
              <div className="text-lg font-bold text-cyan-400 font-mono">
                {currentPred.model_scores.TransE.toFixed(3)}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Geometric vector translations across relation types</p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
              <div className="text-slate-400 font-semibold mb-1">Node2Vec Random Walks</div>
              <div className="text-lg font-bold text-purple-400 font-mono">
                {currentPred.model_scores.Node2Vec.toFixed(3)}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Structural graph connectivity & path context</p>
            </div>
          </div>
        </div>

        {/* Biological Context & Verification Guide */}
        <div className="bg-[#141d2f] border border-slate-800 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Info className="w-4 h-4 text-cyan-400" />
            <span>How Knowledge Graph Repurposing Works</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300 leading-relaxed">
            <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/80">
              <h4 className="font-semibold text-cyan-400 mb-1">1. Target Identification</h4>
              <p className="text-slate-400">
                A drug targets one or more proteins/genes (e.g., Methotrexate targets DHFR and modulates TNF signaling).
              </p>
            </div>
            <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/80">
              <h4 className="font-semibold text-emerald-400 mb-1">2. Target-Disease Linkage</h4>
              <p className="text-slate-400">
                The target gene plays a known pathological or inflammatory role in a different disease (e.g. TNF association with ulcerative colitis).
              </p>
            </div>
            <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/80">
              <h4 className="font-semibold text-amber-400 mb-1">3. Graph Inference & Ensemble</h4>
              <p className="text-slate-400">
                Machine learning models compute topological link probabilities, predicting therapeutic efficacy even without existing direct clinical trials.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
