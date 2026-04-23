"use client"

import { useEffect, useState } from "react"
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { spendingAPI } from "@/lib/api"

const COLORS = ["#0052CC", "#00A86B", "#FF6B35", "#FFA500", "#FF1493", "#8B4513"]

export default function SpendingAnalysis({ childId }: { childId: number }) {
  const [analysis, setAnalysis] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedView, setSelectedView] = useState("summary")

  useEffect(() => {
    const loadAnalysis = async () => {
      if (!childId) {
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setError("")

      try {
        const data = await spendingAPI.getAnalysis(childId, 30)
        setAnalysis(data)
      } catch (err: any) {
        setError(err.message || "Failed to load spending analysis")
      } finally {
        setIsLoading(false)
      }
    }

    loadAnalysis()
  }, [childId])

  if (isLoading) {
    return (
      <div className="bg-blue-50 rounded-2xl p-4">
        <p className="text-gray-600">Loading spending analysis...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 rounded-2xl p-4">
        <p className="text-red-600">{error}</p>
      </div>
    )
  }

  if (!analysis) {
    return null
  }

  const { summary, by_category, daily_trend, weekly_breakdown } = analysis

  return (
    <div className="space-y-4">
      {/* View Selector */}
      <div className="flex gap-2 mb-4 overflow-x-auto">
        {["summary", "category", "daily", "weekly"].map((view) => (
          <button
            key={view}
            onClick={() => setSelectedView(view)}
            className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap transition-colors ${
              selectedView === view
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {view.charAt(0).toUpperCase() + view.slice(1)}
          </button>
        ))}
      </div>

      {/* Summary View */}
      {selectedView === "summary" && (
        <div className="space-y-4">
          <h3 className="font-bold text-gray-800 mb-3">💰 Spending Summary</h3>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-blue-50 rounded-xl p-4">
              <p className="text-xs text-gray-600">Total Spent</p>
              <p className="text-2xl font-bold text-blue-600">${summary.total_spent}</p>
            </div>
            <div className="bg-green-50 rounded-xl p-4">
              <p className="text-xs text-gray-600">Avg Daily</p>
              <p className="text-2xl font-bold text-green-600">${summary.avg_daily}</p>
            </div>
            <div className="bg-orange-50 rounded-xl p-4">
              <p className="text-xs text-gray-600">Avg Transaction</p>
              <p className="text-2xl font-bold text-orange-600">${summary.avg_transaction}</p>
            </div>
            <div className="bg-purple-50 rounded-xl p-4">
              <p className="text-xs text-gray-600">Transactions</p>
              <p className="text-2xl font-bold text-purple-600">{summary.transaction_count}</p>
            </div>
          </div>

          {/* Budget Progress */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex justify-between items-center mb-3">
              <p className="font-semibold text-gray-800">Budget Used</p>
              <span className="text-sm font-bold text-gray-600">{summary.budget_used_percent.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-green-400 to-orange-500 h-3 rounded-full transition-all"
                style={{ width: `${Math.min(summary.budget_used_percent, 100)}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center mt-2 text-xs text-gray-600">
              <span>Budget: ${summary.spending_limit}</span>
              <span className="text-green-600 font-semibold">${summary.remaining_budget} remaining</span>
            </div>
          </div>
        </div>
      )}

      {/* Category View */}
      {selectedView === "category" && (
        <div className="space-y-4">
          <h3 className="font-bold text-gray-800 mb-3">📊 Spending by Category</h3>

          {/* Pie Chart */}
          {by_category.length > 0 && (
            <div className="bg-gray-50 rounded-xl p-4 flex justify-center">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={by_category}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {by_category.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Category List */}
          <div className="space-y-2">
            {by_category.map((item: any, index: number) => (
              <div key={index} className="bg-white rounded-lg p-3 border border-gray-200">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    ></div>
                    <span className="font-semibold text-gray-800">{item.category}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-700">${item.amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex-1 bg-gray-200 rounded-full h-2 mr-3">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: COLORS[index % COLORS.length],
                      }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-600">{item.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Daily Trend View */}
      {selectedView === "daily" && (
        <div className="space-y-4">
          <h3 className="font-bold text-gray-800 mb-3">📈 Daily Spending Trend</h3>

          {daily_trend.length > 0 && (
            <div className="bg-gray-50 rounded-xl p-4 overflow-x-auto">
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={daily_trend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#0052CC"
                    strokeWidth={2}
                    dot={{ fill: "#0052CC", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Weekly Breakdown View */}
      {selectedView === "weekly" && (
        <div className="space-y-4">
          <h3 className="font-bold text-gray-800 mb-3">📆 Weekly Breakdown</h3>

          {weekly_breakdown.length > 0 && (
            <div className="bg-gray-50 rounded-xl p-4 overflow-x-auto">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={weekly_breakdown}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="amount" fill="#0052CC" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
