"use client"

import { useState } from "react"

export default function AddChildModal({ onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    email: "",
    password: "",
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSave = () => {
    console.log("Form data:", formData); // Debug log

    if (!formData.name.trim() || String(formData.age).trim() === "" || !formData.email.trim() || !formData.password.trim()) {
      alert("Please fill in all fields")
      return
    }

    // Password validation - match backend requirements
    const hasLower = /[a-z]/.test(formData.password)
    const hasUpper = /[A-Z]/.test(formData.password)
    const hasDigit = /\d/.test(formData.password)
    const hasSpecial = /[^a-zA-Z\d]/.test(formData.password)
    
    if (formData.password.length < 6 || !hasLower || !hasUpper || !hasDigit || !hasSpecial) {
      alert("Password must be at least 6 characters and include uppercase, lowercase, number, and symbol")
      return
    }

    onSave(formData)
    setFormData({ name: "", age: "", email: "", password: "" })
  }

  return (
    <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto shadow-lg">
        {/* Header */}
        <div className="p-4 rounded-lg mb-4" style={{ backgroundColor: "#E91E63" }}>
          <h2 className="text-xl font-bold text-white">Add Child</h2>
          <p className="text-sm text-white opacity-90">Create a child profile</p>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Child Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter child's name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Age</label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              placeholder="Enter age"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Child Email (for login)</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Child Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
              autoComplete="new-password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-6 space-y-2 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2 rounded-lg font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: "#E91E63" }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}
