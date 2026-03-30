"use client"

import { useState } from "react"

export default function AddBalanceModal({ currentBalance, childName, onClose, onSave }) {
  const [amount, setAmount] = useState("")
  const newBalance = currentBalance + (parseFloat(amount) || 0)

  const handleSave = () => {
    if (amount && parseFloat(amount) > 0) {
      onSave(parseFloat(amount))
      setAmount("")
    } else {
      alert("Please enter a valid amount")
    }
  }

  return (
    <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-lg">
        {/* Header */}
        <div className="p-4 rounded-lg mb-4" style={{ backgroundColor: "#00A86B" }}>
          <h2 className="text-xl font-bold text-white">Add Balance</h2>
          <p className="text-sm text-white opacity-90">Add funds to {childName}'s account</p>
        </div>

        {/* Current Balance */}
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <p className="text-sm text-gray-600">Current Balance</p>
          <p className="text-2xl font-bold text-gray-800">${currentBalance.toFixed(2)}</p>
        </div>

        {/* Amount Input */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Amount to Add ($)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-lg"
          />
        </div>

        {/* New Balance Preview */}
        {amount && (
          <div className="bg-teal-50 rounded-lg p-4 mb-4">
            <p className="text-sm text-gray-600">New Balance</p>
            <p className="text-2xl font-bold" style={{ color: "#00A86B" }}>
              ${newBalance.toFixed(2)}
            </p>
          </div>
        )}

        {/* Buttons */}
        <div className="space-y-2 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2 rounded-lg font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: "#00A86B" }}
          >
            Add Balance
          </button>
        </div>
      </div>
    </div>
  )
}
