import { useEffect, useState } from 'react';
import {
  Box, Typography, Stack, Chip, Avatar, Dialog, DialogTitle, DialogContent, DialogActions, Button, CircularProgress, Skeleton,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import CodeRounded from '@mui/icons-material/CodeRounded';
import HandymanOutlined from '@mui/icons-material/HandymanOutlined';
import MusicNoteRounded from '@mui/icons-material/MusicNoteRounded';
import SportsSoccerRounded from '@mui/icons-material/SportsSoccerRounded';
import RecordVoiceOverOutlined from '@mui/icons-material/RecordVoiceOverOutlined';
import WorkOutlineRounded from '@mui/icons-material/WorkOutlineRounded';
import EventOutlined from '@mui/icons-material/EventOutlined';
import dayjs from 'dayjs';
import { assetUrl } from '../../api/client';
import { initials, avatarColor } from '../../utils/format';
import { tokens } from '../../theme/theme';

export function Logo({ light = false, size = 30 }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.25}>
      <Box
        component="svg"
        viewBox="0 0 64 64"
        sx={{ width: size, height: size, flexShrink: 0 }}
        aria-hidden
      >
        <rect width="64" height="64" rx="14" fill={light ? '#fff' : tokens.ink} />
        <rect x="14" y="16" width="36" height="34" rx="5" fill="none" stroke={light ? tokens.ink : '#fff'} strokeWidth="4" />
        <path d="M14 27h36" stroke={light ? tokens.ink : '#fff'} strokeWidth="4" />
        <path d="M24 11v10M40 11v10" stroke={tokens.marigold} strokeWidth="4" strokeLinecap="round" />
        <rect x="22" y="34" width="9" height="8" rx="2" fill={tokens.marigold} />
      </Box>
      <Typography sx={{ fontWeight: 800, fontSize: size * 0.62, letterSpacing: '-0.03em', color: light ? '#fff' : tokens.ink }}>
        Eventra
      </Typography>
    </Stack>
  );
}

export function PageHeader({ title, description, actions, children }) {
  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', md: 'flex-end' }}
      spacing={2}
      sx={{ mb: 3 }}
    >
      <Box sx={{ maxWidth: 720 }}>
        {children}
        <Typography variant="h2" component="h1">
          {title}
        </Typography>
        {description && (
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>
            {description}
          </Typography>
        )}
      </Box>
      {actions && (
        <Stack direction="row" spacing={1.25} sx={{ flexShrink: 0 }}>
          {actions}
        </Stack>
      )}
    </Stack>
  );
}

export function StatCard({ label, value, hint, icon, tone = tokens.cobalt }) {
  return (
    <Box sx={{ p: 2.5, bgcolor: 'background.paper', border: `1px solid ${tokens.line}`, borderRadius: 3, position: 'relative' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Typography variant="body2" color="text.secondary" fontWeight={600}>
          {label}
        </Typography>
        {icon && (
          <Box sx={{ color: tone, display: 'grid', placeItems: 'center', width: 34, height: 34, borderRadius: 2, bgcolor: alpha(tone, 0.09) }}>
            {icon}
          </Box>
        )}
      </Stack>
      <Typography sx={{ fontSize: '1.875rem', fontWeight: 800, letterSpacing: '-0.03em', mt: 0.5, lineHeight: 1.2 }}>
        {value ?? '-'}
      </Typography>
      {hint && (
        <Typography variant="caption" sx={{ display: 'block', mt: 0.5 }}>
          {hint}
        </Typography>
      )}
    </Box>
  );
}

/** Line-art illustration used for empty states. */
function EmptyIllustration() {
  return (
    <svg width="132" height="96" viewBox="0 0 132 96" fill="none" aria-hidden>
      <rect x="22" y="14" width="88" height="70" rx="10" fill="#fff" stroke="#D5DAE3" strokeWidth="2" />
      <path d="M22 34h88" stroke="#D5DAE3" strokeWidth="2" />
      <path d="M44 6v16M88 6v16" stroke={tokens.marigold} strokeWidth="3" strokeLinecap="round" />
      <rect x="36" y="46" width="14" height="10" rx="3" fill="#E9EEFC" />
      <rect x="59" y="46" width="14" height="10" rx="3" fill="#E9EEFC" />
      <rect x="82" y="46" width="14" height="10" rx="3" fill={tokens.cobalt} opacity="0.85" />
      <rect x="36" y="63" width="14" height="10" rx="3" fill="#E9EEFC" />
      <rect x="59" y="63" width="14" height="10" rx="3" fill="#E9EEFC" />
    </svg>
  );
}

export function EmptyState({ title, description, action, compact = false }) {
  return (
    <Stack alignItems="center" textAlign="center" spacing={1.25} sx={{ py: compact ? 4 : 8, px: 2 }}>
      {!compact && <EmptyIllustration />}
      <Typography variant="h5" sx={{ mt: 1 }}>
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 380 }}>
          {description}
        </Typography>
      )}
      {action && <Box sx={{ pt: 1 }}>{action}</Box>}
    </Stack>
  );
}

