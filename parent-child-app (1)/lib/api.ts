const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001/api"

interface LoginCredentials {
  username: string
  password: string
  role: "parent" | "child"
}

interface LoginResponse {
  status: string
  role: "parent" | "child"
  user_id: number
  name: string
}

interface ChildData {
  id: number
  firstname: string
  age: number
  balance: number
  spending_limit: number
  username: string
  parent_id: number
}

interface ParentData {
  id: number
  name: string
  email: string
  phoneNumber: string
  address: string
  date_joined: string
}

interface TransactionData {
  id: number
  amount: number
  category: string
  merchant_id?: number
  timestamp: string
  status: string
  child_id: number
}

interface GoalData {
  id: number
  goal_name: string
  target_amount: number
  saved_amount: number
  start_date: string
  end_date: string
  status: string
  child_id: number
}

interface AIRecommendation {
  child_id: number
  goal_amount: number
  goal_category?: string
  cluster: number
  cluster_label: string
  actions: Array<{
    action_type: string
    category?: string
    recommended?: string
    avg_price?: number
    monthly_saving: number
    months_to_goal: number
    message: string
    merchant?: string
    weekly_cost?: number
    current_monthly?: number
    reduce_by?: number
    child_monthly?: number
    cluster_avg?: number
  }>
}

// Auth API
export const authAPI = {
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await fetch(`${API_BASE_URL}/users/login/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Login failed")
    }

    return response.json()
  },

  signup: async (data: any): Promise<LoginResponse> => {
    const response = await fetch(`${API_BASE_URL}/users/signup/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Signup failed")
    }

    return response.json()
  },
}

// Parent API
export const parentAPI = {
  getProfile: async (parentId: number): Promise<ParentData> => {
    const response = await fetch(`${API_BASE_URL}/users/parents/${parentId}/`)
    if (!response.ok) throw new Error("Failed to fetch parent profile")
    return response.json()
  },

  getChildren: async (parentId: number): Promise<ChildData[]> => {
    const response = await fetch(`${API_BASE_URL}/users/children/?parent_id=${parentId}`)
    if (!response.ok) throw new Error("Failed to fetch children")
    const data = await response.json()
    return data.results || data
  },

  updateProfile: async (parentId: number, data: any): Promise<ParentData> => {
    const response = await fetch(`${API_BASE_URL}/users/parents/${parentId}/`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error("Failed to update parent profile")
    return response.json()
  },

  addChild: async (parentId: number, childData: any): Promise<ChildData> => {
    console.log("Sending child data:", { ...childData, parent: parentId })
    const response = await fetch(`${API_BASE_URL}/users/children/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...childData,
        parent: parentId,
      }),
    })
    if (!response.ok) {
      const error = await response.json()
      console.error("API Error response:", error)
      const firstField = Object.keys(error || {})[0]
      const fieldMessage = firstField ? error[firstField]?.[0] : null
      throw new Error(fieldMessage || error.error || "Failed to add child")
    }
    return response.json()
  },

  updateChild: async (childId: number, data: any): Promise<ChildData> => {
    const response = await fetch(`${API_BASE_URL}/users/children/${childId}/`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error("Failed to update child")
    return response.json()
  },
}

// Child API
export const childAPI = {
  getProfile: async (childId: number): Promise<ChildData> => {
    const response = await fetch(`${API_BASE_URL}/users/children/${childId}/`)
    if (!response.ok) throw new Error("Failed to fetch child profile")
    return response.json()
  },

  getTransactions: async (childId: number): Promise<TransactionData[]> => {
    const response = await fetch(`${API_BASE_URL}/transactions/transactions/?child_id=${childId}`)
    if (!response.ok) throw new Error("Failed to fetch transactions")
    const data = await response.json()
    return data.results || data
  },

  getGoals: async (childId: number): Promise<GoalData[]> => {
    const response = await fetch(`${API_BASE_URL}/goals/goals/?child_id=${childId}`)
    if (!response.ok) throw new Error("Failed to fetch goals")
    const data = await response.json()
    return data.results || data
  },

  updateBalance: async (childId: number, amount: number): Promise<ChildData> => {
    const response = await fetch(`${API_BASE_URL}/users/children/${childId}/`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ balance: amount }),
    })
    if (!response.ok) throw new Error("Failed to update balance")
    return response.json()
  },

  updateSpendingLimit: async (childId: number, limit: number): Promise<ChildData> => {
    const response = await fetch(`${API_BASE_URL}/users/children/${childId}/`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ spending_limit: limit }),
    })
    if (!response.ok) throw new Error("Failed to update spending limit")
    return response.json()
  },
}

// Transaction API
export const transactionAPI = {
  getAll: async (childId?: number): Promise<TransactionData[]> => {
    const query = childId ? `?child_id=${childId}` : ""
    const response = await fetch(`${API_BASE_URL}/transactions/transactions/${query}`)
    if (!response.ok) throw new Error("Failed to fetch transactions")
    const data = await response.json()
    return data.results || data
  },

  create: async (transactionData: any): Promise<TransactionData> => {
    const response = await fetch(`${API_BASE_URL}/transactions/transactions/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(transactionData),
    })
    if (!response.ok) {
      const error = await response.json()
      const firstField = Object.keys(error || {})[0]
      const fieldMessage = firstField ? error[firstField]?.[0] : null
      throw new Error(fieldMessage || error.error || "Failed to create transaction")
    }
    return response.json()
  },
}

