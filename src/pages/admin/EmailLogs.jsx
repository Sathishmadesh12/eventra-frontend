import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Box, Stack, Typography, Button, Table, TableHead, TableRow, TableCell, TableBody, TableContainer, TextField,
  InputAdornment, Pagination, Alert, Skeleton, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Tooltip,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import SearchRounded from '@mui/icons-material/SearchRounded';
import ReplayRounded from '@mui/icons-material/ReplayRounded';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import RefreshRounded from '@mui/icons-material/RefreshRounded';
import { adminApi } from '../../api/services';
import { PageHeader, StatusChip, EmptyState } from '../../components/common';
import { NOTIFICATION_META } from '../../components/layout/notificationMeta';
import { fDateTime, fRelative } from '../../utils/format';
import { tokens } from '../../theme/theme';

const FILTERS = [
  ['', 'All', tokens.ink],
  ['sent', 'Delivered', '#0F8A5F'],
  ['pending', 'Queued', '#B76E00'],
  ['processing', 'Sending', '#1F6FB2'],
  ['failed', 'Failed', '#C4320A'],
];

function PreviewDialog({ id, onClose, onRetry }) {
  const [mail, setMail] = useState(null);
  useEffect(() => {
    setMail(null);
    if (id) adminApi.emailLog(id).then((r) => setMail(r.data));
  }, [id]);

  return (
    <Dialog open={Boolean(id)} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{mail?.emailSubject || 'Email'}</DialogTitle>
      <DialogContent>
        {!mail ? (
          <Skeleton height={400} />
        ) : (
          <>
            <Box sx={{ display: 'grid', gridTemplateColumns: '110px 1fr', rowGap: 0.75, mb: 2, fontSize: 14 }}>
              <Typography variant="body2" color="text.secondary">To</Typography>
              <Typography variant="body2" fontWeight={700}>{mail.user?.name} ({mail.emailTo})</Typography>
              <Typography variant="body2" color="text.secondary">Status</Typography>
              <Box><StatusChip status={mail.emailStatus} /></Box>
              <Typography variant="body2" color="text.secondary">Attempts</Typography>
              <Typography variant="body2">{mail.emailAttempts}</Typography>
              {mail.emailSentAt && (
                <>
                  <Typography variant="body2" color="text.secondary">Delivered</Typography>
                  <Typography variant="body2">{fDateTime(mail.emailSentAt)}</Typography>
                </>
              )}
              {mail.emailMessageId && (
                <>
                  <Typography variant="body2" color="text.secondary">Message ID</Typography>
                  <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>{mail.emailMessageId}</Typography>
                </>
              )}
            </Box>
            {mail.emailLastError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {mail.emailLastError}
              </Alert>
            )}
            <Box
              component="iframe"
              title="Email preview"
              sandbox=""
              srcDoc={mail.emailHtml}
              sx={{ width: '100%', height: 480, border: `1px solid ${tokens.line}`, borderRadius: 2, bgcolor: '#F2F4F7' }}
            />
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        {mail?.emailStatus === 'failed' && (
          <Button variant="contained" startIcon={<ReplayRounded />} onClick={() => onRetry(mail.id)}>
            Retry delivery
          </Button>
        )}
        <Button variant="outlined" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function EmailLogs() {
  const { enqueueSnackbar } = useSnackbar();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);

  const load = useCallback(() => {
    adminApi
      .emailLogs({ status, search, page, limit: 12 })
      .then((r) => setData(r.data))
      .catch((e) => setError(e.message));
  }, [status, search, page]);

  useEffect(() => {
    const t = setTimeout(load, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  const retry = async (id) => {
    const res = await adminApi.retryEmail(id);
    enqueueSnackbar(res.message, { variant: 'success' });
    setPreview(null);
    setTimeout(load, 1500);
  };

  const retryAll = async () => {
    const res = await adminApi.retryAllFailed();
    enqueueSnackbar(res.message, { variant: 'success' });
    setTimeout(load, 1500);
  };

  const stats = data?.stats || {};
  const total = Object.values(stats).reduce((a, b) => a + b, 0);

  return (
    <>
      <PageHeader
        title="Email delivery"
        description="Every email is stored in the notifications table first, then sent over SMTP by the queue worker. Failed sends retry automatically up to three times."
        actions={
          <>
            <Button variant="outlined" startIcon={<RefreshRounded />} onClick={load}>
              Refresh
            </Button>
            <Button variant="contained" startIcon={<ReplayRounded />} onClick={retryAll} disabled={!stats.failed}>
              Retry failed
            </Button>
          </>
        }
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(5, 1fr)' }, border: `1px solid ${tokens.line}`, borderRadius: 3, bgcolor: '#fff', overflow: 'hidden', mb: 3 }}>
        {FILTERS.map(([key, label, color]) => {
          const active = status === key;
          const value = key ? stats[key] || 0 : total;
          return (
            <Box
              key={label}
              component="button"
              type="button"
              onClick={() => {
                setPage(1);
                setParams(key ? { status: key } : {});
              }}
              sx={{
                all: 'unset',
                cursor: 'pointer',
                p: 2.25,
                borderRight: `1px solid ${tokens.line}`,
                borderBottom: { xs: `1px solid ${tokens.line}`, md: 0 },
                boxShadow: active ? `inset 0 -3px 0 ${color}` : 'none',
                bgcolor: active ? '#FAFBFD' : '#fff',
                '&:hover': { bgcolor: '#FAFBFD' },
                '&:focus-visible': { outline: `2px solid ${tokens.cobalt}`, outlineOffset: -2 },
              }}
            >
              <Typography variant="body2" fontWeight={700} sx={{ color: key ? color : 'text.secondary' }}>
                {label}
              </Typography>
              <Typography sx={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em' }}>{data ? value : '-'}</Typography>
            </Box>
          );
        })}
      </Box>

      <Box sx={{ bgcolor: '#fff', border: `1px solid ${tokens.line}`, borderRadius: 3, overflow: 'hidden' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 2.5, py: 1.75, borderBottom: `1px solid ${tokens.line}` }}>
          <Typography variant="h5">Delivery log</Typography>
          <TextField
            size="small"
            placeholder="Recipient or subject"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            sx={{ width: 280 }}
            slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment> } }}
          />
        </Stack>
        {error && <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>}
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Recipient</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Attempts</TableCell>
                <TableCell>Queued</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {!data &&
                Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((__, j) => (
                      <TableCell key={j}><Skeleton /></TableCell>
                    ))}
                  </TableRow>
                ))}
              {data?.items.map((m) => (
                <TableRow key={m.id} hover>
                  <TableCell sx={{ py: 1.25 }}>
                    <Typography variant="body2" fontWeight={700}>{m.user?.name}</Typography>
                    <Typography variant="caption">{m.emailTo}</Typography>
                  </TableCell>
                  <TableCell sx={{ maxWidth: 320 }}>
                    <Typography variant="body2" noWrap>{m.emailSubject}</Typography>
                    {m.emailStatus === 'failed' && m.emailLastError && (
                      <Typography variant="caption" color="error" noWrap sx={{ display: 'block' }}>
                        {m.emailLastError}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{NOTIFICATION_META[m.type]?.label}</TableCell>
                  <TableCell><StatusChip status={m.emailStatus} /></TableCell>
                  <TableCell>{m.emailAttempts}</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title={fDateTime(m.createdAt)}><span>{fRelative(m.createdAt)}</span></Tooltip>
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="Preview email">
                      <IconButton size="small" onClick={() => setPreview(m.id)} aria-label="Preview email">
                        <VisibilityOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {m.emailStatus === 'failed' && (
                      <Tooltip title="Retry">
                        <IconButton size="small" onClick={() => retry(m.id)} aria-label="Retry email">
                          <ReplayRounded fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {data && data.items.length === 0 && <EmptyState compact title="No emails in this view" description="Emails appear here as soon as they are queued." />}
        {data && data.meta.totalPages > 1 && (
          <Stack alignItems="flex-end" sx={{ p: 2, borderTop: `1px solid ${tokens.line}` }}>
            <Pagination count={data.meta.totalPages} page={page} onChange={(_, p) => setPage(p)} shape="rounded" color="primary" />
          </Stack>
        )}
      </Box>

      <PreviewDialog id={preview} onClose={() => setPreview(null)} onRetry={retry} />
    </>
  );
}
