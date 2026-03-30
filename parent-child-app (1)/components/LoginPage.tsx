"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, Baby, AlertCircle } from "lucide-react"
import { authAPI } from "@/lib/api"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface LoginPageProps {
  onLogin: (userType: "parent" | "child", credentials: { email: string; password: string; userId: number; userName: string }) => void
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [authMode, setAuthMode] = useState<"login" | "signup">("login")
  const [userRole, setUserRole] = useState<"parent" | "child">("parent")
  const [loginIdentifier, setLoginIdentifier] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [address, setAddress] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const isStrongPassword = (pwd: string) => {
    const lengthOK = pwd.length >= 6
    const hasUpper = /[A-Z]/.test(pwd)
    const hasLower = /[a-z]/.test(pwd)
    const hasDigit = /[0-9]/.test(pwd)
    const hasSymbol = /[^A-Za-z0-9]/.test(pwd)
    return lengthOK && hasUpper && hasLower && hasDigit && hasSymbol
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    try {
      if (authMode === "login") {
        // Validate login inputs
        if (!loginIdentifier || !password) {
          setError("Please fill in all fields")
          return
        }
      } else {
        // Validate signup inputs
        if (!fullName || !email || !password || !confirmPassword || !phoneNumber || !address) {
          setError("Please fill in all fields")
          return
        }
        if (password !== confirmPassword) {
          setError("Passwords do not match")
          return
        }
        if (!isStrongPassword(password)) {
          setError("Password must be at least 6 characters and include uppercase, lowercase, number, and symbol")
          return
        }
      }

      setIsLoading(true)

      if (authMode === "login") {
        // Call login API
        const response = await authAPI.login({
          username: loginIdentifier,
          password: password,
          role: userRole,
        })

        if (response.status === "success") {
          onLogin(userRole, {
            email: userRole === "parent" ? loginIdentifier : "",
            password,
            userId: response.user_id,
            userName: response.name,
          })
          setLoginIdentifier("")
          setPassword("")
        }
      } else {
        // Call signup API
        const signupData = userRole === "parent" 
          ? {
              name: fullName,
              email,
              password,
              phoneNumber,
              address,
              role: "parent",
            }
          : {
              firstname: fullName,
              username: email,
              password,
              role: "child",
            }

        const response = await authAPI.signup(signupData)

        if (response.status === "success") {
          // Auto-login after signup
          onLogin(userRole, {
            email,
            password,
            userId: response.user_id,
            userName: response.name,
          })
          setEmail("")
          setPassword("")
          setConfirmPassword("")
          setFullName("")
          setPhoneNumber("")
          setAddress("")
        }
      }
    } catch (err: any) {
      setError(err.message || "An error occurred. Please try again.")
      console.error("Auth error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
            Wally
          </CardTitle>
          <CardDescription>Teach kids financial responsibility</CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs value={authMode} onValueChange={(value: string) => setAuthMode(value as "login" | "signup")} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>

          {/* Sign In Tab */}
            <TabsContent value="login" className="space-y-4 mt-6">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Role Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">I am a:</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setUserRole("parent")}
                      className={`py-3 px-4 rounded-lg font-medium transition-all border-2 flex items-center justify-center gap-2 ${
                        userRole === "parent"
                          ? "border-blue-600 bg-blue-50 text-blue-600"
                          : "border-gray-200 bg-white text-gray-600 hover:border-blue-200"
                      }`}
                    >
                      <Users className="w-4 h-4" />
                      Parent
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserRole("child")}
                      className={`py-3 px-4 rounded-lg font-medium transition-all border-2 flex items-center justify-center gap-2 ${
                        userRole === "child"
                          ? "border-green-600 bg-green-50 text-green-600"
                          : "border-gray-200 bg-white text-gray-600 hover:border-green-200"
                      }`}
                    >
                      <Baby className="w-4 h-4" />
                      Child
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {userRole === "child" ? "Child name" : "Email"}
                  </label>
                  <Input
                    type={userRole === "child" ? "text" : "email"}
                    placeholder={
                      userRole === "child" ? "Enter your username" : "your@email.com"
                    }
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    disabled={isLoading}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className={`w-full ${
                    userRole === "parent"
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                      : "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                  }`}
                  disabled={isLoading}
                >
                  {isLoading ? "Signing in..." : "Sign In"}
                </Button>

                <p className="text-xs text-center text-gray-600 mt-2">
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setAuthMode("signup")}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    Sign up
                  </button>
                </p>
              </form>
            </TabsContent>

            {/* Sign Up Tab */}
            <TabsContent value="signup" className="space-y-4 mt-6">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {userRole === "child" ? (
                <div className="text-center py-8">
                  <Baby className="w-16 h-16 mx-auto text-green-500 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Tell Your Parent!</h3>
                  <p className="text-gray-600 text-sm">
                    Parents need to create your account. Ask them to sign up as a parent and add you to their account.
                  </p>
                  <Button
                    type="button"
                    onClick={() => setUserRole("parent")}
                    variant="outline"
                    className="w-full mt-6"
                  >
                    Switch to Parent Account
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Role Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">I am a:</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setUserRole("parent")}
                        className={`py-3 px-4 rounded-lg font-medium transition-all border-2 flex items-center justify-center gap-2 ${
                          userRole === "parent"
                            ? "border-blue-600 bg-blue-50 text-blue-600"
                            : "border-gray-200 bg-white text-gray-600 hover:border-blue-200"
                        }`}
                      >
                        <Users className="w-4 h-4" />
                        Parent
                      </button>
                      <button
                        type="button"
                        onClick={() => setUserRole("child")}
                        className={`py-3 px-4 rounded-lg font-medium transition-all border-2 flex items-center justify-center gap-2 ${
                          userRole === "child"
                            ? "border-green-600 bg-green-50 text-green-600"
                            : "border-gray-200 bg-white text-gray-600 hover:border-green-200"
                        }`}
                      >
                        <Baby className="w-4 h-4" />
                        Child
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <Input
                      type="text"
                      placeholder="John Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                    <Input
                      type="tel"
                      placeholder="01xxxxxxxxx"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <Input
                      type="text"
                      placeholder="City, Street, etc."
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    disabled={isLoading}
                  >
                    {isLoading ? "Creating account..." : "Create Account"}
                  </Button>

                  <p className="text-xs text-center text-gray-600 mt-2">
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => setAuthMode("login")}
                      className="text-blue-600 hover:underline font-medium"
                    >
                      Sign in
                    </button>
                  </p>
                </form>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
  )
}
