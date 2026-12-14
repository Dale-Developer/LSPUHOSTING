from sqlalchemy import Boolean, Column, ForeignKey, Integer, UniqueConstraint

from database import Base


class StudentExamArchive(Base):
    __tablename__ = "student_exam_archives"

    archive_id = Column(Integer, primary_key=True, index=True)
    student_id = Column(
        Integer,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    exam_id = Column(
        Integer,
        ForeignKey("exams.exam_id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    is_archived = Column(Boolean, nullable=False, default=True)

    __table_args__ = (
        UniqueConstraint(
            "student_id",
            "exam_id",
            name="uq_student_exam_archive_student_exam",
        ),
    )