// "use client"

// import type React from "react"
// import { useState } from "react"
// import Link from "next/link"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { useToast } from "@/hooks/use-toast"
// import { Eye, EyeOff, User, Lock, LogIn } from "lucide-react"

// const API_BASE_URL = "http://localhost:8888"
// const LOGIN_ENDPOINT = `${API_BASE_URL}/login`

// export default function LoginPage() {
//   const { toast } = useToast()
//   const [userID, setUserID] = useState("")
//   const [password, setPassword] = useState("")
//   const [loading, setLoading] = useState(false)
//   const [showPassword, setShowPassword] = useState(false)

//   const handleLogin = async (e: React.FormEvent) => {
//     e.preventDefault()
//     setLoading(true)

//     const requestBody = {
//       userID: userID.trim(),
//       Password: password.trim(),
//     }

//     console.log("Login request:", requestBody)

//     try {
//       const response = await fetch(LOGIN_ENDPOINT, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(requestBody),
//       })

//       console.log("Response status:", response.status)
//       console.log("Response headers:", response.headers)

//       if (response.ok) {
//         const data = await response.json()
//         console.log("Login successful:", data)
//         toast({
//           title: "Login Successful",
//           description: "Welcome back! You have successfully logged in.",
//         })
//         setUserID("")
//         setPassword("")
//         // Optionally redirect to dashboard
//         // router.push("/dashboard");
//       } else {
//         // Get the full error response
//         const errorText = await response.text()
//         console.log("Error response:", errorText)

//         let errorData = {}
//         try {
//           errorData = JSON.parse(errorText)
//         } catch (e) {
//           console.log("Error parsing JSON:", e)
//         }

//         toast({
//           title: "Login Failed",
//           description: errorData.message || errorText || `Server returned ${response.status}: ${response.statusText}`,
//           variant: "destructive",
//         })
//       }
//     } catch (error) {
//       console.error("Login error:", error)
//       toast({
//         title: "Connection Error",
//         description: "Unable to connect to the server. Please check your internet connection and try again.",
//         variant: "destructive",
//       })
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="flex items-center justify-center min-h-screen p-4 bg-gradient-to-br from-blue-50 via-white to-purple-50">
//       <Card className="w-full max-w-md border-0 shadow-2xl bg-white/80 backdrop-blur-sm">
//         <CardHeader className="pb-6 space-y-1 text-center">
//           <CardTitle className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
//             Welcome Back
//           </CardTitle>
//           <CardDescription className="text-gray-600">
//             Enter your credentials to access your account
//           </CardDescription>
//         </CardHeader>
//         <CardContent className="space-y-6">
//           <form onSubmit={handleLogin} className="space-y-4">
//             <div className="space-y-2">
//               <Label htmlFor="userid" className="text-sm font-medium">
//                 User ID
//               </Label>
//               <div className="relative">
//                 <User className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
//                 <Input
//                   id="userid"
//                   placeholder="Enter your User ID"
//                   required
//                   value={userID}
//                   onChange={(e) => setUserID(e.target.value)}
//                   disabled={loading}
//                   className="pl-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
//                 />
//               </div>
//             </div>
//             <div className="space-y-2">
//               <div className="flex items-center justify-between">
//                 <Label htmlFor="password" className="text-sm font-medium">
//                   Password
//                 </Label>
//                 <Link
//                   href="/forgot-password"
//                   className="text-sm text-blue-600 underline hover:text-blue-800"
//                 >
//                   Forgot password?
//                 </Link>
//               </div>
//               <div className="relative">
//                 <Lock className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
//                 <Input
//                   id="password"
//                   type={showPassword ? "text" : "password"}
//                   placeholder="Enter your password"
//                   required
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   disabled={loading}
//                   className="pl-10 pr-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
//                 />
//                 <button
//                   type="button"
//                   onClick={() => setShowPassword(!showPassword)}
//                   className="absolute text-gray-400 transform -translate-y-1/2 right-3 top-1/2 hover:text-gray-600"
//                   disabled={loading}
//                 >
//                   {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
//                 </button>
//               </div>
//             </div>
//             <Button
//               type="submit"
//               className="w-full px-4 py-2 font-medium text-white transition-all duration-200 transform rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:scale-105"
//               disabled={loading || !userID || !password}
//             >
//               {loading ? (
//                 <>
//                   <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
//                   Logging in...
//                 </>
//               ) : (
//                 <>
//                   <LogIn className="w-4 h-4 mr-2" />
//                   Login
//                 </>
//               )}
//             </Button>
//           </form>
//           <div className="text-sm text-center text-gray-600">
//             Don't have an account?{" "}
//             <Link href="/signup" className="font-medium text-blue-600 underline hover:text-blue-800">
//               Sign up here
//             </Link>
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   )
// }

"use client";

import type React from "react";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, User, Lock, LogIn, Home } from "lucide-react";

const API_BASE_URL = "http://localhost:8888";
const LOGIN_ENDPOINT = `${API_BASE_URL}/login`;

