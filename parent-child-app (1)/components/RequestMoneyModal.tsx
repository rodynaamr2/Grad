"use client"

import { useState } from "react"

export default function RequestMoneyModal({ onClose, onSave, childName = "Child" }) {
  const [amount, setAmount] = useState("")
  const [reason, setReason] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [amountError, setAmountError] = useState("")

  const quickReasons = ["Food", "Transport", "School", "Entertainment", "Emergency"]

  const validateAmount = (value) => {
    const numValue = parseFloat(value)
    
    if (!value || value.trim() === "") {
      return "Amount is required."
    }
    
    if (isNaN(numValue)) {
      return "Please enter a valid number."
    }
    
    if (numValue <= 0) {
      return "Please enter a valid amount greater than 0."
    }
    
    return ""
  }

  const handleAmountChange = (e) => {
    const value = e.target.value
    setAmount(value)
    
    if (value) {
      const error = validateAmount(value)
      setAmountError(error)
    } else {
      setAmountError("")
    }
  }

  const handleSend = () => {
    const error = validateAmount(amount)
    
    if (error) {
      setAmountError(error)
      return
    }
    
    const trimmedReason = reason.trim()
    if (!trimmedReason) {
      alert("Please select or enter a reason.")
      return
    }
    
    const numAmount = parseFloat(amount)
    onSave({ amount: numAmount, reason: trimmedReason })
    setSubmitted(true)
    setTimeout(() => {
      onClose()
    }, 2000)
  }

  if (submitted) {
    return (
      <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl w-full max-w-md p-8 text-center shadow-lg">
          <div className="text-5xl mb-4">✓</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Request Sent!</h2>
          <p className="text-gray-600 mb-6">Your parent will review your request shortly.</p>
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl font-semibold text-white"
            style={{ backgroundColor: "#00A86B" }}
          >
            Got It
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto shadow-lg">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Request Money</h2>
          <p className="text-sm text-gray-600 mt-1">Ask your parent for more balance</p>
        </div>

        {/* Form */}
        <div className="space-y-4 mb-6">
          {/* Amount */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Amount Requested ($)</label>
            <input
              type="number"
              placeholder="e.g., 20"
              value={amount}
              onChange={handleAmountChange}
              min="1"
              step="0.01"
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                amountError ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500"
              }`}
            />
            {amountError && (
              <p className="text-red-500 text-sm mt-2">{amountError}</p>
            )}
          </div>

          {/* Quick Reasons */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Reason</label>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {quickReasons.map((r) => (
                <button
                  key={r}
                  onClick={() => setReason(r)}
                  className={`py-2 px-3 rounded-lg text-sm font-semibold transition-all ${
                    reason === r
                      ? "text-white"
                      : "text-gray-700 bg-gray-100 hover:bg-gray-200"
                  }`}
                  style={{ backgroundColor: reason === r ? "#FF6B35" : undefined }}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Reason */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Or explain:</label>
            <textarea
              placeholder="Tell your parent why you need this..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 resize-none"
              rows={3}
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
            onClick={handleSend}
            disabled={!amount || amountError !== ""}
            className={`flex-1 py-3 rounded-xl font-semibold text-white transition-colors ${
              !amount || amountError ? "opacity-50 cursor-not-allowed" : "hover:shadow-lg"
            }`}
            style={{ backgroundColor: "#FF6B35" }}
          >
            Send Request
          </button>
        </div>
      </div>
    </div>
  )
}
