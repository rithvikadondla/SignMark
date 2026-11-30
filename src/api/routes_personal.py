"""Per-user saved dictionary signs."""
import re

from flask import Blueprint, current_app, request, session

from src import auth_db
from src.api.responses import fail, ok

bp = Blueprint("personal", __name__)


def _entry_id(value):
    return isinstance(value, str) and 1 <= len(value) <= 120 and bool(re.fullmatch(r"[A-Za-z0-9:_-]+(?: [A-Za-z0-9:_-]+)*", value))


@bp.get("/api/personal/dictionary")
def get_personal_dictionary():
    user_id = session.get("user_id")
    if not user_id:
        return fail("UNAUTHORIZED", "Please log in to view your saved signs.", 401)
    saved = auth_db.saved_sign_ids(current_app.config["DB_PATH"], user_id)
    return ok({"saved_signs": saved})


@bp.post("/api/personal/saved")
def update_saved_sign():
    user_id = session.get("user_id")
    if not user_id:
        return fail("UNAUTHORIZED", "Please log in to save signs.", 401)
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or not _entry_id(body.get("entry_id")) or type(body.get("saved")) is not bool:
        return fail("VALIDATION_ERROR", "Send a dictionary entry id and saved true/false.", 400)
    path = current_app.config["DB_PATH"]
    auth_db.set_saved_sign(path, user_id, body["entry_id"], body["saved"])
    return ok({"saved_signs": auth_db.saved_sign_ids(path, user_id)})
