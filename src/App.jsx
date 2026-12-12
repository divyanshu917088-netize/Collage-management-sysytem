import { useState } from "react";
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

export default function App() {
  const [hods, setHods] = useState(initialHods);
  const [teachers, setTeachers] = useState(initialTeachers);
  const [students, setStudents] = useState(initialStudents);
  const [subjects] = useState(initialSubjects);

  const dept = localStorage.getItem("cms_department") || "Engineering";
  const subDept = localStorage.getItem("cms_subdepartment") || "";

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

  const handleToggleStudentSubject = (studentId, subjectCode) => {
    setStudents((prev) =>
      prev.map((st) => {
        if (st.id !== studentId) return st;
        const current = st.assignedSubjects || [];
        const exists = current.includes(subjectCode);
        return {
          ...st,
          assignedSubjects: exists
            ? current.filter((c) => c !== subjectCode)
            : [...current, subjectCode],
        };
      })
    );
  };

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

  // Accounts: Update fee status
  const handleUpdateFeeStatus = (studentId, newStatus) => {
    setStudents((prev) =>
      prev.map((st) =>
        st.id === studentId ? { ...st, feeStatus: newStatus } : st
      )
    );
  };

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
                onToggleStudentSubject={handleToggleStudentSubject}
                subjects={subjects}
                onMarkAttendance={handleSaveAttendance}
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
              />
            }
          />
          <Route
            path="/student"
            element={<StudentPortal students={students} subjects={subjects} />}
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}