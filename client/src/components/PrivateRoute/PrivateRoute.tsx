import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Box, Typography, Alert } from "@mui/material";
import { useAuth } from "../../contexts/AuthContext";
import { User } from "../../types";
import SessionLoader from "../Loading/SessionLoader";

interface PrivateRouteProps {
   children: React.ReactNode;
   requiredRoles?: User["role"][];
   fallback?: React.ReactNode;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({
   children,
   requiredRoles = [],
   fallback
}) => {
   const { isAuthenticated, user, loading, initialCheckComplete } = useAuth();
   const location = useLocation();

   // Show loading screen while authenticating or during initial session check
   if (loading || !initialCheckComplete) {
      return (
         <SessionLoader
            message={!initialCheckComplete ? "Verificando sessão..." : "Verificando autenticação..."}
         />
      );
   }

   // Redirect to login if not authenticated
   if (!isAuthenticated) {
      return (
         <Navigate
            to="/login"
            state={{ from: location }}
            replace
         />
      );
   }

   // Check role-based access if roles are specified
   if (requiredRoles.length > 0 && user) {
      const hasRequiredRole = requiredRoles.includes(user.role);

      if (!hasRequiredRole) {
         // Show custom fallback or default unauthorized message
         if (fallback) {
            return <>{fallback}</>;
         }

         return (
            <Box
               display="flex"
               flexDirection="column"
               alignItems="center"
               justifyContent="center"
               minHeight="50vh"
               px={3}
            >
               <Alert
                  severity="warning"
                  sx={{
                     maxWidth: 500,
                     textAlign: "center"
                  }}
               >
                  <Typography variant="h6" gutterBottom>
                     Acesso Negado
                  </Typography>
                  <Typography variant="body2">
                     Você não tem permissão para acessar esta página.
                     Seu perfil atual ({getRoleDisplayName(user.role)}) não possui as permissões necessárias.
                  </Typography>
               </Alert>
            </Box>
         );
      }
   }

   // User is authenticated and has required permissions
   return <>{children}</>;
};

// Helper function to get user-friendly role names
const getRoleDisplayName = (role: User["role"]): string => {
   const roleNames = {
      ADMIN: "Administrador",
      RECEPCIONISTA: "Recepcionista",
      COZINHEIRA: "Cozinheira"
   };
   return roleNames[role] || role;
};

export default PrivateRoute;