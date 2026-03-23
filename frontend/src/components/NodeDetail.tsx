import type { BgpEdge, BgpNode } from "../types";

interface Props {
  node: BgpNode;
  edges: BgpEdge[];
  onClose: () => void;
}

const DC_COLORS: Record<string, string> = {
  SDC: "text-blue-400",
  DD: "text-green-400",
  SW: "text-orange-400",
  SN9: "text-purple-400",
  unknown: "text-gray-400",
};

export function NodeDetail({ node, edges, onClose }: Props) {
  const outbound = edges.filter((e) => e.source === node.id);
  const established = outbound.filter((e) => e.state === "Established").length;

  return (
    <div className="w-80 bg-gray-900 border-l border-gray-700 p-4 flex flex-col gap-3 text-sm text-gray-200 overflow-y-auto">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-white font-bold text-base">{node.name}</h2>
          <span className={`text-xs font-medium ${DC_COLORS[node.datacenter]}`}>
            {node.datacenter}
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-white text-lg leading-none"
          aria-label="close"
        >
          ×
        </button>
      </div>

      <div className="flex flex-col gap-1 text-xs text-gray-400">
        {node.platform && (
          <div>
            <span className="text-gray-500">Platform</span> {node.platform}
          </div>
        )}
        {node.site && (
          <div>
            <span className="text-gray-500">Site</span> {node.site}
          </div>
        )}
        {node.management_ip && (
          <div>
            <span className="text-gray-500">Mgmt IP</span> {node.management_ip}
          </div>
        )}
        <div>
          <span className="text-gray-500">BGP sessions</span>{" "}
          <span className="text-green-400">{established} up</span> / {outbound.length} total
        </div>
      </div>

      <div className="border-t border-gray-700 pt-2">
        <h3 className="text-gray-400 uppercase text-xs tracking-wide mb-2">BGP Neighbors</h3>
        <div className="flex flex-col gap-2">
          {outbound.length === 0 && (
            <div className="text-gray-600 text-xs">No outbound sessions in current view</div>
          )}
          {outbound.map((edge) => (
            <div key={edge.id} className="bg-gray-800 rounded p-2 flex flex-col gap-0.5 text-xs">
              <div className="flex justify-between">
                <span className="text-white font-medium truncate">{edge.target}</span>
                <span
                  className={
                    edge.state === "Established"
                      ? "text-green-400"
                      : edge.state
                        ? "text-red-400"
                        : "text-gray-500"
                  }
                >
                  {edge.state ?? "unknown"}
                </span>
              </div>
              {edge.remote_as && (
                <div className="text-gray-400">
                  AS{edge.local_as} → AS{edge.remote_as}
                </div>
              )}
              {edge.peer_ip && <div className="text-gray-500">Peer: {edge.peer_ip}</div>}
              {edge.vrf && edge.vrf !== "default" && (
                <div className="text-gray-500">VRF: {edge.vrf}</div>
              )}
              {edge.prefixes_installed !== undefined && edge.prefixes_installed !== null && (
                <div className="text-gray-500">{edge.prefixes_installed} prefixes</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
