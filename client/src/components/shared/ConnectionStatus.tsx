import React from 'react';
import {
  Box,
  Chip,
  Tooltip,
  IconButton,
  Typography,
} from '@mui/material';
import {
  Wifi,
  WifiOff,
  Refresh,
} from '@mui/icons-material';

interface ConnectionStatusProps {
  isConnected: boolean;
  onReconnect?: () => void;
  showLabel?: boolean;
  size?: 'small' | 'medium';
}

const ConnectionStatus: React.FC<ConnectionStatusProps> = ({
  isConnected,
  onReconnect,
  showLabel = false,
  size = 'small',
}) => {
  if (showLabel) {
    return (
      <Box display="flex" alignItems="center" gap={1}>
        <Chip
          icon={isConnected ? <Wifi /> : <WifiOff />}
          label={isConnected ? 'Online' : 'Offline'}
          size={size}
          variant="outlined"
          sx={{
            backgroundColor: isConnected ? '#ecfdf5' : '#fef2f2',
            borderColor: isConnected ? '#10b981' : '#ef4444',
            color: isConnected ? '#047857' : '#dc2626',
            '& .MuiChip-icon': {
              color: isConnected ? '#10b981' : '#ef4444',
            },
          }}
        />
        {!isConnected && onReconnect && (
          <Tooltip title="Tentar reconectar">
            <IconButton
              size="small"
              onClick={onReconnect}
              sx={{
                color: '#6b7280',
                '&:hover': {
                  color: '#3b82f6',
                  backgroundColor: '#f3f4f6',
                },
              }}
            >
              <Refresh fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    );
  }

  return (
    <Tooltip
      title={
        <Box>
          <Typography variant="caption" display="block">
            {isConnected ? 'Sistema conectado' : 'Sistema desconectado'}
          </Typography>
          <Typography variant="caption" color="inherit" sx={{ opacity: 0.8 }}>
            {isConnected
              ? 'Atualizações em tempo real ativas'
              : 'Clique para tentar reconectar'
            }
          </Typography>
        </Box>
      }
    >
      <IconButton
        size={size}
        onClick={!isConnected ? onReconnect : undefined}
        sx={{
          color: isConnected ? '#10b981' : '#ef4444',
          backgroundColor: isConnected ? '#ecfdf508' : '#fef2f208',
          '&:hover': {
            backgroundColor: isConnected ? '#ecfdf5' : '#fef2f2',
            transform: 'scale(1.05)',
          },
          transition: 'all 0.2s ease-in-out',
        }}
      >
        {isConnected ? <Wifi fontSize={size} /> : <WifiOff fontSize={size} />}
      </IconButton>
    </Tooltip>
  );
};

export default ConnectionStatus;