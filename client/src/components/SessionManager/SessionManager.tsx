import React, { useState, useEffect } from "react";
import {
   Dialog,
   DialogTitle,
   DialogContent,
   DialogActions,
   Button,
   Typography,
   List,
   ListItem,
   ListItemText,
   ListItemSecondaryAction,
   IconButton,
   Box,
   Chip,
   Divider,
   Alert,
   CircularProgress,
} from "@mui/material";
import {
   Delete as DeleteIcon,
   Computer as ComputerIcon,
   Smartphone as SmartphoneIcon,
   Tablet as TabletIcon,
   DeviceUnknown as UnknownIcon,
   ExitToApp as LogoutIcon,
} from "@mui/icons-material";
import { useAuth } from "../../contexts/AuthContext";
import { authAPI } from "../../services/api";
import { SessionInfo } from "../../types";

interface SessionManagerProps {
   open: boolean;
   onClose: () => void;
}

const SessionManager: React.FC<SessionManagerProps> = ({ open, onClose }) => {
   const [sessions, setSessions] = useState<SessionInfo[]>([]);
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState<string | null>(null);
   const { logoutAll } = useAuth();

   const loadSessions = async () => {
      setLoading(true);
      setError(null);
      try {
         const sessionData = await authAPI.getSessions();
         setSessions(sessionData);
      } catch (err: any) {
         setError(err.response?.data?.message || "Erro ao carregar sessões");
      } finally {
         setLoading(false);
      }
   };

   useEffect(() => {
      if (open) {
         loadSessions();
      }
   }, [open]);

   const handleRevokeSession = async (sessionId: string) => {
      try {
         await authAPI.revokeSession(sessionId);
         setSessions(sessions.filter(s => s.id !== sessionId));
      } catch (err: any) {
         setError(err.response?.data?.message || "Erro ao revogar sessão");
      }
   };

   const handleLogoutAll = async () => {
      try {
         await logoutAll();
         onClose();
      } catch (err: any) {
         setError(err.response?.data?.message || "Erro ao encerrar todas as sessões");
      }
   };

   const getDeviceIcon = (device: string) => {
      const deviceLower = device.toLowerCase();
      if (deviceLower.includes("mobile") || deviceLower.includes("android") || deviceLower.includes("iphone")) {
         return <SmartphoneIcon />;
      }
      if (deviceLower.includes("tablet") || deviceLower.includes("ipad")) {
         return <TabletIcon />;
      }
      if (deviceLower.includes("desktop") || deviceLower.includes("windows") || deviceLower.includes("mac")) {
         return <ComputerIcon />;
      }
      return <UnknownIcon />;
   };

   const formatLastActivity = (lastActivity: string) => {
      const date = new Date(lastActivity);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return "Agora";
      if (diffMins < 60) return `${diffMins} min atrás`;
      if (diffHours < 24) return `${diffHours}h atrás`;
      return `${diffDays}d atrás`;
   };

   return (
      <Dialog
         open={open}
         onClose={onClose}
         maxWidth="md"
         fullWidth
         PaperProps={{
            sx: { borderRadius: 2 }
         }}
      >
         <DialogTitle>
            <Typography variant="h6">Gerenciar Sessões Ativas</Typography>
            <Typography variant="body2" color="text.secondary">
               Visualize e gerencie suas sessões ativas em diferentes dispositivos
            </Typography>
         </DialogTitle>

         <DialogContent>
            {error && (
               <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
               </Alert>
            )}

            {loading ? (
               <Box display="flex" justifyContent="center" py={4}>
                  <CircularProgress />
               </Box>
            ) : (
               <>
                  {sessions.length === 0 ? (
                     <Typography variant="body2" color="text.secondary" textAlign="center" py={4}>
                        Nenhuma sessão ativa encontrada
                     </Typography>
                  ) : (
                     <List>
                        {sessions.map((session, index) => (
                           <React.Fragment key={session.id}>
                              <ListItem
                                 sx={{
                                    border: session.current ? 2 : 1,
                                    borderColor: session.current ? "primary.main" : "divider",
                                    borderRadius: 1,
                                    mb: 1,
                                    bgcolor: session.current ? "primary.50" : "background.paper",
                                 }}
                              >
                                 <Box display="flex" alignItems="center" mr={2}>
                                    {getDeviceIcon(session.device)}
                                 </Box>
                                 <ListItemText
                                    primary={
                                       <Box display="flex" alignItems="center" gap={1}>
                                          <Typography variant="body1">
                                             {session.device}
                                          </Typography>
                                          {session.current && (
                                             <Chip
                                                label="Atual"
                                                size="small"
                                                color="primary"
                                                variant="filled"
                                             />
                                          )}
                                       </Box>
                                    }
                                    secondary={
                                       <Box>
                                          <Typography variant="body2" color="text.secondary">
                                             IP: {session.ipAddress}
                                          </Typography>
                                          <Typography variant="body2" color="text.secondary">
                                             Última atividade: {formatLastActivity(session.lastActivity)}
                                          </Typography>
                                       </Box>
                                    }
                                 />
                                 {!session.current && (
                                    <ListItemSecondaryAction>
                                       <IconButton
                                          edge="end"
                                          onClick={() => handleRevokeSession(session.id)}
                                          color="error"
                                       >
                                          <DeleteIcon />
                                       </IconButton>
                                    </ListItemSecondaryAction>
                                 )}
                              </ListItem>
                              {index < sessions.length - 1 && <Divider />}
                           </React.Fragment>
                        ))}
                     </List>
                  )}

                  {sessions.length > 1 && (
                     <Box mt={3}>
                        <Alert severity="info">
                           <Typography variant="body2">
                              Para maior segurança, você pode encerrar todas as suas sessões ativas.
                              Isso irá desconectá-lo de todos os dispositivos.
                           </Typography>
                        </Alert>
                     </Box>
                  )}
               </>
            )}
         </DialogContent>

         <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button variant="outlined" onClick={onClose}>
               Fechar
            </Button>
            {sessions.length > 1 && (
               <Button
                  variant="contained"
                  color="error"
                  startIcon={<LogoutIcon />}
                  onClick={handleLogoutAll}
               >
                  Sair de Todos os Dispositivos
               </Button>
            )}
         </DialogActions>
      </Dialog>
   );
};

export default SessionManager;