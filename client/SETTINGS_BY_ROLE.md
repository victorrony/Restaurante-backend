# ⚙️ Sistema de Configurações por Role

## Visão Geral

O sistema implementa **páginas de configurações diferenciadas por role**, garantindo que cada tipo de usuário tenha acesso apenas às configurações apropriadas ao seu nível de permissão.

## Arquitetura

```
src/pages/Settings/
├── RoleBasedSettings.tsx    ← Componente principal (roteador por role)
├── AdminSettings.tsx         ← Configurações completas (ADMIN)
├── RecepcionistaSettings.tsx ← Configurações limitadas (RECEPCIONISTA)
├── CozinheiraSettings.tsx    ← Configurações básicas (COZINHEIRA)
├── Settings.tsx              ← Componente genérico (legado)
└── index.ts                  ← Exportação dos componentes
```

## Componentes por Role

### 1. 👨‍💼 AdminSettings (ADMIN)

**Acesso:** Completo a todas as configurações do sistema

#### Tabs Disponíveis:
1. **🍽️ Restaurante**
   - Informações básicas (nome, endereço, telefone, e-mail)
   - Configurações operacionais (horários, número de mesas)
   - Taxas e valores (taxa de serviço, impostos, moeda, delivery)

2. **👥 Usuários**
   - Gerenciamento completo de usuários
   - Adicionar/Editar/Remover usuários
   - Visualizar roles e status (Ativo/Inativo)
   - Controle de permissões

3. **🔐 Segurança**
   - Políticas de senha (comprimento mínimo, expiração)
   - Proteção de conta (tentativas de login, bloqueio, timeout)
   - Rastreamento de IP
   - Device fingerprinting

4. **🔔 Notificações**
   - Notificações do sistema (pedidos, cozinha, reservas, estoque)
   - Alertas de admin (segurança)
   - Relatórios financeiros
   - Canais de notificação (push, e-mail, SMS, som)

5. **📊 Sistema**
   - Funcionalidades (QR Menu, pedidos online, 2FA, logs de auditoria)
   - Whitelist de IPs
   - Modo manutenção
   - Parâmetros do sistema (mesas por pedido, timeout, retenção de dados)

6. **💾 Backup**
   - Backup automático (frequência configurável)
   - Backup manual (completo ou apenas dados)
   - Criptografia AES-256

7. **🎨 Aparência**
   - Idioma (Português, English, Español, Français)
   - Fuso horário
   - Tema visual (futuro)

#### Características:
- ✅ 7 tabs de configurações
- ✅ Acesso a configurações avançadas de sistema
- ✅ Gerenciamento de usuários
- ✅ Controle total de segurança
- ✅ Backup e recuperação

---

### 2. 📝 RecepcionistaSettings (RECEPCIONISTA)

**Acesso:** Configurações pessoais e preferências de trabalho

#### Tabs Disponíveis:
1. **👤 Perfil**
   - Avatar e informações pessoais
   - Nome completo
   - E-mail (somente leitura - alteração pelo admin)
   - Telefone

2. **🔔 Notificações**
   - Notificações de novos pedidos
   - Notificações de mesas
   - Notificações de reservas
   - Push notifications
   - Som de notificações

3. **⚙️ Preferências**
   - Idioma da interface
   - Modo de exibição de mesas (grade, lista, compacto)
   - Atualização automática (com intervalo configurável)

4. **🔒 Segurança**
   - Alterar senha pessoal
   - Visualizar sessões ativas (máximo 3)
   - Encerrar outras sessões

#### Características:
- ✅ 4 tabs de configurações
- ✅ Foco em preferências pessoais
- ✅ Limite de 3 sessões simultâneas
- ❌ Sem acesso a configurações do sistema
- ❌ Sem gerenciamento de usuários

---

### 3. 👨‍🍳 CozinheiraSettings (COZINHEIRA)

**Acesso:** Configurações básicas e essenciais

#### Layout:
Layout simplificado com 3 cards em vez de tabs:

1. **👤 Meu Perfil**
   - Avatar
   - Nome
   - Telefone
   - E-mail (somente leitura)

2. **🔊 Preferências**
   - Idioma (Português, English, Español)
   - Notificações de pedidos (on/off)
   - Som de notificações (on/off)
   - Volume do som (slider 0-100%)
   - Atualização automática (on/off)

3. **🔐 Alterar Senha**
   - Senha atual
   - Nova senha (mínimo 8 caracteres)
   - Confirmar senha
   - Alert com informações de segurança:
     - Apenas 1 sessão ativa
     - Sessão expira em 2 horas
     - Máximo de 3 tentativas de login

#### Características:
- ✅ Interface ultra-simplificada
- ✅ Apenas configurações essenciais
- ✅ Foco em facilidade de uso
- ✅ Limite de 1 sessão (mais restritivo)
- ❌ Sem tabs complexas
- ❌ Sem acesso a configurações avançadas

