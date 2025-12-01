import { apiService } from "@/lib/api/api-service";
import { UserProfileResponse } from "../models/user-profile-api.model";

export async function fetchUserProfile(): Promise<UserProfileResponse> {
  const response = await apiService.get<{ data: UserProfileResponse }>("/User/profile");
  return response.data.data;
}
