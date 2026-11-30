import tempfile
import unittest
import uuid
from pathlib import Path

from src import auth_db
from src.app_factory import create_app


class PersonalFeatureTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.db_path = str(Path(self.temp.name) / "signmark-test.db")
        self.app = create_app(service=object(), config={
            "TESTING": True, "REQUIRE_LOGIN": True, "SECRET_KEY": "test-key",
            "DB_PATH": self.db_path, "PRELOAD_MODELS": False,
        })
        self.client = self.app.test_client()
        self.user_id = auth_db.create_user(self.db_path, "Test", "Learner", "learner@example.test",
                                           "2000-01-01", "test-hash")
        with self.client.session_transaction() as session:
            session["user_id"] = self.user_id

    def tearDown(self):
        self.temp.cleanup()

    def _answer(self, correct=False, event_id=None, question_key="q-2"):
        return self.client.post("/api/quiz/progress/answer", json={
            "event_id": event_id or str(uuid.uuid4()), "attempt_id": str(uuid.uuid4()),
            "mode": "Beginner", "level": "Beginner", "correct": correct,
            "question_key": question_key,
        })

    def test_daily_goal_missed_review_and_deduplication(self):
        initial = self.client.get("/api/quiz/progress").get_json()["data"]
        self.assertEqual(initial["daily_goal"]["target"], 10)
        self.assertEqual(initial["missed_questions"], [])

        saved_goal = self.client.post("/api/quiz/progress/goal", json={"target": 6})
        self.assertEqual(saved_goal.status_code, 200)
        self.assertEqual(saved_goal.get_json()["data"]["daily_goal"]["target"], 6)

        event_id = str(uuid.uuid4())
        self.assertEqual(self._answer(False, event_id).status_code, 201)
        self.assertEqual(self._answer(False, event_id).status_code, 200)
        progress = self.client.get("/api/quiz/progress").get_json()["data"]
        self.assertEqual(progress["total_answers"], 1)
        self.assertEqual(progress["missed_questions"][0]["question_key"], "q-2")
        self.assertEqual(self._answer(True, question_key="q-2").status_code, 201)
        progress = self.client.get("/api/quiz/progress").get_json()["data"]
        self.assertEqual(progress["missed_questions"], [])

    def test_saved_sign(self):
        self.assertEqual(self.client.post("/api/personal/saved", json={
            "entry_id": "alphabet:A", "saved": True}).status_code, 200)
        personal = self.client.get("/api/personal/dictionary").get_json()["data"]
        self.assertIn("alphabet:A", personal["saved_signs"])
        phrase = self.client.post("/api/personal/saved", json={
            "entry_id": "phrase:good morning", "saved": True})
        self.assertEqual(phrase.status_code, 200)
        self.assertIn("phrase:good morning", phrase.get_json()["data"]["saved_signs"])
        self.assertEqual(self.client.post("/api/personal/lists", json={"name": "Practice set"}).status_code, 404)

    def test_daily_goal_validation_and_private_routes(self):
        self.assertEqual(self.client.post("/api/quiz/progress/goal", json={"target": 0}).status_code, 400)
        other = self.app.test_client()
        self.assertEqual(other.get("/api/personal/dictionary").status_code, 401)

    def test_feature_pages_render(self):
        quiz = self.client.get("/quiz")
        dictionary = self.client.get("/dictionary")
        self.assertEqual(quiz.status_code, 200)
        self.assertNotIn(b"Flashcards", quiz.data)
        self.assertIn(b"dailyGoalForm", quiz.data)
        self.assertEqual(dictionary.status_code, 200)
        self.assertIn(b"savedSignsToggle", dictionary.data)
        self.assertNotIn(b"vocabList", dictionary.data)

    def test_existing_quiz_table_gets_question_key_migration(self):
        import sqlite3
        old_path = str(Path(self.temp.name) / "old.db")
        conn = sqlite3.connect(old_path)
        try:
            conn.execute("CREATE TABLE users (id INTEGER PRIMARY KEY)")
            conn.execute("CREATE TABLE quiz_answers (id INTEGER PRIMARY KEY, user_id INTEGER, event_id TEXT, "
                         "attempt_id TEXT, mode TEXT, level TEXT, is_correct INTEGER, answered_at TEXT, "
                         "UNIQUE(user_id, event_id))")
            conn.commit()
        finally:
            conn.close()
        auth_db.init_db(old_path)
        conn = sqlite3.connect(old_path)
        try:
            columns = {row[1] for row in conn.execute("PRAGMA table_info(quiz_answers)")}
            tables = {row[0] for row in conn.execute("SELECT name FROM sqlite_master WHERE type = 'table'")}
        finally:
            conn.close()
        self.assertIn("question_key", columns)
        self.assertNotIn("vocabulary_lists", tables)


if __name__ == "__main__":
    unittest.main()
