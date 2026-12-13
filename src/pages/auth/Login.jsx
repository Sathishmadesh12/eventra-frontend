import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { Formik, Form } from 'formik';
import { Box, Button, Stack, Link, Alert, Typography, CircularProgress } from '@mui/material';
import AuthLayout from '../../components/layout/AuthLayout';
import { FormikTextField, FormikPasswordField, applyServerErrors } from '../../components/form/Fields';
import { loginSchema } from '../../validation/schemas';
import { useAuth } from '../../context/AuthContext';
import { tokens } from '../../theme/theme';

const DEMO = [
  { role: 'Admin', email: 'admin@eventra.edu', password: 'Admin@123' },
  { role: 'Organizer', email: 'organizer@eventra.edu', password: 'Organizer@123' },
  { role: 'Student', email: 'student@eventra.edu', password: 'Student@123' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');

  const submit = async (values, helpers) => {
    setError('');
    try {
      await login(values);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      applyServerErrors(err, helpers);
      setError(err.message);
    }
  };

  return (
    <AuthLayout title="Sign in" subtitle="Use your college email to see events, tickets and notifications.">
      <Formik initialValues={{ email: '', password: '' }} validationSchema={loginSchema} onSubmit={submit}>
        {({ isSubmitting, setValues }) => (
          <Form noValidate>
            <Stack spacing={2.25}>
              {error && <Alert severity="error">{error}</Alert>}
              <FormikTextField name="email" label="College email" type="email" autoComplete="email" autoFocus />
              <Box>
                <FormikPasswordField name="password" label="Password" autoComplete="current-password" />
                <Box sx={{ textAlign: 'right', mt: 1 }}>
                  <Link component={RouterLink} to="/forgot-password" variant="body2" fontWeight={700} underline="hover">
                    Forgot password?
                  </Link>
                </Box>
              </Box>
              <Button type="submit" variant="contained" size="large" disabled={isSubmitting} startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : null}>
                {isSubmitting ? 'Signing in' : 'Sign in'}
              </Button>
              <Typography variant="body2" color="text.secondary" textAlign="center">
                New student?{' '}
                <Link component={RouterLink} to="/register" fontWeight={700} underline="hover">
                  Create an account
                </Link>
              </Typography>

              <Box sx={{ mt: 2, p: 2, borderRadius: 2.5, border: `1px dashed ${tokens.line}`, bgcolor: '#FAFBFC' }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Demo accounts (fills the form)
                </Typography>
                <Stack direction="row" spacing={1}>
                  {DEMO.map((d) => (
                    <Button key={d.role} size="small" variant="outlined" onClick={() => setValues({ email: d.email, password: d.password })}>
                      {d.role}
                    </Button>
                  ))}
                </Stack>
              </Box>
            </Stack>
          </Form>
        )}
      </Formik>
    </AuthLayout>
  );
}
