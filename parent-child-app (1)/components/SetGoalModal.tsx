"use client"

import { useState } from "react"

export default function SetGoalModal({ onClose, onSave, existingGoal = null }) {
  const [goalName, setGoalName] = useState(existingGoal?.name || "")
  const [targetAmount, setTargetAmount] = useState(existingGoal?.target || "")
  const [startDate, setStartDate] = useState(existingGoal?.startDate || "")
  const [endDate, setEndDate] = useState(existingGoal?.endDate || "")

  const handleSave = () => {
    if (goalName && targetAmount && startDate) {
      onSave({
        name: goalName,
        target: parseFloat(targetAmount),
        startDate,
        endDate,
      })
    }
  }

  return (
    <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto shadow-lg">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Set Goal</h2>
          <p className="text-sm text-gray-600 mt-1">What are you saving for?</p>
        </div>

        {/* Form */}
        <div className="space-y-4 mb-6">
          {/* Goal Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Goal Name</label>
            <input
              type="text"
              placeholder="e.g., PlayStation 5"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
              style={{ focusRing: "#0052CC" }}
            />
          </div>

          {/* Target Amount */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Target Amount ($)</label>
            <input
              type="number"
              placeholder="e.g., 500"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
            />
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">End Date (Optional)</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 rounded-xl font-semibold text-white transition-colors hover:shadow-lg"
            style={{ backgroundColor: "#0052CC" }}
          >
            Save Goal
          </button>
        </div>
      </div>
    </div>
  )
}
