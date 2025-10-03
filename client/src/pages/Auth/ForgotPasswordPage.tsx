import React, { useState } from "react";
import {
   Box,
   TextField,
   Button,
   Typography,
   Alert,
   CircularProgress,
   Container,
   Paper,
   Link,
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { passwordResetAPI } from "../../services/passwordResetService";
import { ArrowBack, Email } from "@mui/icons-material";

const ForgotPasswordPage: React.FC = () => {
   const [email, setEmail] = useState("");
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [error, setError] = useState<string | null>(null);
   const [success, setSuccess] = useState(false);
   const [emailError, setEmailError] = useState<string | null>(null);

   const navigate = useNavigate();

   const validateEmail = (email: string): boolean => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
   };

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();

      // Clear previous errors
      setError(null);
      setEmailError(null);

      // Validate email
      if (!email) {
         setEmailError("Por favor, digite seu email");
         return;
      }

      if (!validateEmail(email)) {
         setEmailError("Por favor, digite um email válido");
         return;
      }

      setIsSubmitting(true);

      try {
         await passwordResetAPI.forgotPassword({ email });
         setSuccess(true);
      } catch (error: any) {
         if (error.response?.data?.message) {
            setError(error.response.data.message);
         } else {
            setError("Erro ao enviar email de recuperação. Tente novamente.");
         }
      } finally {
         setIsSubmitting(false);
      }
   };

   const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setEmail(e.target.value);
      if (emailError) {
         setEmailError(null);
      }
   };

   if (success) {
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
                     textAlign: "center",
                  }}
               >
                  <Box mb={4}>
                     <Email sx={{ fontSize: 64, color: "primary.main", mb: 2 }} />
                     <Typography variant="h5" component="h1" fontWeight="bold" color="primary">
                        Email Enviado!
                     </Typography>
                  </Box>

                  <Alert severity="success" sx={{ mb: 3, textAlign: "left" }}>
                     Enviamos um link de recuperação de senha para <strong>{email}</strong>.
                     Verifique sua caixa de entrada e spam.
                  </Alert>

                  <Typography variant="body2" color="text.secondary" mb={3}>
                     O link expira em 1 hora. Se não receber o email, você pode tentar novamente.
                  </Typography>

                  <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                     <Button
                        variant="outlined"
                        fullWidth
                        onClick={() => {
                           setSuccess(false);
                           setEmail("");
                        }}
                     >
                        Enviar Novamente
                     </Button>

                     <Button
                        component={RouterLink}
                        to="/login"
                        variant="text"
                        startIcon={<ArrowBack />}
                        fullWidth
                     >
                        Voltar ao Login
                     </Button>
                  </Box>
               </Paper>
            </Box>
         </Container>
      );
   }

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
                     Recuperar Senha
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mt={2}>
                     Digite seu email para receber o link de recuperação
                  </Typography>
               </Box>

               {error && (
                  <Alert severity="error" sx={{ mb: 3 }}>
                     {error}
                  </Alert>
               )}

               <form onSubmit={handleSubmit}>
                  <TextField
                     fullWidth
                     label="Email"
                     type="email"
                     value={email}
                     onChange={handleEmailChange}
                     margin="normal"
                     required
                     variant="outlined"
                     placeholder="usuario@restaurante.com"
                     error={!!emailError}
                     helperText={emailError}
                     InputProps={{
                        startAdornment: <Email sx={{ mr: 1, color: "action.active" }} />,
                     }}
                  />

                  <Button
                     type="submit"
                     fullWidth
                     variant="contained"
                     size="large"
                     disabled={isSubmitting}
                     sx={{ mt: 3, mb: 2, py: 1.5 }}
                  >
                     {isSubmitting ? (
                        <>
                           <CircularProgress size={20} sx={{ mr: 1 }} />
                           Enviando...
                        </>
                     ) : (
                        "Enviar Link de Recuperação"
                     )}
                  </Button>
               </form>

               <Box mt={3} textAlign="center">
                  <Link
                     component={RouterLink}
                     to="/login"
                     variant="body2"
                     color="primary"
                     sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        textDecoration: "none",
                        "&:hover": {
                           textDecoration: "underline",
                        },
                     }}
                  >
                     <ArrowBack sx={{ fontSize: 16, mr: 0.5 }} />
                     Voltar ao Login
                  </Link>
               </Box>
            </Paper>
         </Box>
      </Container>
   );
};

export default ForgotPasswordPage;