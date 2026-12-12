import { useState } from "react";
import { calcAttendancePct } from "../Data/mockData";

export default function StudentPortal({ students, subjects }) {
  const [selectedStudentId, setSelectedStudentId] = useState(
    students[0]?.id || ""
  );

  const student =
    students.find((s) => s.id === selectedStudentId) || students[0];

  if (!student) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 text-sm text-slate-400">
        Koi student record available nahi hai.
      </div>
    );
  }

  const overallPct = calcAttendancePct(student);
  const isLowAttendance = overallPct < 75;
  const assignedCodes = student.assignedSubjects || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Student Portal</h2>
          <p className="text-sm text-slate-400">
            Apne subjects, attendance percentage aur fee status check karein.
          </p>
        </div>

        <div>
          <label className="mr-2 text-xs text-slate-400">Viewing Record:</label>
          <select
            value={student.id}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} — {s.name} ({s.branch})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs uppercase text-slate-400">Student Info</p>
          <p className="mt-1.5 text-lg font-bold text-white">{student.name}</p>
          <p className="mt-0.5 text-xs text-slate-400">
            {student.id} • {student.branch} • {student.sem} Sem
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs uppercase text-slate-400">Overall Attendance</p>
          <p
            className={`mt-1.5 text-2xl font-bold ${
              isLowAttendance ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            {overallPct}%
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            {isLowAttendance
              ? "Warning: 75% se kam attendance hai"
              : "Minimum 75% criteria complete"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs uppercase text-slate-400">Fee Status</p>
          <p className="mt-1.5 text-lg font-bold text-white">
            {student.feeStatus}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            Total Fee: ₹{student.feeAmount || 45000}
          </p>
        </div>
      </div>

      {/* Assigned Subjects & Subject-Wise Attendance */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="mb-3 text-base font-semibold text-white">
          Assigned Subjects & Attendance
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
              <tr>
                <th className="py-2.5 pr-4">Code</th>
                <th className="py-2.5 pr-4">Subject Name</th>
                <th className="py-2.5 pr-4">Classes Attended</th>
                <th className="py-2.5">Subject %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {assignedCodes.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-4 text-center text-slate-400">
                    Abhi koi subject assign nahi hua hai.
                  </td>
                </tr>
              ) : (
                assignedCodes.map((code) => {
                  const subObj = subjects.find((s) => s.code === code);
                  const rec = student.attendanceBySubject?.[code] || {
                    present: 0,
                    total: 0,
                  };
                  const subPct =
                    rec.total === 0
                      ? 0
                      : Number(((rec.present / rec.total) * 100).toFixed(1));

                  return (
                    <tr key={code}>
                      <td className="py-3 pr-4 font-mono text-xs text-blue-400">
                        {code}
                      </td>
                      <td className="py-3 pr-4 font-medium text-white">
                        {subObj ? subObj.name : code}
                      </td>
                      <td className="py-3 pr-4 text-slate-300">
                        {rec.present} / {rec.total}
                      </td>
                      <td className="py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            subPct < 75
                              ? "bg-rose-500/15 text-rose-300"
                              : "bg-emerald-500/15 text-emerald-300"
                          }`}
                        >
                          {subPct}%
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}