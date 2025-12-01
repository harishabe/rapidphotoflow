import { useMutation, UseMutationResult } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiService } from "@/lib/api/api-service";
import { signIn } from "../api/login-api";
import { LoginFormData } from "../schema/login-validation-schema";
import { SignInResponse } from "../models";

export function useLoginMutation(): UseMutationResult<
  SignInResponse,
  Error,
  LoginFormData
> {
  return useMutation({
    mutationFn: async (credentials: LoginFormData) => {
      console.log("Calling login API for:", credentials.username);
      
      const response = await signIn({
        email: credentials.username,
        password: credentials.password,
      });

      console.log("Login API response:", response);

      // Store auth token in sessionStorage
      if (response.data?.token) {
        apiService.setAuthToken(response.data.token);
        console.log("Auth token saved to sessionStorage");
      }

      // Store user data in sessionStorage
      if (response.data?.user) {
        sessionStorage.setItem("user", JSON.stringify(response.data.user));
        console.log("User data saved to sessionStorage");
      }

      // Handle remember me
      if (credentials.rememberMe) {
        localStorage.setItem("rememberEmail", credentials.username);
      } else {
        localStorage.removeItem("rememberEmail");
      }

      return response;
    },
    onSuccess: () => {
      toast.success("Login successful");
    },
    onError: (error: Error) => {
      console.error("Login error:", error);
      toast.error(error.message || "Login failed");
    },
  });
}

export function getRememberedEmail(): string {
  return localStorage.getItem("rememberEmail") || "";
}
