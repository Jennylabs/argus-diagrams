import type { Filters } from "../types";

interface Props {
  vrfs: string[];
  filters: Filters;
  onChange: (f: Filters) => void;
  nodeCount: number;
  edgeCount: number;
}

export function FilterPanel({ vrfs, filters, onChange, nodeCount, edgeCount }: Props) {
  return (
    <div className="w-64 bg-gray-900 border-r border-gray-700 p-4 flex flex-col gap-4 text-sm text-gray-200">
      <h1 className="text-white font-bold text-lg">Network Topology</h1>

      <div className="text-gray-400 text-xs">
        {nodeCount} devices · {edgeCount} BGP sessions
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-gray-400 uppercase text-xs tracking-wide">VRF</label>
        <select
          className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white"
          value={filters.vrf}
          onChange={(e) => onChange({ ...filters, vrf: e.target.value })}
        >
          <option value="">All VRFs</option>
          {vrfs.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-gray-400 uppercase text-xs tracking-wide">Device filter</label>
        <input
          type="text"
          placeholder="Search device name…"
          className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white placeholder-gray-500"
          value={filters.deviceSearch}
          onChange={(e) => onChange({ ...filters, deviceSearch: e.target.value })}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="established"
          className="accent-green-500"
          checked={filters.establishedOnly}
          onChange={(e) => onChange({ ...filters, establishedOnly: e.target.checked })}
        />
        <label htmlFor="established" className="text-gray-300 cursor-pointer">
          Established only
        </label>
      </div>

      <div className="mt-auto flex flex-col gap-1 text-xs text-gray-500 border-t border-gray-700 pt-3">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-blue-500 inline-block" /> SDC
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-green-500 inline-block" /> DD
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-orange-500 inline-block" /> SW
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-purple-500 inline-block" /> SN9
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-gray-500 inline-block" /> Unknown
        </div>
        <div className="mt-2 border-t border-gray-700 pt-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-0.5 bg-green-500 inline-block" /> Established
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-0.5 bg-red-500 inline-block" /> Down
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-0.5 bg-gray-500 inline-block" /> Unknown
          </div>
        </div>
      </div>
    </div>
  );
}
