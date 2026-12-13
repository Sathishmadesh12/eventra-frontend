import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IconButton, Badge, Popover, Box, Stack, Typography, Button, Divider, CircularProgress, Tooltip,
} from '@mui/material';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import { notificationApi } from '../../api/services';
import { useNotifications } from '../../context/NotificationContext';
import { NotificationIcon } from './notificationMeta';
import { fRelative } from '../../utils/format';
import { tokens } from '../../theme/theme';

export default function NotificationBell() {
  const navigate = useNavigate();
  const { unread, refresh } = useNotifications();
  const [anchor, setAnchor] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const open = async (e) => {
    setAnchor(e.currentTarget);
    setLoading(true);
    try {
      const res = await notificationApi.list({ limit: 6 });
      setItems(res.data.items);
    } finally {
      setLoading(false);
    }
  };

  const openItem = async (n) => {
    setAnchor(null);
    if (!n.isRead) {
      await notificationApi.markRead(n.id).catch(() => {});
      refresh();
    }
    navigate(n.link || '/notifications');
  };

  const markAll = async () => {
    await notificationApi.markAllRead();
    setItems((xs) => xs.map((x) => ({ ...x, isRead: true })));
    refresh();
  };

  return (
    <>
      <Tooltip title="Notifications">
        <IconButton onClick={open} aria-label={`Notifications, ${unread} unread`} sx={{ border: `1px solid ${tokens.line}`, bgcolor: '#fff' }}>
          <Badge badgeContent={unread} color="error" max={99} sx={{ '& .MuiBadge-badge': { fontWeight: 800, fontSize: 10.5, minWidth: 18, height: 18 } }}>
            <NotificationsNoneOutlined fontSize="small" />
          </Badge>
        </IconButton>
      </Tooltip>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { width: 380, mt: 1, borderRadius: 3 } } }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 2, py: 1.5 }}>
          <Typography variant="h6">Notifications</Typography>
          <Button size="small" onClick={markAll} disabled={!unread}>
            Mark all as read
          </Button>
        </Stack>
        <Divider />
        <Box sx={{ maxHeight: 400, overflowY: 'auto' }}>
          {loading ? (
            <Box sx={{ display: 'grid', placeItems: 'center', py: 5 }}>
              <CircularProgress size={22} />
            </Box>
          ) : items.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ p: 3, textAlign: 'center' }}>
              You are all caught up.
            </Typography>
          ) : (
            items.map((n) => (
              <Stack
                key={n.id}
                direction="row"
                spacing={1.5}
                onClick={() => openItem(n)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && openItem(n)}
                sx={{
                  px: 2,
                  py: 1.5,
                  cursor: 'pointer',
                  borderBottom: `1px solid ${tokens.line}`,
                  bgcolor: n.isRead ? 'transparent' : '#F6F8FE',
                  '&:hover': { bgcolor: '#F2F4F8' },
                }}
              >
                <NotificationIcon type={n.type} />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="body2" fontWeight={n.isRead ? 600 : 800} noWrap>
                    {n.title}
                  </Typography>
                  <Typography variant="caption" sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {n.message}
                  </Typography>
                  <Typography variant="caption" sx={{ color: tokens.textFaint, display: 'block', mt: 0.25 }}>
                    {fRelative(n.createdAt)}
                  </Typography>
                </Box>
                {!n.isRead && <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main', mt: 0.75, flexShrink: 0 }} />}
              </Stack>
            ))
          )}
        </Box>
        <Box sx={{ p: 1 }}>
          <Button
            fullWidth
            onClick={() => {
              setAnchor(null);
              navigate('/notifications');
            }}
          >
            View all notifications
          </Button>
        </Box>
      </Popover>
    </>
  );
}