// Goal API
export const goalAPI = {
  getAll: async (childId?: number): Promise<GoalData[]> => {
    const query = childId ? `?child_id=${childId}` : ""
    const response = await fetch(`${API_BASE_URL}/goals/goals/${query}`)
    if (!response.ok) throw new Error("Failed to fetch goals")
    const data = await response.json()
    return data.results || data
  },

  create: async (goalData: any): Promise<GoalData> => {
    const response = await fetch(`${API_BASE_URL}/goals/goals/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(goalData),
    })
    if (!response.ok) {
      const error = await response.json()
      const firstField = Object.keys(error || {})[0]
      const fieldMessage = firstField ? error[firstField]?.[0] : null
      throw new Error(fieldMessage || error.error || "Failed to create goal")
    }
    return response.json()
  },

  update: async (goalId: number, data: any): Promise<GoalData> => {
    const response = await fetch(`${API_BASE_URL}/goals/goals/${goalId}/`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      const error = await response.json()
      const firstField = Object.keys(error || {})[0]
      const fieldMessage = firstField ? error[firstField]?.[0] : null
      throw new Error(fieldMessage || error.error || "Failed to update goal")
    }
    return response.json()
  },
}

// Alert API
export const alertAPI = {
  getAlerts: async (parentId?: number, childId?: number) => {
    let query = ""
    if (parentId) query += `parent_id=${parentId}`
    if (childId) query += `${query ? "&" : ""}child_id=${childId}`

    const response = await fetch(`${API_BASE_URL}/alerts/${query ? "?" + query : ""}`)
    if (!response.ok) throw new Error("Failed to fetch alerts")
    const data = await response.json()
    return data.results || data
  },

  getParentNotifications: async (parentId: number) => {
    const response = await fetch(`${API_BASE_URL}/alerts/parent-notifications/?parent_id=${parentId}`)
    if (!response.ok) throw new Error("Failed to fetch notifications")
    const data = await response.json()
    return data.results || data
  },

  getChildNotifications: async (childId: number) => {
    const response = await fetch(`${API_BASE_URL}/alerts/child-notifications/?child_id=${childId}`)
    if (!response.ok) throw new Error("Failed to fetch notifications")
    const data = await response.json()
    return data.results || data
  },

  requestMoney: async (data: { child_id: number; amount: number; reason: string }) => {
    const response = await fetch(`${API_BASE_URL}/alerts/request-money/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.error || "Failed to send money request")
    }
    return response.json()
  },

  respondMoneyRequest: async (data: {
    parent_id: number
    transaction_id: number
    action: "approve" | "reject"
  }) => {
    const response = await fetch(`${API_BASE_URL}/alerts/respond-money-request/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.error || "Failed to update request")
    }
    return response.json()
  },

  sendAlert: async (data: { parent_id: number; child_id: number; message: string }) => {
    const response = await fetch(`${API_BASE_URL}/alerts/send-alert/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.error || "Failed to send alert")
    }
    return response.json()
  },
}

// AI API
export const aiAPI = {
  getRecommendations: async (data: {
    child_id: number
    goal_amount: number
    goal_category?: string
  }): Promise<AIRecommendation> => {
    const response = await fetch(`${API_BASE_URL}/ai/recommendations/get_recommendations/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to get recommendations")
    }

    return response.json()
  },
}

// Spending Analysis API
export const spendingAPI = {
  getAnalysis: async (child_id: number, days: number = 30) => {
    const response = await fetch(`${API_BASE_URL}/transactions/transactions/spending_analysis/?child_id=${child_id}&days=${days}`)

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to get spending analysis")
    }

    return response.json()
  },
}
