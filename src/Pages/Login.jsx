import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Lock, User, LogIn } from "lucide-react";
import {
  MAIN_DEPARTMENTS,
  getSubDepartments,
  initialStudents,
} from "../Data/mockData";

const ROLES = [
  { id: "admin", label: "Admin", path: "/admin", needsDept: false },
  { id: "hod", label: "HOD", path: "/hod", needsDept: true },
  { id: "teacher", label: "Teacher", path: "/teacher", needsDept: true },
  { id: "accounts", label: "Accounts", path: "/accounts", needsDept: false },
  { id: "student", label: "Student", path: "/student", needsDept: true },
];

export default function Login() {
  const navigate = useNavigate();
  const defaultDept = MAIN_DEPARTMENTS[0] || "Engineering";

  const [role, setRole] = useState(localStorage.getItem("cms_role") || "admin");
  const [department, setDepartment] = useState(
    localStorage.getItem("cms_department") || defaultDept
  );
  const [subDepartment, setSubDepartment] = useState(
    localStorage.getItem("cms_subdepartment") ||
      getSubDepartments(defaultDept)[0] ||
      ""
  );
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const activeRole = ROLES.find((r) => r.id === role) || ROLES[0];
  const subDeptOptions = department ? getSubDepartments(department) : [];

  useEffect(() => {
    setError("");
    if (activeRole.needsDept) {
      const dept = department || defaultDept;
      const subs = getSubDepartments(dept);
      if (!department) setDepartment(dept);
      if (!subs.includes(subDepartment)) {
        setSubDepartment(subs[0] || "");
      }
    }
  }, [role, activeRole.needsDept, department, subDepartment, defaultDept]);

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    if (!userId.trim()) {
      setError("ID enter karo.");
      return;
    }
    if (!password.trim()) {
      setError("Password enter karo.");
      return;
    }
    if (activeRole.needsDept && (!department || !subDepartment)) {
      setError("Department aur Sub-Department select karo.");
      return;
    }

    localStorage.setItem("cms_role", activeRole.id);
    localStorage.setItem("cms_user_id", userId.trim());

    if (activeRole.needsDept) {
      localStorage.setItem("cms_department", department);
      localStorage.setItem("cms_subdepartment", subDepartment);
    } else {
      localStorage.removeItem("cms_department");
      localStorage.removeItem("cms_subdepartment");
    }

    if (activeRole.id === "student") {
      const matched =
        initialStudents.find(
          (st) => st.id.toLowerCase() === userId.trim().toLowerCase()
        )?.id || initialStudents[0]?.id;
      if (matched) {
        localStorage.setItem("cms_student_id", matched);
      }
    }

    navigate(activeRole.path, { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-8 text-slate-100">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">CampusCore Login</h1>
            <p className="text-xs text-slate-400">
              Role select karo, phir department aur ID password daal kar login karo.
            </p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {/* 1. Role Select Dropdown */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Select Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
            >
              {ROLES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Department & Sub-Department */}
          {activeRole.needsDept && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Department
                </label>
                <select
                  value={department}
                  onChange={(e) => {
                    const nextDept = e.target.value;
                    setDepartment(nextDept);
                    setSubDepartment(getSubDepartments(nextDept)[0] || "");
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  {MAIN_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Sub-Department
                </label>
                <select
                  value={subDepartment}
                  onChange={(e) => setSubDepartment(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  {subDeptOptions.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* 3. ID & Password */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {activeRole.label} ID
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder={`${activeRole.label} ID`}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}

          {/* 4. Login */}
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            <LogIn className="h-4 w-4" />
            <span>Login</span>
          </button>
        </form>
      </div>
    </div>
  );
}