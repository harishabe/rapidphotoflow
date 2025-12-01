import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { Camera, LogOut, Upload, Images, Sparkles, ChevronDown, User, Brain } from "lucide-react";
import { useAuth } from "@/features/auth/context/AuthContext";
import { HealthIndicator } from "@/features/health";
import { Button } from "@/lib/ui/button";
import { cn } from "@/lib/utils";
import { TourGuide } from "@/lib/components/TourGuide";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/lib/ui/dropdown-menu";

export default function PublicLayout() {
  const { logout, userProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Helper function to format roles for display
  const formatRoles = (roles: (string | { roleName?: string })[] | undefined): string => {
    if (!roles || roles.length === 0) return "User";
    
    return roles
      .map((role) => {
        if (typeof role === "string") {
          return role;
        }
        return role.roleName || "User";
      })
      .join(", ");
  };

  // Get avatar initials (first char of firstName and first char of lastName)
  const getAvatarInitials = (): string => {
    if (!userProfile) return "?";
    const firstInitial = userProfile.firstName?.[0]?.toUpperCase() || "";
    const lastInitial = userProfile.lastName?.[0]?.toUpperCase() || "";
    return `${firstInitial}${lastInitial}` || "?";
  };

  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: Camera },
    { path: "/upload", label: "Upload", icon: Upload },
    { path: "/gallery", label: "Gallery", icon: Images },
    { path: "/ai-modify", label: "AI Classify", icon: Brain },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                <Camera className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                RapidPhotoFlow
              </span>
            </Link>

            {/* Navigation */}
            <nav className="flex items-center gap-1" data-tour="navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-violet-100 text-violet-700"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right side: Health, User Profile Dropdown */}
            <div className="flex items-center gap-3">
              {/* Health Indicator */}
              <HealthIndicator showDetails={true} />
              
              {/* Divider */}
              <div className="h-8 w-px bg-gray-200" />

              {/* User Profile Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button 
                    data-tour="profile-menu"
                    className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2"
                  >
                    {userProfile ? (
                      <>
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold shadow-md ring-2 ring-white">
                          {getAvatarInitials()}
                        </div>
                        <div className="hidden sm:flex flex-col items-start min-w-0 max-w-[180px]">
                          <span className="text-sm font-semibold text-gray-900 truncate w-full text-left">
                            {userProfile.firstName} {userProfile.lastName}
                          </span>
                          <span className="text-xs text-gray-500 truncate w-full text-left">
                            {formatRoles(userProfile.roles)}
                          </span>
                        </div>
                        <ChevronDown className="w-4 h-4 text-gray-400 hidden sm:block" />
                      </>
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-gray-200 animate-pulse" />
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 p-2">
                  {userProfile && (
                    <>
                      <DropdownMenuLabel className="px-3 py-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold shadow-md">
                            {getAvatarInitials()}
                          </div>
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className="text-sm font-semibold text-gray-900 truncate">
                              {userProfile.firstName} {userProfile.lastName}
                            </span>
                            <span className="text-xs text-gray-500 truncate">
                              {userProfile.email}
                            </span>
                            <span className="text-xs text-violet-600 font-medium truncate mt-0.5">
                              {formatRoles(userProfile.roles)}
                            </span>
                          </div>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="px-3 py-2 cursor-pointer text-red-600 focus:text-red-700 focus:bg-red-50"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[100rem] mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>

      {/* Tour Guide */}
      <TourGuide />
    </div>
  );
}
