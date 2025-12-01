import { apiService } from "@/lib/api/api-service";
import { SignInRequest, SignInResponse } from "../models";

export async function signIn(credentials: SignInRequest): Promise<SignInResponse> {
  const response = await apiService.post<SignInResponse>("/v1/auth/login", {
    email: credentials.email,
    password: credentials.password,
  });

  return response.data;
}

export async function register(data: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}): Promise<SignInResponse> {
  const response = await apiService.post<SignInResponse>("/v1/auth/register", data);
  return response.data;
}
