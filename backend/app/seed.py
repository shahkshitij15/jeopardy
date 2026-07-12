from sqlalchemy.orm import Session

from . import models

TEAM_A_MEMBERS = ["Manthan", "Saranya", "Aarohi", "Sri", "Kshitij", "Tater"]
TEAM_B_MEMBERS = ["Barfi", "Mudra", "Saket", "Anusha", "Shubham", "Akshay", "Rolly"]

DEFAULT_TEAM_COLORS = ["#ff5da2", "#4dd0e1"]

CATEGORIES = [
    "How well do you know Meghna",
    "How well do you know the house",
    "Guess the Song",
    "Tripping",
    "Dumb Dumb",
    "Categories",
]

POINT_VALUES = [100, 200, 300, 400, 500]


def seed_if_empty(db: Session) -> None:
    if db.query(models.Team).count() == 0:
        team_a = models.Team(name="Team A", color=DEFAULT_TEAM_COLORS[0])
        team_b = models.Team(name="Team B", color=DEFAULT_TEAM_COLORS[1])
        db.add_all([team_a, team_b])
        db.flush()

        for name in TEAM_A_MEMBERS:
            db.add(models.Member(name=name, team_id=team_a.id))
        for name in TEAM_B_MEMBERS:
            db.add(models.Member(name=name, team_id=team_b.id))

        db.add(models.GameState(current_turn_team_id=team_a.id))

    if db.query(models.Category).count() == 0:
        for order, cat_name in enumerate(CATEGORIES, start=1):
            category = models.Category(name=cat_name, order=order)
            db.add(category)
            db.flush()

            for points in POINT_VALUES:
                media_type = None
                if cat_name == "Guess the Song":
                    media_type = "audio"
                elif cat_name == "Tripping":
                    media_type = "image"

                db.add(
                    models.Question(
                        category_id=category.id,
                        points=points,
                        prompt=f"SAMPLE QUESTION — {cat_name}, {points} pts",
                        answer="SAMPLE ANSWER (replace me in /admin)",
                        media_type=media_type,
                        media_url=None,
                        status="unused",
                    )
                )

    db.commit()
