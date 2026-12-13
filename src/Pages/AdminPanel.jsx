import { useState } from "react";
import {
  Trash2,
  UserPlus,
  PlusCircle,
  Filter,
  Search,
  RotateCcw,
} from "lucide-react";
import { MAIN_DEPARTMENTS, getSubDepartments } from "../Data/mockData";

export default function AdminPanel({
  hods,
  onAddHod,
  onRemoveHod,
  students,
  subjects,
  onAdminAddAttendance,
  onAdminRemoveAttendance,
  onUpdateFeeStatus,
}) {
  const defaultDept = MAIN_DEPARTMENTS[0] || "Engineering";
  const [hodName, setHodName] = useState("");
  const [hodEmail, setHodEmail] = useState("");
  const [hodDept, setHodDept] = useState(defaultDept);
  const [hodSubDept, setHodSubDept] = useState(
    getSubDepartments(defaultDept)[0] || ""
  );

  // 1. Filter states for Attendance section (initially empty)
  const [filterDept, setFilterDept] = useState("");
  const [filterSubDept, setFilterSubDept] = useState("All");

  const hasSelectedDept = Boolean(filterDept);

  const filteredStudents = hasSelectedDept
    ? students.filter((st) => {
        const deptMatch = (st.department || st.branch) === filterDept;
        const subMatch =
          filterSubDept === "All" ||
          (st.subDepartment || st.branch) === filterSubDept;
        return deptMatch && subMatch;
      })
    : [];

  // 2. Filter states for Admin Accounts / Fee section (initially empty)
  const [feeFilterDept, setFeeFilterDept] = useState("");
  const [feeFilterSubDept, setFeeFilterSubDept] = useState("All");
  const [feeStatusFilter, setFeeStatusFilter] = useState("All");
  const [feeSearch, setFeeSearch] = useState("");

  const hasFeeSearchCriteria =
    Boolean(feeFilterDept) || Boolean(feeSearch.trim());

  const filteredFeeStudents = hasFeeSearchCriteria
    ? students.filter((st) => {
        const stuDept = st.department || st.branch || "";
        const stuSub = st.subDepartment || st.branch || "";
        const q = feeSearch.trim().toLowerCase();

        const deptMatch = !feeFilterDept || stuDept === feeFilterDept;
        const subMatch =
          feeFilterSubDept === "All" || stuSub === feeFilterSubDept;
        const statusMatch =
          feeStatusFilter === "All" || st.feeStatus === feeStatusFilter;
        const searchMatch =
          !q ||
          (st.name || "").toLowerCase().includes(q) ||
          (st.id || "").toLowerCase().includes(q);

        return deptMatch && subMatch && statusMatch && searchMatch;
      })
    : [];

  const [attStudentId, setAttStudentId] = useState("");
  const [attSubjectCode, setAttSubjectCode] = useState("");
  const [attStatus, setAttStatus] = useState("Present");

  const handleDeptChange = (newDept) => {
    setHodDept(newDept);
    const subs = getSubDepartments(newDept);
    setHodSubDept(subs[0] || "");
  };

  const handleFilterDeptChange = (newDept) => {
    setFilterDept(newDept);
    setFilterSubDept("All");

    if (!newDept) {
      setAttStudentId("");
      setAttSubjectCode("");
      return;
    }

    const nextList = students.filter(
      (st) => (st.department || st.branch) === newDept
    );
    setAttStudentId(nextList[0]?.id || "");

    const deptSubs = subjects.filter((sub) => sub.department === newDept);
    setAttSubjectCode(deptSubs[0]?.code || subjects[0]?.code || "");
  };

  const handleFilterSubDeptChange = (newSub) => {
    setFilterSubDept(newSub);

    const nextList = students.filter((st) => {
      const dOk = (st.department || st.branch) === filterDept;
      const sOk =
        newSub === "All" || (st.subDepartment || st.branch) === newSub;
      return dOk && sOk;
    });
    setAttStudentId(nextList[0]?.id || "");

    const subSpecific = subjects.filter(
      (sub) =>
        sub.department === filterDept &&
        (newSub === "All" || sub.subDepartment === newSub)
    );
    if (subSpecific.length > 0) {
      setAttSubjectCode(subSpecific[0].code);
    }
  };

  const handleResetFeeFilters = () => {
    setFeeFilterDept("");
    setFeeFilterSubDept("All");
    setFeeStatusFilter("All");
    setFeeSearch("");
  };

  const handleCreateHod = (e) => {
    e.preventDefault();
    if (!hodName.trim() || !hodEmail.trim()) return;
    onAddHod({
      id: `HOD${Math.floor(200 + Math.random() * 700)}`,
      name: hodName.trim(),
      email: hodEmail.trim(),
      department: hodDept,
      subDepartment: hodSubDept,
    });
    setHodName("");
    setHodEmail("");
  };

  const handleAddAtt = (e) => {
    e.preventDefault();
    if (!hasSelectedDept) return;
    const targetId =
      filteredStudents.find((s) => s.id === attStudentId)?.id ||
      filteredStudents[0]?.id;
    const targetSub =
      attSubjectCode || availableSubjects[0]?.code || subjects[0]?.code;
    if (!targetId || !targetSub) return;
    onAdminAddAttendance(targetId, targetSub, attStatus);
  };

  const hodSubDeptOptions = getSubDepartments(hodDept);
  const filterSubDeptOptions = hasSelectedDept
    ? getSubDepartments(filterDept)
    : [];
  const feeFilterSubDeptOptions = feeFilterDept
    ? getSubDepartments(feeFilterDept)
    : [];

  const availableSubjects = hasSelectedDept
    ? subjects.filter(
        (sub) =>
          sub.department === filterDept &&
          (filterSubDept === "All" || sub.subDepartment === filterSubDept)
      )
    : [];

  const activeAttStudentId = filteredStudents.some((s) => s.id === attStudentId)
    ? attStudentId
    : filteredStudents[0]?.id || "";

  const activeAttSubjectCode = availableSubjects.some(
    (s) => s.code === attSubjectCode
  )
    ? attSubjectCode
    : availableSubjects[0]?.code || "";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Admin Panel</h2>
        <p className="text-sm text-slate-400">
          HOD add/remove karein aur department select karke attendance & fee records manage karein.
        </p>
      </div>

      {/* Section 1: Add & Remove HOD */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
        <h3 className="text-base font-semibold text-white">
          Manage HODs (Add / Remove)
        </h3>

        <form
          onSubmit={handleCreateHod}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            required
            value={hodName}
            onChange={(e) => setHodName(e.target.value)}
            placeholder="HOD Name"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <input
            type="email"
            required
            value={hodEmail}
            onChange={(e) => setHodEmail(e.target.value)}
            placeholder="hod.dept@college.edu"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <select
            value={hodDept}
            onChange={(e) => handleDeptChange(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          >
            {MAIN_DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          <select
            value={hodSubDept}
            onChange={(e) => setHodSubDept(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          >
            {hodSubDeptOptions.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          >
            <UserPlus className="h-4 w-4" />
            Add HOD
          </button>
        </form>

        {/* Mobile Cards View */}
        <div className="space-y-3 md:hidden">
          {hods.map((h) => (
            <div
              key={h.id}
              className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-3.5"
            >
              <div className="min-w-0 pr-2">
                <p className="truncate text-sm font-semibold text-white">
                  {h.name}
                </p>
                <p className="text-xs text-blue-400">
                  {h.department} • {h.subDepartment}
                </p>
                <p className="truncate text-xs text-slate-400">{h.email}</p>
              </div>
              <button
                type="button"
                onClick={() => onRemoveHod(h.id)}
                className="shrink-0 rounded-lg bg-rose-500/15 p-2 text-rose-300 hover:bg-rose-500/25"
                aria-label="Remove HOD"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
              <tr>
                <th className="py-2.5 pr-4">HOD ID</th>
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Department</th>
                <th className="py-2.5 pr-4">Sub-Department</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {hods.map((h) => (
                <tr key={h.id}>
                  <td className="py-3 pr-4 font-mono text-xs text-blue-400">
                    {h.id}
                  </td>
                  <td className="py-3 pr-4 font-medium text-white">{h.name}</td>
                  <td className="py-3 pr-4 text-slate-300">{h.department}</td>
                  <td className="py-3 pr-4 text-slate-300">
                    {h.subDepartment || "General"}
                  </td>
                  <td className="py-3 pr-4 text-slate-300">{h.email}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onRemoveHod(h.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/25"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 2: Department-Wise Attendance Records */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div>
            <h3 className="text-base font-semibold text-white">
              Student Attendance Records{" "}
              {hasSelectedDept
                ? `(${filteredStudents.length} Students — ${filterDept})`
                : ""}
            </h3>
            <p className="text-xs text-slate-400">
              Department select karne par hi us department ke students aur attendance records show honge.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={filterDept}
              onChange={(e) => handleFilterDeptChange(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-white focus:border-blue-500 focus:outline-none sm:text-sm"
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
              disabled={!hasSelectedDept}
              onChange={(e) => handleFilterSubDeptChange(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-white focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <option value="All">All Branches</option>
              {filterSubDeptOptions.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!hasSelectedDept ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/60 px-4 py-10 text-center">
            <Filter className="mb-2 h-6 w-6 text-blue-400" />
            <p className="text-sm font-medium text-slate-200">
              Koi Department Selected Nahi Hai
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Student attendance records dekhne ya update karne ke liye upar se Department select karein.
            </p>
          </div>
        ) : (
          <>
            <form
              onSubmit={handleAddAtt}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              <select
                value={activeAttStudentId}
                onChange={(e) => setAttStudentId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                {filteredStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} — {s.name} ({s.subDepartment || s.department})
                  </option>
                ))}
              </select>

              <select
                value={activeAttSubjectCode}
                onChange={(e) => setAttSubjectCode(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                {(availableSubjects.length > 0 ? availableSubjects : subjects).map(
                  (sub) => (
                    <option key={sub.code} value={sub.code}>
                      {sub.code} — {sub.name}
                    </option>
                  )
                )}
              </select>

              <select
                value={attStatus}
                onChange={(e) => setAttStatus(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="Present">+1 Present (Total +1)</option>
                <option value="Absent">+1 Absent (Total +1)</option>
              </select>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                <PlusCircle className="h-4 w-4" />
                Add Attendance
              </button>
            </form>

            {/* Mobile Cards View */}
            <div className="space-y-2.5 md:hidden">
              {filteredStudents.map((st) =>
                Object.entries(st.attendanceBySubject || {}).map(
                  ([code, rec]) => (
                    <div
                      key={`${st.id}-${code}`}
                      className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">
                          {st.name}{" "}
                          <span className="text-xs text-slate-400">
                            ({st.subDepartment || st.department})
                          </span>
                        </p>
                        <p className="text-xs text-slate-300">
                          <span className="font-mono text-blue-400">
                            {code}
                          </span>
                          : {rec.present} / {rec.total} classes
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAdminRemoveAttendance(st.id, code)}
                        className="rounded-lg bg-rose-500/15 p-2 text-rose-300 hover:bg-rose-500/25"
                        aria-label="Remove Record"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )
                )
              )}
            </div>

            {/* Desktop Table View */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="py-2.5 pr-4">Student</th>
                    <th className="py-2.5 pr-4">Department & Branch</th>
                    <th className="py-2.5 pr-4">Subject Attendance</th>
                    <th className="py-2.5 text-right">Remove Subject Record</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredStudents.map((st) =>
                    Object.entries(st.attendanceBySubject || {}).map(
                      ([code, rec]) => (
                        <tr key={`${st.id}-${code}`}>
                          <td className="py-2.5 pr-4 font-medium text-white">
                            {st.id} — {st.name}
                          </td>
                          <td className="py-2.5 pr-4 text-slate-300">
                            {st.department} •{" "}
                            <span className="text-blue-400">
                              {st.subDepartment || "General"}
                            </span>
                          </td>
                          <td className="py-2.5 pr-4 text-slate-300">
                            <span className="font-mono text-xs text-blue-400">
                              {code}
                            </span>{" "}
                            — {rec.present} / {rec.total} classes
                          </td>
                          <td className="py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                onAdminRemoveAttendance(st.id, code)
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/25"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove Record
                            </button>
                          </td>
                        </tr>
                      )
                    )
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Section 3: Department-Wise Student Accounts / Fee Records */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
          <div>
            <h3 className="text-base font-semibold text-white">
              Student Accounts & Fee Status{" "}
              {hasFeeSearchCriteria
                ? `(${filteredFeeStudents.length} Students${
                    feeFilterDept ? ` — ${feeFilterDept}` : ""
                  })`
                : ""}
            </h3>
            <p className="text-xs text-slate-400">
              Department select karne ya Student ID/Name search karne par hi fee records show honge.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={feeSearch}
                onChange={(e) => setFeeSearch(e.target.value)}
                placeholder="Search ID or Name..."
                className="rounded-lg border border-slate-700 bg-slate-950 py-2 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none sm:text-sm"
              />
            </div>

            <select
              value={feeFilterDept}
              onChange={(e) => {
                setFeeFilterDept(e.target.value);
                setFeeFilterSubDept("All");
              }}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-white focus:border-blue-500 focus:outline-none sm:text-sm"
            >
              <option value="">-- Select Department --</option>
              {MAIN_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              value={feeFilterSubDept}
              disabled={!feeFilterDept}
              onChange={(e) => setFeeFilterSubDept(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-white focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <option value="All">All Branches</option>
              {feeFilterSubDeptOptions.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>

            <select
              value={feeStatusFilter}
              disabled={!hasFeeSearchCriteria}
              onChange={(e) => setFeeStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-white focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <option value="All">All Status</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Partial">Partial</option>
            </select>

            {hasFeeSearchCriteria && (
              <button
                type="button"
                onClick={handleResetFeeFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {!hasFeeSearchCriteria ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/60 px-4 py-10 text-center">
            <Filter className="mb-2 h-6 w-6 text-blue-400" />
            <p className="text-sm font-medium text-slate-200">
              Koi Department Selected Nahi Hai
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Student account fee status dekhne ya update karne ke liye upar se Department select karein ya Student ID/Name search karein.
            </p>
          </div>
        ) : filteredFeeStudents.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-8 text-center text-xs text-slate-400">
            Selected department/filter mein koi student nahi mila.
          </div>
        ) : (
          <>
            {/* Mobile Cards View */}
            <div className="space-y-2.5 md:hidden">
              {filteredFeeStudents.map((st) => (
                <div
                  key={st.id}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-white">
                      {st.name}{" "}
                      <span className="font-mono text-xs text-blue-400">
                        ({st.id})
                      </span>
                    </p>
                    <p className="text-xs text-slate-400">
                      {st.subDepartment || st.department} • ₹
                      {st.feeAmount || 45000}
                    </p>
                  </div>
                  <select
                    value={st.feeStatus}
                    onChange={(e) =>
                      onUpdateFeeStatus &&
                      onUpdateFeeStatus(st.id, e.target.value)
                    }
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Partial">Partial</option>
                  </select>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="py-2.5 pr-4">Roll ID</th>
                    <th className="py-2.5 pr-4">Student Name</th>
                    <th className="py-2.5 pr-4">Department & Branch</th>
                    <th className="py-2.5 pr-4">Fee Amount</th>
                    <th className="py-2.5 pr-4">Current Status</th>
                    <th className="py-2.5 text-right">Update Fee Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredFeeStudents.map((st) => (
                    <tr key={st.id}>
                      <td className="py-2.5 pr-4 font-mono text-xs text-blue-400">
                        {st.id}
                      </td>
                      <td className="py-2.5 pr-4 font-medium text-white">
                        {st.name}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-300">
                        {st.department} •{" "}
                        <span className="text-blue-400">
                          {st.subDepartment || "General"}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 text-slate-300">
                        ₹{st.feeAmount || 45000}
                      </td>
                      <td className="py-2.5 pr-4">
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
                      <td className="py-2.5 text-right">
                        <select
                          value={st.feeStatus}
                          onChange={(e) =>
                            onUpdateFeeStatus &&
                            onUpdateFeeStatus(st.id, e.target.value)
                          }
                          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-blue-500 focus:outline-none"
                        >
                          <option value="Paid">Paid</option>
                          <option value="Pending">Pending</option>
                          <option value="Partial">Partial</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}