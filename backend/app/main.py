from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.utils.response import error

# 启动时自动创建表
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="工单管理系统 API",
    description="企业级工单管理系统后端接口",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    from app.utils.response import AppException

    if isinstance(exc, AppException):
        return error(exc.status_code, exc.detail["message"])
    return error(500, str(exc) if str(exc) else "服务器内部错误")


# 注册路由
from app.controllers.ticket import router as ticket_router
from app.controllers.user import router as user_router
from app.controllers.dashboard import router as dashboard_router

app.include_router(ticket_router)
app.include_router(user_router)
app.include_router(dashboard_router)


@app.get("/")
def root():
    return {"message": "工单管理系统 API", "docs": "/docs"}
