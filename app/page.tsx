'use client';

import React, { useState, useEffect, useMemo } from 'react';
import TopApplicationBar from '@/components/TopApplicationBar';
import GraphViewer from '@/components/GraphViewer';
import EvidenceInspector from '@/components/EvidenceInspector';
import BipartiteView from '@/components/BipartiteView';
import PathwayExplorer from '@/components/PathwayExplorer';
import FacetFilterDrawer from '@/components/FacetFilterDrawer';
import { 
  GraphData, GraphNode, GraphEdge, ViewMode, 
  EvidenceTier, OrganSystem 
} from '@/types/graph';
import rawGraphData from '@/data/graphData.json';
import { getDrugDossier } from '@/data/dossierData';

export default function Home() {
  const [data] = useState<GraphData>(rawGraphData as unknown as GraphData);
  
  // Theme state: Clinical Light Mode by default as requested in Option C, toggleable to Scientific Dark
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Active View Switcher: 'clusters' | 'bipartite' | 'pathway'
  const [currentView, setCurrentView] = useState<ViewMode>('clusters');

  // Selected entities
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<GraphEdge | null>(null);
  const [focusedPathway, setFocusedPathway] = useState<{ drug: string; disease: string } | null>(null);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GraphNode[]>([]);

  // Filter Drawer & Facets
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [minDegree, setMinDegree] = useState<number>(0);
  const [pCutoff, setPCutoff] = useState<string>('p < 0.05');

  const [selectedTiers, setSelectedTiers] = useState<Record<EvidenceTier, boolean>>({
    Experimental: true,
    'Literature Curated': true,
    'ML Predicted': true
  });

  const [selectedOrgans, setSelectedOrgans] = useState<Record<OrganSystem, boolean>>({
    Oncology: true,
    Immunology: true,
    Metabolic: true,
    Neurologic: true,
    Cardiovascular: true
  });

  const [selectedMechanisms, setSelectedMechanisms] = useState<Record<string, boolean>>({
    'Direct Binding': true,
    'Downstream Inhibition': true,
    'Transcriptional Modulation': true
  });

  const [selectedCommunities, setSelectedCommunities] = useState<Record<string, boolean>>({
    comm_proteasome: true,
    comm_mitochondria: true,
    comm_cytokine: true,
    comm_tyrosine: true,
    comm_cyclooxygenase: true,
    comm_neuro: true,
    comm_vascular: true
  });

  // Apply dark theme class to <html> element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Handle Search autocomplete
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const q = searchQuery.toLowerCase();
    const matches = data.nodes
      .filter(n => n.label.toLowerCase().includes(q))
      .slice(0, 8);
    setSearchResults(matches);
  }, [searchQuery, data.nodes]);

  // Compute Active Breadcrumb based on selection
  const activeBreadcrumb = useMemo(() => {
    if (selectedNode) {
      if (selectedNode.type === 'Drug') {
        const dossier = getDrugDossier(selectedNode.id);
        return dossier.breadcrumb;
      } else if (selectedNode.type === 'Gene') {
        return `Genomics > Target Protein > ${selectedNode.label} Interaction Axis`;
      } else if (selectedNode.type === 'Disease') {
        return `Pathology > Clinical Indication > ${selectedNode.label}`;
      } else {
        return `Pharmacovigilance > Adverse Reaction > ${selectedNode.label}`;
      }
    }
    // Default context requested: "Oncology > Multiple Myeloma > CD38 / Daratumumab Axis" or "Oncology > Multiple Myeloma > PSMB5 / Bortezomib Axis"
    return "Oncology > Multiple Myeloma > PSMB5 / Bortezomib Axis";
  }, [selectedNode]);

  // Select node handler
  const handleSelectNode = (node: GraphNode | null) => {
    setSelectedNode(node);
    if (node) setSelectedEdge(null);
  };

  // Select edge handler
  const handleSelectEdge = (edge: GraphEdge | null) => {
    setSelectedEdge(edge);
    if (edge) setSelectedNode(null);
  };

  // Node ID selector from dossier links
  const handleSelectNodeById = (nodeId: string) => {
    const node = data.nodes.find(n => n.id.toLowerCase() === nodeId.toLowerCase()) || null;
    if (node) {
      handleSelectNode(node);
      if (currentView !== 'clusters') {
        setCurrentView('clusters');
      }
    }
  };

  // Focus pathway across views
  const handleHighlightPathway = (drug: string, disease: string) => {
    setFocusedPathway({ drug, disease });
    const drugNode = data.nodes.find(n => n.id.toLowerCase() === drug.toLowerCase()) || null;
    if (drugNode) {
      setSelectedNode(drugNode);
    }
    setCurrentView('clusters');
  };

  // Toggle Filters handlers
  const handleToggleTier = (tier: EvidenceTier) => {
    setSelectedTiers(prev => ({ ...prev, [tier]: !prev[tier] }));
  };

  const handleToggleOrgan = (organ: OrganSystem) => {
    setSelectedOrgans(prev => ({ ...prev, [organ]: !prev[organ] }));
  };

  const handleToggleMechanism = (mech: string) => {
    setSelectedMechanisms(prev => ({ ...prev, [mech]: !prev[mech] }));
  };

  const handleToggleCommunity = (commId: string) => {
    setSelectedCommunities(prev => ({ ...prev, [commId]: !prev[commId] }));
  };

  const handleResetFilters = () => {
    setMinDegree(0);
    setPCutoff('p < 0.05');
    setSelectedTiers({ Experimental: true, 'Literature Curated': true, 'ML Predicted': true });
    setSelectedOrgans({ Oncology: true, Immunology: true, Metabolic: true, Neurologic: true, Cardiovascular: true });
    setSelectedCommunities({
      comm_proteasome: true, comm_mitochondria: true, comm_cytokine: true,
      comm_tyrosine: true, comm_cyclooxygenase: true, comm_neuro: true, comm_vascular: true
    });
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors">
      
      {/* 1. Top Application Bar */}
      <TopApplicationBar
        currentView={currentView}
        onChangeView={setCurrentView}
        activeBreadcrumb={activeBreadcrumb}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchResults={searchResults}
        onSelectSearchResult={(node) => {
          handleSelectNode(node);
          setFocusedPathway(null);
          setSearchQuery('');
          if (currentView !== 'clusters') {
            setCurrentView('clusters');
          }
        }}
        theme={theme}
        onToggleTheme={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
        summary={data.summary}
        onToggleFilters={() => setFiltersOpen(!filtersOpen)}
        filtersOpen={filtersOpen}
      />

      {/* Main Workspace Area (Canvas/View + Right Evidence Dossier Inspector) */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Central View Area */}
        <div className="flex-1 h-full relative overflow-hidden flex flex-col">
          
          {/* VIEW 1: Subgraph Clustering (Community Walktrap) */}
          {currentView === 'clusters' && (
            <GraphViewer
              data={data}
              selectedNode={selectedNode}
              selectedEdge={selectedEdge}
              onSelectNode={handleSelectNode}
              onSelectEdge={handleSelectEdge}
              focusedPathway={focusedPathway}
              theme={theme}
              minDegree={minDegree}
              selectedTiers={selectedTiers}
              selectedOrgans={selectedOrgans}
              selectedCommunities={selectedCommunities}
            />
          )}

          {/* VIEW 2: Bipartite Drug-Target View */}
          {currentView === 'bipartite' && (
            <BipartiteView
              data={data}
              onSelectNode={handleSelectNode}
              onHighlightPathway={handleHighlightPathway}
            />
          )}

          {/* VIEW 3: Linear Pathway Map */}
          {currentView === 'pathway' && (
            <PathwayExplorer
              data={data}
              onNavigateToGraph={handleHighlightPathway}
            />
          )}
        </div>

        {/* 3. Contextual Evidence Inspector (Right Sidebar - 380px wide) */}
        <EvidenceInspector
          data={data}
          selectedNode={selectedNode}
          selectedEdge={selectedEdge}
          onClose={() => {
            setSelectedNode(null);
            setSelectedEdge(null);
          }}
          onSelectNodeById={handleSelectNodeById}
          onHighlightPathway={handleHighlightPathway}
        />
      </div>

      {/* 4. Bottom Filter & Facet Drawer */}
      <FacetFilterDrawer
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        selectedTiers={selectedTiers}
        onToggleTier={handleToggleTier}
        minDegree={minDegree}
        onChangeMinDegree={setMinDegree}
        pCutoff={pCutoff}
        onChangePCutoff={setPCutoff}
        selectedOrgans={selectedOrgans}
        onToggleOrgan={handleToggleOrgan}
        selectedMechanisms={selectedMechanisms}
        onToggleMechanism={handleToggleMechanism}
        selectedCommunities={selectedCommunities}
        onToggleCommunity={handleToggleCommunity}
        onResetFilters={handleResetFilters}
      />

    </div>
  );
}
