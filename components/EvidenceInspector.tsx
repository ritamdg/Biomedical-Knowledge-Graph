'use client';

import React, { useState, useMemo } from 'react';
import { 
  GraphData, GraphNode, GraphEdge 
} from '@/types/graph';
import { getDrugDossier } from '@/data/dossierData';
import { getNodeCommunity } from '@/data/communities';
import { 
  Dna, Pill, Activity, ExternalLink, Bookmark, ShieldCheck, 
  ChevronRight, BarChart2, FileText, FlaskConical, Target, 
  HelpCircle, Sparkles, X, Info, AlertTriangle
} from 'lucide-react';

interface EvidenceInspectorProps {
  data: GraphData;
  selectedNode: GraphNode | null;
  selectedEdge: GraphEdge | null;
  onClose: () => void;
  onSelectNodeById: (id: string) => void;
  onHighlightPathway: (drug: string, disease: string) => void;
}

export default function EvidenceInspector({
  data,
  selectedNode,
  selectedEdge,
  onClose,
  onSelectNodeById,
  onHighlightPathway
}: EvidenceInspectorProps) {
  const [activeTab, setActiveTab] = useState<'evidence' | 'targets' | 'literature'>('evidence');

  // Compute connections for the active node
  const nodeConnections = useMemo(() => {
    if (!selectedNode) return null;
    const id = selectedNode.id.toLowerCase();

    const targetingDrugs: { drug: string; relation: string; evidence?: string }[] = [];
    const connectedGenes: { gene: string; relation: string; evidence?: string }[] = [];
    const connectedDiseases: { disease: string; relation: string; evidence?: string }[] = [];
    const connectedSideEffects: { sideEffect: string; relation: string; evidence?: string }[] = [];

    data.edges.forEach(e => {
      const src = e.source.toLowerCase();
      const tgt = e.target.toLowerCase();

      if (src === id) {
        const otherNode = data.nodes.find(n => n.id.toLowerCase() === tgt);
        if (otherNode?.type === 'Gene') connectedGenes.push({ gene: otherNode.id, relation: e.relation, evidence: e.evidence });
        else if (otherNode?.type === 'Disease') connectedDiseases.push({ disease: otherNode.id, relation: e.relation, evidence: e.evidence });
        else if (otherNode?.type === 'Side_Effect') connectedSideEffects.push({ sideEffect: otherNode.id, relation: e.relation, evidence: e.evidence });
      } else if (tgt === id) {
        const otherNode = data.nodes.find(n => n.id.toLowerCase() === src);
        if (otherNode?.type === 'Drug') targetingDrugs.push({ drug: otherNode.id, relation: e.relation, evidence: e.evidence });
        else if (otherNode?.type === 'Gene') connectedGenes.push({ gene: otherNode.id, relation: e.relation, evidence: e.evidence });
        else if (otherNode?.type === 'Disease') connectedDiseases.push({ disease: otherNode.id, relation: e.relation, evidence: e.evidence });
      }
    });

    // Check matching AI predictions
    const predictions = data.predictions.filter(p => 
      p.drug.toLowerCase() === id || p.disease.toLowerCase() === id
    );

    return {
      targetingDrugs,
      connectedGenes,
      connectedDiseases,
      connectedSideEffects,
      predictions
    };
  }, [selectedNode, data]);

  // If edge selected
  if (selectedEdge) {
    return (
      <aside className="w-[380px] h-full border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c121e] flex flex-col overflow-y-auto text-slate-800 dark:text-slate-200 select-text shrink-0 z-20">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: selectedEdge.color || '#0284c7' }} />
            <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Interaction Dossier
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-slate-50 dark:bg-[#131b2c] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
            <div className="text-[10px] uppercase font-mono text-slate-400 mb-1">Pairwise Interaction</div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <button 
                onClick={() => onSelectNodeById(selectedEdge.source)}
                className="hover:underline text-sky-600 dark:text-sky-400 font-mono"
              >
                {selectedEdge.source}
              </button>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {selectedEdge.relation}
              </span>
              <button 
                onClick={() => onSelectNodeById(selectedEdge.target)}
                className="hover:underline text-rose-600 dark:text-rose-400 font-mono"
              >
                {selectedEdge.target}
              </button>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-[#131b2c] border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-mono text-[11px]">Normalized Weight</span>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                {(selectedEdge.confidence * 100).toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-sky-600 dark:bg-sky-500 h-full rounded-full" 
                style={{ width: `${selectedEdge.confidence * 100}%` }}
              />
            </div>

            {selectedEdge.evidence && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-mono text-slate-400 uppercase block mb-0.5">Primary Evidence Source</span>
                <span className="font-mono text-slate-700 dark:text-slate-300 text-xs">
                  {selectedEdge.evidence}
                </span>
              </div>
            )}
          </div>
        </div>
      </aside>
    );
  }

  // If Gene selected
  if (selectedNode && selectedNode.type === 'Gene' && nodeConnections) {
    const comm = getNodeCommunity(selectedNode.id, 'Gene');
    return (
      <aside className="w-[380px] h-full border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c121e] flex flex-col overflow-y-auto text-slate-800 dark:text-slate-200 select-text shrink-0 z-20">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 font-semibold">
                  Target Protein / Gene
                </span>
                <span className="text-[10px] font-mono text-slate-400 truncate max-w-[150px]">
                  {comm.name}
                </span>
              </div>
              <h2 className="text-lg font-bold font-mono text-slate-900 dark:text-slate-100 mt-1">
                {selectedNode.label}
              </h2>
              <div className="text-xs text-slate-500 font-mono mt-0.5">
                Degree: <strong className="text-slate-900 dark:text-slate-100">{selectedNode.degree}</strong> network connections
              </div>
            </div>
            <button onClick={onClose} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4 flex-1">
          {/* Connected Drugs */}
          <div>
            <span className="text-[11px] font-bold font-mono uppercase text-slate-500 block mb-2">
              Targeting Bioactive Compounds ({nodeConnections.targetingDrugs.length})
            </span>
            <div className="space-y-1.5">
              {nodeConnections.targetingDrugs.map((d, i) => (
                <button
                  key={i}
                  onClick={() => onSelectNodeById(d.drug)}
                  className="w-full text-left p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#131b2c] hover:border-sky-500/50 flex items-center justify-between text-xs transition"
                >
                  <div className="flex items-center gap-1.5 font-mono font-semibold text-sky-700 dark:text-sky-400">
                    <Pill className="w-3.5 h-3.5" />
                    <span>{d.drug}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">{d.evidence || 'Binding Assay'}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Associated Diseases */}
          {nodeConnections.connectedDiseases.length > 0 && (
            <div>
              <span className="text-[11px] font-bold font-mono uppercase text-slate-500 block mb-2">
                Downstream Disease Links ({nodeConnections.connectedDiseases.length})
              </span>
              <div className="space-y-1.5">
                {nodeConnections.connectedDiseases.map((d, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#131b2c] flex items-center justify-between text-xs"
                  >
                    <span className="font-semibold text-rose-700 dark:text-rose-400 capitalize">{d.disease}</span>
                    <span className="text-[10px] font-mono text-slate-400">{d.relation}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    );
  }

  // If Disease selected
  if (selectedNode && selectedNode.type === 'Disease' && nodeConnections) {
    return (
      <aside className="w-[380px] h-full border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c121e] flex flex-col overflow-y-auto text-slate-800 dark:text-slate-200 select-text shrink-0 z-20">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/30 font-semibold">
                Clinical Indication
              </span>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 capitalize mt-1">
                {selectedNode.label}
              </h2>
              <div className="text-xs text-slate-500 font-mono mt-0.5">
                Total Links: {selectedNode.degree}
              </div>
            </div>
            <button onClick={onClose} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4 flex-1">
          {/* AI Repurposing Predictions for this disease */}
          {nodeConnections.predictions.length > 0 && (
            <div>
              <span className="text-[11px] font-bold font-mono uppercase text-slate-500 block mb-2">
                Top AI Repurposing Predictions ({nodeConnections.predictions.length})
              </span>
              <div className="space-y-2">
                {nodeConnections.predictions.map((p, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#131b2c] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-mono">
                      <button 
                        onClick={() => onSelectNodeById(p.drug)}
                        className="font-bold text-sky-700 dark:text-sky-400 hover:underline"
                      >
                        {p.drug}
                      </button>
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {(p.score * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500">{p.status}</div>
                    <button
                      onClick={() => onHighlightPathway(p.drug, p.disease)}
                      className="text-[10px] text-sky-600 dark:text-sky-400 hover:underline font-mono flex items-center gap-0.5 pt-1"
                    >
                      <span>Highlight Pathway Axis ➔</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Connected Targets */}
          {nodeConnections.connectedGenes.length > 0 && (
            <div>
              <span className="text-[11px] font-bold font-mono uppercase text-slate-500 block mb-2">
                Implicated Protein Targets ({nodeConnections.connectedGenes.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {nodeConnections.connectedGenes.map((g, i) => (
                  <button
                    key={i}
                    onClick={() => onSelectNodeById(g.gene)}
                    className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950 font-mono text-xs text-emerald-700 dark:text-emerald-400 border border-slate-200 dark:border-slate-700"
                  >
                    {g.gene}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    );
  }

  // Active drug: dynamically use selectedNode if type is Drug, or fallback to first drug
  const activeDrugId = selectedNode?.type === 'Drug' ? selectedNode.id : (selectedNode?.id || 'Metformin');
  const dossier = getDrugDossier(activeDrugId);
  const community = getNodeCommunity(dossier.id, 'Drug');

  return (
    <aside className="w-[380px] h-full border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c121e] flex flex-col overflow-y-auto text-slate-800 dark:text-slate-200 select-text shrink-0 z-20">
      
      {/* 1. Header with Active Entity + 2D Chemical Structure Thumbnail */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-sky-500/10 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-500/30 font-semibold">
                Bioactive Drug Dossier
              </span>
              <span className="text-[10px] font-mono text-slate-400 truncate max-w-[130px]">
                {community.name}
              </span>
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight mt-1 font-mono">
              {dossier.id}
            </h2>
            <div className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
              {dossier.drugClass}
            </div>
          </div>

          {selectedNode && (
            <button onClick={onClose} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* 2D Chemical Structure Thumbnail */}
        <div className="mt-3 bg-slate-50 dark:bg-[#131b2c] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 relative flex flex-col items-center">
          <div className="w-full h-24 flex items-center justify-center overflow-hidden"
               dangerouslySetInnerHTML={{ __html: dossier.svgStructure }}
          />
          <div className="w-full pt-1.5 mt-1 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-500">
            <span>MW: {dossier.molecularWeight}</span>
            <span>CID: {dossier.pubchemCid}</span>
            <span className="text-sky-600 dark:text-sky-400 truncate max-w-[120px]">{dossier.chemblId}</span>
          </div>
        </div>

        {/* Accession & SMILES code snippet */}
        <div className="mt-2.5 bg-slate-100 dark:bg-[#0f1624] border border-slate-200 dark:border-slate-800/60 rounded px-2 py-1 text-[10px] font-mono text-slate-600 dark:text-slate-400 truncate">
          <span className="text-slate-400 select-none">SMILES: </span>
          <span className="select-all text-slate-700 dark:text-slate-300">{dossier.smiles}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-medium bg-slate-50 dark:bg-[#0f1624]">
        <button
          onClick={() => setActiveTab('evidence')}
          className={`flex-1 py-2 text-center transition ${
            activeTab === 'evidence'
              ? 'border-b-2 border-sky-600 dark:border-sky-400 text-sky-700 dark:text-sky-400 font-semibold bg-white dark:bg-[#0c121e]'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Repurposing
        </button>
        <button
          onClick={() => setActiveTab('targets')}
          className={`flex-1 py-2 text-center transition ${
            activeTab === 'targets'
              ? 'border-b-2 border-sky-600 dark:border-sky-400 text-sky-700 dark:text-sky-400 font-semibold bg-white dark:bg-[#0c121e]'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Targets ({dossier.targets.length})
        </button>
        <button
          onClick={() => setActiveTab('literature')}
          className={`flex-1 py-2 text-center transition ${
            activeTab === 'literature'
              ? 'border-b-2 border-sky-600 dark:border-sky-400 text-sky-700 dark:text-sky-400 font-semibold bg-white dark:bg-[#0c121e]'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Literature & Trials
        </button>
      </div>

      {/* Tab Content */}
      <div className="p-4 space-y-4 flex-1">

        {/* TAB 1: Repurposing Evidence Breakdown */}
        {activeTab === 'evidence' && (
          <div className="space-y-4">
            
            {/* Predicted Indication Affinities with Confidence Intervals */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold font-mono uppercase text-slate-500">
                  Predicted Indications (CI 95%)
                </span>
                <span className="text-[10px] font-mono text-slate-400">Confidence</span>
              </div>

              <div className="space-y-2">
                {dossier.predictedIndications.map((ind, idx) => (
                  <div 
                    key={idx}
                    className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#131b2c] hover:border-sky-500/40 transition group"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                        {ind.disease}
                      </span>
                      <div className="flex items-center gap-1.5 font-mono">
                        <span className="text-[10px] text-slate-400">{ind.pValue}</span>
                        <span className="font-bold text-sky-600 dark:text-sky-400">
                          {(ind.score * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar with Confidence Interval Envelope */}
                    <div className="relative w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden my-1.5">
                      <div 
                        className="bg-sky-600 dark:bg-sky-500 h-full rounded-full"
                        style={{ width: `${ind.score * 100}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                      <span>CI: [{(ind.ciLower * 100).toFixed(1)}% - {(ind.ciUpper * 100).toFixed(1)}%]</span>
                      <button
                        onClick={() => onHighlightPathway(dossier.id, ind.disease)}
                        className="text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-0.5"
                      >
                        <span>Inspect Axis</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Validated Clinical Trial Status Pills */}
            <div>
              <span className="text-[11px] font-bold font-mono uppercase text-slate-500 block mb-2">
                Validated Clinical Trials
              </span>
              <div className="space-y-1.5">
                {dossier.clinicalTrials.map((trial, i) => (
                  <a
                    key={i}
                    href={`https://clinicaltrials.gov/study/${trial.nctId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#131b2c] flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800 transition text-xs"
                  >
                    <div className="truncate pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-sky-600 dark:text-sky-400 text-[11px]">
                          {trial.nctId}
                        </span>
                        <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                          {trial.phase}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {trial.title}
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            {/* Shapley Feature Contribution Bars */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold font-mono uppercase text-slate-500">
                  SHAP Model Feature Weights
                </span>
                <span className="text-[10px] font-mono text-slate-400">φ-impact</span>
              </div>
              <div className="space-y-1.5 text-xs font-mono">
                {dossier.shapleyContributions.map((shap, idx) => (
                  <div key={idx} className="bg-slate-50 dark:bg-[#131b2c] p-2 rounded border border-slate-200 dark:border-slate-800">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-600 dark:text-slate-300 truncate pr-2">{shap.feature}</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">+{shap.value.toFixed(2)}</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-600 dark:bg-emerald-500 h-full rounded-full"
                        style={{ width: `${shap.value * 200}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Mechanistic Target List with Binding Affinity Kd/Ki */}
        {activeTab === 'targets' && (
          <div className="space-y-3">
            <div className="text-[11px] font-bold font-mono uppercase text-slate-500">
              Primary Mechanistic Binding Targets
            </div>

            <div className="space-y-2">
              {dossier.targets.map((tgt, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#131b2c] flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-sm">
                        {tgt.symbol}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {tgt.uniprot}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Type: <span className="text-slate-700 dark:text-slate-300">{tgt.type}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="inline-block px-2 py-1 rounded bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 font-mono font-bold text-sky-700 dark:text-sky-300 text-xs">
                      {tgt.affinity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: Literature & Co-citation Sparkline */}
        {activeTab === 'literature' && (
          <div className="space-y-4">
            {/* Co-citation frequency sparkline */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold font-mono uppercase text-slate-500">
                  PubMed Co-Citation Trajectory
                </span>
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                  Trending ▲
                </span>
              </div>
              <div className="h-14 bg-slate-50 dark:bg-[#131b2c] border border-slate-200 dark:border-slate-800 rounded-lg p-2 flex items-end gap-1.5 justify-between">
                {dossier.coCitationSparkline.map((val, idx) => {
                  const maxVal = Math.max(...dossier.coCitationSparkline);
                  const heightPct = Math.round((val / maxVal) * 100);
                  return (
                    <div
                      key={idx}
                      className="flex-1 bg-sky-500/40 hover:bg-sky-500 rounded-t transition"
                      style={{ height: `${heightPct}%` }}
                      title={`Citation index: ${val}`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Top literature references */}
            <div>
              <span className="text-[11px] font-bold font-mono uppercase text-slate-500 block mb-2">
                Top Literature References
              </span>
              <div className="space-y-2">
                {dossier.literature.map((lit, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#131b2c] text-xs space-y-1"
                  >
                    <div className="font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      {lit.title}
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1">
                      <span>{lit.journal} ({lit.year})</span>
                      <span className="text-emerald-600 dark:text-emerald-400">{lit.citations} citations</span>
                    </div>
                    <div className="text-[10px] font-mono text-sky-600 dark:text-sky-400 hover:underline">
                      <a href={`https://doi.org/${lit.doi}`} target="_blank" rel="noopener noreferrer">
                        doi:{lit.doi} ➔
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
