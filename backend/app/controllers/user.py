from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.user import UserService
from app.utils.response import success

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("")
def list_users(db: Session = Depends(get_db)):
    service = UserService(db)
    result = service.list_all()
    return success(result)
