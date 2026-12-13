import { useCallback, useEffect, useState } from 'react';
import { Formik, Form } from 'formik';
import {
  Box, Stack, Typography, Button, Tabs, Tab, Table, TableHead, TableRow, TableCell, TableBody, TableContainer,
  IconButton, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, Alert, Chip, Skeleton,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import AddRounded from '@mui/icons-material/AddRounded';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import { masterApi } from '../../api/services';
import { PageHeader, ConfirmDialog, EventImage, StatusChip, EmptyState } from '../../components/common';
import { FormikTextField, FormikSwitch, applyServerErrors } from '../../components/form/Fields';
import { categorySchema, venueSchema, departmentSchema } from '../../validation/schemas';
import { tokens } from '../../theme/theme';

const CONFIG = {
  categories: {
    label: 'Category',
    schema: categorySchema,
    empty: { name: '', color: '#2547D0', description: '' },
    toForm: (x) => ({ name: x.name, color: x.color, description: x.description || '' }),
    toBody: (v) => v,
    columns: ['Name', 'Description', 'Events'],
    row: (x) => [
      <Stack direction="row" spacing={1.25} alignItems="center" key="n">
        <Box sx={{ width: 14, height: 14, borderRadius: 1, bgcolor: x.color }} />
        <Typography variant="body2" fontWeight={700}>{x.name}</Typography>
      </Stack>,
      <Typography variant="body2" color="text.secondary" key="d">{x.description || '-'}</Typography>,
      x.eventCount,
    ],
    fields: ({ values }) => (
      <>
        <FormikTextField name="name" label="Name" />
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
          <FormikTextField name="color" label="Colour (hex)" />
          <Box sx={{ width: 46, height: 46, borderRadius: 2, flexShrink: 0, bgcolor: /^#[0-9A-Fa-f]{6}$/.test(values.color) ? values.color : '#eee', border: `1px solid ${tokens.line}` }} />
        </Stack>
        <FormikTextField name="description" label="Description" multiline minRows={2} />
      </>
    ),
  },
  venues: {
    label: 'Venue',
    schema: venueSchema,
    empty: { name: '', building: '', capacity: '', imageUrl: '', facilitiesText: '', isActive: true },
    toForm: (x) => ({ name: x.name, building: x.building || '', capacity: x.capacity, imageUrl: x.imageUrl || '', facilitiesText: (x.facilities || []).join(', '), isActive: x.isActive }),
    toBody: ({ facilitiesText, ...v }) => ({
      ...v,
      capacity: Number(v.capacity),
      facilities: facilitiesText.split(',').map((s) => s.trim()).filter(Boolean),
    }),
    columns: ['Venue', 'Capacity', 'Facilities', 'Events', 'Status'],
    row: (x) => [
      <Stack direction="row" spacing={1.5} alignItems="center" key="n">
        <EventImage src={x.imageUrl} height={40} radius={1.5} sx={{ width: 60, flexShrink: 0 }} />
        <Box>
          <Typography variant="body2" fontWeight={700}>{x.name}</Typography>
          <Typography variant="caption">{x.building}</Typography>
        </Box>
      </Stack>,
      x.capacity,
      <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap key="f">
        {(x.facilities || []).map((f) => <Chip key={f} label={f} size="small" variant="outlined" sx={{ borderColor: tokens.line }} />)}
      </Stack>,
      x.eventCount,
      <StatusChip key="s" status={x.isActive ? 'active' : 'inactive'} />,
    ],
    fields: () => (
      <>
        <FormikTextField name="name" label="Name" />
        <Box sx={{ display: 'grid', gap: 2.25, gridTemplateColumns: '2fr 1fr' }}>
          <FormikTextField name="building" label="Building" />
          <FormikTextField name="capacity" label="Capacity" type="number" />
        </Box>
        <FormikTextField name="imageUrl" label="Image URL" />
        <FormikTextField name="facilitiesText" label="Facilities" helperText="Separate with commas, e.g. Projector, AC, Stage" />
        <FormikSwitch name="isActive" label="Available for booking" />
      </>
    ),
  },
  departments: {
    label: 'Department',
    schema: departmentSchema,
    empty: { name: '', code: '', hodName: '' },
    toForm: (x) => ({ name: x.name, code: x.code, hodName: x.hodName || '' }),
    toBody: (v) => ({ ...v, code: v.code.toUpperCase() }),
    columns: ['Code', 'Name', 'Head of department'],
    row: (x) => [<Typography key="c" variant="body2" fontWeight={800}>{x.code}</Typography>, x.name, x.hodName || '-'],
    fields: () => (
      <>
        <FormikTextField name="name" label="Department name" />
        <Box sx={{ display: 'grid', gap: 2.25, gridTemplateColumns: '1fr 2fr' }}>
          <FormikTextField name="code" label="Code" inputProps={{ style: { textTransform: 'uppercase' } }} />
          <FormikTextField name="hodName" label="Head of department" />
        </Box>
      </>
    ),
  },
};

function Resource({ resource }) {
  const cfg = CONFIG[resource];
  const api = masterApi(resource);
  const { enqueueSnackbar } = useSnackbar();
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null); // {} for new, item for edit
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    masterApi(resource).list().then((r) => setItems(r.data)).catch((e) => setError(e.message));
  }, [resource]);
  useEffect(() => {
    setItems(null);
    load();
  }, [load]);

  const Fields = cfg.fields;

  return (
    <>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 2.5, py: 1.75 }}>
        <Typography variant="body2" color="text.secondary">
          {items ? `${items.length} ${cfg.label.toLowerCase()}${items.length === 1 ? '' : 's'}` : ' '}
        </Typography>
        <Button size="small" variant="contained" startIcon={<AddRounded />} onClick={() => setEditing({})}>
          Add {cfg.label.toLowerCase()}
        </Button>
      </Stack>
      {error && <Alert severity="error" sx={{ mx: 2.5, mb: 2 }}>{error}</Alert>}
      <TableContainer sx={{ borderTop: `1px solid ${tokens.line}` }}>
        <Table>
          <TableHead>
            <TableRow>
              {cfg.columns.map((c) => <TableCell key={c}>{c}</TableCell>)}
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {!items && Array.from({ length: 4 }).map((_, i) => (
              <TableRow key={i}>{cfg.columns.concat('').map((c) => <TableCell key={c}><Skeleton /></TableCell>)}</TableRow>
            ))}
            {items?.map((x) => (
              <TableRow key={x.id} hover>
                {cfg.row(x).map((cell, i) => <TableCell key={i}>{cell}</TableCell>)}
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <Tooltip title="Edit">
                    <IconButton size="small" onClick={() => setEditing(x)} aria-label={`Edit ${x.name}`}><EditOutlined fontSize="small" /></IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton size="small" onClick={() => setDeleting(x)} aria-label={`Delete ${x.name}`}><DeleteOutline fontSize="small" /></IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {items && items.length === 0 && <EmptyState compact title={`No ${cfg.label.toLowerCase()}s yet`} />}

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} maxWidth="sm" fullWidth>
        {editing && (
          <Formik
            initialValues={editing.id ? cfg.toForm(editing) : cfg.empty}
            validationSchema={cfg.schema}
            onSubmit={async (values, helpers) => {
              try {
                const body = cfg.toBody(values);
                const res = editing.id ? await api.update(editing.id, body) : await api.create(body);
                enqueueSnackbar(res.message, { variant: 'success' });
                setEditing(null);
                load();
              } catch (e) {
                applyServerErrors(e, helpers);
                enqueueSnackbar(e.message, { variant: 'error' });
              }
            }}
          >
            {(formik) => (
              <Form noValidate>
                <DialogTitle>{editing.id ? `Edit ${cfg.label.toLowerCase()}` : `Add ${cfg.label.toLowerCase()}`}</DialogTitle>
                <DialogContent>
                  <Stack spacing={2.25} sx={{ pt: 1.5 }}>
                    <Fields {...formik} />
                  </Stack>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                  <Button variant="outlined" onClick={() => setEditing(null)}>Cancel</Button>
                  <Button type="submit" variant="contained" disabled={formik.isSubmitting}>Save</Button>
                </DialogActions>
              </Form>
            )}
          </Formik>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title={`Delete ${deleting?.name}?`}
        body={`${cfg.label}s that are linked to events cannot be deleted.`}
        confirmLabel="Delete"
        tone="error"
        onConfirm={async () => {
          try {
            const res = await api.remove(deleting.id);
            enqueueSnackbar(res.message, { variant: 'success' });
            load();
          } catch (e) {
            enqueueSnackbar(e.message, { variant: 'error' });
          }
        }}
      />
    </>
  );
}

export default function MasterData() {
  const [tab, setTab] = useState('categories');
  return (
    <>
      <PageHeader title="Master data" description="Categories, venues and departments used across event forms and filters." />
      <Box sx={{ bgcolor: '#fff', border: `1px solid ${tokens.line}`, borderRadius: 3, overflow: 'hidden' }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 2.5, borderBottom: `1px solid ${tokens.line}` }}>
          <Tab value="categories" label="Categories" />
          <Tab value="venues" label="Venues" />
          <Tab value="departments" label="Departments" />
        </Tabs>
        <Resource key={tab} resource={tab} />
      </Box>
    </>
  );
}
