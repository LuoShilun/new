from pydantic import BaseModel


class DashboardStats(BaseModel):
    total_tickets: int
    pending_tickets: int
    overdue_tickets: int
    completion_rate: float


class AssigneeDistribution(BaseModel):
    name: str
    count: int


class DailyTrend(BaseModel):
    date: str
    count: int


class DashboardCharts(BaseModel):
    assignee_distribution: list[AssigneeDistribution]
    daily_trend: list[DailyTrend]
