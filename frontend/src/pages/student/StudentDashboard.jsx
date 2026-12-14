import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getClasses,
  joinClass,
  updateStudentClassArchive,
} from "../../api/classesApi";
import { PageHeader, PageShell } from "../../components/prof/PageShell";

function ClassCard({
  cls,
  onOpen,
  onArchiveChange,
  changing,
}) {
  const archived = Boolean(cls.studentArchived);

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_5px_18px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:shadow-md">
      <div
        className="relative h-[112px] px-4 py-4 text-white"
        style={{ backgroundColor: cls.color || "#291C57" }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/75">
                {cls.section || "Class"}
              </p>

              {archived && (
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">
                  Archived
                </span>
              )}
            </div>

            <h2 className="mt-1 line-clamp-2 text-[15px] font-bold leading-5">
              {cls.title}
            </h2>

            <p className="mt-1 text-xs font-medium text-white/80">
              {cls.subject}
            </p>
          </div>

          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 ring-1 ring-white/15">
            <i
              className={`bx ${
                archived ? "bx-archive-out" : "bx-book-open"
              } text-lg`}
            />
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
        <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <i className="bx bx-file text-[#291C57]" />
          {cls.exams} Exams
        </span>

        <div className="flex items-center gap-2">

          <button
            type="button"
            onClick={() => onOpen(cls.id)}
            className="rounded-lg border border-[#291C57] px-3.5 py-1.5 text-xs font-bold text-[#291C57] hover:bg-[#291C57] hover:text-white"
          >
            Open
          </button>
        </div>
      </div>
    </article>
  );
}

export default function StudentDashboard() {
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [code, setCode] = useState("");
  const [joinOpen, setJoinOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [changingId, setChangingId] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      setClasses(await getClasses(false, true));
    } catch (e) {
      setError(e.message || "Unable to load classes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const activeClasses = useMemo(
    () => classes.filter((cls) => !cls.studentArchived),
    [classes]
  );
  const visibleClasses = activeClasses;
  const submit = async (e) => {
    e.preventDefault();

    if (!code.trim()) return;

    setJoining(true);
    setError("");

    try {
      await joinClass(code.trim());

      setCode("");
      setJoinOpen(false);
      await load();
    } catch (e) {
      setError(e.message || "Unable to join class.");
    } finally {
      setJoining(false);
    }
  };

  const handleArchiveChange = async (cls) => {
    const archive = !cls.studentArchived;

    const confirmed = window.confirm(
      archive
        ? `Archive "${cls.title}"?\n\nThis hides the class only from your Active list. Your enrollment, exams, submissions, grades, and history are not changed.`
        : `Restore "${cls.title}" to Active Classes?`
    );

    if (!confirmed) return;

    setChangingId(cls.id);
    setError("");

    try {
      await updateStudentClassArchive(
        cls.id,
        archive
      );

      setClasses((current) =>
        current.map((item) =>
          item.id === cls.id
            ? {
                ...item,
                studentArchived: archive,
              }
            : item
        )
      );
    } catch (e) {
      setError(
        e.message ||
          (archive
            ? "Unable to archive this class."
            : "Unable to restore this class.")
      );
    } finally {
      setChangingId(null);
    }
  };

  return (
    <PageShell>
      <PageHeader
        title="Your Classes"
        description="View your classes and the examinations assigned to you."
        action={
          <button
            onClick={() => setJoinOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#291C57] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#211645]"
          >
            <i className="bx bx-plus" />
            Join class
          </button>
        }
      />

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-sm text-slate-500">
          Loading your classes...
        </div>
      ) : visibleClasses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <i
            className="bx bx-book-add text-3xl text-[#291C57]"
          />

          <h2 className="mt-3 font-bold text-[#0B1739]">
            "No classes yet"
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            "Join a class using the code provided by your professor."
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {visibleClasses.map((cls) => (
            <ClassCard
              key={cls.id}
              cls={cls}
              changing={changingId === cls.id}
              onOpen={(id) =>
                navigate(`/student/class/${id}`)
              }
            />
          ))}
        </div>
      )}

      {joinOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
          <form
            onSubmit={submit}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#0B1739]">
                  Join class
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter the class code from your professor.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setJoinOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <i className="bx bx-x text-xl" />
              </button>
            </div>

            <input
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Class code"
              className="mt-5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#291C57] focus:ring-4 focus:ring-[#291C57]/10"
            />

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setJoinOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600"
              >
                Cancel
              </button>

              <button
                disabled={joining}
                className="rounded-xl bg-[#291C57] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
              >
                {joining ? "Joining..." : "Join class"}
              </button>
            </div>
          </form>
        </div>
      )}
    </PageShell>
  );
}
