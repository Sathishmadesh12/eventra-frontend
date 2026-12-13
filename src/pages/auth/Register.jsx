import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Formik, Form } from 'formik';
import { Box, Button, Stack, Link, Alert, Typography, CircularProgress, LinearProgress } from '@mui/material';
import { useSnackbar } from 'notistack';
import AuthLayout from '../../components/layout/AuthLayout';
import {
  FormikTextField, FormikPasswordField, FormikSelect, FormikCheckbox, applyServerErrors,
} from '../../components/form/Fields';
import { registerSchema } from '../../validation/schemas';
import { useAuth } from '../../context/AuthContext';
import { lookupApi } from '../../api/services';

const YEARS = [1, 2, 3, 4].map((y) => ({ value: y, label: `Year ${y}` }));

const strength = (pw = '') => {
  let s = 0;
  if (pw.length >= 8) s += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s += 1;
  if (/\d/.test(pw)) s += 1;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s += 1;
  return s;
};
const STRENGTH = [
  ['', 'inherit'],
  ['Weak', 'error'],
  ['Fair', 'warning'],
  ['Good', 'info'],
  ['Strong', 'success'],
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    lookupApi
      .publicDepartments()
      .then((r) => setDepartments(r.data.map((d) => ({ value: d.id, label: `${d.name} (${d.code})` }))))
      .catch(() => setError('Could not load departments. Check that the API is running.'));
  }, []);

  const submit = async ({ confirmPassword, terms, ...values }, helpers) => {
    setError('');
    try {
      await register({ ...values, phone: values.phone || null });
      enqueueSnackbar('Account created. A welcome email is on its way.', { variant: 'success' });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      applyServerErrors(err, helpers);
      setError(err.message);
    }
  };

  return (
    <AuthLayout wide title="Create your student account" subtitle="Organizer and admin accounts are created by the student affairs office.">
      <Formik
        initialValues={{ name: '', email: '', rollNumber: '', departmentId: '', year: '', phone: '', password: '', confirmPassword: '', terms: false }}
        validationSchema={registerSchema}
        onSubmit={submit}
      >
        {({ isSubmitting, values }) => {
          const s = strength(values.password);
          return (
            <Form noValidate>
              <Stack spacing={2.25}>
                {error && <Alert severity="error">{error}</Alert>}
                <FormikTextField name="name" label="Full name" autoComplete="name" autoFocus />
                <Box sx={{ display: 'grid', gap: 2.25, gridTemplateColumns: { sm: '1fr 1fr' } }}>
                  <FormikTextField name="email" label="College email" type="email" autoComplete="email" />
                  <FormikTextField name="rollNumber" label="Roll number" placeholder="21CS045" inputProps={{ style: { textTransform: 'uppercase' } }} />
                </Box>
                <Box sx={{ display: 'grid', gap: 2.25, gridTemplateColumns: { sm: '2fr 1fr' } }}>
                  <FormikSelect name="departmentId" label="Department" options={departments} />
                  <FormikSelect name="year" label="Year" options={YEARS} />
                </Box>
                <FormikTextField name="phone" label="Mobile number (optional)" placeholder="9876543210" inputProps={{ inputMode: 'numeric', maxLength: 10 }} />
                <Box sx={{ display: 'grid', gap: 2.25, gridTemplateColumns: { sm: '1fr 1fr' } }}>
                  <Box>
                    <FormikPasswordField name="password" label="Password" autoComplete="new-password" />
                    {values.password && (
                      <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1 }}>
                        <LinearProgress variant="determinate" value={s * 25} color={STRENGTH[s][1]} sx={{ flex: 1 }} />
                        <Typography variant="caption" fontWeight={700} sx={{ width: 44 }}>
                          {STRENGTH[s][0]}
                        </Typography>
                      </Stack>
                    )}
                  </Box>
                  <FormikPasswordField name="confirmPassword" label="Confirm password" autoComplete="new-password" />
                </Box>
                <FormikCheckbox name="terms" label="I agree to follow the college code of conduct at events" />
                <Button type="submit" variant="contained" size="large" disabled={isSubmitting} startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : null}>
                  {isSubmitting ? 'Creating account' : 'Create account'}
                </Button>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Already registered?{' '}
                  <Link component={RouterLink} to="/login" fontWeight={700} underline="hover">
                    Sign in
                  </Link>
                </Typography>
              </Stack>
            </Form>
          );
        }}
      </Formik>
    </AuthLayout>
  );
}
