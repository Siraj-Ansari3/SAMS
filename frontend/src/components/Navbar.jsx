import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  ClipboardList,
  BarChart3,
  LogOut,
  Menu,
  X,
  ChevronDown,
  School,
  BookOpen,
} from "lucide-react";

export default function Navbar({ onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isStudentsDropdownOpen, setIsStudentsDropdownOpen] = useState(false);

  const navigation = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
      description: "Overview & Analytics",
    },
    {
      name: "Attendance",
      path: "/mark-attendance",
      icon: ClipboardList,
      description: "Mark Student Attendance",
    },
    {
      name: "Analytics",
      path: "/reports",
      icon: BarChart3,
      description: "Reports & Insights",
    },
  ];

  const studentManagement = [
    {
      name: "View Students",
      path: "/view-students",
      icon: Users,
      description: "Browse all students",
    },
    {
      name: "Add Student",
      path: "/add-student",
      icon: UserPlus,
      description: "Register new student",
    },
  ];

  const isActivePath = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem("token");
    if (onLogout) onLogout();
    navigate("/", { replace: true });
  };

  return (
    <>
      <nav className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left: Brand + Desktop Nav */}
            <div className="flex items-center">
              <button
                onClick={() => navigate("/dashboard")}
                className="flex items-center focus:outline-none"
                aria-label="Go to dashboard"
              >
                <div className="w-9 h-9 bg-gradient-to-r from-black to-black/70 rounded-lg flex items-center justify-center mr-3 shadow">
                  <School className="w-5 h-5 text-white" />
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-lg font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-black/70 to-black/30">
                    SAMS
                  </h1>
                </div>
              </button>

              {/* Desktop Navigation */}
              <div className="hidden md:flex ml-8 space-x-2">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const active = isActivePath(item.path);
                  return (
                    <button
                      key={item.name}
                      onClick={() => navigate(item.path)}
                      className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition ${
                        active
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                      title={item.description}
                      aria-current={active ? "page" : undefined}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {item.name}
                    </button>
                  );
                })}

                {/* Students Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setIsStudentsDropdownOpen((s) => !s)}
                    className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition ${
                      location.pathname.includes("/view-students") ||
                      location.pathname === "/add-student"
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                    aria-expanded={isStudentsDropdownOpen}
                    aria-haspopup="menu"
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    Students
                    <ChevronDown
                      className={`w-4 h-4 ml-2 transition-transform ${
                        isStudentsDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isStudentsDropdownOpen && (
                    <div
                      className="absolute left-0 mt-2 w-64 bg-white border border-slate-100 rounded-lg shadow-md py-2 z-50"
                      role="menu"
                    >
                      {studentManagement.map((item) => {
                        const Icon = item.icon;
                        const active = isActivePath(item.path);
                        return (
                          <button
                            key={item.name}
                            onClick={() => {
                              navigate(item.path);
                              setIsStudentsDropdownOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 flex items-start gap-3 transition ${
                              active ? "bg-indigo-50 text-slate-900" : "hover:bg-slate-50 text-slate-700"
                            }`}
                            role="menuitem"
                          >
                            <Icon className="w-4 h-4 mt-1 text-indigo-600" />
                            <div className="text-left">
                              <div className="font-medium text-sm">{item.name}</div>
                              <div className="text-xs text-slate-400">{item.description}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Actions + User */}
            <div className="flex items-center space-x-4">
              {/* Quick Add (desktop) */}
              <div className="hidden md:block">
                <button
                  onClick={() => navigate("/add-student")}
                  className="inline-flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg shadow-sm text-sm font-medium hover:bg-indigo-500 transition"
                >
                  <UserPlus className="w-4 h-4" />
                  Add Student
                </button>
              </div>

              {/* User Info */}
              <div className="hidden md:flex items-center gap-3 border-l border-slate-100 pl-4">
                <div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center text-white font-medium">
                  A
                </div>
                <div className="text-sm">
                  <div className="font-medium text-slate-900">Admin</div>
                  <div className="text-xs text-slate-500">Administrator</div>
                </div>
              </div>

              {/* Sign out desktop */}
              <button
                onClick={handleLogout}
                className="hidden md:inline-flex items-center px-3 py-2 text-sm rounded-lg text-slate-700 hover:bg-slate-50 transition"
                title="Sign out"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </button>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setIsMobileMenuOpen((s) => !s)}
                className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-50"
                aria-label="Open mobile menu"
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 shadow-sm">
            <div className="px-3 pt-3 pb-4 space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = isActivePath(item.path);
                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      navigate(item.path);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left text-sm font-medium ${
                      active ? "bg-indigo-50 text-slate-900" : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {item.name}
                  </button>
                );
              })}

              <div className="pt-2 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-400 uppercase px-3 pb-2">Student Management</div>
                {studentManagement.map((item) => {
                  const Icon = item.icon;
                  const active = isActivePath(item.path);
                  return (
                    <button
                      key={item.name}
                      onClick={() => {
                        navigate(item.path);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-sm ${
                        active ? "bg-indigo-50 text-slate-900" : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.name}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-100 px-3 space-y-2">
                <button
                  onClick={() => {
                    navigate("/add-student");
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium"
                >
                  <UserPlus className="w-4 h-4" />
                  Add New Student
                </button>

                <button
                  onClick={() => {
                    handleLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Overlay for closing dropdown when clicking outside */}
      {isStudentsDropdownOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsStudentsDropdownOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}
