import { useState, useEffect } from "react";
import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
  Navigate,
} from "react-router-dom";
import {
  GraduationCap,
  ShieldCheck,
  Building2,
  ClipboardCheck,
  Wallet,
  LogOut,
  Menu,
  X,
  Receipt,
} from "lucide-react";

const ROLE_CONFIG = {
  admin: {
    label: "Admin",
    title: "Admin Control Panel",
    nav: [
      { label: "Admin Panel", to: "/admin", icon: ShieldCheck },
      { label: "HOD", to: "/hod", icon: Building2 },
      { label: "Student", to: "/student", icon: GraduationCap },
      { label: "Teacher Portal", to: "/teacher", icon: ClipboardCheck },
      { label: "Accounts Dept", to: "/accounts", icon: Wallet },
      { label: "Fee Structure", to: "/student?tab=fee", icon: Receipt },
    ],
  },
  hod: {
    label: "HOD",
    title: "HOD Department Portal",
    nav: [
      { label: "HOD", to: "/hod", icon: Building2 },
      { label: "Student", to: "/student", icon: GraduationCap },
      { label: "Teacher Portal", to: "/teacher", icon: ClipboardCheck },
      { label: "Fee Structure", to: "/student?tab=fee", icon: Receipt },
    ],
  },
  teacher: {
    label: "Teacher",
    title: "Teacher — Attendance & Assignments",
    nav: [
      {
        label: "Attendance & Assignments",
        to: "/teacher",
        icon: ClipboardCheck,
      },
    ],
  },
  accounts: {
    label: "Accounts",
    title: "Accounts Department",
    nav: [
      { label: "Accounts Dept", to: "/accounts", icon: Wallet },
      { label: "Student", to: "/student", icon: GraduationCap },
      { label: "Fee Structure", to: "/student?tab=fee", icon: Receipt },
    ],
  },
  student: {
    label: "Student",
    title: "Student Account",
    nav: [
      { label: "Student Portal", to: "/student", icon: GraduationCap },
      { label: "Fee Structure", to: "/student?tab=fee", icon: Receipt },
    ],
  },
};

function getRoleFromPath(pathname) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/admin") return "admin";
  if (clean === "/hod") return "hod";
  if (clean === "/teacher") return "teacher";
  if (clean === "/accounts") return "accounts";
  if (clean === "/student") return "student";
  return null;
}

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const routeRole = getRoleFromPath(location.pathname);
  const storedRole = localStorage.getItem("cms_role");
  const effectiveRole = routeRole || storedRole || "student";

  useEffect(() => {
    if (routeRole) {
      localStorage.setItem("cms_role", routeRole);
    }
  }, [routeRole]);

  // Teacher login mein koi bhi aur route khule to seedha /teacher par bhejo
  if (effectiveRole === "teacher" && getRoleFromPath(location.pathname) !== "teacher") {
    return <Navigate to="/teacher" replace />;
  }

  const cfg = ROLE_CONFIG[effectiveRole] || ROLE_CONFIG.student;

  const handleLogout = () => {
    localStorage.removeItem("cms_role");
    localStorage.removeItem("cms_department");
    localStorage.removeItem("cms_subdepartment");
    localStorage.removeItem("cms_student_id");
    navigate("/");
  };

  const isNavItemActive = (to) => {
    const cleanPath = location.pathname.replace(/\/+$/, "") || "/";
    const currentFull = `${cleanPath}${location.search}`;
    if (to.includes("?")) {
      return currentFull === to;
    }
    return cleanPath === to && !location.search.includes("tab=fee");
  };

  const renderSidebarContent = () => (
    <>
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-base font-bold tracking-tight text-white">
            CampusCore
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto p-3">
        {cfg.nav.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setDrawerOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-200"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-slate-950 text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900/90 md:flex">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex w-64 max-w-[80vw] flex-col border-r border-slate-800 bg-slate-900 shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/60 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-lg border border-slate-700 bg-slate-800/80 p-2 text-slate-200 hover:bg-slate-700 md:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="truncate text-base font-semibold text-white sm:text-lg">
              {cfg.title}
            </h1>
          </div>

          <span className="shrink-0 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
            {cfg.label}
          </span>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}