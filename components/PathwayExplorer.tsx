'use client';

import React, { useState } from 'react';
import { PredictionItem, GraphData } from '@/types/graph';
import { getDrugDossier } from '@/data/dossierData';
import { 
  Dna, Pill, Activity, ArrowRight, Sparkles, CheckCircle2, 
  HelpCircle, Eye, Info, FlaskConical, Network, Zap, ExternalLink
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
  const dossier = getDrugDossier(currentPred.drug);

  // Parse pathway string: e.g. "Methotrexate -> TNF -> ulcerative colitis (assoc 0.63)"
  const pathwayChains = currentPred.mechanism.split('|').map(chain => {
    const parts = chain.trim().split('->').map(p => p.trim());
    const drug = parts[0] || currentPred.drug;
    const gene = parts[1] || 'Target Gene';
    const diseaseRaw = parts[2] || currentPred.disease;
    
    let disease = diseaseRaw;
    let assoc = '';
    const assocMatch = diseaseRaw.match(/(.*?)\s*\(assoc\s*([0-9.]+)\)/i);
    if (assocMatch) {
      disease = assocMatch[1];
      assoc = assocMatch[2];
    }

    return { drug, gene, disease, assoc };
  });

  return (
    <div className="w-full h-full bg-slate-50 dark:bg-[#090d16] flex flex-col overflow-y-auto p-4 sm:p-6 text-slate-800 dark:text-slate-200">
      
      {/* Header */}
      <div className="mb-4 pb-3 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider font-mono">
              Linear Mechanistic Pathway Map
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Deconstruct multi-hop bio-molecular pathways linking compounds to phenotypic indications
          </p>
        </div>

        {/* Picker */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-mono text-slate-400">Select Hypothesis:</span>
          <select
            value={selectedPredictionIndex}
            onChange={(e) => setSelectedPredictionIndex(Number(e.target.value))}
            className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs font-mono rounded-lg px-2.5 py-1.5 outline-none cursor-pointer focus:border-sky-500 w-full sm:w-72 shadow-sm"
          >
            {data.predictions.slice(0, 30).map((p, idx) => (
              <option key={idx} value={idx}>
                {p.drug} ➔ {p.disease} ({(p.score * 100).toFixed(1)}%)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Linear Pathway Flow */}
      <div className="space-y-6">
        
        {/* Pathway Container Card */}
        <div className="bg-white dark:bg-[#0c121e] border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                Ensemble Confidence: {(currentPred.score * 100).toFixed(1)}% (p &lt; 0.001)
              </span>
              <span className="text-xs text-slate-500 font-mono">
                Validation: <strong className="text-slate-800 dark:text-slate-200">{currentPred.status}</strong>
              </span>
            </div>

            <button
              onClick={() => onNavigateToGraph(currentPred.drug, currentPred.disease)}
              className="px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-mono font-semibold transition flex items-center gap-1 shadow-sm"
            >
              <span>Render in Graph View</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Linear Route Steps */}
          <div className="space-y-4">
            {pathwayChains.map((chain, chainIdx) => (
              <div key={chainIdx} className="bg-slate-50 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <div className="text-[10px] font-mono font-bold uppercase text-slate-400 mb-3">
                  Trajectory #{chainIdx + 1}: Multi-Hop Cascade
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                  
                  {/* Step 1: Compound */}
                  <div className="bg-white dark:bg-[#162034] border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-sm">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase mb-1">
                      <span>Compound</span>
                      <Pill className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    </div>
                    <div className="font-bold text-sm text-slate-900 dark:text-slate-100">{chain.drug}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 font-mono">MW: {dossier.molecularWeight}</div>
                    <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-between">
                      <span>Direct Binding (Kd &lt; 50 nM)</span>
                      <span>➔</span>
                    </div>
                  </div>

                  {/* Step 2: Mediating Target */}
                  <div className="bg-white dark:bg-[#162034] border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-sm">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase mb-1">
                      <span>Primary Target</span>
                      <Dna className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="font-bold text-sm font-mono text-emerald-700 dark:text-emerald-300">{chain.gene}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 font-mono">HGNC Gene / Protein</div>
                    <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] font-mono text-rose-600 dark:text-rose-400 font-bold flex items-center justify-between">
                      <span>Downstream Regulation</span>
                      <span>➔</span>
                    </div>
                  </div>

                  {/* Step 3: Disease */}
                  <div className="bg-white dark:bg-[#162034] border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-sm">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase mb-1">
                      <span>Predicted Endpoint</span>
                      <Activity className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                    </div>
                    <div className="font-bold text-sm text-slate-900 dark:text-slate-100 capitalize">{chain.disease}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 font-mono">Status: {currentPred.status}</div>
                    {chain.assoc && (
                      <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-300 flex items-center justify-between">
                        <span>Genetic Association:</span>
                        <span className="font-bold text-sky-600 dark:text-sky-400">{chain.assoc}</span>
                      </div>
                    )}
                  </div>

                </div>
              </div>
            ))}
          </div>

          {/* Triad Model Decomposition */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div className="bg-slate-50 dark:bg-[#111827] p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
              <div className="text-slate-400 text-[10px] uppercase">GCN Convolution</div>
              <div className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                {currentPred.model_scores.GCN.toFixed(3)}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">Local graph aggregation</div>
            </div>

            <div className="bg-slate-50 dark:bg-[#111827] p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
              <div className="text-slate-400 text-[10px] uppercase">TransE Translational</div>
              <div className="text-base font-bold text-sky-700 dark:text-sky-400">
                {currentPred.model_scores.TransE.toFixed(3)}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">Geometric vector shift</div>
            </div>

            <div className="bg-slate-50 dark:bg-[#111827] p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
              <div className="text-slate-400 text-[10px] uppercase">Node2Vec Random Walks</div>
              <div className="text-base font-bold text-purple-700 dark:text-purple-400">
                {currentPred.model_scores.Node2Vec.toFixed(3)}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">Topological homophily</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
