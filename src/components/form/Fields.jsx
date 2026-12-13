import { useState } from 'react';
import { useField } from 'formik';
import {
  TextField, MenuItem, IconButton, InputAdornment, FormControlLabel, Checkbox, Switch, FormHelperText, Box, Typography,
} from '@mui/material';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined';

/** Text input bound to Formik. Shows the error after the field is touched or after submit. */
export function FormikTextField({ name, helperText, ...props }) {
  const [field, meta] = useField(name);
  const showError = Boolean(meta.touched && meta.error);
  return (
    <TextField
      {...field}
      value={field.value ?? ''}
      id={name}
      fullWidth
      error={showError}
      helperText={showError ? meta.error : helperText}
      {...props}
    />
  );
}

export function FormikPasswordField(props) {
  const [visible, setVisible] = useState(false);
  return (
    <FormikTextField
      type={visible ? 'text' : 'password'}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label={visible ? 'Hide password' : 'Show password'}
                onClick={() => setVisible((v) => !v)}
                edge="end"
                size="small"
              >
                {visible ? <VisibilityOffOutlined fontSize="small" /> : <VisibilityOutlined fontSize="small" />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
      {...props}
    />
  );
}

export function FormikSelect({ name, options, emptyLabel, ...props }) {
  return (
    <FormikTextField name={name} select {...props}>
      {emptyLabel !== undefined && (
        <MenuItem value="">
          <em style={{ fontStyle: 'normal', color: '#8A93A5' }}>{emptyLabel}</em>
        </MenuItem>
      )}
      {options.map((o) => (
        <MenuItem key={o.value} value={o.value}>
          {o.label}
        </MenuItem>
      ))}
    </FormikTextField>
  );
}

export function FormikCheckbox({ name, label }) {
  const [field, meta] = useField({ name, type: 'checkbox' });
  return (
    <Box>
      <FormControlLabel control={<Checkbox {...field} checked={Boolean(field.value)} size="small" />} label={label} />
      {meta.touched && meta.error && <FormHelperText error>{meta.error}</FormHelperText>}
    </Box>
  );
}

export function FormikSwitch({ name, label, description }) {
  const [field] = useField({ name, type: 'checkbox' });
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
      <Box>
        <Typography variant="subtitle1">{label}</Typography>
        {description && (
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        )}
      </Box>
      <Switch {...field} checked={Boolean(field.value)} inputProps={{ 'aria-label': label }} />
    </Box>
  );
}

/** Push server-side 422 errors ({ field: message }) into Formik. */
export const applyServerErrors = (err, helpers) => {
  if (err.fieldErrors) {
    helpers.setErrors(err.fieldErrors);
    helpers.setTouched(Object.fromEntries(Object.keys(err.fieldErrors).map((k) => [k, true])), false);
  }
};
