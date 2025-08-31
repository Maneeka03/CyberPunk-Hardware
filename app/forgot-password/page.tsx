// "use client"

// import React, { useState } from "react"
// import Link from "next/link"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { useToast } from "@/hooks/use-toast"
// import { Mail, Lock, Shield, CheckCircle } from "lucide-react"

// const API_BASE_URL = "http://10.74.221.252:8888"
// // Fixed endpoint URLs based on your API test
// const FORGOT_PASSWORD_MAIL_ENDPOINT = `${API_BASE_URL}/generateOTP`
// const VERIFY_OTP_ENDPOINT = `${API_BASE_URL}/OTPverify`
// const RESET_PASSWORD_ENDPOINT = `${API_BASE_URL}/PasswordChange`

// export default function ForgotPasswordPage() {
//   const { toast } = useToast()
//   const [email, setEmail] = useState("")
//   const [otp, setOtp] = useState("")
//   const [newPassword, setNewPassword] = useState("")
//   const [otpSent, setOtpSent] = useState(false)
//   const [otpVerified, setOtpVerified] = useState(false)
//   const [loading, setLoading] = useState(false)
//   const [step, setStep] = useState(1) // 1: Email, 2: OTP, 3: New Password

//   const handleSendOtp = async () => {
//     if (!email) {
//       toast({
//         title: "Error",
//         description: "Please enter your email address.",
//         variant: "destructive",
//       })
//       return
//     }

//     setLoading(true)
//     try {
//       const response = await fetch(FORGOT_PASSWORD_MAIL_ENDPOINT, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ Email: email }),
//       })

//       const responseData = await response.json()

