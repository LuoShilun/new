from datetime import date
from typing import Optional

from sqlalchemy.orm import Session

from app.models.ticket import Ticket
from app.repositories.ticket import TicketRepository
from app.utils.response import AppException


class TicketService:
    def __init__(self, db: Session):
        self.repo = TicketRepository(db)

    def list_tickets(
        self,
        page: int = 1,
        page_size: int = 10,
        status: Optional[str] = None,
        priority: Optional[str] = None,
        assignee_id: Optional[int] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
        sort_order: str = "desc",
    ) -> dict:
        tickets, total = self.repo.list_with_filters(
            page=page,
            page_size=page_size,
            status=status,
            priority=priority,
            assignee_id=assignee_id,
            start_date=start_date,
            end_date=end_date,
            sort_order=sort_order,
        )
        total_pages = max(1, (total + page_size - 1) // page_size)
        return {
            "items": [self._to_out(t) for t in tickets],
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages,
        }

    def get_ticket(self, ticket_id: int) -> dict:
        ticket = self.repo.get_by_id(ticket_id)
        if not ticket:
            raise AppException(404, f"Ticket {ticket_id} not found")
        return self._to_out(ticket)

    def create_ticket(self, data: dict) -> dict:
        ticket = Ticket(**data)
        ticket = self.repo.create(ticket)
        return self._to_out(ticket)

    def update_ticket(self, ticket_id: int, data: dict) -> dict:
        ticket = self.repo.get_by_id(ticket_id)
        if not ticket:
            raise AppException(404, f"Ticket {ticket_id} not found")
        for key, value in data.items():
            if value is not None:
                setattr(ticket, key, value)
        ticket = self.repo.update(ticket)
        return self._to_out(ticket)

    def delete_ticket(self, ticket_id: int) -> None:
        ticket = self.repo.get_by_id(ticket_id)
        if not ticket:
            raise AppException(404, f"Ticket {ticket_id} not found")
        self.repo.delete(ticket)

    def _to_out(self, ticket: Ticket) -> dict:
        return {
            "id": ticket.id,
            "title": ticket.title,
            "description": ticket.description,
            "status": ticket.status,
            "priority": ticket.priority,
            "assignee": {"id": ticket.assignee.id, "name": ticket.assignee.name} if ticket.assignee else None,
            "creator": {"id": ticket.creator.id, "name": ticket.creator.name},
            "due_date": ticket.due_date.isoformat() if ticket.due_date else None,
            "created_at": ticket.created_at.isoformat(),
            "updated_at": ticket.updated_at.isoformat(),
        }
