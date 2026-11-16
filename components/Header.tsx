'use client';

import React, { useState } from 'react';
import { 
  Network, Sparkles, Zap, BarChart3, HelpCircle, 
  Layers, ExternalLink, Dna, Activity, Pill
} from 'lucide-react';
import { GraphSummary } from '@/types/graph';

export type TabType = 'graph' | 'predictions' | 'pathways' | 'analytics';

interface HeaderProps {
  currentTab: TabType;
  onChangeTab: (tab: TabType) => void;
  summary: GraphSummary;
}

export default function Header({
  currentTab,
  onChangeTab,
  summary
}: HeaderProps) {
  const [showHelpModal, setShowHelpModal] = useState(false);

  return (
    <>
      <header className="h-16 bg-[#0f172a]/95 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between shrink-0 z-30 select-none">
        
        {/* Left: Branding & Dataset Summary */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-400 p-0.5 shadow-lg shadow-cyan-500/20">
            <div className="w-full h-full bg-[#0b101e] rounded-[10px] flex items-center justify-center">
              <Network className="w-5 h-5 text-cyan-400" />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold text-white tracking-tight">
                BioMed Knowledge Graph
              </h1>
              <span className="hidden md:inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                Drug Repurposing
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-400">
              <span>{summary.totalNodes} Nodes</span>
              <span>•</span>
              <span>{summary.totalEdges} Relations</span>
              <span>•</span>
              <span className="text-amber-400 font-semibold">{summary.totalPredictions} AI Predictions</span>
            </div>
          </div>
        </div>

        {/* Center / Right: Navigation Tabs */}
        <div className="flex items-center gap-1 sm:gap-2">
          <nav className="flex items-center bg-[#162032] p-1 rounded-xl border border-slate-700/80">
            <button
              onClick={() => onChangeTab('graph')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                currentTab === 'graph'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Interactive Graph</span>
              <span className="sm:hidden">Graph</span>
            </button>

            <button
              onClick={() => onChangeTab('predictions')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                currentTab === 'predictions'
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">AI Predictions</span>
              <span className="sm:hidden">Predictions</span>
            </button>

            <button
              onClick={() => onChangeTab('pathways')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                currentTab === 'pathways'
                  ? 'bg-emerald-400 text-slate-950 shadow-md shadow-emerald-400/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Mechanism Pathways</span>
              <span className="md:hidden">Pathways</span>
            </button>

            <button
              onClick={() => onChangeTab('analytics')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                currentTab === 'analytics'
                  ? 'bg-purple-400 text-slate-950 shadow-md shadow-purple-400/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Analytics</span>
            </button>
          </nav>

          {/* Guide / Help button */}
          <button
            onClick={() => setShowHelpModal(true)}
            title="User Guide & Graph Information"
            className="p-2 rounded-xl bg-[#162032] border border-slate-700/80 text-slate-400 hover:text-cyan-400 transition"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Guide Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#141d2f] border border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-white text-base">How to Navigate this App</h3>
              </div>
              <button 
                onClick={() => setShowHelpModal(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
              <div>
                <h4 className="font-semibold text-cyan-400 mb-1 flex items-center gap-1.5">
                  <Network className="w-3.5 h-3.5" />
                  <span>1. Interactive Graph Exploration</span>
                </h4>
                <p className="text-slate-400">
                  Click and drag to pan around. Scroll with mouse or trackpad to zoom in/out. Click any entity (Drug, Gene, Disease, Side Effect) to view its direct connections and isolate its 1-hop or 2-hop neighborhood. Click any edge line to check experimental confidence and evidence.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-amber-400 mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>2. Drug Repurposing Predictions</span>
                </h4>
                <p className="text-slate-400">
                  Switch to the <strong>AI Predictions</strong> tab to browse 100 computationally predicted drug-disease repurposing candidates. Filter by clinical trial status (e.g. Phase 2, Phase 3, or novel discovery) or sort by model scores (GCN, TransE, Node2Vec, and Ensemble).
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-emerald-400 mb-1 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  <span>3. Multi-Hop Mechanism Pathway</span>
                </h4>
                <p className="text-slate-400">
                  Explore how a drug is linked to a disease via intermediate target genes (e.g. <em>Methotrexate ➔ TNF ➔ ulcerative colitis</em>). Click &quot;Inspect in Graph&quot; on any prediction row to highlight the pathway directly on the network map.
                </p>
              </div>

              {/* Node Color Legend */}
              <div className="pt-3 border-t border-slate-800">
                <span className="font-semibold text-white block mb-2">Entity Color Coding:</span>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                    <Pill className="w-4 h-4 text-cyan-400" />
                    <span><strong>Cyan:</strong> Drugs (30 nodes)</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                    <Dna className="w-4 h-4 text-emerald-400" />
                    <span><strong>Green:</strong> Target Genes (381 nodes)</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300">
                    <Activity className="w-4 h-4 text-rose-400" />
                    <span><strong>Red:</strong> Diseases (14 nodes)</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span><strong>Gold / Orange:</strong> Side Effects & AI Links</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800 text-right">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-xl text-xs transition"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
