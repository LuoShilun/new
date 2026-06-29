from sqlalchemy.orm import Session

from app.repositories.user import UserRepository


class UserService:
    def __init__(self, db: Session):
        self.repo = UserRepository(db)

    def list_all(self) -> list[dict]:
        users = self.repo.list_all()
        return [
            {
                "id": u.id,
                "name": u.name,
                "email": u.email,
                "role": u.role,
                "created_at": u.created_at.isoformat(),
            }
            for u in users
        ]
