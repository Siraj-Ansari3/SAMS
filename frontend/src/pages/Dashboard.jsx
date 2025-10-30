import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Users,
  UserPlus,
  ClipboardList,
  BarChart3,
  ArrowRight,
  Plus,
  CheckCircle,
  PieChart,
  Clock,
} from "lucide-react";
import Squares from "./Squares"; // keep your existing background component

export default function Dashboard() {
  const navigate = useNavigate();

  const features = [
    {
      title: "Student Management",
      description: "Add, view, and manage student records",
      icon: Users,
      gradient: "from-indigo-500 to-indigo-600",
      path: "/view-students",
    },
    {
      title: "Add New Student",
      description: "Register new students to the system",
      icon: UserPlus,
      gradient: "from-teal-400 to-teal-500",
      path: "/add-student",
    },
    {
      title: "Attendance Tracking",
      description: "Record daily student attendance",
      icon: ClipboardList,
      gradient: "from-fuchsia-500 to-fuchsia-600",
      path: "/mark-attendance",
    },
    {
      title: "Analytics & Reports",
      description: "Generate insights and reports",
      icon: BarChart3,
      gradient: "from-amber-500 to-amber-600",
      path: "/reports",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-slate-50 relative overflow-hidden text-slate-800">
      {/* Squares Background */}
      <div className="absolute inset-0 z-0 opacity-30">
        <Squares
          direction="diagonal"
          speed={0.35}
          borderColor="#e2e8f0" // slate-200
          squareSize={48}
          hoverFillColor="#7c3aed" // indigo-ish for subtle accent
        />
      </div>

      {/* Soft overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/90 to-slate-50/90 z-0" />

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-2">
            Welcome to SAMS
          </h1>
          <p className="text-slate-600 text-lg max-w-2xl">
            
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <Link
                key={index}
                to={feature.path}
                className="relative overflow-hidden rounded-2xl cursor-pointer transform transition hover:scale-[1.02] duration-300"
              >
                {/* Soft card */}
                <div className="relative z-10 p-6 bg-white shadow-sm rounded-2xl border border-transparent hover:border-slate-100">
                  <div className="flex items-start">
                    <div
                      className={`w-14 h-14 bg-gradient-to-r ${feature.gradient} rounded-lg flex items-center justify-center text-white mr-4 shadow`}
                    >
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-900 mb-1">
                        {feature.title}
                      </h3>
                      <p className="text-slate-500 text-sm">{feature.description}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center text-sm font-medium text-slate-700">
                    <span className="mr-2">Open</span>
                    <ArrowRight className="w-4 h-4 text-slate-600 ml-auto" />
                  </div>
                </div>

                {/* subtle accent stripe */}
                <div
                  className={`absolute right-0 top-0 h-full w-1.5 bg-gradient-to-b ${feature.gradient} opacity-60 rounded-tr-2xl rounded-br-2xl`}
                />
              </Link>
            );
          })}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-transparent hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Total Students</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">1,247</p>
                <p className="text-xs text-emerald-600 mt-1">↑ 12% from last month</p>
              </div>
              <div className="w-12 h-12 bg-indigo-50 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-transparent hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Active Classes</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">24</p>
                <p className="text-xs text-slate-500 mt-1">5 classes ongoing</p>
              </div>
              <div className="w-12 h-12 bg-teal-50 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-teal-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-transparent hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Today's Attendance</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">94%</p>
                <p className="text-xs text-rose-500 mt-1">6% absent today</p>
              </div>
              <div className="w-12 h-12 bg-fuchsia-50 rounded-lg flex items-center justify-center">
                <PieChart className="w-6 h-6 text-fuchsia-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-transparent hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Pending Tasks</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">8</p>
                <p className="text-xs text-amber-500 mt-1">3 high priority</p>
              </div>
              <div className="w-12 h-12 bg-amber-50 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-gradient-to-b from-white to-slate-50 rounded-2xl border border-slate-100 p-6 shadow-sm">
          <h3 className="text-xl font-semibold text-slate-900 mb-6 flex items-center">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-teal-400">
              Quick Actions
            </span>
            <div className="ml-3 w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <button
              onClick={() => navigate("/add-student")}
              className="group relative overflow-hidden bg-white rounded-xl p-4 border border-slate-100 hover:shadow-md transition transform hover:-translate-y-1"
            >
              <div className="flex items-center">
                <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center text-white mr-4">
                  <Plus className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-slate-900">Add Student</div>
                  <div className="text-sm text-slate-500 mt-1">Register new student</div>
                </div>
              </div>
              <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowRight className="w-5 h-5 text-indigo-500" />
              </div>
            </button>

            <button
              onClick={() => navigate("/mark-attendance")}
              className="group relative overflow-hidden bg-white rounded-xl p-4 border border-slate-100 hover:shadow-md transition transform hover:-translate-y-1"
            >
              <div className="flex items-center">
                <div className="w-12 h-12 bg-teal-500 rounded-lg flex items-center justify-center text-white mr-4">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-slate-900">Mark Attendance</div>
                  <div className="text-sm text-slate-500 mt-1">Record today's presence</div>
                </div>
              </div>
              <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowRight className="w-5 h-5 text-teal-500" />
              </div>
            </button>

            <button
              onClick={() => navigate("/reports")}
              className="group relative overflow-hidden bg-white rounded-xl p-4 border border-slate-100 hover:shadow-md transition transform hover:-translate-y-1"
            >
              <div className="flex items-center">
                <div className="w-12 h-12 bg-fuchsia-500 rounded-lg flex items-center justify-center text-white mr-4">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-slate-900">View Reports</div>
                  <div className="text-sm text-slate-500 mt-1">Analytics & insights</div>
                </div>
              </div>
              <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowRight className="w-5 h-5 text-fuchsia-500" />
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
