# useTablesData Hook - Documentação

Este hook gerencia o estado e operações das mesas do restaurante, substituindo dados mockados por dados reais vindos da API.

## Funcionalidades

### Dados e Estado
- **tables**: Array com todas as mesas do restaurante
- **loading**: Estado de carregamento das mesas
- **error**: Mensagem de erro (se houver)

### Operações
- **refreshTables()**: Recarrega dados das mesas
- **updateTableStatus()**: Atualiza status e capacidade de uma mesa
- **createTable()**: Cria nova mesa

### Métricas Calculadas
- **getOccupancyRate()**: Taxa de ocupação em porcentagem
- **getAvailableTables()**: Mesas disponíveis
- **getOccupiedTables()**: Mesas ocupadas
- **getReservedTables()**: Mesas reservadas
- **getTotalCapacity()**: Capacidade total do restaurante
- **getCurrentGuests()**: Estimativa de clientes atuais

### Funções de Busca
- **getTableById(id)**: Busca mesa por ID
- **getTableByNumber(number)**: Busca mesa por número

## Uso Básico

```typescript
import { useTablesData } from '../hooks/useTablesData';

const MyComponent = () => {
  const {
    tables,
    loading,
    error,
    refreshTables,
    updateTableStatus,
    getOccupancyRate,
    getAvailableTables
  } = useTablesData();

  // Atualizar status da mesa
  const handleTableStatusChange = async (tableId: string, newStatus: Table['status']) => {
    try {
      await updateTableStatus(tableId, newStatus);
      console.log('Mesa atualizada com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar mesa:', error);
    }
  };

  // Calcular métricas
  const occupancyRate = getOccupancyRate();
  const availableTables = getAvailableTables();

  return (
    <div>
      <h2>Taxa de Ocupação: {occupancyRate.toFixed(1)}%</h2>
      <h3>Mesas Disponíveis: {availableTables.length}</h3>

      {loading && <p>Carregando mesas...</p>}
      {error && <p>Erro: {error}</p>}

      <button onClick={refreshTables}>
        Atualizar Mesas
      </button>
    </div>
  );
};
```

## Integração com Socket.IO

O hook funciona perfeitamente com atualizações em tempo real via Socket.IO:

```typescript
// No dashboard, combine useTablesData com useSocketDashboard
const {
  tables,
  refreshTables,
  updateTableStatus,
} = useTablesData();

const {
  isConnected,
} = useSocketDashboard({
  onTableStatusChanged: useCallback(() => {
    refreshTables(); // Atualiza dados quando recebe evento
  }, [refreshTables]),

  onTableUpdated: useCallback(() => {
    refreshTables(); // Atualiza dados quando mesa é modificada
  }, [refreshTables]),
});
```

## Tratamento de Erros

### Atualizações Otimistas
O hook implementa atualizações otimistas - atualiza a UI imediatamente e reverte em caso de erro:

```typescript
// Atualização otimista no updateTableStatus
// 1. Atualiza estado local imediatamente
setTables(prevTables =>
  prevTables.map(table =>
    table.id === id ? {...table, status: newStatus} : table
  )
);

// 2. Faz chamada para API
try {
  const updatedTable = await tablesAPI.updateTableStatus(id, status);
  // 3. Atualiza com resposta do servidor
} catch (error) {
  // 4. Reverte em caso de erro
  await loadTables();
}
```

### Persistência em Cache
Em caso de erro na API, o hook mantém os dados atuais em cache para evitar quebrar a interface.

## Estados das Mesas

O sistema suporta os seguintes status:

- **LIVRE**: Mesa disponível para novos clientes
- **OCUPADA**: Mesa com clientes ativos
- **RESERVADA**: Mesa reservada para horário específico
- **MANUTENCAO**: Mesa temporariamente fora de serviço

## Métricas e Analytics

### Taxa de Ocupação
```typescript
const occupancyRate = getOccupancyRate(); // 0-100%
```

### Distribuição por Status
```typescript
const available = getAvailableTables().length;
const occupied = getOccupiedTables().length;
const reserved = getReservedTables().length;
```

### Capacidade vs Utilização
```typescript
const totalCapacity = getTotalCapacity(); // Total de lugares
const currentGuests = getCurrentGuests(); // Estimativa de clientes atuais
const utilization = (currentGuests / totalCapacity) * 100; // % de utilização
```

## Componente TableGrid

Use o componente TableGrid para exibir as mesas com interações:

```typescript
import TableGrid from './components/receptionist/TableGrid';

<TableGrid
  tables={tables}
  loading={loading}
  onTableStatusUpdate={updateTableStatus}
  highlightedTables={highlightedTableNumbers}
  onTableClick={(table) => {
    console.log('Mesa clicada:', table);
  }}
/>
```

## Exemplo Completo - Dashboard

```typescript
import React, { useCallback } from 'react';
import { useTablesData } from '../hooks/useTablesData';
import { useSocketDashboard } from '../hooks/useSocketDashboard';
import TableGrid from './components/TableGrid';

const Dashboard = () => {
  const {
    tables,
    loading,
    error,
    refreshTables,
    updateTableStatus,
    getOccupancyRate,
  } = useTablesData();

  const { isConnected } = useSocketDashboard({
    role: 'RECEPCIONISTA',
    onTableStatusChanged: useCallback(() => {
      refreshTables();
    }, [refreshTables]),
  });

  const handleTableUpdate = async (
    tableId: string,
    status: Table['status'],
    capacity?: number
  ) => {
    try {
      await updateTableStatus(tableId, status, capacity);
      // Sucesso - UI já foi atualizada otimisticamente
    } catch (error) {
      // Erro tratado automaticamente pelo hook
      alert('Erro ao atualizar mesa. Tente novamente.');
    }
  };

  return (
    <div>
      <h1>Dashboard - Ocupação: {getOccupancyRate().toFixed(1)}%</h1>

      {!isConnected && (
        <div className="alert">Desconectado - dados podem estar desatualizados</div>
      )}

      <TableGrid
        tables={tables}
        loading={loading}
        onTableStatusUpdate={handleTableUpdate}
      />

      {error && (
        <div className="error">
          {error} - Alguns dados podem estar em cache.
        </div>
      )}
    </div>
  );
};

export default Dashboard;
```

## Benefícios da Implementação

1. **📊 Dados Precisos**: Métricas baseadas em dados reais do banco
2. **⚡ Performance**: Atualizações otimistas e cache inteligente
3. **🔄 Tempo Real**: Sincronização automática via Socket.IO
4. **🛡️ Robustez**: Tratamento de erros e fallbacks
5. **🎯 Reusabilidade**: Hook reutilizável em qualquer componente
6. **📱 Responsivo**: Interface atualizada instantaneamente
7. **🔧 Manutenível**: Lógica centralizada e bem estruturada