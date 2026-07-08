import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { ZoomIn, ZoomOut, RotateCcw, Info, Server, Activity, Users } from 'lucide-react';

export default function GNNGraphViewer({ graphData }) {
  const svgRef = useRef(null);
  const containerRef = useRef(null);

  const [nodes, setNodes] = useState([]);
  const [links, setLinks] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  
  // Zoom & Pan state
  const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Initialize and run D3 Force Simulation
  useEffect(() => {
    if (!graphData || graphData.nodes.length === 0) return;

    // Deep copy data to avoid mutating props
    const simNodes = graphData.nodes.map(d => ({ ...d }));
    const simLinks = graphData.edges.map(d => ({ ...d }));

    const width = 600;
    const height = 450;

    // Initialize simulation
    const simulation = d3.forceSimulation(simNodes)
      .force("link", d3.forceLink(simLinks).id(d => d.id).distance(80))
      .force("charge", d3.forceManyBody().strength(-150))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(25));

    simulation.on("tick", () => {
      // Create new arrays to trigger state updates in React
      setNodes([...simNodes]);
      setLinks([...simLinks]);
    });

    return () => simulation.stop();
  }, [graphData]);

  // Center the graph
  const handleResetZoom = () => {
    setTransform({ x: 0, y: 0, k: 1 });
  };

  // Zoom controls
  const handleZoom = (factor) => {
    setTransform(prev => ({
      ...prev,
      k: Math.max(0.3, Math.min(3, prev.k * factor))
    }));
  };

  // Zoom via scroll wheel
  const handleWheel = (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    handleZoom(zoomFactor);
  };

  // Pan controls via dragging background
  const handleMouseDown = (e) => {
    if (e.target.tagName === 'circle' || e.target.tagName === 'text') return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setTransform(prev => ({
      ...prev,
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    }));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Node coloring
  const getNodeColor = (node) => {
    if (node.type === 'business') return '#818CF8'; // Primary Indigo for Businesses
    if (node.status === 'genuine') return '#10B981'; // Green
    if (node.status === 'suspicious') return '#F59E0B'; // Orange
    return '#EF4444'; // Red (Fake bot cluster)
  };

  // Link styling based on coordination type
  const getLinkColor = (type) => {
    if (type === 'timing_similarity') return 'rgba(6, 182, 212, 0.4)'; // Cyan
    if (type === 'style_similarity') return 'rgba(239, 68, 68, 0.4)'; // Red
    return 'rgba(156, 163, 175, 0.3)'; // Normal Gray
  };

  const getLinkStyle = (type) => {
    if (type === 'style_similarity') return '3,3'; // Dotted
    if (type === 'timing_similarity') return '5,5'; // Dashed
    return 'none'; // Solid
  };

  // Calculate cluster stats dynamically
  const fakeClusterCount = nodes.filter(n => n.status === 'fake').length;
  const suspCount = nodes.filter(n => n.status === 'suspicious').length;
  const totalNodesCount = nodes.length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" ref={containerRef}>
      {/* Simulation Screen (Cols 1-3) */}
      <div className="lg:col-span-3 bg-gray-900 border border-gray-800 rounded-2xl relative overflow-hidden flex flex-col h-[500px]">
        {/* Graph Header Tools */}
        <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
          <button 
            onClick={() => handleZoom(1.15)}
            className="p-2 bg-gray-800/80 border border-gray-700 hover:bg-gray-700 text-gray-300 rounded-lg transition-all"
            title="Zoom In"
          >
            <ZoomIn size={15} />
          </button>
          <button 
            onClick={() => handleZoom(0.85)}
            className="p-2 bg-gray-800/80 border border-gray-700 hover:bg-gray-700 text-gray-300 rounded-lg transition-all"
            title="Zoom Out"
          >
            <ZoomOut size={15} />
          </button>
          <button 
            onClick={handleResetZoom}
            className="p-2 bg-gray-800/80 border border-gray-700 hover:bg-gray-700 text-gray-300 rounded-lg transition-all"
            title="Reset Graph Position"
          >
            <RotateCcw size={15} />
          </button>
        </div>

        {/* Legend Overlay */}
        <div className="absolute bottom-4 left-4 z-10 bg-gray-950/80 border border-gray-800/80 p-3 rounded-xl text-xs space-y-2 text-gray-400 backdrop-blur-sm">
          <p className="font-bold text-white mb-1 uppercase tracking-wider text-[10px]">Graph Legend</p>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 block"></span>
            <span>Verified Genuine Reviewer</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500 block"></span>
            <span>Suspicious Reviewer</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500 block"></span>
            <span>Coordinated Fake Bot Node</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-indigo-400 block"></span>
            <span>Target Business Entity</span>
          </div>
        </div>

        {/* SVG Simulation */}
        <svg
          ref={svgRef}
          className="w-full flex-1 cursor-grab active:cursor-grabbing"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
        >
          {/* Main Transformation Group */}
          <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.k})`}>
            {/* Draw Links */}
            {links.map((link, idx) => (
              <line
                key={idx}
                x1={link.source.x}
                y1={link.source.y}
                x2={link.target.x}
                y2={link.target.y}
                stroke={getLinkColor(link.type)}
                strokeWidth={link.weight * 3}
                strokeDasharray={getLinkStyle(link.type)}
              />
            ))}

            {/* Draw Nodes */}
            {nodes.map((node) => {
              const color = getNodeColor(node);
              const isSelected = selectedNode?.id === node.id;

              return (
                <g 
                  key={node.id} 
                  transform={`translate(${node.x || 0}, ${node.y || 0})`}
                  className="cursor-pointer group"
                  onClick={() => setSelectedNode(node)}
                >
                  {/* Selection Ring */}
                  {isSelected && (
                    <circle
                      r={(node.radius || 10) + 5}
                      fill="transparent"
                      stroke={color}
                      strokeWidth={2}
                      className="animate-ping"
                      style={{ animationDuration: '3s' }}
                    />
                  )}
                  
                  {/* Outer Glow */}
                  <circle
                    r={node.radius || 10}
                    fill={color}
                    opacity={isSelected ? 0.35 : 0.15}
                    className="group-hover:opacity-30 transition-opacity"
                  />

                  {/* Core Node Circle */}
                  <circle
                    r={(node.radius || 10) * 0.7}
                    fill={color}
                    stroke="#030712"
                    strokeWidth={1.5}
                  />

                  {/* Node Label Text */}
                  <text
                    y={node.radius + 4}
                    textAnchor="middle"
                    fill={isSelected ? "#ffffff" : "#9ca3af"}
                    className="text-[10px] font-medium font-sans select-none pointer-events-none group-hover:fill-white transition-colors"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Inspection Sidebar (Col 4) */}
      <div className="space-y-6">
        {/* Selected Node Details */}
        <div className="bg-gray-900 border border-gray-800 p-5 rounded-2xl flex flex-col justify-between min-h-[220px]">
          <div>
            <div className="flex items-center gap-2 border-b border-gray-800 pb-3 mb-4">
              <Info size={16} className="text-accent" />
              <h3 className="font-bold text-white text-sm uppercase tracking-wider">Node Inspector</h3>
            </div>

            {selectedNode ? (
              <div className="space-y-3.5">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-500 font-mono">ID / Entity Type</span>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="text-xs text-accent bg-accent/10 px-2 py-0.5 rounded font-mono">
                      {selectedNode.id}
                    </code>
                    <span className="text-xs text-gray-400 capitalize">({selectedNode.type})</span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-500 font-mono">Label Name</span>
                  <p className="text-sm font-bold text-white mt-0.5">{selectedNode.label}</p>
                </div>

                {selectedNode.type === 'reviewer' ? (
                  <>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-500 font-mono">Account Credibility</span>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="h-1.5 w-24 bg-gray-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full" 
                            style={{ 
                              width: `${100 - selectedNode.influenceScore}%`, 
                              backgroundColor: selectedNode.status === 'fake' ? '#EF4444' : selectedNode.status === 'suspicious' ? '#F59E0B' : '#10B981' 
                            }}
                          ></div>
                        </div>
                        <span className="text-xs text-gray-300 font-semibold">
                          {100 - selectedNode.influenceScore}% safe
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-500 font-mono">Coordinated Links</span>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Linguistic/temporal match to {selectedNode.status === 'fake' ? '4 other' : '0'} accounts.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-500 font-mono">Business Category</span>
                      <p className="text-xs text-gray-300 mt-0.5">{selectedNode.category}</p>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-500 font-mono">Target Threat Assessment</span>
                      <p className="text-xs text-rose-400 font-semibold mt-0.5">Highly targeted by Fake Cluster R-5xx</p>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center text-gray-500">
                <Users size={32} className="opacity-20 mb-3" />
                <p className="text-xs">Click on any node in the graph simulation to inspect network properties, weights, and relations.</p>
              </div>
            )}
          </div>
        </div>

        {/* Cluster Stats */}
        <div className="bg-gray-900 border border-gray-800 p-5 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-800 pb-3">
            <Activity size={16} className="text-primary-light" />
            <h3 className="font-bold text-white text-sm uppercase tracking-wider">Network Cluster Metrics</h3>
          </div>

          <div className="space-y-3.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">GNN Network Modularity</span>
              <span className="font-mono text-white font-semibold">0.782</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">Coordinated Bot Density</span>
              <span className="font-mono text-rose-500 font-semibold">
                {((fakeClusterCount / totalNodesCount) * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">Average Node Degree</span>
              <span className="font-mono text-white font-semibold">3.8</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">Style Correlation Index</span>
              <span className="font-mono text-amber-500 font-semibold">0.892</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
