// "use client";

// import React, { useState } from "react";
// import Link from "next/link";
// import { Eye, EyeOff, Mail, User, Phone, Lock, Shield, CheckCircle, Upload, X } from "lucide-react";

// // API endpoints
// const API_BASE_URL = "http://localhost:8888";
// const SIGNUP_ENDPOINT = `${API_BASE_URL}/signup`;
// const GENERATE_OTP_ENDPOINT = `${API_BASE_URL}/generateOTP`;
// const VERIFY_OTP_ENDPOINT = `${API_BASE_URL}/OTPverify`;

// export default function SignUpForm() {
//   const [formData, setFormData] = useState({
//     username: "",
//     userID: "",
//     password: "",
//     contact: "",
//     email: "",
//     profile_pic: null,
//   });
//   const [otp, setOtp] = useState("");
//   const [otpSent, setOtpSent] = useState(false);
//   const [otpVerified, setOtpVerified] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [step, setStep] = useState(1);
//   const [errors, setErrors] = useState({});
//   const [profilePreview, setProfilePreview] = useState<string | null>(null);

//   const showToast = (title: string, description: string, variant: "default" | "destructive" = "default") => {
//     // Simple toast implementation
//     const toast = document.createElement("div");
//     toast.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 max-w-sm ${
//       variant === "destructive" ? "bg-red-500 text-white" : "bg-green-500 text-white"
//     }`;
//     toast.innerHTML = `
//       <div class="font-semibold">${title}</div>
//       <div class="text-sm opacity-90">${description}</div>
//     `;
//     document.body.appendChild(toast);
//     setTimeout(() => {
//       toast.remove();
//     }, 3000);
//   };

//   const handleInputChange = (field: string, value: string) => {
//     setFormData((prev) => ({
//       ...prev,
//       [field]: value,
//     }));
//     if ((errors as any)[field]) {
//       setErrors((prev) => ({
//         ...prev,
//         [field]: "",
//       }));
//     }
//   };

