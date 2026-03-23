import { useCallback, useEffect, useState } from "react";
import { fetchBgpTopology, fetchVrfs } from "./api/client";
import { FilterPanel } from "./components/FilterPanel";
import { NodeDetail } from "./components/NodeDetail";
import { TopologyGraph } from "./components/TopologyGraph";
import type { BgpEdge, BgpNode, Filters, TopologyResponse } from "./types";

const DEFAULT_FILTERS: Filters = {
  vrf: "",
  deviceSearch: "",
  establishedOnly: false,
};

export default function App() {
  const [topology, setTopology] = useState<TopologyResponse>({ nodes: [], edges: [] });
  const [vrfs, setVrfs] = useState<string[]>([]);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [selectedNode, setSelectedNode] = useState<BgpNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Reload topology when VRF filter changes (server-side filter)
  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchBgpTopology(filters.vrf || undefined)
      .then(setTopology)
      .catch((e: unknown) => setError(String(e)))
      .finally(() => setLoading(false));
  }, [filters.vrf]);

  useEffect(() => {
    fetchVrfs().then(setVrfs).catch(console.error);
  }, []);

  const handleNodeClick = useCallback((node: BgpNode) => {
    setSelectedNode(node);
  }, []);

  const handleFiltersChange = useCallback((f: Filters) => {
    setFilters(f);
    // Clear selection if it no longer matches
    if (selectedNode && f.deviceSearch && !selectedNode.name.toLowerCase().includes(f.deviceSearch.toLowerCase())) {
      setSelectedNode(null);
    }
  }, [selectedNode]);

  // Client-side filters (device search + established-only applied in graph component)
  const visibleEdges: BgpEdge[] = filters.establishedOnly
    ? topology.edges.filter((e) => e.state === "Established")
    : topology.edges;

  return (
    <div className="flex h-screen bg-gray-950 text-gray-200 font-mono">
      <FilterPanel
        vrfs={vrfs}
        filters={filters}
        onChange={handleFiltersChange}
        nodeCount={topology.nodes.length}
        edgeCount={visibleEdges.length}
      />

      <div className="flex-1 relative flex overflow-hidden">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-950/80 z-10">
            <div className="text-gray-400 text-sm">Loading topology…</div>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className="bg-red-900/80 text-red-200 px-4 py-3 rounded text-sm max-w-md">
              {error}
            </div>
          </div>
        )}
        <TopologyGraph
          nodes={topology.nodes}
          edges={visibleEdges}
          filters={filters}
          onNodeClick={handleNodeClick}
        />
      </div>

      {selectedNode && (
        <NodeDetail
          node={selectedNode}
          edges={topology.edges}
          onClose={() => setSelectedNode(null)}
        />
      )}
    </div>
  );
}
