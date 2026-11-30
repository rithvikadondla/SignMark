"""Per-user quiz progress API. Only correctness and quiz metadata are stored."""
import re
import uuid
from collections import OrderedDict
from datetime import datetime, timezone, timedelta

from flask import Blueprint, current_app, session, request

from src import auth_db
from src.api.responses import fail, ok

bp = Blueprint("quiz_progress", __name__)
MODES = {"Beginner", "Intermediate", "Advanced", "Fun-Tricky", "Situation-Challenge", "Image-Question", "Review"}
LEVELS = ("Beginner", "Intermediate", "Advanced")


def _uuid(value):
    try:
        parsed = uuid.UUID(str(value))
        return str(parsed)
    except (ValueError, TypeError, AttributeError):
        return None


def _progress(user_id):
    db_path = current_app.config["DB_PATH"]
    rows = auth_db.quiz_answers_for_user(db_path, user_id)
    total = len(rows)
    correct = sum(int(row["is_correct"]) for row in rows)
    levels = {}
    for level in LEVELS:
        level_rows = [row for row in rows if row["level"] == level]
        count = len(level_rows)
        right = sum(int(row["is_correct"]) for row in level_rows)
        levels[level] = {"total": count, "correct": right,
                         "incorrect": count - right,
                         "accuracy": round(100 * right / count) if count else 0}

    grouped = OrderedDict()
    for row in rows:
        attempt_id = row["attempt_id"]
        item = grouped.get(attempt_id)
        if item is None:
            item = {"attempt_id": attempt_id, "mode": row["mode"], "total": 0,
                    "correct": 0, "incorrect": 0, "answered_at": row["answered_at"]}
            grouped[attempt_id] = item
        item["total"] += 1
        item["correct"] += int(row["is_correct"])
        item["incorrect"] += 1 - int(row["is_correct"])
    history = []
    for item in list(grouped.values())[:12]:
        item["accuracy"] = round(100 * item["correct"] / item["total"]) if item["total"] else 0
        history.append(item)

    insights = []
    if not total:
        insights.append("Check your first answer to start building your progress.")
    else:
        accuracy = round(100 * correct / total)
        if accuracy >= 80:
            insights.append("You’re showing strong accuracy across your answers. Keep practising to maintain it.")
        elif accuracy >= 60:
            insights.append("You’re building a solid foundation. Review explanations for the questions you miss.")
        else:
            insights.append("Each checked answer helps you learn. Take time to review feedback and try another round.")
        practiced = [(name, data) for name, data in levels.items() if data["total"]]
        if practiced:
            strongest = max(practiced, key=lambda item: item[1]["accuracy"])
            insights.append(f"Your strongest level so far is {strongest[0]} ({strongest[1]['accuracy']}% accuracy).")
    today = datetime.now(timezone.utc).date().isoformat()
    goal = auth_db.daily_goal(db_path, user_id)
    today_count = auth_db.today_answer_count(db_path, user_id, today)
    days = auth_db.answer_days(db_path, user_id)
    streak = 0
    if days:
        today_date = datetime.now(timezone.utc).date()
        latest = datetime.strptime(days[0], "%Y-%m-%d").date()
        if latest in (today_date, today_date - timedelta(days=1)):
            streak = 1
            for day in days[1:]:
                parsed = datetime.strptime(day, "%Y-%m-%d").date()
                if parsed != latest - timedelta(days=1):
                    break
                streak += 1
                latest = parsed
    missed = [{"question_key": row["question_key"], "mode": row["mode"], "level": row["level"],
               "answered_at": row["answered_at"]} for row in auth_db.missed_quiz_questions(db_path, user_id)]
    milestones = []
    for threshold, title in ((1, "First answer"), (10, "10 answers"), (50, "50 answers"), (100, "100 answers")):
        milestones.append({"id": f"answers-{threshold}", "title": title,
                           "description": f"Check {threshold} quiz answers.", "earned": total >= threshold})
    milestones.extend([
        {"id": "daily-goal", "title": "Daily goal", "description": "Reach your daily practice target.",
         "earned": today_count >= goal},
        {"id": "streak-3", "title": "3-day streak", "description": "Practise on three consecutive days.",
         "earned": streak >= 3},
    ])
    return {"total_answers": total, "correct": correct, "incorrect": total - correct,
            "accuracy": round(100 * correct / total) if total else 0,
            "levels": levels, "history": history, "insights": insights,
            "daily_goal": {"target": goal, "completed": today_count, "remaining": max(0, goal - today_count),
                           "percent": min(100, round(100 * today_count / goal)) if goal else 0, "utc_date": today},
            "missed_questions": missed, "streak_days": streak, "milestones": milestones}


@bp.get("/api/quiz/progress")
def get_progress():
    user_id = session.get("user_id")
    if not user_id:
        return fail("UNAUTHORIZED", "Please log in to view your progress.", 401)
    return ok(_progress(user_id))


@bp.post("/api/quiz/progress/answer")
def save_answer():
    user_id = session.get("user_id")
    if not user_id:
        return fail("UNAUTHORIZED", "Please log in to save quiz progress.", 401)
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return fail("VALIDATION_ERROR", "Send a JSON body.", 400)
    event_id = _uuid(body.get("event_id"))
    attempt_id = _uuid(body.get("attempt_id"))
    mode = body.get("mode")
    level = body.get("level")
    correct = body.get("correct")
    question_key = body.get("question_key")
    if (not event_id or not attempt_id or not isinstance(mode, str) or mode not in MODES or
            not isinstance(level, str) or level not in (*LEVELS, "Other") or type(correct) is not bool or
            (question_key is not None and (not isinstance(question_key, str) or not re.fullmatch(r"q-[0-9]{1,5}", question_key)))):
        return fail("VALIDATION_ERROR", "Quiz answer metadata is invalid.", 400)
    inserted = auth_db.record_quiz_answer(current_app.config["DB_PATH"], user_id,
                                          event_id, attempt_id, mode, level, correct, question_key)
    return ok({"recorded": inserted, "progress": _progress(user_id)}, 201 if inserted else 200)


@bp.post("/api/quiz/progress/goal")
def set_goal():
    user_id = session.get("user_id")
    if not user_id:
        return fail("UNAUTHORIZED", "Please log in to update your goal.", 401)
    body = request.get_json(silent=True)
    target = body.get("target") if isinstance(body, dict) else None
    if type(target) is not int or not 1 <= target <= 100:
        return fail("VALIDATION_ERROR", "Daily goal must be a whole number from 1 to 100.", 400)
    auth_db.set_daily_goal(current_app.config["DB_PATH"], user_id, target)
    return ok(_progress(user_id))
