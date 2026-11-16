'use client';

import React, { useState, useMemo } from 'react';
import { PredictionItem } from '@/types/graph';
import { 
  Sparkles, Search, Filter, ArrowRight, ExternalLink, 
  CheckCircle, Clock, AlertCircle, BarChart2, Eye, ShieldCheck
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
  const [minScore, setMinScore] = useState<number>(0.85);
  const [sortBy, setSortBy] = useState<'ensemble' | 'gcn' | 'transe' | 'node2vec'>('ensemble');

  // Unique status list
  const statuses = useMemo(() => {
    const set = new Set(predictions.map(p => p.status));
    return ['ALL', ...Array.from(set)];
  }, [predictions]);

  // Filtered and sorted predictions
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
    <div className="w-full h-full bg-[#0b101e] flex flex-col overflow-hidden text-slate-200">
      {/* Top Filter and Search Bar */}
      <div className="p-4 sm:p-6 border-b border-slate-800 bg-[#111827]/80 backdrop-blur-md shrink-0 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-bold text-white">AI Drug Repurposing Predictions</h2>
              <span className="text-xs bg-amber-400/20 text-amber-300 font-semibold px-2 py-0.5 rounded-full border border-amber-400/30">
                {filteredPredictions.length} Results
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Ensemble predictions combining Graph Convolutional Networks (GCN), TransE Knowledge Embeddings, and Node2Vec random walks.
            </p>
          </div>

          {/* Quick stats pills */}
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-medium">
              Top Score: 98.3%
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-medium">
              3 Models Ensembled
            </span>
          </div>
        </div>

        {/* Filter controls row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Search box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search drug, disease, or gene..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#162032] border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-slate-200 placeholder-slate-400 outline-none focus:border-cyan-400 transition"
            />
          </div>

          {/* Status Dropdown */}
          <div className="flex items-center gap-2 bg-[#162032] border border-slate-700 rounded-xl px-3 py-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-slate-400 shrink-0">Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-transparent border-none text-slate-200 outline-none w-full cursor-pointer text-xs"
            >
              {statuses.map(st => (
                <option key={st} value={st} className="bg-slate-900 text-slate-200">
                  {st === 'ALL' ? 'All Validation Statuses' : st}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2 bg-[#162032] border border-slate-700 rounded-xl px-3 py-1.5">
            <BarChart2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-slate-400 shrink-0">Sort:</span>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-transparent border-none text-slate-200 outline-none w-full cursor-pointer text-xs"
            >
              <option value="ensemble" className="bg-slate-900 text-slate-200">Ensemble Score (Combined)</option>
              <option value="gcn" className="bg-slate-900 text-slate-200">GCN Score (Graph Convolutions)</option>
              <option value="transe" className="bg-slate-900 text-slate-200">TransE Score (Geometric)</option>
              <option value="node2vec" className="bg-slate-900 text-slate-200">Node2Vec Score (Topology)</option>
            </select>
          </div>

          {/* Min Score Range */}
          <div className="flex items-center gap-2 bg-[#162032] border border-slate-700 rounded-xl px-3 py-1.5">
            <span className="text-slate-400 shrink-0">Min: <strong className="text-amber-400 font-mono font-bold">{(minScore * 100).toFixed(0)}%</strong></span>
            <input
              type="range"
              min="0.80"
              max="0.98"
              step="0.01"
              value={minScore}
              onChange={(e) => setMinScore(parseFloat(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Predictions Table / Cards List */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
        {filteredPredictions.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No predictions found matching your filters.</p>
          </div>
        ) : (
          filteredPredictions.map((item, idx) => {
            const isClinical = item.status.toLowerCase().includes('trial') || item.status.toLowerCase().includes('approved');
            return (
              <div
                key={idx}
                className="bg-[#141d2f]/90 hover:bg-[#182338] border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition-all duration-200 shadow-lg hover:shadow-black/50 group"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Left: Drug & Disease */}
                  <div className="flex items-start sm:items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-slate-800 text-slate-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-cyan-300 text-base">{item.drug}</span>
                        <ArrowRight className="w-4 h-4 text-slate-500" />
                        <span className="font-bold text-rose-300 text-base">{item.disease}</span>

                        {/* Status Badge */}
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          isClinical 
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' 
                            : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
                        }`}>
                          {item.status}
                        </span>
                      </div>

                      {/* Mechanism Pathway explanation */}
                      <p className="text-xs text-slate-400 font-mono mt-1 group-hover:text-slate-300 transition-colors">
                        🧬 {item.mechanism}
                      </p>
                    </div>
                  </div>

                  {/* Right: Scores & Action Button */}
                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                    {/* Model Scores Mini Breakdown */}
                    <div className="hidden lg:flex items-center gap-3 text-[11px] text-slate-400 font-mono">
                      <div className="text-center">
                        <div className="text-[10px] text-slate-500 uppercase">GCN</div>
                        <div className="font-semibold text-slate-200">{item.model_scores.GCN.toFixed(3)}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-[10px] text-slate-500 uppercase">TransE</div>
                        <div className="font-semibold text-slate-200">{item.model_scores.TransE.toFixed(3)}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-[10px] text-slate-500 uppercase">Node2Vec</div>
                        <div className="font-semibold text-slate-200">{item.model_scores.Node2Vec.toFixed(3)}</div>
                      </div>
                    </div>

                    {/* Ensemble Score Pill */}
                    <div className="text-right">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Ensemble</div>
                      <div className="text-lg font-bold text-amber-400 font-mono">
                        {(item.score * 100).toFixed(1)}%
                      </div>
                    </div>

                    {/* Visualize in Graph Action */}
                    <button
                      onClick={() => onSelectPredictionForGraph(item.drug, item.disease, item.mechanism)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold transition"
                      title="Isolate and inspect this pathway in the interactive graph"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Inspect Graph</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