---

## Roteamento Automático

### RoleBasedSettings Component

O componente `RoleBasedSettings` faz o roteamento automático baseado no role do usuário logado:

```typescript
import RoleBasedSettings from "./pages/Settings";

// No App.tsx ou roteador
<Route path="/settings" element={<RoleBasedSettings />} />
```

#### Lógica de Roteamento:

```typescript
switch (user.role) {
  case "ADMIN":
    return <AdminSettings />;

  case "RECEPCIONISTA":
    return <RecepcionistaSettings />;

  case "COZINHEIRA":
    return <CozinheiraSettings />;

  default:
    return <Alert>Role não reconhecido</Alert>;
}
```

---

## Comparação Visual

### Complexidade das Interfaces:

```
ADMIN:
┌────────────────────────────────────────────────┐
│ ⚙️ Configurações de Administrador    [ADMIN]   │
├────────────────────────────────────────────────┤
│ [Restaurante][Usuários][Segurança][...]        │
├────────────────────────────────────────────────┤
│ • 7 Tabs                                       │
│ • Gerenciamento de usuários                    │
│ • Configurações de sistema                     │
│ • Backup e segurança avançada                  │
│ • Controle total                               │
└────────────────────────────────────────────────┘
```

```
RECEPCIONISTA:
┌────────────────────────────────────────────────┐
│ ⚙️ Minhas Configurações    [RECEPCIONISTA]     │
├────────────────────────────────────────────────┤
│ [Perfil][Notificações][Preferências][Segurança]│
├────────────────────────────────────────────────┤
│ • 4 Tabs                                       │
│ • Configurações pessoais                       │
│ • Preferências de interface                    │
│ • Senha e sessões                              │
│ • Sem acesso ao sistema                        │
└────────────────────────────────────────────────┘
```

```
COZINHEIRA:
┌────────────────────────────────────────────────┐
│ ⚙️ Minhas Preferências    [COZINHEIRA]         │
├────────────────────────────────────────────────┤
│ [Perfil]    [Preferências]    [Senha]          │
├────────────────────────────────────────────────┤
│ • 3 Cards (sem tabs)                           │
│ • Interface simplificada                       │
│ • Apenas o essencial                           │
│ • Som e notificações                           │
│ • Alterar senha                                │
└────────────────────────────────────────────────┘
```

---

## Tabela Comparativa de Funcionalidades

| Funcionalidade | ADMIN | RECEPCIONISTA | COZINHEIRA |
|----------------|-------|---------------|------------|
| **Perfil** |
| Editar nome | ✅ | ✅ | ✅ |
| Editar e-mail | ✅ | ❌ | ❌ |
| Editar telefone | ✅ | ✅ | ✅ |
| Avatar | ✅ | ✅ | ✅ |
| **Restaurante** |
| Info do restaurante | ✅ | ❌ | ❌ |
| Horários | ✅ | ❌ | ❌ |
| Taxas e valores | ✅ | ❌ | ❌ |
| Delivery | ✅ | ❌ | ❌ |
| **Usuários** |
| Ver usuários | ✅ | ❌ | ❌ |
| Criar usuários | ✅ | ❌ | ❌ |
| Editar usuários | ✅ | ❌ | ❌ |
| Deletar usuários | ✅ | ❌ | ❌ |
| **Segurança** |
| Alterar senha | ✅ | ✅ | ✅ |
| Políticas de senha | ✅ | ❌ | ❌ |
| Configurar lockout | ✅ | ❌ | ❌ |
| IP tracking | ✅ | ❌ | ❌ |
| Device fingerprint | ✅ | ❌ | ❌ |
| Ver sessões | ✅ | ✅ | Só info |
| Encerrar sessões | ✅ | ✅ | ❌ |
| **Notificações** |
| Pedidos | ✅ | ✅ | ✅ |
| Mesas | ✅ | ✅ | ❌ |
| Reservas | ✅ | ✅ | ❌ |
| Estoque | ✅ | ❌ | ❌ |
| Admin alerts | ✅ | ❌ | ❌ |
| E-mail | ✅ | ❌ | ❌ |
| SMS | ✅ | ❌ | ❌ |
| Som | ✅ | ✅ | ✅ |
| **Sistema** |
| QR Menu | ✅ | ❌ | ❌ |
| Pedidos online | ✅ | ❌ | ❌ |
| 2FA | ✅ | ❌ | ❌ |
| Logs de auditoria | ✅ | ❌ | ❌ |
| Modo manutenção | ✅ | ❌ | ❌ |
| **Backup** |
| Backup automático | ✅ | ❌ | ❌ |
| Backup manual | ✅ | ❌ | ❌ |
| **Preferências** |
| Idioma | ✅ | ✅ | ✅ |
| Tema | ✅ | ❌ | ❌ |
| Fuso horário | ✅ | ❌ | ❌ |
| Modo de exibição | ❌ | ✅ | ❌ |
| Auto-refresh | ❌ | ✅ | ✅ |
| Volume do som | ❌ | ❌ | ✅ |

