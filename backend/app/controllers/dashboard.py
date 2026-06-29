from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.dashboard import DashboardService
from app.utils.response import success

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    service = DashboardService(db)
    result = service.get_stats()
    return success(result)


@router.get("/charts")
def get_charts(db: Session = Depends(get_db)):
    service = DashboardService(db)
    result = service.get_charts()
    return success(result)
