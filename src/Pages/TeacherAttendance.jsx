import { useState } from "react";
import { CheckCircle2, UserCheck, UserX } from "lucide-react";
import { calcAttendancePct } from "../Data/mockData";

export default function TeacherAttendance({
  students,
  subjects,
  onSaveAttendance,
}) {
  const [selectedSubject, setSelectedSubject] = useState(
    subjects[0]?.code || "CS701"
  );
  const [statusMap, setStatusMap] = useState({});
  const [savedBanner, setSavedBanner] = useState("");

  // Sirf wahi students jo selectedSubject liye hue hain (ya sab agar kisi ne assign nahi kiya)
  const eligibleStudents = students.filter(
    (s) =>
      !s.assignedSubjects ||
      s.assignedSubjects.length === 0 ||
      s.assignedSubjects.includes(selectedSubject)
  );

  const toggleStatus = (studentId, status) => {
    setSavedBanner("");
    setStatusMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalMap = {};
    eligibleStudents.forEach((st) => {
      finalMap[st.id] = statusMap[st.id] || "Present";
    });
    onSaveAttendance(selectedSubject, finalMap);
    setSavedBanner(`Attendance saved for ${selectedSubject}!`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/80 p-5 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold text-white">Teacher Attendance</h2>
          <p className="text-sm text-slate-400">
            Apna subject chuno aur enrolled students ki attendance mark karo.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          >
            {subjects.map((sub) => (
              <option key={sub.code} value={sub.code}>
                {sub.code} — {sub.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Submit Attendance
          </button>
        </div>
      </div>

      {savedBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          <span>{savedBanner}</span>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/70">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Roll ID</th>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">Overall %</th>
              <th className="px-4 py-3 text-right">Mark</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {eligibleStudents.map((st) => {
              const current = statusMap[st.id] || "Present";
              return (
                <tr key={st.id}>
                  <td className="px-4 py-3 font-mono text-xs text-blue-400">
                    {st.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-white">{st.name}</td>
                  <td className="px-4 py-3 text-slate-300">{st.branch}</td>
                  <td className="px-4 py-3 text-slate-300">
                    {calcAttendancePct(st)}%
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => toggleStatus(st.id, "Present")}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          current === "Present"
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        Present
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(st.id, "Absent")}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          current === "Absent"
                            ? "bg-rose-600 text-white"
                            : "bg-slate-800 text-slate-300"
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