from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from .database import Base


class Team(Base):
    __tablename__ = "teams"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    color = Column(String, nullable=False, default="#ff5da2")
    bonus_points = Column(Integer, nullable=False, default=0)

    members = relationship("Member", back_populates="team", cascade="all, delete-orphan")
    questions_won = relationship("Question", back_populates="winning_team")


class Member(Base):
    __tablename__ = "members"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    team_id = Column(Integer, ForeignKey("teams.id"), nullable=False)

    team = relationship("Team", back_populates="members")


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    order = Column(Integer, nullable=False, default=0)

    questions = relationship("Question", back_populates="category", cascade="all, delete-orphan")


class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    points = Column(Integer, nullable=False)
    prompt = Column(String, nullable=False, default="")
    answer = Column(String, nullable=False, default="")
    media_type = Column(String, nullable=True)  # "audio" | "image" | None
    media_url = Column(String, nullable=True)

    status = Column(String, nullable=False, default="unused")  # unused | used
    winning_team_id = Column(Integer, ForeignKey("teams.id"), nullable=True)
    points_awarded = Column(Integer, nullable=True)

    category = relationship("Category", back_populates="questions")
    winning_team = relationship("Team", back_populates="questions_won")


class GameState(Base):
    __tablename__ = "game_state"

    id = Column(Integer, primary_key=True, index=True)
    current_turn_team_id = Column(Integer, ForeignKey("teams.id"), nullable=True)
