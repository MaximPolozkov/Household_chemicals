from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import Series
from ..serializers import series_to_dict

router = APIRouter(prefix="/api", tags=["catalog"])


@router.get("/catalog")
def get_catalog(db: Session = Depends(get_db)):
    series_list = db.scalars(
        select(Series).options(selectinload(Series.products)).order_by(Series.sort_order)
    ).all()
    return {"series": [series_to_dict(series) for series in series_list]}
