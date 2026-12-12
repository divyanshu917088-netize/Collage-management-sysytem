import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import { MAIN_DEPARTMENTS, getSubDepartments } from "../Data/mockData";

const DEMO_CREDENTIALS = {
  Admin: {
    email: "admin@college.edu",
    password: "admin123",
    name: "Principal Admin",
  },
  HOD: {
    email: "hod@college.edu",
    password: "hod123",
    name: "Department HOD",
  },
  Teacher: {
    email: "teacher@college.edu",
    password: "teacher123",
    name: "Subject Teacher",
  },
  Accounts: {
    email: "accounts@college.edu",
    password: "acc123",
    name: "Accounts Officer",
  },
  Student: {
    email: "student@college.edu",
    password: "stu123",
    name: "Student Account",
  },
};

export default function Login() {
  const [role, setRole] = useState("Admin");
  const [department, setDepartment] = useState(MAIN_DEPARTMENTS[0]);
  const [subDepartment, setSubDepartment] = useState(
    getSubDepartments(MAIN_DEPARTMENTS[0])[0]
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleMainDeptChange = (newDept) => {
    setDepartment(newDept);
    const subs = getSubDepartments(newDept);
    setSubDepartment(subs[0] || "");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();
    const matched = DEMO_CREDENTIALS[role];

    if (
      !matched ||
      cleanEmail !== matched.email.toLowerCase() ||
      password !== matched.password
    ) {
      setError(`Invalid ${role} email/ID ya password.`);
      return;
    }

    localStorage.setItem("cms_role", role);
    localStorage.setItem("cms_user_name", matched.name);
    localStorage.setItem("cms_department", department);
    localStorage.setItem("cms_subdepartment", subDepartment);

    if (role === "Admin") navigate("/admin");
    else if (role === "HOD") navigate("/hod");
    else if (role === "Teacher") navigate("/teacher");
    else if (role === "Accounts") navigate("/accounts");
    else navigate("/student");
  };

  const currentSubDepts = getSubDepartments(department);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-7 shadow-xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-600/20 p-2.5 text-blue-400">
            <GraduationCap className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">CampusCore Login</h1>
            <p className="text-xs text-slate-400">
              Multi-Department College Management System
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Select Role
            </label>
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setError("");
              }}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
            >
              <option value="Admin">Admin</option>
              <option value="HOD">HOD</option>
              <option value="Teacher">Teacher</option>
              <option value="Accounts">Accounts Department</option>
              <option value="Student">Student</option>
            </select>
          </div>

          {(role === "HOD" || role === "Teacher" || role === "Student") && (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Main Department
                </label>
                <select
                  value={department}
                  onChange={(e) => handleMainDeptChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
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
                  Sub-Department / Course
                </label>
                <select
                  value={subDepartment}
                  onChange={(e) => setSubDepartment(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  {currentSubDepts.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Email or ID
            </label>
            <input
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={DEMO_CREDENTIALS[role].email}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-2 w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Login as {role}
          </button>
        </form>

        <div className="mt-5 rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-[11px] text-slate-400">
          <p className="font-semibold text-slate-300">Demo Credentials ({role}):</p>
          <p>
            Email:{" "}
            <span className="text-blue-400">{DEMO_CREDENTIALS[role].email}</span>
          </p>
          <p>
            Password:{" "}
            <span className="text-blue-400">
              {DEMO_CREDENTIALS[role].password}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}