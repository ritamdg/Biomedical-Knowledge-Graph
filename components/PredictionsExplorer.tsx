'use client';

import React, { useState, useMemo } from 'react';
import { PredictionItem } from '@/types/graph';
import { 
  Sparkles, Search, Filter, ArrowRight, ExternalLink, 
  BarChart2, Eye, ShieldCheck, CheckCircle2
} from 'lucide-react';

interface PredictionsExplorerProps {
  predictions: PredictionItem[];
  onSelectPredictionForGraph: (drug: string, disease: string, mechanism: string) => void;
}

export default function PredictionsExplorer({
  predictions,
  onSelectPredictionForGraph
}: PredictionsExplorerProps) {
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [minScore, setMinScore] = useState<number>(0.80);
  const [sortBy, setSortBy] = useState<'ensemble' | 'gcn' | 'transe' | 'node2vec'>('ensemble');

  const statuses = useMemo(() => {
    const set = new Set(predictions.map(p => p.status));
    return ['ALL', ...Array.from(set)];
  }, [predictions]);

  const filteredPredictions = useMemo(() => {
    return predictions
      .filter(p => {
        if (selectedStatus !== 'ALL' && p.status !== selectedStatus) return false;
        if (p.score < minScore) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return p.drug.toLowerCase().includes(q) || 
                 p.disease.toLowerCase().includes(q) || 
                 p.mechanism.toLowerCase().includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'gcn') return b.model_scores.GCN - a.model_scores.GCN;
        if (sortBy === 'transe') return b.model_scores.TransE - a.model_scores.TransE;
        if (sortBy === 'node2vec') return b.model_scores.Node2Vec - a.model_scores.Node2Vec;
        return b.score - a.score;
      });
  }, [predictions, search, selectedStatus, minScore, sortBy]);

  return (
    <div className="w-full h-full bg-slate-50 dark:bg-[#090d16] flex flex-col overflow-hidden text-slate-800 dark:text-slate-200">
      
      {/* Top Filter and Search Bar */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c121e] shrink-0 space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider font-mono">
                Link-Prediction Ensemble Matrix
              </h2>
              <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                {filteredPredictions.length} Candidates
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Ensemble tri-model scoring (GCN + TransE + Node2Vec) for off-label and novel drug repurposing
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              Cutoff: p &lt; 0.001
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Filter by drug, target, or disease..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#131b2c] border border-slate-200 dark:border-slate-800 rounded-lg pl-8 pr-2.5 py-1.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-sky-500 font-mono text-xs"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-[#131b2c] border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-transparent border-none text-slate-800 dark:text-slate-200 outline-none w-full cursor-pointer text-xs font-mono"
            >
              {statuses.map(st => (
                <option key={st} value={st} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                  {st === 'ALL' ? 'All Validation Statuses' : st}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-[#131b2c] border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs">
            <BarChart2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-transparent border-none text-slate-800 dark:text-slate-200 outline-none w-full cursor-pointer text-xs font-mono"
            >
              <option value="ensemble" className="bg-white dark:bg-slate-900">Sort: Ensemble Confidence</option>
              <option value="gcn" className="bg-white dark:bg-slate-900">Sort: GCN Score</option>
              <option value="transe" className="bg-white dark:bg-slate-900">Sort: TransE Translation</option>
              <option value="node2vec" className="bg-white dark:bg-slate-900">Sort: Node2Vec Embedding</option>
            </select>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 dark:bg-[#131b2c] border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs font-mono">
            <span className="text-slate-500 shrink-0">Min: <strong className="text-sky-600 dark:text-sky-400 font-bold">{(minScore * 100).toFixed(0)}%</strong></span>
            <input
              type="range"
              min="0.70"
              max="0.98"
              step="0.01"
              value={minScore}
              onChange={(e) => setMinScore(parseFloat(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Table list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {filteredPredictions.map((item, idx) => {
          const isClinical = item.status.toLowerCase().includes('trial') || item.status.toLowerCase().includes('approved');
          return (
            <div
              key={idx}
              className="bg-white dark:bg-[#0c121e] hover:border-sky-500/50 border border-slate-200 dark:border-slate-800 rounded-lg p-3 transition shadow-sm group"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3">
                  <span className="font-mono text-xs text-slate-400 font-bold w-6 text-right">
                    #{idx + 1}
                  </span>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sky-700 dark:text-sky-400 text-sm font-mono">{item.drug}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-bold text-rose-700 dark:text-rose-400 text-sm capitalize">{item.disease}</span>

                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                        isClinical
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                          : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800'
                      }`}>
                        {item.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 font-mono mt-1">
                      {item.mechanism}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 font-mono text-xs">
                  <div className="hidden lg:flex items-center gap-3 text-slate-400 text-[11px]">
                    <div>GCN: <span className="font-bold text-slate-700 dark:text-slate-300">{item.model_scores.GCN.toFixed(3)}</span></div>
                    <div>TransE: <span className="font-bold text-slate-700 dark:text-slate-300">{item.model_scores.TransE.toFixed(3)}</span></div>
                    <div>N2V: <span className="font-bold text-slate-700 dark:text-slate-300">{item.model_scores.Node2Vec.toFixed(3)}</span></div>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] text-slate-400 uppercase">Ensemble</div>
                    <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {(item.score * 100).toFixed(1)}%
                    </div>
                  </div>

                  <button
                    onClick={() => onSelectPredictionForGraph(item.drug, item.disease, item.mechanism)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950 hover:text-sky-600 dark:hover:text-sky-400 border border-slate-200 dark:border-slate-700 text-xs font-mono font-medium transition"
                  >
                    Inspect Axis ➔
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
