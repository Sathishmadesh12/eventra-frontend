import { useEffect, useRef, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { Formik, Form, useField, useFormikContext } from 'formik';
import {
  Box, Stack, Typography, Button, Alert, Autocomplete, TextField, Chip, CircularProgress, Breadcrumbs, Link,
  FormControlLabel, Switch, IconButton, Tooltip,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import CloudUploadOutlined from '@mui/icons-material/CloudUploadOutlined';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import dayjs from 'dayjs';
import { eventApi, lookupApi, uploadImage } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { FormikTextField, FormikSelect, applyServerErrors } from '../../components/form/Fields';
import { eventSchema } from '../../validation/schemas';
import { PageHeader, PageLoader, SectionCard, EventImage } from '../../components/common';
import { toLocalInput } from '../../utils/format';
import { tokens } from '../../theme/theme';

const empty = {
  title: '',
  summary: '',
  description: '',
  categoryId: '',
  venueId: '',
  departmentId: '',
  startAt: '',
  endAt: '',
  registrationDeadline: '',
  capacity: '',
  bannerUrl: '',
  tags: [],
  isFeatured: false,
};

function BannerUpload({ categories }) {
  const [field, , helpers] = useField('bannerUrl');
  const { values } = useFormikContext();
  const { enqueueSnackbar } = useSnackbar();
  const [uploading, setUploading] = useState(false);
  const input = useRef();
  const category = categories.find((c) => c.id === Number(values.categoryId));

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/image\/(jpeg|png|webp)/.test(file.type)) return enqueueSnackbar('Use a JPG, PNG or WEBP image', { variant: 'error' });
    if (file.size > 3 * 1024 * 1024) return enqueueSnackbar('Image must be smaller than 3 MB', { variant: 'error' });
    setUploading(true);
    try {
      const res = await uploadImage(file);
      helpers.setValue(res.data.url);
    } catch (err) {
      enqueueSnackbar(err.message, { variant: 'error' });
    } finally {
      setUploading(false);
    }
    return undefined;
  };

  return (
    <Box>
      <Box sx={{ position: 'relative', borderRadius: 3, overflow: 'hidden', border: `1px dashed ${field.value ? 'transparent' : '#C9CFDA'}` }}>
        {field.value ? (
          <EventImage src={field.value} category={category} height={200} />
        ) : (
          <Stack alignItems="center" justifyContent="center" spacing={1} sx={{ height: 200, bgcolor: '#FAFBFC', color: 'text.secondary' }}>
            <CloudUploadOutlined />
            <Typography variant="body2" fontWeight={600}>
              Add a banner image
            </Typography>
            <Typography variant="caption">JPG, PNG or WEBP, up to 3 MB. 1600 x 800 works best.</Typography>
          </Stack>
        )}
        {uploading && (
          <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.7)' }}>
            <CircularProgress size={26} />
          </Box>
        )}
      </Box>
      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
        <Button variant="outlined" size="small" onClick={() => input.current.click()} disabled={uploading}>
          {field.value ? 'Replace image' : 'Upload image'}
        </Button>
        {field.value && (
          <Tooltip title="Remove image">
            <IconButton size="small" onClick={() => helpers.setValue('')} aria-label="Remove image">
              <DeleteOutline fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onFile} />
      </Stack>
      <FormikTextField name="bannerUrl" size="small" label="Or paste an image URL" sx={{ mt: 2 }} />
    </Box>
  );
}

function TagsField() {
  const [field, meta, helpers] = useField('tags');
  return (
    <Autocomplete
      multiple
      freeSolo
      options={['certificate', 'hands-on', 'prizes', 'free entry', 'limited seats', 'inter-college', 'final year']}
      value={field.value}
      onChange={(_, v) => helpers.setValue(v.map((t) => t.trim().toLowerCase()).filter(Boolean))}
      renderTags={(value, getTagProps) => value.map((option, index) => <Chip size="small" label={option} {...getTagProps({ index })} key={option} />)}
      renderInput={(params) => (
        <TextField {...params} label="Tags" placeholder="Type and press Enter" error={Boolean(meta.error)} helperText={meta.error || 'Up to 8 tags help students find the event'} />
      )}
    />
  );
}

