import { useCallback, useEffect, useState } from 'react';
import { Formik, Form } from 'formik';
import {
  Box, Stack, Typography, Button, Alert, Pagination, Skeleton, ToggleButtonGroup, ToggleButton, FormHelperText,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import SendOutlined from '@mui/icons-material/SendOutlined';
import { adminApi, lookupApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, SectionCard, StatusChip, EmptyState } from '../../components/common';
import { FormikTextField, FormikSelect, FormikSwitch, applyServerErrors } from '../../components/form/Fields';
import { announcementSchema } from '../../validation/schemas';
import { fDateTime } from '../../utils/format';
import { tokens } from '../../theme/theme';

const AUDIENCE = {
  all: 'Everyone',
  students: 'All students',
  organizers: 'All organizers',
  department: 'One department',
};

function Composer({ onSent }) {
  const { enqueueSnackbar } = useSnackbar();
  const [departments, setDepartments] = useState([]);
  useEffect(() => {
    lookupApi.publicDepartments().then((r) => setDepartments(r.data.map((d) => ({ value: d.id, label: `${d.name} (${d.code})` }))));
  }, []);

  return (
    <Formik
      initialValues={{ title: '', message: '', audience: 'students', departmentId: '', priority: 'normal', sendEmail: true }}
      validationSchema={announcementSchema}
      onSubmit={async (values, helpers) => {
        try {
          const body = { ...values };
          if (body.audience !== 'department') delete body.departmentId;
          const res = await adminApi.createAnnouncement(body);
          enqueueSnackbar(res.message, { variant: 'success' });
          helpers.resetForm();
          onSent();
        } catch (e) {
          applyServerErrors(e, helpers);
          enqueueSnackbar(e.message, { variant: 'error' });
        }
      }}
    >
      {({ values, setFieldValue, isSubmitting, errors, touched }) => (
        <Form noValidate>
          <SectionCard title="New announcement" contentSx={{ pt: 0.5 }}>
            <Stack spacing={2.25}>
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Send to
                </Typography>
                <ToggleButtonGroup
                  exclusive
                  size="small"
                  value={values.audience}
                  onChange={(_, v) => v && setFieldValue('audience', v)}
                  sx={{ flexWrap: 'wrap', '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 700, px: 1.75 } }}
                >
                  {Object.entries(AUDIENCE).map(([k, v]) => (
                    <ToggleButton key={k} value={k}>
                      {v}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
                {touched.audience && errors.audience && <FormHelperText error>{errors.audience}</FormHelperText>}
              </Box>
              {values.audience === 'department' && <FormikSelect name="departmentId" label="Department" options={departments} />}
              <FormikTextField name="title" label="Title" placeholder="Library hours extended during exams" />
              <FormikTextField
                name="message"
                label="Message"
                multiline
                minRows={5}
                helperText={`${values.message.length}/5000`}
              />
              <FormikSelect
                name="priority"
                label="Priority"
                options={[
                  { value: 'normal', label: 'Normal' },
                  { value: 'important', label: 'Important' },
                  { value: 'urgent', label: 'Urgent (adds [Urgent] to the email subject)' },
                ]}
              />
              <Box sx={{ p: 2, borderRadius: 2, bgcolor: '#F8F9FB', border: `1px solid ${tokens.line}` }}>
                <FormikSwitch
                  name="sendEmail"
                  label="Also send by email"
                  description="Each recipient gets an in-app notification. With this on, an email is queued for everyone who has email notifications enabled."
                />
              </Box>
              <Box>
                <Button type="submit" variant="contained" startIcon={<SendOutlined />} disabled={isSubmitting}>
                  {isSubmitting ? 'Sending' : 'Send announcement'}
                </Button>
              </Box>
            </Stack>
          </SectionCard>
        </Form>
      )}
    </Formik>
  );
}

export default function Announcements() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    adminApi
      .announcements({ page, limit: 8 })
      .then((r) => setData(r.data))
      .catch((e) => setError(e.message));
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <PageHeader
        title="Announcements"
        description={isAdmin ? 'Broadcast a message to students, organizers or a department. It is stored per recipient and delivered by email through the queue.' : 'Messages sent to the campus by the administration.'}
      />
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: isAdmin ? '1fr 1fr' : '1fr' }, alignItems: 'start' }}>
        {isAdmin && <Composer onSent={() => (page === 1 ? load() : setPage(1))} />}
        <SectionCard title="Sent">
          {error && <Alert severity="error">{error}</Alert>}
          {!data && <Skeleton height={140} />}
          {data && data.items.length === 0 && <EmptyState compact title="No announcements yet" />}
          <Stack spacing={1.5}>
            {data?.items.map((a) => (
              <Box key={a.id} sx={{ p: 2, border: `1px solid ${tokens.line}`, borderRadius: 2.5 }}>
                <Stack direction="row" justifyContent="space-between" spacing={2} alignItems="flex-start">
                  <Typography variant="subtitle1">{a.title}</Typography>
                  {a.priority !== 'normal' && <StatusChip status={a.priority} />}
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, whiteSpace: 'pre-line', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {a.message}
                </Typography>
                <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>
                  {AUDIENCE[a.audience]}
                  {a.department ? ` (${a.department.code})` : ''}, {a.recipientsCount} recipients{a.sendEmail ? ', in-app and email' : ', in-app only'}. Sent by {a.createdBy?.name} on {fDateTime(a.createdAt)}
                </Typography>
              </Box>
            ))}
          </Stack>
          {data && data.meta.totalPages > 1 && (
            <Stack alignItems="center" sx={{ mt: 2 }}>
              <Pagination count={data.meta.totalPages} page={page} onChange={(_, p) => setPage(p)} shape="rounded" size="small" />
            </Stack>
          )}
        </SectionCard>
      </Box>
    </>
  );
}
