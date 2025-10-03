import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Paper,
  Alert,
  Snackbar,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Avatar,
  Divider,
} from "@mui/material";
import {
  Settings,
  Person,
  Lock,
  VolumeUp,
} from "@mui/icons-material";
import settingsAPI, { ProfileData } from "../../services/settingsAPI";

interface PreferencesData {
  language: string;
  soundEnabled: boolean;
  soundVolume: number;
  orderNotifications: boolean;
  autoRefresh: boolean;
}

const CozinheiraSettings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error"
  });

  const [profileData, setProfileData] = useState<ProfileData | null>(null);

  const [preferences, setPreferences] = useState<PreferencesData>({
    language: "pt-BR",
    soundEnabled: true,
    soundVolume: 70,
    orderNotifications: true,
    autoRefresh: true,
  });

  const [passwordChange, setPasswordChange] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [profile, prefs] = await Promise.all([
        settingsAPI.getProfile(),
        settingsAPI.getPreferences<PreferencesData>()
      ]);

      setProfileData(profile);
      if (prefs && Object.keys(prefs).length > 0) {
        setPreferences(prefs);
      }
    } catch (error: any) {
      console.error('Error loading settings:', error);
      setSnackbar({
        open: true,
        message: error.response?.data?.error || "Erro ao carregar configurações",
        severity: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    if (!profileData) return;

    setSaving(true);
    try {
      await Promise.all([
        settingsAPI.updateProfile({
          name: profileData.name,
          phone: profileData.phone
        }),
        settingsAPI.updatePreferences(preferences)
      ]);

      setSnackbar({
        open: true,
        message: "Preferências salvas com sucesso!",
        severity: "success"
      });
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.response?.data?.error || "Erro ao salvar",
        severity: "error"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordChange.newPassword !== passwordChange.confirmPassword) {
      setSnackbar({
        open: true,
        message: "As senhas não coincidem",
        severity: "error"
      });
      return;
    }

    if (passwordChange.newPassword.length < 8) {
      setSnackbar({
        open: true,
        message: "A senha deve ter no mínimo 8 caracteres",
        severity: "error"
      });
      return;
    }

    setSaving(true);
    try {
      await settingsAPI.changePassword({
        currentPassword: passwordChange.currentPassword,
        newPassword: passwordChange.newPassword
      });

      setSnackbar({
        open: true,
        message: "Senha alterada com sucesso!",
        severity: "success"
      });
      setPasswordChange({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.response?.data?.error || "Erro ao alterar senha",
        severity: "error"
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!profileData) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">Erro ao carregar dados do perfil</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
        <Settings sx={{ mr: 2, fontSize: 32, color: "secondary.main" }} />
        <Box>
          <Typography variant="h4" component="h1">
            Minhas Preferências
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Configurações básicas e senha
          </Typography>
        </Box>
        <Chip
          label="COZINHEIRA"
          color="secondary"
          size="small"
          sx={{ ml: 2 }}
        />
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        Como Cozinheira, você pode alterar sua senha e preferências básicas de notificação.
      </Alert>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardHeader title="Meu Perfil" avatar={<Person />} />
            <CardContent>
              <Box sx={{ textAlign: "center", mb: 3 }}>
                <Avatar sx={{ width: 100, height: 100, mx: "auto", mb: 2, bgcolor: "secondary.main" }}>
                  {profileData.name.charAt(0)}
                </Avatar>
                <Typography variant="h6">{profileData.name}</Typography>
                <Typography variant="body2" color="text.secondary">{profileData.email}</Typography>
                <Chip label="COZINHEIRA" color="secondary" size="small" sx={{ mt: 1 }} />
              </Box>
              <Divider sx={{ my: 2 }} />
              <TextField
                fullWidth
                label="Nome"
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Telefone"
                value={profileData.phone || ""}
                onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="E-mail"
                value={profileData.email}
                disabled
                helperText="Fale com o admin para alterar"
                size="small"
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardHeader title="Preferências" avatar={<VolumeUp />} />
            <CardContent>
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Idioma</InputLabel>
                <Select
                  value={preferences.language}
                  onChange={(e) => setPreferences({ ...preferences, language: e.target.value })}
                >
                  <MenuItem value="pt-BR">Português</MenuItem>
                  <MenuItem value="en-US">English</MenuItem>
                  <MenuItem value="es-ES">Español</MenuItem>
                </Select>
              </FormControl>

              <FormControlLabel
                control={
                  <Switch
                    checked={preferences.orderNotifications}
                    onChange={(e) => setPreferences({ ...preferences, orderNotifications: e.target.checked })}
                  />
                }
                label="Notificações de Pedidos"
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={preferences.soundEnabled}
                    onChange={(e) => setPreferences({ ...preferences, soundEnabled: e.target.checked })}
                  />
                }
                label="Som de Notificações"
              />

              {preferences.soundEnabled && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" gutterBottom>
                    Volume: {preferences.soundVolume}%
                  </Typography>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={preferences.soundVolume}
                    onChange={(e) => setPreferences({ ...preferences, soundVolume: Number(e.target.value) })}
                    style={{ width: "100%" }}
                  />
                </Box>
              )}

              <FormControlLabel
                control={
                  <Switch
                    checked={preferences.autoRefresh}
                    onChange={(e) => setPreferences({ ...preferences, autoRefresh: e.target.checked })}
                  />
                }
                label="Atualização Automática"
                sx={{ mt: 2 }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardHeader title="Alterar Senha" avatar={<Lock />} />
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    type="password"
                    label="Senha Atual"
                    value={passwordChange.currentPassword}
                    onChange={(e) => setPasswordChange({ ...passwordChange, currentPassword: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    type="password"
                    label="Nova Senha"
                    value={passwordChange.newPassword}
                    onChange={(e) => setPasswordChange({ ...passwordChange, newPassword: e.target.value })}
                    helperText="Mínimo 8 caracteres"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    type="password"
                    label="Confirmar Senha"
                    value={passwordChange.confirmPassword}
                    onChange={(e) => setPasswordChange({ ...passwordChange, confirmPassword: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button
                    variant="contained"
                    color="secondary"
                    fullWidth
                    onClick={handleChangePassword}
                    disabled={saving || !passwordChange.currentPassword || !passwordChange.newPassword || !passwordChange.confirmPassword}
                  >
                    {saving ? "Alterando..." : "Alterar Senha"}
                  </Button>
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Alert severity="warning" icon={<Lock />}>
                <Typography variant="body2"><strong>Segurança:</strong></Typography>
                <Typography variant="caption">
                  • Você pode ter apenas <strong>1 sessão ativa</strong><br />
                  • Sua sessão expira em <strong>2 horas</strong><br />
                  • Máximo de <strong>3 tentativas</strong> de login
                </Typography>
              </Alert>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ mt: 3, p: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <Typography variant="body2" color="text.secondary">
              {profileData.lastLoginAt
                ? `Último login: ${new Date(profileData.lastLoginAt).toLocaleString('pt-BR')}`
                : 'Primeira vez no sistema'}
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="secondary"
            onClick={handleSaveConfig}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={20} /> : <Settings />}
          >
            {saving ? "Salvando..." : "Salvar Preferências"}
          </Button>
        </Box>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CozinheiraSettings;
