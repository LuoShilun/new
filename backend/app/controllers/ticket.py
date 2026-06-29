from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.ticket import TicketCreate, TicketUpdate
from app.services.ticket import TicketService
from app.utils.response import success

router = APIRouter(prefix="/api/tickets", tags=["Tickets"])


@router.get("")
def list_tickets(
    page: int = 1,
    page_size: int = 10,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    assignee_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    sort_order: str = "desc",
    db: Session = Depends(get_db),
):
    service = TicketService(db)
    result = service.list_tickets(
        page=page,
        page_size=page_size,
        status=status,
        priority=priority,
        assignee_id=assignee_id,
        start_date=start_date,
        end_date=end_date,
        sort_order=sort_order,
    )
    return success(result)


@router.get("/{ticket_id}")
def get_ticket(ticket_id: int, db: Session = Depends(get_db)):
    service = TicketService(db)
    result = service.get_ticket(ticket_id)
    return success(result)


@router.post("")
def create_ticket(data: TicketCreate, db: Session = Depends(get_db)):
    service = TicketService(db)
    result = service.create_ticket(data.model_dump())
    return success(result, "Ticket created")


@router.put("/{ticket_id}")
def update_ticket(ticket_id: int, data: TicketUpdate, db: Session = Depends(get_db)):
    service = TicketService(db)
    result = service.update_ticket(ticket_id, data.model_dump(exclude_none=True))
    return success(result, "Ticket updated")


@router.delete("/{ticket_id}")
def delete_ticket(ticket_id: int, db: Session = Depends(get_db)):
    service = TicketService(db)
    service.delete_ticket(ticket_id)
    return success(message="Ticket deleted")
