import React from "react";
import { Box, CircularProgress, Alert } from "@mui/material";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import AdminDashboard from "./AdminDashboard";
import ReceptionistDashboard from "./ReceptionistDashboard";
import KitchenDashboard from "./KitchenDashboard";

const Dashboard: React.FC = () => {
   const { user, loading } = useSelector((state: RootState) => state.auth);

   // Debug: Log role para diagnosticar problemas
   if (user?.role) {
      console.log("[DASHBOARD] User authenticated with role:", user.role);
   }

   // Mostrar loading enquanto carrega dados do usuário
   if (loading) {
      return (
         <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
            <CircularProgress size={40} />
         </Box>
      );
   }

   // Verificar se usuário está autenticado
   if (!user) {
      return (
         <Box p={3}>
            <Alert severity="warning">
               Usuário não encontrado. Faça login novamente.
            </Alert>
         </Box>
      );
   }

   // Verificar se role existe e é válido
   const validRoles = ["ADMIN", "RECEPCIONISTA", "COZINHEIRA"];
   if (!user.role || !validRoles.includes(user.role)) {
      console.error("[DASHBOARD] Invalid user role:", user.role);
      return (
         <Box p={3}>
            <Alert severity="error">
               Role de usuário não reconhecido: "{user.role || 'undefined'}"
               <br />
               Roles válidos: {validRoles.join(", ")}
            </Alert>
         </Box>
      );
   }

   // Renderizar dashboard baseado no role do usuário
   const renderDashboardByRole = () => {
      switch (user.role) {
         case "ADMIN":
            return <AdminDashboard />;
         case "RECEPCIONISTA":
            return <ReceptionistDashboard />;
         case "COZINHEIRA":
            return <KitchenDashboard />;
         default:
            return (
               <Box p={3}>
                  <Alert severity="error">
                     Role de usuário não reconhecido: {user.role}
                  </Alert>
               </Box>
            );
      }
   };

   return (
      <Box>
         {renderDashboardByRole()}
      </Box>
   );
};

export default Dashboard;
