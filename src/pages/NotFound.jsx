import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Stack, Typography } from '@mui/material';
import { Logo } from '../components/common';

export default function NotFound() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', px: 3 }}>
      <Stack spacing={2} alignItems="center" textAlign="center">
        <Logo />
        <Typography sx={{ fontSize: 88, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1, mt: 3 }}>404</Typography>
        <Typography variant="h3">This page is not on the calendar</Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 420 }}>
          The link may be old or the event may have been removed.
        </Typography>
        <Button component={RouterLink} to="/dashboard" variant="contained" sx={{ mt: 1 }}>
          Go to dashboard
        </Button>
      </Stack>
    </Box>
  );
}
