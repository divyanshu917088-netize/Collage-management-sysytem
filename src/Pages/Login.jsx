import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  ShieldCheck,
  Building2,
  ClipboardCheck,
  Wallet,
  Lock,
  User,
  LogIn,
} from "lucide-react";
import { MAIN_DEPARTMENTS, getSubDepartments } from "../Data/mockData";

const ROLES = [
  {
    id: "admin",
    label: "Admin",
    path: "/admin",
    requiresDept: false,
    icon: ShieldCheck,
  },
  {
    id: "hod",
    label: "HOD",
    path: "/hod",
    requiresDept: true,
    icon: Building2,
  },
  {
    id: "teacher",
    label: "Teacher",
    path: "/teacher",
    requiresDept: true,
    icon: ClipboardCheck,
  },
  {
    id: "accounts",
    label: "Accounts",
    path: "/accounts",
    requiresDept: false,
    icon: Wallet,
  },
  {
    id: "student",
    label: "Student",
    path: "/student",
    requiresDept: true,
    icon: GraduationCap,
  },
];

export default function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState(localStorage.getItem("cms_role") || "admin");
  const [department, setDepartment] = useState("");
  const [subDepartment, setSubDepartment] = useState("");
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const activeRoleCfg = ROLES.find((r) => r.id === role) || ROLES[0];
  const subDeptOptions = department ? getSubDepartments(department) : [];

  useEffect(() => {
    setErrorMsg("");
    if (!activeRoleCfg.requiresDept) {
      setDepartment("");
      setSubDepartment("");
    }
  }, [role, activeRoleCfg.requiresDept]);

  const handleDepartmentChange = (nextDept) => {
    setDepartment(nextDept);
    setSubDepartment("");
    setErrorMsg("");
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (activeRoleCfg.requiresDept) {
      if (!department) {
        setErrorMsg("Pehle Department select karein.");
        return;
      }
      if (!subDepartment) {
        setErrorMsg("Ab Sub-Department / Branch select karein.");
        return;
      }
    }

    if (!userId.trim()) {
      setErrorMsg("Please ID enter karein.");
      return;
    }

    if (!password.trim()) {
      setErrorMsg("Please Password enter karein.");
      return;
    }

    localStorage.removeItem("cms_role");
    localStorage.removeItem("cms_department");
    localStorage.removeItem("cms_subdepartment");
    localStorage.removeItem("cms_student_id");
    localStorage.removeItem("cms_user_id");

    localStorage.setItem("cms_role", activeRoleCfg.id);
    localStorage.setItem("cms_user_id", userId.trim());

    if (activeRoleCfg.requiresDept) {
      localStorage.setItem("cms_department", department);
      localStorage.setItem("cms_subdepartment", subDepartment);
      if (activeRoleCfg.id === "student") {
        localStorage.setItem("cms_student_id", userId.trim().toUpperCase());
      }
    }

    navigate(activeRoleCfg.path, { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-8 text-slate-100">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900/85 p-6 shadow-2xl sm:p-8">
        {/* Header */}
        <div className="mb-6 flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">CampusCore Login</h1>
            <p className="text-xs text-slate-400">
              Pehle role chunein, phir required details bhar kar login karein.
            </p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          {/* Step 1: Role Selection */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              1. Select Role
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {ROLES.map((item) => {
                const Icon = item.icon;
                const isSelected = role === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id)}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-center transition ${
                      isSelected
                        ? "border-blue-500 bg-blue-600 text-white shadow-sm"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700 hover:bg-slate-900"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-xs font-semibold">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Department -> Sub-Department (Only for HOD, Teacher, Student) */}
          {activeRoleCfg.requiresDept && (
            <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  2. Department
                </label>
                <select
                  value={department}
                  onChange={(e) => handleDepartmentChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="">-- Select Department --</option>
                  {MAIN_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  3. Sub-Department / Branch
                </label>
                <select
                  value={subDepartment}
                  disabled={!department}
                  onChange={(e) => {
                    setSubDepartment(e.target.value);
                    setErrorMsg("");
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">
                    {department
                      ? "-- Select Sub-Department --"
                      : "Pehle Department chunein"}
                  </option>
                  {subDeptOptions.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Step 3/4: ID & Password */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {activeRoleCfg.requiresDept ? "4. " : "2. "}
                {activeRoleCfg.label} ID
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={userId}
                  onChange={(e) => {
                    setUserId(e.target.value);
                    setErrorMsg("");
                  }}
                  placeholder={
                    role === "student"
                      ? "e.g. STU0001"
                      : role === "hod"
                      ? "e.g. HOD101"
                      : `Enter ${activeRoleCfg.label} ID`
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {activeRoleCfg.requiresDept ? "5. " : "3. "}
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg("");
                  }}
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300">
              {errorMsg}
            </p>
          )}

          {/* Login Button */}
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            <LogIn className="h-4 w-4" />
            <span>Login as {activeRoleCfg.label}</span>
          </button>
        </form>
      </div>
    </div>
  );
}