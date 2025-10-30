import React, { useState } from "react";
import {
  BarChart3,
  Calendar,
  Download,
  FileText,
  Filter,
  Loader2,
  PieChart,
  TrendingUp,
  Users,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Squares from "./Squares";

export default function Reports() {
  const [reportType, setReportType] = useState("daily");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [selectedBatch, setSelectedBatch] = useState("all");
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expandedBatches, setExpandedBatches] = useState(new Set());
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const generateReport = async () => {
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    const token = localStorage.getItem("token");

    try {
      let url = "";
      if (reportType === "daily") {
        url = `http://localhost:5000/api/attendance/report/date/${date}`;
      } else {
        url = `http://localhost:5000/api/attendance/report/month/${month}`;
      }

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setReportData(data || []);
        const batches = [...new Set((data || []).map((r) => r.studentId.className))];
        setExpandedBatches(new Set(batches)); // default expanded
        setSuccessMessage("Report generated successfully.");
        setTimeout(() => setSuccessMessage(""), 3000);
      } else if (response.status === 401) {
        setErrorMessage("Session expired. Please login again.");
        setReportData(null);
      } else {
        setErrorMessage("Failed to generate report.");
        setReportData(null);
      }
    } catch (error) {
      console.error("Error generating report:", error);
      setErrorMessage("Network error. Check server connection.");
      setReportData(null);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    if (!reportData || reportData.length === 0) return;

    const headers = ["Date", "Roll Number", "Name", "Class", "Section", "Status"];
    const csvData = reportData.map((record) => [
      record.date,
      record.studentId.rollNumber,
      record.studentId.name,
      record.studentId.className,
      record.studentId.section,
      record.status,
    ]);

    const csvContent = [headers, ...csvData].map((row) => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance_report_${reportType}_${reportType === "daily" ? date : month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const groupedData = reportData
    ? reportData.reduce((acc, record) => {
        const batch = record.studentId.className;
        const section = record.studentId.section;

        if (!acc[batch]) acc[batch] = {};
        if (!acc[batch][section]) acc[batch][section] = [];
        acc[batch][section].push(record);
        return acc;
      }, {})
    : {};

  const batches = reportData ? [...new Set(reportData.map((r) => r.studentId.className))].sort() : [];

  const filteredBatches = selectedBatch === "all" ? batches : batches.filter((b) => b === selectedBatch);

  const getBatchStats = (batchData) => {
    const allRecords = Object.values(batchData).flat();
    const presentCount = allRecords.filter((r) => r.status === "Present").length;
    const absentCount = allRecords.filter((r) => r.status === "Absent").length;
    const totalCount = presentCount + absentCount;
    const attendancePercentage = totalCount > 0 ? ((presentCount / totalCount) * 100).toFixed(1) : 0;
    return { presentCount, absentCount, totalCount, attendancePercentage };
  };

  const getSectionStats = (sectionData) => {
    const presentCount = sectionData.filter((r) => r.status === "Present").length;
    const absentCount = sectionData.filter((r) => r.status === "Absent").length;
    const totalCount = presentCount + absentCount;
    const attendancePercentage = totalCount > 0 ? ((presentCount / totalCount) * 100).toFixed(1) : 0;
    return { presentCount, absentCount, totalCount, attendancePercentage };
  };

  const overallStats = reportData ? getBatchStats(groupedData) : { presentCount: 0, absentCount: 0, totalCount: 0, attendancePercentage: 0 };

  const toggleBatch = (batch) => {
    const copy = new Set(expandedBatches);
    if (copy.has(batch)) copy.delete(batch);
    else copy.add(batch);
    setExpandedBatches(copy);
  };

  const toggleAllBatches = () => {
    if (!reportData) return;
    if (expandedBatches.size === filteredBatches.length) {
      setExpandedBatches(new Set());
    } else {
      setExpandedBatches(new Set(filteredBatches));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-slate-50 relative overflow-hidden py-8 text-slate-800">
      {/* Background squares */}
      <div className="absolute inset-0 z-0 opacity-30">
        <Squares direction="diagonal" speed={0.35} borderColor="#e2e8f0" squareSize={48} hoverFillColor="#7c3aed" />
      </div>

      <div className="absolute inset-0 bg-gradient-to-br from-white/90 to-slate-50/90 z-0" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-fuchsia-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow">
            <BarChart3 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-semibold text-slate-900 mb-1">Attendance Analytics</h1>
          <p className="text-slate-500">Generate and export attendance reports, grouped by batch and section.</p>
        </div>

        {/* Controls card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <Filter className="w-4 h-4 inline mr-2 text-slate-500" />
                Report Type
              </label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900"
              >
                <option value="daily">Daily Report</option>
                <option value="monthly">Monthly Report</option>
              </select>
            </div>

            {reportType === "daily" ? (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2 text-slate-500" />
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900"
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2 text-slate-500" />
                  Month
                </label>
                <input
                  type="month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <Users className="w-4 h-4 inline mr-2 text-slate-500" />
                Filter by Batch
              </label>
              <select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900"
              >
                <option value="all">All Batches</option>
                {batches.map((b) => (
                  <option key={b} value={b}>
                    Class {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end gap-3">
              <button
                onClick={generateReport}
                disabled={loading}
                className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white py-2 rounded-lg hover:from-indigo-500 hover:to-indigo-600 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    Generate
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Buttons when report generated */}
          {reportData && (
            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={exportToCSV}
                  className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-500"
                >
                  <Download className="w-4 h-4" />
                  Export CSV
                </button>

                <button
                  onClick={toggleAllBatches}
                  className="inline-flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-lg hover:bg-slate-200"
                >
                  {expandedBatches.size === filteredBatches.length ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      Collapse All
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      Expand All
                    </>
                  )}
                </button>
              </div>

              <div className="text-sm text-slate-500">{filteredBatches.length} batch(es)</div>
            </div>
          )}
        </div>

        {/* Feedback messages */}
        <div className="max-w-3xl mx-auto">
          {errorMessage && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800">
              {errorMessage}
            </div>
          )}
          {successMessage && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
              {successMessage}
            </div>
          )}
        </div>

        {/* Report content */}
        {reportData ? (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Total Records</p>
                    <p className="text-2xl font-bold">{overallStats.totalCount}</p>
                  </div>
                  <FileText className="w-7 h-7 text-slate-400" />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Present</p>
                    <p className="text-2xl font-bold">{overallStats.presentCount}</p>
                  </div>
                  <TrendingUp className="w-7 h-7 text-emerald-500" />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Absent</p>
                    <p className="text-2xl font-bold">{overallStats.absentCount}</p>
                  </div>
                  <PieChart className="w-7 h-7 text-rose-500" />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Attendance %</p>
                    <p className="text-2xl font-bold">{overallStats.attendancePercentage}%</p>
                  </div>
                  <BarChart3 className="w-7 h-7 text-indigo-500" />
                </div>
              </div>
            </div>

            {/* Batch-wise listing */}
            <div className="space-y-5">
              {filteredBatches.map((batch) => {
                const batchData = groupedData[batch] || {};
                const batchStats = getBatchStats(batchData);
                const isExpanded = expandedBatches.has(batch);
                const sections = Object.keys(batchData).sort();

                return (
                  <div key={batch} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <div
                      className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition"
                      onClick={() => toggleBatch(batch)}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center">
                          <Users className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-slate-900">Class {batch}</h3>
                          <p className="text-sm text-slate-500">
                            {sections.length} section{sections.length !== 1 ? "s" : ""} • {batchStats.totalCount} records
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-6 text-sm text-slate-600">
                        <div className="flex items-center gap-3">
                          <span className="text-emerald-600 flex items-center gap-1">
                            <TrendingUp className="w-4 h-4" />
                            {batchStats.presentCount}
                          </span>
                          <span className="text-rose-600 flex items-center gap-1">
                            <PieChart className="w-4 h-4" />
                            {batchStats.absentCount}
                          </span>
                        </div>
                        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="divide-y divide-slate-100">
                        {sections.map((section) => {
                          const sectionData = batchData[section] || [];
                          const sectionStats = getSectionStats(sectionData);

                          return (
                            <div key={section} className="p-5">
                              <div className="flex items-center justify-between mb-3">
                                <div>
                                  <h4 className="text-md font-semibold text-slate-900">Section {section}</h4>
                                  <p className="text-sm text-slate-500">{sectionData.length} records</p>
                                </div>

                                <div className="flex items-center gap-4 text-sm">
                                  <span className="text-emerald-600">{sectionStats.presentCount} Present</span>
                                  <span className="text-rose-600">{sectionStats.absentCount} Absent</span>
                                  <span className="text-indigo-600 font-semibold">{sectionStats.attendancePercentage}%</span>
                                </div>
                              </div>

                              <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                  <thead className="bg-slate-50">
                                    <tr>
                                      <th className="px-4 py-3 text-left text-slate-600">Date</th>
                                      <th className="px-4 py-3 text-left text-slate-600">Roll</th>
                                      <th className="px-4 py-3 text-left text-slate-600">Name</th>
                                      <th className="px-4 py-3 text-left text-slate-600">Status</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {sectionData.map((record, idx) => (
                                      <tr key={idx} className="hover:bg-slate-50">
                                        <td className="px-4 py-3 text-slate-700">{record.date}</td>
                                        <td className="px-4 py-3">
                                          <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">{record.studentId.rollNumber}</span>
                                        </td>
                                        <td className="px-4 py-3 text-slate-800">{record.studentId.name}</td>
                                        <td className="px-4 py-3">
                                          <span
                                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                              record.status === "Present"
                                                ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                                : "bg-rose-50 text-rose-700 border border-rose-100"
                                            }`}
                                          >
                                            {record.status === "Present" ? <TrendingUp className="w-3 h-3 mr-1" /> : <PieChart className="w-3 h-3 mr-1" />}
                                            {record.status}
                                          </span>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="text-center py-20">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No report generated</h3>
            <p className="text-sm text-slate-500">Choose filters above and click Generate to view attendance data.</p>
          </div>
        )}
      </div>
    </div>
  );
}
