'use client';

import React from 'react';
import { EvidenceTier, OrganSystem, InteractionMechanism } from '@/types/graph';
import { BIOLOGICAL_COMMUNITIES } from '@/data/communities';
import { Sliders, Filter, Check, RotateCcw, X, Target, GitFork } from 'lucide-react';

interface FacetFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  // Filters
  selectedTiers: Record<EvidenceTier, boolean>;
  onToggleTier: (tier: EvidenceTier) => void;
  minDegree: number;
  onChangeMinDegree: (val: number) => void;
  pCutoff: string;
  onChangePCutoff: (val: string) => void;
  selectedOrgans: Record<OrganSystem, boolean>;
  onToggleOrgan: (organ: OrganSystem) => void;
  selectedMechanisms: Record<string, boolean>;
  onToggleMechanism: (mech: string) => void;
  selectedCommunities: Record<string, boolean>;
  onToggleCommunity: (commId: string) => void;
  onResetFilters: () => void;
}

export default function FacetFilterDrawer({
  isOpen,
  onClose,
  selectedTiers,
  onToggleTier,
  minDegree,
  onChangeMinDegree,
  pCutoff,
  onChangePCutoff,
  selectedOrgans,
  onToggleOrgan,
  selectedMechanisms,
  onToggleMechanism,
  selectedCommunities,
  onToggleCommunity,
  onResetFilters
}: FacetFilterDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c121e] px-4 py-3 select-none z-20 shadow-lg text-xs transition-colors shrink-0">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800/80 mb-3">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px] font-mono">
            Evidence Tiers & Multi-Omics Facets Drawer
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onResetFilters}
            className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset All</span>
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Facet 1: Evidence Tiers */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-mono font-bold uppercase text-slate-500">
            Evidence Tiers (Multi-select)
          </label>
          <div className="space-y-1">
            {(['Experimental', 'Literature Curated', 'ML Predicted'] as EvidenceTier[]).map(tier => {
              const active = selectedTiers[tier];
              return (
                <button
                  key={tier}
                  onClick={() => onToggleTier(tier)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded border transition text-left ${
                    active 
                      ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-300 dark:border-sky-800 text-sky-900 dark:text-sky-200 font-medium' 
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 line-through opacity-60'
                  }`}
                >
                  <span>{tier}</span>
                  {active && <Check className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Facet 2: Quantitative Thresholds (Degree & p-value) */}
        <div className="space-y-2">
          <label className="text-[10px] font-mono font-bold uppercase text-slate-500 block">
            Node Connectivity & Significance
          </label>
          
          <div>
            <div className="flex justify-between items-center text-[11px] font-mono mb-1">
              <span className="text-slate-500">Min Degree (k):</span>
              <span className="font-bold text-sky-600 dark:text-sky-400">k ≥ {minDegree}</span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              value={minDegree}
              onChange={(e) => onChangeMinDegree(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          <div>
            <span className="text-[11px] font-mono text-slate-500 block mb-1">Statistical Cutoff (p):</span>
            <div className="flex gap-1">
              {['p < 0.05', 'p < 0.01', 'p < 0.001'].map(pVal => (
                <button
                  key={pVal}
                  onClick={() => onChangePCutoff(pVal)}
                  className={`flex-1 py-1 rounded border text-[10px] font-mono transition ${
                    pCutoff === pVal
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold border-slate-900 dark:border-slate-100'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {pVal}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Facet 3: Organ System Facets */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-mono font-bold uppercase text-slate-500">
            Organ System Taxonomy
          </label>
          <div className="grid grid-cols-2 gap-1 text-[11px]">
            {(['Oncology', 'Immunology', 'Metabolic', 'Neurologic', 'Cardiovascular'] as OrganSystem[]).map(org => {
              const active = selectedOrgans[org];
              return (
                <button
                  key={org}
                  onClick={() => onToggleOrgan(org)}
                  className={`px-2 py-1 rounded border transition truncate text-left ${
                    active 
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 font-medium' 
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 line-through opacity-60'
                  }`}
                >
                  {org}
                </button>
              );
            })}
          </div>
        </div>

        {/* Facet 4: Biological Community Sub-Networks */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-mono font-bold uppercase text-slate-500 flex items-center justify-between">
            <span>Biological Sub-Networks (Walktrap)</span>
            <span className="text-slate-400">7 Modules</span>
          </label>
          <div className="max-h-24 overflow-y-auto space-y-1 pr-1">
            {BIOLOGICAL_COMMUNITIES.map(comm => {
              const active = selectedCommunities[comm.id] !== false;
              return (
                <button
                  key={comm.id}
                  onClick={() => onToggleCommunity(comm.id)}
                  className={`w-full flex items-center justify-between px-2 py-1 rounded border text-[10px] transition text-left truncate ${
                    active 
                      ? `${comm.badgeBg} ${comm.borderCol} ${comm.badgeText} font-medium` 
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 line-through opacity-50'
                  }`}
                  title={comm.description}
                >
                  <span className="truncate">{comm.name}</span>
                  {active && <Check className="w-3 h-3 shrink-0 ml-1" />}
                </button>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
