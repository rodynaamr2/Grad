'use client'

import { useState } from 'react'

export default function EditSpendingLimitModal({ onClose, onSave, currentDailyLimit = 50, currentWeeklyLimit = 250 }) {
  const [dailyLimit, setDailyLimit] = useState(currentDailyLimit)
  const [weeklyLimit, setWeeklyLimit] = useState(currentWeeklyLimit)

  const handleSave = () => {
    onSave({ dailyLimit, weeklyLimit })
  }

  return (
    <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Edit Spending Limit</h2>
          <button onClick={onClose} className="text-2xl text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>

        {/* Current Limits Display */}
        <div className="bg-orange-50 rounded-lg p-4 mb-6 border-l-4" style={{ borderColor: '#FF8C42' }}>
          <p className="text-sm text-gray-600 mb-2">Current Limits</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-600">Daily</p>
              <p className="text-xl font-bold text-gray-800">${currentDailyLimit}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Weekly</p>
              <p className="text-xl font-bold text-gray-800">${currentWeeklyLimit}</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-4 mb-6">
          {/* Daily Limit Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Daily Limit ($)</label>
            <input
              type="number"
              value={dailyLimit}
              onChange={(e) => setDailyLimit(Number(e.target.value))}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-orange-400"
              placeholder="Enter daily limit"
            />
          </div>

          {/* Weekly Limit Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Weekly Limit ($)</label>
            <input
              type="number"
              value={weeklyLimit}
              onChange={(e) => setWeeklyLimit(Number(e.target.value))}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-orange-400"
              placeholder="Enter weekly limit"
            />
          </div>
        </div>

        {/* New Limits Preview */}
        {(dailyLimit !== currentDailyLimit || weeklyLimit !== currentWeeklyLimit) && (
          <div className="bg-green-50 rounded-lg p-4 mb-6 border-l-4" style={{ borderColor: '#00A86B' }}>
            <p className="text-sm text-gray-600 mb-2">New Limits</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-600">Daily</p>
                <p className="text-xl font-bold text-gray-800">${dailyLimit}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Weekly</p>
                <p className="text-xl font-bold text-gray-800">${weeklyLimit}</p>
              </div>
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-lg font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 rounded-lg font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: '#FF8C42' }}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  )
}
