import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export const fDate = (d) => (d ? dayjs(d).format('DD MMM YYYY') : '-');
export const fDateTime = (d) => (d ? dayjs(d).format('DD MMM YYYY, h:mm A') : '-');
export const fTime = (d) => (d ? dayjs(d).format('h:mm A') : '-');
export const fRelative = (d) => (d ? dayjs(d).fromNow() : '-');
export const fWeekday = (d) => dayjs(d).format('dddd');

/** "Sat 14 Dec, 9:00 AM - 5:00 PM" or across days. */
export const fRange = (start, end) => {
  const s = dayjs(start);
  const e = dayjs(end);
  if (s.isSame(e, 'day')) return `${s.format('ddd D MMM, h:mm A')} to ${e.format('h:mm A')}`;
  return `${s.format('ddd D MMM, h:mm A')} to ${e.format('ddd D MMM, h:mm A')}`;
};

/** value for <input type="datetime-local"> */
export const toLocalInput = (d) => (d ? dayjs(d).format('YYYY-MM-DDTHH:mm') : '');

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

const AVATAR_COLORS = ['#2547D0', '#0E9384', '#C11574', '#B76E00', '#6941C6', '#0F8A5F', '#1F6FB2'];
export const avatarColor = (seed = '') => {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
};

export const seatsInfo = (event) => {
  const taken = event.registeredCount || 0;
  const left = Math.max(event.capacity - taken, 0);
  return { taken, left, pct: Math.min((taken / event.capacity) * 100, 100), full: left === 0 };
};

export const registrationOpen = (event) => {
  if (event.status !== 'published') return false;
  const deadline = event.registrationDeadline || event.startAt;
  return dayjs(deadline).isAfter(dayjs());
};

export const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
