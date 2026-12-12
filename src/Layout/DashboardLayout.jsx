import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Building2,
  ClipboardCheck,
  Wallet,
  LogOut,
  Menu,
  X,
  GraduationCap,
} from "lucide-react";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const role = localStorage.getItem("cms_role") || "Admin";
  const userName = localStorage.getItem("cms_user_name") || role;
  const dept = localStorage.getItem("cms_department") || "CSE";

  const links = [
    { to: "/admin", label: "Admin Panel", icon: ShieldCheck, roles: ["Admin"] },
    { to: "/hod", label: "HOD Portal", icon: Building2, roles: ["HOD", "Admin"] },
    {
      to: "/teacher",
      label: "Teacher Attendance",
      icon: ClipboardCheck,
      roles: ["Teacher", "HOD", "Admin"],
    },
    {
      to: "/accounts",
      label: "Accounts (Fee)",
      icon: Wallet,
      roles: ["Accounts", "Admin"],
    },

    {
      to: "/student",
      label: "Student Portal",
      icon: GraduationCap,
      roles: ["Student", "Admin"],
},
  ].filter((item) => item.roles.includes(role));

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-20 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 transform border-r border-slate-800 bg-slate-900 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="h-6 w-6 text-blue-400" />
            <span className="text-base font-bold text-white">CampusCore</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-slate-400 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 p-3">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full border-t border-slate-800 p-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-rose-400 hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-slate-900/60 px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-sm font-semibold text-white sm:text-base">
              {userName}
            </h1>
          </div>

          <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
            {role} {(role === "HOD" || role === "Teacher") ? `• ${dept}` : ""}
          </span>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}