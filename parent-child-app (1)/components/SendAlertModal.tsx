'use client'

import { useState } from 'react'

export default function SendAlertModal({ onClose, onSave, childName = 'zyad' }) {
  const [message, setMessage] = useState('')
  const [selectedQuick, setSelectedQuick] = useState(null)

  const quickAlerts = [
    'You exceeded your limit',
    'Please reduce spending',
    'Good job saving!',
    'Check your balance',
  ]

  const handleQuickSelect = (alert) => {
    setMessage(alert)
    setSelectedQuick(alert)
  }

  const handleSend = () => {
    if (message.trim()) {
      onSave(message)
    }
  }

  return (
    <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Send Alert</h2>
            <p className="text-sm text-gray-600">to {childName}</p>
          </div>
          <button onClick={onClose} className="text-2xl text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>

        {/* Quick Alerts */}
        <div className="mb-6">
          <p className="text-sm font-semibold text-gray-800 mb-3">Quick Alerts</p>
          <div className="space-y-2">
            {quickAlerts.map((alert, i) => (
              <button
                key={i}
                onClick={() => handleQuickSelect(alert)}
                className={`w-full p-3 rounded-lg text-sm font-semibold text-left transition ${
                  selectedQuick === alert
                    ? 'bg-blue-100 text-blue-700 border-2 border-blue-500'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent'
                }`}
              >
                {alert}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Message */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-800 mb-2">Custom Message</label>
          <textarea
            value={message}
            onChange={(e) => {
              setMessage(e.target.value)
              setSelectedQuick(null)
            }}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-400 resize-none"
            placeholder="Write a custom message..."
            rows={4}
          />
          <p className="text-xs text-gray-600 mt-1">{message.length}/160 characters</p>
        </div>

        {/* Info */}
        <div className="bg-blue-50 rounded-lg p-4 mb-6 border-l-4" style={{ borderColor: '#0052CC' }}>
          <p className="text-sm text-blue-700">
            This alert will be sent to {childName}'s device as a push notification.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-lg font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={!message.trim()}
            className="flex-1 py-3 rounded-lg font-semibold text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: '#0052CC' }}
          >
            Send Alert
          </button>
        </div>
      </div>
    </div>
  )
}
