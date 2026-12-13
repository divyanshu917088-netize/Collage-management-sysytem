import { useState, useMemo } from "react";
import { useLocation } from "react-router-dom";
import {
  Receipt,
  Clock,
  Calendar,
  IndianRupee,
  GraduationCap,
  BookOpen,
  UserCheck,
  MapPin,
  Users,
} from "lucide-react";
import {
  MAIN_DEPARTMENTS,
  getSubDepartments,
  calcAttendancePct,
} from "../Data/mockData";

export default function StudentPortal({
  students,
  subjects,
  teachers = [],
  onOpenReceipt,
}) {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const activeTab = searchParams.get("tab") === "fee" ? "fee" : "class";

  const savedStudentId = localStorage.getItem("cms_student_id") || "";
  const initialStudent =
    students.find((s) => s.id === savedStudentId) || students[0] || null;

  const [selectedDept, setSelectedDept] = useState(
    initialStudent?.department || ""
  );
  const [selectedSubDept, setSelectedSubDept] = useState(
    initialStudent?.subDepartment || "All"
  );
  const [selectedId, setSelectedId] = useState(initialStudent?.id || "");

  const subDeptOptions = useMemo(() => {
    if (!selectedDept) return [];
    return getSubDepartments(selectedDept);
  }, [selectedDept]);

  const deptStudents = useMemo(() => {
    if (!selectedDept) return students;
    return students.filter((st) => {
      const deptMatch = (st.department || st.branch) === selectedDept;
      const subMatch =
        selectedSubDept === "All" ||
        (st.subDepartment || st.branch) === selectedSubDept;
      return deptMatch && subMatch;
    });
  }, [students, selectedDept, selectedSubDept]);

  const student =
    deptStudents.find((s) => s.id === selectedId) ||
    deptStudents[0] ||
    students[0] ||
    null;

  const overallPct = student ? calcAttendancePct(student) : 0;

  const attendanceTotals = useMemo(() => {
    if (!student) return { present: 0, total: 0 };
    const entries = Object.values(student.attendanceBySubject || {});
    return entries.reduce(
      (acc, item) => ({
        present: acc.present + (item.present || 0),
        total: acc.total + (item.total || 0),
      }),
      { present: 0, total: 0 }
    );
  }, [student]);

  const totalFee = student?.feeAmount || 55000;
  const paidAmount =
    student?.paidAmount !== undefined
      ? student.paidAmount
      : student?.feeStatus === "Paid"
      ? totalFee
      : student?.feeStatus === "Partial"
      ? Math.round(totalFee * 0.5)
      : 0;
  const remainingAmount = Math.max(0, totalFee - paidAmount);

  const feeStructureRows = useMemo(() => {
    const tuition = Math.round(totalFee * 0.72);
    const examAndLab = Math.round(totalFee * 0.2);
    const registration = Math.max(0, totalFee - tuition - examAndLab);
    return [
      { head: "Tuition Fee", amount: tuition },
      { head: "Lab & Examination Fee", amount: examAndLab },
      { head: "Registration & Development Fee", amount: registration },
    ];
  }, [totalFee]);

  const paymentRecords = useMemo(() => {
    if (!student) return [];
    if (Array.isArray(student.feePayments) && student.feePayments.length > 0) {
      return student.feePayments;
    }
    if (paidAmount > 0) {
      return [
        {
          receiptId: `2026-27/10544-${student.id.replace(/\D/g, "") || "001"}`,
          amount: paidAmount,
          date: "05-Nov-2026",
          time: "10:30 AM",
          dueDate: "22-May-2026",
          particulars: "Tuition & Registration Fee",
          mode: "Online / Fee Counter",
          status: student.feeStatus || "Paid",
        },
      ];
    }
    return [];
  }, [student, paidAmount]);

  const latestPayment = paymentRecords[0] || null;

  if (!student) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-8 text-center text-sm text-slate-400">
        Koi student record available nahi hai.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Student Selector */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-xl font-bold text-white">
            {activeTab === "fee" ? "Fee Structure" : "Student Portal"}
          </h2>
          <p className="text-sm text-slate-400">
            {activeTab === "fee"
              ? "Keval student fee structure, paid/due amount aur payment receipt details."
              : "Keval student class, subjects aur attendance details."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={selectedDept}
            onChange={(e) => {
              const nextDept = e.target.value;
              setSelectedDept(nextDept);
              setSelectedSubDept("All");
              const firstMatch = students.find(
                (s) => !nextDept || (s.department || s.branch) === nextDept
              );
              setSelectedId(firstMatch?.id || "");
            }}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Departments</option>
            {MAIN_DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            value={selectedSubDept}
            disabled={!selectedDept}
            onChange={(e) => {
              const nextSub = e.target.value;
              setSelectedSubDept(nextSub);
              const firstMatch = students.find(
                (s) =>
                  (s.department || s.branch) === selectedDept &&
                  (nextSub === "All" ||
                    (s.subDepartment || s.branch) === nextSub)
              );
              setSelectedId(firstMatch?.id || "");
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
            value={student.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          >
            {deptStudents.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} — {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* TAB 1: ONLY CLASS & ATTENDANCE DETAILS */}
      {activeTab === "class" ? (
        <>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5">
            <div className="flex items-center gap-3.5 border-b border-slate-800 pb-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-600/15 text-blue-400">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold text-white">
                    {student.name}
                  </h3>
                  <span className="rounded-md bg-blue-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-blue-300">
                    {student.id}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {student.department} •{" "}
                  <span className="text-slate-200">
                    {student.subDepartment || student.branch}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <p className="flex items-center gap-1.5 text-slate-400">
                  <Users className="h-3.5 w-3.5 text-blue-400" />
                  Family Details
                </p>
                <p className="mt-1 font-medium text-white">
                  Father: {student.fatherName || "—"}
                </p>
                <p className="text-slate-300">
                  Mother: {student.motherName || "—"}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <p className="flex items-center gap-1.5 text-slate-400">
                  <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
                  Course & Semester
                </p>
                <p className="mt-1 font-medium text-white">
                  {student.subDepartment || student.department}
                </p>
                <p className="text-slate-300">
                  Semester: {student.sem || "7th"} • Batch:{" "}
                  {student.batch || "2023-2027"}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <p className="flex items-center gap-1.5 text-slate-400">
                  <UserCheck className="h-3.5 w-3.5 text-amber-400" />
                  College Registration
                </p>
                <p className="mt-1 font-mono font-medium text-white">
                  Roll No: {student.id}
                </p>
                <p className="font-mono text-slate-300">
                  GR No:{" "}
                  {student.grNo ||
                    `2023${student.id.replace(/\D/g, "") || "23009"}`}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <p className="flex items-center gap-1.5 text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-rose-400" />
                  Address
                </p>
                <p className="mt-1 text-slate-200">
                  {student.address || "Chandigarh, India"}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <p className="text-xs text-slate-400">Overall Class Attendance</p>
              <p
                className={`mt-1 text-2xl font-bold ${
                  overallPct >= 75 ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {overallPct}%
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Attended {attendanceTotals.present} out of{" "}
                {attendanceTotals.total} classes (Min: 75%)
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <p className="text-xs text-slate-400">Enrolled Class Subjects</p>
              <p className="mt-1 text-2xl font-bold text-white">
                {(student.assignedSubjects || []).length} Subjects
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Class: {student.subDepartment || student.department} (
                {student.sem || "7th"} Sem)
              </p>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
            <div>
              <h3 className="text-base font-semibold text-white">
                Class Subjects & Attendance
              </h3>
              <p className="text-xs text-slate-400">
                Subject code, subject name, faculty aur class attendance percentage
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(student.assignedSubjects || []).length === 0 ? (
                <p className="text-xs text-slate-400">
                  Abhi koi subject assign nahi hua hai.
                </p>
              ) : (
                (student.assignedSubjects || []).map((code) => {
                  const subInfo = subjects.find((s) => s.code === code);
                  const subjectTeacher = teachers.find(
                    (t) =>
                      t.assignedSubject === code &&
                      t.department === student.department
                  );
                  const rec = student.attendanceBySubject?.[code] || {
                    present: 0,
                    total: 0,
                  };
                  const pct =
                    rec.total > 0
                      ? Number(((rec.present / rec.total) * 100).toFixed(1))
                      : 0;

                  return (
                    <div
                      key={code}
                      className="space-y-2.5 rounded-lg border border-slate-800 bg-slate-950 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded bg-blue-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-blue-300">
                          {code}
                        </span>
                        <span
                          className={`text-xs font-bold ${
                            pct >= 75 ? "text-emerald-400" : "text-amber-400"
                          }`}
                        >
                          {pct}%
                        </span>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-white">
                          {subInfo?.name || "Core Course Subject"}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          Faculty:{" "}
                          <span className="text-slate-200">
                            {subjectTeacher?.name || "Department Faculty"}
                          </span>
                        </p>
                      </div>

                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full ${
                            pct >= 75 ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-300">
                        <span>
                          Classes:{" "}
                          <strong className="text-white">{rec.present}</strong> /{" "}
                          {rec.total}
                        </span>
                        <span
                          className={
                            pct >= 75 ? "text-emerald-400" : "text-amber-400"
                          }
                        >
                          {pct >= 75 ? "Eligible" : "Shortage"}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      ) : (
        /* TAB 2: ONLY FEE STRUCTURE & FEE DETAILS */
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <p className="text-xs text-slate-400">Total Fee Structure</p>
              <p className="mt-1 text-2xl font-bold text-white">
                ₹{totalFee.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {student.subDepartment || student.department} •{" "}
                {student.sem || "7th"} Sem
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <p className="text-xs text-slate-400">Paid Amount</p>
              <div className="mt-1 flex items-center gap-2">
                <p className="text-2xl font-bold text-emerald-400">
                  ₹{paidAmount.toLocaleString("en-IN")}
                </p>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    student.feeStatus === "Paid"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : student.feeStatus === "Partial"
                      ? "bg-blue-500/15 text-blue-300"
                      : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {student.feeStatus}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Student: {student.name}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <p className="text-xs text-slate-400">Remaining Due</p>
              <p className="mt-1 text-2xl font-bold text-amber-400">
                ₹{remainingAmount.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Father: {student.fatherName || "—"}
              </p>
            </div>
          </div>

          {/* Fee Structure Heads Table */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
            <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-semibold text-white">
                  Course Fee Structure ({student.subDepartment || student.department})
                </h3>
                <p className="text-xs text-slate-400">
                  Semester-wise fee breakup aur total payable structure
                </p>
              </div>
              {onOpenReceipt && (
                <button
                  type="button"
                  onClick={() => onOpenReceipt(student, latestPayment)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  <Receipt className="h-4 w-4" />
                  View Full Receipt
                </button>
              )}
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 bg-slate-950 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Fee Component</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 bg-slate-950/50">
                  {feeStructureRows.map((row) => (
                    <tr key={row.head}>
                      <td className="px-4 py-2.5 text-slate-200">{row.head}</td>
                      <td className="px-4 py-2.5 text-right font-medium text-white">
                        ₹{row.amount.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-900 font-bold text-white">
                    <td className="px-4 py-2.5">Total Fee</td>
                    <td className="px-4 py-2.5 text-right text-blue-400">
                      ₹{totalFee.toLocaleString("en-IN")}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment Summary & Log */}
          <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
            <h3 className="text-base font-semibold text-white">
              Payment Details & Receipt History
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5">
                <p className="text-xs text-slate-400">Student & Father Name</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {student.name}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Father:{" "}
                  <span className="font-medium text-slate-200">
                    {student.fatherName || "—"}
                  </span>
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <IndianRupee className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Amount Paid</span>
                </div>
                <p className="mt-1 text-base font-bold text-emerald-400">
                  ₹{paidAmount.toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Due: ₹{remainingAmount.toLocaleString("en-IN")}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Calendar className="h-3.5 w-3.5 text-blue-400" />
                  <span>Payment Date</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-white">
                  {latestPayment ? latestPayment.date : "Not Paid Yet"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {latestPayment
                    ? `Receipt: ${latestPayment.receiptId}`
                    : "Pending"}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  <span>Payment Time</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-white">
                  {latestPayment ? latestPayment.time : "—"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {latestPayment ? latestPayment.mode : "No transaction"}
                </p>
              </div>
            </div>

            {paymentRecords.length > 0 && (
              <div className="overflow-x-auto rounded-lg border border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-800 bg-slate-950 text-xs uppercase text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5">Receipt No</th>
                      <th className="px-4 py-2.5">Student Name</th>
                      <th className="px-4 py-2.5">Father Name</th>
                      <th className="px-4 py-2.5">Paid Amount</th>
                      <th className="px-4 py-2.5">Date</th>
                      <th className="px-4 py-2.5">Time</th>
                      <th className="px-4 py-2.5 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 bg-slate-950/50">
                    {paymentRecords.map((pay, idx) => (
                      <tr key={`${pay.receiptId}-${idx}`}>
                        <td className="px-4 py-2.5 font-mono text-xs text-blue-400">
                          {pay.receiptId}
                        </td>
                        <td className="px-4 py-2.5 font-medium text-white">
                          {student.name}
                        </td>
                        <td className="px-4 py-2.5 text-slate-300">
                          {student.fatherName || "—"}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-emerald-400">
                          ₹{Number(pay.amount || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="px-4 py-2.5 text-slate-300">{pay.date}</td>
                        <td className="px-4 py-2.5 text-slate-300">{pay.time}</td>
                        <td className="px-4 py-2.5 text-right">
                          {onOpenReceipt && (
                            <button
                              type="button"
                              onClick={() => onOpenReceipt(student, pay)}
                              className="rounded-md bg-blue-600/20 px-2.5 py-1 text-xs font-medium text-blue-300 hover:bg-blue-600/30"
                            >
                              Open
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}