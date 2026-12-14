import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getClasses, updateClass } from "../../../api/classesApi";
import { PageHeader, PageShell } from "../../../components/prof/PageShell";

function ClassCard({ cls, onOpen, onArchiveChange, changing }) {
  const archived = Boolean(cls.isArchived);

  return (
    <article
      className={`group overflow-hidden rounded-2xl border bg-white shadow-[0_5px_18px_rgba(15,23,42,0.05)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(15,23,42,0.09)] ${
        archived ? "border-slate-300 opacity-90" : "border-slate-200"
      }`}
    >
      <div
        className="relative h-[112px] px-4 py-4 text-white"
        style={{ backgroundColor: cls.color || "#291C57" }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/75">
                {cls.section || "No section"}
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
                archived ? "bx-archive" : "bx-book-open"
              } text-lg`}
            />
          </span>
        </div>
      </div>

      <div className="px-4 py-3.5">
        <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
          <span className="flex items-center gap-1.5">
            <i className="bx bxs-group text-[#291C57]" />
            {cls.students} Students
          </span>

          <span className="flex items-center gap-1.5">
            <i className="bx bx-file text-[#291C57]" />
            {cls.exams} Exams
          </span>
        </div>

        <div className="mt-3 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onOpen(cls.id)}
            className="rounded-lg border border-[#291C57] px-3.5 py-1.5 text-xs font-bold text-[#291C57] transition hover:bg-[#291C57] hover:text-white"
          >
            {archived ? "View" : "Open"}
          </button>

          <button
            type="button"
            disabled={changing}
            onClick={() => onArchiveChange(cls)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              archived
                ? "border border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                : "border border-slate-300 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {changing
              ? "Saving..."
              : archived
              ? "Restore"
              : "Archive"}
          </button>
        </div>
      </div>
    </article>
  );
}

function Dashboard() {
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [view, setView] = useState("active");
  const [loading, setLoading] = useState(true);
  const [changingId, setChangingId] = useState(null);
  const [error, setError] = useState("");

  const loadClasses = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setClasses(await getClasses(true));
    } catch (err) {
      setError(err.message || "Unable to load classes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClasses();

    const refresh = () => loadClasses();
    window.addEventListener("esscan:classes-changed", refresh);

    return () =>
      window.removeEventListener("esscan:classes-changed", refresh);
  }, [loadClasses]);

  const activeClasses = useMemo(
    () => classes.filter((cls) => !cls.isArchived),
    [classes]
  );

  const archivedClasses = useMemo(
    () => classes.filter((cls) => Boolean(cls.isArchived)),
    [classes]
  );

  const visibleClasses =
    view === "archived" ? archivedClasses : activeClasses;

  const handleArchiveChange = async (cls) => {
    const archive = !cls.isArchived;

    const confirmed = window.confirm(
      archive
        ? `Archive "${cls.title}"?\n\nStudents, exams, submissions, grades, rubrics, and history will remain preserved.`
        : `Restore "${cls.title}" to Active Classes?`
    );

    if (!confirmed) return;

    setChangingId(cls.id);
    setError("");

    try {
      const updated = await updateClass(cls.id, {
        isArchived: archive,
      });

      setClasses((previous) =>
        previous.map((item) =>
          item.id === cls.id ? updated : item
        )
      );

      if (archive) {
        setView("active");
      }

      window.dispatchEvent(new Event("esscan:classes-changed"));
    } catch (err) {
      setError(
        err.message ||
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
        description="Manage your classes, examinations, and student submissions."
        action={
          <span className="w-fit rounded-full bg-[#F1EFF7] px-3 py-1.5 text-xs font-bold text-[#291C57]">
            {activeClasses.length} Active
          </span>
        }
      />

      <div className="mb-5 flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setView("active")}
          className={`border-b-2 px-3 py-2.5 text-sm font-bold transition ${
            view === "active"
              ? "border-[#291C57] text-[#291C57]"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          Active
          <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[11px]">
            {activeClasses.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setView("archived")}
          className={`border-b-2 px-3 py-2.5 text-sm font-bold transition ${
            view === "archived"
              ? "border-[#291C57] text-[#291C57]"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          Archived
          <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[11px]">
            {archivedClasses.length}
          </span>
        </button>
      </div>

      {error && (
        <div
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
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
            className={`bx ${
              view === "archived" ? "bx-archive" : "bx-book-add"
            } text-3xl text-[#291C57]`}
          />

          <h2 className="mt-3 font-bold text-[#0B1739]">
            {view === "archived"
              ? "No archived classes"
              : "No active classes"}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {view === "archived"
              ? "Classes you archive will appear here and can be restored anytime."
              : "Use the + button above to create your first class."}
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
                navigate(`/Professor/dashboard/class/${id}`)
              }
              onArchiveChange={handleArchiveChange}
            />
          ))}
        </div>
      )}
    </PageShell>
  );
}

export default Dashboard;
