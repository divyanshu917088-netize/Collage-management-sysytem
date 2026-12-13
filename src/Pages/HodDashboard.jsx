import { useState, useEffect } from "react";
import { UserPlus, Trash2, CheckCircle2, Receipt } from "lucide-react";
import { getSubDepartments } from "../Data/mockData";

export default function HodDashboard({
  department,
  subDepartment: initialSubDept,
  teachers,
  onAddTeacher,
  onRemoveTeacher,
  onAssignTeacherSubject,
  students,
  onAddStudent,
  onRemoveStudent,
  subjects,
  onMarkAttendance,
  onOpenReceipt,
}) {
  const deptSubs = getSubDepartments(department);
  const [activeSubDept, setActiveSubDept] = useState(
    initialSubDept && deptSubs.includes(initialSubDept)
      ? initialSubDept
      : deptSubs[0] || ""
  );

  useEffect(() => {
    const updatedSubs = getSubDepartments(department);
    setActiveSubDept(
      initialSubDept && updatedSubs.includes(initialSubDept)
        ? initialSubDept
        : updatedSubs[0] || ""
    );
  }, [department, initialSubDept]);

  // Teacher form state
  const [tName, setTName] = useState("");
  const [tEmail, setTEmail] = useState("");
  const [tSubDept, setTSubDept] = useState(activeSubDept);
  const [tSubject, setTSubject] = useState(subjects[0]?.code || "");

  // Student form state (Name, Father Name, Mother Name, Address, Course, Subject)
  const [sId, setSId] = useState("");
  const [sName, setSName] = useState("");
  const [sFatherName, setSFatherName] = useState("");
  const [sMotherName, setSMotherName] = useState("");
  const [sAddress, setSAddress] = useState("");
  const [sCourse, setSCourse] = useState(activeSubDept);
  const [sSubject, setSSubject] = useState("");
  const [sSem, setSSem] = useState("7th");

  useEffect(() => {
    setTSubDept(activeSubDept);
    setSCourse(activeSubDept);
  }, [activeSubDept]);

  const courseSubjects = subjects.filter(
    (sub) =>
      sub.department === department &&
      (!sCourse || sub.subDepartment === sCourse)
  );
  const availableStudentSubjects =
    courseSubjects.length > 0 ? courseSubjects : subjects;

  useEffect(() => {
    if (availableStudentSubjects.length > 0) {
      const exists = availableStudentSubjects.some(
        (sub) => sub.code === sSubject
      );
      if (!exists) {
        setSSubject(availableStudentSubjects[0].code);
      }
    } else {
      setSSubject("");
    }
  }, [sCourse, department, subjects]);

  // HOD Attendance state
  const [attSubject, setAttSubject] = useState(subjects[0]?.code || "");
  const [attStatusMap, setAttStatusMap] = useState({});
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (
      subjects.length > 0 &&
      !subjects.some((sub) => sub.code === attSubject)
    ) {
      setAttSubject(subjects[0].code);
    }
  }, [subjects]);

  const deptTeachers = teachers.filter(
    (t) =>
      t.department === department &&
      (!activeSubDept || !t.subDepartment || t.subDepartment === activeSubDept)
  );

  const deptStudents = students.filter(
    (s) =>
      (s.department || s.branch) === department &&
      (!activeSubDept ||
        !(s.subDepartment || s.branch) ||
        (s.subDepartment || s.branch) === activeSubDept)
  );

  const handleAddTeacher = (e) => {
    e.preventDefault();
    if (!tName.trim() || !tEmail.trim()) return;
    onAddTeacher({
      id: `TCH${Math.floor(300 + Math.random() * 600)}`,
      name: tName.trim(),
      email: tEmail.trim(),
      department,
      subDepartment: tSubDept || activeSubDept,
      assignedSubject: tSubject,
    });
    setTName("");
    setTEmail("");
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    if (!sName.trim()) return;

    const newId =
      sId.trim() || `STU${Math.floor(200 + Math.random() * 700)}`;
    const chosenCourse = sCourse || activeSubDept;
    const selectedSubCode =
      sSubject || availableStudentSubjects[0]?.code || "";

    const totalFee =
      department === "Engineering"
        ? 55000
        : department === "Pharmacy"
        ? 48000
        : department === "Nursing"
        ? 42000
        : department === "Law"
        ? 44000
        : 46000;

    onAddStudent({
      id: newId,
      name: sName.trim(),
      fatherName: sFatherName.trim(),
      motherName: sMotherName.trim(),
      address: sAddress.trim(),
      department,
      subDepartment: chosenCourse,
      sem: sSem,
      feeStatus: "Pending",
      feeAmount: totalFee,
      paidAmount: 0,
      feePayments: [],
      assignedSubjects: selectedSubCode ? [selectedSubCode] : [],
      attendanceBySubject: {},
    });

    setSId("");
    setSName("");
    setSFatherName("");
    setSMotherName("");
    setSAddress("");
  };

  const handleHodAttendanceSave = (e) => {
    e.preventDefault();
    const finalMap = {};
    deptStudents.forEach((st) => {
      finalMap[st.id] = attStatusMap[st.id] || "Present";
    });
    onMarkAttendance(attSubject, finalMap);
    setMsg(
      `Attendance marked for ${attSubject} (${department} — ${activeSubDept}).`
    );
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header & Sub-Department Switcher */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-white sm:text-xl">
            HOD Portal — {department}
          </h2>
          <p className="text-xs text-slate-400 sm:text-sm">
            Sub-department chuno, teachers/students add-remove karo aur attendance mark karo.
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
          <label className="text-xs text-slate-400">Sub-Department:</label>
          <select
            value={activeSubDept}
            onChange={(e) => setActiveSubDept(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none sm:w-auto"
          >
            {deptSubs.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 1. Teachers Management & Subject Assignment */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
        <h3 className="text-base font-semibold text-white">
          Teachers ({department} • {activeSubDept})
        </h3>

        <form
          onSubmit={handleAddTeacher}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            required
            value={tName}
            onChange={(e) => setTName(e.target.value)}
            placeholder="Teacher Name"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <input
            type="email"
            required
            value={tEmail}
            onChange={(e) => setTEmail(e.target.value)}
            placeholder="teacher@college.edu"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <select
            value={tSubDept}
            onChange={(e) => setTSubDept(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          >
            {deptSubs.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
          <select
            value={tSubject}
            onChange={(e) => setTSubject(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          >
            {subjects.map((sub) => (
              <option key={sub.code} value={sub.code}>
                {sub.code} — {sub.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 sm:col-span-2 lg:col-span-1"
          >
            <UserPlus className="h-4 w-4" />
            Add Teacher
          </button>
        </form>

        {/* Mobile Cards View: Teachers */}
        <div className="space-y-3 md:hidden">
          {deptTeachers.length === 0 ? (
            <p className="rounded-lg border border-slate-800 bg-slate-950 py-4 text-center text-xs text-slate-400">
              Is sub-department mein abhi koi teacher add nahi hai.
            </p>
          ) : (
            deptTeachers.map((t) => (
              <div
                key={t.id}
                className="space-y-2.5 rounded-lg border border-slate-800 bg-slate-950 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {t.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {t.subDepartment || activeSubDept}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveTeacher(t.id)}
                    className="shrink-0 rounded-lg bg-rose-500/15 p-2 text-rose-300 hover:bg-rose-500/25"
                    aria-label="Remove Teacher"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Assigned Subject
                  </label>
                  <select
                    value={t.assignedSubject}
                    onChange={(e) =>
                      onAssignTeacherSubject(t.id, e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:border-blue-500 focus:outline-none"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.code} value={sub.code}>
                        {sub.code} ({sub.name})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View: Teachers */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
              <tr>
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Sub-Dept</th>
                <th className="py-2.5 pr-4">Assigned Subject</th>
                <th className="py-2.5 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {deptTeachers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-4 text-center text-slate-400">
                    Is sub-department mein abhi koi teacher add nahi hai.
                  </td>
                </tr>
              ) : (
                deptTeachers.map((t) => (
                  <tr key={t.id}>
                    <td className="py-3 pr-4 font-medium text-white">{t.name}</td>
                    <td className="py-3 pr-4 text-slate-300">
                      {t.subDepartment || activeSubDept}
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        value={t.assignedSubject}
                        onChange={(e) =>
                          onAssignTeacherSubject(t.id, e.target.value)
                        }
                        className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white focus:border-blue-500 focus:outline-none"
                      >
                        {subjects.map((sub) => (
                          <option key={sub.code} value={sub.code}>
                            {sub.code} ({sub.name})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onRemoveTeacher(t.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/25"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Add Student & Students List */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
        <h3 className="text-base font-semibold text-white">
          Add Student ({activeSubDept})
        </h3>

        <form
          onSubmit={handleAddStudent}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <input
            type="text"
            value={sId}
            onChange={(e) => setSId(e.target.value)}
            placeholder="Roll ID (e.g. STU0181)"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <input
            type="text"
            required
            value={sName}
            onChange={(e) => setSName(e.target.value)}
            placeholder="Student Name *"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <input
            type="text"
            required
            value={sFatherName}
            onChange={(e) => setSFatherName(e.target.value)}
            placeholder="Father Name *"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <input
            type="text"
            required
            value={sMotherName}
            onChange={(e) => setSMotherName(e.target.value)}
            placeholder="Mother Name *"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />

          <select
            value={sCourse}
            onChange={(e) => setSCourse(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          >
            {deptSubs.map((sub) => (
              <option key={sub} value={sub}>
                Course: {sub}
              </option>
            ))}
          </select>

          <select
            value={sSubject}
            onChange={(e) => setSSubject(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          >
            {availableStudentSubjects.map((sub) => (
              <option key={sub.code} value={sub.code}>
                Subject: {sub.code} — {sub.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={sSem}
            onChange={(e) => setSSem(e.target.value)}
            placeholder="Semester (e.g. 7th)"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />

          <input
            type="text"
            required
            value={sAddress}
            onChange={(e) => setSAddress(e.target.value)}
            placeholder="Address *"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />

          <div className="flex justify-end sm:col-span-2 lg:col-span-4">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 sm:w-auto"
            >
              <UserPlus className="h-4 w-4" />
              Add Student
            </button>
          </div>
        </form>

        {/* Mobile Cards View: Students */}
        <div className="space-y-3 md:hidden">
          {deptStudents.length === 0 ? (
            <p className="rounded-lg border border-slate-800 bg-slate-950 py-4 text-center text-xs text-slate-400">
              Is sub-department mein abhi koi student add nahi hai.
            </p>
          ) : (
            deptStudents.map((st) => (
              <div
                key={st.id}
                className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {st.name}{" "}
                      <span className="font-mono text-xs text-blue-400">
                        ({st.id})
                      </span>
                    </p>
                    {(st.fatherName || st.motherName) && (
                      <p className="text-xs text-slate-400">
                        {st.fatherName ? `F: ${st.fatherName}` : ""}
                        {st.fatherName && st.motherName ? " • " : ""}
                        {st.motherName ? `M: ${st.motherName}` : ""}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {onOpenReceipt && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenReceipt(st, st.feePayments?.[0] || null)
                        }
                        className="rounded-lg bg-blue-600/20 p-2 text-blue-300 hover:bg-blue-600/30"
                        aria-label="View Fee Receipt"
                      >
                        <Receipt className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemoveStudent(st.id)}
                      className="rounded-lg bg-rose-500/15 p-2 text-rose-300 hover:bg-rose-500/25"
                      aria-label="Remove Student"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {st.address && (
                  <p className="break-words text-xs text-slate-300">
                    {st.address}
                  </p>
                )}

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {(st.assignedSubjects || []).length === 0 ? (
                    <span className="text-xs text-slate-500">No subjects</span>
                  ) : (
                    (st.assignedSubjects || []).map((code) => (
                      <span
                        key={code}
                        className="rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 font-mono text-xs text-blue-300"
                      >
                        {code}
                      </span>
                    ))
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View: Students */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
              <tr>
                <th className="py-2.5 pr-4">ID</th>
                <th className="py-2.5 pr-4">Student & Family</th>
                <th className="py-2.5 pr-4">Address</th>
                <th className="py-2.5 pr-4">Subjects</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {deptStudents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-4 text-center text-slate-400">
                    Is sub-department mein abhi koi student add nahi hai.
                  </td>
                </tr>
              ) : (
                deptStudents.map((st) => (
                  <tr key={st.id}>
                    <td className="py-3 pr-4 font-mono text-xs text-blue-400">
                      {st.id}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-white">{st.name}</p>
                      {(st.fatherName || st.motherName) && (
                        <p className="text-xs text-slate-400">
                          {st.fatherName ? `F: ${st.fatherName}` : ""}
                          {st.fatherName && st.motherName ? " • " : ""}
                          {st.motherName ? `M: ${st.motherName}` : ""}
                        </p>
                      )}
                    </td>
                    <td className="max-w-xs py-3 pr-4 text-xs text-slate-300">
                      {st.address || "—"}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(st.assignedSubjects || []).length === 0 ? (
                          <span className="text-xs text-slate-500">—</span>
                        ) : (
                          (st.assignedSubjects || []).map((code) => (
                            <span
                              key={code}
                              className="rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 font-mono text-xs text-blue-300"
                            >
                              {code}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {onOpenReceipt && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenReceipt(st, st.feePayments?.[0] || null)
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-600/20 px-2.5 py-1.5 text-xs font-medium text-blue-300 hover:bg-blue-600/30"
                          >
                            <Receipt className="h-3.5 w-3.5" />
                            Receipt
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemoveStudent(st.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/25"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. HOD Mark Attendance */}
      <form
        onSubmit={handleHodAttendanceSave}
        className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5"
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h3 className="text-base font-semibold text-white">
            Mark Attendance ({activeSubDept})
          </h3>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <select
              value={attSubject}
              onChange={(e) => setAttSubject(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white sm:w-auto"
            >
              {subjects.map((sub) => (
                <option key={sub.code} value={sub.code}>
                  {sub.code} — {sub.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 sm:w-auto"
            >
              Save Attendance
            </button>
          </div>
        </div>

        {msg && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{msg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {deptStudents.map((st) => {
            const val = attStatusMap[st.id] || "Present";
            return (
              <div
                key={st.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">
                    {st.name}
                  </p>
                  <p className="font-mono text-xs text-slate-400">{st.id}</p>
                </div>
                <select
                  value={val}
                  onChange={(e) =>
                    setAttStatusMap((prev) => ({
                      ...prev,
                      [st.id]: e.target.value,
                    }))
                  }
                  className="shrink-0 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                </select>
              </div>
            );
          })}
        </div>
      </form>
    </div>
  );
}