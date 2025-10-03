import api from "./api";
import {
   ForgotPasswordRequest,
   ForgotPasswordResponse,
   ResetPasswordRequest,
   ResetPasswordResponse,
   PasswordStrength,
} from "../types";
import { AxiosResponse } from "axios";

// Password Reset API
export const passwordResetAPI = {
   /**
    * Request a password reset email
    */
   forgotPassword: async (data: ForgotPasswordRequest): Promise<ForgotPasswordResponse> => {
      const response: AxiosResponse<ForgotPasswordResponse> = await api.post("/auth/forgot-password", data);
      return response.data;
   },

   /**
    * Reset password with token
    */
   resetPassword: async (data: ResetPasswordRequest): Promise<ResetPasswordResponse> => {
      const response: AxiosResponse<ResetPasswordResponse> = await api.post("/auth/reset-password", data);
      return response.data;
   },
};

/**
 * Password strength validator utility
 */
export const validatePasswordStrength = (password: string): PasswordStrength => {
   const hasMinLength = password.length >= 8;
   const hasUppercase = /[A-Z]/.test(password);
   const hasLowercase = /[a-z]/.test(password);
   const hasNumber = /[0-9]/.test(password);
   const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>?]/.test(password);

   const conditions = [hasMinLength, hasUppercase, hasLowercase, hasNumber, hasSpecialChar];
   const score = conditions.filter(Boolean).length;

   let label = "";
   let color = "";

   switch (score) {
      case 0:
      case 1:
         label = "Muito fraca";
         color = "#f44336"; // red
         break;
      case 2:
         label = "Fraca";
         color = "#ff9800"; // orange
         break;
      case 3:
         label = "Média";
         color = "#ffeb3b"; // yellow
         break;
      case 4:
         label = "Forte";
         color = "#8bc34a"; // light green
         break;
      case 5:
         label = "Muito forte";
         color = "#4caf50"; // green
         break;
      default:
         label = "Muito fraca";
         color = "#f44336";
   }

   return {
      score,
      label,
      color,
      hasMinLength,
      hasUppercase,
      hasLowercase,
      hasNumber,
      hasSpecialChar,
   };
};

/**
 * Validate if passwords match
 */
export const validatePasswordMatch = (password: string, confirmPassword: string): boolean => {
   return password === confirmPassword;
};

/**
 * Check if password meets minimum requirements
 */
export const isPasswordValid = (password: string): boolean => {
   const strength = validatePasswordStrength(password);
   return strength.hasMinLength && strength.hasUppercase && strength.hasLowercase && strength.hasNumber;
};

/**
 * Get password validation message
 */
export const getPasswordValidationMessage = (password: string): string[] => {
   const strength = validatePasswordStrength(password);
   const messages: string[] = [];

   if (!strength.hasMinLength) {
      messages.push("Mínimo de 8 caracteres");
   }
   if (!strength.hasUppercase) {
      messages.push("Pelo menos uma letra maiúscula");
   }
   if (!strength.hasLowercase) {
      messages.push("Pelo menos uma letra minúscula");
   }
   if (!strength.hasNumber) {
      messages.push("Pelo menos um número");
   }
   if (!strength.hasSpecialChar) {
      messages.push("Pelo menos um caractere especial é recomendado");
   }

   return messages;
};