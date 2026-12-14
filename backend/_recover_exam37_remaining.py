import json
import sys
import traceback
import warnings
from pathlib import Path

warnings.filterwarnings(
    "ignore",
    message="overflow encountered in scalar add",
    category=RuntimeWarning,
)

from database import SessionLocal
from models.exam_submission import ExamSubmission, SubmissionStatus
from models.submission_answer import SubmissionAnswer
from services.submission_pipeline import (
    PageInput,
    split_questions,
    run_pipeline,
    persist_result,
    essay_page_plan,
    _build_topic_hint,
)

EXAM_ID = 37

STUDENTS = [
    (38, "Jasmine Mendoza"),
    (34, "Maria Ella Santo"),
]

BACKEND = Path(__file__).resolve().parent
UPLOAD_ROOT = BACKEND / "uploads" / "student_submissions"

for student_id, student_name in STUDENTS:

    db = SessionLocal()

    try:
        print()
        print("=" * 72, flush=True)
        print(f" RECOVERING: {student_name}", flush=True)
        print("=" * 72, flush=True)

        s = (
            db.query(ExamSubmission)
            .filter(
                ExamSubmission.exam_id == EXAM_ID,
                ExamSubmission.student_id == student_id,
            )
            .first()
        )

        if not s:
            raise RuntimeError(
                f"{student_name}: submission not found."
            )

        essay_paths = json.loads(
            s.essay_pages_json or "[]"
        )

        print("Submission :", s.submission_id, flush=True)
        print("Attempt    :", s.attempt_count, flush=True)
        print("Status     :", s.submission_status, flush=True)
        print("Pages      :", len(essay_paths), flush=True)

        if len(essay_paths) != 3:
            raise RuntimeError(
                f"{student_name}: expected 3 pages, "
                f"found {len(essay_paths)}."
            )

        pages = []

        for index, rel_path in enumerate(essay_paths):

            full_path = UPLOAD_ROOT / rel_path

            print(
                f"Page {index + 1}: {full_path}",
                flush=True,
            )

            if not full_path.is_file():
                raise RuntimeError(
                    f"Missing saved page: {full_path}"
                )

            pages.append(
                PageInput(
                    "essay",
                    index,
                    full_path.read_bytes(),
                    full_path.suffix.lower(),
                    full_path.name,
                )
            )

        mcqs, essays = split_questions(
            db,
            EXAM_ID,
        )

        if len(essays) != 6:
            raise RuntimeError(
                f"Expected 6 essay questions, "
                f"found {len(essays)}."
            )

        was_released = bool(
            s.scores_released
        )

        old_released_at = s.released_at
        old_released_by = s.released_by

        print()
        print(
            "Running OCR / Ollama / grading...",
            flush=True,
        )

        pipeline = run_pipeline(
            pages,
            [q.question_number for q in mcqs],
            len(essays),
            bool(mcqs),
            topic_hint=_build_topic_hint(essays),
            essay_plan=essay_page_plan(essays),
        )

        print(
            "OCR pipeline finished.",
            flush=True,
        )

        (
            db.query(SubmissionAnswer)
            .filter(
                SubmissionAnswer.submission_id
                == s.submission_id
            )
            .delete(
                synchronize_session=False
            )
        )

        persist_result(
            db,
            s,
            pipeline,
            mcqs,
            essays,
            list(essay_paths),
            list(essay_paths),
        )

        if was_released:
            s.scores_released = True
            s.released_at = old_released_at
            s.released_by = old_released_by
            s.submission_status = (
                SubmissionStatus.Released
            )

        db.commit()
        db.refresh(s)

        answers = (
            db.query(SubmissionAnswer)
            .filter(
                SubmissionAnswer.submission_id
                == s.submission_id
            )
            .order_by(
                SubmissionAnswer.question_id
            )
            .all()
        )

        print()
        print("RESULT", flush=True)
        print(
            "Status     :",
            s.submission_status,
            flush=True,
        )
        print(
            "Final score:",
            s.final_score,
            flush=True,
        )
        print(
            "Answer rows:",
            len(answers),
            flush=True,
        )

        for a in answers:
            print(
                f"Question {a.question_id} | "
                f"OCR chars="
                f"{len(a.answer_text or '')} | "
                f"AI score={a.auto_score}",
                flush=True,
            )

        if len(answers) != 6:
            raise RuntimeError(
                f"{student_name}: expected 6 answer "
                f"rows, got {len(answers)}."
            )

        print(
            f"[SUCCESS] {student_name} recovered.",
            flush=True,
        )

    except Exception as exc:

        db.rollback()

        print()
        print(
            f"[FAILED] {student_name}",
            flush=True,
        )

        print(
            f"{type(exc).__name__}: {exc}",
            flush=True,
        )

        traceback.print_exc(
            file=sys.stdout
        )

        sys.exit(1)

    finally:
        db.close()

print()
print("=" * 72, flush=True)
print(
    " ALL REMAINING EXAM 37 STUDENTS RECOVERED",
    flush=True,
)
print("=" * 72, flush=True)