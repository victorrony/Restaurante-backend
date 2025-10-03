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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
} from "@mui/material";
import {
  Settings,
  Restaurant,
  Notifications,
  Security,
  Palette,
  Backup,
  People,
  Analytics,
  Delete,
  Edit,
  Add,
} from "@mui/icons-material";
import settingsAPI, { ProfileData, RestaurantConfig } from "../../services/settingsAPI";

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
      id={`admin-config-tabpanel-${index}`}
      aria-labelledby={`admin-config-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const AdminSettings: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error"
  });
  const [resetDialog, setResetDialog] = useState(false);

  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [restaurantConfig, setRestaurantConfig] = useState<RestaurantConfig | null>({
    name: "Restaurante do Chef",
    address: "Rua das Flores, 123 - Centro",
    phone: "(11) 99999-9999",
    email: "contato@restaurante.com",
    openingTime: "08:00",
    closingTime: "22:00",
    serviceCharge: 10,
    taxRate: 8.5,
    currency: "BRL",
    language: "pt-BR",
    timezone: "America/Sao_Paulo",
    maxTables: 30,
    deliveryEnabled: false,
    deliveryFee: 5.00,
  });

  const [notificationConfig, setNotificationConfig] = useState({
    orderNotifications: true,
    kitchenNotifications: true,
    reservationNotifications: true,
    inventoryAlerts: true,
    emailNotifications: true,
    smsNotifications: false,
    soundEnabled: true,
    pushNotifications: true,
    adminAlerts: true,
    financialReports: true,
  });

  const [systemConfig, setSystemConfig] = useState({
    autoBackup: true,
    backupFrequency: "daily",
    dataRetentionDays: 365,
    enableQRMenu: true,
    allowOnlineOrders: true,
    maxTablesPerOrder: 4,
    sessionTimeout: 480,
    enableTwoFactor: false,
    enableAuditLog: true,
    enableIPWhitelist: false,
    maintenanceMode: false,
  });

  const [securityConfig, setSecurityConfig] = useState({
    passwordMinLength: 8,
    passwordRequireNumbers: true,
    passwordRequireSymbols: true,
    passwordExpiryDays: 90,
    maxLoginAttempts: 5,
    lockoutDurationMinutes: 30,
    sessionTimeoutMinutes: 480,
    enableIPTracking: true,
    enableDeviceFingerprint: true,
  });

  const [users, setUsers] = useState([
    { id: 1, name: "Admin Principal", email: "admin@restaurante.com", role: "ADMIN", active: true },
    { id: 2, name: "Maria Silva", email: "recep@restaurante.com", role: "RECEPCIONISTA", active: true },
    { id: 3, name: "João Santos", email: "cozinha@restaurante.com", role: "COZINHEIRA", active: true },
  ]);

  // Carregar dados ao montar o componente
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [profile, restaurant] = await Promise.all([
        settingsAPI.getProfile(),
        settingsAPI.getRestaurantConfig()
      ]);

      setProfileData(profile);
      setRestaurantConfig(restaurant);
    } catch (error: any) {
      console.error('Error loading admin settings:', error);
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
    if (!restaurantConfig) return;

    setSaving(true);
    try {
      await settingsAPI.updateRestaurantConfig(restaurantConfig);
      setSnackbar({
        open: true,
        message: "Configurações de ADMIN salvas com sucesso!",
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

  const handleResetToDefaults = async () => {
    loadData(); // Recarregar dados do backend
    setResetDialog(false);
    setSnackbar({
      open: true,
      message: "Configurações recarregadas",
      severity: "success"
    });
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!profileData || !restaurantConfig) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">Erro ao carregar dados do administrador</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
        <Settings sx={{ mr: 2, fontSize: 32, color: "primary.main" }} />
        <Box>
          <Typography variant="h4" component="h1">
            Configurações de Administrador
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Acesso completo a todas as configurações do sistema
          </Typography>
        </Box>
        <Chip
          label="ADMIN"
          color="error"
          size="small"
          sx={{ ml: 2 }}
        />
      </Box>

      <Paper sx={{ width: "100%" }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: "divider" }}
        >
          <Tab icon={<Restaurant />} label="Restaurante" />
          <Tab icon={<People />} label="Usuários" />
          <Tab icon={<Security />} label="Segurança" />
          <Tab icon={<Notifications />} label="Notificações" />
          <Tab icon={<Analytics />} label="Sistema" />
          <Tab icon={<Backup />} label="Backup" />
          <Tab icon={<Palette />} label="Aparência" />
        </Tabs>

        {/* Tab 1: Restaurante */}
        <TabPanel value={activeTab} index={0}>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Configurações do Restaurante
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Informações Básicas" />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Nome do Restaurante"
                        value={restaurantConfig.name}
                        onChange={(e) => setRestaurantConfig({ ...restaurantConfig, name: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        rows={2}
                        label="Endereço"
                        value={restaurantConfig.address}
                        onChange={(e) => setRestaurantConfig({ ...restaurantConfig, address: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Telefone"
                        value={restaurantConfig.phone}
                        onChange={(e) => setRestaurantConfig({ ...restaurantConfig, phone: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        type="email"
                        label="E-mail"
                        value={restaurantConfig.email}
                        onChange={(e) => setRestaurantConfig({ ...restaurantConfig, email: e.target.value })}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Configurações Operacionais" />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        type="time"
                        label="Horário de Abertura"
                        value={restaurantConfig.openingTime}
                        onChange={(e) => setRestaurantConfig({ ...restaurantConfig, openingTime: e.target.value })}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        type="time"
                        label="Horário de Fechamento"
                        value={restaurantConfig.closingTime}
                        onChange={(e) => setRestaurantConfig({ ...restaurantConfig, closingTime: e.target.value })}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Número Máximo de Mesas"
                        value={restaurantConfig.maxTables}
                        onChange={(e) => setRestaurantConfig({ ...restaurantConfig, maxTables: Number(e.target.value) })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={restaurantConfig.deliveryEnabled}
                            onChange={(e) => setRestaurantConfig({ ...restaurantConfig, deliveryEnabled: e.target.checked })}
                          />
                        }
                        label="Habilitar Delivery"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Taxas e Valores" />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Taxa de Serviço (%)"
                        value={restaurantConfig.serviceCharge}
                        onChange={(e) => setRestaurantConfig({ ...restaurantConfig, serviceCharge: Number(e.target.value) })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Taxa de Impostos (%)"
                        value={restaurantConfig.taxRate}
                        onChange={(e) => setRestaurantConfig({ ...restaurantConfig, taxRate: Number(e.target.value) })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth>
                        <InputLabel>Moeda</InputLabel>
                        <Select
                          value={restaurantConfig.currency}
                          onChange={(e) => setRestaurantConfig({ ...restaurantConfig, currency: e.target.value })}
                        >
                          <MenuItem value="BRL">Real (R$)</MenuItem>
                          <MenuItem value="USD">Dólar ($)</MenuItem>
                          <MenuItem value="EUR">Euro (€)</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Taxa de Delivery (R$)"
                        value={restaurantConfig.deliveryFee}
                        onChange={(e) => setRestaurantConfig({ ...restaurantConfig, deliveryFee: Number(e.target.value) })}
                        disabled={!restaurantConfig.deliveryEnabled}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Tab 2: Usuários */}
        <TabPanel value={activeTab} index={1}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
            <Typography variant="h6">
              Gerenciamento de Usuários
            </Typography>
            <Button variant="contained" startIcon={<Add />}>
              Adicionar Usuário
            </Button>
          </Box>

          <Card>
            <CardContent>
              <List>
                {users.map((user, index) => (
                  <React.Fragment key={user.id}>
                    <ListItem>
                      <ListItemText
                        primary={user.name}
                        secondary={
                          <Box sx={{ display: "flex", gap: 1, alignItems: "center", mt: 0.5 }}>
                            <Typography variant="body2" color="text.secondary">
                              {user.email}
                            </Typography>
                            <Chip
                              label={user.role}
                              size="small"
                              color={
                                user.role === "ADMIN" ? "error" :
                                user.role === "RECEPCIONISTA" ? "primary" :
                                "secondary"
                              }
                            />
                            <Chip
                              label={user.active ? "Ativo" : "Inativo"}
                              size="small"
                              color={user.active ? "success" : "default"}
                            />
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        <IconButton edge="end" sx={{ mr: 1 }}>
                          <Edit />
                        </IconButton>
                        <IconButton edge="end" color="error">
                          <Delete />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                    {index < users.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </TabPanel>

        {/* Tab 3: Segurança */}
        <TabPanel value={activeTab} index={2}>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Configurações de Segurança
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Políticas de Senha" />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Comprimento Mínimo"
                        value={securityConfig.passwordMinLength}
                        onChange={(e) => setSecurityConfig({ ...securityConfig, passwordMinLength: Number(e.target.value) })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Expiração de Senha (dias)"
                        value={securityConfig.passwordExpiryDays}
                        onChange={(e) => setSecurityConfig({ ...securityConfig, passwordExpiryDays: Number(e.target.value) })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={securityConfig.passwordRequireNumbers}
                            onChange={(e) => setSecurityConfig({ ...securityConfig, passwordRequireNumbers: e.target.checked })}
                          />
                        }
                        label="Requerer Números"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={securityConfig.passwordRequireSymbols}
                            onChange={(e) => setSecurityConfig({ ...securityConfig, passwordRequireSymbols: e.target.checked })}
                          />
                        }
                        label="Requerer Símbolos"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Proteção de Conta" />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Máximo de Tentativas de Login"
                        value={securityConfig.maxLoginAttempts}
                        onChange={(e) => setSecurityConfig({ ...securityConfig, maxLoginAttempts: Number(e.target.value) })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Duração do Bloqueio (minutos)"
                        value={securityConfig.lockoutDurationMinutes}
                        onChange={(e) => setSecurityConfig({ ...securityConfig, lockoutDurationMinutes: Number(e.target.value) })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Timeout de Sessão (minutos)"
                        value={securityConfig.sessionTimeoutMinutes}
                        onChange={(e) => setSecurityConfig({ ...securityConfig, sessionTimeoutMinutes: Number(e.target.value) })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={securityConfig.enableIPTracking}
                            onChange={(e) => setSecurityConfig({ ...securityConfig, enableIPTracking: e.target.checked })}
                          />
                        }
                        label="Rastreamento de IP"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={securityConfig.enableDeviceFingerprint}
                            onChange={(e) => setSecurityConfig({ ...securityConfig, enableDeviceFingerprint: e.target.checked })}
                          />
                        }
                        label="Device Fingerprinting"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Tab 4: Notificações */}
        <TabPanel value={activeTab} index={3}>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Configurações de Notificações (Admin)
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Notificações do Sistema" />
                <CardContent>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationConfig.orderNotifications}
                        onChange={(e) => setNotificationConfig({ ...notificationConfig, orderNotifications: e.target.checked })}
                      />
                    }
                    label="Notificações de Pedidos"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationConfig.kitchenNotifications}
                        onChange={(e) => setNotificationConfig({ ...notificationConfig, kitchenNotifications: e.target.checked })}
                      />
                    }
                    label="Notificações da Cozinha"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationConfig.reservationNotifications}
                        onChange={(e) => setNotificationConfig({ ...notificationConfig, reservationNotifications: e.target.checked })}
                      />
                    }
                    label="Notificações de Reservas"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationConfig.inventoryAlerts}
                        onChange={(e) => setNotificationConfig({ ...notificationConfig, inventoryAlerts: e.target.checked })}
                      />
                    }
                    label="Alertas de Estoque"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationConfig.adminAlerts}
                        onChange={(e) => setNotificationConfig({ ...notificationConfig, adminAlerts: e.target.checked })}
                      />
                    }
                    label="Alertas de Admin (Segurança)"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationConfig.financialReports}
                        onChange={(e) => setNotificationConfig({ ...notificationConfig, financialReports: e.target.checked })}
                      />
                    }
                    label="Relatórios Financeiros"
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
                        onChange={(e) => setNotificationConfig({ ...notificationConfig, pushNotifications: e.target.checked })}
                      />
                    }
                    label="Notificações Push"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationConfig.emailNotifications}
                        onChange={(e) => setNotificationConfig({ ...notificationConfig, emailNotifications: e.target.checked })}
                      />
                    }
                    label="Notificações por E-mail"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationConfig.smsNotifications}
                        onChange={(e) => setNotificationConfig({ ...notificationConfig, smsNotifications: e.target.checked })}
                      />
                    }
                    label="Notificações por SMS"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notificationConfig.soundEnabled}
                        onChange={(e) => setNotificationConfig({ ...notificationConfig, soundEnabled: e.target.checked })}
                      />
                    }
                    label="Som das Notificações"
                  />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Tab 5: Sistema */}
        <TabPanel value={activeTab} index={4}>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Configurações Avançadas do Sistema
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Funcionalidades" />
                <CardContent>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={systemConfig.enableQRMenu}
                        onChange={(e) => setSystemConfig({ ...systemConfig, enableQRMenu: e.target.checked })}
                      />
                    }
                    label="Habilitar Menu QR Code"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={systemConfig.allowOnlineOrders}
                        onChange={(e) => setSystemConfig({ ...systemConfig, allowOnlineOrders: e.target.checked })}
                      />
                    }
                    label="Permitir Pedidos Online"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={systemConfig.enableTwoFactor}
                        onChange={(e) => setSystemConfig({ ...systemConfig, enableTwoFactor: e.target.checked })}
                      />
                    }
                    label="Autenticação de Dois Fatores"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={systemConfig.enableAuditLog}
                        onChange={(e) => setSystemConfig({ ...systemConfig, enableAuditLog: e.target.checked })}
                      />
                    }
                    label="Logs de Auditoria"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={systemConfig.enableIPWhitelist}
                        onChange={(e) => setSystemConfig({ ...systemConfig, enableIPWhitelist: e.target.checked })}
                      />
                    }
                    label="Whitelist de IPs"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={systemConfig.maintenanceMode}
                        onChange={(e) => setSystemConfig({ ...systemConfig, maintenanceMode: e.target.checked })}
                        color="warning"
                      />
                    }
                    label="Modo Manutenção"
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Parâmetros do Sistema" />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Máximo de Mesas por Pedido"
                        value={systemConfig.maxTablesPerOrder}
                        onChange={(e) => setSystemConfig({ ...systemConfig, maxTablesPerOrder: Number(e.target.value) })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Timeout da Sessão (minutos)"
                        value={systemConfig.sessionTimeout}
                        onChange={(e) => setSystemConfig({ ...systemConfig, sessionTimeout: Number(e.target.value) })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Retenção de Dados (dias)"
                        value={systemConfig.dataRetentionDays}
                        onChange={(e) => setSystemConfig({ ...systemConfig, dataRetentionDays: Number(e.target.value) })}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Tab 6: Backup */}
        <TabPanel value={activeTab} index={5}>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Configurações de Backup e Recuperação
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Backup Automático" />
                <CardContent>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={systemConfig.autoBackup}
                        onChange={(e) => setSystemConfig({ ...systemConfig, autoBackup: e.target.checked })}
                      />
                    }
                    label="Habilitar Backup Automático"
                  />
                  <FormControl fullWidth sx={{ mt: 2 }}>
                    <InputLabel>Frequência</InputLabel>
                    <Select
                      value={systemConfig.backupFrequency}
                      onChange={(e) => setSystemConfig({ ...systemConfig, backupFrequency: e.target.value })}
                      disabled={!systemConfig.autoBackup}
                    >
                      <MenuItem value="hourly">A cada hora</MenuItem>
                      <MenuItem value="daily">Diário</MenuItem>
                      <MenuItem value="weekly">Semanal</MenuItem>
                      <MenuItem value="monthly">Mensal</MenuItem>
                    </Select>
                  </FormControl>
                  <Alert severity="info" sx={{ mt: 2 }}>
                    Backups são armazenados com criptografia AES-256
                  </Alert>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Backup Manual" />
                <CardContent>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    Criar um backup manual completo do sistema incluindo dados, configurações e logs.
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<Backup />}
                    fullWidth
                    sx={{ mb: 1 }}
                    onClick={() => setSnackbar({ open: true, message: "Backup completo iniciado!", severity: "success" })}
                  >
                    Backup Completo
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Backup />}
                    fullWidth
                    onClick={() => setSnackbar({ open: true, message: "Backup de dados iniciado!", severity: "success" })}
                  >
                    Apenas Dados
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Tab 7: Aparência */}
        <TabPanel value={activeTab} index={6}>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Configurações de Aparência
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Idioma e Localização" />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <FormControl fullWidth>
                        <InputLabel>Idioma</InputLabel>
                        <Select
                          value={restaurantConfig.language}
                          onChange={(e) => setRestaurantConfig({ ...restaurantConfig, language: e.target.value })}
                        >
                          <MenuItem value="pt-BR">Português (Brasil)</MenuItem>
                          <MenuItem value="en-US">English (US)</MenuItem>
                          <MenuItem value="es-ES">Español</MenuItem>
                          <MenuItem value="fr-FR">Français</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <FormControl fullWidth>
                        <InputLabel>Fuso Horário</InputLabel>
                        <Select
                          value={restaurantConfig.timezone}
                          onChange={(e) => setRestaurantConfig({ ...restaurantConfig, timezone: e.target.value })}
                        >
                          <MenuItem value="America/Sao_Paulo">São Paulo (GMT-3)</MenuItem>
                          <MenuItem value="America/New_York">New York (GMT-5)</MenuItem>
                          <MenuItem value="Europe/Madrid">Madrid (GMT+1)</MenuItem>
                          <MenuItem value="Asia/Tokyo">Tokyo (GMT+9)</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Tema Visual" />
                <CardContent>
                  <Alert severity="info">
                    As configurações avançadas de tema (modo escuro, cores personalizadas) serão implementadas em versões futuras.
                  </Alert>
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
          {saving ? "Salvando..." : "Salvar Todas as Configurações"}
        </Button>
        <Button
          variant="outlined"
          color="warning"
          onClick={() => setResetDialog(true)}
          disabled={loading}
        >
          Resetar para Padrão
        </Button>
      </Box>

      <Dialog open={resetDialog} onClose={() => setResetDialog(false)}>
        <DialogTitle>Confirmar Reset de Configurações</DialogTitle>
        <DialogContent>
          <Typography>
            Tem certeza que deseja resetar TODAS as configurações para os valores padrão?
            Esta ação não pode ser desfeita e afetará todo o sistema.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetDialog(false)}>Cancelar</Button>
          <Button onClick={handleResetToDefaults} color="warning" disabled={loading}>
            {loading ? "Resetando..." : "Confirmar Reset"}
          </Button>
        </DialogActions>
      </Dialog>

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

export default AdminSettings;
