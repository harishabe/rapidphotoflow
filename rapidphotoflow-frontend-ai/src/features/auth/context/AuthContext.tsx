import React, { createContext, useContext, useEffect, useState } from "react";
import { apiService } from "@/lib/api/api-service";
import { UserProfileData } from "../models/user-profile-api.model";
import { fetchUserProfile } from "../api/user-profile-api";
import { generateAvatarInitials } from "@/lib/utils/avatar-utils";
import { AuthUser } from "@/features/login/models/login-api.model";

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  userProfile: UserProfileData | null;
  login: () => void;
  logout: () => void;
  setUserProfile: (profile: UserProfileData) => void;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);

  // Load user from sessionStorage (from login response)
  const loadUserFromSessionStorage = (): UserProfileData | null => {
    try {
      const userStr = sessionStorage.getItem("user");
      if (userStr) {
        const authUser: AuthUser = JSON.parse(userStr);
        // Convert AuthUser to UserProfileData format
        const profile: UserProfileData = {
          id: Number(authUser.id) || 0,
          firstName: authUser.firstName,
          lastName: authUser.lastName,
          email: authUser.email,
          branches: [], // Not available in login response
          roles: authUser.role ? [authUser.role] : [], // Convert role string to array
          isActive: true, // Assume active if logged in
          avatar: generateAvatarInitials(authUser.firstName, authUser.lastName),
        };
        return profile;
      }
    } catch (error) {
      console.error("Failed to load user from sessionStorage:", error);
    }
    return null;
  };

  // Load user profile from API
  const loadUserProfile = async () => {
    try {
      const profileData = await fetchUserProfile();
      const profile: UserProfileData = {
        id: profileData.id,
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        email: profileData.email,
        branches: profileData.branches,
        roles: profileData.roles,
        isActive: profileData.isActive,
        avatar: generateAvatarInitials(profileData.firstName, profileData.lastName),
      };
      setUserProfile(profile);
    } catch (error) {
      console.error("Failed to load user profile:", error);
      // If profile load fails, try to load from sessionStorage
      const sessionUser = loadUserFromSessionStorage();
      if (sessionUser) {
        setUserProfile(sessionUser);
      } else {
        setUserProfile(null);
      }
    }
  };

  useEffect(() => {
    // Check if user has valid auth token on mount
    const token = apiService.getAuthToken();
    const authenticated = !!token;
    setIsAuthenticated(authenticated);
    
    // Load user profile if authenticated
    if (authenticated) {
      // First try to load from sessionStorage (faster, from login response)
      const sessionUser = loadUserFromSessionStorage();
      if (sessionUser) {
        setUserProfile(sessionUser);
        setIsLoading(false);
        // Then try to load full profile from API in background
        loadUserProfile().catch(() => {
          // If API fails, keep using sessionStorage user
        });
      } else {
        // If no sessionStorage user, load from API
        loadUserProfile().finally(() => {
          setIsLoading(false);
        });
      }
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async () => {
    setIsAuthenticated(true);
    // First load user from sessionStorage (from login response)
    const sessionUser = loadUserFromSessionStorage();
    if (sessionUser) {
      setUserProfile(sessionUser);
      // Then try to load full profile from API in background
      loadUserProfile().catch(() => {
        // If API fails, keep using sessionStorage user
      });
    } else {
      // If no sessionStorage user, load from API
      await loadUserProfile();
    }
  };

  const logout = () => {
    apiService.clearAuthToken();
    // Clear user from sessionStorage
    sessionStorage.removeItem("user");
    setIsAuthenticated(false);
    setUserProfile(null);
  };

  const refreshUserProfile = async () => {
    if (isAuthenticated) {
      await loadUserProfile();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        userProfile,
        login,
        logout,
        setUserProfile,
        refreshUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
