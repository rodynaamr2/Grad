"use client"

import { useState } from "react"
import ParentDashboard from "@/components/ParentDashboard"
import ChildDashboard from "@/components/ChildDashboard"
import LoginPage from "@/components/LoginPage"

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userType, setUserType] = useState<"parent" | "child" | null>(null)
  const [loggedInUserId, setLoggedInUserId] = useState<number | null>(null)
  const [selectedChildForChild, setSelectedChildForChild] = useState<{ id: number; name?: string } | null>(null)

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      {!isLoggedIn ? (
        <LoginPage
          onLogin={(role: "parent" | "child", credentials) => {
            // Here you would validate credentials with your backend
            setUserType(role)
            setIsLoggedIn(true)
            setLoggedInUserId(credentials.userId)
            // Store user info in session/state
            localStorage.setItem("userId", credentials.userId.toString())
            localStorage.setItem("userName", credentials.userName)
            localStorage.setItem("userRole", role)
            
            if (role === "child") {
              setSelectedChildForChild({
                id: credentials.userId,
                name: credentials.userName,
              })
            }
          }}
        />
      ) : (
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden" style={{ aspectRatio: "9/16" }}>
          <div className="h-full overflow-y-auto">
            {userType === "parent" ? (
              <ParentDashboard parentId={loggedInUserId} onLogout={() => {
                localStorage.removeItem("userId")
                localStorage.removeItem("userName")
                localStorage.removeItem("userRole")
                setLoggedInUserId(null)
                setUserType(null)
                setIsLoggedIn(false)
              }} />
            ) : (
              <ChildDashboard selectedChild={selectedChildForChild} onLogout={() => {
                localStorage.removeItem("userId")
                localStorage.removeItem("userName")
                localStorage.removeItem("userRole")
                setLoggedInUserId(null)
                setSelectedChildForChild(null)
                setUserType(null)
                setIsLoggedIn(false)
              }} />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
