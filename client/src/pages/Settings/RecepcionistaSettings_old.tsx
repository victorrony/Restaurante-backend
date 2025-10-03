import React, { useState } from "react";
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
  Tab,
  Tabs,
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
} from "@mui/material";
import {
  Settings,
  Notifications,
  Person,
  Lock,
} from "@mui/icons-material";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`recep-config-tabpanel-${index}`}
      aria-labelledby={`recep-config-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const RecepcionistaSettings: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error"
  });

  const [profileData, setProfileData] = useState({
    name: "Maria Silva",
    email: "recep@restaurante.com",
    phone: "(11) 98888-8888",
    avatar: "",
  });

  const [notificationConfig, setNotificationConfig] = useState({
    orderNotifications: true,
    tableNotifications: true,
    reservationNotifications: true,
    soundEnabled: true,
    pushNotifications: true,
  });

  const [preferences, setPreferences] = useState({
    language: "pt-BR",
    theme: "light",
    tableViewMode: "grid",
    autoRefresh: true,
    autoRefreshInterval: 30,
  });

  const [passwordChange, setPasswordChange] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSnackbar({
        open: true,
        message: "Configurações salvas com sucesso!",
        severity: "success"
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Erro ao salvar configurações",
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

    setSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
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
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Erro ao alterar senha",
        severity: "error"
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
        <Settings sx={{ mr: 2, fontSize: 32, color: "primary.main" }} />
        <Box>
          <Typography variant="h4" component="h1">
            Minhas Configurações
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Preferências pessoais e notificações
          </Typography>
        </Box>
        <Chip
          label="RECEPCIONISTA"
          color="primary"
          size="small"
          sx={{ ml: 2 }}
        />
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        Como Recepcionista, você pode configurar suas preferências pessoais e notificações.
        Para configurações do sistema, entre em contato com o administrador.
      </Alert>

      <Paper sx={{ width: "100%" }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: "divider" }}
        >
          <Tab icon={<Person />} label="Perfil" />
          <Tab icon={<Notifications />} label="Notificações" />
          <Tab icon={<Settings />} label="Preferências" />
          <Tab icon={<Lock />} label="Segurança" />
        </Tabs>

        {/* Tab 1: Perfil */}
        <TabPanel value={activeTab} index={0}>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Dados do Perfil
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent sx={{ textAlign: "center" }}>
                  <Avatar
                    sx={{ width: 120, height: 120, mx: "auto", mb: 2, bgcolor: "primary.main" }}
                  >
                    {profileData.name.charAt(0)}
                  </Avatar>
                  <Typography variant="h6">{profileData.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {profileData.email}
                  </Typography>
                  <Chip
                    label="RECEPCIONISTA"
                    color="primary"
                    size="small"
                    sx={{ mt: 2 }}
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={8}>
              <Card>
                <CardHeader title="Informações Pessoais" />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Nome Completo"
                        value={profileData.name}
                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        type="email"
                        label="E-mail"
                        value={profileData.email}
                        disabled
                        helperText="Entre em contato com o admin para alterar o e-mail"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Telefone"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Tab 2: Notificações */}
        <TabPanel value={activeTab} index={1}>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Configurações de Notificações
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Tipos de Notificação" />
                <CardContent>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationConfig.orderNotifications}
                        onChange={(e) => setNotificationConfig({
                          ...notificationConfig,
                          orderNotifications: e.target.checked
                        })}
                      />
                    }
                    label="Notificações de Novos Pedidos"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationConfig.tableNotifications}
                        onChange={(e) => setNotificationConfig({
                          ...notificationConfig,
                          tableNotifications: e.target.checked
                        })}
                      />
                    }
                    label="Notificações de Mesas"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationConfig.reservationNotifications}
                        onChange={(e) => setNotificationConfig({
                          ...notificationConfig,
                          reservationNotifications: e.target.checked
                        })}
                      />
                    }
                    label="Notificações de Reservas"
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Canais de Notificação" />
                <CardContent>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationConfig.pushNotifications}
                        onChange={(e) => setNotificationConfig({
                          ...notificationConfig,
                          pushNotifications: e.target.checked
                        })}
                      />
                    }
                    label="Notificações Push"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationConfig.soundEnabled}
                        onChange={(e) => setNotificationConfig({
                          ...notificationConfig,
                          soundEnabled: e.target.checked
                        })}
                      />
                    }
                    label="Som das Notificações"
                  />
                  <Alert severity="info" sx={{ mt: 2 }}>
                    As notificações por e-mail são gerenciadas pelo administrador do sistema.
                  </Alert>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Tab 3: Preferências */}
        <TabPanel value={activeTab} index={2}>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Preferências de Interface
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Idioma e Região" />
                <CardContent>
                  <FormControl fullWidth>
                    <InputLabel>Idioma</InputLabel>
                    <Select
                      value={preferences.language}
                      onChange={(e) => setPreferences({ ...preferences, language: e.target.value })}
                    >
                      <MenuItem value="pt-BR">Português (Brasil)</MenuItem>
                      <MenuItem value="en-US">English (US)</MenuItem>
                      <MenuItem value="es-ES">Español</MenuItem>
                    </Select>
                  </FormControl>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Visualização" />
                <CardContent>
                  <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Modo de Exibição de Mesas</InputLabel>
                    <Select
                      value={preferences.tableViewMode}
                      onChange={(e) => setPreferences({ ...preferences, tableViewMode: e.target.value })}
                    >
                      <MenuItem value="grid">Grade</MenuItem>
                      <MenuItem value="list">Lista</MenuItem>
                      <MenuItem value="compact">Compacto</MenuItem>
                    </Select>
                  </FormControl>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.autoRefresh}
                        onChange={(e) => setPreferences({ ...preferences, autoRefresh: e.target.checked })}
                      />
                    }
                    label="Atualização Automática"
                  />
                  {preferences.autoRefresh && (
                    <TextField
                      fullWidth
                      type="number"
                      label="Intervalo de Atualização (segundos)"
                      value={preferences.autoRefreshInterval}
                      onChange={(e) => setPreferences({
                        ...preferences,
                        autoRefreshInterval: Number(e.target.value)
                      })}
                      sx={{ mt: 2 }}
                      inputProps={{ min: 10, max: 120 }}
                    />
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Tab 4: Segurança */}
        <TabPanel value={activeTab} index={3}>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Segurança da Conta
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Alterar Senha" />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        type="password"
                        label="Senha Atual"
                        value={passwordChange.currentPassword}
                        onChange={(e) => setPasswordChange({
                          ...passwordChange,
                          currentPassword: e.target.value
                        })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        type="password"
                        label="Nova Senha"
                        value={passwordChange.newPassword}
                        onChange={(e) => setPasswordChange({
                          ...passwordChange,
                          newPassword: e.target.value
                        })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        type="password"
                        label="Confirmar Nova Senha"
                        value={passwordChange.confirmPassword}
                        onChange={(e) => setPasswordChange({
                          ...passwordChange,
                          confirmPassword: e.target.value
                        })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Button
                        variant="contained"
                        fullWidth
                        onClick={handleChangePassword}
                        disabled={
                          saving ||
                          !passwordChange.currentPassword ||
                          !passwordChange.newPassword ||
                          !passwordChange.confirmPassword
                        }
                      >
                        {saving ? "Alterando..." : "Alterar Senha"}
                      </Button>
                    </Grid>
                  </Grid>
                  <Alert severity="warning" sx={{ mt: 2 }}>
                    A senha deve ter no mínimo 8 caracteres, incluindo letras e números.
                  </Alert>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Sessões Ativas" />
                <CardContent>
                  <Alert severity="info">
                    Você pode ter até <strong>3 sessões ativas</strong> simultaneamente.
                  </Alert>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                    <strong>Sessões atuais:</strong>
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    • Computador Desktop - Agora
                  </Typography>
                  <Typography variant="body2">
                    • Tablet - Há 2 horas
                  </Typography>
                  <Button
                    variant="outlined"
                    color="error"
                    fullWidth
                    sx={{ mt: 2 }}
                    onClick={() => setSnackbar({
                      open: true,
                      message: "Outras sessões encerradas",
                      severity: "success"
                    })}
                  >
                    Encerrar Outras Sessões
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
      </Paper>

      <Box sx={{ mt: 3, display: "flex", gap: 2 }}>
        <Button
          variant="contained"
          onClick={handleSaveConfig}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={20} /> : <Settings />}
        >
          {saving ? "Salvando..." : "Salvar Configurações"}
        </Button>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default RecepcionistaSettings;
