# Dashboards por Role - Sistema de Restaurante

## Visão Geral

Esta implementação transforma o dashboard único em dashboards específicos por role, oferecendo experiências personalizadas para cada tipo de usuário do sistema.

## Estrutura de Arquivos

```
/pages/Dashboard/
├── Dashboard.tsx                    # Componente principal com role-based routing
├── AdminDashboard.tsx              # Dashboard do administrador
├── ReceptionistDashboard.tsx       # Dashboard da recepcionista
├── KitchenDashboard.tsx           # Dashboard da cozinheira
├── README.md                       # Esta documentação
└── components/
    ├── shared/                     # Componentes compartilhados
    │   ├── KPICard.tsx            # Card de métricas reutilizável
    │   ├── QuickActions.tsx       # Ações rápidas customizáveis
    │   └── StatusChip.tsx         # Chips de status padronizados
    ├── admin/                     # Componentes específicos do admin
    ├── receptionist/              # Componentes da recepcionista
    │   └── TableGrid.tsx          # Grid de mesas em tempo real
    └── kitchen/                   # Componentes da cozinha
        └── OrderQueue.tsx         # Fila de pedidos da cozinha
```

## Dashboards Implementados

### 1. AdminDashboard - Visão Executiva

**Foco**: Métricas administrativas e gestão geral

**Características**:
- KPIs com metas e progresso visual
- Ações rápidas administrativas (usuários, relatórios, configurações)
- Alertas do sistema
- Performance da equipe
- Análise de vendas avançada
- Cor tema: Azul (#3b82f6)

**Funcionalidades**:
- Gestão de usuários do sistema
- Geração de relatórios
- Controle de inventário
- Configurações do sistema
- Análise de performance geral

### 2. ReceptionistDashboard - Operações do Salão

**Foco**: Atendimento ao cliente e operações do salão

**Características**:
- Grid visual das mesas em tempo real
- Status detalhado de ocupação
- Pedidos pendentes com notificações
- Reservas próximas
- Fluxo de clientes
- FAB para nova mesa
- Cor tema: Verde (#10b981)

**Funcionalidades**:
- Registrar nova mesa/clientes
- Criar pedidos
- Fechar contas
- Gerenciar reservas
- Monitorar tempo de ocupação das mesas

### 3. KitchenDashboard - Produção

**Foco**: Gerenciamento de produção e pedidos

**Características**:
- Fila de pedidos interativa com acordeões
- Status de ingredientes/estoque
- Tempos de preparo por prato
- Controle de prioridades (urgente, alta, normal)
- Progresso de itens individuais
- Cor tema: Laranja (#f97316)

**Funcionalidades**:
- Iniciar/finalizar preparo de itens
- Atualizar status de pedidos
- Monitorar estoque crítico
- Controlar tempos de produção
- Gerenciar fila de produção

## Componentes Compartilhados

### KPICard
Componente reutilizável para métricas com:
- Ícone personalizado
- Indicadores de tendência
- Barra de progresso opcional
- Alertas visuais para urgência

### QuickActions
Grid de ações rápidas customizável por role:
- Botões com ícones
- Descrições contextuais
- Hover effects
- Cores por role

### StatusChip
Chips padronizados para status:
- Pedidos (PENDENTE, EM_PREPARACAO, PRONTO, etc.)
- Mesas (LIVRE, OCUPADA, RESERVADA)
- Prioridades (urgente, alta, normal)
- Estoque (ok, baixo, crítico)

### TableGrid (Receptionist)
Grid visual das mesas com:
- Status colorido por estado
- Tempo de ocupação
- Número de clientes
- Notificações de pedidos aguardando

### OrderQueue (Kitchen)
Fila de pedidos da cozinha:
- Acordeões por pedido
- Status individual de itens
- Controles de produção
- Indicadores de prioridade

## Integração com Backend

### Hooks Atualizados

**useDashboardData(role?)**:
- Suporte a parâmetro de role
- Filtragem de dados por contexto
- Otimização de requisições

**useRoleDashboard**:
- Hooks específicos por role
- Detecção automática do role do usuário

### Services Atualizados

Todos os endpoints do `dashboardService` foram atualizados para aceitar parâmetro `role`:
- `/dashboard/stats?role=ADMIN`
- `/dashboard/sales-hourly?role=RECEPCIONISTA`
- `/dashboard/category-sales?role=COZINHEIRA`

## Role-Based Routing

O componente principal `Dashboard.tsx` implementa roteamento inteligente:

```typescript
const renderDashboardByRole = () => {
  switch (user.role) {
    case "ADMIN":
      return <AdminDashboard />;
    case "RECEPCIONISTA":
      return <ReceptionistDashboard />;
    case "COZINHEIRA":
      return <KitchenDashboard />;
    default:
      return <ErrorComponent />;
  }
};
```

## Características Visuais

### Diferenciação por Cores
- **Admin**: Azul (#3b82f6) - Autoridade e confiança
- **Recepcionista**: Verde (#10b981) - Operações fluidas
- **Cozinheira**: Laranja (#f97316) - Energia e produção

### Design Responsivo
- Desktop: Layout completo com grids
- Tablet: Adaptação de colunas
- Mobile: Cards verticais empilhados

### Interatividade
- Hover effects nos componentes
- Animações de transição
- Feedback visual em ações
- Loading states apropriados

## Próximos Passos

1. **Integração Socket.IO**: Real-time updates por role
2. **Notificações Push**: Alertas específicos por contexto
3. **Customização**: Permitir personalização de dashboards
4. **Analytics**: Métricas de uso por role
5. **Temas**: Suporte a tema claro/escuro

## Benefícios da Implementação

- **UX Personalizada**: Cada usuário vê apenas informações relevantes
- **Performance**: Carregamento otimizado de dados por contexto
- **Manutenibilidade**: Componentes modulares e reutilizáveis
- **Escalabilidade**: Fácil adição de novos roles
- **Segurança**: Separação de responsabilidades por nível de acesso