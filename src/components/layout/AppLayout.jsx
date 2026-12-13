import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, Stack, Typography, IconButton, Menu, MenuItem, ListItemIcon, Divider, InputBase, useMediaQuery, Badge,
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import MenuRounded from '@mui/icons-material/MenuRounded';
import SpaceDashboardOutlined from '@mui/icons-material/SpaceDashboardOutlined';
import EventOutlined from '@mui/icons-material/EventOutlined';
import ConfirmationNumberOutlined from '@mui/icons-material/ConfirmationNumberOutlined';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import EditCalendarOutlined from '@mui/icons-material/EditCalendarOutlined';
import CampaignOutlined from '@mui/icons-material/CampaignOutlined';
import MarkEmailReadOutlined from '@mui/icons-material/MarkEmailReadOutlined';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import TuneOutlined from '@mui/icons-material/TuneOutlined';
import SearchRounded from '@mui/icons-material/SearchRounded';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import PersonOutline from '@mui/icons-material/PersonOutline';
import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { Logo, UserAvatar, StatusChip } from '../common';
import NotificationBell from './NotificationBell';
import { tokens } from '../../theme/theme';

const DRAWER = 256;

const NAV = [
  {
    heading: 'General',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: SpaceDashboardOutlined },
      { to: '/events', label: 'Browse events', icon: EventOutlined },
      { to: '/my-registrations', label: 'My tickets', icon: ConfirmationNumberOutlined, roles: ['student'] },
      { to: '/notifications', label: 'Notifications', icon: NotificationsNoneOutlined, badge: true },
    ],
  },
  {
    heading: 'Organise',
    roles: ['admin', 'organizer'],
    items: [
      { to: '/manage/events', label: 'Manage events', icon: EditCalendarOutlined },
      { to: '/announcements', label: 'Announcements', icon: CampaignOutlined },
    ],
  },
  {
    heading: 'Administration',
    roles: ['admin'],
    items: [
      { to: '/admin/email-logs', label: 'Email delivery', icon: MarkEmailReadOutlined },
      { to: '/admin/users', label: 'Users', icon: GroupOutlined },
      { to: '/admin/master-data', label: 'Master data', icon: TuneOutlined },
    ],
  },
];

function SidebarContent({ onNavigate }) {
  const { user } = useAuth();
  const { unread } = useNotifications();

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: tokens.ink, color: '#C8CFDC' }}>
      <Box sx={{ px: 2.75, py: 2.5 }}>
        <Logo light size={30} />
      </Box>
      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5 }}>
        {NAV.filter((g) => !g.roles || g.roles.includes(user.role)).map((group) => (
          <Box key={group.heading} sx={{ mb: 2.5 }}>
            <Typography sx={{ px: 1.5, mb: 0.75, fontSize: 12, fontWeight: 700, color: '#7F8AA3' }}>{group.heading}</Typography>
            {group.items
              .filter((i) => !i.roles || i.roles.includes(user.role))
              .map(({ to, label, icon: Icon, badge }) => (
                <Box
                  key={to}
                  component={NavLink}
                  to={to}
                  onClick={onNavigate}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    px: 1.5,
                    py: 1,
                    mb: 0.25,
                    borderRadius: 2,
                    color: 'inherit',
                    textDecoration: 'none',
                    fontSize: 14,
                    fontWeight: 600,
                    '&:hover': { bgcolor: alpha('#fff', 0.06), color: '#fff' },
                    '&.active': { bgcolor: alpha('#fff', 0.1), color: '#fff', boxShadow: `inset 3px 0 0 ${tokens.marigold}` },
                  }}
                >
                  <Icon sx={{ fontSize: 20 }} />
                  <Box sx={{ flex: 1 }}>{label}</Box>
                  {badge && unread > 0 && (
                    <Box sx={{ bgcolor: tokens.marigold, color: tokens.ink, fontSize: 11, fontWeight: 800, px: 0.9, borderRadius: 10, lineHeight: '18px' }}>
                      {unread > 99 ? '99+' : unread}
                    </Box>
                  )}
                </Box>
              ))}
          </Box>
        ))}
      </Box>
      <Box sx={{ m: 1.5, p: 1.75, borderRadius: 2.5, bgcolor: alpha('#fff', 0.05), border: `1px solid ${alpha('#fff', 0.08)}` }}>
        <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Need help?</Typography>
        <Typography sx={{ fontSize: 12, color: '#9AA4B8', mt: 0.25 }}>Contact the student affairs office, Admin Block, room 104.</Typography>
      </Box>
    </Box>
  );
}

