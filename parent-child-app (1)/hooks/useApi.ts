import { useEffect, useState } from "react"
import { parentAPI, childAPI, transactionAPI, goalAPI, alertAPI } from "@/lib/api"

interface UseFetchChildrenReturn {
  children: any[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useFetchChildren(parentId: number | null): UseFetchChildrenReturn {
  const [children, setChildren] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchChildren = async () => {
    if (!parentId) return

    setLoading(true)
    setError(null)
    try {
      const data = await parentAPI.getChildren(parentId)
      setChildren(data)
    } catch (err: any) {
      setError(err.message)
      console.error("Error fetching children:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchChildren()
  }, [parentId])

  return { children, loading, error, refetch: fetchChildren }
}

interface UseFetchChildDataReturn {
  profile: any
  transactions: any[]
  goals: any[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useFetchChildData(childId: number | null): UseFetchChildDataReturn {
  const [profile, setProfile] = useState<any>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [goals, setGoals] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    if (!childId) return

    setLoading(true)
    setError(null)
    try {
      const [profileData, transactionsData, goalsData] = await Promise.all([
        childAPI.getProfile(childId),
        childAPI.getTransactions(childId),
        childAPI.getGoals(childId),
      ])

      setProfile(profileData)
      setTransactions(transactionsData)
      setGoals(goalsData)
    } catch (err: any) {
      setError(err.message)
      console.error("Error fetching child data:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [childId])

  return { profile, transactions, goals, loading, error, refetch: fetchData }
}

interface UseFetchParentDataReturn {
  profile: any
  children: any[]
  notifications: any[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useFetchParentData(parentId: number | null): UseFetchParentDataReturn {
  const [profile, setProfile] = useState<any>(null)
  const [children, setChildren] = useState<any[]>([])
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    if (!parentId) return

    setLoading(true)
    setError(null)
    try {
      const [profileData, childrenData, notificationsData] = await Promise.all([
        parentAPI.getProfile(parentId),
        parentAPI.getChildren(parentId),
        alertAPI.getParentNotifications(parentId),
      ])

      setProfile(profileData)
      setChildren(childrenData)
      setNotifications(notificationsData)
    } catch (err: any) {
      setError(err.message)
      console.error("Error fetching parent data:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [parentId])

  return { profile, children, notifications, loading, error, refetch: fetchData }
}
