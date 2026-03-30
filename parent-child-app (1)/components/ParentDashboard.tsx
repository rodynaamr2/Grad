"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import AddChildModal from "./AddChildModal"
import AddBalanceModal from "./AddBalanceModal"
import ViewFullReport from "./ViewFullReport"
import LogoutModal from "./LogoutModal"
import EditSpendingLimitModal from "./EditSpendingLimitModal"
import { alertAPI, childAPI, parentAPI } from "@/lib/api"

export default function ParentDashboard({ parentId, onLogout }) {
  const [currentScreen, setCurrentScreen] = useState("dashboard")
  const [showAddChildModal, setShowAddChildModal] = useState(false)
  const [showAddBalanceModal, setShowAddBalanceModal] = useState(false)
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [showEditLimitModal, setShowEditLimitModal] = useState(false)
  const [children, setChildren] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [moneyRequests, setMoneyRequests] = useState<any[]>([])
  
  // Selected child state (default to first child)
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null)

  const loadChildrenData = useCallback(async () => {
    if (!parentId) {
      setIsLoading(false)
      setLoadError("Missing parent id")
      return
    }
    setIsLoading(true)
    setLoadError("")
    try {
      const fetchedChildren = await parentAPI.getChildren(parentId)
      const enrichedChildren = await Promise.all(
        fetchedChildren.map(async (child: any) => {
          const tx = await childAPI.getTransactions(child.id)
          const recentTransactions = tx.slice(0, 5).map((t: any) => ({
            name: t.category || "Transaction",
            amount: Number(t.amount) || 0,
            status: t.status || "Unknown",
            color: Number(t.amount) < 0 ? "#FF6B35" : "#00A86B",
          }))
          return {
            id: child.id,
            name: child.firstname,
            age: child.age,
            balance: Number(child.balance) || 0,
            spendingLimit: Number(child.spending_limit) || 0,
            weeklyLimit: Number(child.spending_limit) || 0,
            recentTransactions,
            spendingData: [
              { name: "Total", value: recentTransactions.reduce((sum: number, it: any) => sum + Math.abs(it.amount), 0) },
            ],
            insights: "Track spending regularly to build good money habits.",
          }
        })
      )
      setChildren(enrichedChildren)
      setSelectedChildId((prev) => {
        if (prev && enrichedChildren.some((c) => c.id === prev)) return prev
        return enrichedChildren[0]?.id ?? null
      })
    } catch (err: any) {
      setLoadError(err.message || "Failed to load children")
    } finally {
      setIsLoading(false)
    }
  }, [parentId])

  useEffect(() => {
    loadChildrenData()
  }, [loadChildrenData])

  const fetchMoneyRequests = useCallback(async () => {
    if (!parentId) return
    try {
      const list = await alertAPI.getParentNotifications(parentId)
      const arr = Array.isArray(list) ? list : []
      setMoneyRequests(
        arr.filter((n: any) => String(n.transaction_status || "").toLowerCase() === "pending")
      )
    } catch {
      setMoneyRequests([])
    }
  }, [parentId])

  useEffect(() => {
    fetchMoneyRequests()
  }, [fetchMoneyRequests])

  const handleRespondMoneyRequest = async (n: any, action: "approve" | "reject") => {
    if (!parentId) return
    try {
      await alertAPI.respondMoneyRequest({
        parent_id: parentId,
        transaction_id: n.transaction_id,
        action,
      })
      await fetchMoneyRequests()
      await loadChildrenData()
    } catch (e: any) {
      alert(e.message || "Could not update request")
    }
  }
  
  // Get selected child data
  const selectedChild = useMemo(() => children.find(child => child.id === selectedChildId), [children, selectedChildId])
  
  // Update selected child's balance
  const updateChildBalance = (childId, amount) => {
    setChildren(children.map(child =>
      child.id === childId ? { ...child, balance: child.balance + amount } : child
    ))
  }

  const handleAddChild = (childData) => {
    if (!parentId) return
    parentAPI
      .addChild(parentId, {
        firstname: childData.name,
        age: Number(childData.age) || 10,
        gender: "unknown",
        username: childData.email,
        password_hash: childData.password,
        spending_limit: 50,
        balance: 0,
      })
      .then((newChild: any) => {
        const mapped = {
          id: newChild.id,
          name: newChild.firstname,
          age: newChild.age,
          balance: Number(newChild.balance) || 0,
          spendingLimit: Number(newChild.spending_limit) || 0,
          weeklyLimit: Number(newChild.spending_limit) || 0,
          recentTransactions: [],
          spendingData: [{ name: "Total", value: 0 }],
          insights: "New child profile created. Start adding transactions to see insights.",
        }
        setChildren((prev) => [...prev, mapped])
        setSelectedChildId(mapped.id)
        setShowAddChildModal(false)
      })
      .catch((err) => alert(err.message || "Failed to add child"))
  }

  const handleAddBalance = async (amount) => {
    if (!selectedChild) return
    try {
      const newBalance = Number(selectedChild.balance) + Number(amount)
      const updatedChild = await childAPI.updateBalance(selectedChild.id, newBalance)
      setChildren((prev) =>
        prev.map((child) =>
          child.id === selectedChild.id
            ? {
                ...child,
                balance: Number(updatedChild.balance) || newBalance,
                spendingLimit: Number(updatedChild.spending_limit) || child.spendingLimit,
              }
            : child
        )
      )
      setShowAddBalanceModal(false)
    } catch (err: any) {
      alert(err.message || "Failed to update balance")
    }
  }

  const handleLogoutConfirm = () => {
    setShowLogoutModal(false)
    onLogout()
  }

  const handleEditLimit = async ({ dailyLimit, weeklyLimit }) => {
    if (!selectedChild) return
    try {
      // Update with daily limit for now
      const updatedChild = await childAPI.updateSpendingLimit(selectedChild.id, dailyLimit)
      setChildren((prev) =>
        prev.map((child) =>
          child.id === selectedChild.id
            ? {
                ...child,
                spendingLimit: Number(updatedChild.spending_limit) || dailyLimit,
                weeklyLimit: Number(updatedChild.spending_limit) || weeklyLimit,
              }
            : child
        )
      )
      setShowEditLimitModal(false)
    } catch (err: any) {
      alert(err.message || "Failed to update spending limit")
    }
  }

  // Dashboard Screen
  if (isLoading) {
    return (
      <div className="bg-white p-6 text-center">
        <p className="text-gray-600">Loading dashboard...</p>
      </div>
    )
  }
  
  if (loadError) {
    return (
      <div className="bg-white p-6 text-center space-y-3">
        <p className="text-red-600">{loadError}</p>
        <button
          onClick={onLogout}
          className="px-4 py-2 rounded-lg font-semibold text-white"
          style={{ backgroundColor: "#E91E63" }}
        >
          Back to Login
        </button>
      </div>
    )
  }
  
  if (!children.length) {
    return (
      <div className="bg-white p-6 text-center space-y-3">
        <p className="text-gray-600">No children found for this account yet.</p>
        <button
          onClick={() => setShowAddChildModal(true)}
          className="px-4 py-2 rounded-lg font-semibold text-white"
          style={{ backgroundColor: "#E91E63" }}
        >
          Add First Child
        </button>
        {showAddChildModal && <AddChildModal onClose={() => setShowAddChildModal(false)} onSave={handleAddChild} />}
      </div>
    )
  }
  
  if (currentScreen === "dashboard" && selectedChild) {
    return (
      <div className="bg-white">
        {/* Header */}
        <div className="p-6 text-white" style={{ backgroundColor: "#E91E63" }}>
          <h1 className="text-2xl font-bold">Parent Dashboard</h1>
          <p className="text-sm opacity-90">Monitoring {selectedChild.name}</p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 pb-20">
          {moneyRequests.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
              <h3 className="font-bold text-gray-800">Money requests</h3>
              <p className="text-xs text-gray-600">Approve to add the amount to your child&apos;s balance.</p>
              {moneyRequests.map((n) => (
                <div
                  key={n.id}
                  className="flex flex-col gap-2 bg-white rounded-lg p-3 border border-amber-100"
                >
                  <p className="text-sm text-gray-800">
                    <span className="font-semibold">{n.child_name}</span> requested{" "}
                    <span className="font-bold text-amber-700">
                      ${Number(n.transaction_amount || 0).toFixed(2)}
                    </span>
                    {n.transaction_category ? (
                      <span className="text-gray-600"> · {n.transaction_category}</span>
                    ) : null}
                  </p>
                  {n.message && <p className="text-xs text-gray-500">{n.message}</p>}
                  <div className="flex gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => handleRespondMoneyRequest(n, "approve")}
                      className="flex-1 py-2 rounded-lg font-semibold text-white"
                      style={{ backgroundColor: "#00A86B" }}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRespondMoneyRequest(n, "reject")}
                      className="flex-1 py-2 rounded-lg font-semibold text-gray-700 bg-gray-200"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Your Children Section */}
          <div>
            <h3 className="font-bold text-gray-800 mb-3">Your Children</h3>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {children.map((child) => (
                <div
                  key={child.id}
                  onClick={() => setSelectedChildId(child.id)}
                  className={`rounded-lg p-3 border-2 cursor-pointer transition-all ${
                    selectedChildId === child.id
                      ? "border-4 bg-pink-50"
                      : "border-2 bg-gray-50"
                  }`}
                  style={{
                    borderColor: selectedChildId === child.id ? "#E91E63" : "#E91E63",
                    backgroundColor: selectedChildId === child.id ? "#FCE4EC" : "#F9FAFB",
                  }}
                >
                  <p className="font-semibold text-gray-800">{child.name}</p>
                  <p className="text-lg font-bold" style={{ color: "#E91E63" }}>
                    ${child.balance.toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-600">Limit: ${child.spendingLimit}</p>
                </div>
              ))}
            </div>
            <button
              onClick={() => setShowAddChildModal(true)}
              className="w-full py-3 rounded-xl font-semibold text-white mb-3"
              style={{ backgroundColor: "#E91E63" }}
            >
              + Add Child
            </button>
          </div>

          {/* Balance Overview */}
          <div className="bg-gradient-to-r from-orange-400 to-orange-500 rounded-2xl p-6 text-white">
            <p className="text-sm opacity-90">{selectedChild.name}'s Balance</p>
            <h2 className="text-4xl font-bold">${selectedChild.balance.toFixed(2)}</h2>
            <p className="text-xs opacity-75 mt-2">Updated today</p>
          </div>

          {/* Spending Breakdown */}
          <div className="bg-gray-50 rounded-2xl p-4">
            <h3 className="font-bold text-gray-800 mb-4">Spending Breakdown</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={selectedChild.spendingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#E91E63" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Transactions */}
          <div>
            <h3 className="font-bold text-gray-800 mb-3">Recent Transactions</h3>
            <div className="space-y-2">
              {selectedChild.recentTransactions.map((tx, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-gray-800">{tx.name}</p>
                    <p className="text-xs text-gray-500">{tx.status}</p>
                  </div>
                  <p className="font-bold" style={{ color: tx.color }}>
                    ${tx.amount.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* AI Insights */}
          <div className="bg-blue-50 rounded-2xl p-4 border-l-4" style={{ borderColor: "#0052CC" }}>
            <h3 className="font-bold text-gray-800 mb-2">AI Insights</h3>
            <p className="text-sm text-gray-700">{selectedChild.insights}</p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <button
              onClick={() => setShowAddBalanceModal(true)}
              className="w-full py-3 rounded-xl font-semibold text-white"
              style={{ backgroundColor: "#00A86B" }}
            >
              Add Balance
            </button>
            <button
              onClick={() => setShowEditLimitModal(true)}
              className="w-full py-3 rounded-xl font-semibold text-white"
              style={{ backgroundColor: "#FF8C42" }}
            >
              Edit Spending Limit
            </button>
            <button
              onClick={() => setCurrentScreen("report")}
              className="w-full py-3 rounded-xl font-semibold text-white transition-all hover:shadow-lg"
              style={{ backgroundColor: "#0052CC" }}
            >
              View Full Report
            </button>
            <button
              onClick={() => setShowLogoutModal(true)}
              className="w-full py-3 rounded-xl font-semibold text-gray-700 bg-gray-200"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Modals */}
        {showAddChildModal && (
          <AddChildModal onClose={() => setShowAddChildModal(false)} onSave={handleAddChild} />
        )}
        {showAddBalanceModal && (
          <AddBalanceModal
            currentBalance={selectedChild.balance}
            childName={selectedChild.name}
            onClose={() => setShowAddBalanceModal(false)}
            onSave={handleAddBalance}
          />
        )}
        {showEditLimitModal && (
          <EditSpendingLimitModal
            onClose={() => setShowEditLimitModal(false)}
            onSave={handleEditLimit}
            currentDailyLimit={selectedChild.spendingLimit}
            currentWeeklyLimit={selectedChild.weeklyLimit}
          />
        )}
        {showLogoutModal && <LogoutModal onConfirm={handleLogoutConfirm} onCancel={() => setShowLogoutModal(false)} />}
      </div>
    )
  }

  // Report Screen
  if (currentScreen === "report" && selectedChild) {
    return (
      <ViewFullReport 
        selectedChild={selectedChild}
        parentId={parentId}
        onClose={() => setCurrentScreen("dashboard")} 
      />
    )
  }
}
