import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { AdminContactMessage, ContactMessageStatus } from '@swaha/contracts';
import { api } from '../lib/api';

const statusColor: Record<
  ContactMessageStatus,
  'default' | 'success' | 'warning'
> = {
  new: 'warning',
  read: 'default',
};

function fmtDate(d?: string) {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleString();
  } catch {
    return d;
  }
}

export function MessagesView() {
  const [messages, setMessages] = useState<AdminContactMessage[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(() => {
    api
      .listContactMessages()
      .then(setMessages)
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  const setStatus = async (id: string, status: ContactMessageStatus) => {
    setBusyId(id);
    try {
      await api.updateContactMessageStatus(id, status);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update message');
    } finally {
      setBusyId(null);
    }
  };

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!messages)
    return (
      <div
        style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}
      >
        <CircularProgress />
      </div>
    );

  return (
    <>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h5">Messages</Typography>
        <Typography variant="body2" color="text.secondary">
          Contact form submissions from the website.
        </Typography>
      </Box>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Status</TableCell>
            <TableCell>Name</TableCell>
            <TableCell>Contact</TableCell>
            <TableCell>Message</TableCell>
            <TableCell>Received</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {messages.map((m) => (
            <TableRow key={m.id} hover>
              <TableCell>
                <Chip
                  label={m.status}
                  size="small"
                  color={statusColor[m.status] ?? 'default'}
                />
              </TableCell>
              <TableCell>{m.name}</TableCell>
              <TableCell>
                {m.email ? (
                  <a href={`mailto:${m.email}`}>{m.email}</a>
                ) : null}
                {m.phone ? (
                  <Typography variant="caption" display="block">
                    {m.phone}
                  </Typography>
                ) : null}
              </TableCell>
              <TableCell sx={{ maxWidth: 420 }}>{m.message}</TableCell>
              <TableCell>{fmtDate(m.created_at)}</TableCell>
              <TableCell align="right">
                <Stack direction="row" spacing={1} justifyContent="flex-end">
                  {m.status === 'new' ? (
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={busyId === m.id}
                      onClick={() => setStatus(m.id, 'read')}
                    >
                      Mark read
                    </Button>
                  ) : (
                    <Button
                      size="small"
                      disabled={busyId === m.id}
                      onClick={() => setStatus(m.id, 'new')}
                    >
                      Mark unread
                    </Button>
                  )}
                </Stack>
              </TableCell>
            </TableRow>
          ))}
          {messages.length === 0 && (
            <TableRow>
              <TableCell colSpan={6}>No messages yet.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </>
  );
}
