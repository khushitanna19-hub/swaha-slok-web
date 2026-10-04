import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Typography,
} from '@mui/material';
import { api } from '../lib/api';

interface AnalyticsSummary {
  total_events: number;
  events: Record<string, number>;
  devices: Record<string, number>;
  sources: Record<string, number>;
  avg_time_on_page_ms: number;
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Grid item xs={12} sm={6}>
      <Card>
        <CardContent>
          <Typography variant="caption" color="text.secondary">
            {label}
          </Typography>
          <Typography variant="h4">{value}</Typography>
        </CardContent>
      </Card>
    </Grid>
  );
}

function Breakdown({ title, data }: { title: string; data: Record<string, number> }) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
          {title}
        </Typography>
        {entries.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No data yet.
          </Typography>
        ) : (
          entries.map(([key, count]) => (
            <Box
              key={key}
              sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}
            >
              <Typography variant="body2">{key}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {count}
              </Typography>
            </Box>
          ))
        )}
      </CardContent>
    </Card>
  );
}

function formatMs(ms: number) {
  if (!ms) return '—';
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

export function AnalyticsView() {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getAnalytics()
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;

  if (!data) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
        <CircularProgress />
      </div>
    );
  }

  return (
    <>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Analytics
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Stat label="Total events" value={data.total_events} />
        <Stat label="Avg time on page" value={formatMs(data.avg_time_on_page_ms)} />
      </Grid>

      <Breakdown title="Funnel events" data={data.events} />
      <Breakdown title="Devices" data={data.devices} />
      <Breakdown title="Sources" data={data.sources} />
    </>
  );
}
