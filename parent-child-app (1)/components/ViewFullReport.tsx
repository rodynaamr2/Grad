"use client"

import { useState } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import BlockCardModal from "./BlockCardModal"
import SendAlertModal from "./SendAlertModal"
import { alertAPI } from "@/lib/api"

const spendingData = [
  { name: "Food", value: 45 },
  { name: "Entertainment", value: 30 },
  { name: "Transport", value: 25 },
  { name: "Shopping", value: 20 },
  { name: "Other", value: 10 },
]

const COLORS = ["#E91E63", "#FF8C42", "#00A86B", "#A8D8EA", "#0052CC"]

export default function ViewFullReport({ selectedChild, parentId, onClose }) {
  const [showBlockCard, setShowBlockCard] = useState(false)
  const [showSendAlert, setShowSendAlert] = useState(false)
  const [cardStatus, setCardStatus] = useState("Active")

  const handleBlockCard = async (status) => {
    if (!selectedChild?.id || !parentId) {
      setCardStatus(status)
      setShowBlockCard(false)
      return
    }

    const action = status === "Blocked" ? "blocked" : "unblocked"
    const message = `Your card has been ${action} by your parent.`

    try {
      await alertAPI.sendAlert({
        parent_id: parentId,
        child_id: selectedChild.id,
        message,
      })
      setCardStatus(status)
      setShowBlockCard(false)
      setShowSendAlert(false)
      alert(`Card ${action} and child notified.`)
    } catch (err) {
      console.error("Failed to create block notification:", err)
      alert("Failed to notify child about card status.")
      setCardStatus(status)
      setShowBlockCard(false)
    }
  }

  const handleSendAlert = async (message) => {
    if (!selectedChild?.id || !parentId) return
    try {
      await alertAPI.sendAlert({
        parent_id: parentId,
        child_id: selectedChild.id,
        message,
      })
      setShowSendAlert(false)
    } catch (err) {
      console.error("Failed to send alert:", err)
      alert("Failed to send alert")
    }
  }

  const handleExportReport = ({ format, timeRange }) => {
    console.log("[v0] Exporting report:", { format, timeRange })
  }
  return (
    <div className="bg-white">
      {/* Header */}
      <div className="sticky top-0 bg-white p-4 border-b border-gray-200 flex justify-between items-center z-10">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Full Report</h1>
          <p className="text-sm text-gray-600">{selectedChild?.name}'s Financial Summary</p>
        </div>
        <button
          onClick={onClose}
          className="text-2xl text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6 pb-20">
        {/* Child Profile */}
        <div className="bg-gradient-to-r from-pink-500 to-pink-600 rounded-2xl p-6 text-white">
          <h2 className="text-3xl font-bold">{selectedChild?.name}</h2>
          <p className="text-sm opacity-90">Age: {selectedChild?.age} years old</p>
        </div>

        {/* Balance Overview */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-orange-100 rounded-lg p-4">
            <p className="text-xs text-gray-600 mb-1">Current Balance</p>
            <p className="text-2xl font-bold" style={{ color: "#FF8C42" }}>
              ${selectedChild?.balance.toFixed(2)}
            </p>
          </div>
          <div className="bg-blue-100 rounded-lg p-4">
            <p className="text-xs text-gray-600 mb-1">Daily Limit</p>
            <p className="text-2xl font-bold" style={{ color: "#0052CC" }}>
              ${selectedChild?.spendingLimit.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Weekly Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-teal-100 rounded-lg p-4">
            <p className="text-xs text-gray-600 mb-1">Weekly Limit</p>
            <p className="text-2xl font-bold" style={{ color: "#00A86B" }}>
              ${selectedChild?.spendingLimit.toFixed(2)}
            </p>
          </div>
          <div className="bg-pink-100 rounded-lg p-4">
            <p className="text-xs text-gray-600 mb-1">Spent This Week</p>
            <p className="text-2xl font-bold" style={{ color: "#E91E63" }}>
              $120.50
            </p>
          </div>
        </div>

        {/* Savings Goal */}
        <div className="bg-gray-50 rounded-2xl p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-800">Savings Goal</h3>
            <span className="text-sm font-semibold text-gray-600">75%</span>
          </div>
          <div className="w-full bg-gray-300 rounded-full h-3">
            <div className="bg-gradient-to-r from-pink-500 to-orange-400 h-3 rounded-full" style={{ width: "75%" }}></div>
          </div>
          <p className="text-xs text-gray-600 mt-2">PlayStation 5: $750 / $1000</p>
        </div>

        {/* Spending by Category */}
        <div className="bg-gray-50 rounded-2xl p-4">
          <h3 className="font-bold text-gray-800 mb-4">Spending by Category</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={selectedChild?.spendingData || spendingData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {(selectedChild?.spendingData || spendingData).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {(selectedChild?.spendingData || spendingData).map((item, i) => (
              <div key={i} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }}></div>
                  <span className="text-gray-700">{item.name}</span>
                </div>
                <span className="font-semibold text-gray-800">${item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div>
          <h3 className="font-bold text-gray-800 mb-3">Recent Transactions</h3>
          <div className="space-y-2">
            {selectedChild?.recentTransactions && selectedChild.recentTransactions.length > 0 ? (
              selectedChild.recentTransactions.map((tx, i) => (
                <div key={i} className="p-3 bg-gray-100 rounded-lg">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-semibold text-gray-800">{tx.name}</p>
                    <p className="font-bold text-red-500">${Math.abs(tx.amount).toFixed(2)}</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <span
                      className="text-xs px-2 py-1 rounded-full text-white font-semibold"
                      style={{ backgroundColor: tx.status === "Approved" ? "#00A86B" : "#FF6B35" }}
                    >
                      {tx.status}
                    </span>
                    <span className="text-xs text-gray-600">Today</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-600 text-sm">No recent transactions</p>
            )}
          </div>
        </div>

        {/* AI Insights & Alerts */}
        <div className="bg-blue-50 rounded-2xl p-4 border-l-4" style={{ borderColor: "#0052CC" }}>
          <h3 className="font-bold text-gray-800 mb-3">Alerts & Insights</h3>
          <div className="space-y-2">
            <div className="text-sm text-gray-700">⚠️ Spending increased 15% this week compared to last week</div>
            <div className="text-sm text-gray-700">⚠️ Unusual transaction detected: Gaming Store purchase</div>
            <div className="text-sm text-gray-700">✓ Entertainment category is within normal behavior</div>
          </div>
        </div>

        {/* Parent Actions */}
        <div className="space-y-2">
          <button
            onClick={() => setShowBlockCard(true)}
            className="w-full py-3 rounded-xl font-semibold text-white"
            style={{ backgroundColor: "#E91E63" }}
          >
            Block Card
          </button>
          <button
            onClick={() => setShowSendAlert(true)}
            className="w-full py-3 rounded-xl font-semibold text-white"
            style={{ backgroundColor: "#0052CC" }}
          >
            Send Alert
          </button>

        </div>
      </div>

      {/* Modals */}
      {showBlockCard && (
        <BlockCardModal onClose={() => setShowBlockCard(false)} onSave={handleBlockCard} cardStatus={cardStatus} />
      )}
      {showSendAlert && (
        <SendAlertModal onClose={() => setShowSendAlert(false)} onSave={handleSendAlert} childName={selectedChild?.name} />
      )}
    </div>
  )
}
