import { Box, Stack, Typography, LinearProgress } from '@mui/material';
import { alpha } from '@mui/material/styles';
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import { Logo, CoverArt, DateBlock } from '../common';
import { tokens } from '../../theme/theme';

const TECH = { name: 'Technical', color: '#2547D0' };

/** Static preview of the product, built from real components. Needs no network images. */
function ProductPreview() {
  const now = new Date();
  const hack = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 6);

  return (
    <Stack sx={{ width: '100%', maxWidth: 440, mx: 'auto' }}>
      {/* toast: sits above the card, overlapping only the decorative cover */}
      <Stack
        direction="row"
        spacing={1.25}
        alignItems="flex-start"
        sx={{
          alignSelf: 'flex-end',
          position: 'relative',
          zIndex: 2,
          mb: -2.5,
          mr: -2,
          px: 1.75,
          py: 1.25,
          bgcolor: tokens.inkSoft,
          border: `1px solid ${alpha('#fff', 0.12)}`,
          borderRadius: 2.5,
          boxShadow: '0 16px 32px -16px rgba(0,0,0,0.6)',
        }}
      >
        <CheckCircleRounded sx={{ color: '#3CCB8F', fontSize: 20, mt: 0.1 }} />
        <Box>
          <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: 13 }}>Registration confirmed</Typography>
          <Typography sx={{ color: alpha('#fff', 0.7), fontSize: 12 }}>Ticket sent to your college email</Typography>
        </Box>
      </Stack>

      {/* event card */}
      <Box sx={{ bgcolor: '#fff', borderRadius: 3, overflow: 'hidden', boxShadow: '0 32px 64px -24px rgba(0,0,0,0.6)' }}>
        <Box sx={{ position: 'relative', height: 120 }}>
          <CoverArt category={TECH} />
        </Box>
        <Stack direction="row" spacing={1.5} sx={{ p: 2, pb: 1.25 }}>
          <Box sx={{ mt: -4.5, position: 'relative' }}>
            <DateBlock date={hack} tone={TECH.color} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 800, fontSize: 15, color: tokens.ink, lineHeight: 1.3 }}>HackNova 2026: 24-Hour Hackathon</Typography>
            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: tokens.textMuted, mt: 0.5 }}>
              <PlaceOutlined sx={{ fontSize: 14 }} />
              <Typography sx={{ fontSize: 12.5 }}>Innovation Lab, IT Block</Typography>
            </Stack>
          </Box>
        </Stack>
        <Box sx={{ px: 2, pb: 4 }}>
          <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
            <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: tokens.textMuted }}>45 seats left</Typography>
            <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>15/60</Typography>
          </Stack>
          <LinearProgress variant="determinate" value={25} sx={{ maxWidth: '45%' }} />
        </Box>
      </Box>

      {/* ticket: overlaps only the card's bottom padding */}
      <Box
        sx={{
          alignSelf: 'flex-end',
          width: '52%',
          mt: -3,
          mr: -2,
          position: 'relative',
          zIndex: 2,
          bgcolor: '#fff',
          borderRadius: 2.5,
          overflow: 'hidden',
          boxShadow: '0 24px 48px -20px rgba(0,0,0,0.6)',
        }}
      >
        <Box sx={{ height: 4, bgcolor: TECH.color }} />
        <Box sx={{ px: 1.75, pt: 1.25, pb: 1 }}>
          <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: tokens.textMuted }}>Admission ticket</Typography>
        </Box>
        <Box sx={{ mx: 1.5, borderTop: `2px dashed ${tokens.line}` }} />
        <Box sx={{ px: 1.75, pt: 1, pb: 1.5 }}>
          <Typography sx={{ fontSize: 11, color: tokens.textMuted }}>Ticket code</Typography>
          <Typography sx={{ fontWeight: 800, fontSize: 16, letterSpacing: '0.04em', color: tokens.ink }}>EVT-9EXM-U4RK</Typography>
        </Box>
      </Box>
    </Stack>
  );
}

/** Split screen used by sign in / sign up / password pages. */
export default function AuthLayout({ title, subtitle, children, wide = false }) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr', xl: '5fr 6fr' }, bgcolor: '#fff' }}>
      <Stack sx={{ px: { xs: 3, sm: 6, lg: 10 }, py: { xs: 4, md: 5 }, minHeight: '100vh' }}>
        <Logo />
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', py: 5 }}>
          <Box sx={{ width: '100%', maxWidth: wide ? 520 : 400, mx: { xs: 'auto', md: 0 } }}>
            <Typography variant="h2" component="h1">
              {title}
            </Typography>
            {subtitle && (
              <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
                {subtitle}
              </Typography>
            )}
            {children}
          </Box>
        </Box>
        <Typography variant="caption" color="text.secondary">
          Eventra, Office of Student Affairs
        </Typography>
      </Stack>

      <Box sx={{ display: { xs: 'none', md: 'block' }, p: 2, position: 'sticky', top: 0, height: '100vh' }}>
        <Stack
          justifyContent="space-between"
          sx={{
            height: '100%',
            borderRadius: 4,
            overflow: 'hidden',
            bgcolor: tokens.ink,
            backgroundImage: `radial-gradient(${alpha('#fff', 0.07)} 1px, transparent 1px)`,
            backgroundSize: '22px 22px',
            px: { md: 4, xl: 6 },
            py: { md: 4, xl: 5 },
          }}
        >
          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', minHeight: 0, py: 2 }}>
            <ProductPreview />
          </Box>
          <Box sx={{ color: '#fff' }}>
            <Typography sx={{ fontSize: { md: 26, xl: 32 }, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.18, maxWidth: 480 }}>
              Every hackathon, fest and guest lecture on campus, in one calendar.
            </Typography>
            <Stack direction="row" spacing={4} sx={{ mt: 3, pt: 2.5, borderTop: `1px solid ${alpha('#fff', 0.14)}` }}>
              {[
                ['Register', 'in one click, ticket by email'],
                ['Reminders', '24 hours before it starts'],
                ['Waitlist', 'seat moves to you automatically'],
              ].map(([k, v]) => (
                <Box key={k}>
                  <Typography sx={{ fontWeight: 800, fontSize: 14, color: tokens.marigold }}>{k}</Typography>
                  <Typography sx={{ fontSize: 12.5, color: alpha('#fff', 0.7), maxWidth: 150 }}>{v}</Typography>
                </Box>
              ))}
            </Stack>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}