"use client"

export default function ChildLogoutModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-lg">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Logout</h2>
        <p className="text-gray-700 mb-1">Are you sure you want to log out?</p>
        <p className="text-sm text-gray-600 mb-6">You will return to the login screen.</p>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-xl font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 rounded-xl font-semibold text-white transition-colors hover:shadow-lg"
            style={{ backgroundColor: "#E91E63" }}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}
