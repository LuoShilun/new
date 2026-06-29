from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, field_validator


class TicketCreate(BaseModel):
    title: str
    description: Optional[str] = None
    priority: str = "medium"
    assignee_id: Optional[int] = None
    creator_id: int
    due_date: Optional[date] = None

    @field_validator("title")
    @classmethod
    def title_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("title cannot be empty")
        return v.strip()

    @field_validator("due_date")
    @classmethod
    def due_date_not_past(cls, v: Optional[date]) -> Optional[date]:
        if v and v < date.today():
            raise ValueError("due_date cannot be in the past")
        return v


class TicketUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    assignee_id: Optional[int] = None
    due_date: Optional[date] = None

    @field_validator("title")
    @classmethod
    def title_not_empty(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and not v.strip():
            raise ValueError("title cannot be empty")
        return v.strip() if v else v

    @field_validator("due_date")
    @classmethod
    def due_date_not_past(cls, v: Optional[date]) -> Optional[date]:
        if v and v < date.today():
            raise ValueError("due_date cannot be in the past")
        return v


class AssigneeOut(BaseModel):
    id: int
    name: str

    model_config = {"from_attributes": True}


class CreatorOut(BaseModel):
    id: int
    name: str

    model_config = {"from_attributes": True}


class TicketOut(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    status: str
    priority: str
    assignee: Optional[AssigneeOut] = None
    creator: CreatorOut
    due_date: Optional[date] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class TicketListParams(BaseModel):
    page: int = 1
    page_size: int = 10
    status: Optional[str] = None
    priority: Optional[str] = None
    assignee_id: Optional[int] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    sort_order: str = "desc"


class PaginatedResponse(BaseModel):
    items: list[TicketOut]
    total: int
    page: int
    page_size: int
    total_pages: int
