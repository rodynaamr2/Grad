'use client'

import { useState } from 'react'

export default function ExportReportModal({ onClose, onSave, childName = 'zyad' }) {
  const [format, setFormat] = useState('PDF')
  const [timeRange, setTimeRange] = useState('This Month')

  const formats = ['PDF', 'CSV', 'Excel']
  const timeRanges = ['Today', 'This Week', 'This Month', 'This Year']

  const handleExport = () => {
    onSave({ format, timeRange })
  }

  return (
    <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Export Report</h2>
            <p className="text-sm text-gray-600">{childName}'s Financial Report</p>
          </div>
          <button onClick={onClose} className="text-2xl text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>

        {/* Format Selection */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-800 mb-3">Select Format</label>
          <div className="space-y-2">
            {formats.map((fmt) => (
              <button
                key={fmt}
                onClick={() => setFormat(fmt)}
                className={`w-full p-3 rounded-lg text-sm font-semibold text-left transition ${
                  format === fmt
                    ? 'bg-green-100 text-green-700 border-2 border-green-500'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent'
                }`}
              >
                {fmt === 'PDF' && '📄'} {fmt === 'CSV' && '📊'} {fmt === 'Excel' && '📈'} {fmt}
              </button>
            ))}
          </div>
        </div>

        {/* Time Range Selection */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-800 mb-3">Select Time Range</label>
          <div className="space-y-2">
            {timeRanges.map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`w-full p-3 rounded-lg text-sm font-semibold text-left transition ${
                  timeRange === range
                    ? 'bg-blue-100 text-blue-700 border-2 border-blue-500'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-600 mb-2">Export Summary</p>
          <p className="text-sm font-semibold text-gray-800">
            Format: <span style={{ color: '#00A86B' }}>{format}</span>
          </p>
          <p className="text-sm font-semibold text-gray-800">
            Period: <span style={{ color: '#0052CC' }}>{timeRange}</span>
          </p>
        </div>

        {/* Info */}
        <div className="bg-green-50 rounded-lg p-4 mb-6 border-l-4" style={{ borderColor: '#00A86B' }}>
          <p className="text-sm text-green-700">
            Your report will be generated and ready to download in a few moments.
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
            onClick={handleExport}
            className="flex-1 py-3 rounded-lg font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: '#00A86B' }}
          >
            Download
          </button>
        </div>
      </div>
    </div>
  )
}
