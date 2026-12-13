import { useState, useMemo } from "react";
import {
  CheckCircle2,
  Filter,
  ClipboardCheck,
  FilePlus2,
  Pencil,
  Trash2,
} from "lucide-react";
import { MAIN_DEPARTMENTS, getSubDepartments } from "../Data/mockData";

export default function TeacherAttendance({
  students,
  subjects,
  onSaveAttendance,
}) {
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedSubDept, setSelectedSubDept] = useState("All");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [statusMap, setStatusMap] = useState({});
  const [savedMsg, setSavedMsg] = useState("");

  // Assignments state (keyed by `${dept}__${subDept}__${subjectCode}`)
  const [assignmentsByKey, setAssignmentsByKey] = useState({});
  const [assignTitle, setAssignTitle] = useState("");
  const [assignDueDate, setAssignDueDate] = useState("");
  const [assignDesc, setAssignDesc] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [studentAssignStatus, setStudentAssignStatus] = useState({});

  const hasSelectedDept = Boolean(selectedDept);

  const subDeptOptions = useMemo(() => {
    if (!selectedDept) return [];
    return getSubDepartments(selectedDept);
  }, [selectedDept]);

  const deptSubjects = useMemo(() => {
    if (!selectedDept) return [];
    return subjects.filter(
      (sub) =>
        sub.department === selectedDept &&
        (selectedSubDept === "All" || sub.subDepartment === selectedSubDept)
    );
  }, [subjects, selectedDept, selectedSubDept]);

  const filteredStudents = useMemo(() => {
    if (!hasSelectedDept) return [];
    return students.filter((st) => {
      const deptMatch = (st.department || st.branch) === selectedDept;
      const subMatch =
        selectedSubDept === "All" ||
        (st.subDepartment || st.branch) === selectedSubDept;
      return deptMatch && subMatch;
    });
  }, [students, selectedDept, selectedSubDept, hasSelectedDept]);

  const activeSubject = deptSubjects.some((s) => s.code === selectedSubject)
    ? selectedSubject
    : deptSubjects[0]?.code || "";

  const currentScopeKey = `${selectedDept}__${selectedSubDept}__${activeSubject}`;
  const currentAssignments = assignmentsByKey[currentScopeKey] || [];

  const handleDeptChange = (newDept) => {
    setSelectedDept(newDept);
    setSelectedSubDept("All");
    setSavedMsg("");
    setEditingId(null);
    if (newDept) {
      const subs = subjects.filter((s) => s.department === newDept);
      setSelectedSubject(subs[0]?.code || "");
    } else {
      setSelectedSubject("");
    }
  };

  const handleSubmitAttendance = (e) => {
    e.preventDefault();
    if (!hasSelectedDept || !activeSubject || filteredStudents.length === 0)
      return;

    const finalMap = {};
    filteredStudents.forEach((st) => {
      finalMap[st.id] = statusMap[st.id] || "Present";
    });
    onSaveAttendance(activeSubject, finalMap);
    setSavedMsg(
      `Attendance updated for ${activeSubject} (${selectedDept} — ${filteredStudents.length} students).`
    );
  };

  const handleSaveAssignment = (e) => {
    e.preventDefault();
    if (!hasSelectedDept || !activeSubject || !assignTitle.trim()) return;

    const payload = {
      id: editingId || `ASG-${Date.now()}`,
      title: assignTitle.trim(),
      dueDate: assignDueDate || "Upcoming",
      description: assignDesc.trim(),
      subjectCode: activeSubject,
    };

    setAssignmentsByKey((prev) => {
      const list = prev[currentScopeKey] || [];
      const nextList = editingId
        ? list.map((item) => (item.id === editingId ? payload : item))
        : [payload, ...list];
      return { ...prev, [currentScopeKey]: nextList };
    });

    setSavedMsg(
      editingId
        ? `Assignment "${payload.title}" updated for ${activeSubject}.`
        : `Assignment "${payload.title}" added for ${activeSubject}.`
    );
    setAssignTitle("");
    setAssignDueDate("");
    setAssignDesc("");
    setEditingId(null);
  };

  const handleStartEditAssignment = (item) => {
    setEditingId(item.id);
    setAssignTitle(item.title);
    setAssignDueDate(item.dueDate === "Upcoming" ? "" : item.dueDate);
    setAssignDesc(item.description || "");
  };

  const handleDeleteAssignment = (id) => {
    setAssignmentsByKey((prev) => ({
      ...prev,
      [currentScopeKey]: (prev[currentScopeKey] || []).filter(
        (item) => item.id !== id
      ),
    }));
    if (editingId === id) {
      setEditingId(null);
      setAssignTitle("");
      setAssignDueDate("");
      setAssignDesc("");
    }
  };

  const handleStudentAssignChange = (studentId, val) => {
    const key = `${currentScopeKey}__${studentId}`;
    setStudentAssignStatus((prev) => ({ ...prev, [key]: val }));
    setSavedMsg(`Assignment status (${val}) updated for student ${studentId}.`);
  };

  return (
    <div className="space-y-6">
      {/* Header & Department/Branch/Subject Selection */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-xl font-bold text-white">
            Teacher Portal — Attendance & Assignments
          </h2>
          <p className="text-sm text-slate-400">
            Department select karke students ki attendance aur assignments update karein.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={selectedDept}
            onChange={(e) => handleDeptChange(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          >
            <option value="">-- Select Department --</option>
            {MAIN_DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            value={selectedSubDept}
            disabled={!hasSelectedDept}
            onChange={(e) => {
              setSelectedSubDept(e.target.value);
              setSavedMsg("");
            }}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="All">All Branches</option>
            {subDeptOptions.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>

          <select
            value={activeSubject}
            disabled={!hasSelectedDept}
            onChange={(e) => {
              setSelectedSubject(e.target.value);
              setSavedMsg("");
            }}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deptSubjects.length === 0 ? (
              <option value="">No Subjects</option>
            ) : (
              deptSubjects.map((sub) => (
                <option key={sub.code} value={sub.code}>
                  {sub.code} — {sub.name}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {!hasSelectedDept ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-900/50 px-4 py-12 text-center">
          <Filter className="mb-2.5 h-7 w-7 text-blue-400" />
          <p className="text-sm font-medium text-slate-200">
            Koi Department Selected Nahi Hai
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-400">
            Attendance aur assignments update karne ke liye upar se Department select karein.
          </p>
        </div>
      ) : (
        <>
          {savedMsg && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{savedMsg}</span>
            </div>
          )}

          {/* Section 1: Attendance & Student Assignment Status */}
          <form
            onSubmit={handleSubmitAttendance}
            className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/70"
          >
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-3">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-blue-400" />
                <h3 className="text-sm font-semibold text-white sm:text-base">
                  Student Attendance & Assignment Status ({activeSubject})
                </h3>
              </div>
              <span className="text-xs text-slate-400">
                {filteredStudents.length} Students
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 bg-slate-900/60 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Roll ID</th>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Branch</th>
                    <th className="px-4 py-3">Attendance ({activeSubject})</th>
                    <th className="px-4 py-3">Assignment Status</th>
                    <th className="px-4 py-3 text-right">Mark Attendance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredStudents.map((st) => {
                    const rec = st.attendanceBySubject?.[activeSubject] || {
                      present: 0,
                      total: 0,
                    };
                    const currentAtt = statusMap[st.id] || "Present";
                    const assignKey = `${currentScopeKey}__${st.id}`;
                    const currentAssign =
                      studentAssignStatus[assignKey] || "Pending";

                    return (
                      <tr key={st.id} className="hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-mono text-xs text-blue-400">
                          {st.id}
                        </td>
                        <td className="px-4 py-3 font-medium text-white">
                          {st.name}
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          {st.subDepartment || st.department}
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          {rec.present} / {rec.total}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={currentAssign}
                            onChange={(e) =>
                              handleStudentAssignChange(st.id, e.target.value)
                            }
                            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white focus:border-blue-500 focus:outline-none"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Submitted">Submitted</option>
                            <option value="Verified">Verified</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5">
                            {["Present", "Absent"].map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setStatusMap((prev) => ({
                                    ...prev,
                                    [st.id]: opt,
                                  }))
                                }
                                className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                                  currentAtt === opt
                                    ? opt === "Present"
                                      ? "bg-emerald-600 text-white"
                                      : "bg-rose-600 text-white"
                                    : "text-slate-400 hover:text-white"
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end border-t border-slate-800 bg-slate-900/90 px-4 py-3">
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500"
              >
                Update Attendance
              </button>
            </div>
          </form>

          {/* Section 2: Add / Update Class Assignments */}
          <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <FilePlus2 className="h-4 w-4 text-emerald-400" />
              <h3 className="text-base font-semibold text-white">
                {editingId ? "Update Assignment" : "Add / Update Assignment"}{" "}
                ({activeSubject})
              </h3>
            </div>

            <form
              onSubmit={handleSaveAssignment}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              <input
                type="text"
                required
                value={assignTitle}
                onChange={(e) => setAssignTitle(e.target.value)}
                placeholder="Assignment Title *"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
              <input
                type="date"
                value={assignDueDate}
                onChange={(e) => setAssignDueDate(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
              <input
                type="text"
                value={assignDesc}
                onChange={(e) => setAssignDesc(e.target.value)}
                placeholder="Topic / Instructions"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
                >
                  {editingId ? "Update" : "Add Assignment"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setAssignTitle("");
                      setAssignDueDate("");
                      setAssignDesc("");
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            {currentAssignments.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {currentAssignments.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="text-xs text-blue-400">
                        Due: {item.dueDate} • {item.subjectCode}
                      </p>
                      {item.description && (
                        <p className="mt-1 text-xs text-slate-400">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStartEditAssignment(item)}
                        className="rounded-lg bg-blue-500/15 p-1.5 text-blue-300 hover:bg-blue-500/25"
                        aria-label="Edit Assignment"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAssignment(item.id)}
                        className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300 hover:bg-rose-500/25"
                        aria-label="Delete Assignment"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}