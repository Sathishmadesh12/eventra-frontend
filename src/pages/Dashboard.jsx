import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Stack, Typography, Button, Alert, LinearProgress } from '@mui/material';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import EventOutlined from '@mui/icons-material/EventOutlined';
import ConfirmationNumberOutlined from '@mui/icons-material/ConfirmationNumberOutlined';
import MarkEmailReadOutlined from '@mui/icons-material/MarkEmailReadOutlined';
import StarOutlineRounded from '@mui/icons-material/StarOutlineRounded';
import HowToRegOutlined from '@mui/icons-material/HowToRegOutlined';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import EditNoteOutlined from '@mui/icons-material/EditNoteOutlined';
import AddRounded from '@mui/icons-material/AddRounded';
import { dashboardApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import {
  PageHeader, StatCard, SectionCard, DateBlock, CategoryChip, StatusChip, EmptyState, PageLoader,
} from '../components/common';
import EventCard from '../components/common/EventCard';
import { fRange, fRelative } from '../utils/format';
import { tokens } from '../theme/theme';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

const statGrid = { display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', lg: 'repeat(4, 1fr)' }, mb: 3 };

function UpcomingList({ items, getEvent, emptyText, renderMeta }) {
  if (!items.length) return <EmptyState compact title="Nothing scheduled" description={emptyText} />;
  return (
    <Stack divider={<Box sx={{ borderTop: `1px solid ${tokens.line}` }} />}>
      {items.map((item) => {
        const ev = getEvent(item);
        return (
          <Stack
            key={item.id}
            component={RouterLink}
            to={`/events/${ev.id}`}
            direction="row"
            spacing={2}
            alignItems="center"
            sx={{ py: 1.5, textDecoration: 'none', color: 'inherit', '&:hover .t': { color: 'primary.main' } }}
          >
            <DateBlock date={ev.startAt} tone={ev.category?.color} />
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography className="t" variant="subtitle1" noWrap>
                {ev.title}
              </Typography>
              <Typography variant="body2" color="text.secondary" noWrap>
                {fRange(ev.startAt, ev.endAt)}, {ev.venue?.name}
              </Typography>
            </Box>
            {renderMeta?.(item)}
          </Stack>
        );
      })}
    </Stack>
  );
}

function MonthlyChart({ data }) {
  return (
    <Box sx={{ height: 260 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={tokens.line} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: tokens.textMuted }} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: tokens.textMuted }} />
          <Tooltip cursor={{ fill: '#F2F4F8' }} contentStyle={{ borderRadius: 8, border: `1px solid ${tokens.line}`, fontSize: 13 }} />
          <Bar dataKey="registrations" name="Registrations" fill={tokens.cobalt} radius={[6, 6, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
}

function CategoryBreakdown({ rows }) {
  const max = Math.max(...rows.map((r) => r.registrations), 1);
  return (
    <Stack spacing={1.75}>
      {rows.map((r) => (
        <Box key={r.name}>
          <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
            <Typography variant="body2" fontWeight={700}>
              {r.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {r.registrations} across {r.events} event{r.events === 1 ? '' : 's'}
            </Typography>
          </Stack>
          <LinearProgress variant="determinate" value={(r.registrations / max) * 100} sx={{ '& .MuiLinearProgress-bar': { bgcolor: r.color } }} />
        </Box>
      ))}
    </Stack>
  );
}

function StaffDashboard({ data, isAdmin }) {
  const c = data.cards;
  return (
    <>
      <Box sx={statGrid}>
        {isAdmin ? (
          <>
            <StatCard label="Students" value={c.students} hint={`${c.users} accounts in total`} icon={<GroupOutlined fontSize="small" />} />
            <StatCard label="Events" value={c.totalEvents} hint={`${data.events.published} open, ${data.events.draft} draft`} icon={<EventOutlined fontSize="small" />} tone="#6941C6" />
            <StatCard label="Active registrations" value={c.registrations} hint="Confirmed and attended" icon={<ConfirmationNumberOutlined fontSize="small" />} tone="#0F8A5F" />
            <StatCard
              label="Emails delivered"
              value={data.emails.sent}
              hint={data.emails.failed ? `${data.emails.failed} failed, ${data.emails.pending} queued` : `${data.emails.pending} queued`}
              icon={<MarkEmailReadOutlined fontSize="small" />}
              tone={data.emails.failed ? '#C4320A' : tokens.marigold}
            />
          </>
        ) : (
          <>
            <StatCard label="My events" value={c.myEvents} hint={`${c.drafts} in draft`} icon={<EventOutlined fontSize="small" />} />
            <StatCard label="Registrations" value={c.registrations} hint="Across all my events" icon={<ConfirmationNumberOutlined fontSize="small" />} tone="#0F8A5F" />
            <StatCard label="Checked in" value={c.attended} hint="Attendees at the door" icon={<HowToRegOutlined fontSize="small" />} tone="#6941C6" />
            <StatCard label="Average rating" value={c.averageRating ? `${c.averageRating} / 5` : 'No ratings'} hint="From attendee feedback" icon={<StarOutlineRounded fontSize="small" />} tone={tokens.marigold} />
          </>
        )}
      </Box>

      {isAdmin && data.emails.failed > 0 && (
        <Alert
          severity="warning"
          sx={{ mb: 3 }}
          action={
            <Button component={RouterLink} to="/admin/email-logs?status=failed" color="inherit" size="small">
              Review
            </Button>
          }
        >
          {data.emails.failed} email{data.emails.failed > 1 ? 's' : ''} could not be delivered. Check the SMTP settings and retry.
        </Alert>
      )}

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', lg: '3fr 2fr' }, mb: 2.5 }}>
        <SectionCard title="Registrations, last 6 months">
          <MonthlyChart data={data.monthly} />
        </SectionCard>
        <SectionCard title="By category">
          {data.categories.length ? <CategoryBreakdown rows={data.categories} /> : <EmptyState compact title="No data yet" />}
        </SectionCard>
      </Box>

      <SectionCard
        title="Coming up"
        action={
          <Button component={RouterLink} to="/manage/events" size="small">
            Manage events
          </Button>
        }
      >
        <UpcomingList
          items={data.upcoming}
          getEvent={(e) => e}
          emptyText="Create an event to see it here."
          renderMeta={(e) => (e.status === 'draft' ? <StatusChip status="draft" /> : <CategoryChip category={e.category} />)}
        />
      </SectionCard>
    </>
  );
}

function StudentDashboard({ data }) {
  const c = data.cards;
  return (
    <>
      <Box sx={statGrid}>
        <StatCard label="Upcoming tickets" value={c.upcoming} icon={<ConfirmationNumberOutlined fontSize="small" />} />
        <StatCard label="Events attended" value={c.attended} icon={<HowToRegOutlined fontSize="small" />} tone="#0F8A5F" />
        <StatCard label="Total registrations" value={c.totalRegistrations} icon={<EditNoteOutlined fontSize="small" />} tone="#6941C6" />
        <StatCard label="Unread notifications" value={c.unread} icon={<NotificationsNoneOutlined fontSize="small" />} tone={tokens.marigold} />
      </Box>

      <SectionCard
        title="Your next events"
        sx={{ mb: 3 }}
        action={
          <Button component={RouterLink} to="/my-registrations" size="small">
            All tickets
          </Button>
        }
      >
        <UpcomingList
          items={data.upcoming}
          getEvent={(r) => r.event}
          emptyText="Register for an event and your ticket will show up here."
          renderMeta={(r) => (
            <Stack alignItems="flex-end" spacing={0.5} sx={{ display: { xs: 'none', sm: 'flex' } }}>
              <StatusChip status={r.status} />
              <Typography variant="caption">Starts {fRelative(r.event.startAt)}</Typography>
            </Stack>
          )}
        />
      </SectionCard>

      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h4">Picked for you</Typography>
        <Button component={RouterLink} to="/events" size="small">
          Browse all events
        </Button>
      </Stack>
      {data.recommended.length ? (
        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', xl: 'repeat(4, 1fr)' } }}>
          {data.recommended.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </Box>
      ) : (
        <SectionCard>
          <EmptyState compact title="You have registered for everything open" description="New events will appear here when they are published." />
        </SectionCard>
      )}
    </>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardApi.get().then((r) => setData(r.data)).catch((e) => setError(e.message));
  }, []);

  const firstName = user.name.split(' ')[0];
  const staff = user.role !== 'student';

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        description={
          staff
            ? 'Registrations, upcoming schedule and email delivery at a glance.'
            : 'Your tickets, reminders and events that match your interests.'
        }
        actions={
          staff ? (
            <Button component={RouterLink} to="/manage/events/new" variant="contained" startIcon={<AddRounded />}>
              New event
            </Button>
          ) : (
            <Button component={RouterLink} to="/events" variant="contained">
              Find events
            </Button>
          )
        }
      />
      {error && <Alert severity="error">{error}</Alert>}
      {!data && !error && <PageLoader />}
      {data && (staff ? <StaffDashboard data={data} isAdmin={user.role === 'admin'} /> : <StudentDashboard data={data} />)}
    </>
  );
}
