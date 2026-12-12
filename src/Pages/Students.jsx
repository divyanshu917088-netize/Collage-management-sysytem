import { useState } from "react";
import { Search } from "lucide-react";
import { calcAttendancePct } from "../Data/mockData";

export default function Students({ students }) {
  const [query, setQuery] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");

  const filteredStudents = students.filter((st) => {
    const matchesQuery =
      st.name.toLowerCase().includes(query.toLowerCase()) ||
      st.id.toLowerCase().includes(query.toLowerCase());
    const matchesBranch = branchFilter === "All" || st.branch === branchFilter;
    return matchesQuery && matchesBranch;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Students Directory</h2>
          <p className="text-sm text-slate-400">
            Faculty ke attendance save karte hi percentage yahan automatically update hota hai.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or ID..."
              className="rounded-lg border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          >
            <option value="All">All Branches</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="IT">IT</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/70">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Roll ID</th>
              <th className="px-4 py-3">Student Name</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">Semester</th>
              <th className="px-4 py-3">Attendance</th>
              <th className="px-4 py-3">Fee Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {filteredStudents.map((st) => {
              const pct = calcAttendancePct(st);
              return (
                <tr key={st.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono text-xs text-blue-400">
                    {st.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-white">{st.name}</td>
                  <td className="px-4 py-3 text-slate-300">{st.branch}</td>
                  <td className="px-4 py-3 text-slate-300">{st.sem}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        pct < 75
                          ? "bg-rose-500/15 text-rose-300"
                          : "bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      {pct}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{st.feeStatus}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}