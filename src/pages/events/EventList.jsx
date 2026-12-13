import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import {
  Box, Stack, Typography, TextField, InputAdornment, Chip, MenuItem, Pagination, Alert, Button, Tabs, Tab,
} from '@mui/material';
import SearchRounded from '@mui/icons-material/SearchRounded';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import { eventApi, lookupApi } from '../../api/services';
import { PageHeader, EmptyState, CardGridSkeleton, EventImage } from '../../components/common';
import EventCard from '../../components/common/EventCard';
import { fRange, seatsInfo } from '../../utils/format';
import { tokens } from '../../theme/theme';

function FeaturedBanner({ event }) {
  const seats = seatsInfo(event);
  return (
    <Box
      component={RouterLink}
      to={`/events/${event.id}`}
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1.35fr 1fr' },
        mb: 4,
        borderRadius: 4,
        overflow: 'hidden',
        bgcolor: tokens.ink,
        color: '#fff',
        textDecoration: 'none',
        minHeight: 280,
      }}
    >
      <EventImage src={event.bannerUrl} category={event.category} height="100%" sx={{ minHeight: 220 }} alt={event.title} />
      <Stack justifyContent="space-between" sx={{ p: { xs: 3, md: 4 } }} spacing={3}>
        <Box>
          <Typography sx={{ color: tokens.marigold, fontWeight: 800, fontSize: 13 }}>Featured this month</Typography>
          <Typography sx={{ fontSize: { xs: 24, md: 30 }, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.15, mt: 1 }}>
            {event.title}
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.72)', mt: 1.5, fontSize: 15, maxWidth: 440 }}>{event.summary}</Typography>
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{fRange(event.startAt, event.endAt)}</Typography>
          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ color: 'rgba(255,255,255,0.72)', mt: 0.5 }}>
            <PlaceOutlined sx={{ fontSize: 16 }} />
            <Typography sx={{ fontSize: 14 }}>{event.venue?.name}</Typography>
          </Stack>
          <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 2.5 }}>
            <Button variant="contained" color="secondary" component="span">
              View and register
            </Button>
            <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.72)' }}>
              {seats.full ? 'Waitlist open' : `${seats.left} of ${event.capacity} seats left`}
            </Typography>
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
}

export default function EventList() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState(null);
  const [featured, setFeatured] = useState(null);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState(params.get('search') || '');

  const query = useMemo(
    () => ({
      search: params.get('search') || '',
      categoryId: params.get('categoryId') || '',
      when: params.get('when') || 'upcoming',
      sort: params.get('sort') || 'startAt',
      page: Number(params.get('page') || 1),
    }),
    [params]
  );

  const update = (patch) => {
    const next = { ...query, page: 1, ...patch };
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== '' && v !== null && v !== undefined));
    setParams(clean);
  };

  useEffect(() => {
    lookupApi.categories().then((r) => setCategories(r.data)).catch(() => {});
    eventApi
      .list({ featured: true, when: 'upcoming', status: 'published', limit: 1 })
      .then((r) => setFeatured(r.data.items[0] || null))
      .catch(() => {});
  }, []);

  useEffect(() => setSearchInput(query.search), [query.search]);

  // debounce search typing into the URL
  useEffect(() => {
    if (searchInput === query.search) return undefined;
    const t = setTimeout(() => update({ search: searchInput }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  useEffect(() => {
    setData(null);
    setError('');
    const params2 = { ...query, limit: 9 };
    if (!params2.categoryId) delete params2.categoryId;
    if (query.when === 'past') params2.sort = '-startAt';
    eventApi.list(params2).then((r) => setData(r.data)).catch((e) => setError(e.message));
  }, [query]);

  const showFeatured = featured && !query.search && !query.categoryId && query.when === 'upcoming' && query.page === 1;

  return (
    <>
      <PageHeader title="Events" description="Workshops, fests, seminars and placement sessions across every department." />

      {showFeatured && <FeaturedBanner event={featured} />}

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ md: 'center' }} sx={{ mb: 2 }}>
        <Tabs value={query.when} onChange={(_, v) => update({ when: v })}>
          <Tab value="upcoming" label="Upcoming" />
          <Tab value="past" label="Past" />
          <Tab value="all" label="All" />
        </Tabs>
        <Stack direction="row" spacing={1.5}>
          <TextField
            size="small"
            placeholder="Search by title or summary"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            sx={{ width: { xs: '100%', md: 300 } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <TextField select size="small" value={query.sort} onChange={(e) => update({ sort: e.target.value })} sx={{ width: 170 }} aria-label="Sort events">
            <MenuItem value="startAt">Soonest first</MenuItem>
            <MenuItem value="-startAt">Latest first</MenuItem>
            <MenuItem value="-createdAt">Recently added</MenuItem>
            <MenuItem value="title">Title A to Z</MenuItem>
          </TextField>
        </Stack>
      </Stack>

      <Stack direction="row" spacing={1} sx={{ mb: 3, flexWrap: 'wrap', rowGap: 1 }}>
        <Chip
          label="All categories"
          onClick={() => update({ categoryId: '' })}
          variant={query.categoryId ? 'outlined' : 'filled'}
          color={query.categoryId ? 'default' : 'primary'}
        />
        {categories.map((c) => {
          const active = String(c.id) === String(query.categoryId);
          return (
            <Chip
              key={c.id}
              label={c.name}
              onClick={() => update({ categoryId: active ? '' : c.id })}
              variant={active ? 'filled' : 'outlined'}
              sx={active ? { bgcolor: c.color, color: '#fff', '&:hover': { bgcolor: c.color } } : { borderColor: tokens.line, bgcolor: '#fff' }}
            />
          );
        })}
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}
      {!data && !error && <CardGridSkeleton />}
      {data && data.items.length === 0 && (
        <EmptyState
          title="No events match these filters"
          description="Try another category, clear the search, or check the past events tab."
          action={
            <Button variant="outlined" onClick={() => setParams({})}>
              Clear filters
            </Button>
          }
        />
      )}
      {data && data.items.length > 0 && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Showing {data.items.length} of {data.meta.total} events
          </Typography>
          <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(3, 1fr)' } }}>
            {data.items.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </Box>
          {data.meta.totalPages > 1 && (
            <Stack alignItems="center" sx={{ mt: 4 }}>
              <Pagination count={data.meta.totalPages} page={query.page} onChange={(_, p) => update({ page: p })} shape="rounded" color="primary" />
            </Stack>
          )}
        </>
      )}
    </>
  );
}
