'use client';

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { GraphData, GraphNode, GraphEdge, NodeType } from '@/types/graph';
import { 
  Search, Play, Pause, RotateCcw, ZoomIn, ZoomOut, Maximize2, 
  Layers, Eye, EyeOff, Sparkles, SlidersHorizontal, Info, ShieldAlert
} from 'lucide-react';

interface GraphViewerProps {
  data: GraphData;
  selectedNode: GraphNode | null;
  selectedEdge: GraphEdge | null;
  onSelectNode: (node: GraphNode | null) => void;
  onSelectEdge: (edge: GraphEdge | null) => void;
  focusedPathway?: { drug: string; disease: string; intermediate?: string } | null;
}

const TYPE_CONFIG = {
  Drug: { label: 'Drugs', color: '#00d2ff', bg: 'bg-[#00d2ff]/20', border: 'border-[#00d2ff]', text: 'text-[#00d2ff]' },
  Disease: { label: 'Diseases', color: '#ff4757', bg: 'bg-[#ff4757]/20', border: 'border-[#ff4757]', text: 'text-[#ff4757]' },
  Gene: { label: 'Genes', color: '#2ecc71', bg: 'bg-[#2ecc71]/20', border: 'border-[#2ecc71]', text: 'text-[#2ecc71]' },
  Side_Effect: { label: 'Side Effects', color: '#ffa502', bg: 'bg-[#ffa502]/20', border: 'border-[#ffa502]', text: 'text-[#ffa502]' },
};

const RELATION_CONFIG: Record<string, { label: string; color: string }> = {
  TARGETS: { label: 'TARGETS', color: '#2ecc71' },
  TREATS: { label: 'TREATS', color: '#00d2ff' },
  INVESTIGATED_FOR: { label: 'INVESTIGATED_FOR', color: '#a29bfe' },
  CAUSES: { label: 'CAUSES', color: '#ff6b81' },
  ASSOCIATED_WITH: { label: 'ASSOCIATED_WITH', color: '#70a1ff' },
  PREDICTED: { label: 'PREDICTED (AI)', color: '#f1c40f' }
};

