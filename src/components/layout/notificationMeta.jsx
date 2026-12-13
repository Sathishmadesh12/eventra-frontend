import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
import PersonOutline from '@mui/icons-material/PersonOutline';
import ConfirmationNumberOutlined from '@mui/icons-material/ConfirmationNumberOutlined';
import HourglassEmptyOutlined from '@mui/icons-material/HourglassEmptyOutlined';
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined';
import EditCalendarOutlined from '@mui/icons-material/EditCalendarOutlined';
import EventBusyOutlined from '@mui/icons-material/EventBusyOutlined';
import AlarmOutlined from '@mui/icons-material/AlarmOutlined';
import CampaignOutlined from '@mui/icons-material/CampaignOutlined';
import InfoOutlined from '@mui/icons-material/InfoOutlined';

export const NOTIFICATION_META = {
  account: { label: 'Account', color: '#5B6578', Icon: PersonOutline },
  registration: { label: 'Registration', color: '#0F8A5F', Icon: ConfirmationNumberOutlined },
  waitlist: { label: 'Waitlist', color: '#B76E00', Icon: HourglassEmptyOutlined },
  event_published: { label: 'New event', color: '#2547D0', Icon: EventAvailableOutlined },
  event_updated: { label: 'Event update', color: '#6941C6', Icon: EditCalendarOutlined },
  event_cancelled: { label: 'Cancellation', color: '#C4320A', Icon: EventBusyOutlined },
  reminder: { label: 'Reminder', color: '#1F6FB2', Icon: AlarmOutlined },
  announcement: { label: 'Announcement', color: '#B76E00', Icon: CampaignOutlined },
  system: { label: 'System', color: '#5B6578', Icon: InfoOutlined },
};

export function NotificationIcon({ type, size = 36 }) {
  const meta = NOTIFICATION_META[type] || NOTIFICATION_META.system;
  const { Icon } = meta;
  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: 2,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        color: meta.color,
        bgcolor: alpha(meta.color, 0.1),
      }}
    >
      <Icon sx={{ fontSize: size * 0.5 }} />
    </Box>
  );
}
