from typing import Any, Optional

from fastapi import HTTPException
from fastapi.responses import JSONResponse


def success(data: Any = None, message: str = "success") -> JSONResponse:
    return JSONResponse(content={"code": 200, "message": message, "data": data})


def error(code: int, message: str, data: Any = None) -> JSONResponse:
    return JSONResponse(status_code=code, content={"code": code, "message": message, "data": data})


class AppException(HTTPException):
    def __init__(self, code: int = 400, message: str = "Bad Request"):
        super().__init__(status_code=code, detail={"code": code, "message": message, "data": None})
