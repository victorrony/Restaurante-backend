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
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
} from "@mui/material";
import {
  Settings,
  Notifications,
  Person,
  Lock,
  Delete,
} from "@mui/icons-material";
import settingsAPI, { ProfileData, SessionData } from "../../services/settingsAPI";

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

interface PreferencesData {
  language: string;
  theme: string;
  tableViewMode: string;
  autoRefresh: boolean;
  autoRefreshInterval: number;
  orderNotifications: boolean;
  tableNotifications: boolean;
  reservationNotifications: boolean;
  soundEnabled: boolean;
  pushNotifications: boolean;
}

const RecepcionistaSettings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error"
  });

  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [sessions, setSessions] = useState<SessionData[]>([]);

  const [preferences, setPreferences] = useState<PreferencesData>({
    language: "pt-BR",
    theme: "light",
    tableViewMode: "grid",
    autoRefresh: true,
    autoRefreshInterval: 30,
    orderNotifications: true,
    tableNotifications: true,
    reservationNotifications: true,
    soundEnabled: true,
    pushNotifications: true,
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
      const [profile, prefs, sessionsData] = await Promise.all([
        settingsAPI.getProfile(),
        settingsAPI.getPreferences<PreferencesData>(),
        settingsAPI.getSessions()
      ]);

      setProfileData(profile);
      setSessions(sessionsData);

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

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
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
        message: "Configurações salvas com sucesso!",
        severity: "success"
      });
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.response?.data?.error || "Erro ao salvar configurações",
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

  const handleTerminateOtherSessions = async () => {
    try {
      await settingsAPI.terminateOtherSessions();
      setSnackbar({
        open: true,
        message: "Outras sessões encerradas",
        severity: "success"
      });
      // Recarregar sessões
      const sessionsData = await settingsAPI.getSessions();
      setSessions(sessionsData);
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.response?.data?.error || "Erro ao encerrar sessões",
        severity: "error"
      });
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
                        value={profileData.phone || ""}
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
                        checked={preferences.orderNotifications}
                        onChange={(e) => setPreferences({
                          ...preferences,
                          orderNotifications: e.target.checked
                        })}
                      />
                    }
                    label="Notificações de Novos Pedidos"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.tableNotifications}
                        onChange={(e) => setPreferences({
                          ...preferences,
                          tableNotifications: e.target.checked
                        })}
                      />
                    }
                    label="Notificações de Mesas"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.reservationNotifications}
                        onChange={(e) => setPreferences({
                          ...preferences,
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
                        checked={preferences.pushNotifications}
                        onChange={(e) => setPreferences({
                          ...preferences,
                          pushNotifications: e.target.checked
                        })}
                      />
                    }
                    label="Notificações Push"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.soundEnabled}
                        onChange={(e) => setPreferences({
                          ...preferences,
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
                  <Alert severity="info" sx={{ mb: 2 }}>
                    Você pode ter até <strong>3 sessões ativas</strong> simultaneamente.
                  </Alert>

                  {sessions.length > 0 ? (
                    <List>
                      {sessions.map((session, index) => (
                        <React.Fragment key={session.sessionId}>
                          <ListItem>
                            <ListItemText
                              primary={session.userAgent || 'Navegador desconhecido'}
                              secondary={`${session.ipAddress} • ${new Date(session.lastActivity).toLocaleString('pt-BR')}`}
                            />
                          </ListItem>
                          {index < sessions.length - 1 && <Divider />}
                        </React.Fragment>
                      ))}
                    </List>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Apenas a sessão atual está ativa.
                    </Typography>
                  )}

                  <Button
                    variant="outlined"
                    color="error"
                    fullWidth
                    sx={{ mt: 2 }}
                    onClick={handleTerminateOtherSessions}
                    disabled={sessions.length <= 1}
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
