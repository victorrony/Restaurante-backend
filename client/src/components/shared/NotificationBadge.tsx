import React, { useState } from 'react';
import {
  Badge,
  IconButton,
  Popover,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Typography,
  Box,
  Button,
  Divider,
  Chip,
  Avatar,
} from '@mui/material';
import {
  Notifications,
  NotificationsNone,
  Info,
  CheckCircle,
  Warning,
  Error,
  Close,
  MarkAsUnread,
  Clear,
} from '@mui/icons-material';
import { NotificationData } from '../../hooks/useSocketDashboard';

interface NotificationBadgeProps {
  notifications: NotificationData[];
  unreadCount: number;
  onMarkAsRead: (notificationId: string) => void;
  onMarkAllAsRead: () => void;
  onClearAll: () => void;
  onRemoveNotification: (notificationId: string) => void;
  maxDisplay?: number;
}

const NotificationBadge: React.FC<NotificationBadgeProps> = ({
  notifications,
  unreadCount,
  onMarkAsRead,
  onMarkAllAsRead,
  onClearAll,
  onRemoveNotification,
  maxDisplay = 5,
}) => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const getNotificationIcon = (type: NotificationData['type']) => {
    const iconProps = { fontSize: 'small' as const };
    switch (type) {
      case 'success':
        return <CheckCircle sx={{ color: '#10b981' }} {...iconProps} />;
      case 'warning':
        return <Warning sx={{ color: '#f59e0b' }} {...iconProps} />;
      case 'error':
        return <Error sx={{ color: '#ef4444' }} {...iconProps} />;
      default:
        return <Info sx={{ color: '#3b82f6' }} {...iconProps} />;
    }
  };

  const getNotificationColor = (type: NotificationData['type']) => {
    switch (type) {
      case 'success':
        return '#ecfdf5';
      case 'warning':
        return '#fef3c7';
      case 'error':
        return '#fef2f2';
      default:
        return '#dbeafe';
    }
  };

  const formatTimeAgo = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d`;
    if (hours > 0) return `${hours}h`;
    if (minutes > 0) return `${minutes}m`;
    return 'agora';
  };

  const displayNotifications = notifications.slice(0, maxDisplay);
  const hasMore = notifications.length > maxDisplay;

  return (
    <>
      <Badge
        badgeContent={unreadCount}
        color="error"
        sx={{
          '& .MuiBadge-badge': {
            fontSize: '0.75rem',
            minWidth: '18px',
            height: '18px',
            animation: unreadCount > 0 ? 'pulse 2s infinite' : 'none',
            '@keyframes pulse': {
              '0%': {
                transform: 'scale(1)',
                boxShadow: '0 0 0 0 rgba(239, 68, 68, 0.7)',
              },
              '50%': {
                transform: 'scale(1.05)',
                boxShadow: '0 0 0 8px rgba(239, 68, 68, 0)',
              },
              '100%': {
                transform: 'scale(1)',
                boxShadow: '0 0 0 0 rgba(239, 68, 68, 0)',
              },
            },
          },
        }}
      >
        <IconButton
          onClick={handleClick}
          sx={{
            color: unreadCount > 0 ? '#3b82f6' : '#6b7280',
            '&:hover': {
              backgroundColor: '#f3f4f6',
              transform: 'scale(1.05)',
            },
            transition: 'all 0.2s ease-in-out',
          }}
        >
          {unreadCount > 0 ? <Notifications /> : <NotificationsNone />}
        </IconButton>
      </Badge>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: {
            width: 380,
            maxHeight: 500,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            border: '1px solid #e5e7eb',
          },
        }}
      >
        <Paper>
          <Box
            sx={{
              p: 2,
              borderBottom: '1px solid #f0f0f0',
              backgroundColor: '#fafafa',
            }}
          >
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" fontWeight="bold">
                Notificações
              </Typography>
              <Box display="flex" gap={1}>
                {unreadCount > 0 && (
                  <Button
                    size="small"
                    onClick={onMarkAllAsRead}
                    sx={{ textTransform: 'none', fontSize: '0.75rem' }}
                  >
                    Marcar todas
                  </Button>
                )}
                {notifications.length > 0 && (
                  <Button
                    size="small"
                    onClick={onClearAll}
                    color="error"
                    sx={{ textTransform: 'none', fontSize: '0.75rem' }}
                  >
                    Limpar
                  </Button>
                )}
              </Box>
            </Box>
            {unreadCount > 0 && (
              <Chip
                label={`${unreadCount} não lida${unreadCount > 1 ? 's' : ''}`}
                size="small"
                sx={{
                  mt: 1,
                  backgroundColor: '#dbeafe',
                  color: '#1e40af',
                  fontSize: '0.7rem',
                }}
              />
            )}
          </Box>

          {notifications.length === 0 ? (
            <Box
              sx={{
                p: 4,
                textAlign: 'center',
                color: '#6b7280',
              }}
            >
              <NotificationsNone sx={{ fontSize: 48, mb: 2, opacity: 0.3 }} />
              <Typography variant="body2">
                Nenhuma notificação no momento
              </Typography>
            </Box>
          ) : (
            <List sx={{ p: 0, maxHeight: 350, overflow: 'auto' }}>
              {displayNotifications.map((notification, index) => (
                <React.Fragment key={notification.id}>
                  <ListItem
                    sx={{
                      backgroundColor: notification.read ? 'transparent' : getNotificationColor(notification.type),
                      '&:hover': {
                        backgroundColor: '#f8fafc',
                      },
                      cursor: 'pointer',
                      position: 'relative',
                    }}
                    onClick={() => !notification.read && onMarkAsRead(notification.id)}
                  >
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      {getNotificationIcon(notification.type)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                          <Typography
                            variant="body2"
                            fontWeight={notification.read ? 'normal' : 'bold'}
                            sx={{
                              color: notification.read ? '#6b7280' : '#111827',
                              flex: 1,
                            }}
                          >
                            {notification.title}
                          </Typography>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography
                              variant="caption"
                              sx={{ color: '#9ca3af', fontSize: '0.7rem' }}
                            >
                              {formatTimeAgo(notification.timestamp)}
                            </Typography>
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemoveNotification(notification.id);
                              }}
                              sx={{
                                width: 20,
                                height: 20,
                                color: '#9ca3af',
                                '&:hover': {
                                  color: '#ef4444',
                                  backgroundColor: '#fef2f2',
                                },
                              }}
                            >
                              <Close sx={{ fontSize: 14 }} />
                            </IconButton>
                          </Box>
                        </Box>
                      }
                      secondary={
                        <Typography
                          variant="body2"
                          sx={{
                            color: notification.read ? '#9ca3af' : '#4b5563',
                            fontSize: '0.8rem',
                            mt: 0.5,
                          }}
                        >
                          {notification.message}
                        </Typography>
                      }
                    />
                    {!notification.read && (
                      <Box
                        sx={{
                          position: 'absolute',
                          left: 8,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          width: 4,
                          height: 4,
                          borderRadius: '50%',
                          backgroundColor: '#3b82f6',
                        }}
                      />
                    )}
                  </ListItem>
                  {index < displayNotifications.length - 1 && <Divider />}
                </React.Fragment>
              ))}
              {hasMore && (
                <ListItem sx={{ justifyContent: 'center', py: 1 }}>
                  <Typography variant="caption" color="textSecondary">
                    +{notifications.length - maxDisplay} mais notificações
                  </Typography>
                </ListItem>
              )}
            </List>
          )}
        </Paper>
      </Popover>
    </>
  );
};

export default NotificationBadge;