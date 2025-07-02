import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Leaf, ArrowLeft, Check, Star } from "lucide-react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface SignupForm {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  accountName: string;
}

export default function Signup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { register, handleSubmit, watch, formState: { errors } } = useForm<SignupForm>();
  const password = watch("password");

  const signupMutation = useMutation({
    mutationFn: async (data: SignupForm) => {
      const response = await apiRequest("/api/auth/signup", "POST", {
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        username: data.email, // Use email as username for simplicity
        accountName: data.accountName,
      });
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Account Created!",
        description: "Welcome to CannaTwin. Please check your email to verify your account.",
      });
      setLocation("/login");
    },
    onError: (error: any) => {
      toast({
        title: "Signup Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SignupForm) => {
    if (data.password !== data.confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match. Please try again.",
        variant: "destructive",
      });
      return;
    }
    signupMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <Link href="/">
              <Button variant="ghost" className="mb-6 text-gray-600 hover:text-green-600">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            
            <div className="flex items-center justify-center space-x-2 mb-6">
              <Leaf className="w-8 h-8 text-green-600" />
              <span className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                CannaTwin
              </span>
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Your Account</h1>
            <p className="text-gray-600">Start your journey to optimized cannabis cultivation</p>
          </div>

          {/* Signup Form */}
          <Card className="border-green-100">
            <CardHeader>
              <CardTitle className="text-center">Join CannaTwin</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Account Name */}
                <div>
                  <Label htmlFor="accountName">Farm/Company Name</Label>
                  <Input
                    id="accountName"
                    type="text"
                    placeholder="Enter your farm or company name"
                    {...register("accountName", { required: "Account name is required" })}
                    className={errors.accountName ? "border-red-300" : "border-green-200 focus:border-green-500"}
                  />
                  {errors.accountName && (
                    <p className="text-sm text-red-600 mt-1">{errors.accountName.message}</p>
                  )}
                </div>

                {/* Name Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      type="text"
                      placeholder="John"
                      {...register("firstName", { required: "First name is required" })}
                      className={errors.firstName ? "border-red-300" : "border-green-200 focus:border-green-500"}
                    />
                    {errors.firstName && (
                      <p className="text-sm text-red-600 mt-1">{errors.firstName.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      type="text"
                      placeholder="Doe"
                      {...register("lastName", { required: "Last name is required" })}
                      className={errors.lastName ? "border-red-300" : "border-green-200 focus:border-green-500"}
                    />
                    {errors.lastName && (
                      <p className="text-sm text-red-600 mt-1">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>

                {/* Email */}
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    {...register("email", { 
                      required: "Email is required",
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Invalid email address"
                      }
                    })}
                    className={errors.email ? "border-red-300" : "border-green-200 focus:border-green-500"}
                  />
                  {errors.email && (
                    <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Create a strong password"
                    {...register("password", { 
                      required: "Password is required",
                      minLength: {
                        value: 6,
                        message: "Password must be at least 6 characters"
                      }
                    })}
                    className={errors.password ? "border-red-300" : "border-green-200 focus:border-green-500"}
                  />
                  {errors.password && (
                    <p className="text-sm text-red-600 mt-1">{errors.password.message}</p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm your password"
                    {...register("confirmPassword", { 
                      required: "Please confirm your password",
                      validate: (value) => value === password || "Passwords do not match"
                    })}
                    className={errors.confirmPassword ? "border-red-300" : "border-green-200 focus:border-green-500"}
                  />
                  {errors.confirmPassword && (
                    <p className="text-sm text-red-600 mt-1">{errors.confirmPassword.message}</p>
                  )}
                </div>

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700"
                  disabled={signupMutation.isPending}
                >
                  {signupMutation.isPending ? "Creating Account..." : "Create Account"}
                </Button>
              </form>

              <Separator className="my-6" />

              <div className="text-center">
                <p className="text-sm text-gray-600">
                  Already have an account?{" "}
                  <Link href="/login">
                    <Button variant="link" className="text-green-600 hover:text-green-700 p-0">
                      Sign in here
                    </Button>
                  </Link>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Terms */}
          <p className="text-xs text-gray-500 text-center mt-6">
            By creating an account, you agree to our{" "}
            <a href="#" className="text-green-600 hover:underline">Terms of Service</a> and{" "}
            <a href="#" className="text-green-600 hover:underline">Privacy Policy</a>
          </p>
        </div>
      </div>

      {/* Right side - Benefits */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-green-600 to-emerald-600 p-12 items-center justify-center">
        <div className="max-w-md text-white">
          <div className="mb-8">
            <Badge className="bg-white/20 text-white border-white/30 mb-4">
              <Star className="w-3 h-3 mr-1" />
              Trusted by 5,000+ Growers
            </Badge>
            <h2 className="text-3xl font-bold mb-4">
              Join the Future of Cannabis Cultivation
            </h2>
            <p className="text-green-100 leading-relaxed">
              CannaTwin helps you optimize every aspect of your grow operation with 
              AI-powered insights, environmental monitoring, and compliance management.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">AI-Powered Cultivation Assistant</h3>
                <p className="text-green-100 text-sm">Get personalized growing advice 24/7 based on your specific conditions</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Advanced Analytics & Monitoring</h3>
                <p className="text-green-100 text-sm">Real-time environmental data and photosynthesis optimization</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Compliance Management</h3>
                <p className="text-green-100 text-sm">Automated regulatory tracking and reporting integration</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Business Intelligence</h3>
                <p className="text-green-100 text-sm">Comprehensive KPIs and ROI tracking for informed decisions</p>
              </div>
            </div>
          </div>

          <div className="mt-8 p-4 bg-white/10 rounded-lg border border-white/20">
            <p className="text-sm text-green-100">
              "CannaTwin helped us increase our yield by 40% while reducing energy costs. 
              The AI assistant is like having a cultivation expert available 24/7."
            </p>
            <p className="text-xs text-white mt-2 font-semibold">
              - Sarah M., Licensed Cultivator
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}