//       if (response.ok) {
//         setOtpSent(true)
//         setStep(2)
//         toast({
//           title: "OTP Sent",
//           description: "A one-time password has been sent to your email.",
//         })
//       } else {
//         toast({
//           title: "Error",
//           description: responseData.message || "Failed to send OTP. Please check your email address.",
//           variant: "destructive",
//         })
//       }
//     } catch (error) {
//       console.error("Send OTP error:", error)
//       toast({
//         title: "Connection Error",
//         description: "Unable to connect to the server. Please check your internet connection and try again.",
//         variant: "destructive",
//       })
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleVerifyOtp = async () => {
//     if (!otp) {
//       toast({
//         title: "Error",
//         description: "Please enter the OTP.",
//         variant: "destructive",
//       })
//       return
//     }

//     setLoading(true)
//     try {
//       const response = await fetch(VERIFY_OTP_ENDPOINT, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ verOTP: otp }),
//       })

//       const responseData = await response.json()

//       if (response.ok) {
//         setOtpVerified(true)
//         setStep(3)
//         toast({
//           title: "OTP Verified",
//           description: "OTP successfully verified. You can now set a new password.",
//         })
//       } else {
//         toast({
//           title: "Error",
//           description: responseData.message || "Invalid OTP. Please try again.",
//           variant: "destructive",
//         })
//       }
//     } catch (error) {
//       console.error("Verify OTP error:", error)
//       toast({
//         title: "Connection Error",
//         description: "Unable to connect to the server. Please try again.",
//         variant: "destructive",
//       })
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleResetPassword = async (e: React.FormEvent) => {
//     e.preventDefault()
    
//     if (!newPassword) {
//       toast({
//         title: "Error",
//         description: "Please enter a new password.",
//         variant: "destructive",
//       })
//       return
//     }

//     if (newPassword.length < 6) {
//       toast({
//         title: "Error",
//         description: "Password must be at least 6 characters long.",
//         variant: "destructive",
//       })
//       return
//     }

//     setLoading(true)
//     try {
//       const response = await fetch(RESET_PASSWORD_ENDPOINT, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ Email: email, Password:newPassword }),
//       })

//       const responseData = await response.json()

//       if (response.ok) {
//         toast({
//           title: "Password Reset Successful",
//           description: "Your password has been successfully reset. You can now login with your new password.",
//         })
//         // Reset all state
//         setEmail("")
//         setOtp("")
//         setNewPassword("")
//         setOtpSent(false)
//         setOtpVerified(false)
//         setStep(1)
//         // Optionally redirect to login page
//         // router.push("/login");
//       } else {
//         toast({
//           title: "Error",
//           description: responseData.message || "Failed to reset password. Please try again.",
//           variant: "destructive",
//         })
//       }
//     } catch (error) {
//       console.error("Reset password error:", error)
//       toast({
//         title: "Connection Error",
//         description: "Unable to connect to the server. Please try again.",
//         variant: "destructive",
//       })
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleBackToEmail = () => {
//     setStep(1)
//     setOtpSent(false)
//     setOtp("")
//   }

//   const handleBackToOtp = () => {
//     setStep(2)
//     setOtpVerified(false)
//     setNewPassword("")
//   }

//   return (
//     <div className="flex items-center justify-center min-h-screen p-4 bg-gradient-to-br from-blue-50 via-white to-purple-50">
//       <Card className="w-full max-w-md border-0 shadow-2xl bg-white/80 backdrop-blur-sm">
//         <CardHeader className="pb-6 space-y-1 text-center">
//           <CardTitle className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
//             Forgot Password
//           </CardTitle>
//           <CardDescription className="text-gray-600">
//             {step === 1 && "Enter your email to receive an OTP"}
//             {step === 2 && "Verify the OTP sent to your email"}
//             {step === 3 && "Set your new password"}
//           </CardDescription>
//         </CardHeader>
//         <CardContent className="space-y-6">
//           <form onSubmit={handleResetPassword} className="space-y-4">
//             {step === 1 && (
//               <div className="space-y-2">
//                 <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
//                 <div className="relative">
//                   <Mail className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
//                   <Input
//                     id="email"
//                     type="email"
//                     placeholder="your@email.com"
//                     required
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     disabled={loading}
//                     className="pl-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
//                   />
//                 </div>
//                 <Button
//                   type="button"
//                   onClick={handleSendOtp}
//                   disabled={!email || loading}
//                   className="w-full px-4 py-2 font-medium text-white transition-all duration-200 transform rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:scale-105"
//                 >
//                   {loading ? (
//                     <>
//                       <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
//                       Sending OTP...
//                     </>
//                   ) : (
//                     <>
//                       <Mail className="w-4 h-4 mr-2" />
//                       Send OTP
//                     </>
//                   )}
//                 </Button>
//               </div>
//             )}

//             {step === 2 && (
//               <div className="space-y-2">
//                 <div className="space-y-2 text-center">
//                   <Shield className="w-12 h-12 mx-auto text-blue-600" />
//                   <h3 className="text-lg font-semibold">Verify Your Email</h3>
//                   <p className="text-sm text-gray-600">
//                     We've sent a code to <strong>{email}</strong>
//                   </p>
//                 </div>
//                 <Label htmlFor="otp" className="text-sm font-medium">Enter OTP</Label>
//                 <Input
//                   id="otp"
//                   placeholder="123456"
//                   required
//                   value={otp}
//                   onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
//                   disabled={loading}
//                   className="font-mono text-lg tracking-wider text-center border-gray-300 focus:border-blue-500 focus:ring-blue-500"
//                   maxLength={6}
//                 />
//                 <div className="flex space-x-3">
//                   <Button
//                     type="button"
//                     variant="outline"
//                     onClick={handleBackToEmail}
//                     className="flex-1"
//                     disabled={loading}
//                   >
//                     Back
//                   </Button>
//                   <Button
//                     type="button"
//                     onClick={handleVerifyOtp}
//                     disabled={!otp || loading}
//                     className="flex-1 text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
//                   >
//                     {loading ? (
//                       <>
//                         <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
//                         Verifying...
//                       </>
//                     ) : (
//                       <>
//                         <CheckCircle className="w-4 h-4 mr-2" />
//                         Verify OTP
//                       </>
//                     )}
//                   </Button>
//                 </div>
//               </div>
//             )}

//             {step === 3 && (
//               <div className="space-y-2">
//                 <div className="space-y-2 text-center">
//                   <Lock className="w-12 h-12 mx-auto text-green-600" />
//                   <h3 className="text-lg font-semibold">Set New Password</h3>
//                   <p className="text-sm text-gray-600">
//                     Enter your new password below.
//                   </p>
//                 </div>
//                 <Label htmlFor="new-password" className="text-sm font-medium">New Password</Label>
//                 <Input
//                   id="new-password"
//                   type="password"
//                   placeholder="Enter new password (min 6 characters)"
//                   required
//                   value={newPassword}
//                   onChange={(e) => setNewPassword(e.target.value)}
//                   disabled={loading}
//                   className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
//                   minLength={6}
//                 />
//                 <div className="flex space-x-3">
//                   <Button
//                     type="button"
//                     variant="outline"
//                     onClick={handleBackToOtp}
//                     className="flex-1"
//                     disabled={loading}
//                   >
//                     Back
//                   </Button>
//                   <Button
//                     type="submit"
//                     disabled={!newPassword || newPassword.length < 6 || loading}
//                     className="flex-1 text-white bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
//                   >
//                     {loading ? (
//                       <>
//                         <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
//                         Resetting...
//                       </>
//                     ) : (
//                       <>
//                         <CheckCircle className="w-4 h-4 mr-2" />
//                         Reset Password
//                       </>
//                     )}
//                   </Button>
//                 </div>
//               </div>
//             )}
//           </form>
//           <div className="mt-4 text-sm text-center text-gray-600">
//             Remember your password?{" "}
//             <Link href="/login" className="font-medium text-blue-600 underline hover:text-blue-800">
//               Login
//             </Link>
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   )
// }



// "use client"

// import React, { useState } from "react"
// import Link from "next/link"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { useToast } from "@/hooks/use-toast"
// import { Mail, Lock, Shield, CheckCircle, Home } from "lucide-react"

// const API_BASE_URL = "http://10.74.221.252:8888"
// const FORGOT_PASSWORD_MAIL_ENDPOINT = `${API_BASE_URL}/generateOTP`
// const VERIFY_OTP_ENDPOINT = `${API_BASE_URL}/OTPverify`
// const RESET_PASSWORD_ENDPOINT = `${API_BASE_URL}/PasswordChange`

// export default function ForgotPasswordPage() {
//   const { toast } = useToast()
//   const [email, setEmail] = useState("")
//   const [otp, setOtp] = useState("")
//   const [newPassword, setNewPassword] = useState("")
//   const [otpSent, setOtpSent] = useState(false)
//   const [otpVerified, setOtpVerified] = useState(false)
//   const [loading, setLoading] = useState(false)
//   const [step, setStep] = useState(1) // 1: Email, 2: OTP, 3: New Password

//   const handleSendOtp = async () => {
//     if (!email) {
//       toast({
//         title: "Error",
//         description: "Please enter your email address.",
//         variant: "destructive",
//       })
//       return
//     }

//     setLoading(true)
//     try {
//       const response = await fetch(FORGOT_PASSWORD_MAIL_ENDPOINT, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ Email: email }),
//       })

//       const responseData = await response.json()

//       if (response.ok) {
//         setOtpSent(true)
//         setStep(2)
//         toast({
//           title: "OTP Sent",
//           description: "A one-time password has been sent to your email.",
//         })
//       } else {
//         toast({
//           title: "Error",
//           description: responseData.message || "Failed to send OTP. Please check your email address.",
//           variant: "destructive",
//         })
//       }
//     } catch (error) {
//       console.error("Send OTP error:", error)
//       toast({
//         title: "Connection Error",
//         description: "Unable to connect to the server. Please check your internet connection and try again.",
//         variant: "destructive",
//       })
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleVerifyOtp = async () => {
//     if (!otp) {
//       toast({
//         title: "Error",
//         description: "Please enter the OTP.",
//         variant: "destructive",
//       })
//       return
//     }

//     setLoading(true)
//     try {
//       const response = await fetch(VERIFY_OTP_ENDPOINT, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ verOTP: otp }),
//       })

//       const responseData = await response.json()

//       if (response.ok) {
//         setOtpVerified(true)
//         setStep(3)
//         toast({
//           title: "OTP Verified",
//           description: "OTP successfully verified. You can now set a new password.",
//         })
//       } else {
//         toast({
//           title: "Error",
//           description: responseData.message || "Invalid OTP. Please try again.",
//           variant: "destructive",
//         })
//       }
//     } catch (error) {
//       console.error("Verify OTP error:", error)
//       toast({
//         title: "Connection Error",
//         description: "Unable to connect to the server. Please try again.",
//         variant: "destructive",
//       })
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleResetPassword = async (e: React.FormEvent) => {
//     e.preventDefault()
    
//     if (!newPassword) {
//       toast({
//         title: "Error",
//         description: "Please enter a new password.",
//         variant: "destructive",
//       })
//       return
//     }

//     if (newPassword.length < 6) {
//       toast({
//         title: "Error",
//         description: "Password must be at least 6 characters long.",
//         variant: "destructive",
//       })
//       return
//     }

//     setLoading(true)
//     try {
//       const response = await fetch(RESET_PASSWORD_ENDPOINT, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ Email: email, Password:newPassword }),
//       })

//       const responseData = await response.json()

//       if (response.ok) {
//         toast({
//           title: "Password Reset Successful",
//           description: "Your password has been successfully reset. You can now login with your new password.",
//         })
//         // Reset all state
//         setEmail("")
//         setOtp("")
//         setNewPassword("")
//         setOtpSent(false)
//         setOtpVerified(false)
//         setStep(1)
//         // Optionally redirect to login page
//         // router.push("/login");
//       } else {
//         toast({
//           title: "Error",
//           description: responseData.message || "Failed to reset password. Please try again.",
//           variant: "destructive",
//         })
//       }
//     } catch (error) {
//       console.error("Reset password error:", error)
//       toast({
//         title: "Connection Error",
//         description: "Unable to connect to the server. Please try again.",
//         variant: "destructive",
//       })
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleBackToEmail = () => {
//     setStep(1)
//     setOtpSent(false)
//     setOtp("")
//   }

//   const handleBackToOtp = () => {
//     setStep(2)
//     setOtpVerified(false)
//     setNewPassword("")
//   }

//   return (
//     <div className="relative flex items-center justify-center min-h-screen p-4 overflow-hidden bg-gradient-to-br from-slate-900 via-navy-900 to-slate-800">
//       {/* Animated background elements */}
//       <div className="absolute inset-0 overflow-hidden">
//         <div className="absolute rounded-full -top-40 -right-40 w-80 h-80 bg-blue-500/10 blur-3xl animate-pulse"></div>
//         <div className="absolute delay-1000 rounded-full -bottom-40 -left-40 w-80 h-80 bg-cyan-500/10 blur-3xl animate-pulse"></div>
//         <div className="absolute delay-500 -translate-x-1/2 -translate-y-1/2 rounded-full top-1/2 left-1/2 w-96 h-96 bg-blue-600/5 blur-3xl animate-pulse"></div>
//       </div>
      
//       <Card className="relative z-10 w-full max-w-md border shadow-2xl border-slate-700/50 bg-slate-900/90 backdrop-blur-xl">
//         <CardHeader className="pb-6 space-y-1 text-center">
//           <div className="flex items-center justify-center mb-4 space-x-2">
//             <div className="p-2 border rounded-lg bg-blue-500/20 border-blue-500/30">
//               <Home className="w-6 h-6 text-blue-400" />
//             </div>
//             <span className="text-sm font-medium text-blue-400">Smart Home</span>
//           </div>
//           <CardTitle className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-300 bg-clip-text">
//             Reset Password
//           </CardTitle>
//           <CardDescription className="text-slate-300">
//             {step === 1 && "Enter your email to receive an OTP"}
//             {step === 2 && "Verify the OTP sent to your email"}
//             {step === 3 && "Set your new password"}
//           </CardDescription>
//         </CardHeader>
//         <CardContent className="space-y-6">
//           <form onSubmit={handleResetPassword} className="space-y-4">
//             {step === 1 && (
//               <div className="space-y-2">
//                 <Label htmlFor="email" className="text-sm font-medium text-slate-200">Email Address</Label>
//                 <div className="relative">
//                   <Mail className="absolute w-4 h-4 text-blue-400 transform -translate-y-1/2 left-3 top-1/2" />
//                   <Input
//                     id="email"
//                     type="email"
//                     placeholder="your@email.com"
//                     required
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     disabled={loading}
//                     className="pl-10 bg-slate-800/50 border-slate-600 text-slate-100 placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/50 focus:bg-slate-800/70"
//                   />
//                 </div>
//                 <Button
//                   type="button"
//                   onClick={handleSendOtp}
//                   disabled={!email || loading}
//                   className="w-full px-4 py-2 font-medium text-white transition-all duration-300 transform border rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/25 border-blue-500/30"
//                 >
//                   {loading ? (
//                     <>
//                       <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
//                       Sending OTP...
//                     </>
//                   ) : (
//                     <>
//                       <Mail className="w-4 h-4 mr-2" />
//                       Send OTP
//                     </>
//                   )}
//                 </Button>
//               </div>
//             )}

//             {step === 2 && (
//               <div className="space-y-2">
//                 <div className="space-y-4 text-center">
//                   <div className="p-3 mx-auto border rounded-full bg-blue-500/20 border-blue-400/30 w-fit">
//                     <Shield className="w-8 h-8 text-blue-400" />
//                   </div>
//                   <h3 className="text-lg font-semibold text-slate-100">Verify Your Email</h3>
//                   <p className="text-sm text-slate-300">
//                     We've sent a code to <strong className="text-blue-400">{email}</strong>
//                   </p>
//                 </div>
//                 <Label htmlFor="otp" className="text-sm font-medium text-slate-200">Enter OTP</Label>
//                 <Input
//                   id="otp"
//                   placeholder="123456"
//                   required
//                   value={otp}
//                   onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
//                   disabled={loading}
//                   className="font-mono text-lg tracking-wider text-center bg-slate-800/50 border-slate-600 text-slate-100 placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/50 focus:bg-slate-800/70"
//                   maxLength={6}
//                 />
//                 <div className="flex space-x-3">
//                   <Button
//                     type="button"
//                     variant="outline"
//                     onClick={handleBackToEmail}
//                     className="flex-1 bg-slate-800 border-slate-600 text-slate-200 hover:bg-slate-700 hover:text-slate-100"
//                     disabled={loading}
//                   >
//                     Back
//                   </Button>
//                   <Button
//                     type="button"
//                     onClick={handleVerifyOtp}
//                     disabled={!otp || loading}
//                     className="flex-1 text-white border bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/25"
//                   >
//                     {loading ? (
//                       <>
//                         <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
//                         Verifying...
//                       </>
//                     ) : (
//                       <>
//                         <CheckCircle className="w-4 h-4 mr-2" />
//                         Verify OTP
//                       </>
//                     )}
//                   </Button>
//                 </div>
//               </div>
//             )}

//             {step === 3 && (
//               <div className="space-y-2">
//                 <div className="space-y-4 text-center">
//                   <div className="p-3 mx-auto border rounded-full bg-emerald-500/20 border-emerald-400/30 w-fit">
//                     <Lock className="w-8 h-8 text-emerald-400" />
//                   </div>
//                   <h3 className="text-lg font-semibold text-slate-100">Set New Password</h3>
//                   <p className="text-sm text-slate-300">
//                     Enter your new password below.
//                   </p>
//                 </div>
//                 <Label htmlFor="new-password" className="text-sm font-medium text-slate-200">New Password</Label>
//                 <Input
//                   id="new-password"
//                   type="password"
//                   placeholder="Enter new password (min 6 characters)"
//                   required
//                   value={newPassword}
//                   onChange={(e) => setNewPassword(e.target.value)}
//                   disabled={loading}
//                   className="bg-slate-800/50 border-slate-600 text-slate-100 placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/50 focus:bg-slate-800/70"
//                   minLength={6}
//                 />
//                 <div className="flex space-x-3">
//                   <Button
//                     type="button"
//                     variant="outline"
//                     onClick={handleBackToOtp}
//                     className="flex-1 bg-slate-800 border-slate-600 text-slate-200 hover:bg-slate-700 hover:text-slate-100"
//                     disabled={loading}
//                   >
//                     Back
//                   </Button>
//                   <Button
//                     type="submit"
//                     disabled={!newPassword || newPassword.length < 6 || loading}
//                     className="flex-1 text-white border bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/25"
//                   >
//                     {loading ? (
//                       <>
//                         <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
//                         Resetting...
//                       </>
//                     ) : (
//                       <>
//                         <CheckCircle className="w-4 h-4 mr-2" />
//                         Reset Password
//                       </>
//                     )}
//                   </Button>
//                 </div>
//               </div>
//             )}
//           </form>
//           <div className="mt-4 text-sm text-center text-slate-400">
//             Remember your password?{" "}
//             <Link href="/login" className="font-medium text-blue-400 underline transition-colors duration-200 hover:text-cyan-300">
//               Login
//             </Link>
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   )
// }

"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Mail, Lock, Shield, CheckCircle, Home } from "lucide-react"

const API_BASE_URL = "http://10.74.221.252:8888"
const GENERATE_OTP_ENDPOINT = `${API_BASE_URL}/generateOTP`
const VERIFY_OTP_ENDPOINT = `${API_BASE_URL}/OTPverify`
const CHANGE_PASSWORD_ENDPOINT = `${API_BASE_URL}/PasswordChange`

// API Tokens
const GENERATE_OTP_TOKEN = "R&2Bop#0Qcden9FS%$muODhv6ZHw31xj"
const VERIFY_OTP_TOKEN = "LYgWqUhly3MVwIDmxbBZtTA#p9*PEHJ8"
const CHANGE_PASSWORD_TOKEN = "FM#AUmhV2TSLyzQO3bGlx0rYsIKBtZia"

export default function ForgotPasswordPage() {
  const { toast } = useToast()
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [otpSent, setOtpSent] = useState(false)
  const [otpVerified, setOtpVerified] = useState(false)
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1) // 1: Email, 2: OTP, 3: New Password

  const handleSendOtp = async () => {
    if (!email) {
      toast({
        title: "Error",
        description: "Please enter your email address.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch(GENERATE_OTP_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${GENERATE_OTP_TOKEN}`,
        },
        body: JSON.stringify({ Email: email }),
      })

      if (response.ok) {
        const responseData = await response.text() // API returns OTP as text
        setOtpSent(true)
        setStep(2)
        toast({
          title: "OTP Sent",
          description: "A one-time password has been sent to your email.",
        })
      } else {
        const errorText = await response.text()
        toast({
          title: "Error",
          description: errorText || "Failed to send OTP. Please check your email address.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Send OTP error:", error)
      toast({
        title: "Connection Error",
        description: "Unable to connect to the server. Please check your internet connection and try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async () => {
    if (!otp) {
      toast({
        title: "Error",
        description: "Please enter the OTP.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch(VERIFY_OTP_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${VERIFY_OTP_TOKEN}`,
        },
        body: JSON.stringify({ verOTP: otp }),
      })

      if (response.ok) {
        const responseData = await response.text() // API returns boolean as text
        if (responseData === "true") {
          setOtpVerified(true)
          setStep(3)
          toast({
            title: "OTP Verified",
            description: "OTP successfully verified. You can now set a new password.",
          })
        } else {
          toast({
            title: "Error",
            description: "Invalid OTP. Please try again.",
            variant: "destructive",
          })
        }
      } else {
        const errorText = await response.text()
        toast({
          title: "Error",
          description: errorText || "Invalid OTP. Please try again.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Verify OTP error:", error)
      toast({
        title: "Connection Error",
        description: "Unable to connect to the server. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newPassword) {
      toast({
        title: "Error",
        description: "Please enter a new password.",
        variant: "destructive",
      })
      return
    }

    if (newPassword.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch(CHANGE_PASSWORD_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${CHANGE_PASSWORD_TOKEN}`,
        },
        body: JSON.stringify({ Email: email, Password: newPassword }),
      })

      if (response.ok) {
        const responseData = await response.text()
        toast({
          title: "Password Reset Successful",
          description: "Your password has been successfully reset. You can now login with your new password.",
        })
        // Reset all state
        setEmail("")
        setOtp("")
        setNewPassword("")
        setOtpSent(false)
        setOtpVerified(false)
        setStep(1)
        // Optionally redirect to login page
        // router.push("/login");
      } else {
        const errorText = await response.text()
        toast({
          title: "Error",
          description: errorText || "Failed to reset password. Please try again.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Reset password error:", error)
      toast({
        title: "Connection Error",
        description: "Unable to connect to the server. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleBackToEmail = () => {
    setStep(1)
    setOtpSent(false)
    setOtp("")
  }

  const handleBackToOtp = () => {
    setStep(2)
    setOtpVerified(false)
    setNewPassword("")
  }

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
            <span className="text-sm font-medium text-blue-400">Smart Home</span>
          </div>
          <CardTitle className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-300 bg-clip-text">
            Reset Password
          </CardTitle>
          <CardDescription className="text-slate-300">
            {step === 1 && "Enter your email to receive an OTP"}
            {step === 2 && "Verify the OTP sent to your email"}
            {step === 3 && "Set your new password"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleResetPassword} className="space-y-4">
            {step === 1 && (
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-slate-200">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute w-4 h-4 text-blue-400 transform -translate-y-1/2 left-3 top-1/2" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    className="pl-10 bg-slate-800/50 border-slate-600 text-slate-100 placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/50 focus:bg-slate-800/70"
                  />
                </div>
                <Button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={!email || loading}
                  className="w-full px-4 py-2 font-medium text-white transition-all duration-300 transform border rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/25 border-blue-500/30"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4 mr-2" />
                      Send OTP
                    </>
                  )}
                </Button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-2">
                <div className="space-y-4 text-center">
                  <div className="p-3 mx-auto border rounded-full bg-blue-500/20 border-blue-400/30 w-fit">
                    <Shield className="w-8 h-8 text-blue-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-100">Verify Your Email</h3>
                  <p className="text-sm text-slate-300">
                    We've sent a code to <strong className="text-blue-400">{email}</strong>
                  </p>
                </div>
                <Label htmlFor="otp" className="text-sm font-medium text-slate-200">Enter OTP</Label>
                <Input
                  id="otp"
                  placeholder="123456"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  disabled={loading}
                  className="font-mono text-lg tracking-wider text-center bg-slate-800/50 border-slate-600 text-slate-100 placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/50 focus:bg-slate-800/70"
                  maxLength={6}
                />
                <div className="flex space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBackToEmail}
                    className="flex-1 bg-slate-800 border-slate-600 text-slate-200 hover:bg-slate-700 hover:text-slate-100"
                    disabled={loading}
                  >
                    Back
                  </Button>
                  <Button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={!otp || loading}
                    className="flex-1 text-white border bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/25"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
                        Verifying...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Verify OTP
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-2">
                <div className="space-y-4 text-center">
                  <div className="p-3 mx-auto border rounded-full bg-emerald-500/20 border-emerald-400/30 w-fit">
                    <Lock className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-100">Set New Password</h3>
                  <p className="text-sm text-slate-300">
                    Enter your new password below.
                  </p>
                </div>
                <Label htmlFor="new-password" className="text-sm font-medium text-slate-200">New Password</Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="Enter new password (min 6 characters)"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={loading}
                  className="bg-slate-800/50 border-slate-600 text-slate-100 placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/50 focus:bg-slate-800/70"
                  minLength={6}
                />
                <div className="flex space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBackToOtp}
                    className="flex-1 bg-slate-800 border-slate-600 text-slate-200 hover:bg-slate-700 hover:text-slate-100"
                    disabled={loading}
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={!newPassword || newPassword.length < 6 || loading}
                    className="flex-1 text-white border bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/25"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
                        Resetting...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Reset Password
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </form>
          <div className="mt-4 text-sm text-center text-slate-400">
            Remember your password?{" "}
            <Link href="/login" className="font-medium text-blue-400 underline transition-colors duration-200 hover:text-cyan-300">
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
