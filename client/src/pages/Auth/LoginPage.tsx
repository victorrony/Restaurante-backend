import React, { useState } from "react";
import { Box, TextField, Button, Typography, Alert, CircularProgress, Container, Paper, Link } from "@mui/material";
import { useLocation, Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const LoginPage: React.FC = () => {
   const [email, setEmail] = useState("");
   const [password, setPassword] = useState("");
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [loginError, setLoginError] = useState<string | null>(null);

   const { login, isAuthenticated, loading } = useAuth();
   const location = useLocation();

   // Redirect if already authenticated
   if (isAuthenticated) {
      const from = (location.state as any)?.from?.pathname || "/dashboard";
      return <Navigate to={from} replace />;
   }

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();

      if (!email || !password) {
         setLoginError("Por favor, preencha todos os campos");
         return;
      }

      setIsSubmitting(true);
      setLoginError(null);

      // Safety timeout to ensure loading never gets stuck
      const timeoutId = setTimeout(() => {
         setIsSubmitting(false);
         setLoginError("Timeout na requisição. Tente novamente.");
      }, 30000); // 30 seconds timeout

      try {
         await login({ email, password });
         // Success - AuthContext will handle redirect
         clearTimeout(timeoutId);
      } catch (error: any) {
         clearTimeout(timeoutId);
         setLoginError(error.message || "Erro ao fazer login. Verifique suas credenciais.");
      } finally {
         setIsSubmitting(false);
      }
   };

   return (
      <Container maxWidth="sm">
         <Box
            sx={{
               minHeight: "100vh",
               display: "flex",
               alignItems: "center",
               justifyContent: "center",
               background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
            }}
         >
            <Paper
               elevation={24}
               sx={{
                  p: 4,
                  borderRadius: 4,
                  width: "100%",
                  maxWidth: 400,
               }}
            >
               <Box textAlign="center" mb={4}>
                  <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                     🍽️ RestaurantePro
                  </Typography>
                  <Typography variant="h6" color="text.secondary" mt={1}>
                     Sistema de Gestão de Restaurante
                  </Typography>
               </Box>

               {loginError && (
                  <Alert severity="error" sx={{ mb: 3 }}>
                     {loginError}
                  </Alert>
               )}

               <form onSubmit={handleSubmit}>
                  <TextField
                     fullWidth
                     label="Email"
                     type="email"
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     margin="normal"
                     required
                     variant="outlined"
                     placeholder="usuario@restaurante.com"
                  />

                  <TextField
                     fullWidth
                     label="Senha"
                     type="password"
                     value={password}
                     onChange={(e) => setPassword(e.target.value)}
                     margin="normal"
                     required
                     variant="outlined"
                     placeholder="••••••••"
                  />

                  <Button
                     type="submit"
                     fullWidth
                     variant="contained"
                     size="large"
                     disabled={isSubmitting || loading}
                     sx={{ mt: 3, mb: 2, py: 1.5 }}
                  >
                     {(isSubmitting || loading) ? <CircularProgress size={24} /> : "Entrar"}
                  </Button>
               </form>

               <Box mt={4}>
                  <Typography variant="body2" color="text.secondary" textAlign="center">
                     Usuários de demonstração:
                  </Typography>
                  <Box mt={2} display="flex" flexDirection="column" gap={1}>
                     <Button
                        variant="outlined"
                        size="small"
                        onClick={() => {
                           setEmail("admin@restaurante.com");
                           setPassword("admin123");
                        }}
                     >
                        👨‍💼 Admin
                     </Button>
                     <Button
                        variant="outlined"
                        size="small"
                        onClick={() => {
                           setEmail("recepcionista@restaurante.com");
                           setPassword("recepcao123");
                        }}
                     >
                        🧑‍💼 Recepcionista
                     </Button>
                     <Button
                        variant="outlined"
                        size="small"
                        onClick={() => {
                           setEmail("cozinheira@restaurante.com");
                           setPassword("cozinha123");
                        }}
                     >
                        👨‍🍳 Cozinheira
                     </Button>
                  </Box>
               </Box>
            </Paper>
         </Box>
      </Container>
   );
};

export default LoginPage;