function VenueHint({ venues }) {
  const { values } = useFormikContext();
  const venue = venues.find((v) => v.id === Number(values.venueId));
  if (!venue) return null;
  return (
    <Typography variant="caption" sx={{ display: 'block', mt: 0.75 }}>
      {venue.name} holds up to {venue.capacity} people{venue.facilities?.length ? `. Facilities: ${venue.facilities.join(', ')}` : ''}.
    </Typography>
  );
}

export default function EventForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const [lookups, setLookups] = useState(null);
  const [initial, setInitial] = useState(isEdit ? null : empty);
  const [status, setStatus] = useState('draft');
  const [error, setError] = useState('');
  const submitMode = useRef('draft');

  useEffect(() => {
    Promise.all([lookupApi.categories(), lookupApi.venues({ active: true }), lookupApi.publicDepartments()])
      .then(([c, v, d]) => setLookups({ categories: c.data, venues: v.data, departments: d.data }))
      .catch((e) => setError(e.message));
    if (isEdit) {
      eventApi
        .get(id)
        .then(({ data: e }) => {
          setStatus(e.status);
          setInitial({
            title: e.title,
            summary: e.summary,
            description: e.description,
            categoryId: e.categoryId,
            venueId: e.venueId,
            departmentId: e.departmentId || '',
            startAt: toLocalInput(e.startAt),
            endAt: toLocalInput(e.endAt),
            registrationDeadline: toLocalInput(e.registrationDeadline),
            capacity: e.capacity,
            bannerUrl: e.bannerUrl || '',
            tags: e.tags || [],
            isFeatured: e.isFeatured,
          });
        })
        .catch((e) => setError(e.message));
    }
  }, [id, isEdit]);

  const submit = async (values, helpers) => {
    setError('');
    const payload = {
      ...values,
      categoryId: Number(values.categoryId),
      venueId: Number(values.venueId),
      departmentId: values.departmentId ? Number(values.departmentId) : null,
      capacity: Number(values.capacity),
      startAt: dayjs(values.startAt).toISOString(),
      endAt: dayjs(values.endAt).toISOString(),
      registrationDeadline: values.registrationDeadline ? dayjs(values.registrationDeadline).toISOString() : null,
      bannerUrl: values.bannerUrl || null,
    };
    if (user.role !== 'admin') delete payload.isFeatured;
    try {
      const res = isEdit
        ? await eventApi.update(id, payload)
        : await eventApi.create({ ...payload, publish: submitMode.current === 'publish' });
      enqueueSnackbar(res.message, { variant: 'success' });
      navigate(`/events/${res.data.id}`);
    } catch (err) {
      applyServerErrors(err, helpers);
      setError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (!lookups || !initial) return error ? <Alert severity="error">{error}</Alert> : <PageLoader />;

  const opt = (arr, label = (x) => x.name) => arr.map((x) => ({ value: x.id, label: label(x) }));

  return (
    <>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/manage/events" underline="hover" color="text.secondary" fontWeight={600} fontSize={14}>
          Manage events
        </Link>
        <Typography fontSize={14} fontWeight={600}>
          {isEdit ? 'Edit event' : 'New event'}
        </Typography>
      </Breadcrumbs>
      <PageHeader
        title={isEdit ? 'Edit event' : 'Create an event'}
        description={
          isEdit && status === 'published'
            ? 'Registered students are notified automatically if you change the time or venue.'
            : 'Save as a draft to review later, or publish to open registrations right away.'
        }
      />

      <Formik initialValues={initial} validationSchema={eventSchema(isEdit)} onSubmit={submit} enableReinitialize>
        {({ isSubmitting, values, setFieldValue, submitForm, submitCount, isValid }) => (
          <Form noValidate>
            {error && (
              <Alert severity="error" sx={{ mb: 2.5 }}>
                {error}
              </Alert>
            )}
            {submitCount > 0 && !isValid && !error && (
              <Alert severity="warning" sx={{ mb: 2.5 }}>
                Some fields need attention. They are highlighted below.
              </Alert>
            )}
            <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: '1fr 380px' }, alignItems: 'start' }}>
              <Stack spacing={3}>
                <SectionCard title="Basics" contentSx={{ pt: 0.5 }}>
                  <Stack spacing={2.25}>
                    <FormikTextField name="title" label="Event title" placeholder="HackNova 2026: 24-Hour Campus Hackathon" />
                    <FormikTextField
                      name="summary"
                      label="One-line summary"
                      multiline
                      minRows={2}
                      helperText={`${values.summary.length}/280. Shown on event cards and in emails.`}
                    />
                    <FormikTextField
                      name="description"
                      label="Full description"
                      multiline
                      minRows={7}
                      helperText="Agenda, eligibility, what to bring. Leave a blank line between paragraphs."
                    />
                    <TagsField />
                  </Stack>
                </SectionCard>

                <SectionCard title="Schedule and venue" contentSx={{ pt: 0.5 }}>
                  <Box sx={{ display: 'grid', gap: 2.25, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
                    <FormikTextField
                      name="startAt"
                      label="Starts"
                      type="datetime-local"
                      slotProps={{ inputLabel: { shrink: true } }}
                      onChange={(e) => {
                        setFieldValue('startAt', e.target.value);
                        if (!values.endAt && e.target.value) setFieldValue('endAt', toLocalInput(dayjs(e.target.value).add(2, 'hour')));
                      }}
                    />
                    <FormikTextField name="endAt" label="Ends" type="datetime-local" slotProps={{ inputLabel: { shrink: true } }} />
                    <FormikTextField
                      name="registrationDeadline"
                      label="Registration closes (optional)"
                      type="datetime-local"
                      slotProps={{ inputLabel: { shrink: true } }}
                      helperText="Defaults to the start time"
                    />
                    <FormikTextField name="capacity" label="Seats available" type="number" inputProps={{ min: 1 }} />
                    <Box sx={{ gridColumn: { md: '1 / -1' } }}>
                      <FormikSelect name="venueId" label="Venue" options={opt(lookups.venues, (v) => `${v.name}${v.building ? `, ${v.building}` : ''}`)} />
                      <VenueHint venues={lookups.venues} />
                    </Box>
                  </Box>
                </SectionCard>
              </Stack>

              <Stack spacing={3} sx={{ position: { lg: 'sticky' }, top: { lg: 92 } }}>
                <SectionCard title="Banner" contentSx={{ pt: 0.5 }}>
                  <BannerUpload categories={lookups.categories} />
                </SectionCard>
                <SectionCard title="Classification" contentSx={{ pt: 0.5 }}>
                  <Stack spacing={2.25}>
                    <FormikSelect name="categoryId" label="Category" options={opt(lookups.categories)} />
                    <FormikSelect name="departmentId" label="Hosting department" emptyLabel="Open to all departments" options={opt(lookups.departments, (d) => `${d.name} (${d.code})`)} />
                    {user.role === 'admin' && (
                      <FormControlLabel
                        control={<Switch checked={values.isFeatured} onChange={(e) => setFieldValue('isFeatured', e.target.checked)} />}
                        label="Feature on the events page"
                      />
                    )}
                  </Stack>
                </SectionCard>
                <Box sx={{ p: 2.5, bgcolor: '#fff', border: `1px solid ${tokens.line}`, borderRadius: 3 }}>
                  <Stack spacing={1.25}>
                    {isEdit ? (
                      <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
                        {isSubmitting ? 'Saving' : 'Save changes'}
                      </Button>
                    ) : (
                      <>
                        <Button
                          variant="contained"
                          size="large"
                          disabled={isSubmitting}
                          onClick={() => {
                            submitMode.current = 'publish';
                            submitForm();
                          }}
                        >
                          Publish now
                        </Button>
                        <Button
                          variant="outlined"
                          size="large"
                          disabled={isSubmitting}
                          onClick={() => {
                            submitMode.current = 'draft';
                            submitForm();
                          }}
                        >
                          Save as draft
                        </Button>
                      </>
                    )}
                    <Button component={RouterLink} to={isEdit ? `/events/${id}` : '/manage/events'} disabled={isSubmitting}>
                      Discard
                    </Button>
                  </Stack>
                </Box>
              </Stack>
            </Box>
          </Form>
        )}
      </Formik>
    </>
  );
}
