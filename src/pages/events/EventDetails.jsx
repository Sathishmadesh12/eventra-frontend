import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { Formik, Form, useField } from 'formik';
import {
  Box, Stack, Typography, Button, Alert, LinearProgress, Divider, Rating, Dialog, DialogTitle, DialogContent,
  DialogActions, CircularProgress, Breadcrumbs, Link, FormControlLabel, Checkbox, Chip,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import EventSeatOutlined from '@mui/icons-material/EventSeatOutlined';
import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined';
import HourglassBottomOutlined from '@mui/icons-material/HourglassBottomOutlined';
import { eventApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  EventImage, CategoryChip, StatusChip, UserAvatar, ConfirmDialog, PageLoader, SectionCard, DateBlock, EmptyState,
} from '../../components/common';
import Ticket from '../../components/common/Ticket';
import { FormikTextField, applyServerErrors } from '../../components/form/Fields';
import { cancelEventSchema, feedbackSchema } from '../../validation/schemas';
import { fRange, fDateTime, fRelative, seatsInfo, registrationOpen } from '../../utils/format';
import { tokens } from '../../theme/theme';

function MetaRow({ icon: Icon, primary, secondary }) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="flex-start">
      <Box sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: '#F2F4F8', display: 'grid', placeItems: 'center', color: tokens.textMuted, flexShrink: 0 }}>
        <Icon sx={{ fontSize: 19 }} />
      </Box>
      <Box>
        <Typography variant="subtitle1" sx={{ lineHeight: 1.35 }}>
          {primary}
        </Typography>
        {secondary && (
          <Typography variant="body2" color="text.secondary">
            {secondary}
          </Typography>
        )}
      </Box>
    </Stack>
  );
}

function FormikRating({ name }) {
  const [field, meta, helpers] = useField(name);
  return (
    <Box>
      <Rating value={Number(field.value) || 0} onChange={(_, v) => helpers.setValue(v || 0)} size="large" name={name} />
      {meta.touched && meta.error && (
        <Typography variant="caption" color="error" sx={{ display: 'block' }}>
          {meta.error}
        </Typography>
      )}
    </Box>
  );
}

