import React, { useState, useEffect } from "react";
import {
   Dialog,
   DialogTitle,
   DialogContent,
   DialogActions,
   Button,
   Typography,
   LinearProgress,
   Box,
   Alert,
} from "@mui/material";
import { AccessTime, Warning } from "@mui/icons-material";
import { useAuth } from "../../contexts/AuthContext";

const SessionTimeoutWarning: React.FC = () => {
   const [open, setOpen] = useState(false);
   const [timeLeft, setTimeLeft] = useState(0);
   const [expiresAt, setExpiresAt] = useState<string | null>(null);
   const { refreshToken, logout } = useAuth();

   // Listen for session timeout warning events
   useEffect(() => {
      const handleSessionWarning = (event: CustomEvent) => {
         setExpiresAt(event.detail.expiresAt);
         setOpen(true);
      };

      window.addEventListener("session-timeout-warning", handleSessionWarning as EventListener);

      return () => {
         window.removeEventListener("session-timeout-warning", handleSessionWarning as EventListener);
      };
   }, []);

   // Countdown timer
   useEffect(() => {
      if (!open || !expiresAt) return;

      const interval = setInterval(() => {
         const now = Date.now();
         const expiry = new Date(expiresAt).getTime();
         const remaining = Math.max(0, expiry - now);

         setTimeLeft(remaining);

         // Auto-logout when time expires
         if (remaining <= 0) {
            setOpen(false);
            logout();
         }
      }, 1000);

      return () => clearInterval(interval);
   }, [open, expiresAt, logout]);

   const formatTime = (milliseconds: number): string => {
      const minutes = Math.floor(milliseconds / 60000);
      const seconds = Math.floor((milliseconds % 60000) / 1000);
      return `${minutes}:${seconds.toString().padStart(2, "0")}`;
   };

   const handleExtendSession = async () => {
      try {
         const success = await refreshToken();
         if (success) {
            setOpen(false);
         } else {
            // Refresh failed, will be logged out automatically
         }
      } catch (error) {
         console.error("Failed to extend session:", error);
         // Will be logged out automatically
      }
   };

   const handleLogout = () => {
      setOpen(false);
      logout();
   };

   const progressPercent = expiresAt
      ? Math.max(0, Math.min(100, (timeLeft / (30 * 60 * 1000)) * 100))
      : 0;

   return (
      <Dialog
         open={open}
         disableEscapeKeyDown
         maxWidth="sm"
         fullWidth
         PaperProps={{
            sx: {
               borderRadius: 2,
            },
         }}
      >
         <DialogTitle sx={{ pb: 1 }}>
            <Box display="flex" alignItems="center" gap={1}>
               <Warning color="warning" />
               <Typography variant="h6">Sessão Expirando</Typography>
            </Box>
         </DialogTitle>

         <DialogContent>
            <Alert severity="warning" sx={{ mb: 3 }}>
               <Typography variant="body2">
                  Sua sessão expirará em breve por motivos de segurança.
                  Clique em "Continuar" para estender sua sessão ou "Sair" para fazer logout.
               </Typography>
            </Alert>

            <Box display="flex" alignItems="center" gap={2} mb={2}>
               <AccessTime color="action" />
               <Typography variant="body1" fontWeight="medium">
                  Tempo restante: {formatTime(timeLeft)}
               </Typography>
            </Box>

            <LinearProgress
               variant="determinate"
               value={progressPercent}
               color={progressPercent > 50 ? "primary" : progressPercent > 25 ? "warning" : "error"}
               sx={{
                  height: 8,
                  borderRadius: 4,
               }}
            />
         </DialogContent>

         <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button
               variant="outlined"
               color="inherit"
               onClick={handleLogout}
               size="large"
            >
               Sair
            </Button>
            <Button
               variant="contained"
               color="primary"
               onClick={handleExtendSession}
               size="large"
               autoFocus
            >
               Continuar
            </Button>
         </DialogActions>
      </Dialog>
   );
};

export default SessionTimeoutWarning;