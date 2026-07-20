import json
import os
import uuid

from fastapi import Depends, FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from . import models, schemas
from .database import Base, engine, get_db
from .seed import DEFAULT_TEAM_COLORS, seed_if_empty

Base.metadata.create_all(bind=engine)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPLOADS_DIR = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOADS_DIR, exist_ok=True)

app = FastAPI(title="Trivia Night API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")


@app.on_event("startup")
def on_startup():
    db = next(get_db())
    try:
        seed_if_empty(db)
    finally:
        db.close()


# ---------- Teams ----------


@app.get("/api/teams", response_model=list[schemas.TeamOut])
def list_teams(db: Session = Depends(get_db)):
    return db.query(models.Team).order_by(models.Team.id).all()


@app.put("/api/teams/{team_id}", response_model=schemas.TeamOut)
def update_team(team_id: int, payload: schemas.TeamUpdate, db: Session = Depends(get_db)):
    team = db.get(models.Team, team_id)
    if not team:
        raise HTTPException(404, "Team not found")
    if payload.name is not None:
        team.name = payload.name
    if payload.color is not None:
        team.color = payload.color
    if payload.bonus_points is not None:
        team.bonus_points = payload.bonus_points
    db.commit()
    db.refresh(team)
    return team


@app.post("/api/teams/{team_id}/members", response_model=schemas.MemberOut)
def add_member(team_id: int, payload: schemas.MemberCreate, db: Session = Depends(get_db)):
    team = db.get(models.Team, team_id)
    if not team:
        raise HTTPException(404, "Team not found")
    member = models.Member(name=payload.name, team_id=team_id)
    db.add(member)
    db.commit()
    db.refresh(member)
    return member


@app.put("/api/members/{member_id}", response_model=schemas.MemberOut)
def update_member(member_id: int, payload: schemas.MemberUpdate, db: Session = Depends(get_db)):
    member = db.get(models.Member, member_id)
    if not member:
        raise HTTPException(404, "Member not found")
    if payload.name is not None:
        member.name = payload.name
    if payload.team_id is not None:
        member.team_id = payload.team_id
    db.commit()
    db.refresh(member)
    return member


@app.delete("/api/members/{member_id}")
def delete_member(member_id: int, db: Session = Depends(get_db)):
    member = db.get(models.Member, member_id)
    if not member:
        raise HTTPException(404, "Member not found")
    db.delete(member)
    db.commit()
    return {"ok": True}


# ---------- Board / Categories / Questions ----------


@app.get("/api/board", response_model=list[schemas.CategoryOut])
def get_board(db: Session = Depends(get_db)):
    return db.query(models.Category).order_by(models.Category.order).all()


@app.put("/api/questions/{question_id}/answer", response_model=schemas.QuestionOut)
def answer_question(question_id: int, payload: schemas.QuestionAnswer, db: Session = Depends(get_db)):
    question = db.get(models.Question, question_id)
    if not question:
        raise HTTPException(404, "Question not found")

    question.status = "used"
    question.winning_team_id = payload.winning_team_id
    if payload.winning_team_id is not None:
        question.points_awarded = (
            payload.points_awarded if payload.points_awarded is not None else question.points
        )
    else:
        question.points_awarded = None

    db.commit()
    db.refresh(question)
    return question


@app.post("/api/questions/{question_id}/reset", response_model=schemas.QuestionOut)
def reset_question(question_id: int, db: Session = Depends(get_db)):
    question = db.get(models.Question, question_id)
    if not question:
        raise HTTPException(404, "Question not found")
    question.status = "unused"
    question.winning_team_id = None
    question.points_awarded = None
    db.commit()
    db.refresh(question)
    return question


# ---------- Game state ----------


@app.get("/api/game-state", response_model=schemas.GameStateOut)
def get_game_state(db: Session = Depends(get_db)):
    state = db.query(models.GameState).first()
    if not state:
        state = models.GameState()
        db.add(state)
        db.commit()
        db.refresh(state)
    return state


