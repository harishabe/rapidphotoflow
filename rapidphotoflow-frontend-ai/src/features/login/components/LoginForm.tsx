import { Mail, Eye, EyeOff, LogIn } from "lucide-react";
import { useState } from "react";
import { loginSchema, type LoginFormData } from "../schema/login-validation-schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginFormProps } from "../models";
import { Button } from "@/lib/ui/button";

export function LoginForm({ isLoading, onSubmit }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      rememberMe: false,
    },
  });

  const handleFormSubmit = (data: LoginFormData) => {
    console.log("LoginForm handleFormSubmit called with:", data);
    onSubmit(data);
  };

  const onFormError = (errors: any) => {
    console.log("Form validation errors:", errors);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit, onFormError)} className="space-y-4">
      {/* Email Field */}
      <div className="space-y-1.5">
        <label htmlFor="username" className="text-sm font-medium text-gray-700">
          Email
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            id="username"
            type="email"
            autoComplete="email"
            {...register("username")}
            className={`w-full h-11 pl-10 pr-3 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all ${
              errors.username
                ? "border-red-300 bg-red-50"
                : "border-gray-300 bg-white hover:border-gray-400"
            }`}
            placeholder="you@example.com"
          />
        </div>
        {errors.username && (
          <p className="text-xs text-red-600">{errors.username.message}</p>
        )}
      </div>

      {/* Password Field */}
      <div className="space-y-1.5">
        <label htmlFor="password" className="text-sm font-medium text-gray-700">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            {...register("password")}
            className={`w-full h-11 px-3 pr-10 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all ${
              errors.password
                ? "border-red-300 bg-red-50"
                : "border-gray-300 bg-white hover:border-gray-400"
            }`}
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-0 top-0 w-11 h-11 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
            tabIndex={-1}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs text-red-600">{errors.password.message}</p>
        )}
      </div>

      {/* Remember Me */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="rememberMe"
          {...register("rememberMe")}
          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        <label htmlFor="rememberMe" className="text-sm text-gray-600">
          Remember me
        </label>
      </div>

      {/* Submit Button */}
      <Button
        disabled={isLoading || isSubmitting}
        className="w-full h-11 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-medium shadow-lg shadow-violet-500/30 transition-all"
      >
        {isLoading || isSubmitting ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Signing in...
          </span>
        ) : (
          <>
            <LogIn className="w-4 h-4 mr-2" />
            Sign in
          </>
        )}
      </Button>
    </form>
  );
}
