import type { TopologyResponse } from "../types";

const BASE = "";

export async function fetchBgpTopology(vrf?: string): Promise<TopologyResponse> {
  const url = vrf ? `/api/topology/bgp?vrf=${encodeURIComponent(vrf)}` : "/api/topology/bgp";
  const res = await fetch(`${BASE}${url}`);
  if (!res.ok) throw new Error(`topology fetch failed: ${res.status}`);
  return res.json() as Promise<TopologyResponse>;
}

export async function fetchVrfs(): Promise<string[]> {
  const res = await fetch(`${BASE}/api/vrfs`);
  if (!res.ok) throw new Error(`vrfs fetch failed: ${res.status}`);
  const data = (await res.json()) as { vrfs: string[] };
  return data.vrfs;
}
