'use client';

import React, { useState, useEffect } from 'react';
import Header, { TabType } from '@/components/Header';
import GraphViewer from '@/components/GraphViewer';
import InspectorPanel from '@/components/InspectorPanel';
import PredictionsExplorer from '@/components/PredictionsExplorer';
import PathwayExplorer from '@/components/PathwayExplorer';
import NetworkAnalytics from '@/components/NetworkAnalytics';
import { GraphData, GraphNode, GraphEdge } from '@/types/graph';
import rawGraphData from '@/data/graphData.json';

export default function Home() {
  const [data] = useState<GraphData>(rawGraphData as unknown as GraphData);
  const [currentTab, setCurrentTab] = useState<TabType>('graph');
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<GraphEdge | null>(null);
  const [focusedPathway, setFocusedPathway] = useState<{ drug: string; disease: string; intermediate?: string } | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(true);

  // When a node is selected, ensure inspector is open
  const handleSelectNode = (node: GraphNode | null) => {
    setSelectedNode(node);
    if (node) {
      setSelectedEdge(null);
      setInspectorOpen(true);
    }
  };

  // When an edge is selected
  const handleSelectEdge = (edge: GraphEdge | null) => {
    setSelectedEdge(edge);
    if (edge) {
      setSelectedNode(null);
      setInspectorOpen(true);
    }
  };

  // Select node by ID (from links inside inspector or analytics)
  const handleSelectNodeById = (nodeId: string) => {
    const node = data.nodes.find(n => n.id.toLowerCase() === nodeId.toLowerCase()) || null;
    if (node) {
      handleSelectNode(node);
      if (currentTab !== 'graph') {
        setCurrentTab('graph');
      }
    }
  };

  // Navigate to graph from predictions or pathway view
  const handleNavigateToGraphPathway = (drug: string, disease: string, intermediate?: string) => {
    setFocusedPathway({ drug, disease, intermediate });
    const drugNode = data.nodes.find(n => n.id.toLowerCase() === drug.toLowerCase()) || null;
    if (drugNode) {
      setSelectedNode(drugNode);
      setSelectedEdge(null);
    }
    setCurrentTab('graph');
    setInspectorOpen(true);
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#090d16]">
      {/* Top Navigation & Brand Header */}
      <Header
        currentTab={currentTab}
        onChangeTab={setCurrentTab}
        summary={data.summary}
      />

      {/* Main Workspace Area */}
      <main className="flex-1 relative overflow-hidden flex">
        {/* TAB 1: Graph Explorer with Dockable Inspector */}
        {currentTab === 'graph' && (
          <div className="flex w-full h-full relative overflow-hidden">
            <div className="flex-1 h-full relative">
              <GraphViewer
                data={data}
                selectedNode={selectedNode}
                selectedEdge={selectedEdge}
                onSelectNode={handleSelectNode}
                onSelectEdge={handleSelectEdge}
                focusedPathway={focusedPathway}
              />
            </div>

            {/* Side Inspector Panel (Responsive: fixed width on desktop, overlay on mobile) */}
            {inspectorOpen && (
              <div className="w-80 md:w-96 h-full shrink-0 relative z-20 shadow-2xl transition-all duration-300">
                <InspectorPanel
                  data={data}
                  selectedNode={selectedNode}
                  selectedEdge={selectedEdge}
                  onClose={() => setInspectorOpen(false)}
                  onSelectNodeById={handleSelectNodeById}
                  onViewPredictionPathway={handleNavigateToGraphPathway}
                />
              </div>
            )}

            {/* Floating button to reopen inspector if closed */}
            {!inspectorOpen && (
              <button
                onClick={() => setInspectorOpen(true)}
                className="absolute right-4 top-20 z-30 px-3 py-2 bg-[#162032]/90 hover:bg-[#1f2c44] border border-slate-700 text-xs font-semibold text-cyan-400 rounded-xl shadow-xl backdrop-blur-md transition"
              >
                Open Details Inspector ➔
              </button>
            )}
          </div>
        )}

        {/* TAB 2: AI Predictions Explorer */}
        {currentTab === 'predictions' && (
          <PredictionsExplorer
            predictions={data.predictions}
            onSelectPredictionForGraph={(drug, disease, mech) => {
              handleNavigateToGraphPathway(drug, disease, mech);
            }}
          />
        )}

        {/* TAB 3: Mechanism Pathway Visualizer */}
        {currentTab === 'pathways' && (
          <PathwayExplorer
            data={data}
            onNavigateToGraph={(drug, disease) => {
              handleNavigateToGraphPathway(drug, disease);
            }}
          />
        )}

        {/* TAB 4: Network Analytics & Topology */}
        {currentTab === 'analytics' && (
          <NetworkAnalytics
            data={data}
            onSelectNode={(nodeId) => {
              handleSelectNodeById(nodeId);
            }}
          />
        )}
      </main>
    </div>
  );
}
