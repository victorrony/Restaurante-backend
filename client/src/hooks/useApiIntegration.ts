import { useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { setAccessToken } from "../services/api";

/**
 * Hook to integrate AuthContext with API service
 * Ensures the API service always has the current access token
 */
export const useApiIntegration = () => {
   const { token } = useAuth();

   useEffect(() => {
      // Update the API service with the current token
      setAccessToken(token);
   }, [token]);
};

export default useApiIntegration;