import { createTheme, alpha } from '@mui/material/styles';

export const tokens = {
  ink: '#172033',
  inkSoft: '#2A3550',
  cobalt: '#2547D0',
  cobaltDark: '#1A36A6',
  mist: '#F4F6F9',
  line: '#E3E7EE',
  marigold: '#E39B2E',
  text: '#172033',
  textMuted: '#5B6578',
  textFaint: '#8A93A5',
};

const fontFamily = '"Manrope", "Segoe UI", system-ui, -apple-system, sans-serif';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: tokens.cobalt, dark: tokens.cobaltDark, light: '#E9EEFC', contrastText: '#fff' },
    secondary: { main: tokens.marigold, contrastText: tokens.ink },
    success: { main: '#0F8A5F', light: '#E5F5EE' },
    warning: { main: '#B76E00', light: '#FDF3E1' },
    error: { main: '#C4320A', light: '#FDEDE8' },
    info: { main: '#1F6FB2', light: '#E7F1FA' },
    background: { default: tokens.mist, paper: '#FFFFFF' },
    text: { primary: tokens.text, secondary: tokens.textMuted, disabled: tokens.textFaint },
    divider: tokens.line,
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily,
    fontWeightMedium: 600,
    h1: { fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.15 },
    h2: { fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.2 },
    h3: { fontSize: '1.375rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.3 },
    h4: { fontSize: '1.125rem', fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.35 },
    h5: { fontSize: '1rem', fontWeight: 700, lineHeight: 1.4 },
    h6: { fontSize: '0.9375rem', fontWeight: 700, lineHeight: 1.4 },
    subtitle1: { fontSize: '0.9375rem', fontWeight: 600 },
    subtitle2: { fontSize: '0.8125rem', fontWeight: 700, color: tokens.textMuted },
    body1: { fontSize: '0.9375rem', lineHeight: 1.6 },
    body2: { fontSize: '0.8625rem', lineHeight: 1.55 },
    caption: { fontSize: '0.75rem', lineHeight: 1.45, color: tokens.textMuted },
    button: { textTransform: 'none', fontWeight: 700, letterSpacing: 0 },
    overline: { textTransform: 'none', letterSpacing: 0, fontWeight: 700, fontSize: '0.75rem' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { fontFeatureSettings: '"tnum" 1, "cv11" 1', WebkitFontSmoothing: 'antialiased' },
        '::selection': { background: alpha(tokens.cobalt, 0.18) },
        '*:focus-visible': { outline: `2px solid ${tokens.cobalt}`, outlineOffset: 2 },
        '@media (prefers-reduced-motion: reduce)': {
          '*': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important' },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 8, paddingInline: 16, minHeight: 38 },
        sizeSmall: { minHeight: 32, paddingInline: 12 },
        sizeLarge: { minHeight: 46, fontSize: '0.9375rem' },
        outlined: { borderColor: tokens.line, color: tokens.text, '&:hover': { borderColor: '#C9CFDA', background: '#F8F9FB' } },
      },
    },
    MuiIconButton: { styleOverrides: { root: { borderRadius: 8 } } },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { backgroundImage: 'none' }, outlined: { borderColor: tokens.line } },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: 12, borderColor: tokens.line } },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6, fontWeight: 700, fontSize: '0.75rem' },
        sizeSmall: { height: 24 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          background: '#fff',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: '#D5DAE3' },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#AEB6C5' },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: 1, borderColor: tokens.cobalt, boxShadow: `0 0 0 3px ${alpha(tokens.cobalt, 0.14)}` },
        },
        input: { paddingTop: 11, paddingBottom: 11 },
        inputSizeSmall: { paddingTop: 8, paddingBottom: 8 },
      },
    },
    MuiInputLabel: {
      styleOverrides: { root: { fontWeight: 600, color: tokens.textMuted } },
    },
    MuiFormHelperText: { styleOverrides: { root: { marginLeft: 2, fontWeight: 500 } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: tokens.line, fontSize: '0.8625rem' },
        head: { fontWeight: 700, color: tokens.textMuted, background: '#F8F9FB', fontSize: '0.78rem', whiteSpace: 'nowrap' },
      },
    },
    MuiTableRow: { styleOverrides: { root: { '&:last-of-type td': { borderBottom: 0 } } } },
    MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 700, minHeight: 44, paddingInline: 4, marginRight: 20, minWidth: 0 } } },
    MuiTabs: { styleOverrides: { root: { minHeight: 44 }, indicator: { height: 2, borderRadius: 2 } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 14 } } },
    MuiDialogTitle: { styleOverrides: { root: { fontWeight: 800, fontSize: '1.125rem', paddingBottom: 4 } } },
    MuiTooltip: { styleOverrides: { tooltip: { background: tokens.ink, fontSize: '0.75rem', fontWeight: 600, borderRadius: 6 } } },
    MuiMenu: { styleOverrides: { paper: { border: `1px solid ${tokens.line}`, boxShadow: '0 12px 32px -8px rgba(23,32,51,0.18)' } } },
    MuiPopover: { styleOverrides: { paper: { border: `1px solid ${tokens.line}`, boxShadow: '0 16px 40px -12px rgba(23,32,51,0.22)' } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 10, fontWeight: 500 } } },
    MuiLinearProgress: { styleOverrides: { root: { borderRadius: 4, height: 6, background: '#EAEDF2' } } },
    MuiAvatar: { styleOverrides: { root: { fontWeight: 700, fontSize: '0.875rem' } } },
  },
});

export default theme;
