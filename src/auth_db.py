"""Tiny SQLite user store (standard library only). Passwords are stored as hashes, never as text."""
import sqlite3
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path

SCHEMA = """CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL, last_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE, date_of_birth TEXT NOT NULL,
    password_hash TEXT NOT NULL, created_at TEXT NOT NULL)"""


QUIZ_ANSWERS_SCHEMA = """CREATE TABLE IF NOT EXISTS quiz_answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    event_id TEXT NOT NULL,
    attempt_id TEXT NOT NULL,
    mode TEXT NOT NULL,
    level TEXT NOT NULL,
    is_correct INTEGER NOT NULL CHECK (is_correct IN (0, 1)),
    question_key TEXT,
    answered_at TEXT NOT NULL,
    UNIQUE (user_id, event_id)
)"""

PERSONAL_SCHEMA = """
CREATE TABLE IF NOT EXISTS quiz_goals (
    user_id INTEGER PRIMARY KEY REFERENCES users(id),
    daily_target INTEGER NOT NULL DEFAULT 10 CHECK (daily_target BETWEEN 1 AND 100)
);
CREATE TABLE IF NOT EXISTS saved_signs (
    user_id INTEGER NOT NULL REFERENCES users(id),
    entry_id TEXT NOT NULL,
    saved_at TEXT NOT NULL,
    PRIMARY KEY (user_id, entry_id)
);
"""


def _connect(path):
    conn = sqlite3.connect(str(path))
    conn.row_factory = sqlite3.Row
    return conn


def init_db(path):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    with closing(_connect(path)) as conn, conn:
        conn.execute(SCHEMA)
        conn.execute(QUIZ_ANSWERS_SCHEMA)
        columns = {row["name"] for row in conn.execute("PRAGMA table_info(quiz_answers)")}
        if "question_key" not in columns:
            conn.execute("ALTER TABLE quiz_answers ADD COLUMN question_key TEXT")
        conn.executescript(PERSONAL_SCHEMA)
        conn.execute("CREATE INDEX IF NOT EXISTS idx_quiz_answers_user_time ON quiz_answers(user_id, answered_at DESC)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_quiz_answers_user_attempt ON quiz_answers(user_id, attempt_id)")


def create_user(path, first_name, last_name, email, dob, password_hash):
    """Returns the new user id, or None if the email is already registered."""
    try:
        with closing(_connect(path)) as conn, conn:
            cur = conn.execute(
                "INSERT INTO users (first_name, last_name, email, date_of_birth, password_hash, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                (first_name, last_name, email, dob, password_hash, datetime.now(timezone.utc).isoformat()))
            return cur.lastrowid
    except sqlite3.IntegrityError:
        return None


def user_by_email(path, email):
    with closing(_connect(path)) as conn:
        return conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()


def user_by_id(path, user_id):
    with closing(_connect(path)) as conn:
        return conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()

def record_quiz_answer(path, user_id, event_id, attempt_id, mode, level, is_correct, question_key=None):
    """Insert one checked answer; retries with the same event id are harmless."""
    with closing(_connect(path)) as conn, conn:
        cur = conn.execute(
            "INSERT OR IGNORE INTO quiz_answers "
            "(user_id, event_id, attempt_id, mode, level, is_correct, question_key, answered_at) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (user_id, event_id, attempt_id, mode, level, int(is_correct), question_key,
             datetime.now(timezone.utc).isoformat()))
        return cur.rowcount == 1


def quiz_answers_for_user(path, user_id, limit=None):
    with closing(_connect(path)) as conn:
        sql = "SELECT attempt_id, mode, level, is_correct, question_key, answered_at FROM quiz_answers WHERE user_id = ? ORDER BY answered_at DESC, id DESC"
        params = [user_id]
        if limit is not None:
            sql += " LIMIT ?"
            params.append(int(limit))
        return conn.execute(sql, params).fetchall()


def daily_goal(path, user_id):
    with closing(_connect(path)) as conn:
        row = conn.execute("SELECT daily_target FROM quiz_goals WHERE user_id = ?", (user_id,)).fetchone()
        return int(row["daily_target"]) if row else 10


def set_daily_goal(path, user_id, target):
    with closing(_connect(path)) as conn, conn:
        conn.execute("INSERT INTO quiz_goals(user_id, daily_target) VALUES (?, ?) "
                     "ON CONFLICT(user_id) DO UPDATE SET daily_target=excluded.daily_target",
                     (user_id, target))


def today_answer_count(path, user_id, utc_day):
    with closing(_connect(path)) as conn:
        return conn.execute("SELECT COUNT(*) FROM quiz_answers WHERE user_id = ? AND substr(answered_at, 1, 10) = ?",
                            (user_id, utc_day)).fetchone()[0]


def answer_days(path, user_id):
    with closing(_connect(path)) as conn:
        return [row[0] for row in conn.execute(
            "SELECT DISTINCT substr(answered_at, 1, 10) FROM quiz_answers WHERE user_id = ? ORDER BY 1 DESC",
            (user_id,)).fetchall()]


def missed_quiz_questions(path, user_id, limit=100):
    with closing(_connect(path)) as conn:
        return conn.execute(
            "WITH ranked AS (SELECT question_key, mode, level, is_correct, answered_at, "
            "ROW_NUMBER() OVER (PARTITION BY question_key ORDER BY answered_at DESC, id DESC) AS position "
            "FROM quiz_answers WHERE user_id = ? AND question_key IS NOT NULL) "
            "SELECT question_key, mode, level, answered_at FROM ranked "
            "WHERE position = 1 AND is_correct = 0 ORDER BY answered_at DESC LIMIT ?", (user_id, limit)).fetchall()


def saved_sign_ids(path, user_id):
    with closing(_connect(path)) as conn:
        return [row[0] for row in conn.execute(
            "SELECT entry_id FROM saved_signs WHERE user_id = ? ORDER BY saved_at DESC", (user_id,)).fetchall()]


def set_saved_sign(path, user_id, entry_id, saved):
    with closing(_connect(path)) as conn, conn:
        if saved:
            cur = conn.execute("INSERT OR IGNORE INTO saved_signs(user_id, entry_id, saved_at) VALUES (?, ?, ?)",
                               (user_id, entry_id, datetime.now(timezone.utc).isoformat()))
            return cur.rowcount == 1
        conn.execute("DELETE FROM saved_signs WHERE user_id = ? AND entry_id = ?", (user_id, entry_id))
        return True


