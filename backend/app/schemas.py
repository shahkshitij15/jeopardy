from typing import Optional

from pydantic import BaseModel, ConfigDict


class MemberOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    team_id: int


class MemberCreate(BaseModel):
    name: str
    team_id: int


class MemberUpdate(BaseModel):
    name: Optional[str] = None
    team_id: Optional[int] = None


class TeamOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    color: str
    bonus_points: int
    members: list[MemberOut] = []


class TeamUpdate(BaseModel):
    name: Optional[str] = None
    color: Optional[str] = None
    bonus_points: Optional[int] = None


class QuestionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    category_id: int
    points: int
    prompt: str
    answer: str
    media_type: Optional[str] = None
    media_url: Optional[str] = None
    status: str
    winning_team_id: Optional[int] = None
    points_awarded: Optional[int] = None


class QuestionAdminUpdate(BaseModel):
    prompt: Optional[str] = None
    answer: Optional[str] = None
    media_type: Optional[str] = None
    media_url: Optional[str] = None


class QuestionAnswer(BaseModel):
    winning_team_id: Optional[int] = None
    points_awarded: Optional[int] = None


class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    order: int
    questions: list[QuestionOut] = []


class QuestionImportItem(BaseModel):
    category: str
    points: int
    prompt: str
    answer: str
    media_url: Optional[str] = None


class QuestionImportResult(BaseModel):
    matched: int
    unmatched: list[str]


class GameStateOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    current_turn_team_id: Optional[int] = None


class GameStateUpdate(BaseModel):
    current_turn_team_id: Optional[int] = None
