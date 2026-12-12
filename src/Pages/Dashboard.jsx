import StatCard from "../Components/StatCard";
import { dashboardStats, calcAttendancePct } from "../Data/mockData";

export default function Dashboard({ students }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Overview</h2>
        <p className="text-sm text-slate-400">
          Quick summary of academic records and daily status.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((item) => (
          <StatCard
            key={item.id}
            label={item.label}
            value={item.value}
            note={item.note}
          />
        ))}
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="mb-3 text-base font-semibold text-white">
          Recent Student Snapshot
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
              <tr>
                <th className="py-2.5 pr-4">ID</th>
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Branch</th>
                <th className="py-2.5 pr-4">Attendance</th>
                <th className="py-2.5">Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {students.map((st) => (
                <tr key={st.id}>
                  <td className="py-3 pr-4 font-mono text-xs text-blue-400">
                    {st.id}
                  </td>
                  <td className="py-3 pr-4 font-medium text-white">{st.name}</td>
                  <td className="py-3 pr-4 text-slate-300">{st.branch}</td>
                  <td className="py-3 pr-4 text-slate-300">
                    {calcAttendancePct(st)}%
                  </td>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        st.feeStatus === "Paid"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {st.feeStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}