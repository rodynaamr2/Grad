"use client"

export default function LogoutModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-lg">
        {/* Header */}
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Logout</h2>
        <p className="text-gray-600 mb-4">Are you sure you want to log out?</p>

        {/* Message */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-700">You will be returned to the login screen</p>
        </div>

        {/* Buttons */}
        <div className="space-y-2 flex gap-2">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 rounded-lg font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: "#E91E63" }}
          >
            Confirm Logout
          </button>
        </div>
      </div>
    </div>
  )
}
