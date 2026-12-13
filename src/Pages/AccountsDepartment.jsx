import { useState, useMemo } from "react";
import { Search, RotateCcw, Filter, Receipt } from "lucide-react";
import { MAIN_DEPARTMENTS, getSubDepartments } from "../Data/mockData";

export default function AccountsDepartment({
  students,
  onUpdateFeeStatus,
  onOpenReceipt,
}) {
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterSubDept, setFilterSubDept] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  const hasActiveFilter = Boolean(filterDept) || Boolean(search.trim());

  const handleDeptChange = (newDept) => {
    setFilterDept(newDept);
    setFilterSubDept("All");
  };

  const handleReset = () => {
    setSearch("");
    setFilterDept("");
    setFilterSubDept("All");
    setFilterStatus("All");
  };

  const subDeptOptions = useMemo(() => {
    if (!filterDept) return [];
    return Array.from(new Set(getSubDepartments(filterDept)));
  }, [filterDept]);

  const filtered = useMemo(() => {
    if (!hasActiveFilter) return [];

    const q = search.trim().toLowerCase();
    return (students || []).filter((s) => {
      const stuDept = s.department || s.branch || "";
      const stuSub = s.subDepartment || s.branch || "";

      const matchName =
        !q ||
        (s.name || "").toLowerCase().includes(q) ||
        (s.id || "").toLowerCase().includes(q);
      const matchDept = !filterDept || stuDept === filterDept;
      const matchSubDept =
        filterSubDept === "All" || stuSub === filterSubDept;
      const matchStatus =
        filterStatus === "All" || s.feeStatus === filterStatus;

      return matchName && matchDept && matchSubDept && matchStatus;
    });
  }, [students, search, filterDept, filterSubDept, filterStatus, hasActiveFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Accounts Department</h2>
          <p className="text-sm text-slate-400">
            {hasActiveFilter ? (
              <>
                Showing{" "}
                <span className="font-semibold text-blue-400">
                  {filtered.length}
                </span>{" "}
                students {filterDept ? `in ${filterDept}` : ""}
              </>
            ) : (
              "Fee records dekhne aur receipt generate karne ke liye Department select karein ya Student ID/Name search karein."
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or ID..."
              className="rounded-lg border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <select
            value={filterDept}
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
            value={filterSubDept}
            disabled={!filterDept}
            onChange={(e) => setFilterSubDept(e.target.value)}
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
            value={filterStatus}
            disabled={!hasActiveFilter}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="All">All Status</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Partial">Partial</option>
          </select>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {!hasActiveFilter ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-900/50 px-4 py-12 text-center">
          <Filter className="mb-2.5 h-7 w-7 text-blue-400" />
          <p className="text-sm font-medium text-slate-200">
            Koi Department Selected Nahi Hai
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-400">
            Students ka fee status dekhne aur receipt generate karne ke liye upar se Department select karein ya Roll ID / Name search karein.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/70">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Roll ID</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Department & Branch</th>
                <th className="px-4 py-3">Fee Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Submit Fee & Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-4 py-6 text-center text-slate-400"
                  >
                    Is filter combination mein koi student nahi mila. Reset dabakar check karein.
                  </td>
                </tr>
              ) : (
                filtered.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono text-xs text-blue-400">
                      {st.id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-white">{st.name}</p>
                      <p className="text-xs text-slate-400">
                        Father: {st.fatherName || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {st.department || "General"} •{" "}
                      <span className="text-blue-400">
                        {st.subDepartment || st.branch || "General"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      ₹{st.feeAmount || 55000}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          st.feeStatus === "Paid"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : st.feeStatus === "Partial"
                            ? "bg-blue-500/15 text-blue-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {st.feeStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <select
                          value={st.feeStatus}
                          onChange={(e) =>
                            onUpdateFeeStatus(st.id, e.target.value)
                          }
                          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-blue-500 focus:outline-none"
                        >
                          <option value="Paid">Paid</option>
                          <option value="Pending">Pending</option>
                          <option value="Partial">Partial</option>
                        </select>

                        <button
                          type="button"
                          onClick={() =>
                            onOpenReceipt &&
                            onOpenReceipt(st, st.feePayments?.[0] || null)
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-600/20 px-2.5 py-1.5 text-xs font-medium text-blue-300 hover:bg-blue-600/30"
                        >
                          <Receipt className="h-3.5 w-3.5" />
                          Receipt
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}