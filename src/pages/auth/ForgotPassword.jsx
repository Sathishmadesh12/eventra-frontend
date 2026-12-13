import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Formik, Form } from 'formik';
import { Button, Stack, Link, Alert, CircularProgress } from '@mui/material';
import AuthLayout from '../../components/layout/AuthLayout';
import { FormikTextField, applyServerErrors } from '../../components/form/Fields';
import { forgotSchema } from '../../validation/schemas';
import { authApi } from '../../api/services';

export default function ForgotPassword() {
  const [sentTo, setSentTo] = useState('');
  const [error, setError] = useState('');

  const submit = async (values, helpers) => {
    setError('');
    try {
      await authApi.forgotPassword(values);
      setSentTo(values.email);
    } catch (err) {
      applyServerErrors(err, helpers);
      setError(err.message);
    }
  };

  return (
    <AuthLayout title="Reset your password" subtitle="Enter the email you signed up with. We will email you a link that works for 30 minutes.">
      {sentTo ? (
        <Stack spacing={2.5}>
          <Alert severity="success">
            If an account exists for {sentTo}, a reset link is on its way. Check your inbox and spam folder.
          </Alert>
          <Button component={RouterLink} to="/login" variant="outlined" size="large">
            Back to sign in
          </Button>
        </Stack>
      ) : (
        <Formik initialValues={{ email: '' }} validationSchema={forgotSchema} onSubmit={submit}>
          {({ isSubmitting }) => (
            <Form noValidate>
              <Stack spacing={2.25}>
                {error && <Alert severity="error">{error}</Alert>}
                <FormikTextField name="email" label="College email" type="email" autoFocus />
                <Button type="submit" variant="contained" size="large" disabled={isSubmitting} startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : null}>
                  Send reset link
                </Button>
                <Link component={RouterLink} to="/login" variant="body2" fontWeight={700} underline="hover" textAlign="center">
                  Back to sign in
                </Link>
              </Stack>
            </Form>
          )}
        </Formik>
      )}
    </AuthLayout>
  );
}