//   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       if (file.size > 5 * 1024 * 1024) {
//         showToast("Error", "File size must be less than 5MB", "destructive");
//         return;
//       }
//       if (!file.type.startsWith("image/")) {
//         showToast("Error", "Please select an image file", "destructive");
//         return;
//       }
//       setFormData((prev) => ({
//         ...prev,
//         profile_pic: file,
//       }));
//       const reader = new FileReader();
//       reader.onload = (ev) => {
//         setProfilePreview(ev.target?.result as string);
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const removeProfilePicture = () => {
//     setFormData((prev) => ({
//       ...prev,
//       profile_pic: null,
//     }));
//     setProfilePreview(null);
//   };

//   const validateStep1 = () => {
//     const newErrors: any = {};
//     if (!formData.username.trim()) newErrors.username = "Username is required";
//     if (!formData.userID.trim()) newErrors.userID = "User ID is required";
//     if (!formData.email.trim()) newErrors.email = "Email is required";
//     if (!formData.contact.trim()) newErrors.contact = "Contact is required";
//     if (!formData.password.trim()) newErrors.password = "Password is required";
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (formData.email && !emailRegex.test(formData.email)) {
//       newErrors.email = "Please enter a valid email address";
//     }
//     const phoneRegex = /^\d{10,15}$/;
//     if (formData.contact && !phoneRegex.test(formData.contact.replace(/\D/g, ""))) {
//       newErrors.contact = "Please enter a valid phone number";
//     }
//     if (formData.password && formData.password.length < 6) {
//       newErrors.password = "Password must be at least 6 characters";
//     }
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSendOtp = async () => {
//     if (!validateStep1()) return;
//     setLoading(true);
//     try {
//       const response = await fetch(GENERATE_OTP_ENDPOINT, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         // Fixed: Using consistent field name as shown in your API test
//         body: JSON.stringify({ Email: formData.email }),
//       });

//       const responseText = await response.text();
//       console.log("OTP Response:", responseText);

//       if (response.ok) {
//         setOtpSent(true);
//         setStep(2);
//         showToast("OTP Sent", "A one-time password has been sent to your email.");
//       } else {
//         let errorMessage = "Failed to send OTP.";
//         try {
//           const errorData = JSON.parse(responseText);
//           errorMessage = errorData.message || errorMessage;
//         } catch (e) {
//           errorMessage = responseText || errorMessage;
//         }
//         showToast("Error", errorMessage, "destructive");
//       }
//     } catch (error) {
//       console.error("OTP Generation Error:", error);
//       showToast("Server Connection Error", "Unable to connect to the server. Please check if the API server is running.", "destructive");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleVerifyOtp = async () => {
//     if (!otp.trim()) {
//       showToast("Error", "Please enter the OTP", "destructive");
//       return;
//     }
//     setLoading(true);
//     try {
//       const response = await fetch(VERIFY_OTP_ENDPOINT, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         // Fixed: Using consistent field name for OTP verification
//         body: JSON.stringify({ verOTP: otp }),
//       });

//       const responseText = await response.text();
//       console.log("OTP Verification Response:", responseText);

//       if (response.ok) {
//         let data;
//         try {
//           data = JSON.parse(responseText);
//         } catch (e) {
//           // If response is not JSON, treat as boolean
//           data = responseText === "true" || responseText === true;
//         }

//         if (data === true || data.success === true || responseText === "true") {
//           setOtpVerified(true);
//           setStep(3);
//           showToast("OTP Verified", "OTP successfully verified. You can now complete signup.");
//         } else {
//           showToast("Error", "Invalid OTP.", "destructive");
//         }
//       } else {
//         let errorMessage = "Invalid OTP.";
//         try {
//           const errorData = JSON.parse(responseText);
//           errorMessage = errorData.message || errorMessage;
//         } catch (e) {
//           errorMessage = responseText || errorMessage;
//         }
//         showToast("Error", errorMessage, "destructive");
//       }
//     } catch (error) {
//       console.error("OTP Verification Error:", error);
//       showToast("Server Connection Error", "Unable to connect to the server.", "destructive");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSignUp = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       const formDataToSend = new FormData();
//       // Fixed: Using consistent field names for signup
//       formDataToSend.append("Username", formData.username);
//       formDataToSend.append("userID", formData.userID);
//       formDataToSend.append("Email", formData.email);
//       formDataToSend.append("Contact", formData.contact);
//       formDataToSend.append("Password", formData.password);
//       if (formData.profile_pic) {
//         formDataToSend.append("profile_pic", formData.profile_pic);
//       }

//       const response = await fetch(SIGNUP_ENDPOINT, {
//         method: "POST",
//         body: formDataToSend,
//       });

//       const responseText = await response.text();
//       console.log("Signup Response:", responseText);

//       if (response.ok) {
//         showToast("Sign Up Successful", "Your account has been created successfully!");
//         setFormData({
//           username: "",
//           userID: "",
//           password: "",
//           contact: "",
//           email: "",
//           profile_pic: null,
//         });
//         setOtp("");
//         setOtpSent(false);
//         setOtpVerified(false);
//         setStep(1);
//         setProfilePreview(null);
//       } else {
//         let errorMessage = "Sign up failed.";
//         try {
//           const errorData = JSON.parse(responseText);
//           errorMessage = errorData.message || errorMessage;
//         } catch (e) {
//           errorMessage = responseText || errorMessage;
//         }
//         showToast("Error", errorMessage, "destructive");
//       }
//     } catch (error) {
//       console.error("Signup Error:", error);
//       showToast("Server Connection Error", "Unable to connect to the server.", "destructive");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const renderStepIndicator = () => (
//     <div className="flex items-center justify-center mb-6">
//       <div className="flex items-center space-x-4">
//         <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step >= 1 ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"}`}>
//           {step > 1 ? <CheckCircle className="w-5 h-5" /> : "1"}
//         </div>
//         <div className={`h-px w-16 ${step >= 2 ? "bg-blue-600" : "bg-gray-300"}`}></div>
//         <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step >= 2 ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"}`}>
//           {step > 2 ? <CheckCircle className="w-5 h-5" /> : "2"}
//         </div>
//         <div className={`h-px w-16 ${step >= 3 ? "bg-blue-600" : "bg-gray-300"}`}></div>
//         <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step >= 3 ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"}`}>
//           {step > 3 ? <CheckCircle className="w-5 h-5" /> : "3"}
//         </div>
//       </div>
//     </div>
//   );

//   return (
//     <div className="flex items-center justify-center min-h-screen p-4 bg-gradient-to-br from-blue-50 via-white to-purple-50">
//       <div className="w-full max-w-md overflow-hidden border-0 shadow-2xl bg-white/80 backdrop-blur-sm rounded-xl">
//         <div className="p-6 text-center border-b border-gray-100">
//           <h1 className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
//             Create Account
//           </h1>
//           <p className="mt-2 text-gray-600">
//             {step === 1 && "Enter your details to get started"}
//             {step === 2 && "Verify your email address"}
//             {step === 3 && "Complete your registration"}
//           </p>
//         </div>
//         <div className="p-6 space-y-6">
//           {renderStepIndicator()}
//           <div className="space-y-4">
//             {/* Step 1: Basic Information */}
//             {step === 1 && (
//               <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
//                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//                   {/* Username */}
//                   <div className="space-y-2">
//                     <label htmlFor="username" className="text-sm font-medium text-gray-700">Username</label>
//                     <div className="relative">
//                       <User className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
//                       <input
//                         id="username"
//                         type="text"
//                         placeholder="John Doe"
//                         value={formData.username}
//                         onChange={(e) => handleInputChange("username", e.target.value)}
//                         className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
//                           (errors as any).username ? "border-red-500" : "border-gray-300"
//                         }`}
//                       />
//                     </div>
//                     {(errors as any).username && <p className="text-sm text-red-500">{(errors as any).username}</p>}
//                   </div>
//                   {/* User ID */}
//                   <div className="space-y-2">
//                     <label htmlFor="userid" className="text-sm font-medium text-gray-700">User ID</label>
//                     <div className="relative">
//                       <User className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
//                       <input
//                         id="userid"
//                         type="text"
//                         placeholder="johndoe123"
//                         value={formData.userID}
//                         onChange={(e) => handleInputChange("userID", e.target.value)}
//                         className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
//                           (errors as any).userID ? "border-red-500" : "border-gray-300"
//                         }`}
//                       />
//                     </div>
//                     {(errors as any).userID && <p className="text-sm text-red-500">{(errors as any).userID}</p>}
//                   </div>
//                 </div>
//                 {/* Email */}
//                 <div className="space-y-2">
//                   <label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address</label>
//                   <div className="relative">
//                     <Mail className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
//                     <input
//                       id="email"
//                       type="email"
//                       placeholder="john@example.com"
//                       value={formData.email}
//                       onChange={(e) => handleInputChange("email", e.target.value)}
//                       className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
//                         (errors as any).email ? "border-red-500" : "border-gray-300"
//                       }`}
//                     />
//                   </div>
//                   {(errors as any).email && <p className="text-sm text-red-500">{(errors as any).email}</p>}
//                 </div>
//                 {/* Contact */}
//                 <div className="space-y-2">
//                   <label htmlFor="contact" className="text-sm font-medium text-gray-700">Contact Number</label>
//                   <div className="relative">
//                     <Phone className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
//                     <input
//                       id="contact"
//                       type="tel"
//                       placeholder="7897897891"
//                       value={formData.contact}
//                       onChange={(e) => handleInputChange("contact", e.target.value)}
//                       className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
//                         (errors as any).contact ? "border-red-500" : "border-gray-300"
//                       }`}
//                     />
//                   </div>
//                   {(errors as any).contact && <p className="text-sm text-red-500">{(errors as any).contact}</p>}
//                 </div>
//                 {/* Password */}
//                 <div className="space-y-2">
//                   <label htmlFor="password" className="text-sm font-medium text-gray-700">Password</label>
//                   <div className="relative">
//                     <Lock className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
//                     <input
//                       id="password"
//                       type={showPassword ? "text" : "password"}
//                       placeholder="Enter your password"
//                       value={formData.password}
//                       onChange={(e) => handleInputChange("password", e.target.value)}
//                       className={`w-full pl-10 pr-10 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
//                         (errors as any).password ? "border-red-500" : "border-gray-300"
//                       }`}
//                     />
//                     <button
//                       type="button"
//                       onClick={() => setShowPassword(!showPassword)}
//                       className="absolute text-gray-400 transform -translate-y-1/2 right-3 top-1/2 hover:text-gray-600"
//                     >
//                       {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
//                     </button>
//                   </div>
//                   {(errors as any).password && <p className="text-sm text-red-500">{(errors as any).password}</p>}
//                 </div>
//                 {/* Profile Picture Upload */}
//                 <div className="space-y-2">
//                   <label className="text-sm font-medium text-gray-700">Profile Picture (Optional)</label>
//                   <div className="flex items-center space-x-4">
//                     {profilePreview ? (
//                       <div className="relative">
//                         <img
//                           src={profilePreview}
//                           alt="Profile preview"
//                           className="object-cover w-16 h-16 border-2 border-gray-300 rounded-full"
//                         />
//                         <button
//                           type="button"
//                           onClick={removeProfilePicture}
//                           className="absolute flex items-center justify-center w-6 h-6 text-white bg-red-500 rounded-full -top-2 -right-2 hover:bg-red-600"
//                         >
//                           <X className="w-4 h-4" />
//                         </button>
//                       </div>
//                     ) : (
//                       <div className="flex items-center justify-center w-16 h-16 bg-gray-100 border-2 border-gray-300 border-dashed rounded-full">
//                         <Upload className="w-6 h-6 text-gray-400" />
//                       </div>
//                     )}
//                     <div className="flex-1">
//                       <input
//                         type="file"
//                         id="profile_pic"
//                         accept="image/*"
//                         onChange={handleFileChange}
//                         className="hidden"
//                       />
//                       <label
//                         htmlFor="profile_pic"
//                         className="px-4 py-2 text-sm font-medium text-gray-700 transition-colors bg-gray-100 rounded-lg cursor-pointer hover:bg-gray-200"
//                       >
//                         Choose Photo
//                       </label>
//                       <p className="mt-1 text-xs text-gray-500">Max 5MB, JPG/PNG</p>
//                     </div>
//                   </div>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={handleSendOtp}
//                   disabled={loading}
//                   className="w-full px-4 py-3 font-medium text-white transition-all duration-200 transform rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   {loading ? (
//                     <div className="flex items-center justify-center">
//                       <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
//                       Sending OTP...
//                     </div>
//                   ) : (
//                     <div className="flex items-center justify-center">
//                       <Mail className="w-4 h-4 mr-2" />
//                       Send OTP
//                     </div>
//                   )}
//                 </button>
//               </form>
//             )}
//             {/* Step 2: OTP Verification */}
//             {step === 2 && (
//               <div className="space-y-4">
//                 <div className="space-y-2 text-center">
//                   <Shield className="w-12 h-12 mx-auto text-blue-600" />
//                   <h3 className="text-lg font-semibold">Verify Your Email</h3>
//                   <p className="text-sm text-gray-600">
//                     We've sent a 6-digit code to <strong>{formData.email}</strong>
//                   </p>
//                 </div>
//                 <div className="space-y-2">
//                   <label htmlFor="otp" className="text-sm font-medium text-gray-700">Enter OTP</label>
//                   <input
//                     id="otp"
//                     type="text"
//                     placeholder="123456"
//                     value={otp}
//                     onChange={(e) => setOtp(e.target.value)}
//                     className="w-full px-4 py-3 font-mono text-lg tracking-wider text-center border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                     maxLength={6}
//                   />
//                 </div>
//                 <div className="flex space-x-3">
//                   <button
//                     type="button"
//                     onClick={() => setStep(1)}
//                     className="flex-1 px-4 py-3 font-medium text-gray-700 transition-colors bg-gray-100 rounded-lg hover:bg-gray-200"
//                   >
//                     Back
//                   </button>
//                   <button
//                     type="button"
//                     onClick={handleVerifyOtp}
//                     disabled={!otp || loading}
//                     className="flex-1 px-4 py-3 font-medium text-white transition-all rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
//                   >
//                     {loading ? (
//                       <div className="flex items-center justify-center">
//                         <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
//                         Verifying...
//                       </div>
//                     ) : (
//                       <div className="flex items-center justify-center">
//                         <CheckCircle className="w-4 h-4 mr-2" />
//                         Verify OTP
//                       </div>
//                     )}
//                   </button>
//                 </div>
//               </div>
//             )}
//             {/* Step 3: Complete Registration */}
//             {step === 3 && (
//               <div className="space-y-4">
//                 <div className="space-y-2 text-center">
//                   <CheckCircle className="w-12 h-12 mx-auto text-green-600" />
//                   <h3 className="text-lg font-semibold">Almost Done!</h3>
//                   <p className="text-sm text-gray-600">
//                     Review your information and complete registration
//                   </p>
//                 </div>
//                 <div className="p-4 space-y-3 rounded-lg bg-gray-50">
//                   {profilePreview && (
//                     <div className="flex items-center space-x-3">
//                       <img
//                         src={profilePreview}
//                         alt="Profile"
//                         className="object-cover w-12 h-12 rounded-full"
//                       />
//                       <span className="text-sm font-medium">Profile Picture Added</span>
//                     </div>
//                   )}
//                   <div className="grid grid-cols-2 gap-4 text-sm">
//                     <div>
//                       <span className="text-gray-600">Username:</span>
//                       <p className="font-medium">{formData.username}</p>
//                     </div>
//                     <div>
//                       <span className="text-gray-600">User ID:</span>
//                       <p className="font-medium">{formData.userID}</p>
//                     </div>
//                     <div>
//                       <span className="text-gray-600">Email:</span>
//                       <p className="font-medium">{formData.email}</p>
//                     </div>
//                     <div>
//                       <span className="text-gray-600">Contact:</span>
//                       <p className="font-medium">{formData.contact}</p>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="flex space-x-3">
//                   <button
//                     type="button"
//                     onClick={() => setStep(2)}
//                     className="flex-1 px-4 py-3 font-medium text-gray-700 transition-colors bg-gray-100 rounded-lg hover:bg-gray-200"
//                   >
//                     Back
//                   </button>
//                   <button
//                     type="button"
//                     onClick={handleSignUp}
//                     disabled={loading}
//                     className="flex-1 px-4 py-3 font-medium text-white transition-all rounded-lg bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
//                   >
//                     {loading ? (
//                       <div className="flex items-center justify-center">
//                         <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
//                         Creating Account...
//                       </div>
//                     ) : (
//                       <div className="flex items-center justify-center">
//                         <CheckCircle className="w-4 h-4 mr-2" />
//                         Create Account
//                       </div>
//                     )}
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>
//           <div className="text-sm text-center text-gray-600">
//             Already have an account?{" "}
//             <Link href="/login" className="font-medium text-blue-600 underline hover:text-blue-800">
//               Sign in here
//             </Link>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Mail,
  User,
  Phone,
  Lock,
  Shield,
  CheckCircle,
  Upload,
  X,
  Home,
} from "lucide-react";

// API endpoints
const API_BASE_URL = "http://localhost:8888";
const SIGNUP_ENDPOINT = `${API_BASE_URL}/signup`;
const GENERATE_OTP_ENDPOINT = `${API_BASE_URL}/generateOTP`;
const VERIFY_OTP_ENDPOINT = `${API_BASE_URL}/OTPverify`;

export default function SignUpForm() {
  const [formData, setFormData] = useState({
    username: "",
    userID: "",
    password: "",
    contact: "",
    email: "",
    profile_pic: null,
  });
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [profilePreview, setProfilePreview] = useState<string | null>(null);

  const showToast = (
    title: string,
    description: string,
    variant: "default" | "destructive" = "default"
  ) => {
    // Simple toast implementation
    const toast = document.createElement("div");
    toast.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 max-w-sm ${
      variant === "destructive"
        ? "bg-red-500/90 text-white border border-red-400/30 backdrop-blur-sm"
        : "bg-emerald-500/90 text-white border border-emerald-400/30 backdrop-blur-sm"
    }`;
    toast.innerHTML = `
      <div class="font-semibold">${title}</div>
      <div class="text-sm opacity-90">${description}</div>
    `;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3000);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    if ((errors as any)[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast("Error", "File size must be less than 5MB", "destructive");
        return;
      }
      if (!file.type.startsWith("image/")) {
        showToast("Error", "Please select an image file", "destructive");
        return;
      }
      setFormData((prev) => ({
        ...prev,
        profile_pic: file,
      }));
      const reader = new FileReader();
      reader.onload = (ev) => {
        setProfilePreview(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeProfilePicture = () => {
    setFormData((prev) => ({
      ...prev,
      profile_pic: null,
    }));
    setProfilePreview(null);
  };

  const validateStep1 = () => {
    const newErrors: any = {};
    if (!formData.username.trim()) newErrors.username = "Username is required";
    if (!formData.userID.trim()) newErrors.userID = "User ID is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    if (!formData.contact.trim()) newErrors.contact = "Contact is required";
    if (!formData.password.trim()) newErrors.password = "Password is required";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    const phoneRegex = /^\d{10,15}$/;
    if (
      formData.contact &&
      !phoneRegex.test(formData.contact.replace(/\D/g, ""))
    ) {
      newErrors.contact = "Please enter a valid phone number";
    }
    if (formData.password && formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendOtp = async () => {
    if (!validateStep1()) return;
    setLoading(true);
    try {
      const response = await fetch(GENERATE_OTP_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer R&2Bop#0Qcden9FS%$muODhv6ZHw31xj`,
        },
        // Fixed: Using consistent field name as shown in your API test
        body: JSON.stringify({ Email: formData.email }),
      });

      const responseText = await response.text();
      console.log("OTP Response:", responseText);

      if (response.ok) {
        setOtpSent(true);
        setStep(2);
        showToast(
          "OTP Sent",
          "A one-time password has been sent to your email."
        );
      } else {
        let errorMessage = "Failed to send OTP.";
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          errorMessage = responseText || errorMessage;
        }
        showToast("Error", errorMessage, "destructive");
      }
    } catch (error) {
      console.error("OTP Generation Error:", error);
      showToast(
        "Server Connection Error",
        "Unable to connect to the server. Please check if the API server is running.",
        "destructive"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      showToast("Error", "Please enter the OTP", "destructive");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(VERIFY_OTP_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer LYgWqUhly3MVwIDmxbBZtTA#p9*PEHJ8`,
        },
        // Fixed: Using consistent field name for OTP verification
        body: JSON.stringify({ verOTP: otp }),
      });

      const responseText = await response.text();
      console.log("OTP Verification Response:", responseText);

      if (response.ok) {
        let data;
        try {
          data = JSON.parse(responseText);
        } catch (e) {
          // If response is not JSON, treat as boolean
          data = responseText === "true" || responseText === true;
        }

        if (data === true || data.success === true || responseText === "true") {
          setOtpVerified(true);
          setStep(3);
          showToast(
            "OTP Verified",
            "OTP successfully verified. You can now complete signup."
          );
        } else {
          showToast("Error", "Invalid OTP.", "destructive");
        }
      } else {
        let errorMessage = "Invalid OTP.";
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          errorMessage = responseText || errorMessage;
        }
        showToast("Error", errorMessage, "destructive");
      }
    } catch (error) {
      console.error("OTP Verification Error:", error);
      showToast(
        "Server Connection Error",
        "Unable to connect to the server.",
        "destructive"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formDataToSend = new FormData();
      // Fixed: Using consistent field names for signup
      formDataToSend.append("Username", formData.username);
      formDataToSend.append("userID", formData.userID);
      formDataToSend.append("Email", formData.email);
      formDataToSend.append("Contact", formData.contact);
      formDataToSend.append("Password", formData.password);
      if (formData.profile_pic) {
        formDataToSend.append("profile_pic", formData.profile_pic);
      }

      const response = await fetch(SIGNUP_ENDPOINT, {
        method: "POST",
        body: formDataToSend,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer eAg09@C$tPn4vJWZ&I6XKcL%Tw53kzxr`,
        },
      });

      const responseText = await response.text();
      console.log("Signup Response:", responseText);

      if (response.ok) {
        showToast(
          "Sign Up Successful",
          "Your account has been created successfully!"
        );
        setFormData({
          username: "",
          userID: "",
          password: "",
          contact: "",
          email: "",
          profile_pic: null,
        });
        setOtp("");
        setOtpSent(false);
        setOtpVerified(false);
        setStep(1);
        setProfilePreview(null);
      } else {
        let errorMessage = "Sign up failed.";
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          errorMessage = responseText || errorMessage;
        }
        showToast("Error", errorMessage, "destructive");
      }
    } catch (error) {
      console.error("Signup Error:", error);
      showToast(
        "Server Connection Error",
        "Unable to connect to the server.",
        "destructive"
      );
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-6">
      <div className="flex items-center space-x-4">
        <div
          className={`flex items-center justify-center w-8 h-8 rounded-full border ${
            step >= 1
              ? "bg-blue-500 text-white border-blue-400 shadow-lg shadow-blue-500/25"
              : "bg-slate-700 text-slate-400 border-slate-600"
          }`}
        >
          {step > 1 ? <CheckCircle className="w-5 h-5" /> : "1"}
        </div>
        <div
          className={`h-px w-16 ${
            step >= 2
              ? "bg-gradient-to-r from-blue-500 to-cyan-400"
              : "bg-slate-600"
          }`}
        ></div>
        <div
          className={`flex items-center justify-center w-8 h-8 rounded-full border ${
            step >= 2
              ? "bg-blue-500 text-white border-blue-400 shadow-lg shadow-blue-500/25"
              : "bg-slate-700 text-slate-400 border-slate-600"
          }`}
        >
          {step > 2 ? <CheckCircle className="w-5 h-5" /> : "2"}
        </div>
        <div
          className={`h-px w-16 ${
            step >= 3
              ? "bg-gradient-to-r from-blue-500 to-cyan-400"
              : "bg-slate-600"
          }`}
        ></div>
        <div
          className={`flex items-center justify-center w-8 h-8 rounded-full border ${
            step >= 3
              ? "bg-blue-500 text-white border-blue-400 shadow-lg shadow-blue-500/25"
              : "bg-slate-700 text-slate-400 border-slate-600"
          }`}
        >
          {step > 3 ? <CheckCircle className="w-5 h-5" /> : "3"}
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative flex items-center justify-center min-h-screen p-4 overflow-hidden bg-gradient-to-br from-slate-900 via-navy-900 to-slate-800">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute rounded-full -top-40 -right-40 w-80 h-80 bg-blue-500/10 blur-3xl animate-pulse"></div>
        <div className="absolute delay-1000 rounded-full -bottom-40 -left-40 w-80 h-80 bg-cyan-500/10 blur-3xl animate-pulse"></div>
        <div className="absolute delay-500 -translate-x-1/2 -translate-y-1/2 rounded-full top-1/2 left-1/2 w-96 h-96 bg-blue-600/5 blur-3xl animate-pulse"></div>
      </div>

      <div className="relative z-10 w-full max-w-md overflow-hidden border shadow-2xl bg-slate-900/90 backdrop-blur-xl rounded-xl border-slate-700/50">
        <div className="p-6 text-center border-b border-slate-700/50">
          <div className="flex items-center justify-center mb-4 space-x-2">
            <div className="p-2 border rounded-lg bg-blue-500/20 border-blue-500/30">
              <Home className="w-6 h-6 text-blue-400" />
            </div>
            <span className="text-sm font-medium text-blue-400">
              Smart Home Setup
            </span>
          </div>
          <h1 className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-300 bg-clip-text">
            Create Account
          </h1>
          <p className="mt-2 text-slate-300">
            {step === 1 && "Enter your details to get started"}
            {step === 2 && "Verify your email address"}
            {step === 3 && "Complete your registration"}
          </p>
        </div>
        <div className="p-6 space-y-6">
          {renderStepIndicator()}
          <div className="space-y-4">
            {/* Step 1: Basic Information */}
            {step === 1 && (
              <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Username */}
                  <div className="space-y-2">
                    <label
                      htmlFor="username"
                      className="text-sm font-medium text-slate-200"
                    >
                      Username
                    </label>
                    <div className="relative">
                      <User className="absolute w-4 h-4 text-blue-400 transform -translate-y-1/2 left-3 top-1/2" />
                      <input
                        id="username"
                        type="text"
                        placeholder="John Doe"
                        value={formData.username}
                        onChange={(e) =>
                          handleInputChange("username", e.target.value)
                        }
                        className={`w-full pl-10 pr-4 py-2 border rounded-lg bg-slate-800/50 text-slate-100 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 focus:bg-slate-800/70 transition-all duration-200 ${
                          (errors as any).username
                            ? "border-red-500"
                            : "border-slate-600"
                        }`}
                      />
                    </div>
                    {(errors as any).username && (
                      <p className="text-sm text-red-400">
                        {(errors as any).username}
                      </p>
                    )}
                  </div>
                  {/* User ID */}
                  <div className="space-y-2">
                    <label
                      htmlFor="userid"
                      className="text-sm font-medium text-slate-200"
                    >
                      User ID
                    </label>
                    <div className="relative">
                      <User className="absolute w-4 h-4 text-blue-400 transform -translate-y-1/2 left-3 top-1/2" />
                      <input
                        id="userid"
                        type="text"
                        placeholder="johndoe123"
                        value={formData.userID}
                        onChange={(e) =>
                          handleInputChange("userID", e.target.value)
                        }
                        className={`w-full pl-10 pr-4 py-2 border rounded-lg bg-slate-800/50 text-slate-100 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 focus:bg-slate-800/70 transition-all duration-200 ${
                          (errors as any).userID
                            ? "border-red-500"
                            : "border-slate-600"
                        }`}
                      />
                    </div>
                    {(errors as any).userID && (
                      <p className="text-sm text-red-400">
                        {(errors as any).userID}
                      </p>
                    )}
                  </div>
                </div>
                {/* Email */}
                <div className="space-y-2">
                  <label
                    htmlFor="email"
                    className="text-sm font-medium text-slate-200"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute w-4 h-4 text-blue-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <input
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={(e) =>
                        handleInputChange("email", e.target.value)
                      }
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg bg-slate-800/50 text-slate-100 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 focus:bg-slate-800/70 transition-all duration-200 ${
                        (errors as any).email
                          ? "border-red-500"
                          : "border-slate-600"
                      }`}
                    />
                  </div>
                  {(errors as any).email && (
                    <p className="text-sm text-red-400">
                      {(errors as any).email}
                    </p>
                  )}
                </div>
                {/* Contact */}
                <div className="space-y-2">
                  <label
                    htmlFor="contact"
                    className="text-sm font-medium text-slate-200"
                  >
                    Contact Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute w-4 h-4 text-blue-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <input
                      id="contact"
                      type="tel"
                      placeholder="7897897891"
                      value={formData.contact}
                      onChange={(e) =>
                        handleInputChange("contact", e.target.value)
                      }
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg bg-slate-800/50 text-slate-100 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 focus:bg-slate-800/70 transition-all duration-200 ${
                        (errors as any).contact
                          ? "border-red-500"
                          : "border-slate-600"
                      }`}
                    />
                  </div>
                  {(errors as any).contact && (
                    <p className="text-sm text-red-400">
                      {(errors as any).contact}
                    </p>
                  )}
                </div>
                {/* Password */}
                <div className="space-y-2">
                  <label
                    htmlFor="password"
                    className="text-sm font-medium text-slate-200"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute w-4 h-4 text-blue-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) =>
                        handleInputChange("password", e.target.value)
                      }
                      className={`w-full pl-10 pr-10 py-2 border rounded-lg bg-slate-800/50 text-slate-100 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 focus:bg-slate-800/70 transition-all duration-200 ${
                        (errors as any).password
                          ? "border-red-500"
                          : "border-slate-600"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute text-blue-400 transition-colors duration-200 transform -translate-y-1/2 right-3 top-1/2 hover:text-cyan-300"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {(errors as any).password && (
                    <p className="text-sm text-red-400">
                      {(errors as any).password}
                    </p>
                  )}
                </div>
                {/* Profile Picture Upload */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-200">
                    Profile Picture (Optional)
                  </label>
                  <div className="flex items-center space-x-4">
                    {profilePreview ? (
                      <div className="relative">
                        <img
                          src={profilePreview}
                          alt="Profile preview"
                          className="object-cover w-16 h-16 border-2 rounded-full shadow-lg border-blue-400/50 shadow-blue-500/25"
                        />
                        <button
                          type="button"
                          onClick={removeProfilePicture}
                          className="absolute flex items-center justify-center w-6 h-6 text-white transition-colors duration-200 bg-red-500 rounded-full -top-2 -right-2 hover:bg-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center w-16 h-16 border-2 border-dashed rounded-full bg-slate-800/50 border-blue-400/30">
                        <Upload className="w-6 h-6 text-blue-400" />
                      </div>
                    )}
                    <div className="flex-1">
                      <input
                        type="file"
                        id="profile_pic"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <label
                        htmlFor="profile_pic"
                        className="px-4 py-2 text-sm font-medium transition-all duration-200 border rounded-lg cursor-pointer bg-slate-800/70 hover:bg-slate-700 text-slate-200 border-slate-600 hover:border-blue-400/50"
                      >
                        Choose Photo
                      </label>
                      <p className="mt-1 text-xs text-slate-400">
                        Max 5MB, JPG/PNG
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={loading}
                  className="w-full px-4 py-3 font-medium text-white transition-all duration-300 transform border rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/25"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
                      Sending OTP...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <Mail className="w-4 h-4 mr-2" />
                      Send OTP
                    </div>
                  )}
                </button>
              </form>
            )}
            {/* Step 2: OTP Verification */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="space-y-4 text-center">
                  <div className="p-3 mx-auto border rounded-full bg-blue-500/20 border-blue-400/30 w-fit">
                    <Shield className="w-8 h-8 text-blue-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-100">
                    Verify Your Email
                  </h3>
                  <p className="text-sm text-slate-300">
                    We've sent a 6-digit code to{" "}
                    <strong className="text-blue-400">{formData.email}</strong>
                  </p>
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="otp"
                    className="text-sm font-medium text-slate-200"
                  >
                    Enter OTP
                  </label>
                  <input
                    id="otp"
                    type="text"
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full px-4 py-3 font-mono text-lg tracking-wider text-center transition-all duration-200 border rounded-lg border-slate-600 bg-slate-800/50 text-slate-100 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 focus:bg-slate-800/70"
                    maxLength={6}
                  />
                </div>
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 px-4 py-3 font-medium transition-all duration-200 border rounded-lg bg-slate-800/70 hover:bg-slate-700 text-slate-200 border-slate-600 hover:border-slate-500"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={!otp || loading}
                    className="flex-1 px-4 py-3 font-medium text-white transition-all duration-300 border rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/25"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
                        Verifying...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Verify OTP
                      </div>
                    )}
                  </button>
                </div>
              </div>
            )}
            {/* Step 3: Complete Registration */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="space-y-4 text-center">
                  <div className="p-3 mx-auto border rounded-full bg-emerald-500/20 border-emerald-400/30 w-fit">
                    <CheckCircle className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-100">
                    Almost Done!
                  </h3>
                  <p className="text-sm text-slate-300">
                    Review your information and complete registration
                  </p>
                </div>
                <div className="p-4 space-y-3 border rounded-lg bg-slate-800/50 border-slate-700/50">
                  {profilePreview && (
                    <div className="flex items-center space-x-3">
                      <img
                        src={profilePreview}
                        alt="Profile"
                        className="object-cover w-12 h-12 border-2 rounded-full shadow-lg border-blue-400/50 shadow-blue-500/25"
                      />
                      <span className="text-sm font-medium text-slate-200">
                        Profile Picture Added
                      </span>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-400">Username:</span>
                      <p className="font-medium text-slate-200">
                        {formData.username}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">User ID:</span>
                      <p className="font-medium text-slate-200">
                        {formData.userID}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">Email:</span>
                      <p className="font-medium text-blue-400">
                        {formData.email}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">Contact:</span>
                      <p className="font-medium text-slate-200">
                        {formData.contact}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex-1 px-4 py-3 font-medium transition-all duration-200 border rounded-lg bg-slate-800/70 hover:bg-slate-700 text-slate-200 border-slate-600 hover:border-slate-500"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleSignUp}
                    disabled={loading}
                    className="flex-1 px-4 py-3 font-medium text-white transition-all duration-300 border rounded-lg bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/25"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="w-4 h-4 mr-2 border-b-2 border-white rounded-full animate-spin"></div>
                        Creating Account...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Create Account
                      </div>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="text-sm text-center text-slate-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-blue-400 underline transition-colors duration-200 hover:text-cyan-300"
            >
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