export function ConfirmDialog({ open, title, body, confirmLabel = 'Confirm', tone = 'primary', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const handle = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary">{body}</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button variant="outlined" onClick={onClose} disabled={busy}>
          Keep it
        </Button>
        <Button variant="contained" color={tone} onClick={handle} disabled={busy} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : null}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

const STATUS = {
  draft: ['Draft', '#5B6578', '#EEF0F4'],
  published: ['Open', '#0F8A5F', '#E5F5EE'],
  cancelled: ['Cancelled', '#C4320A', '#FDEDE8'],
  completed: ['Completed', '#1F6FB2', '#E7F1FA'],
  confirmed: ['Confirmed', '#0F8A5F', '#E5F5EE'],
  waitlisted: ['Waitlisted', '#B76E00', '#FDF3E1'],
  attended: ['Attended', '#1F6FB2', '#E7F1FA'],
  pending: ['Queued', '#B76E00', '#FDF3E1'],
  processing: ['Sending', '#1F6FB2', '#E7F1FA'],
  sent: ['Delivered', '#0F8A5F', '#E5F5EE'],
  failed: ['Failed', '#C4320A', '#FDEDE8'],
  not_required: ['In-app only', '#5B6578', '#EEF0F4'],
  active: ['Active', '#0F8A5F', '#E5F5EE'],
  inactive: ['Disabled', '#C4320A', '#FDEDE8'],
  admin: ['Admin', '#172033', '#E6E8EE'],
  organizer: ['Organizer', '#6941C6', '#F1ECFB'],
  student: ['Student', '#2547D0', '#E9EEFC'],
  normal: ['Normal', '#5B6578', '#EEF0F4'],
  important: ['Important', '#B76E00', '#FDF3E1'],
  urgent: ['Urgent', '#C4320A', '#FDEDE8'],
};

export function StatusChip({ status, label, ...rest }) {
  const [text, color, bg] = STATUS[status] || [status, '#5B6578', '#EEF0F4'];
  return <Chip size="small" label={label || text} sx={{ color, bgcolor: bg, '& .MuiChip-label': { px: 1 } }} {...rest} />;
}

export function CategoryChip({ category, size = 'small' }) {
  if (!category) return null;
  return (
    <Chip
      size={size}
      label={category.name}
      sx={{ color: category.color, bgcolor: alpha(category.color, 0.1), '& .MuiChip-label': { px: 1 } }}
    />
  );
}

export function UserAvatar({ user, size = 36 }) {
  if (!user) return null;
  return (
    <Avatar
      src={assetUrl(user.avatarUrl) || undefined}
      alt={user.name}
      sx={{ width: size, height: size, bgcolor: avatarColor(user.name), fontSize: size * 0.38 }}
    >
      {initials(user.name)}
    </Avatar>
  );
}

const CATEGORY_ICONS = {
  technical: CodeRounded,
  workshop: HandymanOutlined,
  cultural: MusicNoteRounded,
  sports: SportsSoccerRounded,
  seminar: RecordVoiceOverOutlined,
  placement: WorkOutlineRounded,
};

/** Drawn cover used while a banner loads, or when there is no banner / it fails. */
export function CoverArt({ category, compact = false }) {
  const color = category?.color || tokens.cobalt;
  const Icon = CATEGORY_ICONS[String(category?.name || '').toLowerCase()] || EventOutlined;
  const tile = compact ? 26 : 56;
  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, overflow: 'hidden', bgcolor: alpha(color, 0.1) }}>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `repeating-linear-gradient(135deg, ${alpha(color, 0.07)} 0 2px, transparent 2px 14px)`,
        }}
      />
      {!compact && (
        <>
          <Box sx={{ position: 'absolute', right: '-10%', bottom: '-45%', width: '55%', aspectRatio: '1', borderRadius: '50%', border: `2px solid ${alpha(color, 0.18)}` }} />
          <Box sx={{ position: 'absolute', right: '6%', bottom: '-18%', width: '28%', aspectRatio: '1', borderRadius: '50%', bgcolor: alpha(color, 0.12) }} />
        </>
      )}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: tile,
          height: tile,
          borderRadius: compact ? 1.5 : 3,
          bgcolor: '#fff',
          color,
          display: 'grid',
          placeItems: 'center',
          boxShadow: `0 8px 24px -10px ${alpha(color, 0.55)}`,
        }}
      >
        <Icon sx={{ fontSize: compact ? 15 : 28 }} />
      </Box>
    </Box>
  );
}

