from __future__ import annotations
import os
import re
from neo4j import GraphDatabase
from models import BgpNode, BgpEdge, TopologyResponse


_DC_PATTERNS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"(?i)-SDC-|-SDC\d"), "SDC"),
    (re.compile(r"(?i)-DD-|-DD\d"), "DD"),
    (re.compile(r"(?i)-SW-|-SW\d"), "SW"),
    (re.compile(r"(?i)-SN9-|-SN9\d"), "SN9"),
]


def _datacenter(name: str) -> str:
    for pattern, dc in _DC_PATTERNS:
        if pattern.search(name):
            return dc
    return "unknown"


def _make_edge_id(source: str, neighbor_id: str) -> str:
    return f"{source}__{neighbor_id}"


class Neo4jClient:
    def __init__(self) -> None:
        uri = os.getenv("NEO4J_URI", "bolt://localhost:7687")
        user = os.getenv("NEO4J_USER", "neo4j")
        password = os.getenv("NEO4J_PASSWORD", "argus-dev")
        self._driver = GraphDatabase.driver(uri, auth=(user, password))

    def close(self) -> None:
        self._driver.close()

    def get_vrfs(self) -> list[str]:
        query = """
        MATCH ()-[:HAS_BGP_NEIGHBOR]->(n:BgpNeighbor)
        WHERE n.vrf IS NOT NULL
        RETURN DISTINCT n.vrf AS vrf
        ORDER BY vrf
        """
        with self._driver.session() as session:
            result = session.run(query)
            return [row["vrf"] for row in result]

    def get_devices(self) -> list[str]:
        query = """
        MATCH (d:Device)-[:HAS_BGP_NEIGHBOR]->()
        RETURN DISTINCT d.name AS name
        ORDER BY name
        """
        with self._driver.session() as session:
            result = session.run(query)
            return [row["name"] for row in result]

    def get_bgp_topology(self, vrf: str | None = None) -> TopologyResponse:
        vrf_filter = "WHERE n.vrf = $vrf" if vrf else ""
        query = f"""
        MATCH (d:Device)-[:HAS_BGP_NEIGHBOR]->(n:BgpNeighbor)
        {vrf_filter}
        RETURN
            d.name AS device_name,
            d.platform AS platform,
            d.site AS site,
            d.management_ip AS management_ip,
            n.id AS neighbor_id,
            n.peer_name AS peer_name,
            n.peer_ip AS peer_ip,
            n.local_as AS local_as,
            n.remote_as AS remote_as,
            n.state AS state,
            n.vrf AS vrf,
            n.local_address AS local_address,
            n.holdtime AS holdtime,
            n.prefixes_installed AS prefixes_installed
        """
        params: dict = {}
        if vrf:
            params["vrf"] = vrf

        nodes_by_name: dict[str, BgpNode] = {}
        edges: list[BgpEdge] = []

        with self._driver.session() as session:
            result = session.run(query, **params)
            for row in result:
                device_name: str = row["device_name"]
                if device_name not in nodes_by_name:
                    nodes_by_name[device_name] = BgpNode(
                        id=device_name,
                        name=device_name,
                        platform=row["platform"],
                        site=row["site"],
                        management_ip=row["management_ip"],
                        datacenter=_datacenter(device_name),
                    )

                # Resolve target: use peer_name if known, else peer_ip
                peer_name: str | None = row["peer_name"]
                peer_ip: str | None = row["peer_ip"]
                target = peer_name or peer_ip or "unknown"

                # Add target as a stub node if not already present
                if target not in nodes_by_name:
                    nodes_by_name[target] = BgpNode(
                        id=target,
                        name=target,
                        datacenter=_datacenter(target),
                    )

                neighbor_id: str = row["neighbor_id"] or f"{device_name}__{target}"
                edges.append(
                    BgpEdge(
                        id=_make_edge_id(device_name, neighbor_id),
                        source=device_name,
                        target=target,
                        local_as=row["local_as"],
                        remote_as=row["remote_as"],
                        state=row["state"],
                        vrf=row["vrf"],
                        peer_ip=peer_ip,
                        local_address=row["local_address"],
                        holdtime=row["holdtime"],
                        prefixes_installed=row["prefixes_installed"],
                    )
                )

        return TopologyResponse(
            nodes=list(nodes_by_name.values()),
            edges=edges,
        )
