'use client';

import React from 'react';
import { GraphData, NodeType } from '@/types/graph';
import { BarChart3, Network, Pill, Dna, Activity, AlertTriangle, TrendingUp, Cpu } from 'lucide-react';

interface NetworkAnalyticsProps {
  data: GraphData;
  onSelectNode: (nodeId: string) => void;
}

export default function NetworkAnalytics({ data, onSelectNode }: NetworkAnalyticsProps) {
  // Top drugs by degree
  const topDrugs = data.nodes
    .filter(n => n.type === 'Drug')
    .sort((a, b) => b.degree - a.degree)
    .slice(0, 10);

  // Top genes by degree
  const topGenes = data.nodes
    .filter(n => n.type === 'Gene')
    .sort((a, b) => b.degree - a.degree)
    .slice(0, 10);

  // Top diseases by degree
  const topDiseases = data.nodes
    .filter(n => n.type === 'Disease')
    .sort((a, b) => b.degree - a.degree)
    .slice(0, 10);

  // Max degree for bar scaling
  const maxDrugDegree = Math.max(...topDrugs.map(d => d.degree), 1);
  const maxGeneDegree = Math.max(...topGenes.map(g => g.degree), 1);

  return (
    <div className="w-full h-full bg-[#0b101e] flex flex-col overflow-y-auto p-4 sm:p-8 text-slate-200 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-cyan-400" />
          <h2 className="text-xl font-bold text-white">Knowledge Graph Topology & Analytics</h2>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          Structural metrics, degree distribution, central hub entities, and link prediction model evaluation.
        </p>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#141d2f] border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase">
            <span>Total Nodes</span>
            <Network className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2">{data.summary.totalNodes}</div>
          <div className="text-[11px] text-slate-500 mt-1">Biomedical entities</div>
        </div>

        <div className="bg-[#141d2f] border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase">
            <span>Total Relations</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2">{data.summary.totalEdges}</div>
          <div className="text-[11px] text-slate-500 mt-1">Curated & predicted edges</div>
        </div>

        <div className="bg-[#141d2f] border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase">
            <span>AI Predictions</span>
            <Cpu className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2">{data.summary.totalPredictions}</div>
          <div className="text-[11px] text-slate-500 mt-1">Ensemble repurposing pairs</div>
        </div>

        <div className="bg-[#141d2f] border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase">
            <span>Graph Density</span>
            <Activity className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2">
            {((data.summary.totalEdges * 2) / (data.summary.totalNodes * (data.summary.totalNodes - 1)) * 100).toFixed(2)}%
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Scale-free biological network</div>
        </div>
      </div>

      {/* Hub Analysis: Drugs vs Genes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top Drug Hubs */}
        <div className="bg-[#141d2f] border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Pill className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">Top Compound Hubs (Highest Degree)</h3>
            </div>
            <span className="text-[11px] text-slate-400">Click to center</span>
          </div>

          <div className="space-y-2.5">
            {topDrugs.map(drug => (
              <button
                key={drug.id}
                onClick={() => onSelectNode(drug.id)}
                className="w-full text-left group"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-300 group-hover:text-cyan-300 transition">
                    {drug.label}
                  </span>
                  <span className="font-mono text-cyan-400 font-bold">{drug.degree} edges</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-cyan-400 h-1.5 rounded-full transition-all group-hover:bg-cyan-300"
                    style={{ width: `${(drug.degree / maxDrugDegree) * 100}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Top Gene Hubs */}
        <div className="bg-[#141d2f] border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Dna className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Top Target Proteins / Genes</h3>
            </div>
            <span className="text-[11px] text-slate-400">Click to center</span>
          </div>

          <div className="space-y-2.5">
            {topGenes.map(gene => (
              <button
                key={gene.id}
                onClick={() => onSelectNode(gene.id)}
                className="w-full text-left group"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-300 group-hover:text-emerald-300 transition font-mono">
                    {gene.label}
                  </span>
                  <span className="font-mono text-emerald-400 font-bold">{gene.degree} edges</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-emerald-400 h-1.5 rounded-full transition-all group-hover:bg-emerald-300"
                    style={{ width: `${(gene.degree / maxGeneDegree) * 100}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Disease Distribution Table */}
      <div className="bg-[#141d2f] border border-slate-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-4 h-4 text-rose-400" />
          <h3 className="text-sm font-bold text-white">Disease Nodes in Knowledge Graph</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {topDiseases.map(disease => (
            <button
              key={disease.id}
              onClick={() => onSelectNode(disease.id)}
              className="p-3 bg-slate-900/60 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/30 rounded-xl text-left transition flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-rose-300 capitalize">{disease.label}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Targeted in network</div>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-rose-400 border border-slate-700">
                {disease.degree} links
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Machine Learning Models Comparison Card */}
      <div className="bg-[#141d2f] border border-slate-800 rounded-xl p-5">
        <h3 className="text-sm font-bold text-white mb-2">Link Prediction Ensemble Architecture</h3>
        <p className="text-xs text-slate-400 mb-4 leading-relaxed">
          The knowledge graph uses a triad of complementary graph representation learning algorithms to score unknown drug-disease links.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
            <h4 className="font-bold text-emerald-400 mb-1">GCN (Graph Convolution)</h4>
            <p className="text-slate-400 leading-relaxed">
              Propagates feature representations across multi-hop node neighborhoods using spectral graph convolutions. Captures protein interaction clusters.
            </p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
            <h4 className="font-bold text-cyan-400 mb-1">TransE (Translational Embeddings)</h4>
            <p className="text-slate-400 leading-relaxed">
              Models multi-relational triples where relation vectors translate head entities to tail entities (\(h + r \approx t\)) in a shared geometric vector space.
            </p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
            <h4 className="font-bold text-purple-400 mb-1">Node2Vec (Random Walk Walks)</h4>
            <p className="text-slate-400 leading-relaxed">
              Optimizes a neighborhood-preserving objective via biased 2nd-order random walks, balancing homophily and structural equivalence.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
