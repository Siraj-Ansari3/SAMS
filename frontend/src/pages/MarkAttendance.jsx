import React, { useState, useEffect } from "react";
import {
  Calendar,
  Users,
  BookOpen,
  CheckCircle,
  XCircle,
  Loader2,
  ClipboardCheck,
} from "lucide-react";
import Squares from "./Squares";

export default function MarkAttendance() {
  const [studentsData, setStudentsData] = useState([]);
  const [batches, setBatches] = useState([]);
  const [sections, setSections] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    fetchAllStudents();
  }, []);

  useEffect(() => {
    if (studentsData.length > 0) {
      const uniqueBatches = [
        ...new Set(
          studentsData.flatMap((group) => group.students.map((s) => s.className))
        ),
      ].sort();
      const uniqueSections = [
        ...new Set(
          studentsData.flatMap((group) => group.students.map((s) => s.section))
        ),
      ].sort();

      setBatches(uniqueBatches);
      setSections(uniqueSections);
    }
  }, [studentsData]);

  useEffect(() => {
    if (selectedBatch && selectedSection) {
      fetchStudentsForAttendance(selectedBatch, selectedSection);
    } else {
      setStudents([]);
      setAttendance({});
    }
  }, [selectedBatch, selectedSection]);

  const fetchAllStudents = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/students", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setStudentsData(data);
      } else {
        console.warn("Failed fetching all students");
      }
    } catch (err) {
      console.error("Error fetching students:", err);
    }
  };

  const fetchStudentsForAttendance = async (batch, section) => {
    setLoading(true);
    try {
      const filtered = studentsData.flatMap((group) =>
        group.students.filter(
          (student) => student.className === batch && student.section === section
        )
      );
      setStudents(filtered);

      // default everyone to Present
      const initial = {};
      filtered.forEach((s) => {
        initial[s._id] = "Present";
      });
      setAttendance(initial);
      setSuccessMessage("");
      setErrorMessage("");
    } catch (err) {
      console.error(err);
      setErrorMessage("Failed to load students for attendance.");
    } finally {
      setLoading(false);
    }
  };

  const handleAttendanceChange = (studentId, status) => {
    setAttendance((prev) => ({ ...prev, [studentId]: status }));
    setSuccessMessage("");
    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/attendance/mark", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          batch: selectedBatch,
          section: selectedSection,
          date,
          attendanceRecords: attendance,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        setSuccessMessage(data.message || "Attendance submitted successfully.");
        // keep attendance shown, but allow resubmission; optionally clear after few seconds
        setTimeout(() => setSuccessMessage(""), 4000);
      } else if (response.status === 401) {
        setErrorMessage("Session expired. Please login again.");
      } else {
        setErrorMessage(data.message || "Failed to submit attendance.");
      }
    } catch (err) {
      console.error("Error marking attendance:", err);
      setErrorMessage("Network error. Please check server connection.");
    } finally {
      setSubmitting(false);
    }
  };

  const presentCount = Object.values(attendance).filter((s) => s === "Present").length;
  const absentCount = Object.values(attendance).filter((s) => s === "Absent").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-slate-50 relative overflow-hidden py-10 text-slate-800">
      {/* Soft squares background */}
      <div className="absolute inset-0 z-0 opacity-30">
        <Squares
          direction="diagonal"
          speed={0.35}
          borderColor="#e2e8f0"
          squareSize={48}
          hoverFillColor="#7c3aed"
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-br from-white/90 to-slate-50/90 z-0" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-teal-400 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow">
            <ClipboardCheck className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-semibold text-slate-900 mb-1">Mark Attendance</h1>
          <p className="text-slate-500">Record daily student attendance</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Controls card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <BookOpen className="w-4 h-4 inline mr-2 text-slate-500" />
                  Class
                </label>
                <select
                  value={selectedBatch}
                  onChange={(e) => setSelectedBatch(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900"
                  required
                >
                  <option value="" className="text-slate-400">
                    Select Class
                  </option>
                  {batches.map((b) => (
                    <option key={b} value={b}>
                      Class {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <Users className="w-4 h-4 inline mr-2 text-slate-500" />
                  Section
                </label>
                <select
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900"
                  required
                >
                  <option value="" className="text-slate-400">
                    Select Section
                  </option>
                  {sections.map((s) => (
                    <option key={s} value={s}>
                      Section {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Feedback */}
          {(successMessage || errorMessage) && (
            <div className="max-w-3xl mx-auto">
              {successMessage && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                    <div className="text-sm">{successMessage}</div>
                  </div>
                </div>
              )}
              {errorMessage && (
                <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800">
                  <div className="flex items-center space-x-2">
                    <XCircle className="w-5 h-5 text-rose-600" />
                    <div className="text-sm">{errorMessage}</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Students list or empty state */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            {loading ? (
              <div className="text-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mx-auto mb-4" />
                <p className="text-slate-500">Loading students...</p>
              </div>
            ) : students.length > 0 ? (
              <>
                {/* Summary */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-medium text-slate-900">
                      Class {selectedBatch} — Section {selectedSection}
                    </h3>
                    <p className="text-sm text-slate-500">{students.length} students</p>
                  </div>

                  <div className="flex items-center space-x-6">
                    <div className="text-center">
                      <div className="text-2xl font-semibold text-slate-900">{presentCount}</div>
                      <div className="text-xs text-emerald-600 flex items-center">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Present
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-semibold text-slate-900">{absentCount}</div>
                      <div className="text-xs text-rose-600 flex items-center">
                        <XCircle className="w-4 h-4 mr-1" />
                        Absent
                      </div>
                    </div>
                  </div>
                </div>

                {/* Table / list */}
                <div className="border border-slate-100 rounded-lg overflow-hidden">
                  <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-slate-50 border-b border-slate-100 text-sm text-slate-600">
                    <div className="col-span-7">Student</div>
                    <div className="col-span-5 text-right">Status</div>
                  </div>

                  <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                    {students.map((student) => (
                      <div key={student._id} className="grid grid-cols-12 gap-4 px-4 py-3 items-center">
                        <div className="col-span-7 flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-indigo-200 to-fuchsia-200 rounded-full flex items-center justify-center text-slate-900 font-medium">
                            {student.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)}
                          </div>
                          <div>
                            <div className="font-medium text-slate-900">{student.name}</div>
                            <div className="text-xs text-slate-500 font-mono">{student.rollNumber}</div>
                          </div>
                        </div>

                        <div className="col-span-5 flex items-center justify-end space-x-4">
                          <label className="inline-flex items-center cursor-pointer">
                            <input
                              type="radio"
                              name={`att-${student._id}`}
                              value="Present"
                              checked={attendance[student._id] === "Present"}
                              onChange={() => handleAttendanceChange(student._id, "Present")}
                              className="sr-only"
                            />
                            <div
                              onClick={() => handleAttendanceChange(student._id, "Present")}
                              className={`px-3 py-2 rounded-lg flex items-center space-x-2 text-sm font-medium transition ${
                                attendance[student._id] === "Present"
                                  ? "bg-emerald-600 text-white shadow"
                                  : "bg-slate-50 text-slate-700 hover:bg-emerald-50"
                              }`}
                              role="button"
                              tabIndex={0}
                            >
                              <CheckCircle className={`w-4 h-4 ${attendance[student._id] === "Present" ? "text-white" : "text-emerald-600"}`} />
                              <span>Present</span>
                            </div>
                          </label>

                          <label className="inline-flex items-center cursor-pointer">
                            <input
                              type="radio"
                              name={`att-${student._id}`}
                              value="Absent"
                              checked={attendance[student._id] === "Absent"}
                              onChange={() => handleAttendanceChange(student._id, "Absent")}
                              className="sr-only"
                            />
                            <div
                              onClick={() => handleAttendanceChange(student._id, "Absent")}
                              className={`px-3 py-2 rounded-lg flex items-center space-x-2 text-sm font-medium transition ${
                                attendance[student._id] === "Absent"
                                  ? "bg-rose-600 text-white shadow"
                                  : "bg-slate-50 text-slate-700 hover:bg-rose-50"
                              }`}
                              role="button"
                              tabIndex={0}
                            >
                              <XCircle className={`w-4 h-4 ${attendance[student._id] === "Absent" ? "text-white" : "text-rose-600"}`} />
                              <span>Absent</span>
                            </div>
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Submit */}
                <div className="mt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-3 font-medium shadow hover:from-indigo-500 hover:to-indigo-600 disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <ClipboardCheck className="w-5 h-5" />
                        Submit Attendance
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <Users className="w-14 h-14 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No students found</h3>
                <p className="text-sm text-slate-500">
                  Choose a class and section to load students.
                </p>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
