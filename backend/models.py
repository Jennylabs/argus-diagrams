from __future__ import annotations
from pydantic import BaseModel


class BgpNode(BaseModel):
    id: str
    name: str
    platform: str | None = None
    site: str | None = None
    management_ip: str | None = None
    datacenter: str  # SDC / DD / SW / SN9 / unknown


class BgpEdge(BaseModel):
    id: str
    source: str  # device name
    target: str  # peer device name (may be peer_ip if unresolved)
    local_as: int | None = None
    remote_as: int | None = None
    state: str | None = None
    vrf: str | None = None
    peer_ip: str | None = None
    local_address: str | None = None
    holdtime: int | None = None
    prefixes_installed: int | None = None


class TopologyResponse(BaseModel):
    nodes: list[BgpNode]
    edges: list[BgpEdge]


class VrfListResponse(BaseModel):
    vrfs: list[str]


class DeviceListResponse(BaseModel):
    devices: list[str]