export default function LoginPage() {
  const { toast } = useToast();
  const [userID, setUserID] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // const handleLogin = async (e: React.FormEvent) => {
  //   e.preventDefault()
  //   setLoading(true)

  //   const requestBody = {
  //     userID: userID.trim(),
  //     Password: password.trim(),
  //   }

  //   console.log("Login request:", requestBody)

  //   try {
  //     const response = await fetch(LOGIN_ENDPOINT, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         "Authorization": `Bearer 9EUvfRJuWD6eT*r2tHbkOz5pj#LNV%Zi`
  //       },
  //       body: JSON.stringify(requestBody),
  //     })

  //     console.log("Response status:", response.status)
  //     console.log("Response headers:", response.headers)

  //     if (response.ok) {
  //       const data = await response.json()
  //       console.log("Login successful:", data)
  //       toast({
  //         title: "Login Successful",
  //         description: "Welcome back! You have successfully logged in.",
  //       })
  //       setUserID("")
  //       setPassword("")
  //       // Optionally redirect to dashboard
  //       // router.push("/dashboard");
  //     } else {
  //       // Get the full error response
  //       const errorText = await response.text()
  //       console.log("Error response:", errorText)

  //       let errorData = {}
  //       try {
  //         errorData = JSON.parse(errorText)
  //       } catch (e) {
  //         console.log("Error parsing JSON:", e)
  //       }

  //       toast({
  //         title: "Login Failed",
  //         description: errorData.message || errorText || `Server returned ${response.status}: ${response.statusText}`,
  //         variant: "destructive",
  //       })
  //     }
  //   } catch (error) {
  //     console.error("Login error:", error)
  //     toast({
  //       title: "Connection Error",
  //       description: "Unable to connect to the server. Please check your internet connection and try again.",
  //       variant: "destructive",
  //     })
  //   } finally {
  //     setLoading(false)
  //   }
  // }

  // Enhanced error handling section for your login component

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const requestBody = {
      userID: userID.trim(),
      Password: password.trim(),
    };

    console.log("Login request:", requestBody);

    try {
      const response = await fetch(LOGIN_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer 9EUvfRJuWD6eT*r2tHbkOz5pj#LNV%Zi`,
        },
        body: JSON.stringify(requestBody),
      });

      console.log("Response status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("Login successful:", data);
        toast({
          title: "Login Successful",
          description: "Welcome back! You have successfully logged in.",
        });
        setUserID("");
        setPassword("");
        // Redirect logic here
      } else {
        // Enhanced error handling based on status codes
        const errorText = await response.text();
        console.log("Error response:", errorText);

        let errorData = {};
        try {
          errorData = JSON.parse(errorText);
        } catch (e) {
          console.log("Error parsing JSON:", e);
        }

        // Simple error message for failed login
        let errorTitle = "Login Failed";
        let errorDescription =
          "Wrong credentials. Please check your User ID and password.";

        toast({
          title: errorTitle,
          description: errorDescription,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Login error:", error);

      // Enhanced network error handling
      let errorDescription =
        "Unable to connect to the server. Please check your internet connection and try again.";

      if (error instanceof TypeError && error.message.includes("fetch")) {
        errorDescription =
          "Network connection failed. Please check if the server is running and try again.";
      } else if (error.name === "AbortError") {
        errorDescription = "Request timed out. Please try again.";
      }

      toast({
        title: "Connection Error",
        description: errorDescription,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen p-4 overflow-hidden bg-gradient-to-br from-slate-900 via-navy-900 to-slate-800">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute rounded-full -top-40 -right-40 w-80 h-80 bg-blue-500/10 blur-3xl animate-pulse"></div>
        <div className="absolute delay-1000 rounded-full -bottom-40 -left-40 w-80 h-80 bg-cyan-500/10 blur-3xl animate-pulse"></div>
        <div className="absolute delay-500 -translate-x-1/2 -translate-y-1/2 rounded-full top-1/2 left-1/2 w-96 h-96 bg-blue-600/5 blur-3xl animate-pulse"></div>
      </div>

      <Card className="relative z-10 w-full max-w-md border shadow-2xl border-slate-700/50 bg-slate-900/90 backdrop-blur-xl">
        <CardHeader className="pb-6 space-y-1 text-center">
          <div className="flex items-center justify-center mb-4 space-x-2">
            <div className="p-2 border rounded-lg bg-blue-500/20 border-blue-500/30">
              <Home className="w-6 h-6 text-blue-400" />
            </div>
            <span className="text-sm font-medium text-blue-400">
              Smart Home Control
            </span>
          </div>
          <CardTitle className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-300 bg-clip-text">
            Welcome Back
          </CardTitle>
          <CardDescription className="text-slate-300">
            Enter your credentials to access your smart home
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="userid"
                className="text-sm font-medium text-slate-200"
              >
                User ID
              </Label>
              <div className="relative">
                <User className="absolute w-4 h-4 text-blue-400 transform -translate-y-1/2 left-3 top-1/2" />
                <Input
                  id="userid"
                  placeholder="Enter your User ID"
                  required
                  value={userID}
                  onChange={(e) => setUserID(e.target.value)}
                  disabled={loading}
                  className="pl-10 bg-slate-800/50 border-slate-600 text-slate-100 placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/50 focus:bg-slate-800/70"
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="password"
                  className="text-sm font-medium text-slate-200"
                >
                  Password
                </Label>
                <Link
                  href="/forgot-password"
                  className="text-sm text-blue-400 underline transition-colors duration-200 hover:text-cyan-300"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute w-4 h-4 text-blue-400 transform -translate-y-1/2 left-3 top-1/2" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="pl-10 pr-10 bg-slate-800/50 border-slate-600 text-slate-100 placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/50 focus:bg-slate-800/70"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute text-blue-400 transition-colors duration-200 transform -translate-y-1/2 right-3 top-1/2 hover:text-cyan-300"
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
            <Button
              type="submit"
              className="w-full px-4 py-3 font-medium text-white transition-all duration-300 transform border rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/25 border-blue-500/30"
              disabled={loading || !userID || !password}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
                  Accessing...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 mr-2" />
                  Access Smart Home
                </>
              )}
            </Button>
          </form>
          <div className="text-sm text-center text-slate-400">
            Don't have an account?{" "}
            <Link
              href="/signup"
              className="font-medium text-blue-400 underline transition-colors duration-200 hover:text-cyan-300"
            >
              Sign up here
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
