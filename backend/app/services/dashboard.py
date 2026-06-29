from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.repositories.ticket import TicketRepository
from app.repositories.user import UserRepository


class DashboardService:
    def __init__(self, db: Session):
        self.ticket_repo = TicketRepository(db)
        self.user_repo = UserRepository(db)

    def get_stats(self) -> dict:
        total = self.ticket_repo.count()
        pending = self.ticket_repo.count_pending()
        overdue = self.ticket_repo.count_overdue()
        completed = self.ticket_repo.count_by_status("closed")
        rate = round(completed / total * 100, 1) if total > 0 else 0.0
        return {
            "total_tickets": total,
            "pending_tickets": pending,
            "overdue_tickets": overdue,
            "completion_rate": rate,
        }

    def get_charts(self) -> dict:
        # Assignee distribution
        dist_raw = self.ticket_repo.get_assignee_distribution()
        assignee_distribution = []
        for aid, count in dist_raw:
            user = self.user_repo.get_by_id(aid)
            name = user.name if user else f"User#{aid}"
            assignee_distribution.append({"name": name, "count": count})

        # Daily trend (last 7 days)
        trend_raw = self.ticket_repo.get_daily_trend(days=7)
        trend_map = {row[0]: row[1] for row in trend_raw}
        daily_trend = []
        for i in range(6, -1, -1):
            day = (datetime.now() - timedelta(days=i)).strftime("%Y-%m-%d")
            daily_trend.append({"date": day, "count": trend_map.get(day, 0)})

        return {
            "assignee_distribution": assignee_distribution,
            "daily_trend": daily_trend,
        }
