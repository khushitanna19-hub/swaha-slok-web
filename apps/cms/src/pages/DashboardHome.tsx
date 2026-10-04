import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import LibraryMusicIcon from '@mui/icons-material/LibraryMusic';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import PaymentsIcon from '@mui/icons-material/Payments';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import type { DashboardStats } from '@swaha/contracts';
import { api } from '../lib/api';

const statusColor: Record<string, 'default' | 'success' | 'error' | 'warning'> = {
  created: 'default',
  paid: 'success',
  failed: 'error',
  refunded: 'warning',
};

const fmtDate = (d?: string) =>
  d ? new Date(d).toLocaleString() : '—';

function StatCard({
  icon,
  label,
  value,
  suffix,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  suffix?: string;
}) {
  return (
    <Card sx={{ minWidth: 150, height: '100%' }}>
      <CardContent>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box sx={{ color: 'primary.main' }}>{icon}</Box>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1 }}>
              {value.toLocaleString()}
              {suffix ? (
                <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                  {suffix}
                </Typography>
              ) : null}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {label}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

export function DashboardHome() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api
      .getDashboard()
      .then(setStats)
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!stats)
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
        <CircularProgress />
      </div>
    );

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Dashboard
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={4} md={2}>
          <StatCard icon={<PeopleIcon />} label="Users" value={stats.users} />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <StatCard icon={<AutoStoriesIcon />} label="Kundlis" value={stats.kundlis} />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <StatCard icon={<LibraryMusicIcon />} label="Shloks" value={stats.shloks} />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <StatCard icon={<PlayCircleOutlineIcon />} label="Sessions" value={stats.sessions} />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <StatCard
            icon={<TrendingUpIcon />}
            label="Recitations"
            value={stats.total_recitations}
          />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <StatCard
            icon={<PaymentsIcon />}
            label="Revenue"
            value={stats.revenue_inr.toLocaleString()}
            suffix={`(₹${stats.paid_payments} paid)`}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Top Shloks by Sessions
              </Typography>
              {stats.top_shloks.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No sessions yet.
                </Typography>
              ) : (
                <List dense>
                  {stats.top_shloks.map((s, i) => (
                    <ListItem key={s.title_en} disableGutters sx={{ justifyContent: 'space-between' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip label={i + 1} size="small" />
                        <ListItemText primary={s.title_en} />
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {s.sessions} sessions
                      </Typography>
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Payments
              </Typography>
              {stats.recent_payments.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No payments yet.
                </Typography>
              ) : (
                <List dense>
                  {stats.recent_payments.map((p) => (
                    <ListItem
                      key={p.id}
                      disableGutters
                      sx={{ justifyContent: 'space-between', gap: 1 }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                        <Chip label={p.status} size="small" color={statusColor[p.status] ?? 'default'} />
                        <ListItemText
                          primary={`${p.currency} ${p.amount.toFixed(2)}`}
                          secondary={p.user?.name ?? p.user?.email ?? 'Anonymous'}
                          sx={{ minWidth: 0 }}
                        />
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {fmtDate(p.created_at)}
                      </Typography>
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Recent Sessions
          </Typography>
          {stats.recent_sessions.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No sessions yet.
            </Typography>
          ) : (
            <List dense>
              {stats.recent_sessions.map((s) => (
                <ListItem
                  key={s.id}
                  disableGutters
                  sx={{ justifyContent: 'space-between', gap: 1 }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                    <Chip label={s.status} size="small" color={s.status === 'active' ? 'primary' : 'default'} />
                    <ListItemText
                      primary={s.shlok_title ?? s.short_code}
                      secondary={s.short_code}
                      sx={{ minWidth: 0 }}
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {s.count} chants
                  </Typography>
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}