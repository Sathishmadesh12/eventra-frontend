import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Stack, Typography, Button, Tabs, Tab, IconButton, Tooltip, Pagination, Alert, Skeleton, TextField, MenuItem,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import DoneAllRounded from '@mui/icons-material/DoneAllRounded';
import MailOutline from '@mui/icons-material/MailOutline';
import { notificationApi } from '../api/services';
import { useNotifications } from '../context/NotificationContext';
import { PageHeader, EmptyState, StatusChip } from '../components/common';
import { NotificationIcon, NOTIFICATION_META } from '../components/layout/notificationMeta';
import { fRelative, fDateTime } from '../utils/format';
import { tokens } from '../theme/theme';
import dayjs from 'dayjs';

const dayLabel = (d) => {
  const x = dayjs(d);
  if (x.isSame(dayjs(), 'day')) return 'Today';
  if (x.isSame(dayjs().subtract(1, 'day'), 'day')) return 'Yesterday';
  return x.format('dddd, D MMMM');
};

export default function Notifications() {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { unread, refresh } = useNotifications();
  const [filter, setFilter] = useState('all');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    notificationApi
      .list({ filter, type, page, limit: 15 })
      .then((r) => setData(r.data))
      .catch((e) => setError(e.message));
  }, [filter, type, page]);

  useEffect(() => {
    setData(null);
    load();
  }, [load]);

  const open = async (n) => {
    if (!n.isRead) {
      await notificationApi.markRead(n.id).catch(() => {});
      refresh();
    }
    if (n.link && n.link !== '/notifications') navigate(n.link);
    else load();
  };

  const markAll = async () => {
    const res = await notificationApi.markAllRead();
    enqueueSnackbar(res.message, { variant: 'success' });
    refresh();
    load();
  };

  const remove = async (n) => {
    await notificationApi.remove(n.id);
    refresh();
    load();
  };

  // group by day
  const groups = [];
  data?.items.forEach((n) => {
    const label = dayLabel(n.createdAt);
    const g = groups.find((x) => x.label === label);
    if (g) g.items.push(n);
    else groups.push({ label, items: [n] });
  });

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Registrations, reminders, schedule changes and announcements. Items marked with a mail icon were also sent to your inbox."
        actions={
          <Button variant="outlined" startIcon={<DoneAllRounded />} onClick={markAll} disabled={!unread}>
            Mark all as read
          </Button>
        }
      />

      <Box sx={{ bgcolor: '#fff', border: `1px solid ${tokens.line}`, borderRadius: 3, overflow: 'hidden' }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} sx={{ px: 2.5, borderBottom: `1px solid ${tokens.line}`, pb: { xs: 1.5, sm: 0 } }}>
          <Tabs
            value={filter}
            onChange={(_, v) => {
              setFilter(v);
              setPage(1);
            }}
          >
            <Tab value="all" label="All" />
            <Tab value="unread" label={`Unread${unread ? ` (${unread})` : ''}`} />
          </Tabs>
          <TextField
            select
            size="small"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
            sx={{ width: 200 }}
            SelectProps={{ displayEmpty: true }}
            aria-label="Filter by type"
          >
            <MenuItem value="">All types</MenuItem>
            {Object.entries(NOTIFICATION_META).map(([k, v]) => (
              <MenuItem key={k} value={k}>
                {v.label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        {error && <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>}
        {!data &&
          Array.from({ length: 5 }).map((_, i) => (
            <Stack key={i} direction="row" spacing={2} sx={{ p: 2.5, borderBottom: `1px solid ${tokens.line}` }}>
              <Skeleton variant="rounded" width={40} height={40} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width="40%" />
                <Skeleton width="80%" />
              </Box>
            </Stack>
          ))}
        {data && data.items.length === 0 && (
          <EmptyState
            title={filter === 'unread' ? 'You have read everything' : 'No notifications yet'}
            description="Register for an event and confirmations and reminders will appear here."
          />
        )}
        {groups.map((g) => (
          <Box key={g.label}>
            <Typography variant="subtitle2" sx={{ px: 2.5, py: 1, bgcolor: '#F8F9FB', borderBottom: `1px solid ${tokens.line}` }}>
              {g.label}
            </Typography>
            {g.items.map((n) => (
              <Stack
                key={n.id}
                direction="row"
                spacing={2}
                sx={{
                  px: 2.5,
                  py: 2,
                  borderBottom: `1px solid ${tokens.line}`,
                  bgcolor: n.isRead ? '#fff' : '#F6F8FE',
                  position: 'relative',
                  '&:hover .actions': { opacity: 1 },
                }}
              >
                {!n.isRead && <Box sx={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, bgcolor: 'primary.main' }} />}
                <NotificationIcon type={n.type} size={40} />
                <Box sx={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={() => open(n)}>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    <Typography variant="subtitle1" sx={{ fontWeight: n.isRead ? 600 : 800 }}>
                      {n.title}
                    </Typography>
                    {n.emailStatus !== 'not_required' && (
                      <Tooltip title={`Email ${n.emailStatus === 'sent' ? 'delivered' : n.emailStatus}`}>
                        <MailOutline sx={{ fontSize: 16, color: n.emailStatus === 'failed' ? 'error.main' : tokens.textFaint }} />
                      </Tooltip>
                    )}
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, whiteSpace: 'pre-line', maxWidth: 760 }}>
                    {n.message}
                  </Typography>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 0.75 }}>
                    <Tooltip title={fDateTime(n.createdAt)}>
                      <Typography variant="caption" sx={{ color: tokens.textFaint }}>
                        {fRelative(n.createdAt)}
                      </Typography>
                    </Tooltip>
                    <Typography variant="caption" sx={{ color: tokens.textFaint }}>
                      {NOTIFICATION_META[n.type]?.label}
                    </Typography>
                    {n.emailStatus === 'failed' && <StatusChip status="failed" label="Email failed" />}
                  </Stack>
                </Box>
                <Box className="actions" sx={{ opacity: { xs: 1, md: 0 }, transition: 'opacity .15s' }}>
                  <Tooltip title="Remove">
                    <IconButton size="small" onClick={() => remove(n)} aria-label="Remove notification">
                      <DeleteOutline fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Stack>
            ))}
          </Box>
        ))}
        {data && data.meta.totalPages > 1 && (
          <Stack alignItems="center" sx={{ p: 2 }}>
            <Pagination count={data.meta.totalPages} page={page} onChange={(_, p) => setPage(p)} shape="rounded" color="primary" />
          </Stack>
        )}
      </Box>
    </>
  );
}
