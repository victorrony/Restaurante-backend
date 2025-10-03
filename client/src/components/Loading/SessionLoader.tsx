import React from "react";
import { Box, CircularProgress, Typography, Paper } from "@mui/material";
import { useTheme } from "@mui/material/styles";

interface SessionLoaderProps {
   message?: string;
}

const SessionLoader: React.FC<SessionLoaderProps> = ({
   message = "Verificando sessão..."
}) => {
   const theme = useTheme();

   return (
      <Box
         sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: theme.palette.background.default,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
         }}
      >
         <Paper
            elevation={3}
            sx={{
               p: 4,
               display: "flex",
               flexDirection: "column",
               alignItems: "center",
               gap: 3,
               borderRadius: 2,
               minWidth: 280,
            }}
         >
            <CircularProgress
               size={48}
               thickness={4}
               sx={{
                  color: theme.palette.primary.main
               }}
            />
            <Box textAlign="center">
               <Typography
                  variant="h6"
                  color="primary"
                  sx={{ mb: 1, fontWeight: 500 }}
               >
                  Restaurant Manager
               </Typography>
               <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ opacity: 0.8 }}
               >
                  {message}
               </Typography>
            </Box>
         </Paper>
      </Box>
   );
};

export default SessionLoader;