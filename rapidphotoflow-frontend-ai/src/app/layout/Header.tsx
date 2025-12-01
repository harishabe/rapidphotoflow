import React, { useState } from "react";
import {
  Bell,
  ChevronDown,
  LogOut,
  User,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useUserProfile } from "@/features/auth/services/user-profile-service";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/lib/ui/dropdown-menu";
import { TruncatedText } from "@/lib/ui/truncated-text";
import { Skeleton } from "@/lib/ui/skeleton";

export default function Header() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { logout, userProfile, setUserProfile } = useAuth();
  const { data: profileData } = useUserProfile();
  const [imageLoadError, setImageLoadError] = useState(false);

  // Update auth context when profile data is fetched
  React.useEffect(() => {
    if (profileData && !userProfile) {
      setUserProfile(profileData);
    }
  }, [profileData, userProfile, setUserProfile]);

  // Get initials for avatar fallback
  const getInitials = (): string => {
    if (!userProfile) return "?";
    const firstInitial = userProfile.firstName?.charAt(0)?.toUpperCase() || "";
    const lastInitial = userProfile.lastName?.charAt(0)?.toUpperCase() || "";
    return `${firstInitial}${lastInitial}` || "?";
  };

  const handleSignOut = () => {
    // Clear React Query cache to remove all cached data
    queryClient.clear();
    // Clear auth state
    logout();
    // Navigate to login page
    navigate("/");
  };

  return (
    <div className="h-16 border-b border-black/10 bg-white flex items-center px-6">
      {/* Page Title */}
      <h1 className="text-lg font-semibold text-[#101828]">RapidPhotoFlow</h1>

      <div className="ml-auto flex items-center gap-4">
        {/* Notification Bell */}
        <button className="relative w-9 h-8 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center">
          <Bell className="w-4 h-4 text-[#0A0A0A]" strokeWidth={1.33} />
        </button>

        {/* User Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-3 px-3 h-9 rounded-lg hover:bg-gray-50 transition-colors">
              {userProfile ? (
                <div className="w-8 h-8 rounded-full bg-[#ECECF0] flex items-center justify-center overflow-hidden">
                  <span className="text-sm font-medium text-[#0A0A0A]">
                    {getInitials()}
                  </span>
                </div>
              ) : (
                <Skeleton className="w-8 h-8 rounded-full" />
              )}
              <div className={`hidden sm:flex flex-col items-start min-w-0 max-w-[150px] ${userProfile ? "gap-0" : "gap-1"}`}>
                {userProfile ? (
                  <>
                    <TruncatedText
                      text={`${userProfile.firstName} ${userProfile.lastName}`}
                      className="text-sm leading-5 font-medium text-[#0A0A0A] truncate w-full text-left"
                    />
                    <TruncatedText
                      text="User"
                      className="text-xs leading-4 font-medium text-[#6A7282] truncate w-full text-left"
                    />
                  </>
                ) : (
                  <>
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3 w-20" />
                  </>
                )}
              </div>
              <ChevronDown
                className="w-4 h-4 text-[#0A0A0A]"
                strokeWidth={1.33}
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-56 p-1.5 border-black/10"
          >
            <DropdownMenuItem
              className="h-8 px-2 gap-3 rounded-md cursor-pointer focus:bg-gray-50"
              onClick={handleSignOut}
            >
              <LogOut className="w-4 h-4 text-[#717182]" strokeWidth={1.33} />
              <span className="text-sm text-[#0A0A0A]">Sign Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
