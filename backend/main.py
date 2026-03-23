from __future__ import annotations
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from dotenv import load_dotenv
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from models import DeviceListResponse, TopologyResponse, VrfListResponse
from neo4j_client import Neo4jClient

load_dotenv()

_client: Neo4jClient | None = None


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    global _client
    _client = Neo4jClient()
    yield
    if _client:
        _client.close()


app = FastAPI(title="netviz", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


def _get_client() -> Neo4jClient:
    assert _client is not None, "Neo4j client not initialised"
    return _client


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/api/topology/bgp", response_model=TopologyResponse)
def bgp_topology(vrf: str | None = Query(default=None)) -> TopologyResponse:
    return _get_client().get_bgp_topology(vrf=vrf)


@app.get("/api/vrfs", response_model=VrfListResponse)
def list_vrfs() -> VrfListResponse:
    return VrfListResponse(vrfs=_get_client().get_vrfs())


@app.get("/api/devices", response_model=DeviceListResponse)
def list_devices() -> DeviceListResponse:
    return DeviceListResponse(devices=_get_client().get_devices())