---

## Uso no Código

### Importação Simples:

```typescript
// Importação padrão - usa RoleBasedSettings automaticamente
import Settings from "./pages/Settings";

<Route path="/settings" element={<Settings />} />
```

### Importação Específica:

```typescript
// Se precisar de um componente específico
import { AdminSettings } from "./pages/Settings";

<Route path="/admin/settings" element={<AdminSettings />} />
```

### Com PrivateRoute:

```typescript
import PrivateRoute from "./components/PrivateRoute";
import Settings from "./pages/Settings";

// Settings já faz o roteamento interno por role
<Route
  path="/settings"
  element={
    <PrivateRoute>
      <Settings />
    </PrivateRoute>
  }
/>

// Ou com role específico
<Route
  path="/admin/settings"
  element={
    <PrivateRoute allowedRoles={["ADMIN"]}>
      <AdminSettings />
    </PrivateRoute>
  }
/>
```

---

## Benefícios da Abordagem

### ✅ Segurança
- Cada role vê apenas as configurações que pode modificar
- Não expõe funcionalidades que o usuário não tem permissão
- Reduz risco de alterações acidentais

### ✅ Usabilidade
- Interface simplificada para roles com menos permissões
- COZINHEIRA não se perde em configurações complexas
- RECEPCIONISTA tem acesso fácil às suas preferências
- ADMIN tem controle total sem restrições

### ✅ Manutenibilidade
- Componentes separados são mais fáceis de manter
- Mudanças em um role não afetam outros
- Código organizado e modular

### ✅ Escalabilidade
- Fácil adicionar novos roles no futuro
- Fácil adicionar novas configurações por role
- Roteamento centralizado em um único componente

---

## Melhorias Futuras

### 🔮 Próximas Features:

1. **Tema Escuro**
   - Toggle de modo claro/escuro
   - Disponível para todos os roles

2. **Personalização de Dashboard**
   - ADMIN: Widgets personalizáveis
   - RECEPCIONISTA: Layout de mesas customizável
   - COZINHEIRA: Ordem de exibição de pedidos

3. **Notificações Avançadas**
   - Configuração de horários (não notificar após 22h)
   - Priorização de notificações
   - Templates personalizados

4. **Integrações**
   - Webhook para sistemas externos
   - API keys para integrações
   - Logs de integração

5. **Acessibilidade**
   - Tamanho de fonte ajustável
   - Contraste alto
   - Atalhos de teclado

---

## Testes

Para testar o sistema de Settings por role:

1. **Como ADMIN:**
   ```
   Login: admin@restaurante.com
   Senha: admin123
   → Deve ver 7 tabs com todas as configurações
   ```

2. **Como RECEPCIONISTA:**
   ```
   Login: recep@restaurante.com
   Senha: recep123
   → Deve ver 4 tabs com configurações limitadas
   ```

3. **Como COZINHEIRA:**
   ```
   Login: cozinha@restaurante.com
   Senha: cozinha123
   → Deve ver 3 cards simples sem tabs complexas
   ```

---

## Notas de Implementação

### Estado Local vs Backend

Atualmente, as configurações estão em **estado local** (useState). Para integrar com o backend:

```typescript
// Exemplo: Salvar configurações no backend
const handleSaveConfig = async () => {
  setSaving(true);
  try {
    await api.put("/api/users/me/settings", {
      preferences,
      notificationConfig
    });
    setSnackbar({
      open: true,
      message: "Configurações salvas!",
      severity: "success"
    });
  } catch (error) {
    setSnackbar({
      open: true,
      message: "Erro ao salvar",
      severity: "error"
    });
  } finally {
    setSaving(false);
  }
};
```

### Carregar Configurações Iniciais

```typescript
useEffect(() => {
  const loadSettings = async () => {
    try {
      const response = await api.get("/api/users/me/settings");
      setPreferences(response.data.preferences);
      setNotificationConfig(response.data.notificationConfig);
    } catch (error) {
      console.error("Erro ao carregar configurações:", error);
    }
  };

  loadSettings();
}, []);
```

---

## Conclusão

O sistema de Settings por Role oferece:
- ✅ Segurança com separação de permissões
- ✅ Usabilidade com interfaces apropriadas
- ✅ Manutenibilidade com código modular
- ✅ Escalabilidade para futuras expansões

Cada usuário tem acesso apenas ao que precisa, sem complexidade desnecessária!
