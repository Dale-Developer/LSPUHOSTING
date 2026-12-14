import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getClass } from "../../api/classesApi";
import {
  archiveStudentExam,
  restoreStudentExam,
} from "../../api/studentApi";
import {
  PageHeader,
  PageShell,
  BackButton,
} from "../../components/prof/PageShell";

export default function StudentClassView() {
  const { classId } = useParams();
  const navigate = useNavigate();

  const [cls, setCls] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("active");
  const [workingId, setWorkingId] = useState(null);

  useEffect(() => {
    let mounted = true;

    setLoading(true);
    setError("");

    getClass(classId)
      .then((data) => {
        if (mounted) {
          setCls(data);
        }
      })
      .catch((e) => {
        if (mounted) {
          setError(e.message || "Unable to load class.");
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [classId]);

  const updateArchive = async (exam, archive) => {
    setWorkingId(exam.id);
    setError("");

    try {
      if (archive) {
        await archiveStudentExam(exam.id);
      } else {
        await restoreStudentExam(exam.id);
      }

      setCls((current) => ({
        ...current,
        examList: (current?.examList || []).map((item) =>
          item.id === exam.id
            ? {
                ...item,
                studentArchived: archive,
              }
            : item
        ),
      }));
    } catch (e) {
      setError(
        e.message ||
          (archive
            ? "Unable to archive examination."
            : "Unable to restore examination.")
      );
    } finally {
      setWorkingId(null);
    }
  };

  if (loading) {
    return (
      <PageShell>
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-sm text-slate-500">
          Loading class...
        </div>
      </PageShell>
    );
  }

  if (!cls) {
    return (
      <PageShell>
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error || "Class not found."}
        </div>
      </PageShell>
    );
  }

  const exams = cls.examList || [];

  const activeExams = exams.filter(
    (exam) => !exam.studentArchived
  );

  const archivedExams = exams.filter(
    (exam) => Boolean(exam.studentArchived)
  );

  const visibleExams =
    tab === "archived"
      ? archivedExams
      : activeExams;

  return (
    <PageShell>
      <BackButton onClick={() => navigate("/student")} />

      <PageHeader
        title={`${cls.section ? cls.section + " - " : ""}${cls.title}`}
        description={`${cls.subject} | ${exams.length} examination${
          exams.length === 1 ? "" : "s"
        }`}
      />

      <section
        className="mb-6 overflow-hidden rounded-2xl p-5 text-white shadow-[0_8px_24px_rgba(41,28,87,0.12)] sm:p-6"
        style={{
          backgroundColor: cls.color || "#291C57",
        }}
      >
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">
          {cls.section || "Class"}
        </p>

        <h2 className="mt-1 text-xl font-bold">
          {cls.title}
        </h2>

        <p className="mt-2 text-sm text-white/80">
          {cls.subject}
        </p>
      </section>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#0B1739]">
            Examinations
          </h2>

          <p className="text-xs text-slate-500">
            View the examinations assigned to this class.
          </p>
        </div>

        <div className="flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          

          
        </div>
      </div>

      {visibleExams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <i
            className={`bx ${
              tab === "archived"
                ? "bx-archive"
                : "bxs-file"
            } text-3xl text-slate-400`}
          />

          <p className="mt-3 text-sm font-bold text-slate-700">
            {tab === "archived"
              ? "No archived examinations"
              : "No active examinations"}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {tab === "archived"
              ? "Examinations you archive will appear here."
              : "No examinations are currently available."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleExams.map((exam) => (
            <article
              key={exam.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-xl text-[#1A73E8]">
                  <i className="bx bxs-file" />
                </span>

                
              </div>

              <h3 className="mt-4 line-clamp-2 text-sm font-bold text-[#0B1739]">
                {exam.title}
              </h3>

              <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-500">
                <span>
                  {exam.date
                    ? new Date(
                        `${exam.date}T00:00:00`
                      ).toLocaleDateString()
                    : "No date"}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/student/class/${classId}/exam/${exam.id}`
                    )
                  }
                  className="font-bold text-[#291C57]"
                >
                  View exam
                  <i className="bx bx-chevron-right ml-1 align-middle" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </PageShell>
  );
}