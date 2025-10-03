import React from "react";
import { useAuth } from "../../contexts/AuthContext";
import AdminSettings from "./AdminSettings";
import RecepcionistaSettings from "./RecepcionistaSettings";
import CozinheiraSettings from "./CozinheiraSettings";
import { Box, CircularProgress, Alert } from "@mui/material";

/**
 * RoleBasedSettings Component
 *
 * Renderiza a página de configurações apropriada baseada no role do usuário:
 * - ADMIN -> AdminSettings (acesso completo)
 * - RECEPCIONISTA -> RecepcionistaSettings (configurações limitadas)
 * - COZINHEIRA -> CozinheiraSettings (configurações básicas)
 */
const RoleBasedSettings: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "400px",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          Usuário não autenticado. Faça login para acessar as configurações.
        </Alert>
      </Box>
    );
  }

  // Renderizar componente baseado no role
  switch (user.role) {
    case "ADMIN":
      return <AdminSettings />;

    case "RECEPCIONISTA":
      return <RecepcionistaSettings />;

    case "COZINHEIRA":
      return <CozinheiraSettings />;

    default:
      return (
        <Box sx={{ p: 3 }}>
          <Alert severity="warning">
            Role não reconhecido: {user.role}. Entre em contato com o administrador.
          </Alert>
        </Box>
      );
  }
};

export default RoleBasedSettings;
