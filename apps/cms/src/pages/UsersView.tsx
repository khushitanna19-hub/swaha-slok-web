import { useEffect, useState } from 'react';
import {
  Alert,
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
import type { AdminUser } from '@swaha/contracts';
import { api } from '../lib/api';

export function UsersView() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listUsers()
      .then(setUsers)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!users)
    return (
      <BoxCentered>
        <CircularProgress />
      </BoxCentered>
    );

  return (
    <>
      <Typography variant="h5" gutterBottom>
        Users
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Every user who has generated a kundli. Click a row to view their chart,
        suggested shloks and wallpaper.
      </Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>ID</TableCell>
            <TableCell>Name</TableCell>
            <TableCell>DOB</TableCell>
            <TableCell>Place</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map((u) => (
            <TableRow
              key={u.id}
              hover
              onClick={() => navigate(`/users/${u.id}`)}
              sx={{ cursor: 'pointer' }}
            >
              <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>
                {u.id.slice(0, 8)}…
              </TableCell>
              <TableCell>{u.name ?? '—'}</TableCell>
              <TableCell>{u.dob ?? '—'}</TableCell>
              <TableCell>{u.place ?? '—'}</TableCell>
              <TableCell align="right">
                <IconButton
                  aria-label={`View user ${u.name ?? u.id}`}
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/users/${u.id}`);
                  }}
                >
                  <VisibilityIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
          {users.length === 0 && (
            <TableRow>
              <TableCell colSpan={5}>No users yet.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </>
  );
}

function BoxCentered({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}
    >
      {children}
    </div>
  );
}
