import uvicorn
from fastapi import Depends, FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from geoalchemy2.functions import ST_Intersects, ST_MakeEnvelope, ST_SRID
from sqlalchemy import select
from sqlalchemy.orm import Session

from ruta.db import get_session
from ruta.models.api import Establishment
from ruta.models.db import Establishment as EstablishmentDB

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/establishments", response_model=list[Establishment])
def get_establishments(
    west: float = Query(..., description="Minimum longitude of the visible map"),
    south: float = Query(..., description="Minimum latitude of the visible map"),
    east: float = Query(..., description="Maximum longitude of the visible map"),
    north: float = Query(..., description="Maximum latitude of the visible map"),
    db_session: Session = Depends(get_session),
) -> list[Establishment]:
    envelope = ST_MakeEnvelope(west, south, east, north, ST_SRID(EstablishmentDB.place))
    establishments = (
        db_session.execute(
            select(EstablishmentDB).where(ST_Intersects(EstablishmentDB.place, envelope))
        )
        .scalars()
        .all()
    )
    return [Establishment.model_validate(e) for e in establishments]


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)  # noqa: F821
