import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { Formik, Form } from 'formik';
import {
  Box, Stack, Typography, Button, Table, TableHead, TableRow, TableCell, TableBody, TableContainer, Tabs, Tab,
  TextField, InputAdornment, Alert, Breadcrumbs, Link, CircularProgress,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import SearchRounded from '@mui/icons-material/SearchRounded';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import HowToRegOutlined from '@mui/icons-material/HowToRegOutlined';
import { eventApi } from '../../api/services';
import { PageHeader, StatusChip, UserAvatar, EmptyState, PageLoader, StatCard } from '../../components/common';
import { FormikTextField, applyServerErrors } from '../../components/form/Fields';
import { checkInSchema } from '../../validation/schemas';
import { fDateTime, downloadBlob } from '../../utils/format';
import { tokens } from '../../theme/theme';

export default function Attendees() {
  const { id } = useParams();
  const { enqueueSnackbar } = useSnackbar();
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  const load = useCallback(() => {
    eventApi
      .attendees(id, { status, search })
      .then((r) => setData(r.data))
      .catch((e) => setError(e.message));
  }, [id, status, search]);

  useEffect(() => {
    const t = setTimeout(load, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  const exportCsv = async () => {
    setExporting(true);
    try {
      const blob = await eventApi.exportAttendees(id);
      downloadBlob(blob, `${data.event.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-attendees.csv`);
    } catch (e) {
      enqueueSnackbar(e.message, { variant: 'error' });
    } finally {
      setExporting(false);
    }
  };

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return <PageLoader />;

  const s = data.summary;
  const confirmed = (s.confirmed || 0) + (s.attended || 0);

  return (
    <>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/manage/events" underline="hover" color="text.secondary" fontWeight={600} fontSize={14}>
          Manage events
        </Link>
        <Link component={RouterLink} to={`/events/${id}`} underline="hover" color="text.secondary" fontWeight={600} fontSize={14} noWrap sx={{ maxWidth: 260 }}>
          {data.event.title}
        </Link>
        <Typography fontSize={14} fontWeight={600}>
          Attendees
        </Typography>
      </Breadcrumbs>
      <PageHeader
        title="Attendees"
        description={`${data.event.title}, ${fDateTime(data.event.startAt)}`}
        actions={
          <Button variant="outlined" startIcon={exporting ? <CircularProgress size={16} /> : <FileDownloadOutlined />} onClick={exportCsv} disabled={exporting}>
            Export CSV
          </Button>
        }
      />

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, mb: 3 }}>
        <StatCard label="Confirmed seats" value={`${confirmed} / ${data.event.capacity}`} />
        <StatCard label="Checked in" value={s.attended || 0} tone="#0F8A5F" />
        <StatCard label="Waitlisted" value={s.waitlisted || 0} tone="#B76E00" />
        <StatCard label="Cancelled" value={s.cancelled || 0} tone="#C4320A" />
      </Box>

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: '1fr 320px' }, alignItems: 'start' }}>
        <Box sx={{ bgcolor: '#fff', border: `1px solid ${tokens.line}`, borderRadius: 3, overflow: 'hidden' }}>
          <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={1} sx={{ px: 2.5, borderBottom: `1px solid ${tokens.line}`, pb: { xs: 1.5, md: 0 } }}>
            <Tabs value={status} onChange={(_, v) => setStatus(v)} variant="scrollable">
              <Tab value="all" label="All" />
              <Tab value="confirmed" label="Confirmed" />
              <Tab value="attended" label="Checked in" />
              <Tab value="waitlisted" label="Waitlist" />
              <Tab value="cancelled" label="Cancelled" />
            </Tabs>
            <TextField
              size="small"
              placeholder="Name, email or roll no."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment> } }}
            />
          </Stack>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Student</TableCell>
                  <TableCell>Roll no.</TableCell>
                  <TableCell>Ticket</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Registered</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.items.map((r) => (
                  <TableRow key={r.id} hover>
                    <TableCell sx={{ py: 1.25 }}>
                      <Stack direction="row" spacing={1.25} alignItems="center">
                        <UserAvatar user={r.user} size={30} />
                        <Box>
                          <Typography variant="body2" fontWeight={700}>
                            {r.user.name}
                          </Typography>
                          <Typography variant="caption">{r.user.email}</Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      {r.user.rollNumber || '-'}
                      {r.user.department ? `, ${r.user.department.code}` : ''}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, letterSpacing: '0.03em', whiteSpace: 'nowrap' }}>{r.ticketCode}</TableCell>
                    <TableCell>
                      <StatusChip status={r.status} />
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDateTime(r.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {data.items.length === 0 && <EmptyState compact title="No attendees in this view" description="Registrations will appear here as students sign up." />}
        </Box>

        <Box sx={{ bgcolor: '#fff', border: `1px solid ${tokens.line}`, borderRadius: 3, p: 2.5, position: { lg: 'sticky' }, top: { lg: 92 } }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
            <HowToRegOutlined color="primary" />
            <Typography variant="h5">Check in at the door</Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Enter the code from the student&apos;s ticket email.
          </Typography>
          <Formik
            initialValues={{ ticketCode: '' }}
            validationSchema={checkInSchema}
            onSubmit={async (values, helpers) => {
              try {
                const res = await eventApi.checkIn(id, { ticketCode: values.ticketCode.toUpperCase() });
                enqueueSnackbar(res.message, { variant: 'success' });
                helpers.resetForm();
                load();
              } catch (e) {
                applyServerErrors(e, helpers);
                helpers.setFieldError('ticketCode', e.message);
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form noValidate>
                <Stack spacing={1.5}>
                  <FormikTextField name="ticketCode" label="Ticket code" placeholder="EVT-XXXX-XXXX" inputProps={{ style: { textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 } }} />
                  <Button type="submit" variant="contained" disabled={isSubmitting}>
                    Check in
                  </Button>
                </Stack>
              </Form>
            )}
          </Formik>
        </Box>
      </Box>
    </>
  );
}
