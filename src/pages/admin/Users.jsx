import { useCallback, useEffect, useState } from 'react';
import { Formik, Form } from 'formik';
import {
  Box, Stack, Typography, Button, Table, TableHead, TableRow, TableCell, TableBody, TableContainer, TextField, MenuItem,
  InputAdornment, Pagination, Alert, Skeleton, Dialog, DialogTitle, DialogContent, DialogActions, Switch, Tooltip,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import SearchRounded from '@mui/icons-material/SearchRounded';
import PersonAddAlt1Outlined from '@mui/icons-material/PersonAddAlt1Outlined';
import { adminApi, lookupApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, UserAvatar, EmptyState } from '../../components/common';
import { FormikTextField, FormikPasswordField, FormikSelect, applyServerErrors } from '../../components/form/Fields';
import { createUserSchema } from '../../validation/schemas';
import { fDate, fRelative } from '../../utils/format';
import { tokens } from '../../theme/theme';

const ROLES = [
  { value: 'student', label: 'Student' },
  { value: 'organizer', label: 'Organizer' },
  { value: 'admin', label: 'Admin' },
];

function CreateUserDialog({ open, onClose, onCreated, departments }) {
  const { enqueueSnackbar } = useSnackbar();
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <Formik
        initialValues={{ name: '', email: '', role: 'organizer', departmentId: '', phone: '', password: '' }}
        validationSchema={createUserSchema}
        onSubmit={async (values, helpers) => {
          try {
            const res = await adminApi.createUser({ ...values, departmentId: values.departmentId || null, phone: values.phone || null });
            enqueueSnackbar(res.message, { variant: 'success' });
            onCreated();
            onClose();
          } catch (e) {
            applyServerErrors(e, helpers);
            enqueueSnackbar(e.message, { variant: 'error' });
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form noValidate>
            <DialogTitle>Add a user</DialogTitle>
            <DialogContent>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                The user receives a welcome email. Ask them to change the temporary password after signing in.
              </Typography>
              <Box sx={{ display: 'grid', gap: 2.25, gridTemplateColumns: { sm: '1fr 1fr' } }}>
                <FormikTextField name="name" label="Full name" sx={{ gridColumn: { sm: '1 / -1' } }} />
                <FormikTextField name="email" label="Email" type="email" />
                <FormikTextField name="phone" label="Mobile (optional)" />
                <FormikSelect name="role" label="Role" options={ROLES} />
                <FormikSelect name="departmentId" label="Department" emptyLabel="None" options={departments} />
                <FormikPasswordField name="password" label="Temporary password" sx={{ gridColumn: { sm: '1 / -1' } }} />
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button variant="outlined" onClick={onClose}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={isSubmitting}>Add user</Button>
            </DialogActions>
          </Form>
        )}
      </Formik>
    </Dialog>
  );
}

export default function Users() {
  const { user: me } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const [filters, setFilters] = useState({ search: '', role: '', status: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [departments, setDepartments] = useState([]);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    lookupApi.publicDepartments().then((r) => setDepartments(r.data.map((d) => ({ value: d.id, label: `${d.name} (${d.code})` }))));
  }, []);

  const load = useCallback(() => {
    adminApi
      .users({ ...filters, page, limit: 10 })
      .then((r) => setData(r.data))
      .catch((e) => setError(e.message));
  }, [filters, page]);

  useEffect(() => {
    const t = setTimeout(load, filters.search ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, filters.search]);

  const setFilter = (k, v) => {
    setFilters((f) => ({ ...f, [k]: v }));
    setPage(1);
  };

  const update = async (u, body) => {
    try {
      const res = await adminApi.updateUser(u.id, body);
      setData((d) => ({ ...d, items: d.items.map((x) => (x.id === u.id ? res.data : x)) }));
      enqueueSnackbar(res.message, { variant: 'success' });
    } catch (e) {
      enqueueSnackbar(e.message, { variant: 'error' });
    }
  };

  return (
    <>
      <PageHeader
        title="Users"
        description="Students sign up themselves. Add organizers and admins here, change roles or disable accounts."
        actions={
          <Button variant="contained" startIcon={<PersonAddAlt1Outlined />} onClick={() => setCreateOpen(true)}>
            Add user
          </Button>
        }
      />
      <Box sx={{ bgcolor: '#fff', border: `1px solid ${tokens.line}`, borderRadius: 3, overflow: 'hidden' }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ p: 2, borderBottom: `1px solid ${tokens.line}` }}>
          <TextField
            size="small"
            placeholder="Name, email or roll number"
            value={filters.search}
            onChange={(e) => setFilter('search', e.target.value)}
            sx={{ flex: 1, maxWidth: { md: 360 } }}
            slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment> } }}
          />
          <TextField select size="small" value={filters.role} onChange={(e) => setFilter('role', e.target.value)} sx={{ width: 170 }} SelectProps={{ displayEmpty: true }}>
            <MenuItem value="">All roles</MenuItem>
            {ROLES.map((r) => <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>)}
          </TextField>
          <TextField select size="small" value={filters.status} onChange={(e) => setFilter('status', e.target.value)} sx={{ width: 170 }} SelectProps={{ displayEmpty: true }}>
            <MenuItem value="">Any status</MenuItem>
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="inactive">Disabled</MenuItem>
          </TextField>
        </Stack>
        {error && <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Last sign in</TableCell>
                <TableCell>Joined</TableCell>
                <TableCell align="right">Active</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!data &&
                Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}>{Array.from({ length: 6 }).map((__, j) => <TableCell key={j}><Skeleton /></TableCell>)}</TableRow>
                ))}
              {data?.items.map((u) => {
                const self = u.id === me.id;
                return (
                  <TableRow key={u.id} hover sx={{ opacity: u.isActive ? 1 : 0.6 }}>
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <UserAvatar user={u} size={34} />
                        <Box>
                          <Typography variant="body2" fontWeight={700}>
                            {u.name}{self ? ' (you)' : ''}
                          </Typography>
                          <Typography variant="caption">
                            {u.email}
                            {u.rollNumber ? `, ${u.rollNumber}` : ''}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>{u.department?.code || '-'}</TableCell>
                    <TableCell>
                      <TextField
                        select
                        size="small"
                        value={u.role}
                        disabled={self}
                        onChange={(e) => update(u, { role: e.target.value })}
                        sx={{ width: 140 }}
                        aria-label={`Role for ${u.name}`}
                      >
                        {ROLES.map((r) => <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>)}
                      </TextField>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{u.lastLoginAt ? fRelative(u.lastLoginAt) : 'Never'}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDate(u.createdAt)}</TableCell>
                    <TableCell align="right">
                      <Tooltip title={self ? 'You cannot disable your own account' : u.isActive ? 'Disable account' : 'Enable account'}>
                        <span>
                          <Switch checked={u.isActive} disabled={self} onChange={(e) => update(u, { isActive: e.target.checked })} inputProps={{ 'aria-label': `Active status for ${u.name}` }} />
                        </span>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        {data && data.items.length === 0 && <EmptyState compact title="No users match these filters" />}
        {data && data.meta.totalPages > 1 && (
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ p: 2, borderTop: `1px solid ${tokens.line}` }}>
            <Typography variant="body2" color="text.secondary">{data.meta.total} users</Typography>
            <Pagination count={data.meta.totalPages} page={page} onChange={(_, p) => setPage(p)} shape="rounded" color="primary" />
          </Stack>
        )}
      </Box>
      <CreateUserDialog open={createOpen} onClose={() => setCreateOpen(false)} onCreated={load} departments={departments} />
    </>
  );
}
