'use client'

import { useState } from 'react'

export default function BlockCardModal({ onClose, onSave, cardStatus = 'Active' }) {
  const [status, setStatus] = useState(cardStatus)

  const handleToggle = () => {
    setStatus(status === 'Active' ? 'Blocked' : 'Active')
  }

  const handleConfirm = () => {
    onSave(status)
  }

  return (
    <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Card Management</h2>
          <button onClick={onClose} className="text-2xl text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>

        {/* Warning Message */}
        <div className="bg-red-50 rounded-lg p-4 mb-6 border-l-4 border-red-500">
          <p className="text-sm font-semibold text-red-700">⚠️ Warning</p>
          <p className="text-sm text-red-600 mt-1">
            {status === 'Active'
              ? 'Blocking this card will prevent all transactions from this child until you unblock it.'
              : 'Unblocking this card will allow transactions to resume.'}
          </p>
        </div>

        {/* Card Status Display */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6 text-center">
          <p className="text-sm text-gray-600 mb-2">Current Status</p>
          <div
            className="inline-block px-6 py-3 rounded-full font-bold text-white text-lg"
            style={{
              backgroundColor: status === 'Active' ? '#00A86B' : '#FF6B35',
            }}
          >
            {status}
          </div>
        </div>

        {/* Toggle Section */}
        <div className="bg-blue-50 rounded-lg p-6 mb-6 border-l-4" style={{ borderColor: '#0052CC' }}>
          <p className="text-sm text-gray-600 mb-4 font-semibold">Change Card Status</p>
          <button
            onClick={handleToggle}
            className="w-full py-3 rounded-lg font-semibold text-white hover:opacity-90 transition"
            style={{
              backgroundColor: status === 'Active' ? '#FF6B35' : '#00A86B',
            }}
          >
            {status === 'Active' ? 'Block Card' : 'Unblock Card'}
          </button>
        </div>

        {/* Preview */}
        {status !== cardStatus && (
          <div className="bg-yellow-50 rounded-lg p-4 mb-6 border-l-4 border-yellow-500">
            <p className="text-sm text-yellow-700">
              Status will change from <strong>{cardStatus}</strong> to <strong>{status}</strong>
            </p>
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
            onClick={handleConfirm}
            className="flex-1 py-3 rounded-lg font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: '#E91E63' }}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}
