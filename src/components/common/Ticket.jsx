import { Box, Stack, Typography, IconButton, Tooltip } from '@mui/material';
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded';
import { useSnackbar } from 'notistack';
import { StatusChip } from './index';
import { fDateTime } from '../../utils/format';
import { tokens } from '../../theme/theme';

/**
 * Perforated admission ticket. The notches are drawn with radial gradients so the
 * page background shows through, like a real tear-off stub.
 */
export default function Ticket({ registration, event, compact = false }) {
  const { enqueueSnackbar } = useSnackbar();
  const color = event?.category?.color || tokens.cobalt;
  const waitlisted = registration.status === 'waitlisted';

  const copy = () => {
    navigator.clipboard?.writeText(registration.ticketCode);
    enqueueSnackbar('Ticket code copied', { variant: 'info' });
  };

  const notch = (bg) => ({
    background: `radial-gradient(circle at 0 50%, ${bg} 9px, transparent 9.5px) left / 51% 100% no-repeat,
                 radial-gradient(circle at 100% 50%, ${bg} 9px, transparent 9.5px) right / 51% 100% no-repeat`,
  });

  return (
    <Box sx={{ borderRadius: 3, overflow: 'hidden', border: `1px solid ${tokens.line}`, bgcolor: '#fff', position: 'relative' }}>
      <Box sx={{ height: 4, bgcolor: waitlisted ? 'warning.main' : color }} />
      <Box sx={{ px: 2, pt: 1.75, pb: 1.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="subtitle2">{waitlisted ? 'Waitlist pass' : 'Admission ticket'}</Typography>
          <StatusChip status={registration.status} />
        </Stack>
        {!compact && (
          <Typography variant="h5" sx={{ mt: 1 }}>
            {event.title}
          </Typography>
        )}
      </Box>
      <Box sx={{ position: 'relative', height: 18, ...notch(tokens.mist) }}>
        <Box sx={{ position: 'absolute', left: 14, right: 14, top: '50%', borderTop: `2px dashed ${tokens.line}` }} />
      </Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, pt: 1, pb: 1.75 }}>
        <Box>
          <Typography variant="caption">Ticket code</Typography>
          <Typography sx={{ fontWeight: 800, fontSize: compact ? 18 : 20, letterSpacing: '0.04em', color: waitlisted ? 'text.secondary' : tokens.ink }}>
            {registration.ticketCode}
          </Typography>
          {registration.checkedInAt && (
            <Typography variant="caption" sx={{ display: 'block' }}>
              Checked in {fDateTime(registration.checkedInAt)}
            </Typography>
          )}
        </Box>
        <Tooltip title="Copy code">
          <IconButton onClick={copy} aria-label="Copy ticket code" size="small" sx={{ border: `1px solid ${tokens.line}` }}>
            <ContentCopyRounded fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
}
