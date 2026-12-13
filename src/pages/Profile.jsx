import { useEffect, useRef, useState } from 'react';
import { Formik, Form } from 'formik';
import { Box, Stack, Typography, Button, Divider, CircularProgress } from '@mui/material';
import { useSnackbar } from 'notistack';
import { authApi, lookupApi, uploadImage } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { PageHeader, SectionCard, UserAvatar, StatusChip } from '../components/common';
import {
  FormikTextField, FormikPasswordField, FormikSelect, FormikSwitch, applyServerErrors,
} from '../components/form/Fields';
import { profileSchema, changePasswordSchema } from '../validation/schemas';
import { fDate } from '../utils/format';

export default function Profile() {
  const { user, setUser } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const [departments, setDepartments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    lookupApi.publicDepartments().then((r) => setDepartments(r.data.map((d) => ({ value: d.id, label: `${d.name} (${d.code})` }))));
  }, []);

  const saveProfile = async (values, helpers) => {
    try {
      const res = await authApi.updateProfile({
        ...values,
        departmentId: values.departmentId || null,
        year: values.year || null,
        phone: values.phone || null,
      });
      setUser(res.data);
      helpers.resetForm({ values });
      enqueueSnackbar('Profile saved', { variant: 'success' });
    } catch (e) {
      applyServerErrors(e, helpers);
      enqueueSnackbar(e.message, { variant: 'error' });
    }
  };

  const onAvatar = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const up = await uploadImage(file);
      const res = await authApi.updateProfile({ avatarUrl: up.data.url });
      setUser(res.data);
      enqueueSnackbar('Photo updated', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(err.message, { variant: 'error' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <PageHeader title="Profile and settings" description="Keep your details current so organizers can reach you about events." />

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: '320px 1fr' }, alignItems: 'start' }}>
        <SectionCard contentSx={{ pt: 3 }}>
          <Stack alignItems="center" textAlign="center" spacing={1.25}>
            <Box sx={{ position: 'relative' }}>
              <UserAvatar user={user} size={88} />
              {uploading && (
                <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.7)', borderRadius: '50%' }}>
                  <CircularProgress size={24} />
                </Box>
              )}
            </Box>
            <Box>
              <Typography variant="h4">{user.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {user.email}
              </Typography>
            </Box>
            <StatusChip status={user.role} />
            <Button size="small" variant="outlined" onClick={() => fileRef.current.click()} disabled={uploading}>
              Change photo
            </Button>
            <input ref={fileRef} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={onAvatar} />
          </Stack>
          <Divider sx={{ my: 2.5 }} />
          <Stack spacing={1.25}>
            {[
              ['Roll number', user.rollNumber],
              ['Department', user.department?.name],
              ['Year', user.year ? `Year ${user.year}` : null],
              ['Member since', fDate(user.createdAt)],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <Stack key={k} direction="row" justifyContent="space-between" spacing={2}>
                  <Typography variant="body2" color="text.secondary">
                    {k}
                  </Typography>
                  <Typography variant="body2" fontWeight={700} textAlign="right">
                    {v}
                  </Typography>
                </Stack>
              ))}
          </Stack>
        </SectionCard>

        <Stack spacing={3}>
          <Formik
            initialValues={{
              name: user.name,
              phone: user.phone || '',
              bio: user.bio || '',
              departmentId: user.departmentId || '',
              year: user.year || '',
              emailNotifications: user.emailNotifications,
            }}
            validationSchema={profileSchema}
            onSubmit={saveProfile}
          >
            {({ isSubmitting, dirty }) => (
              <Form noValidate>
                <SectionCard title="Personal details" contentSx={{ pt: 0.5 }}>
                  <Stack spacing={2.25}>
                    <Box sx={{ display: 'grid', gap: 2.25, gridTemplateColumns: { md: '1fr 1fr' } }}>
                      <FormikTextField name="name" label="Full name" />
                      <FormikTextField name="phone" label="Mobile number" inputProps={{ inputMode: 'numeric', maxLength: 10 }} />
                      <FormikSelect name="departmentId" label="Department" emptyLabel="Not set" options={departments} />
                      {user.role === 'student' && (
                        <FormikSelect name="year" label="Year" emptyLabel="Not set" options={[1, 2, 3, 4].map((y) => ({ value: y, label: `Year ${y}` }))} />
                      )}
                    </Box>
                    <FormikTextField name="bio" label="Short bio" multiline minRows={2} placeholder="Interests, clubs, what you are looking for" />
                    <Divider />
                    <FormikSwitch
                      name="emailNotifications"
                      label="Email notifications"
                      description="Get confirmations, reminders and announcements in your inbox. Security emails such as password resets are always sent."
                    />
                    <Box>
                      <Button type="submit" variant="contained" disabled={isSubmitting || !dirty}>
                        Save changes
                      </Button>
                    </Box>
                  </Stack>
                </SectionCard>
              </Form>
            )}
          </Formik>

          <Formik
            initialValues={{ currentPassword: '', newPassword: '', confirmPassword: '' }}
            validationSchema={changePasswordSchema}
            onSubmit={async ({ confirmPassword, ...values }, helpers) => {
              try {
                await authApi.changePassword(values);
                helpers.resetForm();
                enqueueSnackbar('Password updated', { variant: 'success' });
              } catch (e) {
                applyServerErrors(e, helpers);
                enqueueSnackbar(e.message, { variant: 'error' });
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form noValidate>
                <SectionCard title="Password" contentSx={{ pt: 0.5 }}>
                  <Stack spacing={2.25}>
                    <FormikPasswordField name="currentPassword" label="Current password" autoComplete="current-password" sx={{ maxWidth: { md: 'calc(50% - 9px)' } }} />
                    <Box sx={{ display: 'grid', gap: 2.25, gridTemplateColumns: { md: '1fr 1fr' } }}>
                      <FormikPasswordField name="newPassword" label="New password" autoComplete="new-password" />
                      <FormikPasswordField name="confirmPassword" label="Confirm new password" autoComplete="new-password" />
                    </Box>
                    <Box>
                      <Button type="submit" variant="outlined" disabled={isSubmitting}>
                        Update password
                      </Button>
                    </Box>
                  </Stack>
                </SectionCard>
              </Form>
            )}
          </Formik>
        </Stack>
      </Box>
    </>
  );
}
