import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Stack, Typography, Tabs, Tab, Button, Alert } from '@mui/material';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import { registrationApi } from '../api/services';
import { PageHeader, EventImage, CategoryChip, EmptyState, PageLoader, DateBlock } from '../components/common';
import Ticket from '../components/common/Ticket';
import { fRange } from '../utils/format';
import { tokens } from '../theme/theme';

export default function MyRegistrations() {
  const [tab, setTab] = useState('upcoming');
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    registrationApi
      .mine({ limit: 100 })
      .then((r) => setItems(r.data.items))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!items) return <PageLoader />;

  const now = new Date();
  const groups = {
    upcoming: items.filter((r) => ['confirmed', 'waitlisted'].includes(r.status) && new Date(r.event.endAt) >= now && r.event.status === 'published'),
    past: items.filter((r) => r.status === 'attended' || (r.status === 'confirmed' && new Date(r.event.endAt) < now)),
    cancelled: items.filter((r) => r.status === 'cancelled' || r.event.status === 'cancelled'),
  };
  const list = groups[tab];

  return (
    <>
      <PageHeader title="My tickets" description="Show the ticket code at the venue entrance. Codes are also in your confirmation email." />
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3, borderBottom: `1px solid ${tokens.line}` }}>
        <Tab value="upcoming" label={`Upcoming (${groups.upcoming.length})`} />
        <Tab value="past" label={`Past (${groups.past.length})`} />
        <Tab value="cancelled" label={`Cancelled (${groups.cancelled.length})`} />
      </Tabs>

      {list.length === 0 ? (
        <EmptyState
          title={tab === 'upcoming' ? 'No upcoming tickets' : 'Nothing here'}
          description={tab === 'upcoming' ? 'Browse events and register. Your ticket appears here immediately.' : undefined}
          action={
            tab === 'upcoming' && (
              <Button component={RouterLink} to="/events" variant="contained">
                Browse events
              </Button>
            )
          }
        />
      ) : (
        <Stack spacing={2.5}>
          {list.map((r) => (
            <Box
              key={r.id}
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '220px 1fr 320px' },
                bgcolor: '#fff',
                border: `1px solid ${tokens.line}`,
                borderRadius: 3,
                overflow: 'hidden',
                opacity: tab === 'cancelled' ? 0.75 : 1,
              }}
            >
              <EventImage src={r.event.bannerUrl} category={r.event.category} height={{ xs: 140, md: '100%' }} sx={{ minHeight: 140 }} />
              <Stack direction="row" spacing={2} sx={{ p: 2.5 }}>
                <DateBlock date={r.event.startAt} tone={r.event.category?.color} />
                <Box sx={{ minWidth: 0 }}>
                  <CategoryChip category={r.event.category} />
                  <Typography
                    component={RouterLink}
                    to={`/events/${r.event.id}`}
                    variant="h5"
                    sx={{ display: 'block', mt: 0.75, color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
                  >
                    {r.event.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {fRange(r.event.startAt, r.event.endAt)}
                  </Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: 'text.secondary', mt: 0.25 }}>
                    <PlaceOutlined sx={{ fontSize: 16 }} />
                    <Typography variant="body2">
                      {r.event.venue?.name}
                      {r.event.venue?.building ? `, ${r.event.venue.building}` : ''}
                    </Typography>
                  </Stack>
                  {r.status === 'waitlisted' && (
                    <Alert severity="warning" sx={{ mt: 1.5, py: 0 }}>
                      You will be confirmed automatically if a seat opens.
                    </Alert>
                  )}
                </Box>
              </Stack>
              <Box sx={{ p: 2, bgcolor: tokens.mist, display: 'flex', alignItems: 'center' }}>
                <Box sx={{ width: '100%' }}>
                  <Ticket registration={r} event={r.event} compact />
                </Box>
              </Box>
            </Box>
          ))}
        </Stack>
      )}
    </>
  );
}
