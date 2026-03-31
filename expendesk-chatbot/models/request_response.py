from typing import Any

from pydantic import BaseModel, Field


class ChatHistoryItem(BaseModel):
    role: str = Field(..., min_length=1, max_length=20)
    content: str = Field(..., min_length=1, max_length=1500)


class AskRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=1000)
    showSql: bool = False
    history: list[ChatHistoryItem] = Field(default_factory=list)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)
    showSql: bool = False
    history: list[ChatHistoryItem] = Field(default_factory=list)


class ExportExcelRequest(BaseModel):
    rows: list[dict[str, Any]] = Field(default_factory=list)
    question: str | None = Field(default=None, max_length=1000)
    fileName: str | None = Field(default=None, max_length=120)


class AskResponse(BaseModel):
    success: bool
    message: str
    answer: str | None = None
    sql: str | None = None
    rowCount: int = 0
    data: list[dict[str, Any]] = Field(default_factory=list)
    flow: list[str] = Field(default_factory=list)


class ChatResponse(BaseModel):
    success: bool
    response: str
    message: str
    sql: str | None = None
    rowCount: int = 0
    data: list[dict[str, Any]] = Field(default_factory=list)
    flow: list[str] = Field(default_factory=list)
