import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type {
  AdminPayment,
  AdminPaymentDetail,
  PaymentLogEntry,
} from '@swaha/contracts';
import { api } from '../lib/api';

const statusColor: Record<string, 'default' | 'success' | 'error' | 'warning'> = {
  created: 'default',
  paid: 'success',
  failed: 'error',
  refunded: 'warning',
};

function fmtDate(d?: string) {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleString();
  } catch {
    return d;
  }
}

export function PaymentsView() {
  const [payments, setPayments] = useState<AdminPayment[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminPaymentDetail | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const load = useCallback(() => {
    api
      .listPayments()
      .then(setPayments)
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  const openDetail = async (id: string) => {
    setDetailOpen(true);
    setLoadingDetail(true);
    try {
      setDetail(await api.getPaymentDetail(id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load payment');
    } finally {
      setLoadingDetail(false);
    }
  };

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!payments)
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
        <CircularProgress />
      </div>
    );

  return (
    <>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h5">Payments</Typography>
        <Typography variant="body2" color="text.secondary">
          Charges for customized wallpaper & shlok unlocks.
        </Typography>
      </Box>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Status</TableCell>
            <TableCell>Amount</TableCell>
            <TableCell>Order ID</TableCell>
            <TableCell>User</TableCell>
            <TableCell>Created</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {payments.map((p) => (
            <TableRow
              key={p.id}
              hover
              onClick={() => openDetail(p.id)}
              sx={{ cursor: 'pointer' }}
            >
              <TableCell>
                <Chip
                  label={p.status}
                  size="small"
                  color={statusColor[p.status] ?? 'default'}
                />
              </TableCell>
              <TableCell>
                {p.currency} {p.amount}
              </TableCell>
              <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                {p.gateway_order_id}
              </TableCell>
              <TableCell>{p.user?.name ?? p.user?.email ?? 'Anonymous'}</TableCell>
              <TableCell>{fmtDate(p.created_at)}</TableCell>
            </TableRow>
          ))}
          {payments.length === 0 && (
            <TableRow>
              <TableCell colSpan={5}>No payments yet.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} fullWidth maxWidth="md">
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>Payment detail</span>
          <IconButton aria-label="Close" onClick={() => setDetailOpen(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {loadingDetail ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem 0' }}>
              <CircularProgress />
            </div>
          ) : detail ? (
            <Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1, mb: 2 }}>
                <Typography variant="body2">
                  <strong>Order:</strong> <span style={{ fontFamily: 'monospace' }}>{detail.gateway_order_id}</span>
                </Typography>
                <Typography variant="body2">
                  <strong>Amount:</strong> {detail.currency} {detail.amount}
                </Typography>
                <Typography variant="body2">
                  <strong>Status:</strong> {detail.status}
                </Typography>
                <Typography variant="body2">
                  <strong>Created:</strong> {fmtDate(detail.created_at)}
                </Typography>
                <Typography variant="body2">
                  <strong>User:</strong> {detail.user?.name ?? detail.user?.email ?? 'Anonymous'}
                </Typography>
              </Box>

              <Typography variant="subtitle1" sx={{ mb: 1, mt: 2 }}>
                Event log ({detail.logs?.length ?? 0})
              </Typography>
              {!detail.logs || detail.logs.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No events recorded for this payment.
                </Typography>
              ) : (
                detail.logs.map((log: PaymentLogEntry) => (
                  <Box
                    key={log.id}
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 1,
                      p: 1.5,
                      mb: 1,
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {log.event}
                      <Typography
                        component="span"
                        variant="caption"
                        color="text.secondary"
                        sx={{ ml: 1.5 }}
                      >
                        {fmtDate(log.created_at)}
                      </Typography>
                    </Typography>
                    <Box
                      component="pre"
                      sx={{
                        mt: 1,
                        mb: 0,
                        p: 1,
                        bgcolor: 'grey.100',
                        borderRadius: 1,
                        fontSize: '0.75rem',
                        overflowX: 'auto',
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {JSON.stringify(log.payload, null, 2)}
                    </Box>
                  </Box>
                ))
              )}
            </Box>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}