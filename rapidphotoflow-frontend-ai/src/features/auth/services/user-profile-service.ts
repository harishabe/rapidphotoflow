import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { fetchUserProfile } from "../api/user-profile-api";
import { UserProfileData } from "../models/user-profile-api.model";
import { generateAvatarInitials } from "@/lib/utils/avatar-utils";

export function useUserProfile(): UseQueryResult<UserProfileData, Error> {
  return useQuery({
    queryKey: ["userProfile"],
    queryFn: async () => {
      const profileData = await fetchUserProfile();
      return {
        id: profileData.id,
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        email: profileData.email,
        branches: profileData.branches,
        roles: profileData.roles,
        isActive: profileData.isActive,
        avatar: generateAvatarInitials(profileData.firstName, profileData.lastName),
      };
    },
    staleTime: 1000 * 60 * 30, // 30 minutes
    retry: 1,
  });
}
