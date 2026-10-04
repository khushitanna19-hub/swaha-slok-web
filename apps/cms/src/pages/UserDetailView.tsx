import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate, useParams } from 'react-router-dom';
import type { KundliDasha, UserDetail } from '@swaha/contracts';
import { api, mediaUrl } from '../lib/api';
import { NorthIndianChart } from '../components/NorthIndianChart';

function formatDashaYear(year: number): string {
  if (year <= 0) return 'Birth';
  return String(year);
}

/** Whether the current (calendar) year falls within the dasha's [start, end). */
function isActiveNow(d: KundliDasha, nowYear: number): boolean {
  return nowYear >= d.start && nowYear < d.end;
}

export function UserDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<UserDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setDetail(null);
    setError(null);
    api
      .getUserDetail(id)
      .then(setDetail)
      .catch((e: Error) => setError(e.message));
  }, [id]);

  if (error)
    return (
      <>
        <Alert severity="error">{error}</Alert>
        <BackButton onClick={() => navigate('/users')} />
      </>
    );
  if (!detail)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
        <CircularProgress />
      </Box>
    );

  const { user, kundli } = detail;
  const nowYear = new Date().getFullYear();
  const userRows: { label: string; value: string }[] = [
    { label: 'Name', value: user.name ?? '—' },
    { label: 'Phone / WhatsApp', value: user.phone ?? '—' },
    { label: 'Date of birth', value: user.dob ?? '—' },
    { label: 'Time of birth', value: user.tob ? String(user.tob).slice(0, 5) : '—' },
    { label: 'Place', value: user.place ?? '—' },
    { label: 'Created', value: user.created_at ? new Date(user.created_at).toLocaleString() : '—' },
  ];

  // A user can exist without a kundli (e.g. created mid-flow). Show the birth
  // details and a clear empty state instead of a broken chart.
  if (!kundli) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box>
          <Typography variant="h5" gutterBottom>
            User — {user.name ?? 'Unknown'}
          </Typography>
          <BackButton onClick={() => navigate('/users')} />
        </Box>
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Birth Details
          </Typography>
          <DetailsTable rows={userRows} />
        </Paper>
        <Paper variant="outlined" sx={{ p: 3, borderStyle: 'dashed', bgcolor: 'action.hover' }}>
          <Typography variant="h6" gutterBottom>
            No kundli generated yet
          </Typography>
          <Typography variant="body2" color="text.secondary">
            This user hasn&apos;t generated a kundli yet. Once they do, their
            chart, suggested shloks and wallpaper will appear here.
          </Typography>
        </Paper>
      </Box>
    );
  }

  const { chart, shloks } = kundli;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box>
        <Typography variant="h5" gutterBottom>
          User — {user.name ?? 'Unknown'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Kundli generated {new Date(kundli.created_at).toLocaleString()}
        </Typography>
        <BackButton onClick={() => navigate('/users')} />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 3 }}>
        {/* User input / birth details */}
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Birth Details
          </Typography>
          <DetailsTable rows={userRows} />
          {chart.note && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>
                Note
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {chart.note}
              </Typography>
            </>
          )}
        </Paper>

        {/* North Indian chart */}
        <Paper variant="outlined" sx={{ p: 2, alignSelf: 'start' }}>
          <Typography variant="h6" gutterBottom>
            North Indian Chart
          </Typography>
          <NorthIndianChart houses={chart.houses ?? []} lagna={chart.lagna} />
          {(chart.moon_nakshatra || chart.doshas?.length > 0) && (
            <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
              {chart.moon_nakshatra && (
                <Typography variant="body2" color="text.secondary">
                  Moon nakshatra: <strong>{chart.moon_nakshatra}</strong>
                </Typography>
              )}
              {chart.doshas?.length > 0 && (
                <Box>
                  {chart.doshas.map((d) => (
                    <Chip
                      key={d}
                      label={d}
                      size="small"
                      color="warning"
                      variant="outlined"
                      sx={{ mr: 0.5 }}
                    />
                  ))}
                </Box>
              )}
            </Box>
          )}
        </Paper>
      </Box>

      {/* Dasha table */}
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Dasha
        </Typography>
        {chart.dashas && chart.dashas.length > 0 ? (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Graha</TableCell>
                <TableCell>Start year</TableCell>
                <TableCell>End year</TableCell>
                <TableCell>Years</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {chart.dashas.map((d, i) => {
                const active = isActiveNow(d, nowYear);
                return (
                  <TableRow
                    key={`${d.graha}-${d.start}-${i}`}
                    sx={active ? { bgcolor: 'primary.light' } : undefined}
                  >
                    <TableCell sx={{ fontWeight: active ? 700 : 400 }}>
                      {d.graha}
                      {active && (
                        <Chip
                          label="Active today"
                          size="small"
                          color="primary"
                          sx={{ ml: 1 }}
                        />
                      )}
                    </TableCell>
                    <TableCell>{formatDashaYear(d.start)}</TableCell>
                    <TableCell>{formatDashaYear(d.end)}</TableCell>
                    <TableCell>{d.years}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <Typography variant="body2" color="text.secondary">
            No dasha data available.
          </Typography>
        )}
      </Paper>

      {/* Suggested shloks */}
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Suggested Shloks
        </Typography>
        {shloks && shloks.length > 0 ? (
          <Stack spacing={2}>
            {shloks.map((s) => {
              const audio = mediaUrl(s.audio_url);
              return (
                <Box key={s.id} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {s.title_en}
                    </Typography>
                    {s.title_hi && (
                      <Typography variant="subtitle1" color="text.secondary">
                        ({s.title_hi})
                      </Typography>
                    )}
                    <Chip label={s.deity} size="small" variant="outlined" sx={{ ml: 'auto' }} />
                  </Box>
                  {s.sanskrit && (
                    <Typography
                      variant="body1"
                      dir="auto"
                      sx={{ my: 1, fontStyle: 'italic' }}
                    >
                      {s.sanskrit}
                    </Typography>
                  )}
                  {s.transliteration && (
                    <Typography variant="body2" color="text.secondary">
                      {s.transliteration}
                    </Typography>
                  )}
                  {s.meaning_en && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      {s.meaning_en}
                    </Typography>
                  )}
                  {s.meaning_hi && (
                    <Typography variant="body2" color="text.secondary">
                      {s.meaning_hi}
                    </Typography>
                  )}
                  {s.reason_en && (
                    <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic' }}>
                      Why: {s.reason_en}
                    </Typography>
                  )}
                  {s.reason_hi && (
                    <Typography variant="body2" color="text.secondary" fontStyle="italic">
                      {s.reason_hi}
                    </Typography>
                  )}
                  {audio && (
                    <Box sx={{ mt: 1 }}>
                      <audio controls preload="none" style={{ width: '100%', maxWidth: 480 }}>
                        <source src={audio} />
                      </audio>
                    </Box>
                  )}
                </Box>
              );
            })}
          </Stack>
        ) : (
          <Typography variant="body2" color="text.secondary">
            No suggested shloks for this kundli yet.
          </Typography>
        )}
      </Paper>

      {/* Suggested wallpaper — placeholder */}
      <Paper
        variant="outlined"
        sx={{ p: 3, borderStyle: 'dashed', bgcolor: 'action.hover' }}
      >
        <Typography variant="h6" gutterBottom>
          Suggested Wallpaper (coming soon)
        </Typography>
        <Typography variant="body2" color="text.secondary">
          A personalized wallpaper for this user&apos;s chart will appear here soon.
        </Typography>
      </Paper>
    </Box>
  );
}

function DetailsTable({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <Table size="small">
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.label}>
            <TableCell
              component="th"
              scope="row"
              sx={{ width: '45%', color: 'text.secondary', borderBottom: 'none' }}
            >
              {r.label}
            </TableCell>
            <TableCell sx={{ fontWeight: 600, borderBottom: 'none' }}>
              {r.value}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <Box sx={{ mt: 2 }}>
      <Box
        component="a"
        href="#"
        onClick={(e) => {
          e.preventDefault();
          onClick();
        }}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.5,
          color: 'primary.main',
          textDecoration: 'none',
          fontSize: '0.9rem',
          '&:hover': { textDecoration: 'underline' },
        }}
      >
        <ArrowBackIcon sx={{ fontSize: 18 }} />
        Back to Users
      </Box>
    </Box>
  );
}
