import { Link as RouterLink } from 'react-router-dom';
import { Box, Stack, Typography, LinearProgress, CardActionArea } from '@mui/material';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import StarRounded from '@mui/icons-material/StarRounded';
import { EventImage, DateBlock, CategoryChip, StatusChip } from './index';
import { fTime, seatsInfo } from '../../utils/format';
import { tokens } from '../../theme/theme';

export default function EventCard({ event }) {
  const seats = seatsInfo(event);
  const showStatus = event.status !== 'published';

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        border: `1px solid ${tokens.line}`,
        borderRadius: 3,
        overflow: 'hidden',
        height: '100%',
        transition: 'border-color .15s ease',
        '&:hover': { borderColor: '#BFC7D5' },
      }}
    >
      <CardActionArea component={RouterLink} to={`/events/${event.id}`} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        <Box sx={{ position: 'relative' }}>
          <EventImage src={event.bannerUrl} category={event.category} alt="" height={168} />
          {event.isFeatured && (
            <Stack
              direction="row"
              alignItems="center"
              spacing={0.5}
              sx={{ position: 'absolute', top: 12, left: 12, bgcolor: tokens.marigold, color: tokens.ink, px: 1, py: 0.25, borderRadius: 1.5, fontSize: 12, fontWeight: 800 }}
            >
              <StarRounded sx={{ fontSize: 15 }} />
              <span>Featured</span>
            </Stack>
          )}
          {showStatus && (
            <Box sx={{ position: 'absolute', top: 12, right: 12 }}>
              <StatusChip status={event.status} />
            </Box>
          )}
        </Box>

        <Stack direction="row" spacing={1.75} sx={{ p: 2, pb: 1.5, flexGrow: 1 }}>
          <Box sx={{ mt: -4.5, position: 'relative' }}>
            <DateBlock date={event.startAt} tone={event.category?.color} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <CategoryChip category={event.category} />
            <Typography variant="h5" sx={{ mt: 0.75, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {event.title}
            </Typography>
            <Stack spacing={0.4} sx={{ mt: 1, color: 'text.secondary' }}>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <ScheduleOutlined sx={{ fontSize: 16 }} />
                <Typography variant="body2">
                  {fTime(event.startAt)} to {fTime(event.endAt)}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <PlaceOutlined sx={{ fontSize: 16 }} />
                <Typography variant="body2" noWrap>
                  {event.venue?.name}
                </Typography>
              </Stack>
            </Stack>
          </Box>
        </Stack>

        <Box sx={{ px: 2, pb: 2 }}>
          <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
            <Typography variant="caption" fontWeight={700} color={seats.full ? 'warning.main' : 'text.secondary'}>
              {event.status === 'published' ? (seats.full ? 'Full, waitlist open' : `${seats.left} seats left`) : `${seats.taken} registered`}
            </Typography>
            <Typography variant="caption">
              {seats.taken}/{event.capacity}
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={seats.pct}
            sx={{ '& .MuiLinearProgress-bar': { bgcolor: seats.full ? 'warning.main' : event.category?.color || 'primary.main' } }}
          />
        </Box>
      </CardActionArea>
    </Box>
  );
}
