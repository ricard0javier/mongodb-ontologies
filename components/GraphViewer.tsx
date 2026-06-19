'use client';

import { useState, useEffect, useCallback, useRef, ComponentType } from 'react';



interface GraphViewerProps {
  conceptCode: string;
}

interface GraphNode {
  id: string;
  name: string;
  ontologyType: string;
  status: string;
  isRoot?: boolean;
}

interface GraphLink {
  source: string | GraphNode;
  target: string | GraphNode;
  type: string;
}

interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export default function GraphViewer({ conceptCode }: GraphViewerProps) {
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(true);
  const [depth, setDepth] = useState(2);
  const [ForceGraph2D, setForceGraph2D] = useState<ComponentType<any> | null>(null);
  const graphRef = useRef<any>(null);

  useEffect(() => {
    import('react-force-graph-2d').then((mod) => {
      setForceGraph2D(() => mod.default);
    });
  }, []);

  useEffect(() => {
    const fetchGraphData = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `/api/concepts/${conceptCode}/graph?depth=${depth}`
        );
        const data = await response.json();

        if (data.success) {
          setGraphData(data.data);
        }
      } catch (error) {
        console.error('Error fetching graph data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchGraphData();
  }, [conceptCode, depth]);

  const handleZoomToFit = useCallback(() => {
    if (graphRef.current && typeof graphRef.current.zoomToFit === 'function') {
      graphRef.current.zoomToFit(400, 20);
    }
  }, []);

  const getNodeColor = useCallback((node: GraphNode) => {
    if (node.isRoot) return '#3B82F6';

    const colors: Record<string, string> = {
      'ICD-10': '#10B981',
      'SNOMED-CT': '#F59E0B',
      'RxNorm': '#8B5CF6',
      'LOINC': '#EF4444',
    };
    return colors[node.ontologyType] || '#6B7280';
  }, []);

  const getNodeSize = useCallback((node: GraphNode) => {
    return node.isRoot ? 8 : 5;
  }, []);

  const getLinkColor = useCallback((link: GraphLink) => {
    const colors: Record<string, string> = {
      'parent-child': '#9CA3AF',
      'is-a': '#60A5FA',
      'treats': '#34D399',
      'causes': '#F87171',
      'associated-with': '#FBBF24',
      'contraindicated': '#FB923C',
    };
    return colors[link.type] || '#D1D5DB';
  }, []);

  const getLinkWidth = useCallback((link: GraphLink) => {
    return link.type === 'parent-child' ? 2 : 1;
  }, []);

  const paintNode = useCallback(
    (node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const label = node.name;
      const fontSize = 12 / globalScale;
      ctx.font = `${fontSize}px Sans-Serif`;

      const nodeColor = getNodeColor(node);
      ctx.fillStyle = nodeColor;
      ctx.beginPath();
      ctx.arc(node.x, node.y, getNodeSize(node), 0, 2 * Math.PI);
      ctx.fill();

      if (node.isRoot || globalScale > 1.5) {
        const textWidth = ctx.measureText(label).width;
        const bckgDimensions = [textWidth, fontSize].map((n) => n + fontSize * 0.4);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(
          node.x - bckgDimensions[0] / 2,
          node.y - bckgDimensions[1] / 2 + getNodeSize(node) + 2,
          bckgDimensions[0],
          bckgDimensions[1]
        );

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#1F2937';
        ctx.fillText(label, node.x, node.y + getNodeSize(node) + fontSize / 2 + 2);
      }
    },
    [getNodeColor, getNodeSize]
  );

  if (loading || !ForceGraph2D) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!graphData || graphData.nodes.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No graph data available for this concept
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700">
            Depth:
            <select
              value={depth}
              onChange={(e) => setDepth(parseInt(e.target.value))}
              className="ml-2 px-3 py-1 border border-gray-300 rounded-md text-sm"
            >
              <option value="1">1 level</option>
              <option value="2">2 levels</option>
              <option value="3">3 levels</option>
              <option value="4">4 levels</option>
              <option value="5">5 levels</option>
            </select>
          </label>
          <button
            onClick={handleZoomToFit}
            className="px-3 py-1 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600"
          >
            Fit to Screen
          </button>
        </div>
        <div className="text-sm text-gray-600">
          {graphData.nodes.length} nodes, {graphData.links.length} connections
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
        <ForceGraph2D
          ref={graphRef}
          graphData={graphData}
          nodeId="id"
          nodeLabel={(node: any) =>
            `<div style="padding: 8px; background: white; border-radius: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <div style="font-weight: bold; margin-bottom: 4px;">${node.name}</div>
              <div style="font-size: 12px; color: #666;">${node.id}</div>
              <div style="font-size: 11px; color: #999; margin-top: 4px;">${node.ontologyType}</div>
            </div>`
          }
          nodeCanvasObject={paintNode}
          nodePointerAreaPaint={(node: any, color: string, ctx: CanvasRenderingContext2D) => {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(node.x, node.y, getNodeSize(node) + 2, 0, 2 * Math.PI);
            ctx.fill();
          }}
          linkColor={(link: any) => getLinkColor(link as GraphLink)}
          linkWidth={(link: any) => getLinkWidth(link as GraphLink)}
          linkDirectionalParticles={(link: any) => (link.type !== 'parent-child' ? 2 : 0)}
          linkDirectionalParticleWidth={2}
          linkLabel={(link: any) => link.type}
          width={800}
          height={600}
          backgroundColor="#F9FAFB"
          cooldownTicks={100}
          onEngineStop={() => {
            setTimeout(() => {
              if (graphRef.current && typeof graphRef.current.zoomToFit === 'function') {
                graphRef.current.zoomToFit(400, 20);
              }
            }, 100);
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Node Types</h4>
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span>Selected Concept</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>ICD-10</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <span>SNOMED-CT</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-purple-500"></div>
              <span>RxNorm</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span>LOINC</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Relationship Types</h4>
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-6 h-0.5 bg-gray-400"></div>
              <span>Parent-Child</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-0.5 bg-blue-400"></div>
              <span>Is-A</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-0.5 bg-green-400"></div>
              <span>Treats</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-0.5 bg-red-400"></div>
              <span>Causes</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-0.5 bg-yellow-400"></div>
              <span>Associated With</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
