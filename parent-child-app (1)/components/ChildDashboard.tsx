"use client"

import { useCallback, useEffect, useState } from "react"
import SetGoalModal from "./SetGoalModal"
import RequestMoneyModal from "./RequestMoneyModal"
import LearnAboutMoneyModal from "./LearnAboutMoneyModal"
import ChildLogoutModal from "./ChildLogoutModal"
import SpendingAnalysis from "./SpendingAnalysis"
import { alertAPI, childAPI, goalAPI, aiAPI } from "@/lib/api"

export default function ChildDashboard({ selectedChild, onLogout }) {
  const [showSetGoal, setShowSetGoal] = useState(false)
  const [showRequestMoney, setShowRequestMoney] = useState(false)
  const [showLearnMoney, setShowLearnMoney] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [goal, setGoal] = useState<any>(null)
  const [childData, setChildData] = useState<any>(null)
  const [recentTransactions, setRecentTransactions] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [savingGoal, setSavingGoal] = useState(false)
  const [requestingMoney, setRequestingMoney] = useState(false)
  const [alerts, setAlerts] = useState<any[]>([])
  const [recommendations, setRecommendations] = useState<any>(null)
  const [loadingRecommendations, setLoadingRecommendations] = useState(false)

  const loadDashboard = useCallback(async () => {
    if (!selectedChild?.id) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setLoadError("")

    try {
      const [profile, transactions, goals, childAlerts] = await Promise.all([
        childAPI.getProfile(selectedChild.id),
        childAPI.getTransactions(selectedChild.id),
        childAPI.getGoals(selectedChild.id),
        alertAPI.getChildNotifications(selectedChild.id),
      ])

      setChildData(profile)
      setRecentTransactions(transactions.slice(0, 5))
      setAlerts(childAlerts)
      if (goals.length > 0) {
        const latestGoal = goals[0]
        setGoal({
          id: latestGoal.id,
          name: latestGoal.goal_name,
          target: Number(latestGoal.target_amount) || 0,
          current: Number(latestGoal.saved_amount) || 0,
          startDate: latestGoal.start_date,
          endDate: latestGoal.end_date,
        })
      } else {
        setGoal(null)
      }
    } catch (err: any) {
      setLoadError(err.message || "Failed to load dashboard data")
    } finally {
      setIsLoading(false)
    }
  }, [selectedChild?.id])

  const loadRecommendations = useCallback(async () => {
    if (!selectedChild?.id || !goal) return

    setLoadingRecommendations(true)
    try {
      const recs = await aiAPI.getRecommendations({
        child_id: selectedChild.id,
        goal_amount: goal.target - goal.current,
        goal_category: goal.name, // or extract category from goal name
      })
      setRecommendations(recs)
    } catch (err: any) {
      console.error("Failed to load recommendations:", err)
      // Don't show error to user, just don't show recommendations
    } finally {
      setLoadingRecommendations(false)
    }
  }, [selectedChild?.id, goal])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  useEffect(() => {
    loadRecommendations()
  }, [loadRecommendations])

  if (!selectedChild?.id) {
    return (
      <div className="bg-white p-6 text-center">
        <p className="text-gray-600">No child selected</p>
      </div>
    )
  }
  
  if (isLoading) {
    return (
      <div className="bg-white p-6 text-center">
        <p className="text-gray-600">Loading your dashboard...</p>
      </div>
    )
  }
  
  if (loadError || !childData) {
    return (
      <div className="bg-white p-6 text-center space-y-3">
        <p className="text-red-600">{loadError || "Could not load child profile"}</p>
        <button
          onClick={onLogout}
          className="px-4 py-2 rounded-lg font-semibold text-white"
          style={{ backgroundColor: "#0052CC" }}
        >
          Back to Login
        </button>
      </div>
    )
  }

  // Calculate goal progress
  const goalProgress = goal ? (goal.current / goal.target) * 100 : 0
  const spent = recentTransactions.reduce((sum, tx) => sum + Math.abs(Number(tx.amount) || 0), 0)
  const dailySpent = spent // Simplified for demo
  const spendingLimit = Number(childData.spending_limit) || 0
  const canSpend = Math.max(0, spendingLimit - dailySpent)
  const daysSinceGoalStart = goal ? Math.floor((new Date() - new Date(goal.startDate)) / (1000 * 60 * 60 * 24)) : 0

  const handleSaveGoal = async (newGoal) => {
    if (!selectedChild?.id) return
    try {
      setSavingGoal(true)
      if (goal?.id) {
        // Update existing goal
        const updated = await goalAPI.update(goal.id, {
          goal_name: newGoal.name,
          target_amount: newGoal.target,
          saved_amount: goal.current,
          start_date: newGoal.startDate,
          end_date: newGoal.endDate || goal.endDate,
          status: "active",
          child: selectedChild.id,
        })
        setGoal({
          id: updated.id,
          name: updated.goal_name,
          target: Number(updated.target_amount) || 0,
          current: Number(updated.saved_amount) || 0,
          startDate: updated.start_date,
          endDate: updated.end_date,
        })
      } else {
        // Create new goal
        const created = await goalAPI.create({
          goal_name: newGoal.name,
          target_amount: newGoal.target,
          saved_amount: 0,
          start_date: newGoal.startDate,
          end_date: newGoal.endDate || newGoal.startDate,
          status: "active",
          child: selectedChild.id,
        })
        setGoal({
          id: created.id,
          name: created.goal_name,
          target: Number(created.target_amount) || 0,
          current: Number(created.saved_amount) || 0,
          startDate: created.start_date,
          endDate: created.end_date,
        })
      }
      setShowSetGoal(false)
    } catch (err: any) {
      alert(err.message || "Failed to save goal")
    } finally {
      setSavingGoal(false)
    }
  }

  return (
    <div className="bg-white">
      {/* Header */}
      <div className="p-6 text-white" style={{ backgroundColor: "#0052CC" }}>
        <h1 className="text-2xl font-bold">Hi, {childData.firstname || selectedChild.name || "Child"}! 👋</h1>
        <p className="text-sm opacity-90">Your money dashboard</p>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6 pb-20">
        {/* Balance Card */}
        <div className="bg-gradient-to-br from-pink-400 to-pink-500 rounded-2xl p-6 text-white">
          <p className="text-sm opacity-90">Your Balance</p>
          <h2 className="text-4xl font-bold">${(Number(childData.balance) || 0).toFixed(2)}</h2>
          <div className="flex justify-between mt-4 text-xs">
            <span>Daily Limit: ${spendingLimit.toFixed(2)}</span>
            <span>Spent: ${dailySpent.toFixed(2)}</span>
          </div>
        </div>

        {/* Alerts */}
        {alerts.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-gray-800">📢 Messages from Parent</h3>
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-white rounded-lg p-3 border border-amber-100"
              >
                <p className="text-sm text-gray-800 font-semibold">{alert.title}</p>
                <p className="text-sm text-gray-700">{alert.message}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(alert.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Saving Goal */}
        {goal ? (
          <div className="bg-gray-50 rounded-2xl p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-gray-800">Saving Goal</h3>
              <span className="text-sm font-semibold" style={{ color: "#00A86B" }}>
                {Math.round(goalProgress)}%
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-3">{goal.name}</p>
            <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
              <div
                className="bg-gradient-to-r from-orange-400 to-pink-500 h-3 rounded-full transition-all"
                style={{ width: `${Math.min(goalProgress, 100)}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mb-3">${goal.current.toFixed(2)} of ${goal.target.toFixed(2)}</p>
            <button
              onClick={() => setShowSetGoal(true)}
              className="w-full py-2 rounded-lg font-semibold text-white transition-colors hover:shadow-md"
              style={{ backgroundColor: "#00A86B" }}
            >
              Set / Update Goal
            </button>
          </div>
        ) : (
          <div className="bg-gray-50 rounded-2xl p-4">
            <h3 className="font-bold text-gray-800 mb-3">Saving Goal</h3>
            <p className="text-sm text-gray-600 mb-4">You haven't set a goal yet. Start saving for something special!</p>
            <button
              onClick={() => setShowSetGoal(true)}
              className="w-full py-2 rounded-lg font-semibold text-white transition-colors hover:shadow-md"
              style={{ backgroundColor: "#00A86B" }}
            >
              Set Goal
            </button>
          </div>
        )}

        {/* AI Recommendations */}
        {goal && recommendations && recommendations.actions && recommendations.actions.length > 0 && (
          <div className="bg-purple-50 rounded-2xl p-4">
            <h3 className="font-bold text-gray-800 mb-3">🤖 Smart Saving Tips</h3>
            <div className="space-y-3">
              {recommendations.actions.slice(0, 3).map((action, i) => (
                <div key={i} className="bg-white rounded-lg p-3 border border-purple-100">
                  <p className="text-sm text-gray-800 font-medium">{action.message}</p>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-gray-500">
                      Saves ~${action.monthly_saving.toFixed(2)}/month
                    </span>
                    <span className="text-xs font-semibold text-purple-600">
                      {action.months_to_goal} months
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Spending Analysis */}
        {selectedChild?.id && (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4">
            <SpendingAnalysis childId={selectedChild.id} />
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold" style={{ color: "#0052CC" }}>
              {daysSinceGoalStart}
            </p>
            <p className="text-xs text-gray-600">Days Saving</p>
          </div>
          <div className="bg-teal-50 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold" style={{ color: "#00A86B" }}>
              ${canSpend.toFixed(2)}
            </p>
            <p className="text-xs text-gray-600">Can Spend</p>
          </div>
        </div>

        {/* Recent Transactions */}
        <div>
          <h3 className="font-bold text-gray-800 mb-3">Recent Transactions</h3>
          <div className="space-y-2">
            {recentTransactions.length > 0 ? (
              recentTransactions.map((tx, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-gray-800">{tx.category || "Transaction"}</p>
                    <p className="text-xs text-gray-500">{tx.timestamp ? new Date(tx.timestamp).toLocaleDateString() : "Today"} - {tx.status}</p>
                  </div>
                  <p className="font-bold" style={{ color: Number(tx.amount) < 0 ? "#FF6B35" : "#00A86B" }}>
                    ${Number(tx.amount || 0).toFixed(2)}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-600">No transactions yet</p>
            )}
          </div>
        </div>

        {/* Money Tip */}
        <div className="bg-green-50 rounded-2xl p-4">
          <h3 className="font-bold text-gray-800 mb-2">💡 Money Tip</h3>
          <p className="text-sm text-gray-700">Start saving today and reach your goals faster!</p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            onClick={() => setShowRequestMoney(true)}
            className="w-full py-3 rounded-xl font-semibold text-white transition-colors hover:shadow-lg"
            style={{ backgroundColor: "#FF6B35" }}
          >
            Request Money
          </button>
          <button
            onClick={() => setShowLearnMoney(true)}
            className="w-full py-3 rounded-xl font-semibold text-white transition-colors hover:shadow-lg"
            style={{ backgroundColor: "#0052CC" }}
          >
            Learn About Money
          </button>
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full py-3 rounded-xl font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Modals */}
      {showSetGoal && (
        <SetGoalModal onClose={() => setShowSetGoal(false)} onSave={handleSaveGoal} existingGoal={goal} />
      )}
      {showRequestMoney && (
        <RequestMoneyModal
          onClose={() => setShowRequestMoney(false)}
          onSave={async (data) => {
            if (!selectedChild?.id) return
            try {
              setRequestingMoney(true)
              await alertAPI.requestMoney({
                child_id: selectedChild.id,
                amount: data.amount,
                reason: data.reason,
              })
              await loadDashboard()
            } catch (err: any) {
              alert(err.message || "Failed to send request")
            } finally {
              setRequestingMoney(false)
            }
          }}
          childName={childData.firstname || selectedChild.name || "Child"}
        />
      )}
      {showLearnMoney && <LearnAboutMoneyModal onClose={() => setShowLearnMoney(false)} />}
      {showLogoutConfirm && (
        <ChildLogoutModal onConfirm={onLogout} onCancel={() => setShowLogoutConfirm(false)} />
      )}
    </div>
  )
}
