import cytoscape, { type Core, type ElementDefinition, type Stylesheet } from "cytoscape";
import { useEffect, useRef } from "react";
import type { BgpEdge, BgpNode, Filters } from "../types";

interface Props {
  nodes: BgpNode[];
  edges: BgpEdge[];
  filters: Filters;
  onNodeClick: (node: BgpNode) => void;
}

const DC_COLORS: Record<string, string> = {
  SDC: "#3b82f6",
  DD: "#22c55e",
  SW: "#f97316",
  SN9: "#a855f7",
  unknown: "#6b7280",
};

function edgeColor(state: string | undefined): string {
  if (state === "Established") return "#22c55e";
  if (state) return "#ef4444";
  return "#4b5563";
}

function buildElements(
  nodes: BgpNode[],
  edges: BgpEdge[],
  filters: Filters
): ElementDefinition[] {
  const search = filters.deviceSearch.toLowerCase();

  // Filter edges first, then collect visible node IDs
  const visibleEdges = edges.filter((e) => {
    if (filters.establishedOnly && e.state !== "Established") return false;
    return true;
  });

  const visibleNodeIds = new Set<string>();
  for (const e of visibleEdges) {
    visibleNodeIds.add(e.source);
    visibleNodeIds.add(e.target);
  }

  // Also include nodes that match device search even if they have no visible edges
  const visibleNodes = nodes.filter((n) => {
    if (search && !n.name.toLowerCase().includes(search)) return false;
    return visibleNodeIds.has(n.id) || !search;
  });

  // Re-filter edges to only include those where both endpoints are visible
  const visibleNodeSet = new Set(visibleNodes.map((n) => n.id));
  const finalEdges = visibleEdges.filter(
    (e) => visibleNodeSet.has(e.source) && visibleNodeSet.has(e.target)
  );

  const cyNodes: ElementDefinition[] = visibleNodes.map((n) => ({
    data: {
      id: n.id,
      label: n.name,
      datacenter: n.datacenter,
      color: DC_COLORS[n.datacenter] ?? DC_COLORS.unknown,
      ...n,
    },
  }));

  const cyEdges: ElementDefinition[] = finalEdges.map((e) => ({
    data: {
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.remote_as ? `AS${e.remote_as}` : "",
      color: edgeColor(e.state),
      ...e,
    },
  }));

  return [...cyNodes, ...cyEdges];
}

const STYLES: Stylesheet[] = [
  {
    selector: "node",
    style: {
      "background-color": "data(color)",
      label: "data(label)",
      color: "#e5e7eb",
      "font-size": 9,
      "text-valign": "bottom",
      "text-margin-y": 4,
      "text-outline-width": 1,
      "text-outline-color": "#111827",
      width: 24,
      height: 24,
    },
  },
  {
    selector: "node:selected",
    style: {
      "border-width": 3,
      "border-color": "#facc15",
    },
  },
  {
    selector: "edge",
    style: {
      "line-color": "data(color)",
      "target-arrow-color": "data(color)",
      "target-arrow-shape": "triangle",
      "curve-style": "bezier",
      label: "data(label)",
      "font-size": 7,
      color: "#9ca3af",
      "text-rotation": "autorotate",
      "text-outline-width": 1,
      "text-outline-color": "#111827",
      width: 1.5,
    },
  },
];

export function TopologyGraph({ nodes, edges, filters, onNodeClick }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const elements = buildElements(nodes, edges, filters);

    if (cyRef.current) {
      cyRef.current.destroy();
    }

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      style: STYLES,
      layout: {
        name: "cose",
        animate: false,
        nodeRepulsion: () => 8000,
        idealEdgeLength: () => 80,
        gravity: 0.25,
        numIter: 2000,
      } as cytoscape.LayoutOptions,
    });

    cy.on("tap", "node", (evt) => {
      const nodeData = evt.target.data() as BgpNode;
      onNodeClick(nodeData);
    });

    cyRef.current = cy;

    return () => {
      cy.destroy();
      cyRef.current = null;
    };
  }, [nodes, edges, filters, onNodeClick]);

  return <div ref={containerRef} className="flex-1 bg-gray-950" />;
}
