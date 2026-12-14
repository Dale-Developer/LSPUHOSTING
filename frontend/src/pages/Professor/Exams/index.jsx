import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader, PageShell } from "../../../components/prof/PageShell";
import { archiveExam, restoreExam, deleteExam, downloadExamPdf, getExams, previewExamPdf, openBlobInNewTab } from "../../../api/examsApi";

function Exams() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);
  const [viewingId, setViewingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [archiveTab, setArchiveTab] = useState("active");
  const [archivingId, setArchivingId] = useState(null);
  const [openActionId, setOpenActionId] = useState(null);

  const loadExams = async () => {
    setLoading(true);
    setError("");
    try {
      setExams(await getExams());
    } catch (err) {
      setError(err.message || "Unable to load examinations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExams();
  }, []);

  const activeCount = exams.filter((exam) => !exam.isArchived).length;
  const archivedCount = exams.filter((exam) => exam.isArchived).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return exams.filter((exam) => {
      const matchesArchive =
        archiveTab === "archived"
          ? Boolean(exam.isArchived)
          : !exam.isArchived;

      const matchesSearch =
        !q ||
        `${exam.title} ${exam.className} ${exam.section || ""} ${exam.subject}`
          .toLowerCase()
          .includes(q);

      return matchesArchive && matchesSearch;
    });
  }, [search, exams, archiveTab]);

  const handleView = async (exam) => {
    setViewingId(exam.id);
    setError("");
    try {
      const payload = {
        title: exam.title,
        subject: exam.subject,
        classIds: [Number(exam.classId)],
        mcqQuestions: (exam.mcqQuestions || []).map(q => ({
          question: q.question,
          options: q.options || ["", "", "", "", ""],
          correctAnswer: q.correctAnswer,
          points: Number(q.points) || 1,
        })),
        essayQuestions: (exam.essayQuestions || []).map(q => ({
          question: q.question,
          answerKey: q.answerKey || "",
          keyConcepts: q.keyConcepts || [],
          keywords: q.keywords || [],
          requirements: q.requirements || [],
          points: Number(q.points) || 10,
          expectedResponseFormat: "one_paragraph",
          rubric: (q.rubric || exam.rubric || []).map(r => ({
            name: r.name,
            weight: Number(r.weight) || 0,
          })),
        })),
        status: exam.status || "Draft",
      };
      const blob = await previewExamPdf(payload);
      openBlobInNewTab(blob);
    } catch (err) {
      setError(err.message || "Unable to open the printable preview.");
    } finally {
      setViewingId(null);
    }
  };

  const handleArchiveToggle = async (exam) => {
    setArchivingId(exam.id);
    setError("");

    try {
      const updated = exam.isArchived
        ? await restoreExam(exam.id)
        : await archiveExam(exam.id);

      setExams((current) =>
        current.map((item) =>
          item.id === exam.id
            ? { ...item, ...updated }
            : item
        )
      );
    } catch (err) {
      setError(
        err.message ||
          (exam.isArchived
            ? "Unable to restore the examination."
            : "Unable to archive the examination.")
      );
    } finally {
      setArchivingId(null);
    }
  };
  const handleDelete = async (exam) => {
    const confirmed = window.confirm(
      `Delete "${exam.title}"?

This permanently deletes the examination and its questions/rubric.

If student submissions exist, ESSCAN will block the deletion.

This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(exam.id);
    setError("");

    try {
      await deleteExam(exam.id);

      setExams((current) =>
        current.filter((item) => item.id !== exam.id)
      );
    } catch (err) {
      setError(err.message || "Unable to delete the examination.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownload = async (examId) => {
    setDownloadingId(examId);
    try {
      await downloadExamPdf(examId);
    } catch (err) {
      setError(err.message || "Unable to generate the exam PDF.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <PageShell>
      <PageHeader
        title="Examinations"
        description="Create, manage, and print examinations across your classes."
        action={
          <button
            onClick={() => navigate("/Professor/exams/createexam")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#291C57] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#211645]"
          >
            <i className="bx bx-plus text-lg" />
            Create exam
          </button>
        }
      />

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setArchiveTab("active")}
          className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
            archiveTab === "active"
              ? "bg-[#291C57] text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          Active {activeCount}
        </button>

        <button
          type="button"
          onClick={() => setArchiveTab("archived")}
          className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
            archiveTab === "archived"
              ? "bg-[#291C57] text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          Archived {archivedCount}
        </button>
      </div>
      <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="relative">
          <i className="bx bx-search absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exam, class, section, or subject"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-[#291C57] focus:bg-white focus:ring-4 focus:ring-[#291C57]/10"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-sm text-slate-500">
          Loading examinations...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <i className="bx bx-file-blank text-4xl text-slate-300" />
          <h2 className="mt-3 font-bold text-[#0B1739]">No examinations found</h2>
          <p className="mt-1 text-sm text-slate-500">
            Create an examination to generate its printable answer sheet.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((exam) => (
            <article
              key={exam.id}
              className="group overflow-visible rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <button
                onClick={() =>
                  navigate(`/Professor/classes/${exam.classId}/exams/${exam.id}`)
                }
                className="w-full text-left"
              >
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-4">
                  <div className="min-w-0">
                    <span className="inline-flex items-center rounded-full bg-[#F1EFF7] px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#291C57]">
                      {exam.section || "Class"}
                    </span>
                    <h2 className="mt-2 line-clamp-2 text-sm font-bold leading-5 text-[#0B1739]">
                      {exam.title}
                    </h2>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {exam.subject} · {exam.className}
                    </p>
                  </div>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-xl text-[#1A73E8]">
                    <i className="bx bxs-file" />
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-3.5 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <i className="bx bx-file" />
                    Paper-based major exam
                  </span>
                  <span>{exam.totalItems} items · {exam.totalPoints} pts</span>
                </div>
              </button>

              <div className="border-t border-slate-100">
                <div className="flex items-center justify-between gap-2 px-4 py-3">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenActionId((current) =>
                          current === exam.id ? null : exam.id
                        )
                      }
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-600 transition hover:border-slate-400 hover:bg-slate-50"
                    >
                      Actions
                      <i
                        className={`bx bx-chevron-down text-base transition-transform ${
                          openActionId === exam.id ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {openActionId === exam.id && (
                      <div className="absolute top-11 left-0 z-50 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-[0_12px_30px_rgba(15,23,42,0.16)]">
                        {!exam.isArchived && (
                          <button
                            type="button"
                            onClick={() => {
                              setOpenActionId(null);
                              navigate(`/Professor/exams/edit/${exam.id}`);
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                          >
                            <i className="bx bx-edit-alt text-base" />
                            Edit
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={archivingId === exam.id}
                          onClick={() => {
                            setOpenActionId(null);
                            handleArchiveToggle(exam);
                          }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                          <i
                            className={`bx ${
                              archivingId === exam.id
                                ? "bx-loader-alt bx-spin"
                                : exam.isArchived
                                ? "bx-reset"
                                : "bx-archive-in"
                            } text-base`}
                          />
                          {exam.isArchived ? "Restore" : "Archive"}
                        </button>

                        <div className="my-1 border-t border-slate-100" />

                        <button
                          type="button"
                          disabled={deletingId === exam.id}
                          onClick={() => {
                            setOpenActionId(null);
                            handleDelete(exam);
                          }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          <i
                            className={`bx ${
                              deletingId === exam.id
                                ? "bx-loader-alt bx-spin"
                                : "bx-trash"
                            } text-base`}
                          />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleView(exam)}
                      disabled={viewingId === exam.id}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#291C57] px-3 text-xs font-bold text-[#291C57] transition hover:bg-[#F8F6FC] disabled:opacity-60"
                    >
                      <i
                        className={`bx ${
                          viewingId === exam.id
                            ? "bx-loader-alt bx-spin"
                            : "bx-show"
                        }`}
                      />
                      {viewingId === exam.id ? "Opening..." : "View"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownload(exam.id)}
                      disabled={downloadingId === exam.id}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#291C57] px-3 text-xs font-bold text-white transition hover:bg-[#211645] disabled:cursor-wait disabled:opacity-60"
                    >
                      <i
                        className={`bx ${
                          downloadingId === exam.id
                            ? "bx-loader-alt bx-spin"
                            : "bxs-file-pdf"
                        }`}
                      />
                      {downloadingId === exam.id ? "Generating..." : "PDF"}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </PageShell>
  );
}

export default Exams;






