export interface BgpNode {
  id: string;
  name: string;
  platform?: string;
  site?: string;
  management_ip?: string;
  datacenter: "SDC" | "DD" | "SW" | "SN9" | "unknown";
}

export interface BgpEdge {
  id: string;
  source: string;
  target: string;
  local_as?: number;
  remote_as?: number;
  state?: string;
  vrf?: string;
  peer_ip?: string;
  local_address?: string;
  holdtime?: number;
  prefixes_installed?: number;
}

export interface TopologyResponse {
  nodes: BgpNode[];
  edges: BgpEdge[];
}

export interface Filters {
  vrf: string;
  deviceSearch: string;
  establishedOnly: boolean;
}
