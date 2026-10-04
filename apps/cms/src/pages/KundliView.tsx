import { useEffect, useState } from 'react';
import {
  Alert,
  Chip,
  CircularProgress,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useNavigate } from 'react-router-dom';
import type { AdminKundli } from '@swaha/contracts';
import { api } from '../lib/api';

export function KundliView() {
  const navigate = useNavigate();
  const [kundlis, setKundlis] = useState<AdminKundli[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listKundlis()
      .then(setKundlis)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!kundlis)
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
        <CircularProgress />
      </div>
    );

  return (
    <>
      <Typography variant="h5" gutterBottom>
        Kundlis
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Every kundli generated on the website, with the birth details the user
        entered. Click a row to view the full chart.
      </Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>DOB</TableCell>
            <TableCell>Time</TableCell>
            <TableCell>Place</TableCell>
            <TableCell>Lagna</TableCell>
            <TableCell>Moon Nakshatra</TableCell>
            <TableCell>Doshas</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {kundlis.map((k) => (
            <TableRow
              key={k.kundli_id}
              hover
              onClick={() => navigate(`/kundlis/${k.kundli_id}`)}
              sx={{ cursor: 'pointer' }}
            >
              <TableCell>{k.name ?? '—'}</TableCell>
              <TableCell>{k.dob ?? '—'}</TableCell>
              <TableCell>{k.tob ? String(k.tob).slice(0, 5) : '—'}</TableCell>
              <TableCell>{k.place ?? '—'}</TableCell>
              <TableCell>{k.lagna ?? '—'}</TableCell>
              <TableCell>{k.moon_nakshatra ?? '—'}</TableCell>
              <TableCell>
                {k.doshas?.length
                  ? k.doshas.map((d) => (
                      <Chip key={d} label={d} size="small" sx={{ mr: 0.5 }} />
                    ))
                  : '—'}
              </TableCell>
              <TableCell align="right">
                <IconButton
                  aria-label={`View kundli for ${k.name ?? k.kundli_id}`}
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/kundlis/${k.kundli_id}`);
                  }}
                >
                  <VisibilityIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
          {kundlis.length === 0 && (
            <TableRow>
              <TableCell colSpan={8}>
                No kundlis generated yet. Try the birth form on localhost:3001.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </>
  );
}
