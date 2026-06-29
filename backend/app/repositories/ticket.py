from datetime import date, datetime
from typing import Optional

from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.models.ticket import Ticket


class TicketRepository:
    def __init__(self, db: Session):
        self.db = db

    def count(self) -> int:
        return self.db.query(Ticket).count()

    def count_by_status(self, status: str) -> int:
        return self.db.query(Ticket).filter(Ticket.status == status).count()

    def count_pending(self) -> int:
        return self.db.query(Ticket).filter(
            Ticket.status.in_(["open", "in_progress"])
        ).count()

    def count_overdue(self) -> int:
        now = datetime.now()
        return self.db.query(Ticket).filter(
            Ticket.status.in_(["open", "in_progress"]),
            Ticket.due_date.isnot(None),
            Ticket.due_date < now.date(),
        ).count()

    def list_with_filters(
        self,
        page: int = 1,
        page_size: int = 10,
        status: Optional[str] = None,
        priority: Optional[str] = None,
        assignee_id: Optional[int] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
        sort_order: str = "desc",
    ) -> tuple[list[Ticket], int]:
        query = self.db.query(Ticket)

        if status:
            query = query.filter(Ticket.status == status)
        if priority:
            query = query.filter(Ticket.priority == priority)
        if assignee_id is not None:
            query = query.filter(Ticket.assignee_id == assignee_id)
        if start_date:
            query = query.filter(Ticket.created_at >= datetime.combine(start_date, datetime.min.time()))
        if end_date:
            query = query.filter(Ticket.created_at <= datetime.combine(end_date, datetime.max.time()))

        total = query.count()

        order_fn = desc if sort_order == "desc" else Ticket.created_at.asc
        query = query.order_by(order_fn(Ticket.created_at))

        tickets = query.offset((page - 1) * page_size).limit(page_size).all()
        return tickets, total

    def get_by_id(self, ticket_id: int) -> Ticket | None:
        return self.db.query(Ticket).filter(Ticket.id == ticket_id).first()

    def create(self, ticket: Ticket) -> Ticket:
        self.db.add(ticket)
        self.db.commit()
        self.db.refresh(ticket)
        return ticket

    def update(self, ticket: Ticket) -> Ticket:
        ticket.updated_at = datetime.now()
        self.db.commit()
        self.db.refresh(ticket)
        return ticket

    def delete(self, ticket: Ticket) -> None:
        self.db.delete(ticket)
        self.db.commit()

    def get_assignee_distribution(self) -> list[tuple[str, int]]:
        from sqlalchemy import func

        results = (
            self.db.query(
                Ticket.assignee_id,
                func.count(Ticket.id).label("count"),
            )
            .filter(Ticket.assignee_id.isnot(None))
            .group_by(Ticket.assignee_id)
            .all()
        )
        return results

    def get_daily_trend(self, days: int = 7) -> list[tuple[str, int]]:
        from datetime import timedelta

        from sqlalchemy import func

        since = datetime.now() - timedelta(days=days - 1)
        results = (
            self.db.query(
                func.strftime("%Y-%m-%d", Ticket.created_at).label("date"),
                func.count(Ticket.id).label("count"),
            )
            .filter(Ticket.created_at >= since)
            .group_by(func.strftime("%Y-%m-%d", Ticket.created_at))
            .order_by(func.strftime("%Y-%m-%d", Ticket.created_at))
            .all()
        )
        return results
