import { env } from "@/app/config/env";
import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
} from "axios";

interface ApiResponse<T = unknown> {
  data: T;
  status: number;
  message?: string;
}

interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

class ApiService {
  private client: AxiosInstance;

  constructor() {
    const baseURL = env.BASE_URL || "/api";

    this.client = axios.create({
      baseURL,
      timeout: 30000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Add auth token if available
        const token = sessionStorage.getItem("authToken");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      },
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Handle unauthorized - clear all auth data and redirect to login
          // this.handleUnauthorized();
        }
        return Promise.reject(error);
      },
    );
  }

  async get<T = unknown>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.get<T>(url, config);
      return {
        data: response.data,
        status: response.status,
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async post<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.post<T>(url, data, config);
      return {
        data: response.data,
        status: response.status,
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async put<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.put<T>(url, data, config);
      return {
        data: response.data,
        status: response.status,
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async patch<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.patch<T>(url, data, config);
      return {
        data: response.data,
        status: response.status,
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async delete<T = unknown>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.delete<T>(url, config);
      return {
        data: response.data,
        status: response.status,
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: unknown): ApiError {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const message =
        (error.response?.data as Record<string, unknown>)?.message ||
        error.message ||
        "An error occurred";

      return {
        message: String(message),
        status,
        code: error.code,
      };
    }

    return {
      message: error instanceof Error ? error.message : "An error occurred",
    };
  }

  setAuthToken(token: string): void {
    sessionStorage.setItem("authToken", token);
    this.client.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }

  clearAuthToken(): void {
    sessionStorage.removeItem("authToken");
    delete this.client.defaults.headers.common["Authorization"];
  }

  getAuthToken(): string | null {
    return sessionStorage.getItem("authToken");
  }

  private handleUnauthorized(): void {
    // Clear all sessionStorage
    sessionStorage.clear();
    
    // Clear axios authorization header
    delete this.client.defaults.headers.common["Authorization"];
    
    // Redirect to login page
    // Using window.location.href to ensure a full page reload and state reset
    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  }
}

export const apiService = new ApiService();
export type { ApiResponse, ApiError };
