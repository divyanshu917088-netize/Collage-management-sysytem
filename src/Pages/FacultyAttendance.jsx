import { useState } from "react";
import { CheckCircle2, UserCheck, UserX } from "lucide-react";
import { subjectsList, calcAttendancePct } from "../Data/mockData";

export default function FacultyAttendance({ students, onSaveAttendance }) {
  const [selectedSubject, setSelectedSubject] = useState(subjectsList[0].code);
  const [lectureDate, setLectureDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [statusMap, setStatusMap] = useState(() =>
    Object.fromEntries(students.map((s) => [s.id, "Present"]))
  );
  const [savedMsg, setSavedMsg] = useState("");

  const toggleStatus = (studentId, status) => {
    setSavedMsg("");
    setStatusMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status) => {
    setSavedMsg("");
    setStatusMap(Object.fromEntries(students.map((s) => [s.id, status])));
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSaveAttendance(selectedSubject, statusMap);
    const subjName =
      subjectsList.find((s) => s.code === selectedSubject)?.name || selectedSubject;
    setSavedMsg(
      `${subjName} (${lectureDate}) ki attendance save ho gayi hai!`
    );
  };

  const presentCount = Object.values(statusMap).filter(
    (v) => v === "Present"
  ).length;

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/80 p-5 lg:flex-row lg:items-end">
        <div>
          <h2 className="text-xl font-bold text-white">
            Faculty Attendance Portal
          </h2>
          <p className="text-sm text-slate-400">
            Subject aur date chuno, phir har student ki Present/Absent mark karo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="mb-1 block text-xs text-slate-400">Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            >
              {subjectsList.map((sub) => (
                <option key={sub.code} value={sub.code}>
                  {sub.code} — {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">Date</label>
            <input
              type="date"
              value={lectureDate}
              onChange={(e) => setLectureDate(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Quick Actions & Summary */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 font-medium text-emerald-300">
            Present: {presentCount}
          </span>
          <span className="rounded-full bg-rose-500/15 px-3 py-1 font-medium text-rose-300">
            Absent: {students.length - presentCount}
          </span>
          <button
            type="button"
            onClick={() => markAll("Present")}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-medium text-slate-200 hover:bg-slate-800"
          >
            Mark All Present
          </button>
          <button
            type="button"
            onClick={() => markAll("Absent")}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-medium text-slate-200 hover:bg-slate-800"
          >
            Mark All Absent
          </button>
        </div>

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          Save Attendance
        </button>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Students Attendance Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/70">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Roll ID</th>
              <th className="px-4 py-3">Student Name</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">Subject Record</th>
              <th className="px-4 py-3">Overall %</th>
              <th className="px-4 py-3 text-right">Mark Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {students.map((st) => {
              const currentStatus = statusMap[st.id] || "Present";
              const subRec = st.attendanceBySubject[selectedSubject] || {
                present: 0,
                total: 0,
              };
              const overallPct = calcAttendancePct(st);

              return (
                <tr key={st.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono text-xs text-blue-400">
                    {st.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-white">{st.name}</td>
                  <td className="px-4 py-3 text-slate-300">{st.branch}</td>
                  <td className="px-4 py-3 text-slate-300">
                    {subRec.present} / {subRec.total}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        overallPct < 75
                          ? "bg-rose-500/15 text-rose-300"
                          : "bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      {overallPct}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => toggleStatus(st.id, "Present")}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          currentStatus === "Present"
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        }`}
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        Present
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(st.id, "Absent")}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          currentStatus === "Absent"
                            ? "bg-rose-600 text-white"
                            : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        }`}
                      >
                        <UserX className="h-3.5 w-3.5" />
                        Absent
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </form>
  );
}