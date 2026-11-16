'use client';

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { GraphData, GraphNode, GraphEdge, NodeType, EvidenceTier, OrganSystem } from '@/types/graph';
import { BIOLOGICAL_COMMUNITIES, getNodeCommunity, BiologicalCommunity } from '@/data/communities';
import { 
  Search, Play, Pause, RotateCcw, ZoomIn, ZoomOut, Sparkles, 
  Layers, GitFork, Sliders, ShieldAlert, Cpu
} from 'lucide-react';

interface GraphViewerProps {
  data: GraphData;
  selectedNode: GraphNode | null;
  selectedEdge: GraphEdge | null;
  onSelectNode: (node: GraphNode | null) => void;
  onSelectEdge: (edge: GraphEdge | null) => void;
  focusedPathway?: { drug: string; disease: string } | null;
  theme: 'light' | 'dark';
  minDegree: number;
  selectedTiers: Record<EvidenceTier, boolean>;
  selectedOrgans: Record<OrganSystem, boolean>;
  selectedCommunities: Record<string, boolean>;
}

export default function GraphViewer({
  data,
  selectedNode,
  selectedEdge,
  onSelectNode,
  onSelectEdge,
  focusedPathway,
  theme,
  minDegree,
  selectedTiers,
  selectedOrgans,
  selectedCommunities
}: GraphViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<any>(null);
  const visDataSetRef = useRef<{ nodes: any; edges: any } | null>(null);

  const [physicsSolver, setPhysicsSolver] = useState<'barnesHut' | 'forceAtlas2Based'>('forceAtlas2Based');
  const [physicsActive, setPhysicsActive] = useState<boolean>(true);
  const [highlightHop, setHighlightHop] = useState<1 | 2>(1);
  const [zoomPct, setZoomPct] = useState<number>(100);
  const [activeCommunityFilter, setActiveCommunityFilter] = useState<string | null>(null);

  // Muted, accessible categorical color palette
  const PALETTE = useMemo(() => ({
    Drug: theme === 'dark' ? '#38bdf8' : '#0284c7',        // Sky / clinical cyan
    Gene: theme === 'dark' ? '#34d399' : '#059669',        // Emerald / target green
    Disease: theme === 'dark' ? '#f87171' : '#dc2626',     // Rose / clinical red
    Side_Effect: theme === 'dark' ? '#fbbf24' : '#d97706'  // Amber / adverse
  }), [theme]);

  // Pre-calculate positions grouped by biological communities
  const communityCenters = useMemo(() => {
    const centers: Record<string, { x: number; y: number }> = {};
    const count = BIOLOGICAL_COMMUNITIES.length;
    const radius = 550; // spread radius for community clusters

    BIOLOGICAL_COMMUNITIES.forEach((comm, idx) => {
      const angle = (idx / count) * 2 * Math.PI;
      centers[comm.id] = {
        x: Math.round(radius * Math.cos(angle)),
        y: Math.round(radius * Math.sin(angle))
      };
    });
    return centers;
  }, []);

  // Filter nodes & edges
  const filteredData = useMemo(() => {
    const visibleNodes = data.nodes.filter(n => {
      // If a specific node is explicitly selected, always ensure it is visible regardless of degree filter
      if (selectedNode && selectedNode.id.toLowerCase() === n.id.toLowerCase()) {
        return true;
      }
      if (n.degree < minDegree) return false;
      const comm = getNodeCommunity(n.id, n.type);
      if (selectedCommunities[comm.id] === false) return false;
      if (activeCommunityFilter && comm.id !== activeCommunityFilter) return false;
      return true;
    });

    const visibleNodeIds = new Set(visibleNodes.map(n => n.id));

    const visibleEdges = data.edges.filter(e => {
      if (!visibleNodeIds.has(e.source) || !visibleNodeIds.has(e.target)) return false;
      return true;
    });

    return { visibleNodes, visibleEdges };
  }, [data, minDegree, selectedCommunities, activeCommunityFilter, selectedNode]);

  // Initialize Vis Network
  useEffect(() => {
    let networkInstance: any = null;

    async function initNetwork() {
      if (!containerRef.current) return;

      const { Network } = await import('vis-network/peer');
      const { DataSet } = await import('vis-data/peer');

      const isDark = theme === 'dark';

      // Build clustered nodes
      const visNodes = new DataSet(
        filteredData.visibleNodes.map(n => {
          const comm = getNodeCommunity(n.id, n.type);
          const center = communityCenters[comm.id] || { x: 0, y: 0 };
          const jitterX = (Math.random() - 0.5) * 220;
          const jitterY = (Math.random() - 0.5) * 220;

          const baseColor = PALETTE[n.type] || '#64748b';

          return {
            id: n.id,
            label: n.label,
            x: center.x + jitterX,
            y: center.y + jitterY,
            color: {
              background: baseColor,
              border: isDark ? '#1e293b' : '#ffffff',
              highlight: {
                background: '#ffffff',
                border: baseColor
              }
            },
            font: {
              color: isDark ? '#f1f5f9' : '#0f172a',
              size: n.type === 'Drug' ? 13 : n.type === 'Disease' ? 14 : 10,
              face: 'Inter, system-ui, sans-serif'
            },
            shape: n.type === 'Drug' ? 'diamond' : n.type === 'Disease' ? 'hexagon' : n.type === 'Side_Effect' ? 'triangle' : 'dot',
            size: n.type === 'Drug' ? 18 : n.type === 'Disease' ? 20 : n.type === 'Side_Effect' ? 12 : 9,
            borderWidth: 1.5,
            shadow: false,
            title: `<b>${n.label}</b><br/>Class: ${n.type}<br/>Community: ${comm.name}<br/>Degree: ${n.degree}`
          };
        })
      );

      // Build styled edges
      const visEdges = new DataSet(
        filteredData.visibleEdges.map(e => {
          let edgeColor = isDark ? '#334155' : '#cbd5e1';
          let dashes: any = false;
          let width = 1.2;

          if (e.relation === 'TARGETS') {
            edgeColor = isDark ? '#10b981' : '#059669'; // Direct binding (emerald)
            width = 1.6;
          } else if (e.relation === 'CAUSES') {
            edgeColor = isDark ? '#f87171' : '#ef4444'; // Downstream adverse / inhibition (dashed red)
            dashes = [5, 4];
            width = 1.4;
          } else if (e.relation === 'INVESTIGATED_FOR') {
            edgeColor = isDark ? '#818cf8' : '#6366f1'; // Transcriptional / trial (dotted indigo)
            dashes = [2, 3];
            width = 1.8;
          } else if (e.relation === 'PREDICTED') {
            edgeColor = isDark ? '#fbbf24' : '#d97706'; // ML predicted link (solid amber)
            width = 2.4;
          }

          return {
            id: e.id,
            from: e.source,
            to: e.target,
            color: {
              color: edgeColor,
              highlight: isDark ? '#ffffff' : '#0f172a',
              opacity: 0.7
            },
            dashes: dashes,
            width: width,
            arrows: e.relation === 'TARGETS' || e.relation === 'CAUSES' ? { to: { enabled: true, scaleFactor: 0.4 } } : undefined,
            title: `<b>${e.relation}</b><br/>Confidence: ${(e.confidence * 100).toFixed(0)}%<br/>Evidence: ${e.evidence || 'Curated'}`
          };
        })
      );

      visDataSetRef.current = { nodes: visNodes, edges: visEdges };

      const options = {
        physics: {
          enabled: physicsActive,
          solver: physicsSolver,
          forceAtlas2Based: {
            gravitationalConstant: -60,
            centralGravity: 0.01,
            springLength: 90,
            springConstant: 0.06,
            damping: 0.7,
            avoidOverlap: 0.6
          },
          barnesHut: {
            gravitationalConstant: -2500,
            centralGravity: 0.15,
            springLength: 85,
            springConstant: 0.05,
            damping: 0.6
          },
          stabilization: {
            iterations: 60,
            updateInterval: 25
          }
        },
        interaction: {
          hover: true,
          tooltipDelay: 120,
          hideEdgesOnDrag: true,
          navigationButtons: false,
          keyboard: false
        }
      };

      networkInstance = new Network(containerRef.current, { nodes: visNodes, edges: visEdges }, options);
      networkRef.current = networkInstance;

      // Event handlers
      networkInstance.on('click', (params: any) => {
        if (params.nodes.length > 0) {
          const nodeId = params.nodes[0];
          const nodeObj = data.nodes.find(n => n.id.toLowerCase() === nodeId.toLowerCase()) || null;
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

      // Update zoom level tracker
      networkInstance.on('zoom', () => {
        const scale = networkInstance.getScale();
        setZoomPct(Math.round(scale * 100));
      });

      // If a node was already selected, apply focus & highlight on initial load
      if (selectedNode) {
        setTimeout(() => {
          try {
            networkInstance.selectNodes([selectedNode.id]);
            networkInstance.focus(selectedNode.id, { scale: 1.35, animation: { duration: 600 } });
            applyHighlight(selectedNode.id, visNodes, visEdges);
          } catch (e) {}
        }, 150);
      }
    }

    initNetwork();

    return () => {
      if (networkInstance) networkInstance.destroy();
    };
  }, [filteredData, theme, physicsSolver]);

  // Apply neighborhood highlighting & dim unrelated nodes
  const applyHighlight = useCallback((selectedNodeId: string, visNodesDataSet?: any, visEdgesDataSet?: any) => {
    const ds = visDataSetRef.current;
    const nodes = visNodesDataSet || ds?.nodes;
    const edges = visEdgesDataSet || ds?.edges;
    if (!nodes || !edges || !networkRef.current) return;

    const connectedNodes = new Set<string>();
    connectedNodes.add(selectedNodeId);

    const connectedEdgesList = networkRef.current.getConnectedEdges(selectedNodeId) || [];
    const connectedEdgesSet = new Set(connectedEdgesList);

    const firstHopNodes = (networkRef.current.getConnectedNodes(selectedNodeId) || []) as string[];
    firstHopNodes.forEach(id => connectedNodes.add(id));

    if (highlightHop === 2) {
      firstHopNodes.forEach(nId => {
        const secondHop = (networkRef.current.getConnectedNodes(nId) || []) as string[];
        secondHop.forEach(id => connectedNodes.add(id));
        const secondEdges = (networkRef.current.getConnectedEdges(nId) || []) as string[];
        secondEdges.forEach(id => connectedEdgesSet.add(id));
      });
    }

    const rawNodesMap = new Map(filteredData.visibleNodes.map(n => [n.id, n]));
    const allVisNodes = nodes.get();
    nodes.update(allVisNodes.map((n: any) => {
      const isConnected = connectedNodes.has(n.id);
      const isTarget = n.id === selectedNodeId;
      const original = rawNodesMap.get(n.id);
      const baseColor = PALETTE[original?.type || 'Gene'] || '#64748b';

      return {
        id: n.id,
        opacity: isConnected ? 1.0 : 0.08,
        color: isConnected 
          ? {
              background: baseColor,
              border: isTarget ? (theme === 'dark' ? '#ffffff' : '#0f172a') : (theme === 'dark' ? '#1e293b' : '#ffffff')
            }
          : {
              background: theme === 'dark' ? '#161f30' : '#e2e8f0',
              border: 'transparent'
            },
        font: {
          color: isConnected ? (theme === 'dark' ? '#f8fafc' : '#0f172a') : 'rgba(148, 163, 184, 0.15)',
          size: isTarget ? 15 : (original?.type === 'Drug' ? 13 : 10)
        },
        borderWidth: isTarget ? 3 : 1.5
      };
    }));

    const rawEdgesMap = new Map(filteredData.visibleEdges.map(e => [e.id, e]));
    const allVisEdges = edges.get();
    edges.update(allVisEdges.map((e: any) => {
      const isConnected = connectedEdgesSet.has(e.id);
      const rawEdge = rawEdgesMap.get(e.id);

      let baseEdgeColor = theme === 'dark' ? '#334155' : '#cbd5e1';
      if (rawEdge?.relation === 'TARGETS') baseEdgeColor = theme === 'dark' ? '#10b981' : '#059669';
      else if (rawEdge?.relation === 'CAUSES') baseEdgeColor = theme === 'dark' ? '#f87171' : '#ef4444';
      else if (rawEdge?.relation === 'INVESTIGATED_FOR') baseEdgeColor = theme === 'dark' ? '#818cf8' : '#6366f1';
      else if (rawEdge?.relation === 'PREDICTED') baseEdgeColor = theme === 'dark' ? '#fbbf24' : '#d97706';

      return {
        id: e.id,
        color: isConnected
          ? { color: baseEdgeColor, opacity: 0.95 }
          : { color: theme === 'dark' ? 'rgba(30,41,59,0.06)' : 'rgba(226,232,240,0.12)', opacity: 0.06 },
        width: isConnected ? (rawEdge?.width ? rawEdge.width * 1.8 : 2.5) : 0.6
      };
    }));
  }, [highlightHop, theme, filteredData, PALETTE]);

  // Reset highlight
  const resetHighlight = useCallback((visNodesDataSet?: any, visEdgesDataSet?: any) => {
    const ds = visDataSetRef.current;
    const nodes = visNodesDataSet || ds?.nodes;
    const edges = visEdgesDataSet || ds?.edges;
    if (!nodes || !edges) return;

    const rawNodesMap = new Map(filteredData.visibleNodes.map(n => [n.id, n]));
    nodes.update(nodes.get().map((n: any) => {
      const original = rawNodesMap.get(n.id);
      const baseColor = PALETTE[original?.type || 'Gene'] || '#64748b';
      return {
        id: n.id,
        opacity: 1.0,
        color: { background: baseColor, border: theme === 'dark' ? '#1e293b' : '#ffffff' },
        font: { color: theme === 'dark' ? '#f1f5f9' : '#0f172a' },
        borderWidth: 1.5
      };
    }));

    edges.update(edges.get().map((e: any) => ({
      id: e.id,
      color: undefined,
      width: undefined
    })));
  }, [filteredData, PALETTE, theme]);

  // CRITICAL FIX: React immediately when selectedNode changes (from search bar, inspector, or analytics)
  useEffect(() => {
    if (!selectedNode || !networkRef.current || !visDataSetRef.current) return;
    const nodeId = selectedNode.id;

    // If node was hidden by a community filter, clear it so the node appears
    const visNodes = visDataSetRef.current.nodes;
    const nodeInVis = visNodes.get(nodeId);
    if (!nodeInVis) {
      setActiveCommunityFilter(null);
    }

    // Smooth focus and zoom into the selected node, dimming all others
    setTimeout(() => {
      if (!networkRef.current) return;
      try {
        networkRef.current.selectNodes([nodeId]);
        networkRef.current.focus(nodeId, {
          scale: 1.45,
          animation: { duration: 700, easingFunction: 'easeInOutQuad' }
        });
        applyHighlight(nodeId);
      } catch (err) {
        console.warn('Focus on node failed', err);
      }
    }, 60);
  }, [selectedNode, applyHighlight]);

  // React to external focused pathway
  useEffect(() => {
    if (!focusedPathway || !networkRef.current) return;
    const drugNode = data.nodes.find(n => n.id.toLowerCase() === focusedPathway.drug.toLowerCase());
    if (drugNode) {
      onSelectNode(drugNode);
      networkRef.current.focus(drugNode.id, {
        scale: 1.35,
        animation: { duration: 600, easingFunction: 'easeInOutQuad' }
      });
      applyHighlight(drugNode.id);
    }
  }, [focusedPathway, data.nodes, onSelectNode, applyHighlight]);

  // Focus a specific community envelope
  const handleFocusCommunity = (commId: string) => {
    if (!networkRef.current) return;
    const center = communityCenters[commId];
    if (center) {
      networkRef.current.moveTo({
        position: { x: center.x, y: center.y },
        scale: 0.9,
        animation: { duration: 700, easingFunction: 'easeInOutQuad' }
      });
      setActiveCommunityFilter(activeCommunityFilter === commId ? null : commId);
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-100 dark:bg-[#070b12] flex flex-col overflow-hidden select-none">
      
      {/* Central Interactive Canvas */}
      <div 
        ref={containerRef} 
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Top Floating HUD: Controls & Legend */}
      <div className="absolute top-3 left-3 right-3 z-20 pointer-events-none flex flex-wrap items-center justify-between gap-2">
        
        {/* Left: Community Cluster Envelope Selectors */}
        <div className="pointer-events-auto flex items-center gap-1.5 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-lg p-1.5 shadow-sm text-xs overflow-x-auto max-w-2xl">
          <span className="text-[10px] font-mono font-bold uppercase text-slate-400 px-1">Clusters:</span>
          {BIOLOGICAL_COMMUNITIES.slice(0, 5).map(comm => {
            const active = activeCommunityFilter === comm.id;
            return (
              <button
                key={comm.id}
                onClick={() => handleFocusCommunity(comm.id)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono transition border ${
                  active 
                    ? `${comm.badgeBg} ${comm.borderCol} ${comm.badgeText} font-bold`
                    : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
                title={`Focus community: ${comm.name}`}
              >
                {comm.name.split(' ')[0]}
              </button>
            );
          })}
        </div>

        {/* Right: Floating Graph HUD Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-lg p-1 shadow-sm text-xs font-mono">
          
          {/* Zoom Level Indicator */}
          <span className="px-2 py-0.5 text-[10px] text-slate-500 font-mono">
            {zoomPct}%
          </span>

          <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-800" />

          {/* Hop Selector */}
          <button
            onClick={() => {
              const next = highlightHop === 1 ? 2 : 1;
              setHighlightHop(next);
              if (selectedNode) applyHighlight(selectedNode.id);
            }}
            className="flex items-center gap-1 px-2 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-300"
            title="Toggle neighborhood expansion distance"
          >
            <Sparkles className="w-3 h-3 text-sky-600 dark:text-sky-400" />
            <span>{highlightHop}-Hop</span>
          </button>

          <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-800" />

          {/* Physics Solver Switcher */}
          <button
            onClick={() => setPhysicsSolver(prev => prev === 'forceAtlas2Based' ? 'barnesHut' : 'forceAtlas2Based')}
            className="px-2 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-400"
            title={`Active Physics: ${physicsSolver}`}
          >
            {physicsSolver === 'forceAtlas2Based' ? 'ForceAtlas2' : 'Barnes-Hut'}
          </button>

          {/* Physics Play/Pause */}
          <button
            onClick={() => {
              const next = !physicsActive;
              networkRef.current?.setOptions({ physics: { enabled: next } });
              setPhysicsActive(next);
            }}
            className={`p-1 rounded transition ${
              physicsActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
            }`}
            title={physicsActive ? 'Freeze physics layout' : 'Resume layout simulation'}
          >
            {physicsActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>

          {/* Fit / Reset */}
          <button
            onClick={() => {
              networkRef.current?.fit({ animation: { duration: 600 } });
              resetHighlight();
              onSelectNode(null);
              onSelectEdge(null);
              setActiveCommunityFilter(null);
            }}
            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
            title="Fit graph to canvas"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Zoom In & Out */}
          <button
            onClick={() => networkRef.current?.moveTo({ scale: networkRef.current.getScale() * 1.3, animation: true })}
            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => networkRef.current?.moveTo({ scale: networkRef.current.getScale() * 0.7, animation: true })}
            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Floating Legend: Node Classes & Edge Semantics */}
      <div className="absolute bottom-3 left-3 right-3 z-20 pointer-events-none flex flex-wrap items-end justify-between gap-2 text-[11px] font-mono">
        
        {/* Node Categories */}
        <div className="pointer-events-auto bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 shadow-sm flex items-center gap-3">
          <span className="text-[10px] uppercase font-bold text-slate-400">Nodes:</span>
          
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rotate-45 border border-sky-600 bg-sky-500/20" />
            <span className="text-slate-700 dark:text-slate-300">Drug ({data.summary.nodeTypeCounts.Drug})</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border border-emerald-600 bg-emerald-500/20" />
            <span className="text-slate-700 dark:text-slate-300">Target Gene ({data.summary.nodeTypeCounts.Gene})</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 border border-rose-600 bg-rose-500/20" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }} />
            <span className="text-slate-700 dark:text-slate-300">Disease ({data.summary.nodeTypeCounts.Disease})</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[8px] border-b-amber-500" />
            <span className="text-slate-700 dark:text-slate-300">Adverse Event ({data.summary.nodeTypeCounts.Side_Effect})</span>
          </div>
        </div>

        {/* Edge Semantics */}
        <div className="pointer-events-auto bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 shadow-sm hidden md:flex items-center gap-4">
          <span className="text-[10px] uppercase font-bold text-slate-400">Edges:</span>

          <div className="flex items-center gap-1.5">
            <div className="w-4 h-[2px] bg-emerald-600" />
            <span className="text-slate-600 dark:text-slate-400 text-[10px]">Direct Binding</span>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="w-4 h-[2px] border-b border-dashed border-rose-600" />
            <span className="text-slate-600 dark:text-slate-400 text-[10px]">Downstream Inhibition</span>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="w-4 h-[2px] border-b border-dotted border-indigo-600" />
            <span className="text-slate-600 dark:text-slate-400 text-[10px]">Transcriptional</span>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="w-4 h-[2px] bg-amber-500" />
            <span className="text-amber-600 dark:text-amber-400 text-[10px] font-bold">ML Predicted</span>
          </div>
        </div>

      </div>

    </div>
  );
}
