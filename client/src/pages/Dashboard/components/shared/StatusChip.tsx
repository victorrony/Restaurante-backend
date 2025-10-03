import React from "react";
import { Chip } from "@mui/material";

interface StatusChipProps {
   status: string;
   variant?: "filled" | "outlined";
   size?: "small" | "medium";
}

const StatusChip: React.FC<StatusChipProps> = ({
   status,
   variant = "filled",
   size = "small"
}) => {
   const getStatusConfig = (status: string) => {
      const statusMap: Record<string, { color: string; label: string; bgColor: string }> = {
         // Order statuses
         "PENDENTE": { color: "#f59e0b", label: "Pendente", bgColor: "#fef3c7" },
         "EM_PREPARACAO": { color: "#f97316", label: "Em preparação", bgColor: "#fed7aa" },
         "PRONTO": { color: "#10b981", label: "Pronto", bgColor: "#d1fae5" },
         "SERVIDO": { color: "#6b7280", label: "Servido", bgColor: "#f3f4f6" },
         "CANCELADO": { color: "#ef4444", label: "Cancelado", bgColor: "#fee2e2" },

         // Table statuses
         "LIVRE": { color: "#10b981", label: "Livre", bgColor: "#d1fae5" },
         "OCUPADA": { color: "#f59e0b", label: "Ocupada", bgColor: "#fef3c7" },
         "RESERVADA": { color: "#3b82f6", label: "Reservada", bgColor: "#dbeafe" },
         "MANUTENCAO": { color: "#6b7280", label: "Manutenção", bgColor: "#f3f4f6" },

         // Kitchen statuses
         "waiting": { color: "#f59e0b", label: "Aguardando", bgColor: "#fef3c7" },
         "preparing": { color: "#3b82f6", label: "Preparando", bgColor: "#dbeafe" },
         "ready": { color: "#10b981", label: "Pronto", bgColor: "#d1fae5" },

         // Priority levels
         "urgent": { color: "#ef4444", label: "URGENTE", bgColor: "#fee2e2" },
         "high": { color: "#f97316", label: "ALTA", bgColor: "#fed7aa" },
         "normal": { color: "#10b981", label: "NORMAL", bgColor: "#d1fae5" },
         "low": { color: "#6b7280", label: "BAIXA", bgColor: "#f3f4f6" },

         // Stock statuses
         "ok": { color: "#10b981", label: "OK", bgColor: "#d1fae5" },
         "low_stock": { color: "#f59e0b", label: "BAIXO", bgColor: "#fef3c7" },
         "critical": { color: "#ef4444", label: "CRÍTICO", bgColor: "#fee2e2" },

         // Alert types
         "warning": { color: "#f59e0b", label: "Aviso", bgColor: "#fef3c7" },
         "success": { color: "#10b981", label: "Sucesso", bgColor: "#d1fae5" },
         "info": { color: "#3b82f6", label: "Info", bgColor: "#dbeafe" },
         "error": { color: "#ef4444", label: "Erro", bgColor: "#fee2e2" },
      };

      return statusMap[status] || { color: "#6b7280", label: status, bgColor: "#f3f4f6" };
   };

   const config = getStatusConfig(status);

   return (
      <Chip
         label={config.label}
         variant={variant}
         size={size}
         sx={{
            backgroundColor: variant === "filled" ? `${config.color}20` : "transparent",
            color: config.color,
            fontWeight: "medium",
            border: variant === "outlined" ? `1px solid ${config.color}40` : "none",
            fontSize: size === "small" ? "0.7rem" : "0.8rem",
            "&:hover": {
               backgroundColor: variant === "filled" ? `${config.color}30` : `${config.color}08`,
            }
         }}
      />
   );
};

export default StatusChip;