/**
 * Event banner. Shows the drawn cover immediately and fades the photo in once it
 * has actually loaded, so slow or blocked image hosts never leave an empty box.
 */
export function EventImage({ src, category, alt = '', height = 180, radius = 0, sx }) {
  const url = assetUrl(src);
  const [status, setStatus] = useState(url ? 'loading' : 'error');

  useEffect(() => {
    setStatus(url ? 'loading' : 'error');
  }, [url]);

  const compact = typeof height === 'number' && height < 80;

  return (
    <Box sx={{ position: 'relative', height, borderRadius: radius, overflow: 'hidden', ...sx }}>
      {status !== 'loaded' && <CoverArt category={category} compact={compact} />}
      {url && status !== 'error' && (
        <Box
          component="img"
          src={url}
          alt={alt}
          loading="lazy"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            opacity: status === 'loaded' ? 1 : 0,
            transition: 'opacity .3s ease',
          }}
        />
      )}
    </Box>
  );
}

/** Tear-off calendar leaf - the visual signature for dates across the app. */
export function DateBlock({ date, size = 'md', tone = tokens.cobalt }) {
  const d = dayjs(date);
  const big = size === 'lg';
  return (
    <Box
      sx={{
        width: big ? 68 : 54,
        flexShrink: 0,
        alignSelf: 'flex-start',
        borderRadius: 2,
        overflow: 'hidden',
        bgcolor: '#fff',
        border: `1px solid ${tokens.line}`,
        textAlign: 'center',
        boxShadow: '0 1px 0 rgba(23,32,51,0.04)',
      }}
    >
      <Box sx={{ bgcolor: tone, color: '#fff', fontSize: big ? 12 : 11, fontWeight: 800, py: 0.25 }}>{d.format('MMM')}</Box>
      <Box sx={{ fontSize: big ? 26 : 21, fontWeight: 800, lineHeight: 1.15, pt: 0.5, letterSpacing: '-0.03em', color: tokens.ink }}>
        {d.format('D')}
      </Box>
      <Box sx={{ fontSize: big ? 11.5 : 10.5, fontWeight: 600, color: tokens.textMuted, pb: 0.6 }}>{d.format('ddd')}</Box>
    </Box>
  );
}

export function PageLoader() {
  return (
    <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
      <CircularProgress size={28} />
    </Box>
  );
}

export function CardGridSkeleton({ count = 6 }) {
  return (
    <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(3, 1fr)' } }}>
      {Array.from({ length: count }).map((_, i) => (
        <Box key={i} sx={{ border: `1px solid ${tokens.line}`, borderRadius: 3, overflow: 'hidden', bgcolor: '#fff' }}>
          <Skeleton variant="rectangular" height={170} />
          <Box sx={{ p: 2 }}>
            <Skeleton width="40%" />
            <Skeleton width="90%" height={28} />
            <Skeleton width="70%" />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

export function SectionCard({ title, action, children, sx, contentSx }) {
  return (
    <Box sx={{ bgcolor: 'background.paper', border: `1px solid ${tokens.line}`, borderRadius: 3, ...sx }}>
      {(title || action) && (
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2.5, pt: 2, pb: 1.5 }}>
          <Typography variant="h5">{title}</Typography>
          {action}
        </Stack>
      )}
      <Box sx={{ px: 2.5, pb: 2.5, ...contentSx }}>{children}</Box>
    </Box>
  );
}