import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import {
  initialHods,
  initialTeachers,
  initialStudents,
  initialSubjects,
} from "./Data/mockData";
import Login from "./Pages/Login";
import DashboardLayout from "./Layout/DashboardLayout";
import AdminPanel from "./Pages/AdminPanel";
import HodDashboard from "./Pages/HodDashboard";
import TeacherAttendance from "./Pages/TeacherAttendance";
import AccountsDepartment from "./Pages/AccountsDepartment";
import StudentPortal from "./Pages/StudentPortal";
import FeeReceiptModal from "./Components/FeeReceiptModal";

const STORAGE_KEY = "campuscore_cms_state_v1";

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const persisted = loadPersistedState();

  const [hods, setHods] = useState(persisted?.hods || initialHods);
  const [teachers, setTeachers] = useState(
    persisted?.teachers || initialTeachers
  );
  const [students, setStudents] = useState(
    persisted?.students || initialStudents
  );
  const [subjects] = useState(initialSubjects);

  // Receipt modal state (shared across Accounts, Student, and HOD)
  const [receiptModalData, setReceiptModalData] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ hods, teachers, students })
      );
    } catch {
      // Ignore storage quota errors in prototype mode
    }
  }, [hods, teachers, students]);

  const dept = localStorage.getItem("cms_department") || "Engineering";
  const subDept = localStorage.getItem("cms_subdepartment") || "";

  const handleOpenReceipt = (student, payment = null) => {
    setReceiptModalData({ student, payment });
  };

  // Admin: HOD & Attendance actions
  const handleAddHod = (newHod) => setHods((prev) => [newHod, ...prev]);

  const handleRemoveHod = (id) =>
    setHods((prev) => prev.filter((h) => h.id !== id));

  const handleAdminAddAttendance = (studentId, subjectCode, status) => {
    setStudents((prev) =>
      prev.map((st) => {
        if (st.id !== studentId) return st;
        const curr = st.attendanceBySubject?.[subjectCode] || {
          present: 0,
          total: 0,
        };
        return {
          ...st,
          attendanceBySubject: {
            ...st.attendanceBySubject,
            [subjectCode]: {
              present: status === "Present" ? curr.present + 1 : curr.present,
              total: curr.total + 1,
            },
          },
        };
      })
    );
  };

  const handleAdminRemoveAttendance = (studentId, subjectCode) => {
    setStudents((prev) =>
      prev.map((st) => {
        if (st.id !== studentId) return st;
        const updated = { ...(st.attendanceBySubject || {}) };
        delete updated[subjectCode];
        return { ...st, attendanceBySubject: updated };
      })
    );
  };

  // HOD: Teacher & Student actions
  const handleAddTeacher = (newTeacher) =>
    setTeachers((prev) => [newTeacher, ...prev]);

  const handleRemoveTeacher = (id) =>
    setTeachers((prev) => prev.filter((t) => t.id !== id));

  const handleAssignTeacherSubject = (teacherId, subjectCode) => {
    setTeachers((prev) =>
      prev.map((t) =>
        t.id === teacherId ? { ...t, assignedSubject: subjectCode } : t
      )
    );
  };

  const handleAddStudent = (newStudent) =>
    setStudents((prev) => [newStudent, ...prev]);

  const handleRemoveStudent = (id) =>
    setStudents((prev) => prev.filter((s) => s.id !== id));

  // Teacher & HOD: Bulk mark attendance
  const handleSaveAttendance = (subjectCode, statusMap) => {
    setStudents((prev) =>
      prev.map((st) => {
        if (!(st.id in statusMap)) return st;
        const status = statusMap[st.id];
        const curr = st.attendanceBySubject?.[subjectCode] || {
          present: 0,
          total: 0,
        };
        return {
          ...st,
          attendanceBySubject: {
            ...st.attendanceBySubject,
            [subjectCode]: {
              present: status === "Present" ? curr.present + 1 : curr.present,
              total: curr.total + 1,
            },
          },
        };
      })
    );
  };

  // Accounts & Admin: Update fee status / submit fee & generate receipt
  const handleUpdateFeeStatus = (studentId, newStatus, customAmount = null) => {
    const now = new Date();
    const formattedDate = now.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const formattedTime = now.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    let generatedStudent = null;
    let generatedPayment = null;

    setStudents((prev) =>
      prev.map((st) => {
        if (st.id !== studentId) return st;

        const totalFee = st.feeAmount || 55000;
        const prevPaid =
          st.paidAmount ?? (st.feeStatus === "Paid" ? totalFee : 0);

        let nextPaid = prevPaid;
        let paymentEntry = null;

        if (customAmount !== null && !Number.isNaN(Number(customAmount))) {
          const paidNow = Math.max(0, Number(customAmount));
          nextPaid = Math.min(totalFee, prevPaid + paidNow);
          paymentEntry = {
            receiptId: `2026-27/10544-${Math.floor(
              100000 + Math.random() * 900000
            )}`,
            amount: paidNow,
            date: formattedDate,
            time: formattedTime,
            dueDate: "22-May-2026",
            particulars:
              newStatus === "Paid"
                ? "Full Academic Fee"
                : "Partial Fee Installment",
            mode: "Accounts Desk",
            status: newStatus,
          };
        } else if (newStatus === "Paid") {
          const diff = Math.max(0, totalFee - prevPaid);
          nextPaid = totalFee;
          paymentEntry = {
            receiptId: `2026-27/10544-${Math.floor(
              100000 + Math.random() * 900000
            )}`,
            amount: diff > 0 ? diff : totalFee,
            date: formattedDate,
            time: formattedTime,
            dueDate: "22-May-2026",
            particulars: "Tuition & Registration Fee",
            mode: "Accounts Desk",
            status: "Paid",
          };
        } else if (newStatus === "Partial") {
          const halfAmount = Math.round(totalFee * 0.5);
          nextPaid =
            prevPaid > 0 && prevPaid < totalFee ? prevPaid : halfAmount;
          paymentEntry = {
            receiptId: `2026-27/10544-${Math.floor(
              100000 + Math.random() * 900000
            )}`,
            amount: halfAmount,
            date: formattedDate,
            time: formattedTime,
            dueDate: "22-May-2026",
            particulars: "Partial Fee Installment",
            mode: "Accounts Desk",
            status: "Partial",
          };
        } else if (newStatus === "Pending") {
          nextPaid = 0;
        }

        const nextPayments =
          newStatus === "Pending"
            ? []
            : paymentEntry
            ? [paymentEntry, ...(st.feePayments || [])]
            : st.feePayments || [];

        const updatedStudent = {
          ...st,
          feeStatus: newStatus,
          paidAmount: nextPaid,
          feePayments: nextPayments,
        };

        if (paymentEntry) {
          generatedStudent = updatedStudent;
          generatedPayment = paymentEntry;
        }

        return updatedStudent;
      })
    );

    if (generatedStudent && generatedPayment) {
      setReceiptModalData({
        student: generatedStudent,
        payment: generatedPayment,
      });
    }
  };

  const liveReceiptStudent = receiptModalData
    ? students.find((s) => s.id === receiptModalData.student?.id) ||
      receiptModalData.student
    : null;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<DashboardLayout />}>
          <Route
            path="/admin"
            element={
              <AdminPanel
                hods={hods}
                onAddHod={handleAddHod}
                onRemoveHod={handleRemoveHod}
                students={students}
                subjects={subjects}
                onAdminAddAttendance={handleAdminAddAttendance}
                onAdminRemoveAttendance={handleAdminRemoveAttendance}
                onUpdateFeeStatus={handleUpdateFeeStatus}
              />
            }
          />
          <Route
            path="/hod"
            element={
              <HodDashboard
                department={dept}
                subDepartment={subDept}
                teachers={teachers}
                onAddTeacher={handleAddTeacher}
                onRemoveTeacher={handleRemoveTeacher}
                onAssignTeacherSubject={handleAssignTeacherSubject}
                students={students}
                onAddStudent={handleAddStudent}
                onRemoveStudent={handleRemoveStudent}
                subjects={subjects}
                onMarkAttendance={handleSaveAttendance}
                onOpenReceipt={handleOpenReceipt}
              />
            }
          />
          <Route
            path="/teacher"
            element={
              <TeacherAttendance
                students={students}
                subjects={subjects}
                onSaveAttendance={handleSaveAttendance}
              />
            }
          />
          <Route
            path="/accounts"
            element={
              <AccountsDepartment
                students={students}
                onUpdateFeeStatus={handleUpdateFeeStatus}
                onOpenReceipt={handleOpenReceipt}
              />
            }
          />
          <Route
            path="/student"
            element={
              <StudentPortal
                students={students}
                subjects={subjects}
                teachers={teachers}
                onOpenReceipt={handleOpenReceipt}
              />
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {liveReceiptStudent && (
        <FeeReceiptModal
          student={liveReceiptStudent}
          payment={receiptModalData.payment}
          onClose={() => setReceiptModalData(null)}
        />
      )}
    </BrowserRouter>
  );
}