function RegistrationPanel({ event, onChange }) {
  const { user } = useAuth();
  const { refresh } = useNotifications();
  const { enqueueSnackbar } = useSnackbar();
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const seats = seatsInfo(event);
  const reg = event.myRegistration;
  const active = reg && ['confirmed', 'waitlisted', 'attended'].includes(reg.status);
  const open = registrationOpen(event);

  const register = async () => {
    setBusy(true);
    try {
      const res = await eventApi.register(event.id);
      enqueueSnackbar(res.message, { variant: res.data.status === 'confirmed' ? 'success' : 'info' });
      refresh();
      onChange();
    } catch (e) {
      enqueueSnackbar(e.message, { variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const cancel = async () => {
    const res = await eventApi.cancelRegistration(event.id);
    enqueueSnackbar(res.message, { variant: 'success' });
    onChange();
  };

  let cta = null;
  if (user.role !== 'student') {
    cta = null;
  } else if (active) {
    cta = null;
  } else if (event.status === 'cancelled') {
    cta = <Alert severity="error">This event was cancelled.{event.cancellationReason ? ` ${event.cancellationReason}` : ''}</Alert>;
  } else if (event.status === 'completed') {
    cta = <Alert severity="info">This event has ended.</Alert>;
  } else if (!open) {
    cta = <Alert severity="warning">Registration closed on {fDateTime(event.registrationDeadline || event.startAt)}.</Alert>;
  } else {
    cta = (
      <Button fullWidth size="large" variant="contained" onClick={register} disabled={busy} startIcon={busy ? <CircularProgress size={18} color="inherit" /> : null}>
        {seats.full ? 'Join the waitlist' : 'Register for this event'}
      </Button>
    );
  }

  return (
    <SectionCard contentSx={{ pt: 2.5 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline">
        <Typography sx={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em' }}>
          {seats.full ? 'Full' : seats.left}
          {!seats.full && (
            <Typography component="span" color="text.secondary" fontWeight={600} sx={{ ml: 0.75 }}>
              seats left
            </Typography>
          )}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {seats.taken} of {event.capacity}
        </Typography>
      </Stack>
      <LinearProgress variant="determinate" value={seats.pct} sx={{ my: 1.5, '& .MuiLinearProgress-bar': { bgcolor: seats.full ? 'warning.main' : event.category?.color } }} />
      {event.waitlistCount > 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {event.waitlistCount} on the waitlist
        </Typography>
      )}
      {event.registrationDeadline && event.status === 'published' && (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2, color: 'text.secondary' }}>
          <HourglassBottomOutlined sx={{ fontSize: 16 }} />
          <Typography variant="body2">Registration closes {fRelative(event.registrationDeadline)}</Typography>
        </Stack>
      )}

      {active && (
        <Box sx={{ mb: 2 }}>
          <Ticket registration={reg} event={event} compact />
          {reg.status !== 'attended' && event.status === 'published' && new Date(event.startAt) > new Date() && (
            <Button fullWidth color="error" sx={{ mt: 1.5 }} onClick={() => setConfirmCancel(true)}>
              Cancel my registration
            </Button>
          )}
        </Box>
      )}
      {cta}
      {user.role === 'student' && !active && open && (
        <Typography variant="caption" sx={{ display: 'block', mt: 1.25, textAlign: 'center' }}>
          Your ticket code is emailed to {user.email}
        </Typography>
      )}

      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        title="Cancel your registration?"
        body="Your seat will go to the next person on the waitlist. You can register again later if seats are still available."
        confirmLabel="Cancel registration"
        tone="error"
        onConfirm={cancel}
      />
    </SectionCard>
  );
}

function ManagePanel({ event, onChange }) {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [sendEmail, setSendEmail] = useState(false);

  const publish = async () => {
    const res = await eventApi.publish(event.id, { notifyStudents: true, sendEmail });
    enqueueSnackbar(res.message, { variant: 'success' });
    onChange();
  };
  const remove = async () => {
    await eventApi.remove(event.id);
    enqueueSnackbar('Event deleted', { variant: 'success' });
    navigate('/manage/events');
  };

  const editable = ['draft', 'published'].includes(event.status);

  return (
    <SectionCard title="Organizer tools" sx={{ mt: 2.5 }}>
      <Stack spacing={1.25}>
        {event.status === 'draft' && (
          <Button variant="contained" onClick={() => setPublishOpen(true)}>
            Publish event
          </Button>
        )}
        <Button variant="outlined" component={RouterLink} to={`/manage/events/${event.id}/attendees`}>
          Attendees and check-in
        </Button>
        {editable && (
          <Button variant="outlined" component={RouterLink} to={`/manage/events/${event.id}/edit`}>
            Edit details
          </Button>
        )}
        {editable && (
          <Button color="error" onClick={() => setCancelOpen(true)}>
            Cancel event
          </Button>
        )}
        {event.status === 'draft' && (
          <Button color="error" onClick={() => setDeleteOpen(true)}>
            Delete draft
          </Button>
        )}
      </Stack>

      <Dialog open={publishOpen} onClose={() => setPublishOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Publish this event?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Students can see and register once it is published. Every student gets an in-app notification.
          </Typography>
          <FormControlLabel
            sx={{ mt: 1.5 }}
            control={<Checkbox checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />}
            label="Also send an email announcement to all students"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button variant="outlined" onClick={() => setPublishOpen(false)}>
            Not yet
          </Button>
          <Button
            variant="contained"
            onClick={async () => {
              try {
                await publish();
                setPublishOpen(false);
              } catch (e) {
                enqueueSnackbar(e.message, { variant: 'error' });
              }
            }}
          >
            Publish
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={cancelOpen} onClose={() => setCancelOpen(false)} maxWidth="sm" fullWidth>
        <Formik
          initialValues={{ reason: '' }}
          validationSchema={cancelEventSchema}
          onSubmit={async (values, helpers) => {
            try {
              const res = await eventApi.cancel(event.id, values);
              enqueueSnackbar(res.message, { variant: 'success' });
              setCancelOpen(false);
              onChange();
            } catch (e) {
              applyServerErrors(e, helpers);
              enqueueSnackbar(e.message, { variant: 'error' });
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form noValidate>
              <DialogTitle>Cancel {event.title}?</DialogTitle>
              <DialogContent>
                <Typography color="text.secondary" sx={{ mb: 2 }}>
                  All {event.registeredCount + (event.waitlistCount || 0)} registered and waitlisted students get an in-app notification and an email with your reason. This cannot be undone.
                </Typography>
                <FormikTextField name="reason" label="Reason shown to attendees" multiline minRows={3} autoFocus />
              </DialogContent>
              <DialogActions sx={{ px: 3, pb: 2.5 }}>
                <Button variant="outlined" onClick={() => setCancelOpen(false)}>
                  Keep event
                </Button>
                <Button type="submit" color="error" variant="contained" disabled={isSubmitting}>
                  Cancel event and notify
                </Button>
              </DialogActions>
            </Form>
          )}
        </Formik>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete this draft?"
        body="The draft and its details will be removed permanently."
        confirmLabel="Delete draft"
        tone="error"
        onConfirm={remove}
      />
    </SectionCard>
  );
}

function FeedbackSection({ event, onChange }) {
  const { enqueueSnackbar } = useSnackbar();
  const [items, setItems] = useState([]);
  const reg = event.myRegistration;
  const canReview = reg && ['confirmed', 'attended'].includes(reg.status) && new Date(event.startAt) < new Date();

  useEffect(() => {
    eventApi.feedback(event.id).then((r) => setItems(r.data)).catch(() => {});
  }, [event.id, event.myFeedback]);

  if (event.status === 'draft') return null;

  return (
    <SectionCard
      title="Feedback"
      sx={{ mt: 3 }}
      action={
        event.rating.count > 0 && (
          <Stack direction="row" alignItems="center" spacing={1}>
            <Rating value={event.rating.average} precision={0.1} readOnly size="small" />
            <Typography variant="body2" fontWeight={700}>
              {event.rating.average} from {event.rating.count}
            </Typography>
          </Stack>
        )
      }
    >
      {canReview && (
        <Box sx={{ p: 2, mb: 2, borderRadius: 2.5, bgcolor: '#F8F9FB', border: `1px solid ${tokens.line}` }}>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>
            {event.myFeedback ? 'Update your feedback' : 'How was this event?'}
          </Typography>
          <Formik
            enableReinitialize
            initialValues={{ rating: event.myFeedback?.rating || 0, comment: event.myFeedback?.comment || '' }}
            validationSchema={feedbackSchema}
            onSubmit={async (values, helpers) => {
              try {
                const res = await eventApi.submitFeedback(event.id, values);
                enqueueSnackbar(res.message, { variant: 'success' });
                onChange();
              } catch (e) {
                applyServerErrors(e, helpers);
                enqueueSnackbar(e.message, { variant: 'error' });
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form noValidate>
                <Stack spacing={1.5}>
                  <FormikRating name="rating" />
                  <FormikTextField name="comment" label="What worked, what could be better (optional)" multiline minRows={2} />
                  <Box>
                    <Button type="submit" variant="contained" disabled={isSubmitting}>
                      {event.myFeedback ? 'Update feedback' : 'Submit feedback'}
                    </Button>
                  </Box>
                </Stack>
              </Form>
            )}
          </Formik>
        </Box>
      )}
      {items.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No feedback yet. Attendees can rate the event once it starts.
        </Typography>
      ) : (
        <Stack divider={<Divider />} spacing={2}>
          {items.map((f) => (
            <Stack key={f.id} direction="row" spacing={1.5}>
              <UserAvatar user={f.user} size={34} />
              <Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="subtitle1">{f.user.name}</Typography>
                  <Rating value={f.rating} readOnly size="small" />
                </Stack>
                {f.comment && (
                  <Typography variant="body2" color="text.secondary">
                    {f.comment}
                  </Typography>
                )}
                <Typography variant="caption" sx={{ color: tokens.textFaint }}>
                  {fRelative(f.createdAt)}
                </Typography>
              </Box>
            </Stack>
          ))}
        </Stack>
      )}
    </SectionCard>
  );
}

export default function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    eventApi.get(id).then((r) => setEvent(r.data)).catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    setEvent(null);
    load();
  }, [load]);

  if (error) return <EmptyState title="Event not available" description={error} action={<Button component={RouterLink} to="/events" variant="outlined">Back to events</Button>} />;
  if (!event) return <PageLoader />;

  return (
    <>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/events" underline="hover" color="text.secondary" fontWeight={600} fontSize={14}>
          Events
        </Link>
        <Typography fontSize={14} fontWeight={600} noWrap sx={{ maxWidth: 360 }}>
          {event.title}
        </Typography>
      </Breadcrumbs>

      <Box sx={{ position: 'relative', mb: 3 }}>
        <EventImage src={event.bannerUrl} category={event.category} height={{ xs: 200, md: 340 }} radius={4} alt={event.title} />
        <Box sx={{ position: 'absolute', left: { xs: 16, md: 28 }, bottom: { xs: -28, md: -32 } }}>
          <DateBlock date={event.startAt} size="lg" tone={event.category?.color} />
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gap: 3.5, gridTemplateColumns: { xs: '1fr', lg: '1fr 360px' }, alignItems: 'start', mt: { xs: 5, md: 6 } }}>
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" spacing={1} sx={{ mb: 1.5 }} flexWrap="wrap">
            <CategoryChip category={event.category} />
            {event.status !== 'published' && <StatusChip status={event.status} />}
            {event.department && <Chip size="small" label={event.department.code} variant="outlined" />}
          </Stack>
          <Typography variant="h1" sx={{ fontSize: { xs: 26, md: 34 } }}>
            {event.title}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1.5, fontSize: 17, maxWidth: 680 }}>
            {event.summary}
          </Typography>

          {event.status === 'cancelled' && event.cancellationReason && (
            <Alert severity="error" sx={{ mt: 2.5 }}>
              Cancelled: {event.cancellationReason}
            </Alert>
          )}

          <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, my: 3.5, p: 2.5, bgcolor: '#fff', border: `1px solid ${tokens.line}`, borderRadius: 3 }}>
            <MetaRow icon={ScheduleOutlined} primary={fRange(event.startAt, event.endAt)} secondary={`Starts ${fRelative(event.startAt)}`} />
            <MetaRow icon={PlaceOutlined} primary={event.venue?.name} secondary={event.venue?.building} />
            <MetaRow icon={EventSeatOutlined} primary={`${event.capacity} seats`} secondary={`Venue holds ${event.venue?.capacity}`} />
            <MetaRow icon={ApartmentOutlined} primary={event.department ? event.department.name : 'Open to all departments'} secondary="Hosted by" />
          </Box>

          <Typography variant="h4" sx={{ mb: 1.5 }}>
            About this event
          </Typography>
          <Box sx={{ maxWidth: 720 }}>
            {event.description.split(/\n{2,}/).map((p, i) => (
              <Typography key={i} sx={{ mb: 1.75, color: '#2F3A52', lineHeight: 1.75 }}>
                {p}
              </Typography>
            ))}
          </Box>
          {event.tags?.length > 0 && (
            <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap" useFlexGap>
              {event.tags.map((t) => (
                <Chip key={t} label={t} size="small" variant="outlined" sx={{ borderColor: tokens.line, color: tokens.textMuted }} />
              ))}
            </Stack>
          )}

          <FeedbackSection event={event} onChange={load} />
        </Box>

        <Box sx={{ position: { lg: 'sticky' }, top: { lg: 92 } }}>
          <RegistrationPanel event={event} onChange={load} />
          <SectionCard title="Organizer" sx={{ mt: 2.5 }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <UserAvatar user={event.organizer} size={40} />
              <Box>
                <Typography variant="subtitle1">{event.organizer?.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {event.organizer?.email}
                </Typography>
              </Box>
            </Stack>
          </SectionCard>
          {event.canManage && <ManagePanel event={event} onChange={load} />}
        </Box>
      </Box>
    </>
  );
}
