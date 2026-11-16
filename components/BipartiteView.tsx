'use client';

import React, { useState, useMemo } from 'react';
import { GraphData, GraphNode } from '@/types/graph';
import { getDrugDossier } from '@/data/dossierData';
import { Pill, Dna, Activity, ArrowRight, Sparkles, Filter, Search } from 'lucide-react';

interface BipartiteViewProps {
  data: GraphData;
  onSelectNode: (node: GraphNode) => void;
  onHighlightPathway: (drug: string, disease: string) => void;
}

export default function BipartiteView({
  data,
  onSelectNode,
  onHighlightPathway
}: BipartiteViewProps) {
  const [selectedDrug, setSelectedDrug] = useState<string>('Bortezomib');
  const [targetSearch, setTargetSearch] = useState('');

  // Drugs list
  const drugs = useMemo(() => {
    return data.nodes.filter(n => n.type === 'Drug').sort((a, b) => b.degree - a.degree);
  }, [data.nodes]);

  // Active drug dossier
  const dossier = getDrugDossier(selectedDrug);

  // Targets connected to selected drug
  const connectedTargets = useMemo(() => {
    const targetSet = new Set<string>();
    data.edges.forEach(e => {
      if (e.source.toLowerCase() === selectedDrug.toLowerCase() && e.relation === 'TARGETS') {
        targetSet.add(e.target);
      }
    });
    
    // Also add explicit targets from dossier if any missing
    dossier.targets.forEach(t => targetSet.add(t.symbol));

    let list = Array.from(targetSet);
    if (targetSearch.trim()) {
      list = list.filter(t => t.toLowerCase().includes(targetSearch.toLowerCase()));
    }
    return list;
  }, [selectedDrug, data.edges, dossier.targets, targetSearch]);

  // Diseases connected or predicted for selected drug
  const indications = useMemo(() => {
    const list: { disease: string; score: number; status: string }[] = [];
    
    // Predictions from dataset
    data.predictions.forEach(p => {
      if (p.drug.toLowerCase() === selectedDrug.toLowerCase()) {
        list.push({ disease: p.disease, score: p.score, status: p.status });
      }
    });

    // Also clinical trials investigated for
    data.edges.forEach(e => {
      if (e.source.toLowerCase() === selectedDrug.toLowerCase() && (e.relation === 'INVESTIGATED_FOR' || e.relation === 'TREATS')) {
        if (!list.some(item => item.disease.toLowerCase() === e.target.toLowerCase())) {
          list.push({ disease: e.target, score: e.confidence, status: e.evidence || 'Clinical trial' });
        }
      }
    });

    return list.sort((a, b) => b.score - a.score);
  }, [selectedDrug, data.predictions, data.edges]);

  return (
    <div className="w-full h-full bg-slate-50 dark:bg-[#090d16] p-4 sm:p-6 flex flex-col overflow-hidden text-slate-800 dark:text-slate-200">
      
      {/* Top Banner */}
      <div className="mb-4 pb-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider font-mono">
            Bipartite Tripartite Layer View
          </h2>
          <p className="text-xs text-slate-500">
            Hierarchical mapping: Bioactive Compounds ➔ Mediating Protein Targets ➔ Disease Indications
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20">
            Compound: {selectedDrug}
          </span>
          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
            {connectedTargets.length} Direct Targets
          </span>
        </div>
      </div>

      {/* 3 Column Bipartite Workspace */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 min-h-0">
        
        {/* Column 1: Bioactive Compounds (Drugs) */}
        <div className="bg-white dark:bg-[#0c121e] border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col overflow-hidden shadow-sm">
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111827] flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-sky-700 dark:text-sky-300 uppercase">
              <Pill className="w-3.5 h-3.5" />
              <span>Bioactive Compounds (30)</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {drugs.map(d => {
              const active = d.id.toLowerCase() === selectedDrug.toLowerCase();
              return (
                <button
                  key={d.id}
                  onClick={() => {
                    setSelectedDrug(d.id);
                    onSelectNode(d);
                  }}
                  className={`w-full text-left p-2.5 rounded-lg border transition text-xs flex items-center justify-between ${
                    active 
                      ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-400 dark:border-sky-600 font-bold text-sky-900 dark:text-sky-100 shadow-sm' 
                      : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div>
                    <div className="font-semibold text-xs">{d.label}</div>
                    <div className="text-[10px] text-slate-400 font-mono">deg: {d.degree} connections</div>
                  </div>
                  {active && <ArrowRight className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 2: Mediating Protein Targets (Genes) */}
        <div className="bg-white dark:bg-[#0c121e] border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col overflow-hidden shadow-sm">
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111827] flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase">
              <Dna className="w-3.5 h-3.5" />
              <span>Protein Targets ({connectedTargets.length})</span>
            </div>
            <div className="w-28 relative">
              <input
                type="text"
                placeholder="Filter targets..."
                value={targetSearch}
                onChange={(e) => setTargetSearch(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded px-1.5 py-0.5 text-[10px] font-mono outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {connectedTargets.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No matching targets found.
              </div>
            ) : (
              connectedTargets.map(tgt => {
                const targetNode = data.nodes.find(n => n.id.toLowerCase() === tgt.toLowerCase());
                const dossierTarget = dossier.targets.find(t => t.symbol.toLowerCase() === tgt.toLowerCase());

                return (
                  <div
                    key={tgt}
                    onClick={() => {
                      if (targetNode) onSelectNode(targetNode);
                    }}
                    className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 cursor-pointer transition text-xs flex items-center justify-between group"
                  >
                    <div>
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                        {tgt}
                      </span>
                      {dossierTarget && (
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                          {dossierTarget.type} • {dossierTarget.uniprot}
                        </div>
                      )}
                    </div>
                    {dossierTarget?.affinity ? (
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        {dossierTarget.affinity}
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-slate-400">
                        deg: {targetNode?.degree || 4}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Column 3: Target Indications (Diseases) */}
        <div className="bg-white dark:bg-[#0c121e] border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col overflow-hidden shadow-sm">
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111827] flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-rose-700 dark:text-rose-300 uppercase">
              <Activity className="w-3.5 h-3.5" />
              <span>Indications & Predictions ({indications.length})</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
            {indications.map((ind, i) => (
              <div
                key={i}
                className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-rose-500/40 hover:bg-rose-50/50 dark:hover:bg-rose-950/20 transition text-xs group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-900 dark:text-slate-100 capitalize">
                    {ind.disease}
                  </span>
                  <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                    {(ind.score * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span className="truncate pr-2">{ind.status}</span>
                  <button
                    onClick={() => onHighlightPathway(selectedDrug, ind.disease)}
                    className="text-sky-600 dark:text-sky-400 hover:underline shrink-0"
                  >
                    Inspect Axis ➔
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