export default function AppLayout() {
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up('lg'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [search, setSearch] = useState('');
  const { user, logout } = useAuth();
  const { unread } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  const submitSearch = (e) => {
    e.preventDefault();
    navigate(`/events?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {desktop ? (
        <Box component="nav" sx={{ width: DRAWER, flexShrink: 0, position: 'fixed', inset: '0 auto 0 0' }}>
          <SidebarContent />
        </Box>
      ) : (
        <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} PaperProps={{ sx: { width: DRAWER, border: 0 } }}>
          <SidebarContent onNavigate={() => setMobileOpen(false)} />
        </Drawer>
      )}

      <Box sx={{ flex: 1, ml: desktop ? `${DRAWER}px` : 0, minWidth: 0 }}>
        <Box
          component="header"
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            height: 68,
            px: { xs: 2, md: 4 },
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            bgcolor: alpha(tokens.mist, 0.88),
            backdropFilter: 'blur(8px)',
            borderBottom: `1px solid ${tokens.line}`,
          }}
        >
          {!desktop && (
            <IconButton onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Badge variant="dot" color="error" invisible={!unread}>
                <MenuRounded />
              </Badge>
            </IconButton>
          )}
          <Box
            component="form"
            onSubmit={submitSearch}
            sx={{
              display: { xs: 'none', sm: 'flex' },
              alignItems: 'center',
              gap: 1,
              px: 1.5,
              height: 40,
              width: 360,
              maxWidth: '45vw',
              bgcolor: '#fff',
              border: `1px solid ${tokens.line}`,
              borderRadius: 2,
              '&:focus-within': { borderColor: tokens.cobalt },
            }}
          >
            <SearchRounded sx={{ fontSize: 20, color: tokens.textFaint }} />
            <InputBase
              placeholder="Search events by name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ flex: 1, fontSize: 14 }}
              inputProps={{ 'aria-label': 'Search events' }}
            />
          </Box>
          <Box sx={{ flex: 1 }} />
          <NotificationBell key={location.pathname} />
          <Stack
            direction="row"
            spacing={1.25}
            alignItems="center"
            onClick={(e) => setMenuAnchor(e.currentTarget)}
            role="button"
            tabIndex={0}
            aria-label="Account menu"
            sx={{ cursor: 'pointer', py: 0.5, pl: 0.5, pr: 1, borderRadius: 2, '&:hover': { bgcolor: '#fff' } }}
          >
            <UserAvatar user={user} size={34} />
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
              <Typography sx={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.2 }}>{user.name}</Typography>
              <Typography sx={{ fontSize: 12, color: 'text.secondary', textTransform: 'capitalize' }}>
                {user.role}
                {user.department ? `, ${user.department.code}` : ''}
              </Typography>
            </Box>
            <KeyboardArrowDownRounded sx={{ fontSize: 18, color: 'text.secondary' }} />
          </Stack>
          <Menu
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={() => setMenuAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{ paper: { sx: { width: 240, mt: 1 } } }}
          >
            <Box sx={{ px: 2, py: 1.25 }}>
              <Typography fontWeight={700} fontSize={14}>
                {user.name}
              </Typography>
              <Typography variant="caption" sx={{ display: 'block', mb: 0.75 }}>
                {user.email}
              </Typography>
              <StatusChip status={user.role} />
            </Box>
            <Divider />
            <MenuItem
              onClick={() => {
                setMenuAnchor(null);
                navigate('/profile');
              }}
            >
              <ListItemIcon>
                <PersonOutline fontSize="small" />
              </ListItemIcon>
              Profile and settings
            </MenuItem>
            <MenuItem
              onClick={() => {
                setMenuAnchor(null);
                logout();
                navigate('/login');
              }}
            >
              <ListItemIcon>
                <LogoutOutlined fontSize="small" />
              </ListItemIcon>
              Sign out
            </MenuItem>
          </Menu>
        </Box>

        <Box component="main" sx={{ px: { xs: 2, md: 4 }, py: { xs: 3, md: 4 }, maxWidth: 1320, mx: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
