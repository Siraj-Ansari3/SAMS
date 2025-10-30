import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, CheckCircle, XCircle, Loader2, RotateCcw } from "lucide-react";
import Squares from "./Squares";

export default function AddStudent() {
  const [formData, setFormData] = useState({
    rollNumber: "",
    name: "",
    className: "",
    section: "",
  });
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [nextRollNumber, setNextRollNumber] = useState("");
  const navigate = useNavigate();

  const classOptions = ["2021", "2022", "2023", "2024", "2025"];
  const sectionOptions = ["A", "B", "C", "D"];

  useEffect(() => {
    checkAuthentication();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const fetchNextRollNumber = async () => {
      if (formData.className && formData.section) {
        try {
          const token = localStorage.getItem("token");
          if (!token) {
            setErrorMessage("Please login again");
            return;
          }

          const response = await fetch(
            `http://localhost:5000/api/students/${formData.className}/${formData.section}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (response.status === 401) {
            handleTokenExpired();
            return;
          }

          if (response.ok) {
            const students = await response.json();
            const yearCode = formData.className.slice(-2);
            let nextSequence = 1;

            if (students.length > 0) {
              const lastStudent = students[students.length - 1];
              const lastRollNumber = lastStudent.rollNumber || "";
              const sequencePart = lastRollNumber.slice(5);
              const lastSequence = parseInt(sequencePart);

              if (!isNaN(lastSequence)) {
                nextSequence = lastSequence + 1;
              }
            }

            const paddedSequence = String(nextSequence).padStart(3, "0");
            const newRollNumber = `${yearCode}SW${formData.section}${paddedSequence}`;

            setNextRollNumber(newRollNumber);
            setFormData((prev) => ({
              ...prev,
              rollNumber: newRollNumber,
            }));
          }
        } catch (error) {
          console.error("Error fetching next roll number:", error);
          setErrorMessage("Unable to fetch next roll number.");
        }
      } else {
        setNextRollNumber("");
        setFormData((prev) => ({ ...prev, rollNumber: "" }));
      }
    };

    fetchNextRollNumber();
  }, [formData.className, formData.section]);

  const checkAuthentication = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setErrorMessage("You are not logged in. Redirecting to login...");
      setTimeout(() => navigate("/"), 1800);
      return;
    }
  };

  const handleTokenExpired = () => {
    localStorage.removeItem("token");
    setErrorMessage("Session expired. Please login again.");
    setTimeout(() => navigate("/"), 2200);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (successMessage) setSuccessMessage("");
    if (errorMessage) setErrorMessage("");
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setErrorMessage("Student name is required");
      return false;
    }
    if (!formData.className) {
      setErrorMessage("Please select a class/batch");
      return false;
    }
    if (!formData.section) {
      setErrorMessage("Please select a section");
      return false;
    }

    const nameRegex = /^[A-Za-z\s]+$/;
    if (!nameRegex.test(formData.name.trim())) {
      setErrorMessage("Name should contain only letters and spaces");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    const token = localStorage.getItem("token");

    if (!token) {
      setErrorMessage("Please login first");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/students", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          className: formData.className.trim(),
          section: formData.section.trim(),
        }),
      });

      if (response.status === 401) {
        handleTokenExpired();
        return;
      }

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage(
          `Student "${data.student.name}" added successfully with Roll Number: ${data.student.rollNumber}`
        );

        setTimeout(() => {
          setFormData({
            rollNumber: "",
            name: "",
            className: "",
            section: "",
          });
          setNextRollNumber("");
          setSuccessMessage("");
        }, 4500);
      } else {
        setErrorMessage(data.message || "Failed to add student");
      }
    } catch (error) {
      console.error("Error adding student:", error);
      setErrorMessage("Network error. Please check if server is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      rollNumber: "",
      name: "",
      className: "",
      section: "",
    });
    setNextRollNumber("");
    setSuccessMessage("");
    setErrorMessage("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-slate-50 relative overflow-hidden text-slate-800">
      {/* Background squares */}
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

      <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-teal-400 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow">
              <UserPlus className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-semibold text-slate-900">Add New Student</h1>
            <p className="text-slate-500 mt-2">Register a new student to the system</p>
          </div>

          {/* Messages */}
          {successMessage && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
              <div className="flex items-center text-emerald-800">
                <CheckCircle className="w-5 h-5 text-emerald-600 mr-2" />
                <span className="text-sm">{successMessage}</span>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-lg">
              <div className="flex items-center text-rose-800">
                <XCircle className="w-5 h-5 text-rose-600 mr-2" />
                <span className="text-sm">{errorMessage}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Class / Batch
                </label>
                <select
                  name="className"
                  value={formData.className}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-slate-900 transition-colors"
                  required
                >
                  <option value="" className="text-slate-400">
                    Select Class
                  </option>
                  {classOptions.map((className) => (
                    <option key={className} value={className} className="text-slate-900">
                      Class {className}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Section
                </label>
                <select
                  name="section"
                  value={formData.section}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-slate-900 transition-colors"
                  required
                >
                  <option value="" className="text-slate-400">
                    Select Section
                  </option>
                  {sectionOptions.map((section) => (
                    <option key={section} value={section} className="text-slate-900">
                      Section {section}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {nextRollNumber && (
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-lg">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Assigned Roll Number
                </label>
                <div className="text-lg font-semibold text-slate-900 font-mono bg-white px-3 py-2 rounded-md border border-slate-200 inline-block">
                  {nextRollNumber}
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  This roll number will be automatically assigned to the student
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-slate-900 transition-colors"
                placeholder="Enter student's full name"
                required
                pattern="[A-Za-z\s]+"
                title="Name should contain only letters and spaces"
              />
            </div>

            <div className="flex space-x-4 pt-4">
              <button
                type="submit"
                disabled={loading || !formData.className || !formData.section || !formData.name}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white py-3 rounded-lg hover:from-indigo-500 hover:to-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 transition-all duration-200 font-medium flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Adding Student...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5 mr-2" />
                    Add Student
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="flex-1 bg-slate-100 text-slate-800 py-3 rounded-lg hover:bg-slate-200 transition-colors font-medium flex items-center justify-center"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Reset Form
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
