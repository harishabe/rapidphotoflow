import { useNavigate, Link, useSearchParams, useLocation } from "react-router-dom";
import { LoginForm } from "./components";
import { useLoginMutation } from "./services/login-service";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useTourGuide } from "@/lib/contexts/TourGuideContext";
import { TourGuide } from "@/lib/components/TourGuide";
import type { LoginFormData } from "./schema/login-validation-schema";
import { Camera, PlayCircle } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/lib/ui/button";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { login: setAuthenticated, isAuthenticated } = useAuth();
  const { mutate: login, isPending } = useLoginMutation();
  const { startTour } = useTourGuide();
  const shouldStartTour = searchParams.get("startTour") === "true";

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleLoginSubmit = (data: LoginFormData) => {
    console.log("Form submitted:", data);
    login(data, {
      onSuccess: async (response) => {
        console.log("Login success:", response);
        // Set authenticated state and load user profile
        await setAuthenticated();
        navigate("/dashboard", { replace: true });
        // Start tour if requested
        if (shouldStartTour) {
          setTimeout(() => {
            startTour();
          }, 1000);
        }
      },
      onError: (error) => {
        console.error("Login failed:", error);
      },
    });
  };

  const handleStartTour = () => {
    // Always use query parameter approach to ensure steps are loaded first
    if (location.pathname === "/login") {
      // If already on login page, add query parameter (this will trigger tour via useEffect)
      navigate("/login?startTour=true", { replace: true });
    } else {
      navigate("/login?startTour=true");
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Background Image */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-2/3 relative overflow-hidden bg-gradient-to-br from-violet-600 to-purple-700">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1920&h=1080&fit=crop"
            alt="Beautiful landscape"
            className="w-full h-full object-cover opacity-60"
          />
        </div>
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold">RapidPhotoFlow</span>
          </Link>

          {/* Quote */}
          <div className="max-w-md">
            <h2 className="text-4xl font-bold mb-4">
              Organize your memories with AI
            </h2>
            <p className="text-lg text-white/90">
              Automatically classify and discover your photos with the power of artificial intelligence.
            </p>
          </div>

          {/* Footer */}
          <p className="text-sm text-white/70">
            © 2025 RapidPhotoFlow. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="p-2 bg-gradient-to-br from-violet-600 to-purple-600 rounded-xl">
                <Camera className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                RapidPhotoFlow
              </span>
            </Link>
          </div>

          {/* Welcome Text */}
          <div className="mb-8" data-tour="login-welcome">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back
            </h1>
            <p className="text-gray-600 mb-4">
              Sign in to continue to your photo collection
            </p>
            {/* Tour Guide Button */}
            <Button
              onClick={handleStartTour}
              variant="outline"
              size="sm"
              className="w-full border-violet-200 hover:border-violet-400 hover:bg-violet-50"
              data-tour="login-tour-button"
            >
              <PlayCircle className="w-4 h-4 mr-2 text-violet-600" />
              <span className="text-sm font-medium text-gray-700">Take a Tour</span>
            </Button>
          </div>

          {/* Login Form */}
          <div data-tour="login-form">
            <LoginForm isLoading={isPending} onSubmit={handleLoginSubmit} />
          </div>

          {/* Signup Link */}
          <p className="mt-6 text-center text-sm text-gray-600">
            {"Don't have an account? "}
            <Link 
              to="/signup" 
              className="font-semibold text-violet-600 hover:text-violet-700 transition-colors"
            >
              Sign up for free
            </Link>
          </p>

          {/* Demo Credentials */}
          <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200" data-tour="login-demo-credentials">
            <p className="text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
              Demo Credentials
            </p>
            <div className="text-sm text-gray-600 space-y-1">
              <p><span className="font-medium">Admin:</span> admin@rapidphotoflow.com / Admin@123</p>
              <p><span className="font-medium">User:</span> user@rapidphotoflow.com / User@123</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Tour Guide */}
      <TourGuide />
    </div>
  );
}
