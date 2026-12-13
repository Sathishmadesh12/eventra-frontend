import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box, Stack, Typography, Button, Table, TableHead, TableRow, TableCell, TableBody, TableContainer, Tabs, Tab,
  LinearProgress, IconButton, Tooltip, Pagination, Alert, Skeleton, FormControlLabel, Switch,
} from '@mui/material';
import AddRounded from '@mui/icons-material/AddRounded';
import EditOutlined from '@mui/icons-material/EditOutlined';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import { eventApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, StatusChip, CategoryChip, EmptyState, EventImage } from '../../components/common';
import { fDateTime, seatsInfo } from '../../utils/format';
import { tokens } from '../../theme/theme';

export default function ManageEvents() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState('all');
  const [mine, setMine] = useState(user.role === 'organizer');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    eventApi
      .list({ status, mine, page, limit: 10, sort: '-startAt' })
      .then((r) => setData(r.data))
      .catch((e) => setError(e.message));
  }, [status, mine, page]);

  return (
    <>
      <PageHeader
        title="Manage events"
        description="Drafts, live events and past events you can edit, publish or check attendees for."
        actions={
          <Button component={RouterLink} to="/manage/events/new" variant="contained" startIcon={<AddRounded />}>
            New event
          </Button>
        }
      />

      <Box sx={{ bgcolor: '#fff', border: `1px solid ${tokens.line}`, borderRadius: 3, overflow: 'hidden' }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} sx={{ px: 2.5, borderBottom: `1px solid ${tokens.line}` }}>
          <Tabs
            value={status}
            onChange={(_, v) => {
              setStatus(v);
              setPage(1);
            }}
            variant="scrollable"
          >
            <Tab value="all" label="All" />
            <Tab value="draft" label="Drafts" />
            <Tab value="published" label="Open" />
            <Tab value="completed" label="Completed" />
            <Tab value="cancelled" label="Cancelled" />
          </Tabs>
          {user.role === 'admin' && (
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={mine}
                  onChange={(e) => {
                    setMine(e.target.checked);
                    setPage(1);
                  }}
                />
              }
              label={<Typography variant="body2" fontWeight={600}>Only mine</Typography>}
            />
          )}
        </Stack>

        {error && <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>}

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Event</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Starts</TableCell>
                <TableCell sx={{ width: 200 }}>Seats</TableCell>
                <TableCell>Organizer</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!data &&
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((__, j) => (
                      <TableCell key={j}>
                        <Skeleton />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              {data?.items.map((e) => {
                const seats = seatsInfo(e);
                const own = user.role === 'admin' || e.organizer?.id === user.id;
                return (
                  <TableRow key={e.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/events/${e.id}`)}>
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <EventImage src={e.bannerUrl} category={e.category} height={44} radius={1.5} sx={{ width: 64, flexShrink: 0 }} />
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="body2" fontWeight={700} sx={{ maxWidth: 300 }} noWrap>
                            {e.title}
                          </Typography>
                          <CategoryChip category={e.category} />
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <StatusChip status={e.status} />
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDateTime(e.startAt)}</TableCell>
                    <TableCell>
                      <Typography variant="caption" fontWeight={700}>
                        {seats.taken} / {e.capacity}
                        {e.waitlistCount ? `, ${e.waitlistCount} waiting` : ''}
                      </Typography>
                      <LinearProgress variant="determinate" value={seats.pct} sx={{ mt: 0.5 }} />
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{e.organizer?.name}</TableCell>
                    <TableCell align="right" onClick={(ev) => ev.stopPropagation()} sx={{ whiteSpace: 'nowrap' }}>
                      {own && (
                        <>
                          <Tooltip title="Attendees">
                            <IconButton component={RouterLink} to={`/manage/events/${e.id}/attendees`} size="small" aria-label="Attendees">
                              <GroupsOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {['draft', 'published'].includes(e.status) && (
                            <Tooltip title="Edit">
                              <IconButton component={RouterLink} to={`/manage/events/${e.id}/edit`} size="small" aria-label="Edit">
                                <EditOutlined fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        {data && data.items.length === 0 && (
          <EmptyState
            title="No events here yet"
            description="Create your first event. You can keep it as a draft until the details are final."
            action={
              <Button component={RouterLink} to="/manage/events/new" variant="contained">
                New event
              </Button>
            }
          />
        )}
        {data && data.meta.totalPages > 1 && (
          <Stack alignItems="flex-end" sx={{ p: 2, borderTop: `1px solid ${tokens.line}` }}>
            <Pagination count={data.meta.totalPages} page={page} onChange={(_, p) => setPage(p)} shape="rounded" color="primary" />
          </Stack>
        )}
      </Box>
    </>
  );
}