@app.put("/api/game-state", response_model=schemas.GameStateOut)
def update_game_state(payload: schemas.GameStateUpdate, db: Session = Depends(get_db)):
    state = db.query(models.GameState).first()
    if not state:
        state = models.GameState()
        db.add(state)
    state.current_turn_team_id = payload.current_turn_team_id
    db.commit()
    db.refresh(state)
    return state


# ---------- Admin ----------


@app.put("/api/admin/questions/{question_id}", response_model=schemas.QuestionOut)
def admin_update_question(question_id: int, payload: schemas.QuestionAdminUpdate, db: Session = Depends(get_db)):
    question = db.get(models.Question, question_id)
    if not question:
        raise HTTPException(404, "Question not found")
    if payload.prompt is not None:
        question.prompt = payload.prompt
    if payload.answer is not None:
        question.answer = payload.answer
    if payload.media_type is not None:
        question.media_type = payload.media_type
    if payload.media_url is not None:
        question.media_url = payload.media_url
    db.commit()
    db.refresh(question)
    return question


@app.post("/api/admin/upload")
async def admin_upload(file: UploadFile):
    ext = os.path.splitext(file.filename or "")[1]
    filename = f"{uuid.uuid4().hex}{ext}"
    dest_path = os.path.join(UPLOADS_DIR, filename)
    contents = await file.read()
    with open(dest_path, "wb") as f:
        f.write(contents)
    return {"url": f"/uploads/{filename}"}


@app.post("/api/admin/questions/import", response_model=schemas.QuestionImportResult)
async def admin_import_questions(file: UploadFile, db: Session = Depends(get_db)):
    contents = await file.read()
    try:
        raw_items = json.loads(contents)
    except json.JSONDecodeError as e:
        raise HTTPException(400, f"Invalid JSON: {e}")

    if not isinstance(raw_items, list):
        raise HTTPException(400, "JSON must be a list of question objects")

    categories = db.query(models.Category).all()
    categories_by_name = {c.name.strip().lower(): c for c in categories}

    matched = 0
    unmatched: list[str] = []

    for raw in raw_items:
        try:
            item = schemas.QuestionImportItem(**raw)
        except Exception:
            unmatched.append(f"(invalid entry: {raw})")
            continue

        category = categories_by_name.get(item.category.strip().lower())
        if not category:
            unmatched.append(f"{item.category} @ {item.points}")
            continue

        question = next((q for q in category.questions if q.points == item.points), None)
        if not question:
            unmatched.append(f"{item.category} @ {item.points}")
            continue

        question.prompt = item.prompt
        question.answer = item.answer
        question.media_url = item.media_url
        if category.name == "Guess the Song":
            question.media_type = "audio"
        elif category.name == "Tripping":
            question.media_type = "image"
        else:
            question.media_type = None
        matched += 1

    db.commit()
    return schemas.QuestionImportResult(matched=matched, unmatched=unmatched)


@app.post("/api/admin/reset-teams")
def admin_reset_teams(db: Session = Depends(get_db)):
    db.query(models.Member).delete()
    db.commit()
    return {"ok": True}


@app.post("/api/admin/reset")
def admin_reset_game(db: Session = Depends(get_db)):
    db.query(models.Question).update(
        {"status": "unused", "winning_team_id": None, "points_awarded": None}
    )
    db.query(models.Team).update({"bonus_points": 0})

    teams = db.query(models.Team).order_by(models.Team.id).all()
    for team, color in zip(teams, DEFAULT_TEAM_COLORS):
        team.color = color

    first_team = teams[0] if teams else None
    state = db.query(models.GameState).first()
    if not state:
        state = models.GameState()
        db.add(state)
    state.current_turn_team_id = first_team.id if first_team else None

    db.commit()
    return {"ok": True}