export default function GraphViewer({
  data,
  selectedNode,
  selectedEdge,
  onSelectNode,
  onSelectEdge,
  focusedPathway
}: GraphViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<any>(null);
  const visDataSetRef = useRef<{ nodes: any; edges: any } | null>(null);

  // Filter States
  const [enabledTypes, setEnabledTypes] = useState<Record<NodeType, boolean>>({
    Drug: true,
    Disease: true,
    Gene: true,
    Side_Effect: true
  });

  const [enabledRelations, setEnabledRelations] = useState<Record<string, boolean>>({
    TARGETS: true,
    TREATS: true,
    INVESTIGATED_FOR: true,
    CAUSES: true,
    ASSOCIATED_WITH: true,
    PREDICTED: true
  });

  const [minDegree, setMinDegree] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GraphNode[]>([]);
  const [physicsActive, setPhysicsActive] = useState<boolean>(true);
  const [highlightHop, setHighlightHop] = useState<1 | 2>(1);
  const [showFilterModal, setShowFilterModal] = useState<boolean>(false);
  const [graphStats, setGraphStats] = useState({ visibleNodes: 0, visibleEdges: 0 });

  // Filter nodes & edges
  const filteredData = useMemo(() => {
    const visibleNodes = data.nodes.filter(n => {
      if (!enabledTypes[n.type]) return false;
      if (n.degree < minDegree) return false;
      return true;
    });

    const visibleNodeIds = new Set(visibleNodes.map(n => n.id));

    const visibleEdges = data.edges.filter(e => {
      if (!visibleNodeIds.has(e.source) || !visibleNodeIds.has(e.target)) return false;
      const relKey = e.relation.startsWith('PREDICTED') ? 'PREDICTED' : e.relation;
      if (enabledRelations[relKey] === false) return false;
      return true;
    });

    return { visibleNodes, visibleEdges };
  }, [data, enabledTypes, enabledRelations, minDegree]);

  // Update stats
  useEffect(() => {
    setGraphStats({
      visibleNodes: filteredData.visibleNodes.length,
      visibleEdges: filteredData.visibleEdges.length
    });
  }, [filteredData]);

  // Handle Search Query Auto-suggest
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

  // Initialize Vis Network
  useEffect(() => {
    let networkInstance: any = null;

    async function initNetwork() {
      if (!containerRef.current) return;

      const { Network } = await import('vis-network/peer');
      const { DataSet } = await import('vis-data/peer');

      const visNodes = new DataSet(
        filteredData.visibleNodes.map(n => ({
          id: n.id,
          label: n.label,
          color: {
            background: n.color,
            border: '#ffffff',
            highlight: { background: '#ffffff', border: n.color }
          },
          font: { color: '#f1f5f9', size: n.type === 'Drug' || n.type === 'Disease' ? 14 : 11, face: 'system-ui' },
          shape: n.shape || 'dot',
          size: Math.min(Math.max(n.size || 14, 12), 32),
          title: `<b>${n.label}</b><br/>Type: ${n.type}<br/>Connections: ${n.degree}`,
          borderWidth: 1.5,
          shadow: { enabled: true, color: 'rgba(0,0,0,0.5)', size: 5, x: 2, y: 2 }
        }))
      );

      const visEdges = new DataSet(
        filteredData.visibleEdges.map(e => ({
          id: e.id,
          from: e.source,
          to: e.target,
          label: e.relation === 'PREDICTED' ? 'PREDICTED' : undefined,
          color: {
            color: e.color || '#57606f',
            highlight: '#ffffff',
            opacity: 0.6
          },
          font: { color: '#f1c40f', size: 9, strokeWidth: 0, align: 'top' },
          dashes: e.dashes || e.relation === 'PREDICTED' || e.relation === 'INVESTIGATED_FOR',
          width: e.width || 1.5,
          arrows: e.relation === 'TARGETS' || e.relation === 'CAUSES' || e.relation === 'TREATS' ? { to: { enabled: true, scaleFactor: 0.5 } } : undefined,
          title: `${e.relation} (confidence: ${e.confidence})<br/>${e.evidence || ''}`
        }))
      );

      visDataSetRef.current = { nodes: visNodes, edges: visEdges };

      const options = {
        nodes: {
          scaling: { min: 10, max: 35 }
        },
        edges: {
          smooth: {
            enabled: true,
            type: 'continuous',
            roundness: 0.2
          }
        },
        physics: {
          enabled: physicsActive,
          solver: 'forceAtlas2Based',
          forceAtlas2Based: {
            gravitationalConstant: -40,
            centralGravity: 0.015,
            springLength: 80,
            springConstant: 0.08,
            damping: 0.6,
            avoidOverlap: 0.5
          },
          stabilization: {
            iterations: 80,
            updateInterval: 25
          }
        },
        interaction: {
          hover: true,
          tooltipDelay: 150,
          hideEdgesOnDrag: true,
          navigationButtons: false,
          keyboard: false
        }
      };

      networkInstance = new Network(containerRef.current, { nodes: visNodes, edges: visEdges }, options);
      networkRef.current = networkInstance;

      // Click Event
      networkInstance.on('click', (params: any) => {
        if (params.nodes.length > 0) {
          const nodeId = params.nodes[0];
          const nodeObj = data.nodes.find(n => n.id === nodeId) || null;
          onSelectNode(nodeObj);
          onSelectEdge(null);
          applyHighlight(nodeId, visNodes, visEdges);
        } else if (params.edges.length > 0) {
          const edgeId = params.edges[0];
          const edgeObj = data.edges.find(e => e.id === edgeId) || null;
          onSelectEdge(edgeObj);
          onSelectNode(null);
          resetHighlight(visNodes, visEdges);
        } else {
          onSelectNode(null);
          onSelectEdge(null);
          resetHighlight(visNodes, visEdges);
        }
      });
    }

    initNetwork();

    return () => {
      if (networkInstance) {
        networkInstance.destroy();
      }
    };
  }, [filteredData]);

  // Apply neighborhood highlighting
  const applyHighlight = useCallback((selectedNodeId: string, visNodesDataSet?: any, visEdgesDataSet?: any) => {
    const ds = visDataSetRef.current;
    const nodes = visNodesDataSet || ds?.nodes;
    const edges = visEdgesDataSet || ds?.edges;
    if (!nodes || !edges || !networkRef.current) return;

    const connectedNodes = new Set<string>();
    connectedNodes.add(selectedNodeId);

    // 1-hop
    const connectedEdgesList = networkRef.current.getConnectedEdges(selectedNodeId);
    const connectedEdgesSet = new Set(connectedEdgesList);

    const firstHopNodes = networkRef.current.getConnectedNodes(selectedNodeId) as string[];
    firstHopNodes.forEach(id => connectedNodes.add(id));

    // 2-hop if enabled
    if (highlightHop === 2) {
      firstHopNodes.forEach(nId => {
        const secondHop = networkRef.current.getConnectedNodes(nId) as string[];
        secondHop.forEach(id => connectedNodes.add(id));
        const secondEdges = networkRef.current.getConnectedEdges(nId) as string[];
        secondEdges.forEach(id => connectedEdgesSet.add(id));
      });
    }

    const allVisNodes = nodes.get();
    const updateNodes = allVisNodes.map((n: any) => {
      const isConnected = connectedNodes.has(n.id);
      return {
        id: n.id,
        opacity: isConnected ? 1.0 : 0.15,
        color: isConnected 
          ? undefined 
          : { background: '#334155', border: '#475569' },
        font: { color: isConnected ? '#f1f5f9' : 'rgba(255,255,255,0.15)' }
      };
    });
    nodes.update(updateNodes);

    const allVisEdges = edges.get();
    const updateEdges = allVisEdges.map((e: any) => {
      const isConnected = connectedEdgesSet.has(e.id);
      return {
        id: e.id,
        color: isConnected ? undefined : { color: 'rgba(71,85,105,0.15)', opacity: 0.1 },
        width: isConnected ? (e.width ? e.width * 1.5 : 2.5) : 1
      };
    });
    edges.update(updateEdges);
  }, [highlightHop]);

  // Reset highlight
  const resetHighlight = useCallback((visNodesDataSet?: any, visEdgesDataSet?: any) => {
    const ds = visDataSetRef.current;
    const nodes = visNodesDataSet || ds?.nodes;
    const edges = visEdgesDataSet || ds?.edges;
    if (!nodes || !edges) return;

    const rawNodesMap = new Map(filteredData.visibleNodes.map(n => [n.id, n]));
    const allVisNodes = nodes.get();
    const resetNodes = allVisNodes.map((n: any) => {
      const original = rawNodesMap.get(n.id);
      return {
        id: n.id,
        opacity: 1.0,
        color: {
          background: original?.color || '#00d2ff',
          border: '#ffffff'
        },
        font: { color: '#f1f5f9' }
      };
    });
    nodes.update(resetNodes);

    const rawEdgesMap = new Map(filteredData.visibleEdges.map(e => [e.id, e]));
    const allVisEdges = edges.get();
    const resetEdges = allVisEdges.map((e: any) => {
      const original = rawEdgesMap.get(e.id);
      return {
        id: e.id,
        color: {
          color: original?.color || '#57606f',
          opacity: 0.6
        },
        width: original?.width || 1.5
      };
    });
    edges.update(resetEdges);
  }, [filteredData]);

  // React to external focus pathway (from predictions table)
  useEffect(() => {
    if (!focusedPathway || !networkRef.current || !visDataSetRef.current) return;

    const { drug, disease, intermediate } = focusedPathway;

    // Check if drug exists
    const drugNode = data.nodes.find(n => n.id.toLowerCase() === drug.toLowerCase());
    if (drugNode) {
      onSelectNode(drugNode);
      networkRef.current.focus(drugNode.id, {
        scale: 1.2,
        animation: { duration: 800, easingFunction: 'easeInOutQuad' }
      });
      applyHighlight(drugNode.id);
    }
  }, [focusedPathway, data.nodes, onSelectNode, applyHighlight]);

  // Handle focus from Search Selection
  const handleSelectSearchResult = (node: GraphNode) => {
    setSearchQuery('');
    setSearchResults([]);
    onSelectNode(node);
    if (networkRef.current) {
      networkRef.current.focus(node.id, {
        scale: 1.3,
        animation: { duration: 600, easingFunction: 'easeInOutQuad' }
      });
      applyHighlight(node.id);
    }
  };

  // Toggle Physics
  const togglePhysics = () => {
    if (networkRef.current) {
      const next = !physicsActive;
      networkRef.current.setOptions({ physics: { enabled: next } });
      setPhysicsActive(next);
    }
  };

  // Zoom controls
  const handleZoomIn = () => {
    if (networkRef.current) {
      const scale = networkRef.current.getScale();
      networkRef.current.moveTo({ scale: scale * 1.3, animation: true });
    }
  };

  const handleZoomOut = () => {
    if (networkRef.current) {
      const scale = networkRef.current.getScale();
      networkRef.current.moveTo({ scale: scale * 0.7, animation: true });
    }
  };

  const handleFit = () => {
    if (networkRef.current) {
      networkRef.current.fit({ animation: { duration: 600, easingFunction: 'easeInOutQuad' } });
      resetHighlight();
      onSelectNode(null);
      onSelectEdge(null);
    }
  };

  // Type Toggle
  const toggleType = (type: NodeType) => {
    setEnabledTypes(prev => ({ ...prev, [type]: !prev[type] }));
  };

  // Relation Toggle
  const toggleRelation = (rel: string) => {
    setEnabledRelations(prev => ({ ...prev, [rel]: !prev[rel] }));
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-[#0b101e] overflow-hidden select-none">
      {/* Top Floating Control Bar */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        
        {/* Left: Search Box */}
        <div className="pointer-events-auto relative w-72 sm:w-80">
          <div className="flex items-center gap-2 bg-[#162032]/90 backdrop-blur-md border border-slate-700/80 rounded-xl px-3 py-2 shadow-lg shadow-black/40 text-sm">
            <Search className="w-4 h-4 text-cyan-400 shrink-0" />
            <input
              type="text"
              placeholder="Search drug, gene, disease..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-slate-200 placeholder-slate-400 w-full text-xs sm:text-sm"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                ✕
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-[#162032] border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-30 max-h-64 overflow-y-auto">
              {searchResults.map(node => (
                <button
                  key={node.id}
                  onClick={() => handleSelectSearchResult(node)}
                  className="w-full text-left px-3 py-2 hover:bg-slate-700/60 flex items-center justify-between text-xs transition-colors border-b border-slate-800 last:border-b-0"
                >
                  <span className="font-medium text-slate-200">{node.label}</span>
                  <span 
                    className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold uppercase tracking-wider"
                    style={{ backgroundColor: `${node.color}25`, color: node.color }}
                  >
                    {node.type}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Quick Action Controls */}
        <div className="pointer-events-auto flex items-center gap-2 bg-[#162032]/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-1.5 shadow-lg shadow-black/40">
          {/* Hop toggle */}
          <button
            onClick={() => {
              const nextHop = highlightHop === 1 ? 2 : 1;
              setHighlightHop(nextHop);
              if (selectedNode) applyHighlight(selectedNode.id);
            }}
            title={`Highlight depth: ${highlightHop}-hop neighborhood`}
            className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700 transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{highlightHop} Hop</span>
          </button>

          {/* Physics Play/Pause */}
          <button
            onClick={togglePhysics}
            title={physicsActive ? 'Pause Layout Physics' : 'Resume Layout Physics'}
            className={`p-1.5 rounded-lg border transition ${
              physicsActive 
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' 
                : 'bg-amber-500/20 border-amber-500/40 text-amber-300'
            }`}
          >
            {physicsActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          {/* Reset / Fit View */}
          <button
            onClick={handleFit}
            title="Fit to screen & reset selection"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Zoom In */}
          <button
            onClick={handleZoomIn}
            title="Zoom In"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          {/* Zoom Out */}
          <button
            onClick={handleZoomOut}
            title="Zoom Out"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          {/* Filter Drawer Toggle */}
          <button
            onClick={() => setShowFilterModal(!showFilterModal)}
            title="Filter graph layers"
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition ${
              showFilterModal 
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-semibold' 
                : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Filters</span>
          </button>
        </div>
      </div>

      {/* Main Canvas */}
      <div 
        ref={containerRef} 
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Bottom Floating Legend & Stats Bar */}
      <div className="absolute bottom-4 left-4 right-4 z-20 pointer-events-none flex flex-wrap items-end justify-between gap-3">
        {/* Entity Legend Badges (Clickable toggles) */}
        <div className="pointer-events-auto bg-[#162032]/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-2.5 shadow-xl flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mr-1">Entities:</span>
          {(['Drug', 'Disease', 'Gene', 'Side_Effect'] as NodeType[]).map(type => {
            const cfg = TYPE_CONFIG[type];
            const isEnabled = enabledTypes[type];
            const count = data.summary.nodeTypeCounts[type] || 0;
            return (
              <button
                key={type}
                onClick={() => toggleType(type)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                  isEnabled 
                    ? `${cfg.bg} ${cfg.border} ${cfg.text} opacity-100` 
                    : 'bg-slate-800/60 border-slate-700 text-slate-500 line-through opacity-50'
                }`}
                title={`Toggle ${cfg.label} (${count})`}
              >
                <span 
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={{ backgroundColor: cfg.color }}
                />
                <span>{cfg.label}</span>
                <span className="text-[10px] opacity-75 font-mono">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Graph Live Counter */}
        <div className="pointer-events-auto bg-[#162032]/90 backdrop-blur-md border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-300 shadow-xl flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Showing: <strong>{graphStats.visibleNodes}</strong> nodes</span>
          </div>
          <span className="text-slate-600">|</span>
          <div><strong>{graphStats.visibleEdges}</strong> relations</div>
        </div>
      </div>

      {/* Filter Modal / Sidebar Drawer */}
      {showFilterModal && (
        <div className="absolute top-16 right-4 z-30 w-80 bg-[#162032]/95 backdrop-blur-xl border border-slate-700 rounded-2xl p-4 shadow-2xl text-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-700 pb-2">
            <div className="flex items-center gap-2 font-semibold text-sm text-slate-200">
              <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
              <span>Network Graph Filters</span>
            </div>
            <button 
              onClick={() => setShowFilterModal(false)}
              className="text-slate-400 hover:text-slate-200"
            >
              ✕
            </button>
          </div>

          {/* Relation Types Filter */}
          <div>
            <label className="font-semibold text-slate-300 block mb-2">Edge Relations</label>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.entries(RELATION_CONFIG).map(([relKey, cfg]) => {
                const isEnabled = enabledRelations[relKey] !== false;
                const count = data.summary.relationCounts[relKey] || 0;
                return (
                  <button
                    key={relKey}
                    onClick={() => toggleRelation(relKey)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-left transition ${
                      isEnabled 
                        ? 'bg-slate-800 border-slate-600 text-slate-200' 
                        : 'bg-slate-900 border-slate-800 text-slate-500 line-through opacity-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cfg.color }} />
                      <span className="truncate">{cfg.label}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 ml-1">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Degree Filter Slider */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-slate-300">Min. Connections (Degree)</label>
              <span className="font-mono text-cyan-400 font-bold">{minDegree}+</span>
            </div>
            <input
              type="range"
              min="0"
              max="25"
              value={minDegree}
              onChange={(e) => setMinDegree(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>All nodes (0)</span>
              <span>Hubs only (25+)</span>
            </div>
          </div>

          {/* Reset Filters button */}
          <button
            onClick={() => {
              setEnabledTypes({ Drug: true, Disease: true, Gene: true, Side_Effect: true });
              setEnabledRelations({
                TARGETS: true, TREATS: true, INVESTIGATED_FOR: true, CAUSES: true, ASSOCIATED_WITH: true, PREDICTED: true
              });
              setMinDegree(0);
            }}
            className="w-full py-1.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 hover:text-white rounded-lg transition text-center font-medium"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
}
