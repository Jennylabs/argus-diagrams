# CLAUDE.md — netviz

Standalone network topology visualization app. Reads the Argus Neo4j graph and renders interactive BGP topology diagrams.

## Business Purpose

Provides a web UI for engineers to visually explore BGP session topology stored in the Argus network digital twin. Surfaces session state (up/down), AS numbers, datacenter groupings, and VRF context — without requiring raw Cypher queries.

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + TypeScript + Vite + Cytoscape.js + Tailwind |
| Backend | FastAPI + Python 3.11+ |
| Graph DB | Argus Neo4j (bolt://localhost:7687) — **read-only** |

## Dev Commands

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8002
```

### Frontend

```bash
cd frontend
npm install        # or pnpm install
npm run dev        # starts at http://localhost:5173
```

The Vite dev server proxies `/api` and `/health` to `http://localhost:8002`.

## Key env vars

| Var | Default | Purpose |
|---|---|---|
| `NEO4J_URI` | `bolt://localhost:7687` | Argus Neo4j |
| `NEO4J_USER` | `neo4j` | Neo4j user |
| `NEO4J_PASSWORD` | `argus-dev` | Neo4j password |

Create `backend/.env` with these values (not committed).

## Architecture

```
Browser → Vite dev server (5173)
              ↓ proxy /api/*
         FastAPI (8002)
              ↓ Bolt
         Neo4j (7687)   ← Argus graph loaded via make neo4j-fresh-load
```

### API Endpoints (read-only)

| Endpoint | Description |
|---|---|
| `GET /health` | Liveness |
| `GET /api/topology/bgp` | All BGP nodes + edges |
| `GET /api/topology/bgp?vrf=<vrf>` | Filtered by VRF |
| `GET /api/vrfs` | List of all VRFs |
| `GET /api/devices` | List of all device names |

### Graph Schema (from Argus)

```
(Device)-[:HAS_BGP_NEIGHBOR]->(BgpNeighbor)
```

BgpNeighbor: `local_as`, `remote_as`, `peer_ip`, `peer_name`, `state`, `vrf`, `holdtime`, `prefixes_installed`, `local_address`

## ⚠️ Read-Only Constraint

This app never writes to Neo4j. All queries are `MATCH`-only. Do not add write endpoints.

## Git Workflow

```bash
git checkout -b feature/<name>
git push origin feature/<name>
gh pr create --base main
```
