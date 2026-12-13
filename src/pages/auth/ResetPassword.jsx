import { useState } from 'react';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import { Formik, Form } from 'formik';
import { Button, Stack, Alert, CircularProgress } from '@mui/material';
import { useSnackbar } from 'notistack';
import AuthLayout from '../../components/layout/AuthLayout';
import { FormikPasswordField, applyServerErrors } from '../../components/form/Fields';
import { resetSchema } from '../../validation/schemas';
import { authApi } from '../../api/services';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const [error, setError] = useState('');

  const submit = async ({ password }, helpers) => {
    setError('');
    try {
      await authApi.resetPassword({ token, password });
      enqueueSnackbar('Password updated. Sign in with your new password.', { variant: 'success' });
      navigate('/login', { replace: true });
    } catch (err) {
      applyServerErrors(err, helpers);
      setError(err.message);
    }
  };

  return (
    <AuthLayout title="Choose a new password" subtitle="Use at least 8 characters with an uppercase letter, a lowercase letter and a number.">
      {!token ? (
        <Stack spacing={2}>
          <Alert severity="error">This link is missing its reset token. Request a new link.</Alert>
          <Button component={RouterLink} to="/forgot-password" variant="contained">
            Request a new link
          </Button>
        </Stack>
      ) : (
        <Formik initialValues={{ password: '', confirmPassword: '' }} validationSchema={resetSchema} onSubmit={submit}>
          {({ isSubmitting }) => (
            <Form noValidate>
              <Stack spacing={2.25}>
                {error && <Alert severity="error">{error}</Alert>}
                <FormikPasswordField name="password" label="New password" autoComplete="new-password" autoFocus />
                <FormikPasswordField name="confirmPassword" label="Confirm new password" autoComplete="new-password" />
                <Button type="submit" variant="contained" size="large" disabled={isSubmitting} startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : null}>
                  Update password
                </Button>
              </Stack>
            </Form>
          )}
        </Formik>
      )}
    </AuthLayout>
  );
}
