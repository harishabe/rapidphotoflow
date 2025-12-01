import { LoginFormData } from "../schema/login-validation-schema";

// LoginForm component props
export interface LoginFormProps {
  isLoading: boolean;
  onSubmit: (data: LoginFormData) => void;
}

