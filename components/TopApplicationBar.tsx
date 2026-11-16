'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Network, Search, Sun, Moon, GitFork, Layers, Workflow, 
  ChevronRight, BarChart3, HelpCircle, Check, Database, Sliders
} from 'lucide-react';
import { ViewMode, GraphNode, GraphSummary } from '@/types/graph';

interface TopApplicationBarProps {
  currentView: ViewMode;
  onChangeView: (view: ViewMode) => void;
  activeBreadcrumb: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  searchResults: GraphNode[];
  onSelectSearchResult: (node: GraphNode) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  summary: GraphSummary;
  onToggleFilters: () => void;
  filtersOpen: boolean;
}

export default function TopApplicationBar({
  currentView,
  onChangeView,
  activeBreadcrumb,
  searchQuery,
  onSearchChange,
  searchResults,
  onSelectSearchResult,
  theme,
  onToggleTheme,
  summary,
  onToggleFilters,
  filtersOpen
}: TopApplicationBarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle keydown (e.g. Enter to select top match)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (searchResults.length > 0) {
        onSelectSearchResult(searchResults[0]);
        setDropdownOpen(false);
      }
    } else if (e.key === 'Escape') {
      setDropdownOpen(false);
    }
  };

  const breadcrumbSegments = activeBreadcrumb.split('>').map(s => s.trim());

  return (
    <header className="h-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c121e] px-4 flex items-center justify-between shrink-0 select-none z-30 transition-colors">
      
      {/* Left: Brand & Breadcrumb */}
      <div className="flex items-center gap-4 min-w-0">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-slate-900 dark:bg-slate-100 flex items-center justify-center text-white dark:text-slate-950 shadow-sm">
            <Network className="w-4 h-4 text-sky-400 dark:text-sky-600" />
          </div>
          <div className="leading-tight">
            <span className="font-semibold text-xs tracking-tight text-slate-900 dark:text-slate-100 block">
              BioMed KG
            </span>
            <span className="text-[10px] text-slate-600 dark:text-slate-400 font-mono block">
              v2.4 Core
            </span>
          </div>
        </div>

        <div className="h-5 w-[1px] bg-slate-200 dark:bg-slate-800 hidden sm:block" />

        {/* Dynamic Breadcrumbs */}
        <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 font-mono truncate max-w-md xl:max-w-xl">
          {breadcrumbSegments.map((segment, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <ChevronRight className="w-3 h-3 text-slate-400 dark:text-slate-600 shrink-0" />}
              <span className={idx === breadcrumbSegments.length - 1 ? "font-semibold text-sky-600 dark:text-sky-400 truncate" : "truncate"}>
                {segment}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Center: Global Search Bar */}
      <div ref={searchContainerRef} className="relative w-64 md:w-80 lg:w-96 mx-3">
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-[#131b2c] border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs transition focus-within:border-sky-500 dark:focus-within:border-sky-400 focus-within:bg-white dark:focus-within:bg-[#162034] shadow-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
          <input
            type="text"
            placeholder="Search drug (e.g. Metformin), gene, disease..."
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setDropdownOpen(true);
            }}
            onFocus={() => {
              if (searchQuery.trim().length > 0) setDropdownOpen(true);
            }}
            onKeyDown={handleKeyDown}
            className="bg-transparent border-none outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 w-full text-xs font-mono"
          />
          {searchQuery && (
            <button
              onClick={() => {
                onSearchChange('');
                setDropdownOpen(false);
              }}
              className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 px-1"
            >
              ✕
            </button>
          )}
        </div>

        {/* Autocomplete Dropdown */}
        {dropdownOpen && searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl overflow-hidden z-50 max-h-80 overflow-y-auto">
            <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 text-[10px] font-mono uppercase text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span>Matched Entities ({searchResults.length})</span>
              <span className="text-[9px] text-slate-400">Press Enter or Click</span>
            </div>
            {searchResults.map((node) => (
              <button
                key={node.id}
                onClick={() => {
                  onSelectSearchResult(node);
                  setDropdownOpen(false);
                }}
                className="w-full text-left px-3 py-2 hover:bg-sky-50/70 dark:hover:bg-slate-800 flex items-center justify-between text-xs transition border-b border-slate-100 dark:border-slate-800/60 last:border-b-0 group"
              >
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition font-mono">
                    {node.label}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono ml-2">
                    deg: {node.degree} links
                  </span>
                </div>
                <span
                  className="text-[10px] px-1.5 py-0.5 rounded font-mono font-medium"
                  style={{
                    backgroundColor: `${node.color}15`,
                    color: node.color,
                    border: `1px solid ${node.color}35`
                  }}
                >
                  {node.type}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right: Metrics, View Switchers, Theme Toggle */}
      <div className="flex items-center gap-2 shrink-0">
        
        {/* Quantitative Cluster Metrics Pill */}
        <div className="hidden xl:flex items-center gap-3 bg-slate-50 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-[11px] font-mono text-slate-600 dark:text-slate-400">
          <div>Density: <span className="text-slate-900 dark:text-slate-200 font-semibold">0.012</span></div>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <div>CC: <span className="text-slate-900 dark:text-slate-200 font-semibold">0.64</span></div>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <div>Top Score: <span className="text-emerald-600 dark:text-emerald-400 font-semibold">98.3%</span> <span className="text-[9px] text-slate-400">(p&lt;0.001)</span></div>
        </div>

        {/* View Switchers */}
        <div className="flex items-center bg-slate-100 dark:bg-[#131b2c] p-0.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
          <button
            onClick={() => onChangeView('clusters')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
              currentView === 'clusters'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm border border-slate-200 dark:border-slate-700 font-semibold'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
            title="Subgraph Clustering: Community Walktrap partition"
          >
            <GitFork className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span className="hidden sm:inline">Clusters</span>
          </button>

          <button
            onClick={() => onChangeView('bipartite')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
              currentView === 'bipartite'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm border border-slate-200 dark:border-slate-700 font-semibold'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
            title="Bipartite View: Drug - Target - Disease layers"
          >
            <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">Bipartite</span>
          </button>

          <button
            onClick={() => onChangeView('pathway')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
              currentView === 'pathway'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm border border-slate-200 dark:border-slate-700 font-semibold'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
            title="Linear Pathway Map: Direct binding, downstream inhibition"
          >
            <Workflow className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span className="hidden md:inline">Pathways</span>
          </button>
        </div>

        {/* Filter Drawer Toggle */}
        <button
          onClick={onToggleFilters}
          className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-xs transition ${
            filtersOpen
              ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300'
              : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
          title="Toggle Evidence Tiers & Node Filters"
        >
          <Sliders className="w-3.5 h-3.5" />
          <span className="hidden md:inline text-[11px]">Filters</span>
        </button>

        {/* Clinical Light / Dark Theme Switcher */}
        <button
          onClick={onToggleTheme}
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition"
          title={theme === 'dark' ? 'Switch to Clinical Light Mode' : 'Switch to Scientific Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-slate-700" />}
        </button>
      </div>
    </header>
  );
}
