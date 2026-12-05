import os

from sqlalchemy import URL, create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.pool import NullPool, StaticPool

from backend.app.database import ROOT
from backend.app.main import create_app


database_url = os.getenv("TURSO_DATABASE_URL", "").strip()
auth_token = os.getenv("TURSO_AUTH_TOKEN", "").strip()

if database_url or auth_token:
    if not database_url or not auth_token:
        raise RuntimeError("Configure both TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.")
    remote = make_url(database_url)
    if remote.drivername != "libsql" or not remote.host:
        raise RuntimeError("TURSO_DATABASE_URL must be the libsql:// URL from Turso.")
    engine = create_engine(
        URL.create("sqlite+libsql", host=remote.host, port=remote.port, query={"secure": "true"}),
        connect_args={"auth_token": auth_token, "check_same_thread": False},
        poolclass=NullPool,
    )
else:
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)

app = create_app(hosted_engine=engine, preview=not database_url)
app.frontend("/", directory=ROOT / "frontend" / "dist", fallback=None, check_dir=False)
